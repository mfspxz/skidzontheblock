// npc-exchange.js — U-015 DIEGETIC EXCHANGE: the Phase 0 slice of
// NPC cognition (the accounting + selection layer WO-107 will
// drive in Phase 1).
//
// What this is: NPC offers and barks are SELECTED from live state —
// the WO-005 governor's verified totals (rep, tier, faction
// meters) and the WO-006 faction gates/bands — never rolled. Each
// NPC carries a token budget (a dial). While budget remains,
// selection is state-driven and every serve is charged the line's
// exact token cost. At zero budget the scripted fallback lines
// engage, free of charge, and the ledger shows exactly where the
// budget went. There is no backend and no LLM call in this layer:
// Phase 1 cognition generates lines; this layer decides which
// lines may be served, what they cost, and proves the accounting.
//
// CHANCE-DOCTRINE: selection is deterministic — same state in,
// same line out. Fallback rotation is a per-NPC counter, not a
// roll. Token counting is the Phase 0 word tokenizer below; the
// Phase 1 swap point is that one function.
//
// Gates: G1 offline/single-player. G2 no polling — serve() is
// called on player events. G3 every number is a dial. G4 manual
// section drafted in receipts/U-015-laneC.md.

import { Factions } from './systems/factions.js';
import { TIER_ORDER } from './systems/governor.js';

// ---------------------------------------------------------------- dials

export const NPC_EXCHANGE_DIALS = {
  defaultTokenBudget: 1200,   // dial: tokens each NPC starts with
};

// Phase 0 tokenizer: one token per whitespace-separated word.
// Exact, deterministic, and auditable — the accounting tests pin
// budgets to this count. WO-107 replaces this function with the
// serving model's real tokenizer; nothing else changes.
export function tokenCount(text) {
  return String(text).trim().split(/\s+/).filter(Boolean).length;
}

// ------------------------------------------------------------ NPC lines
//
// Line conditions (all optional; every present condition must
// pass): faction+minMeter / maxMeter on a faction meter, gate (a
// WO-006 factions gate id), minTier on the governor tier, hours
// [start, end) Vancouver window (wraps midnight when start > end).
// priority: lower serves first among eligible lines; definition
// order breaks ties.

