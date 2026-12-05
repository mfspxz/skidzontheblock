// Effects — the item-effects / powerup system (CLOSURE Lane C,
// gap register 2026-11-23: GAP-AUDIT-BODY §1, §3, §6.1).
//
// Before this module the catalog sold soup whose description said
// "Do not eat the merchandise" and coffee with "no simulated
// health claims", survival.applyEat() had zero callers, and the
// Night Presses In hazard curve was computed every tick and read
// by nothing. This module is the missing consumer layer:
//
//   ITEM_EFFECTS  — every consumable's effect as DATA (hunger,
//                   health, exhaustion, wet/cold loads, sanity,
//                   and a timed buff where the design calls for
//                   one). useItem() is the EAT/USE verb: it folds
//                   one held item into the survival state through
//                   survival.applyEat() and returns a receipt —
//                   every delta named, nothing silent.
//   Timed buffs   — coffee's wired window, weed's calm, acid's
//                   hazard immunity. Buffs are dealt by STOCK
//                   (you hold the item or you don't), never rolled
//                   at use (chance doctrine). tickEffects()
//                   expires them by the clock.
//   exposureFactor— the hazard curve finally consumed: exposure
//                   = f(hazard) as a DERIVED multiplier on
//                   detection/dig exposure — exposure, not rolls.
//                   Acid zeroes the hazard contribution; weed's
//                   calm shaves it. Sources are named.
//   The food line — createFoodLine(): the block's food places
//                   and food banks deal a finite number of free
//                   meals per day, dealt deterministically from
//                   the day key (same day + same place = same
//                   line), without replacement.
//   Downed / OD   — receiveDamage() is the lethal-damage door:
//                   a survivable lethal hit leaves the body
//                   DOWNED at 1 HP (the ambulance's dispatch
//                   condition, state.downed, is finally set by
//                   something); a second lethal hit while downed
//                   kills, and names the cause. takeCutProduct()
//                   is the OD door: cut product downs the body
//                   into survival's OD state; naloxone (a catalog
//                   item, free) reverses it via useItem().
//
// This module never reaches into another system's state except
// through the survival state's own exported functions and the
// vitals object the caller hands it ({ health }) — the same
// decoupling survival.js keeps.

import { applyEat, startOverdose, reverseOverdose } from '../survival.js';

// --- item effects, as data --------------------------------------
// Deltas are instant unless a buff is named. exhaustion is
// signed the way survival stores it: negative restores.
// wet/cold are body loads: negative dries/warms.
export const ITEM_EFFECTS = Object.freeze({
  soup: Object.freeze({
    hunger: 35, health: 2, wet: -10, cold: -20, sanity: 1, buff: null,
    note: 'Hot soup: a meal, and warmth against the loads.',
  }),
  meal: Object.freeze({
    hunger: 70, health: 6, sanity: 3, buff: null,
    note: 'A real meal — the food-bank line and the kitchens serve these.',
  }),
  snack: Object.freeze({
    hunger: 15, sanity: 1, buff: null,
    note: 'Corner-store calories. Better than nothing, barely.',
  }),
  coffee: Object.freeze({
    hunger: 5, exhaustion: -25, cold: -5,
    buff: Object.freeze({ id: 'wired', durationSec: 120 }),
    note: 'Restedness now, a wired window after.',
  }),
  energy_drink: Object.freeze({
    hunger: 5, exhaustion: -40, sanity: -2,
    buff: Object.freeze({ id: 'wired', durationSec: 180 }),
    note: 'Restedness at a price your head pays later.',
  }),
  weed: Object.freeze({
    hunger: 10, sanity: 12, exhaustion: 5,
    buff: Object.freeze({ id: 'calm', durationSec: 300 }),
    note: 'The rare luxury: calm. Faces soften; prices soften with them.',
  }),
  acid: Object.freeze({
    sanity: -8,
    buff: Object.freeze({ id: 'acid', durationSec: 240 }),
    note: 'The rare invincibility window: the night cannot see you. Dealt by stock, never rolled.',
  }),
  cigarettes: Object.freeze({
    hunger: -3, sanity: 4, exhaustion: 2, buff: null,
    note: 'Appetite traded for a steadier hand.',
  }),
  naloxone: Object.freeze({
    special: 'reverse-od',
    note: 'Reverses an overdose — yours, or the body next to you.',
  }),
});

