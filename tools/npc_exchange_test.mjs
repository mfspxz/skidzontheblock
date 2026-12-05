// Headless acceptance test — U-015 DIEGETIC EXCHANGE.
// NPC lines are selected from governor + faction state; the token
// budget accounting is exact to the token; the scripted fallback
// engages exactly at zero budget; state changes change what's
// offered. Run: node tools/npc_exchange_test.mjs
import { createGovernor } from '../client/js/systems/governor.js';
import { Factions } from '../client/js/systems/factions.js';
import {
  createNpcExchange, tokenCount, NPC_EXCHANGE_DIALS, SHIPPED_NPCS,
} from '../client/js/npc-exchange.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- tokenizer ----------
console.log('tokenizer');
ok(tokenCount('Price is the price.') === 4, 'one token per word');
ok(tokenCount('  spaced   out   words ') === 3, 'whitespace runs collapse');
ok(tokenCount('') === 0, 'empty text costs nothing');

// ---------- budget accounting: exact to the token ----------
console.log('budget accounting');
{
  const LINE = 'Four word line here.';
  const C = tokenCount(LINE);
  ok(C === 4, 'fixture line costs 4 tokens');
  const npc = {
    id: 'ledger-npc', name: 'Ledger', faction: 'OUTREACH', budget: C * 3,
    lines: [{ id: 'only-line', kind: 'offer', priority: 0, text: LINE }],
    fallback: ['Scripted silence.'],
  };
  const ex = createNpcExchange({ governor: createGovernor(), npcs: [npc] });
  ok(ex.budgetOf('ledger-npc') === C * 3, 'budget starts at the dial');
  const s1 = ex.serve('ledger-npc', { hour: 12 });
  ok(s1.mode === 'state' && s1.cost === C && s1.budgetAfter === C * 2, 'first serve charges exactly the line cost');
  const s2 = ex.serve('ledger-npc', { hour: 12 });
  ok(s2.mode === 'state' && s2.budgetAfter === C, 'second serve drains to one line of budget');
  const s3 = ex.serve('ledger-npc', { hour: 12 });
  ok(s3.mode === 'state' && s3.budgetAfter === 0, 'the serve that lands exactly on zero is still state-driven');
  const s4 = ex.serve('ledger-npc', { hour: 12 });
  ok(s4.mode === 'fallback' && s4.cost === 0 && s4.budgetAfter === 0,
    'fallback engages exactly at zero budget, free of charge');
  ok(s4.text === 'Scripted silence.', 'the scripted fallback line is what engages');
  ok(ex.spent('ledger-npc') === C * 3, 'spent total equals the drained budget to the token');
  const ledgerSum = ex.ledger.reduce((s, e) => s + e.cost, 0);
  ok(ledgerSum + ex.budgetOf('ledger-npc') === C * 3, 'ledger costs + remaining budget reconcile exactly');
  const s5 = ex.serve('ledger-npc', { hour: 12 });
  ok(s5.mode === 'fallback' && ex.budgetOf('ledger-npc') === 0, 'budget never goes negative');
}

// ---------- overspend protection ----------
console.log('overspend protection');
{
  const npc = {
    id: 'poor-npc', name: 'Poor', faction: 'LAW', budget: 3,
    lines: [{ id: 'pricey', kind: 'offer', priority: 0, text: 'This line costs four tokens.' }],
    fallback: ['Too poor to talk.'],
  };
  const ex = createNpcExchange({ governor: createGovernor(), npcs: [npc] });
  const s = ex.serve('poor-npc', { hour: 12 });
  ok(s.mode === 'fallback' && ex.budgetOf('poor-npc') === 3,
    'a line that does not fit the remaining budget is not served; budget untouched');
  ok(/budget/.test(s.reasons.join(' ')), 'the fallback names the budget as its cause');
}

// ---------- state drives selection ----------
console.log('state-driven selection');
{
  const gov = createGovernor();
  const ex = createNpcExchange({ governor: gov });
  const day = ex.serve('vic', { hour: 12 });
  ok(day.lineId === 'vic-standard', `stranger at noon gets the standard offer (got ${day.lineId})`);
  ok(day.priceMultiplier === 1.1, 'dealer price band at DEALERS 0 is the 1.1 band');
  const night = ex.serve('vic', { hour: 23 });
  ok(night.lineId === 'vic-night', 'time of day changes the offer (night line at 23:00)');
  ok(night.reasons.some((r) => /hour 23/.test(r)), 'the night serve names the hour as its cause');

  Factions.perform(gov, 'dealing'); Factions.perform(gov, 'dealing'); Factions.perform(gov, 'dealing');
  ok(gov.totals().meters.DEALERS === 30, 'governor records DEALERS 30 after three deals');
  const regular = ex.serve('vic', { hour: 12 });
  ok(regular.lineId === 'vic-regulars', 'respect band changes the offer at DEALERS 30');
  ok(regular.reasons.some((r) => /DEALERS meter 30/.test(r)), 'the serve names the meter that selected it');

  Factions.perform(gov, 'dealing'); Factions.perform(gov, 'dealing');
  const audience = ex.serve('vic', { hour: 12 });
  ok(audience.lineId === 'vic-audience', 'the audience gate opens the top offer at DEALERS 50');
  ok(audience.reasons.some((r) => /gate audience:dealers open/.test(r)), 'the serve names the open gate');
  ok(audience.priceMultiplier === 0.9, 'dealer price band at DEALERS 50 is the 0.9 band');

  const heat = ex.serve('vic', { hour: 12, kind: 'bark' });
  ok(heat.lineId === 'vic-heat', `LAW at ${gov.totals().meters.LAW} flips the bark to the heat warning`);
}

// ---------- gates and tiers on other NPCs ----------
console.log('gates + tiers');
{
  const gov = createGovernor();
  const ex = createNpcExchange({ governor: gov });
  const park = ex.serve('park', { hour: 12 });
  ok(park.mode === 'fallback', 'Sergeant Park has no offer for a T0 nobody — fallback, honestly');
  ok(/no state-driven line/.test(park.reasons.join(' ')), 'the fallback names the unmatched state');

  const ana0 = ex.serve('ana', { hour: 12 });
  ok(ana0.lineId === 'ana-standard', 'Ana opens with the standard offer');
  Factions.perform(gov, 'outreach-work');
  const ana1 = ex.serve('ana', { hour: 12 });
  ok(ana1.lineId === 'ana-meal', 'OUTREACH 10 opens the kitchen line');
  Factions.perform(gov, 'outreach-work'); Factions.perform(gov, 'outreach-work');
  const ana2 = ex.serve('ana', { hour: 12 });
  ok(ana2.lineId === 'ana-couch', 'the couch gate (OUTREACH 30) opens the couch offer');
}

// ---------- determinism ----------
console.log('determinism');
{
  const a = createNpcExchange({ governor: createGovernor() });
  const b = createNpcExchange({ governor: createGovernor() });
  const sa = a.serve('doyle', { hour: 9 });
  const sb = b.serve('doyle', { hour: 9 });
  ok(sa.lineId === sb.lineId && sa.cost === sb.cost, 'same state in → same line out, no rolls');
  ok(a.serve('nobody', { hour: 9 }) === null, 'unknown NPC is a null, not a throw');
  ok(SHIPPED_NPCS.every((n) => n.fallback.length >= 1 && n.lines.length >= 3),
    'every shipped NPC carries state lines and a scripted fallback');
  ok(NPC_EXCHANGE_DIALS.defaultTokenBudget > 0, 'the default token budget is a positive dial');
}

console.log(`\nnpc_exchange_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