export const SHIPPED_NPCS = [
  {
    id: 'vic', name: 'Vic', faction: 'DEALERS',
    lines: [
      { id: 'vic-audience', kind: 'offer', priority: 0, gate: 'audience:dealers',
        text: 'You get the audience price and the quiet corner. Fifty up buys manners.' },
      { id: 'vic-regulars', kind: 'offer', priority: 1, faction: 'DEALERS', minMeter: 30,
        text: 'Regulars rate. The corner knows your face now.' },
      { id: 'vic-night', kind: 'offer', priority: 2, hours: [20, 4],
        text: 'Night price, night rules. Cash first, talk after.' },
      { id: 'vic-standard', kind: 'offer', priority: 3,
        text: 'Price is the price. Everybody pays the corner tax.' },
      { id: 'vic-heat', kind: 'bark', priority: 0, faction: 'LAW', maxMeter: -20,
        text: 'Heat is up. Nothing moves till it cools. Walk on.' },
      { id: 'vic-bark', kind: 'bark', priority: 1,
        text: 'You buying or just warming the concrete?' },
    ],
    fallback: [
      'Vic shrugs and looks past you, at the traffic.',
      'Vic says nothing. The corner says it for him.',
    ],
  },
  {
    id: 'ana', name: 'Ana', faction: 'OUTREACH',
    lines: [
      { id: 'ana-couch', kind: 'offer', priority: 0, gate: 'spot:couch',
        text: 'There is a couch with your name on it tonight. Come by before ten.' },
      { id: 'ana-meal', kind: 'offer', priority: 1, faction: 'OUTREACH', minMeter: 10,
        text: 'Kitchen still has plates. Tell them Ana sent you.' },
      { id: 'ana-night', kind: 'bark', priority: 0, hours: [22, 6],
        text: 'Cold gets into the bones out here. Find a doorway with a roof lip.' },
      { id: 'ana-standard', kind: 'offer', priority: 2,
        text: 'Water, socks, and a list of doors that open. That is the whole pitch.' },
      { id: 'ana-bark', kind: 'bark', priority: 1,
        text: 'You look like sleep owes you money.' },
    ],
    fallback: [
      'Ana hands you a pamphlet and a tired smile.',
      'Ana is mid-conversation with someone who needs her more.',
    ],
  },
  {
    id: 'doyle', name: 'Doyle', faction: 'SECURITY',
    lines: [
      { id: 'doyle-shift', kind: 'offer', priority: 0, faction: 'SECURITY', minMeter: 10,
        text: 'Mall needs a night walker. Quiet shoes, quiet mouth, cash Friday.' },
      { id: 'doyle-pass', kind: 'offer', priority: 1, faction: 'SECURITY', minMeter: 30,
        text: 'You are on my pass list. Loading dock stays unlocked for you.' },
      { id: 'doyle-warn', kind: 'bark', priority: 0, faction: 'DEALERS', minMeter: 30,
        text: 'I see the corner work. Keep it off my sightline and we are fine.' },
      { id: 'doyle-bark', kind: 'bark', priority: 1,
        text: 'Move along means move along. Nothing personal.' },
    ],
    fallback: [
      'Doyle taps his flashlight twice and turns away.',
      'Doyle is watching a camera feed, not you.',
    ],
  },
  {
    id: 'park', name: 'Sergeant Park', faction: 'LAW',
    lines: [
      { id: 'park-audience', kind: 'offer', priority: 0, minTier: 'T3',
        text: 'You have a reputation that reaches my desk. Talk, carefully.' },
      { id: 'park-respect', kind: 'bark', priority: 0, faction: 'LAW', minMeter: 20,
        text: 'Keep the block boring and we will never have a problem.' },
      { id: 'park-heat', kind: 'bark', priority: 0, faction: 'LAW', maxMeter: -50,
        text: 'I know the face now. That is not a compliment.' },
      { id: 'park-standard', kind: 'bark', priority: 1,
        text: 'Everything legal stays boring. Keep it that way.' },
    ],
    fallback: [
      'Sergeant Park writes something in a notebook. Not about you. Probably.',
      'Sergeant Park is already talking into a radio.',
    ],
  },
];

// ------------------------------------------------------------- exchange

function inWindow(hour, [start, end]) {
  if (start <= end) return hour >= start && hour < end;
  return hour >= start || hour < end;
}

// Evaluate one line's conditions against governor state. Returns
// { eligible, reasons, failures } — reasons name the state that
// selected the line (doctrine: every outcome traceable).
function evaluate(line, totals, governor, hour) {
  const reasons = []; const failures = [];
  if (line.faction && (line.minMeter !== undefined || line.maxMeter !== undefined)) {
    const meter = totals.meters[line.faction];
    if (line.minMeter !== undefined) {
      if (meter >= line.minMeter) reasons.push(`${line.faction} meter ${meter} ≥ ${line.minMeter}`);
      else failures.push(`${line.faction} meter ${meter} < ${line.minMeter}`);
    }
    if (line.maxMeter !== undefined) {
      if (meter <= line.maxMeter) reasons.push(`${line.faction} meter ${meter} ≤ ${line.maxMeter}`);
      else failures.push(`${line.faction} meter ${meter} > ${line.maxMeter}`);
    }
  }
  if (line.gate) {
    const g = Factions.checkGate(governor, line.gate);
    if (g.open) reasons.push(`gate ${line.gate} open (${g.kind} ${g.current} ≥ ${g.required})`);
    else failures.push(`gate ${line.gate} closed (${g.current} < ${g.required})`);
  }
  if (line.minTier) {
    if (TIER_ORDER.indexOf(totals.tier) >= TIER_ORDER.indexOf(line.minTier)) {
      reasons.push(`tier ${totals.tier} ≥ ${line.minTier}`);
    } else failures.push(`tier ${totals.tier} < ${line.minTier}`);
  }
  if (line.hours) {
    if (inWindow(hour, line.hours)) reasons.push(`hour ${hour} inside [${line.hours[0]}, ${line.hours[1]})`);
    else failures.push(`hour ${hour} outside [${line.hours[0]}, ${line.hours[1]})`);
  }
  return { eligible: failures.length === 0, reasons, failures };
}

