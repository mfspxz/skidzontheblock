// Survival pressures + the night curve (dev-plan WO-008, spec §3.5).
//
// Three pressures, all 0..100:
//   hunger     — 100 fed → 0 starving. Food costs money (§3.5); eating
//                is applyEat(), wired by whoever owns the food items.
//   wet / cold — body loads driven by the REAL weather through
//                weather.js survivalEffects() (wetRate / coldRate per
//                tick). Dry sleep restores, wet sleep degrades (§3.5).
//   exhaustion — 0 rested → 100 spent. Restedness (100 − exhaustion)
//                is exactly the HUD sleep stat (player.js stats.sleep).
//                At 100 the character COLLAPSES — sleeps where they lie
//                (§3.6); WO-009 owns what happens to the body after.
//
// The Night Presses In (§3.5): hazard pressure scales from 22:00,
// peaks 03:00–04:00, breaks at 07:00 — a pure function of hourFloat
// (hazardPressure), so the wiring may key it off the real Vancouver
// clock (weather.js vancouverNow) or the jam day clock unchanged.
// Daylight is the safe economy: isServiceHour() gates services, RAG
// delivery, trike shifts, box stocking.
//
// This module is deliberately decoupled from Player and from Lane B's
// status model: updateSurvival() RETURNS the damage for the tick and
// the coordinator applies it to stats.health. Every number is a dial
// in SURVIVAL_DIALS (G3) — rates are per GAME hour unless the name
// says perMin (weather exposure is quoted per real minute by
// weather.js, so those two gains bridge the clocks).

import { CONFIG } from './config.js';

export const SURVIVAL_DIALS = {
  dayLengthSec: CONFIG.DAY.lengthSec, // dial: real seconds per game day (300)
  // Hunger
  hungerStart: 100,
  hungerDrainPerGameHour: 5,          // empty in ~20 game-hours awake
  hungerSleepDrainFactor: 0.5,        // sleeping still burns, slower
  eatRestore: 35,                     // one meal, applyEat default
  starveDamagePerGameHour: 6,
  // Wet / cold body loads
  wetStart: 0,
  coldStart: 0,
  wetGainPerMinAtFullRate: 30,        // × effects.wetRate (0..1 per real min)
  wetDryPerGameHour: 10,              // drying while unexposed
  coldGainPerMinAtFullRate: 30,       // × effects.coldRate (rate scale, may exceed 1 in deep cold)
  coldWarmPerGameHour: 12,            // warming while unexposed
  exposureDamageThreshold: 70,        // wet AND cold at/above this → exposure damage
  coldDamagePerGameHour: 8,
  // Exhaustion
  exhaustionStart: 0,
  exhaustionDrainPerGameHour: 5,      // spent in ~20 game-hours awake
  exhaustionSleepRestorePerGameHour: 14,
  wetSleepThreshold: 50,              // at/above this wet, sleep degrades (§3.5)
  wetSleepRestoreFactor: 0.4,
  exhaustionDamagePerGameHour: 4,     // running on empty after collapse
  // Night curve (§3.5)
  hazardDayFloor: 0.08,
  hazardPeak: 1,
  hazardRiseStartHour: 22,
  hazardPeakStartHour: 3,
  hazardPeakEndHour: 4,
  hazardBreakHour: 7,
  // Daylight service hours (§3.5)
  serviceOpenHour: 7,
  serviceCloseHour: 22,
};

const clamp100 = (v) => Math.max(0, Math.min(100, v));
const wrapHour = (h) => ((h % 24) + 24) % 24;

// The night curve, pure: floor through the day, rising from 22:00,
// peak across 03:00–04:00, falling to the floor at the 07:00 break.
export function hazardPressure(hourFloat, dials = SURVIVAL_DIALS) {
  const h = wrapHour(hourFloat);
  const { hazardDayFloor: floor, hazardPeak: peak } = dials;
  const riseSpan = (24 - dials.hazardRiseStartHour) + dials.hazardPeakStartHour;
  const fallSpan = dials.hazardBreakHour - dials.hazardPeakEndHour;
  if (h >= dials.hazardRiseStartHour) {
    return floor + (peak - floor) * ((h - dials.hazardRiseStartHour) / riseSpan);
  }
  if (h < dials.hazardPeakStartHour) {
    return floor + (peak - floor) * ((h + 24 - dials.hazardRiseStartHour) / riseSpan);
  }
  if (h < dials.hazardPeakEndHour) return peak;
  if (h < dials.hazardBreakHour) {
    return peak - (peak - floor) * ((h - dials.hazardPeakEndHour) / fallSpan);
  }
  return floor;
}

// Daylight is the safe economy (§3.5): services open, the RAG is
// delivered, trike shifts run, boxes are stocked.
export function isServiceHour(hourFloat, dials = SURVIVAL_DIALS) {
  const h = wrapHour(hourFloat);
  return h >= dials.serviceOpenHour && h < dials.serviceCloseHour;
}

