import { DTES_DATA } from '../dtes-places.js';

// Owns the dial sheet: every tunable number for status,
// factions, and character shape (spec section 3.1-3.3).
//
// Gate G3: dials are config, never constants buried in code.
// Systems read thresholds, amounts, and bands from here at
// call time. An operator (or a test) can retune the whole
// ladder with setDials() and no code changes. Shipped values
// below are the launch config, not the law.

const SHIPPED_DIALS = {
  character: {
    // Spec 3.7: locker base size; more slots are a shop item.
    lockerSlots: 4,
  },
  status: {
    // Spec 3.2: promotion needs rep threshold + cash-handled
    // total + faction condition, all three, from receipts.
    // rep is account-persistent; cashHandled and faction
    // meters are per-character (per life).
    tiers: {
      T1: { rep: 25, cashHandled: 250, factionMin: null },
      T2: { rep: 75, cashHandled: 1000, factionMin: 25 },
      T3: { rep: 200, cashHandled: 3000, factionMin: 50 },
      T4: { rep: 500, cashHandled: 10000, factionMin: 75 },
    },
    // Spec 3.2 unlock lists, by tier reached.
    unlocks: {
      T0: ['errands', 'depot'],
      T1: ['trike-shifts', 'paper-routes'],
      T2: ['dealing', 'commissions', 'better-sleep-spots'],
      T3: ['faction-audiences', 'crew-jobs', 'box-priority'],
      T4: ['golden-ghost', 'paper-leads-box'],
    },
  },
  factions: {
    // Spec 3.3: meters run -100..+100.
    meterMin: -100,
    meterMax: 100,
    // Opposed-pair action effects. The first two rows are
    // the spec 3.3 examples verbatim (dealing: DEALERS +,
    // LAW -; outreach work: OUTREACH +, DEALERS -). The
    // magnitudes and the remaining rows are shipped dial
    // values, tunable like everything else here.
    actions: {
      'dealing': { plus: { faction: 'DEALERS', amount: 10 }, minus: { faction: 'LAW', amount: 10 } },
      'outreach-work': { plus: { faction: 'OUTREACH', amount: 10 }, minus: { faction: 'DEALERS', amount: 10 } },
      'security-shift': { plus: { faction: 'SECURITY', amount: 10 }, minus: { faction: 'DEALERS', amount: 10 } },
      'inform': { plus: { faction: 'LAW', amount: 10 }, minus: { faction: 'DEALERS', amount: 10 } },
    },
    // A burn (fake bag sold, jam CONFIG.TRUST values kept):
    // the burned faction drops hard, account rep drops some,
    // and the account remembers the burn forever (trust.js).
    burn: { factionDelta: -30, repDelta: -10 },
    // Respect gates (WO-006): jobs, spots, and audiences
    // open/close at these dial thresholds.
    gates: {
      'job:crew-work': { kind: 'faction', faction: 'DEALERS', min: 30 },
      'job:dealing': { kind: 'tier', tier: 'T2' },
      'spot:couch': { kind: 'faction', faction: 'OUTREACH', min: 30 },
      'spot:squat': { kind: 'faction', faction: 'DEALERS', min: 10 },
      'audience:dealers': { kind: 'faction', faction: 'DEALERS', min: 50 },
    },
    // Dealer price bands by DEALERS meter, best band first:
    // the first band whose min the meter meets applies.
    priceBands: [
      { min: 50, multiplier: 0.9 },
      { min: 20, multiplier: 1.0 },
      { min: -19, multiplier: 1.1 },
      { min: -100, multiplier: 1.25 },
    ],
    // LAW attention as patrol pressure (spec 3.3): bands on
    // the LAW meter, best band first. Lower LAW respect ->
    // higher pressure level -> patrols lean on you harder.
    // DEAD-FRAME SWEEP (2026-11-24): aggroRadiusPx was
    // authored as px at the old 8 px/m frame (150/220/300
    // px = 18.75/27.5/37.5 m); at 32 px/m patrols aggroed
    // inside 4.7–9.4 m. Restated in metres × the world's
    // one scale (DTES_DATA.meta.pixelsPerMeter — never a
    // second constant). Receipt: receipts/DEAD-FRAME-SWEEP.md.
    lawBands: [
      { min: 20, level: 0, suspicionFloor: 0, patrolSpeedScale: 0.65, aggroRadiusPx: 0 },
      { min: -19, level: 1, suspicionFloor: 10, patrolSpeedScale: 0.8, aggroRadiusPx: 18.75 * DTES_DATA.meta.pixelsPerMeter },
      { min: -49, level: 2, suspicionFloor: 35, patrolSpeedScale: 1.0, aggroRadiusPx: 27.5 * DTES_DATA.meta.pixelsPerMeter },
      { min: -100, level: 3, suspicionFloor: 60, patrolSpeedScale: 1.15, aggroRadiusPx: 37.5 * DTES_DATA.meta.pixelsPerMeter },
    ],
  },
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function mergeInto(target, patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (isPlainObject(value) && isPlainObject(target[key])) mergeInto(target[key], value);
    else target[key] = clone(value);
  }
  return target;
}

let dials = clone(SHIPPED_DIALS);

export const Dials = {
  // Live dial sheet. Read at call time; do not cache values
  // across frames in module state.
  get() {
    return dials;
  },
  // Deep-merge a partial patch over the current sheet.
  set(patch) {
    if (!isPlainObject(patch)) throw new TypeError('Dials.set expects a plain object patch.');
    mergeInto(dials, patch);
    return dials;
  },
  reset() {
    dials = clone(SHIPPED_DIALS);
    return dials;
  },
  shipped() {
    return clone(SHIPPED_DIALS);
  },
};

export default Dials;