export const EFFECT_TABLE = Object.freeze({
  // exposure = 1 + hazard * hazardWeight, before buffs.
  hazardWeight: 1.5,
  calmExposureFactor: 0.9,   // weed calm: exposure shaved, not erased
  calmPriceFactor: 0.95,     // weed calm: NPC prices soften 5%
  // Downed: a survivable lethal hit leaves this much health.
  downedHealth: 1,
  // Causes the ambulance can still answer — a downed body can be
  // treated back. 'bus' is NOT survivable: 24 damage at speed is
  // the flat skin, not a treatment.
  survivableCauses: Object.freeze(['cold', 'wet', 'starved', 'exhaustion', 'rival', 'dug', 'od', 'puddle', 'traffic']),
});

export const FOOD_TABLE = Object.freeze({
  // Servings dealt per place per day, by place kind. The line is
  // finite and dealt without replacement (chance doctrine).
  servingsByKind: Object.freeze({ food: 3, services: 6, pub: 1, convenience: 1, pharmacy: 0 }),
  // Services and named food banks serve free; food places charge
  // the catalog meal price (the caller settles the cash).
  freeKinds: Object.freeze(['services']),
  freeNamePattern: /food bank|salvation|mission|carnegie|gathering place|union gospel/i,
  mealItemId: 'meal',
});

// --- effect state -------------------------------------------------

export function createEffectState() {
  return {
    clockSec: 0,
    active: [],   // [{ id, expiresAtSec }]
    log: [],      // receipts of every useItem / buff event
  };
}

export function buffActive(fx, id) {
  return fx.active.some((b) => b.id === id && b.expiresAtSec > fx.clockSec);
}

export function tickEffects(fx, dtSec) {
  const dt = Number.isFinite(dtSec) ? Math.max(0, dtSec) : 0;
  fx.clockSec += dt;
  const expired = [];
  fx.active = fx.active.filter((b) => {
    if (b.expiresAtSec <= fx.clockSec) { expired.push(b.id); return false; }
    return true;
  });
  for (const id of expired) fx.log.push({ type: 'buff-expired', id, atSec: fx.clockSec });
  return expired;
}

// NPC price calm (weed): a derived factor, shown true to callers.
export function priceCalmFactor(fx) {
  return buffActive(fx, 'calm') ? EFFECT_TABLE.calmPriceFactor : 1;
}

// The Night Presses In, consumed at last: hazard becomes an
// EXPOSURE multiplier (detection/dig exposure — never a roll).
// Acid immunity zeroes the hazard contribution outright.
export function exposureFactor(survival, fx) {
  const hazard = Number.isFinite(survival?.hazard) ? survival.hazard : 0;
  const sources = [`hazard ${hazard.toFixed(2)}`];
  let factor = 1 + hazard * EFFECT_TABLE.hazardWeight;
  if (fx && buffActive(fx, 'acid')) {
    factor = 1;
    sources.push('acid: hazard contribution zeroed');
  } else if (fx && buffActive(fx, 'calm')) {
    factor *= EFFECT_TABLE.calmExposureFactor;
    sources.push('calm: exposure ×0.9');
  }
  return { factor, hazard, sources };
}

// --- the EAT/USE verb ----------------------------------------------
// survival: a survival.js state. vitals: { health } — the
// character's pool, owned by the caller, mutated by the deltas
// and returned in the receipt. Returns a receipt naming every
// delta actually applied (clamped deltas, shown true).
export function useItem(fx, survival, vitals, itemId) {
  const def = ITEM_EFFECTS[itemId];
  if (!def) return { ok: false, code: 'no-effect', itemId };
  if (def.special === 'reverse-od') {
    const rev = reverseOverdose(survival);
    if (!rev.ok) return { ok: false, code: rev.code, itemId };
    const receipt = { ok: true, itemId, special: 'reverse-od', events: [rev.event] };
    fx.log.push({ type: 'use', itemId, atSec: fx.clockSec, special: 'reverse-od' });
    return receipt;
  }
  const deltas = {};
  if (def.hunger) {
    const ev = applyEat(survival, def.hunger);
    deltas.hunger = ev.amount;
  }
  if (def.health && vitals) {
    const before = vitals.health;
    vitals.health = Math.max(0, Math.min(100, vitals.health + def.health));
    deltas.health = vitals.health - before;
  }
  if (def.exhaustion) {
    const before = survival.exhaustion;
    survival.exhaustion = Math.max(0, Math.min(100, survival.exhaustion + def.exhaustion));
    deltas.exhaustion = survival.exhaustion - before;
  }
  if (def.wet) {
    const before = survival.wet;
    survival.wet = Math.max(0, Math.min(100, survival.wet + def.wet));
    deltas.wet = survival.wet - before;
  }
  if (def.cold) {
    const before = survival.cold;
    survival.cold = Math.max(0, Math.min(100, survival.cold + def.cold));
    deltas.cold = survival.cold - before;
  }
  if (def.sanity) {
    const before = survival.sanity;
    survival.sanity = Math.max(0, Math.min(100, survival.sanity + def.sanity));
    deltas.sanity = survival.sanity - before;
  }
  let buff = null;
  if (def.buff) {
    buff = { id: def.buff.id, expiresAtSec: fx.clockSec + def.buff.durationSec };
    fx.active = fx.active.filter((b) => b.id !== buff.id);
    fx.active.push(buff);
  }
  const receipt = { ok: true, itemId, deltas, buff, note: def.note };
  fx.log.push({ type: 'use', itemId, atSec: fx.clockSec, deltas: { ...deltas }, buff: buff ? buff.id : null });
  return receipt;
}

