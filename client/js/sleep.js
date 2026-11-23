// Sleep — sleep spots, placements, scripted diggers, hazard
// events, and the night simulation. WO-009 (spec §3.6), the full
// unit: WO-010 built only the dig primitive (digSleeper in
// stain.js); this module is everything around it.
//
// THE RULES (spec §3.6): a character must sleep. Log off — or
// collapse from exhaustion — and the character sleeps WHERE THEY
// LIE, or at their chosen sleep spot if one is set. The body
// stays in the world, visible, for the duration. Sleepers can be
// DUG for 10–90% of cash on hand (digSleeper, stain.js), never
// of locker contents, never of rep. Sleep spot quality is the
// defence stat. A character who sleeps un-dug banks the night's
// surviving cash toward status (§3.2 consumes the report).
//
// Local/offline half: the night is a deterministic simulation
// over injected rng; Phase 1 serves the same shapes live.
//
// Dials live in SLEEP_DIALS (G3: config, not constants).

import { digSleeper } from './stain.js';
import { defaultStorage } from './replay.js';

export const SLEEP_DIALS = {
  nightHours: 8,           // hourly ticks per night, 22:00 → 06:00
  // §3.6 ladder, worst → best. Find chance per prowl, by tier.
  digChanceByTier: {
    street: 0.80, doorway: 0.60, squat: 0.42,
    shelter: 0.24, couch: 0.12, lockup: 0.04,
  },
  prowlChancePerHour: 0.55,  // a digger is out this hour
  hazardChancePerHour: 0.10, // a hazard event lands this hour
  maxDigsPerNight: 2,        // the block is cruel, not infinite
  sweepFindBonus: 0.25,      // 'sweep' vs rough tiers (street/doorway)
  roughTiers: ['street', 'doorway'],
};

// §3.6 quality ladder, worst → best. Rank is the defence order:
// open street < doorway < squat < shelter bed < couch (faction
// favour) < locker room / trike cab.
export const SPOT_TIERS = ['street', 'doorway', 'squat', 'shelter', 'couch', 'lockup'];

export function tierRank(tier) { return SPOT_TIERS.indexOf(tier); }

// --- sleep spots -------------------------------------------------------
// A spot is a world entity: a doorway, a squat, a shelter bed.
// Spots are content (zones place them); the store is a registry.

export function createSpot({ id, zone, x = 0, y = 0, tier, label = '' }) {
  if (!SPOT_TIERS.includes(tier)) throw new Error(`unknown sleep tier: ${tier}`);
  return { id, zone, x, y, tier, label };
}

export function createSpotRegistry(spots = []) {
  const byId = new globalThis.Map(spots.map((s) => [s.id, s]));
  return {
    add(spot) { byId.set(spot.id, spot); return spot; },
    get(id) { return byId.get(id) || null; },
    list(zone) {
      const all = [...byId.values()];
      return zone ? all.filter((s) => s.zone === zone) : all;
    },
    nearest(x, y, zone) {
      let best = null; let bestD = Infinity;
      for (const s of byId.values()) {
        if (zone && s.zone !== zone) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestD) { bestD = d; best = s; }
      }
      return best;
    },
  };
}

// --- placement -----------------------------------------------------------
// Log-off and collapse are the same placement: the chosen spot if
// set and known, else where they lie (street tier, worst defence).

export function placementFor(character, registry) {
  if (character.sleepSpotId && registry) {
    const spot = registry.get(character.sleepSpotId);
    if (spot) {
      return {
        kind: 'spot', spotId: spot.id, tier: spot.tier,
        zone: spot.zone, x: spot.x, y: spot.y,
      };
    }
  }
  return {
    kind: 'in-place', spotId: null, tier: 'street',
    zone: character.zone || 'core', x: character.x || 0, y: character.y || 0,
  };
}

// --- sleeper bodies --------------------------------------------------------
// The body remains in the world for the sleep duration: a record
// other systems (diggers, phantoms, the dawn count) can see.

const SLEEPER_KEY = 'skidz.sleepers.v1';

