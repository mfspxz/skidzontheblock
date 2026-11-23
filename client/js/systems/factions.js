// Owns factions + respect (spec 3.3, GTA 2 model): four
// meters — DEALERS, OUTREACH, SECURITY, LAW — moved by
// opposed-pair actions, gating jobs, prices, and spots, with
// LAW attention expressed as patrol pressure.
//
// This module holds no meter state. Meters live on the
// governor's life chain and are folded from receipts, so
// every move it makes is a committed, auditable transition.
// All amounts, gate thresholds, price bands, and LAW bands
// are dials (systems/dials.js), read at call time.

import { Dials } from './dials.js';
import { FACTION_IDS, TIER_ORDER } from './governor.js';

export const FACTIONS = FACTION_IDS;

function meters(governor) {
  return governor.totals().meters;
}

// Perform a named opposed-pair action from the dial table
// (dealing, outreach-work, security-shift, inform). The
// governor resolves the pair from dials at commit time and
// stores the concrete effects on the receipt.
function perform(governor, actionId) {
  return governor.propose({ type: 'faction-action', action: actionId });
}

// Move one meter directly (system-computed effects: quest
// outcomes, event fallout). Still a governor transition —
// receipted, clamped, auditable.
function adjust(governor, faction, delta, source = null) {
  return governor.propose({ type: 'faction-adjust', faction, delta, source });
}

// Respect gates: does this gate stand open for the current
// verified state? Gate definitions are dials; a gate checks
// either a faction meter or a status tier.
function checkGate(governor, gateId) {
  const def = Dials.get().factions.gates[gateId];
  if (!def) return { open: false, code: 'unknown-gate', gate: gateId, message: `No gate dial named ${gateId}.` };
  if (def.kind === 'faction') {
    const current = meters(governor)[def.faction];
    return {
      open: current >= def.min,
      gate: gateId, kind: 'faction', faction: def.faction, current, required: def.min,
    };
  }
  if (def.kind === 'tier') {
    const current = governor.totals().tier;
    return {
      open: TIER_ORDER.indexOf(current) >= TIER_ORDER.indexOf(def.tier),
      gate: gateId, kind: 'tier', current, required: def.tier,
    };
  }
  return { open: false, code: 'bad-gate-dial', gate: gateId, message: `Gate ${gateId} has unknown kind ${def.kind}.` };
}

// Dealer price multiplier for the current DEALERS meter:
// first dial band whose minimum the meter meets.
function priceMultiplier(governor, faction = 'DEALERS') {
  const meter = meters(governor)[faction];
  const bands = Dials.get().factions.priceBands;
  for (const band of bands) {
    if (meter >= band.min) return band.multiplier;
  }
  return bands[bands.length - 1].multiplier;
}

// LAW attention as patrol pressure (spec 3.3): a band on the
// LAW meter, not a wanted-star script. The game loop reads
// suspicionFloor / patrolSpeedScale / aggroRadiusPx and
// blends them with moment-to-moment suspicion.
function patrolPressure(governor) {
  const law = meters(governor).LAW;
  const bands = Dials.get().factions.lawBands;
  for (const band of bands) {
    if (law >= band.min) {
      return {
        level: band.level,
        suspicionFloor: band.suspicionFloor,
        patrolSpeedScale: band.patrolSpeedScale,
        aggroRadiusPx: band.aggroRadiusPx,
        law,
      };
    }
  }
  const last = bands[bands.length - 1];
  return { level: last.level, suspicionFloor: last.suspicionFloor, patrolSpeedScale: last.patrolSpeedScale, aggroRadiusPx: last.aggroRadiusPx, law };
}

export const Factions = { FACTIONS, meters, perform, adjust, checkGate, priceMultiplier, patrolPressure };

export default Factions;