// --- downed & OD -----------------------------------------------------
// The lethal-damage door. Applies damage to the vitals pool; a
// survivable lethal hit leaves the body DOWNED (survival.downed
// set — the ambulance dispatch condition in v1-entities
// updateMedical reads exactly this flag) instead of dead. A
// lethal hit while already downed, or a non-survivable cause,
// kills — and the return names the cause for the stain.
export function receiveDamage(fx, survival, vitals, amount, cause) {
  const dmg = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  vitals.health = Math.max(0, vitals.health - dmg);
  if (dmg > 0) survival.lastHarmCause = cause || survival.lastHarmCause;
  if (vitals.health > 0) return { dead: false, downed: survival.downed === true, health: vitals.health };
  if (!survival.downed && EFFECT_TABLE.survivableCauses.includes(cause)) {
    survival.downed = true;
    vitals.health = EFFECT_TABLE.downedHealth;
    const event = { type: 'downed', cause };
    survival.events.push(event);
    return { dead: false, downed: true, health: vitals.health, event };
  }
  return { dead: true, downed: false, cause: cause || 'dead', health: 0 };
}

// Using cut product: the bag was dealt cut (the dealing system's
// dealt contents — never a roll at use), and using it downs the
// body into an overdose. Clean product used normally routes
// through useItem() like anything else.
export function takeCutProduct(fx, survival, vitals, itemId) {
  const ev = startOverdose(survival, itemId);
  if (!ev.ok) return { ok: false, code: ev.code };
  fx.log.push({ type: 'od', itemId, atSec: fx.clockSec });
  return { ok: true, downed: true, event: ev.event };
}

// --- the food line ---------------------------------------------------
// The block feeds people: every food place and food bank deals a
// finite number of meals per day. The deal is a pure function of
// (dayKey, place) — FNV-1a over the pair, the estate's stable-id
// idiom — so the same day at the same place deals the same line,
// and serving is without replacement.

function dealHash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function createFoodLine(places, dayKey) {
  const dealt = new Map();
  for (const place of places || []) {
    const cap = FOOD_TABLE.servingsByKind[place.kind] ?? 0;
    if (cap <= 0) continue;
    const servings = dealHash(`${dayKey}|${place.id || place.name}`) % (cap + 1);
    const free = FOOD_TABLE.freeKinds.includes(place.kind)
      || FOOD_TABLE.freeNamePattern.test(place.name || '');
    dealt.set(place.id || place.name, {
      place, servings, free, itemId: FOOD_TABLE.mealItemId,
    });
  }
  return {
    dayKey,
    // Zone flavour: what the line at this place serves today.
    menuAt(placeId) {
      const line = dealt.get(placeId);
      if (!line) return null;
      return {
        placeId, itemId: line.itemId, servingsLeft: line.servings,
        free: line.free, zoneId: line.place.zoneId || null,
        label: line.free ? 'the line (free)' : 'the kitchen',
      };
    },
    serve(placeId) {
      const line = dealt.get(placeId);
      if (!line) return { ok: false, code: 'no-line-here' };
      if (line.servings <= 0) return { ok: false, code: 'line-empty', placeId };
      line.servings -= 1;
      return {
        ok: true, placeId, itemId: line.itemId, free: line.free,
        servingsLeft: line.servings, zoneId: line.place.zoneId || null,
      };
    },
    places() { return [...dealt.keys()]; },
  };
}