export function createSurvival(options = {}) {
  const dials = { ...SURVIVAL_DIALS, ...options };
  return {
    dials,
    hunger: dials.hungerStart,
    wet: dials.wetStart,
    cold: dials.coldStart,
    exhaustion: dials.exhaustionStart,
    hazard: hazardPressure(12, dials),
    servicesOpen: isServiceHour(12, dials),
    collapsed: false,
    damageByCause: { starvation: 0, exposure: 0, exhaustion: 0 },
    events: [],
  };
}

export function restedness(state) {
  return 100 - state.exhaustion;
}

export function applyEat(state, amount = state.dials.eatRestore) {
  const before = state.hunger;
  state.hunger = clamp100(state.hunger + amount);
  const event = { type: 'eat', amount: state.hunger - before, hunger: state.hunger };
  state.events.push(event);
  return event;
}

export function drainEvents(state) {
  const out = state.events;
  state.events = [];
  return out;
}

// One tick. env: {
//   hourFloat,                 // game-facing hour (Vancouver or jam clock)
//   effects,                   // weather.js survivalEffects() output (optional)
//   sleeping = false,          // WO-009 sleep state
//   sheltered = false,         // indoors / under cover: no weather exposure
// }
// Returns { damage, causes, events } — damage is for the caller to
// apply to the character's health; this module never reaches into
// another system's state.
export function updateSurvival(state, dtSec, env = {}) {
  const d = state.dials;
  const dt = Number.isFinite(dtSec) ? Math.max(0, dtSec) : 0;
  const gameHours = dt * 24 / d.dayLengthSec;
  const dtMin = dt / 60;
  const effects = env.effects || null;
  const sleeping = env.sleeping === true;
  const sheltered = env.sheltered === true;
  const events = [];

  // Hunger — the day resets nothing (§3.5).
  state.hunger = clamp100(state.hunger
    - d.hungerDrainPerGameHour * gameHours * (sleeping ? d.hungerSleepDrainFactor : 1));

  // Wet / cold — real weather in, body loads out. Sheltered means the
  // weather never reaches the body; unexposed bodies dry and warm.
  const wetRate = sheltered ? 0 : (effects?.wetRate || 0);
  if (wetRate > 0) state.wet = clamp100(state.wet + wetRate * d.wetGainPerMinAtFullRate * dtMin);
  else state.wet = clamp100(state.wet - d.wetDryPerGameHour * gameHours);
  const coldRate = sheltered ? 0 : (effects?.coldRate || 0);
  if (coldRate > 0) state.cold = clamp100(state.cold + coldRate * d.coldGainPerMinAtFullRate * dtMin);
  else state.cold = clamp100(state.cold - d.coldWarmPerGameHour * gameHours);

  // Exhaustion — sleep restores, but wet sleep degrades (§3.5).
  if (sleeping) {
    const factor = state.wet >= d.wetSleepThreshold ? d.wetSleepRestoreFactor : 1;
    state.exhaustion = clamp100(state.exhaustion - d.exhaustionSleepRestorePerGameHour * gameHours * factor);
    if (state.exhaustion <= 0 && state.collapsed) {
      state.collapsed = false;
      events.push({ type: 'recovered' });
    }
  } else {
    state.exhaustion = clamp100(state.exhaustion + d.exhaustionDrainPerGameHour * gameHours);
    if (state.exhaustion >= 100 && !state.collapsed) {
      state.collapsed = true;
      events.push({ type: 'collapse' }); // §3.6: sleeps where they lie
    }
  }

  // The night, and whether the day economy is open.
  const hourFloat = Number.isFinite(env.hourFloat) ? env.hourFloat : 12;
  state.hazard = hazardPressure(hourFloat, d);
  state.servicesOpen = isServiceHour(hourFloat, d);

  // Damage for ignoring the pressures. Returned, never applied here.
  const causes = { starvation: 0, exposure: 0, exhaustion: 0 };
  if (state.hunger <= 0) causes.starvation = d.starveDamagePerGameHour * gameHours;
  if (state.wet >= d.exposureDamageThreshold && state.cold >= d.exposureDamageThreshold) {
    causes.exposure = d.coldDamagePerGameHour * gameHours;
  }
  if (state.exhaustion >= 100) causes.exhaustion = d.exhaustionDamagePerGameHour * gameHours;
  const damage = causes.starvation + causes.exposure + causes.exhaustion;
  if (damage > 0) {
    state.damageByCause.starvation += causes.starvation;
    state.damageByCause.exposure += causes.exposure;
    state.damageByCause.exhaustion += causes.exhaustion;
    events.push({ type: 'damage', damage, causes: { ...causes } });
  }

  state.events.push(...events);
  return { damage, causes, events };
}
