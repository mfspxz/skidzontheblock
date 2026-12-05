// Headless acceptance test — U-037 VENDOR AI + ROUTINES,
// the unproven remainder (Lane C, Wave 16).
// Package test: "Wait 30 in-game minutes at a corner
// bench; a vendor spawns with 30% 'hungry' (visible as
// blinking stomach icon), then respawns with 80%
// 'supplied' after a SkyTrain arrival (GTFS-RT trigger).
// Verify their merch-block.json slot fills with 5x
// 'Black Market' (fixed price: $12) and 3x 'Snacks'
// ($3)." Already proven before this unit (see
// receipts/U-037-laneC.md): vendor spawning + routines
// (U-028/U-031/U-034), the $12 fixed price as catalog
// data (U-036), blanket pricing + dealer asks (U-038).
// Built here: the bench vendor himself (eli_2018), his
// need states, and the SkyTrain-arrival resupply —
// re-expressed under the chance doctrine: the package's
// 30%/80% state rolls are superseded. He spawns hungry
// because the day starts unstocked (a fact of the deal,
// not a roll), arrivals are dealt minutes derived from
// the transit layer's vehicles, and his need state is
// read off his books. Run: node tools/vendor_train_test.mjs
import fs from 'node:fs';
import {
  NPC_IDENTITIES, vendorStateAt, vendorRecordFor, dealVendorStates,
  trainVendorStockAt, arrivalsFromVehicleFrames, populationStatesAt,
} from '../client/js/npc.js';
import { createSimulation, updateSimulation } from '../client/js/transit.js';
import { Economy, ITEMS } from '../client/js/v1-economy.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
function eq(a, b, label) { ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }
function deep(a, b, label) { ok(JSON.stringify(a) === JSON.stringify(b), `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

const eli = NPC_IDENTITIES.find((i) => i.id === 'eli_2018');
const tina = NPC_IDENTITIES.find((i) => i.id === 'tina_2010');
const record = vendorRecordFor('eli_2018');
const MERCH = JSON.parse(fs.readFileSync(new URL('../client/data/merch-block.json', import.meta.url), 'utf8'));

// ---------- the vendor is in the data, as the package names him ----------
console.log('U-037 train-fed vendor: the data');
ok(eli && eli.role === 'vendor', 'eli_2018 is a vendor identity');
ok(eli.circuit.every((s) => s.zone === 'benches_south'), 'his circuit stands at the corner benches (benches_south)');
ok(record && record.feed === 'train' && /Science World/.test(record.stationStop), 'his vendor record is train-fed, station named');
deep(record.goods, [
  { itemId: 'black_market', parStock: 5, price: 12 },
  { itemId: 'snacks', parStock: 3, price: 3 },
], "the slot is the package's verbatim: 5x Black Market + 3x Snacks");
eq(ITEMS.black_market.buyPrice, 12, 'Black Market fixed price $12 in the catalog (U-036 data)');
eq(record.goods[0].price, ITEMS.black_market.buyPrice, "the record's Black Market price is the catalog ask — one price, two surfaces");
const snacksLine = MERCH.registry.lines.find((l) => l.itemId === 'snacks');
ok(snacksLine && snacksLine.resolvesTo === 'registry-only', 'snacks carries a registry line, registry-only (ruling (c), like syringes)');
ok(!ITEMS.snacks, 'snacks is NOT in the player catalog');
{
  const res = Economy.addItem('snacks', 1, 'vendor-train', 'vendor:eli_2018');
  ok(res.ok === false && res.code === 'unknown-item', "Economy.addItem('snacks') keeps refusing 'unknown-item' — his stock lives in his ledger");
}

// ---------- he spawns hungry: the day starts unstocked ----------
console.log('U-037 train-fed vendor: spawns hungry');
{
  const at480 = vendorStateAt(eli, 480);
  eq(at480.zoneId, 'benches_south', '8:00: he stands at the benches');
  eq(at480.vendor.need.state, 'hungry', 'he spawns hungry — always: the day starts unstocked, no 30% roll');
  eq(at480.vendor.need.icon, 'stomach', 'the hungry state carries the stomach icon as data');
  eq(at480.vendor.need.blink, true, 'the stomach blinks (the package’s visible tell, as state data)');
  deep(at480.vendor.stock.held, { black_market: 0, snacks: 0 }, 'the slot is empty before any train');
  ok(at480.vendor.need.because.some((b) => /no arrivals supplied/.test(b)), 'with no arrivals supplied, the state says so — the dealt day-start state stands');
  ok(at480.vendor.spot && Number.isFinite(at480.vendor.spot.x), 'he has a dealt spot at the benches');
}

// ---------- arrivals are derived from the transit layer, not rolled ----------
console.log('U-037 train-fed vendor: the arrival derivation');
{
  // Semantics pinned on synthetic frames first.
  const frames = [
    { minute: 0, vehicles: [{ id: 'a', kind: 'skytrain', dwelling: true, atStopIndex: 1 }] },
    { minute: 1, vehicles: [{ id: 'a', kind: 'skytrain', dwelling: true, atStopIndex: 1 }] },
    { minute: 2, vehicles: [{ id: 'a', kind: 'skytrain', dwelling: false, atStopIndex: null }] },
    { minute: 3, vehicles: [{ id: 'a', kind: 'skytrain', dwelling: true, atStopIndex: 1 }] },
    { minute: 3, vehicles: [{ id: 'b', kind: 'bus', dwelling: true, atStopIndex: 1 }] },
  ];
  deep(arrivalsFromVehicleFrames(frames, 1), [0, 3], 'a vehicle dwelling across frames counts once per dwell; leaving and returning is a new arrival');
  deep(arrivalsFromVehicleFrames(frames, 1, 'bus'), [3], 'the kind filter is real: the bus is not a train');
  deep(arrivalsFromVehicleFrames(frames, 0), [], 'dwelling at another stop is not an arrival here');

  // The real layer: the bundled schedule sim, stepped.
  const routes = [{
    id: 'EXPO LINE', kind: 'skytrain', speedPxS: 140, headwayS: 120,
    path: [{ x: 0, y: 0 }, { x: 700, y: 0, stop: 'Main Street-Science World' }, { x: 1400, y: 0 }],
  }, {
    id: '99', kind: 'bus', speedPxS: 140, headwayS: 120,
    path: [{ x: 0, y: 500 }, { x: 700, y: 500, stop: 'Main Street-Science World' }, { x: 1400, y: 500 }],
  }];
  const derive = () => {
    const sim = createSimulation({}, routes);
    const framesOut = [];
    for (let s = 0; s <= 3600; s += 1) {
      const vehicles = updateSimulation(sim, 1);
      if (s % 60 === 0) framesOut.push({ minute: s / 60, vehicles });
    }
    return arrivalsFromVehicleFrames(framesOut, 1);
  };
  const arrivals = derive();
  ok(arrivals.length >= 3, `the sim deals real arrivals at the station (got ${arrivals.length} in an hour)`);
  deep(derive(), arrivals, 'the derivation is deterministic — same sim, same arrivals, every run');
  const trainOnly = (() => {
    const sim = createSimulation({}, [routes[0]]);
    const framesOut = [];
    for (let s = 0; s <= 3600; s += 1) {
      const vehicles = updateSimulation(sim, 1);
      if (s % 60 === 0) framesOut.push({ minute: s / 60, vehicles });
    }
    return arrivalsFromVehicleFrames(framesOut, 1);
  })();
  deep(arrivals, trainOnly, 'a bus dwelling at the same stop never deals a train arrival');
}

// ---------- an arrival fills the slot; the state flips off the books ----------
console.log('U-037 train-fed vendor: the fill');
{
  const before = vendorStateAt(eli, 599, {}, -1, undefined, { arrivals: [600] });
  eq(before.vendor.need.state, 'hungry', 'minute 599, train dealt for 600: still hungry');
  ok(before.vendor.need.because.some((b) => /next train at minute 600/.test(b)), 'his hunger names the next train — scoutable, dealt, not rolled');
  const at = vendorStateAt(eli, 600, {}, -1, undefined, { arrivals: [600] });
  eq(at.vendor.need.state, 'supplied', 'minute 600: the arrival supplies him — no 80% roll');
  eq(at.vendor.need.blink, false, 'the supplied state does not blink');
  deep(at.vendor.stock.held, { black_market: 5, snacks: 3 }, 'the slot fills to the package’s par: 5 + 3');
  eq(at.vendor.stock.lastRefillMinute, 600, 'the fill names its minute');
  const refills = at.vendor.ledger.filter((e) => e.movement === 'train-refill');
  eq(refills.length, 2, 'one refill movement per good');
  ok(refills.every((e) => e.minute === 600 && e.reason === 'skytrain-arrival'
    && e.source === 'transit:skytrain@Main Street-Science World'),
    'every refill names its cause: the skytrain arrival at his station');
  ok(at.vendor.need.because.some((b) => /minute-600 train/.test(b)), 'the supplied state names the train that filled him');
}

// ---------- at a shared minute the fill lands before the sale ----------
console.log('U-037 train-fed vendor: ordering at a shared minute');
{
  const synth = {
    id: 'test_vendor', name: 'Test', role: 'vendor', slug: 'test',
    cycleMinutes: 30, offset: 0,
    circuit: [
      { activity: 'selling', zone: 'benches_south', anchor: 'merch-block.json' },
      { activity: 'idle', zone: 'benches_south', anchor: 'merch-block.json' },
    ],
  };
  const stock = trainVendorStockAt(synth, record, 60, [60]);
  deep(stock.held, { black_market: 4, snacks: 3 }, 'arrival at a selling stop’s first minute: fill to par, then the stop’s sale comes off');
  const at60 = stock.ledger.filter((e) => e.minute === 60).map((e) => e.movement);
  deep(at60, ['train-refill', 'train-refill', 'sold'], 'the ledger orders the minute: refill, refill, sale');
}

// ---------- sell-through: hungry again, and the next train refills ----------
console.log('U-037 train-fed vendor: the loop closes');
{
  const arrivals = [600, 1200];
  const sold = vendorStateAt(eli, 630, {}, -1, undefined, { arrivals });
  deep(sold.vendor.stock.held, { black_market: 4, snacks: 3 }, 'the first selling stop after the fill sells one Black Market off the top');
  const empty = vendorStateAt(eli, 1051, {}, -1, undefined, { arrivals });
  deep(empty.vendor.stock.held, { black_market: 0, snacks: 0 }, 'eight dealt sales later the slot is empty (5 Black Market, then 3 Snacks)');
  eq(empty.vendor.need.state, 'hungry', 'sold through = hungry again, read off the books');
  ok(empty.vendor.need.because.some((b) => /sold through/.test(b) && /minute-600/.test(b)), 'the hunger names its cause: sold through after the 600 fill');
  const refilled = vendorStateAt(eli, 1200, {}, -1, undefined, { arrivals });
  deep(refilled.vendor.stock.held, { black_market: 5, snacks: 3 }, 'the next train refills the slot to par');
  deep(refilled.vendor.stock.soldTotal, 8, 'eight sold across the day, conserved against two fills of eight');
  deep(trainVendorStockAt(eli, record, 1200, arrivals).soldByGood, { black_market: 5, snacks: 3 },
    'the fold’s per-good sales are the package’s slot, sold in order: Black Market first, then Snacks');
  const atPar = vendorStateAt(eli, 1201, {}, -1, undefined, { arrivals: [600, 1200, 1201] });
  eq(atPar.vendor.ledger.filter((e) => e.movement === 'train-refill' && e.minute === 1201).length, 0,
    'an arrival while at par fills nothing — the train passes');
}

// ---------- composition: dealt vendors, population, weather ----------
console.log('U-037 train-fed vendor: composition');
{
  const dealt = dealVendorStates(600, {}, undefined, undefined, { arrivals: [600] });
  eq(dealt.length, 2, 'dealVendorStates deals both vendors now (Tina’s circuit + Eli’s train)');
  const eliDealt = dealt.find((s) => s.identityId === 'eli_2018');
  eq(eliDealt.vendor.need.state, 'supplied', 'the dealt-vendors surface carries his supplied state');
  const eliPop = populationStatesAt(600, { arrivals: [600] }).find((s) => s.identityId === 'eli_2018');
  eq(eliPop.vendor.need.state, 'supplied', 'the population surface composes him supplied at the benches');
  const RAIN = { condition: 'rain', raining: true, rainMm: 1.2 };
  const wet = populationStatesAt(600, { arrivals: [600], weather: RAIN }).find((s) => s.identityId === 'eli_2018');
  eq(wet.zoneId, 'carnegie_sw', 'rain: as a vendor he seeks cover at Carnegie (U-035 law, no fork)');
  deep(wet.vendor.stock.held, { black_market: 5, snacks: 3 }, 'rain moves his body, not his books — the stock fold is unchanged');
  const tinaAt540 = vendorStateAt(tina, 540);
  ok(tinaAt540.vendor && tinaAt540.vendor.stock.crate !== undefined && !('need' in tinaAt540.vendor),
    'Tina’s U-034 vendor block is untouched by the train layer (no need state, circuit books)');
}

console.log(`\nVENDOR TRAIN ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