function readJSON(storage, key, fallback) {
  try {
    const raw = storage.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function writeJSON(storage, key, value) {
  storage.set(key, JSON.stringify(value));
}

export function createSleeperStore(storage = defaultStorage(), key = SLEEPER_KEY) {
  function all() { return readJSON(storage, key, []); }
  function persist(list) { writeJSON(storage, key, list); }
  return {
    put(sleeper) {
      const list = all().filter((s) => s.id !== sleeper.id);
      list.push(sleeper);
      persist(list);
      return sleeper;
    },
    get(id) { return all().find((s) => s.id === id) || null; },
    list(zone) {
      const list = all();
      return zone ? list.filter((s) => s.zone === zone) : list;
    },
    remove(id) {
      const list = all();
      const gone = list.find((s) => s.id === id) || null;
      persist(list.filter((s) => s.id !== id));
      return gone;
    },
  };
}

export function beginSleep({ character, placement, at = 0 }) {
  return {
    id: 'sl_' + character.name + '_' + at,
    charName: character.name,
    zone: placement.zone, x: placement.x, y: placement.y,
    tier: placement.tier, spotId: placement.spotId,
    startedAt: at,
  };
}

// --- scripted diggers ------------------------------------------------------
// SP diggers are named archetypes with a script: active hours
// (night ticks 0–7 = 22:00–06:00), a find bonus, and nerve — the
// best-defended tier they will risk. A digger who lacks the nerve
// for a sleeper's spot walks on.

export const DIGGERS = [
  { id: 'digger-shovel', name: 'Shovel', hours: [0, 7], findBonus: 0.05, nerve: 5 },
  { id: 'digger-marla', name: 'Marla', hours: [2, 6], findBonus: 0.10, nerve: 3 },
  { id: 'digger-kidgloves', name: 'Kid Gloves', hours: [0, 3], findBonus: 0.0, nerve: 1 },
];

// --- hazard events -----------------------------------------------------------
// The night presses in (§3.5): sweeps move on rough sleepers,
// rain fronts soak the street tier, a rival prowl doubles the
// hour's danger. Events are data; the sim applies them.

export const HAZARD_EVENTS = [
  { id: 'sweep', label: 'City sweep on the block' },
  { id: 'rainfront', label: 'Rain front rolls in off the harbour' },
  { id: 'rival-prowl', label: 'A rival crew works the same street' },
];

// --- the night -----------------------------------------------------------------
// One simulated night over hourly ticks. Every dig goes through
// digSleeper (stain.js): 10–90% of cash on hand, dream stain on
// the owner, locker structurally unreachable, rep never read.

export function simulateNight({
  account, character, placement, rng = Math.random, at = 0,
  replayRefFor = null, dials = SLEEP_DIALS,
}) {
  const cashBefore = character.cash;
  const report = {
    tier: placement.tier, spotId: placement.spotId, kind: placement.kind,
    hours: [], digs: [], hazards: [], totalStolen: 0,
    cashBefore, cashAfter: cashBefore, dug: false, soaked: false,
    cashBankedTowardStatus: 0,
  };
  const baseFind = dials.digChanceByTier[placement.tier] ?? dials.digChanceByTier.street;
  const rank = tierRank(placement.tier);

  for (let h = 0; h < dials.nightHours; h += 1) {
    const tick = { hour: h, prowl: false, hazard: null, dig: null };
    // Hazard first: it changes the hour's terms.
    let findBonus = 0;
    let extraProwl = false;
    if (rng() < dials.hazardChancePerHour) {
      const hz = HAZARD_EVENTS[Math.floor(rng() * HAZARD_EVENTS.length)];
      tick.hazard = hz.id;
      report.hazards.push({ hour: h, id: hz.id });
      if (hz.id === 'sweep' && dials.roughTiers.includes(placement.tier)) findBonus += dials.sweepFindBonus;
      if (hz.id === 'rainfront' && placement.tier === 'street') report.soaked = true;
      if (hz.id === 'rival-prowl') extraProwl = true;
    }
    // Prowl: is a digger out this hour (twice on a rival prowl)?
    const prowls = (rng() < dials.prowlChancePerHour ? 1 : 0) + (extraProwl ? 1 : 0);
    for (let p = 0; p < prowls && report.digs.length < dials.maxDigsPerNight; p += 1) {
      const out = DIGGERS.filter((d) => h >= d.hours[0] && h <= d.hours[1]);
      if (!out.length) break;
      const digger = out[Math.floor(rng() * out.length)];
      tick.prowl = true;
      if (rank > digger.nerve) continue; // walks on — not worth the risk
      const findChance = Math.min(0.95, Math.max(0, baseFind + digger.findBonus + findBonus));
      if (rng() < findChance && character.cash > 0) {
        const dig = digSleeper(account, character, {
          rng,
          diggerId: digger.id,
          replayRef: replayRefFor ? replayRefFor(digger.id) : null,
          at: at + h,
        });
        tick.dig = { diggerId: digger.id, stolen: dig.stolen, fraction: dig.fraction };
        report.digs.push({ hour: h, ...tick.dig });
        report.totalStolen += dig.stolen;
        report.dug = true;
      }
    }
    report.hours.push(tick);
  }

  report.cashAfter = character.cash;
  // §3.6: sleep is also the save — what survives the night intact
  // is what banks toward status (§3.2 consumes this figure).
  report.cashBankedTowardStatus = report.dug ? 0 : report.cashAfter;
  return report;
}

// --- rendering helper (wiring aid for main.js) -------------------------------
// A sleeper renders as a body lying where it lies. Plain canvas
// calls only; safe under the boot-test ctx stub.

export function drawSleeper(ctx, sleeper, camera = { x: 0, y: 0 }) {
  if (!sleeper) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.translate(Math.round(sleeper.x), Math.round(sleeper.y));
  ctx.fillStyle = '#5a6270';
  ctx.fillRect(-11, -3, 16, 6);  // body, lying down
  ctx.fillRect(5, -4, 6, 6);     // head
  ctx.fillStyle = '#cfe8ff';
  ctx.fillRect(8, -12, 2, 2);    // the first Z
  ctx.fillRect(11, -16, 3, 3);   // the second Z, drifting off
  ctx.restore();
}