export function createNpcExchange(options = {}) {
  const governor = options.governor;
  if (!governor || typeof governor.totals !== 'function') {
    throw new Error('createNpcExchange needs a WO-005 governor');
  }
  const dials = { ...NPC_EXCHANGE_DIALS, ...(options.dials || {}) };
  const defs = new Map((options.npcs || SHIPPED_NPCS).map((n) => [n.id, n]));
  const budgets = new Map();
  const fallbackIdx = new Map();
  const ledger = [];
  let seq = 0;

  const budgetOf = (npcId) => {
    if (!budgets.has(npcId)) {
      const def = defs.get(npcId);
      budgets.set(npcId, def && def.budget !== undefined ? def.budget : dials.defaultTokenBudget);
    }
    return budgets.get(npcId);
  };

  // Full eligibility report for an NPC's lines of one kind —
  // the WO-107 debugging surface, and how tests prove state
  // changes alter what's on the table.
  function eligible(npcId, ctx = {}) {
    const def = defs.get(npcId);
    if (!def) return null;
    const hour = ctx.hour !== undefined ? ctx.hour : 12;
    const kind = ctx.kind || 'offer';
    const totals = governor.totals();
    return def.lines
      .filter((l) => l.kind === kind)
      .map((line, idx) => ({
        line, idx,
        cost: tokenCount(line.text),
        ...evaluate(line, totals, governor, hour),
      }))
      .sort((a, b) => ((a.line.priority ?? 99) - (b.line.priority ?? 99)) || (a.idx - b.idx));
  }

  function serveFallback(def, kind, why) {
    const idx = fallbackIdx.get(def.id) || 0;
    fallbackIdx.set(def.id, idx + 1);
    const text = def.fallback[idx % def.fallback.length];
    seq += 1;
    const entry = {
      seq, npcId: def.id, kind, mode: 'fallback', lineId: null,
      cost: 0, budgetAfter: budgetOf(def.id),
    };
    ledger.push(entry);
    return {
      npcId: def.id, npcName: def.name, mode: 'fallback', kind,
      lineId: null, text, cost: 0,
      budgetBefore: entry.budgetAfter, budgetAfter: entry.budgetAfter,
      reasons: [why],
    };
  }

  // Serve one line of `kind` ('offer' | 'bark') for an NPC.
  // State-driven while budget remains and an eligible line is
  // affordable; scripted fallback at zero budget (or when nothing
  // eligible fits the remaining budget — the budget is never
  // overdrawn and never goes negative).
  function serve(npcId, ctx = {}) {
    const def = defs.get(npcId);
    if (!def) return null;
    const kind = ctx.kind || 'offer';
    const before = budgetOf(npcId);
    if (before <= 0) return serveFallback(def, kind, 'token budget exhausted — scripted fallback');
    const report = eligible(npcId, ctx);
    const pick = report.find((r) => r.eligible && r.cost <= before);
    if (!pick) {
      const anyEligible = report.some((r) => r.eligible);
      return serveFallback(def, kind, anyEligible
        ? `remaining budget ${before} cannot afford any eligible line — scripted fallback`
        : 'no state-driven line matched the current state — scripted fallback');
    }
    const after = before - pick.cost;
    budgets.set(npcId, after);
    seq += 1;
    ledger.push({
      seq, npcId, kind, mode: 'state', lineId: pick.line.id,
      cost: pick.cost, budgetAfter: after,
    });
    const result = {
      npcId, npcName: def.name, mode: 'state', kind,
      lineId: pick.line.id, text: pick.line.text, cost: pick.cost,
      budgetBefore: before, budgetAfter: after,
      reasons: pick.reasons.length ? pick.reasons : ['base line — no conditions'],
      state: governor.totals(),
    };
    if (def.faction === 'DEALERS') result.priceMultiplier = Factions.priceMultiplier(governor);
    return result;
  }

  return {
    dials, ledger,
    serve, eligible, budgetOf,
    tokenCount,
    spent: (npcId) => ledger.filter((e) => e.npcId === npcId).reduce((s, e) => s + e.cost, 0),
    resetBudget(npcId) {
      if (npcId) budgets.delete(npcId); else budgets.clear();
    },
  };
}
