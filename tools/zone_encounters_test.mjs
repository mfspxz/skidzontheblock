// Headless acceptance test — U-029 ZONE ENCOUNTERS.
// Package brief: interacting with a zone-spawned NPC triggers
// the zone encounter — buy from a vendor, talk to outreach,
// negotiate with a dealer — typed by the zone + the NPC's
// dealt cast row (U-028), resolved through the existing
// surfaces (npc-exchange lines for talk, v1-economy for buy,
// WO-006 dealer price bands for the negotiation), outcomes
// composed from live state (faction meters, tier, hour,
// cash) with U-028-style because-traces. Here: each zone
// fires its appropriate encounter, a sweep of zones × hours
// × governor states proves wrong-zone encounter types are
// unreachable, meter/cash/hour changes move outcomes
// traceably, and identical state replays identically.
// Run: node tools/zone_encounters_test.mjs
import { createEncounterRunner, encounterKindFor, ENCOUNTER_DIALS } from '../client/js/minigames.js';
import { createZoneSpawner } from '../client/js/npc.js';
import { createNpcExchange } from '../client/js/npc-exchange.js';
import { zoneById } from '../client/js/v1-corners.js';
import { Economy, ITEMS } from '../client/js/v1-economy.js';
import { Dials } from '../client/js/systems/dials.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { Factions } from '../client/js/systems/factions.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

Dials.reset();

function rig(governor) {
  const exchange = createNpcExchange({ governor });
  const spawner = createZoneSpawner({ governor });
  const runner = createEncounterRunner({ governor, exchange });
  return { exchange, spawner, runner };
}
const bodyOf = (spawner, zoneId, hour, type) =>
  spawner.sync({ zone: zoneById(zoneId), hour }).active.find((n) => n.type === type);

// ---------- an encounter in each zone ----------
console.log('U-029 zone encounters: the right scene in each zone');
{
  const governor = createGovernor();
  const { spawner, runner } = rig(governor);
  Economy.reset(); // cash $40

  const buy = runner.interact(bodyOf(spawner, 'merch_block_south', 14, 'vendor'), { hour: 14 });
  ok(buy.kind === 'buy' && buy.outcome === 'bought', 'merch blanket vendor → a buy fires');
  ok(buy.itemId === 'soup' && buy.price === ITEMS.soup.buyPrice, 'the buy takes the first ware within cash at its true catalog price');
  ok(Economy.cash === 40 - buy.price && Economy.inventory.soup === 1, 'the buy executed through v1-economy (cash down, soup in hand)');
  ok(buy.because.some((b) => b.includes('player cash')), 'the buy outcome names its inputs (cash in the because)');

  const talk = runner.interact(bodyOf(spawner, 'native_block', 14, 'outreach'), { hour: 14 });
  ok(talk.kind === 'talk' && talk.outcome === 'talked', 'Native Block outreach → a talk fires');
  ok(talk.line && talk.line.npcId === 'ana' && talk.line.lineId === 'ana-standard',
    'the talk serves Ana\'s state line through npc-exchange');
  ok(talk.line.mode === 'state' && talk.line.cost > 0, 'the line was state-served and token-charged by the exchange');

  const nativeBuy = runner.interact(bodyOf(spawner, 'native_block', 14, 'vendor'), { hour: 14 });
  ok(nativeBuy.kind === 'buy' && nativeBuy.itemId === 'soup', 'Native Block smoke vendor → a buy of the zone\'s wares');

  const quote = runner.interact(bodyOf(spawner, 'benches_south', 14, 'dealer'), { hour: 14 });
  ok(quote.kind === 'negotiate' && quote.outcome === 'quoted', 'benches dealer → a negotiation fires');
  ok(quote.price === 7 && quote.priceMultiplier === 1.1,
    `the bag check prices the phone $${quote.price} = catalog $6 × band 1.1 at DEALERS 0`);
  ok(quote.because.some((b) => b.includes('bag check') && b.includes('DEALERS meter 0')),
    'the quote names the band and the meter that set it');

  const deal = runner.interact(bodyOf(spawner, 'benches_south', 14, 'dealer'), { hour: 14, take: true });
  ok(deal.outcome === 'deal-closed' && Economy.inventory.phone === 1, 'taking the deal closes it through v1-economy');

  const doyle = runner.interact(bodyOf(spawner, 'carnegie_sw', 14, 'security'), { hour: 14 });
  ok(doyle.kind === 'talk' && doyle.line && doyle.line.npcId === 'doyle', 'Carnegie security → a talk with Doyle');
  const carnegieTalk = runner.interact(bodyOf(spawner, 'carnegie_sw', 14, 'outreach'), { hour: 14 });
  ok(carnegieTalk.kind === 'talk' && carnegieTalk.outcome === 'talked', 'Carnegie outreach → a talk fires');

  const nwBuy = runner.interact(bodyOf(spawner, 'nw_corner', 14, 'vendor'), { hour: 14 });
  ok(nwBuy.kind === 'buy' && nwBuy.itemId === 'coffee', 'NW corner vendor → a buy, and the zone\'s wares put coffee first');

  const night = runner.interact(bodyOf(spawner, 'merch_block_south', 23, 'dealer'), { hour: 23 });
  ok(night.kind === 'negotiate', 'the merch blanket\'s night dealer → a negotiation fires there too');

  const regular = runner.interact(bodyOf(spawner, 'benches_south', 14, 'regular'), { hour: 14 });
  ok(regular.kind === 'none' && regular.outcome === 'no-encounter', 'street population holds no encounter');
  ok(runner.ledger.length === 10, 'every interaction is on the runner\'s ledger');
}

