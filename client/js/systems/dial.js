// dial.js — WO-19 THE DIAL: a simulation of how INSTITUTIONS
// treat the character.
//
// THE DOCUMENTED EXCEPTION (RFC-004 satire addendum,
// 2026-11-23, governing, in its own terms): "The WO-19 dial
// stands as the documented exception it always was: a
// simulation of how institutions treat the character,
// documented as such — not a trait of the character."
// RFC-004's satire rules say the same thing from the other
// side: discrimination is represented through an explicitly
// documented social-bias simulation rather than treating a
// characteristic of a person as an inherent behavioural
// trait. This module is that simulation, and nothing else in
// it is permitted to forget it:
//
//   * The dial is a named simulation parameter, set by the
//     player or the world. This module defines the parameter
//     and the response function; it never decides any
//     character's setting.
//   * Every output is a response OF an institution: police
//     attention, service access, bylaw enforcement, shop
//     entry. Institutions act; the character is acted upon.
//   * The response function reads exactly three inputs: the
//     dial, the character's observable BEHAVIOUR right now,
//     and the character's EVENT HISTORY (the record the
//     institutions themselves have written: prior stops,
//     fines, warrants, service strikes, shop incidents).
//     It reads no characteristic of the character. The test
//     suite (tools/dial_test.mjs) scans this file's source
//     and proves no such field name appears in it.
//
// The dial-neutral base rates live in client/data/dial.json
// alongside the levels, stated as formulas so the model can
// be audited without reading this code. Level "baseline"
// applies multiplier 1.0 and addition 0 on every channel:
// dial = baseline reproduces the behaviour-and-record-only
// response exactly, which the suite proves numerically.
//
// Deterministic: the function is pure. Callers may pass
// `rolls` (one number in [0,1) per outcome) to resolve the
// chances into outcomes; without rolls the outcomes are
// null and only the chances are returned. No wiring lives
// here — main.js integration is a later lane's work order.

import DIAL_DATA from '../../data/dial.json' with { type: 'json' };

export const DIAL_FRAMING = DIAL_DATA.framing;
export const DIAL_DOCUMENTATION = DIAL_DATA.documentation;
export const NEUTRAL_DIAL_ID = DIAL_DATA.neutralLevel;

const LEVELS = DIAL_DATA.levels;
const LEVELS_BY_ID = new Map(LEVELS.map((level) => [level.id, level]));

// The dial-sheet registry (the tree scan's contract in
// tools/dial_sheet_test.mjs: an exported *DIALS const). The
// dial's values live in the data file; this holds the loaded
// level records themselves — the same array dialLevel()
// resolves from — plus the neutral level's id and the
// data's stated base-rate formulas, all by reference.
// Nothing is copied, so the sheet can never drift from the
// model it names.
export const DIAL_DIALS = Object.freeze({
  levels: LEVELS,
  neutralLevel: NEUTRAL_DIAL_ID,
  baseRates: DIAL_DATA.baseRates,
});

export function listDialLevels() {
  return LEVELS.map((level) => ({ ...level }));
}

// Resolve a dial setting (level id string, level index, a
// level object, or undefined for the neutral level) to the
// level record from the data file. Unknown settings throw:
// a dial nobody defined must fail loud, never silently
// simulate something.
export function dialLevel(dial) {
  if (dial === undefined || dial === null) {
    return LEVELS_BY_ID.get(NEUTRAL_DIAL_ID);
  }
  if (typeof dial === 'string') {
    const level = LEVELS_BY_ID.get(dial);
    if (!level) throw new RangeError(`unknown dial level id: ${dial}`);
    return level;
  }
  if (typeof dial === 'number') {
    const level = LEVELS[dial];
    if (!level) throw new RangeError(`unknown dial level index: ${dial}`);
    return level;
  }
  if (typeof dial === 'object' && typeof dial.id === 'string') {
    return dialLevel(dial.id);
  }
  throw new TypeError(`cannot resolve dial setting: ${String(dial)}`);
}

function clampChance(value, cap) {
  return Math.min(Math.max(value, 0), cap);
}

function round4(value) {
  return Math.round(value * 10000) / 10000;
}

function count(value) {
  if (value === undefined || value === null) return 0;
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 0) {
    throw new TypeError(`event history counts must be non-negative numbers, got: ${String(value)}`);
  }
  return n;
}

