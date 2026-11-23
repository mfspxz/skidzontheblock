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
  // Overdose (CLOSURE Lane C): an OD downs the body and burns
  // health until it is reversed (naloxone) or the window passes.
  odDamagePerGameHour: 30,
  odWindowGameHours: 2,        // survived this long, the body keeps itself
  // Sanity (CLOSURE Lane C): sleeping rough costs, sleeping
  // housed restores — per game hour, by placement tier.
  sanityRoughPerGameHour: -2,  // street / doorway / squat
  sanityHousedPerGameHour: 3,  // shelter / couch / lockup
};

// Sanity writers (CLOSURE Lane C, GAP-AUDIT-BODY §3: sanity was a
// HUD number with zero writers). Event deltas — witnessing and
// using move the meter; sleep moves it in updateSurvival by tier.
export const SANITY_DELTAS = Object.freeze({
  witnessDig: -4,       // watching someone get dug
  witnessDeath: -10,    // watching a body become a stain
  witnessOd: -6,        // watching an overdose
  useSubstance: -2,     // using, per use (item deltas may add more)
  dugSelf: -8,          // being dug in the night
  housedNight: 6,       // a full housed night (dawn-side grant)
});

const ROUGH_TIERS = new Set(['street', 'doorway', 'squat']);
const HOUSED_TIERS = new Set(['shelter', 'couch', 'lockup']);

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
    damageByCause: { starvation: 0, exposure: 0, exhaustion: 0, od: 0 },
    events: [],
    // CLOSURE Lane C: sanity is a real meter now (writers:
    // applySanity/witness below + sleep-tier drift in the tick);
    // downed/od are the states the ambulance and the OD system
    // run on; lastHarmCause names what hurt the body last, for
    // the stain's cause plumbing.
    sanity: 100,
    downed: false,
    od: null,
    lastHarmCause: null,
  };
}

// A new life gets a fresh body (S6b F2 — Session One finding
// F2): survival is a boot singleton in the loop, and before this
// reset nothing restored it at respawn, so a body that died
// starving, soaked, frozen and spent woke the next character
// with the same loads and death-looped at the spawn. The reset
// is IN PLACE (the loop holds the state by reference) and
// restores exactly createSurvival's spawn values from the
// state's own dials: loads cleared, hunger at start, sanity
// whole, no OD, not downed, not collapsed, damage ledger zeroed.
// The ACCOUNT is untouched — stains, rep and the governor's
// chain persist across lives; only the body is new.
export function resetSurvival(state) {
  const d = state.dials;
  state.hunger = d.hungerStart;
  state.wet = d.wetStart;
  state.cold = d.coldStart;
  state.exhaustion = d.exhaustionStart;
  state.hazard = hazardPressure(12, d);
  state.servicesOpen = isServiceHour(12, d);
  state.collapsed = false;
  state.damageByCause = { starvation: 0, exposure: 0, exhaustion: 0, od: 0 };
  state.events = [];
  state.sanity = 100;
  state.downed = false;
  state.od = null;
  state.lastHarmCause = null;
  return state;
}

// Sanity moves by named events only — every change carries its
// cause, and the clamped delta actually applied is returned.
export function applySanity(state, delta, cause) {
  const before = state.sanity;
  state.sanity = clamp100(state.sanity + (Number.isFinite(delta) ? delta : 0));
  const event = { type: 'sanity', delta: state.sanity - before, cause, sanity: state.sanity };
  state.events.push(event);
  return event;
}

export function witness(state, kind) {
  const delta = SANITY_DELTAS[kind];
  if (delta === undefined) return null;
  return applySanity(state, delta, `witness:${kind}`);
}

// Overdose: cut product downs the body. The OD burns in
// updateSurvival until naloxone reverses it (reverseOverdose)
// or the window passes with the body still alive.
export function startOverdose(state, source = 'cut-product') {
  if (state.od) return { ok: false, code: 'already-overdosing' };
  state.od = { source, elapsedGameHours: 0 };
  state.downed = true;
  const event = { type: 'od-start', source };
  state.events.push(event);
  return { ok: true, event };
}

export function reverseOverdose(state) {
  if (!state.od) return { ok: false, code: 'no-overdose' };
  state.od = null;
  state.downed = false;
  const event = { type: 'od-reversed' };
  state.events.push(event);
  return { ok: true, event };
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

  // Sanity drift from where the body sleeps (CLOSURE Lane C):
  // rough tiers cost, housed tiers restore — the placement tier
  // rides in on env.sleepTier when the host knows it.
  if (sleeping && env.sleepTier) {
    if (ROUGH_TIERS.has(env.sleepTier)) {
      state.sanity = clamp100(state.sanity + d.sanityRoughPerGameHour * gameHours);
    } else if (HOUSED_TIERS.has(env.sleepTier)) {
      state.sanity = clamp100(state.sanity + d.sanityHousedPerGameHour * gameHours);
    }
  }

  // Overdose burn (CLOSURE Lane C): while the OD state stands,
  // it damages at its own rate under its own cause; surviving
  // the window clears it (the body keeps itself — barely).
  let odDamage = 0;
  if (state.od) {
    state.od.elapsedGameHours += gameHours;
    odDamage = d.odDamagePerGameHour * gameHours;
    if (state.od.elapsedGameHours >= d.odWindowGameHours) {
      state.od = null;
      state.downed = false;
      events.push({ type: 'od-survived' });
    }
  }

  // Damage for ignoring the pressures. Returned, never applied here.
  const causes = { starvation: 0, exposure: 0, exhaustion: 0, od: odDamage };
  if (state.hunger <= 0) causes.starvation = d.starveDamagePerGameHour * gameHours;
  if (state.wet >= d.exposureDamageThreshold && state.cold >= d.exposureDamageThreshold) {
    causes.exposure = d.coldDamagePerGameHour * gameHours;
  }
  if (state.exhaustion >= 100) causes.exhaustion = d.exhaustionDamagePerGameHour * gameHours;
  const damage = causes.starvation + causes.exposure + causes.exhaustion + causes.od;
  if (damage > 0) {
    state.damageByCause.starvation += causes.starvation;
    state.damageByCause.exposure += causes.exposure;
    state.damageByCause.exhaustion += causes.exhaustion;
    state.damageByCause.od += causes.od;
    // The stain's cause plumbing starts here: the dominant
    // cause of the most recent harm is named on the state.
    const dominant = Object.entries(causes).sort((a, b) => b[1] - a[1])[0];
    if (dominant && dominant[1] > 0) {
      state.lastHarmCause = dominant[0] === 'starvation' ? 'starved'
        : dominant[0] === 'exposure' ? 'cold'
          : dominant[0];
    }
    events.push({ type: 'damage', damage, causes: { ...causes } });
  }

  state.events.push(...events);
  return { damage, causes, events };
}