// ---------- wrong-zone encounters are unreachable ----------
console.log('U-029: the sweep — no encounter fires where its cast row cannot stand');
{
  const governors = [createGovernor(), createGovernor(), createGovernor()];
  for (let i = 0; i < 5; i += 1) Factions.perform(governors[1], 'dealing');       // DEALERS 50, LAW −50
  for (let i = 0; i < 3; i += 1) Factions.perform(governors[2], 'outreach-work'); // OUTREACH 30
  const zoneIds = ['merch_block_south', 'merch_block_main_east', 'native_block', 'benches_south', 'carnegie_sw', 'nw_corner'];
  const hours = [0, 3, 8, 14, 20, 23];
  const seen = { buy: 0, talk: 0, negotiate: 0, none: 0 };
  const violations = [];
  for (const governor of governors) {
    const { spawner, runner } = rig(governor);
    for (const zoneId of zoneIds) {
      for (const hour of hours) {
        const { active } = spawner.sync({ zone: zoneById(zoneId), hour });
        for (const npc of active) {
          Economy.reset();
          const r = runner.interact(npc, { hour, take: true });
          seen[r.kind] += 1;
          if (r.kind === 'negotiate' && !['merch-blanket', 'benches'].includes(r.zoneKind)) {
            violations.push(`negotiate in ${r.zoneId}`);
          }
          if (r.kind === 'buy' && !['merch-blanket', 'native-block', 'nw-corner'].includes(r.zoneKind)) {
            violations.push(`buy in ${r.zoneId}`);
          }
          if (r.kind === 'talk' && !['outreach', 'security', 'law'].includes(r.npcType)) {
            violations.push(`talk from a ${r.npcType} in ${r.zoneId}`);
          }
          if (!r.because || r.because.length === 0) violations.push(`empty because in ${r.zoneId}`);
          if (r.tier === null || r.meters === null) violations.push(`unnamed state in ${r.zoneId}`);
        }
      }
    }
  }
  ok(violations.length === 0, `zero wrong-zone encounters across the sweep${violations.length ? `: ${violations.join('; ')}` : ''}`);
  ok(seen.buy > 0 && seen.talk > 0 && seen.negotiate > 0, `every encounter kind fires somewhere (buy ${seen.buy}, talk ${seen.talk}, negotiate ${seen.negotiate})`);
}

// ---------- outcomes compose from live state ----------
console.log('U-029: meters, cash, and gates move the outcome — traceably');
{
  // DEALERS meter walks the price bands down.
  const g30 = createGovernor();
  for (let i = 0; i < 3; i += 1) Factions.perform(g30, 'dealing'); // DEALERS 30
  const r30 = rig(g30);
  Economy.reset();
  const q30 = r30.runner.interact(bodyOf(r30.spawner, 'benches_south', 14, 'dealer'), { hour: 14 });
  ok(q30.price === 6 && q30.priceMultiplier === 1.0 && q30.line.lineId === 'vic-regulars',
    'DEALERS 30 → band 1.0 ($6) and Vic serves the regulars line');

  const g50 = createGovernor();
  for (let i = 0; i < 5; i += 1) Factions.perform(g50, 'dealing'); // DEALERS 50
  const r50 = rig(g50);
  Economy.reset();
  const q50 = r50.runner.interact(bodyOf(r50.spawner, 'benches_south', 14, 'dealer'), { hour: 14 });
  ok(q50.price === 5 && q50.priceMultiplier === 0.9 && q50.line.lineId === 'vic-audience',
    'DEALERS 50 → band 0.9 ($5) and the audience gate opens Vic\'s audience line');

  // OUTREACH meter opens Ana's couch gate.
  const gOut = createGovernor();
  for (let i = 0; i < 3; i += 1) Factions.perform(gOut, 'outreach-work'); // OUTREACH 30
  const rOut = rig(gOut);
  const couch = rOut.runner.interact(bodyOf(rOut.spawner, 'native_block', 14, 'outreach'), { hour: 14 });
  ok(couch.line.lineId === 'ana-couch' && couch.because.some((b) => b.includes('spot:couch')),
    'OUTREACH 30 → the couch gate opens and the because names it');

  // Cash gates the buy.
  const gCash = createGovernor();
  const rCash = rig(gCash);
  Economy.reset();
  Economy.changeCash(-39, 'test-fixture');
  const broke = rCash.runner.interact(bodyOf(rCash.spawner, 'merch_block_south', 14, 'vendor'), { hour: 14 });
  ok(broke.outcome === 'no-sale' && broke.because.some((b) => b.includes('player cash $1')),
    'cash $1 → no ware within reach, and the outcome says exactly that');

  // Determinism: identical state, identical encounter.
  const gA = createGovernor(); const gB = createGovernor();
  const rA = rig(gA); const rB = rig(gB);
  Economy.reset();
  const a = rA.runner.interact(bodyOf(rA.spawner, 'benches_south', 14, 'dealer'), { hour: 14 });
  const b = rB.runner.interact(bodyOf(rB.spawner, 'benches_south', 14, 'dealer'), { hour: 14 });
  ok(a.price === b.price && a.line.lineId === b.line.lineId && a.outcome === b.outcome,
    'same state in → same encounter out');
  ok(encounterKindFor({ type: 'dealer' }) === 'negotiate' && encounterKindFor({ type: 'regular' }) === null,
    'typing is the cast type alone — the table is the whole law');
  ok(ENCOUNTER_DIALS.dealItem === 'phone', 'the negotiation\'s item is a dial');
}

console.log(`ZONE ENCOUNTERS TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES ABOVE' : 'ALL PASS'}`);