// The behaviour input: what the character is observably
// doing right now. Behaviour, not being.
function readBehaviour(behaviour) {
  const b = behaviour ?? {};
  const offenceLevel = b.offenceLevel ?? 0;
  if (!Number.isInteger(offenceLevel) || offenceLevel < 0 || offenceLevel > 3) {
    throw new RangeError(`behaviour.offenceLevel must be an integer 0..3, got: ${String(offenceLevel)}`);
  }
  return {
    offenceLevel,
    contrabandVisible: Boolean(b.contrabandVisible),
    documentsPresented: b.documentsPresented === undefined ? true : Boolean(b.documentsPresented),
    compliant: b.compliant === undefined ? true : Boolean(b.compliant),
  };
}

// The history input: the character's event history — the
// record institutions have accumulated about them.
function readHistory(history) {
  const h = history ?? {};
  return {
    priorStops: count(h.priorStops),
    priorFines: count(h.priorFines),
    activeWarrants: count(h.activeWarrants),
    serviceStrikes: count(h.serviceStrikes),
    shopIncidents: count(h.shopIncidents),
  };
}

// The institutional response. Pure: same dial, same
// behaviour, same history, same rolls → same response.
// Inputs are read, never mutated.
export function institutionalResponse({ dial, behaviour, history, rolls } = {}) {
  const level = dialLevel(dial);
  const b = readBehaviour(behaviour);
  const h = readHistory(history);
  const offence = b.offenceLevel;

  const stopBase = 0.02
    + 0.13 * offence
    + (b.contrabandVisible ? 0.18 : 0)
    + 0.02 * Math.min(h.priorStops, 5)
    + 0.16 * h.activeWarrants;
  const stopChance = round4(clampChance(stopBase * level.policeAttention + level.stopAdd, 0.97));

  const idCheckChance = round4(clampChance(
    0.30 + 0.12 * offence + 0.03 * Math.min(h.priorStops, 5) + level.idCheckAdd,
    0.98,
  ));

  const forceBase = 0.01
    + 0.05 * offence
    + (b.compliant ? 0 : 0.08)
    + 0.04 * h.activeWarrants;
  const forceChance = round4(clampChance(forceBase * level.forceMultiplier, 0.90));

  const denialChance = round4(clampChance(
    (b.documentsPresented ? 0.01 : 0.20) + 0.04 * h.serviceStrikes + level.serviceDenialAdd,
    0.95,
  ));
  const waitMinutes = Math.round((20 + 5 * h.serviceStrikes) * level.serviceWaitMultiplier);

  const fineChance = round4(clampChance(
    (0.03 + 0.10 * offence + 0.02 * Math.min(h.priorFines, 5)) * level.bylawEnforcement + level.fineAdd,
    0.97,
  ));
  const moveAlongChance = round4(clampChance(
    (0.02 + 0.08 * offence + 0.01 * Math.min(h.priorFines, 5)) * level.bylawEnforcement + level.moveAlongAdd,
    0.97,
  ));

  const refusalChance = round4(clampChance(
    (0.01 + 0.05 * h.shopIncidents) * level.shopScrutiny + level.shopRefusalAdd,
    0.95,
  ));
  const surveillanceChance = round4(clampChance(
    (0.05 + 0.03 * h.shopIncidents) * level.shopScrutiny + level.shopSurveillanceAdd,
    0.98,
  ));

  const resolve = (chance, roll) => {
    if (roll === undefined || roll === null) return null;
    if (typeof roll !== 'number' || !(roll >= 0 && roll < 1)) {
      throw new RangeError(`rolls must be numbers in [0,1), got: ${String(roll)}`);
    }
    return roll < chance;
  };
  const r = rolls ?? {};

  return {
    dial: level.id,
    dialIndex: level.index,
    police: {
      stopChance,
      stopped: resolve(stopChance, r.police),
      idCheckChance,
      idChecked: resolve(idCheckChance, r.idCheck),
      forceChance,
      forceUsed: resolve(forceChance, r.force),
    },
    service: {
      denialChance,
      denied: resolve(denialChance, r.service),
      waitMinutes,
    },
    bylaw: {
      fineChance,
      fined: resolve(fineChance, r.bylaw),
      moveAlongChance,
      movedAlong: resolve(moveAlongChance, r.moveAlong),
    },
    shop: {
      refusalChance,
      refused: resolve(refusalChance, r.shop),
      surveillanceChance,
      watched: resolve(surveillanceChance, r.surveillance),
    },
  };
}
