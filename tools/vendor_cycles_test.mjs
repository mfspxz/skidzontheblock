// Headless acceptance test — U-034 VENDOR ROUTINES +
// MERCH CYCLES (Lane C, Wave 10).
// Package test: place a vendor (id "tina_2010", role
// "vendor", merch "syringes") on Hastings Main at 9:00 AM;
// confirm they cycle between "selling" (hold item),
// "restocking" (walk to alley), and "idle" (sit on bench)
// every 15 minutes, with inventory tracked in
// v1-economy.js. Here: Tina's cycle runs through the
// U-031 routine machinery (her identity record carries
// cycleMinutes 15 — the machinery, not a fork); her spots
// are dealt points in the true zones (Wave 10 playable
// frame); her stock is a dealt ledger folded from the
// day's start. The v1-economy.js leg is pinned honestly:
// the Economy's catalog is a closed player-inventory list
// and rejects her line as an unknown item (asserted
// below), so her ledger — kept in the Economy's history
// shape — is the tracking record until the catalog grows.
// Gap spec: receipts/U-034-laneC.md.
// Run: node tools/vendor_cycles_test.mjs
import fs from 'node:fs';
import {
  NPC_IDENTITIES, routineStateAt, vendorStateAt, vendorStockAt,
  vendorRecordFor, dealVendorStates, createZoneSpawner,
} from '../client/js/npc.js';
import { zoneById, pointInPolygon } from '../client/js/v1-corners.js';
import { Economy } from '../client/js/v1-economy.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
function eq(a, b, label) { ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

const tina = NPC_IDENTITIES.find((i) => i.id === 'tina_2010');
const dusty = NPC_IDENTITIES.find((i) => i.id === 'dusty_2023');
const record = vendorRecordFor('tina_2010');
const LANE_BAND = [137408, 137668]; // the E–W lane's measured bounds (DTES_ALLEYS), playable frame at 32 px/m (was [2737, 2802] at 8 px/m — WORLD-SCALE)

// ---------- the vendor is in the table, as data ----------
console.log('U-034 vendor cycles: the identity');
ok(tina && tina.role === 'vendor' && tina.merch === 'syringes', 'tina_2010 is a vendor identity with the package’s merch line');
eq(tina.cycleMinutes, 15, 'her cycle is 15 minutes, carried in the table');
ok(record && record.merch === 'syringes' && record.parStock === 5, 'her vendor record carries the stock data (merch-block.json vendorCycles)');

// ---------- the 15-minute cycle, from 9:00 AM ----------
console.log('U-034 vendor cycles: selling → restocking → idle');
{
  const at540 = vendorStateAt(tina, 540);
  eq(at540.activity, 'selling', '9:00 AM: Tina is selling');
  eq(at540.zoneId, 'merch_block_south', '9:00 AM: on the merch block (Hastings Main)');
  eq(at540.dialogueTag, 'merch-block.json#tina', 'her dialogue tag anchors in merch-block.json');
  eq(at540.cycleMinutes, 15, 'her state reports her own 15-minute cycle');
  eq(vendorStateAt(tina, 555).activity, 'restocking', '9:15: restocking (walk to alley)');
  const at570 = vendorStateAt(tina, 570);
  eq(at570.activity, 'idle', '9:30: idle (sit on bench)');
  eq(at570.zoneId, 'benches_south', '9:30: her idle stop is the benches');
  eq(vendorStateAt(tina, 585).activity, 'selling', '9:45: the cycle wraps to selling (45-minute circuit)');
  eq(vendorStateAt(tina, 540 + 1440).activity, 'selling', 'the cycle is a schedule: same minute tomorrow, same stop');
}
{
  // The machinery, not a fork: at minute 15 Tina has moved
  // on while Dusty — on the table's 30-minute dial — has not.
  eq(routineStateAt(tina, 15).activity, 'restocking', 'minute 15: Tina restocks on her 15-minute cycle');
  eq(routineStateAt(dusty, 15).activity, 'selling', 'minute 15: Dusty still sells on the 30-minute dial');
  eq(routineStateAt(dusty, 30).activity, 'loitering', 'minute 30: Dusty flips on the dial, unchanged by U-034');
}

// ---------- spots are dealt points in the true zones ----------
console.log('U-034 vendor cycles: spots');
{
  const merch = zoneById('merch_block_south');
  const benches = zoneById('benches_south');
  const sell = vendorStateAt(tina, 540).vendor.spot;
  ok(sell && pointInPolygon(sell.x, sell.y, merch.poly), 'selling spot stands inside merch_block_south');
  ok(sell.y < record.laneY, 'selling spot is on the blanket row, north of the lane');
  const restock = vendorStateAt(tina, 555).vendor.spot;
  ok(restock && pointInPolygon(restock.x, restock.y, merch.poly), 'restocking spot stands inside merch_block_south');
  ok(restock.y >= LANE_BAND[0] && restock.y <= LANE_BAND[1],
    `restocking spot is IN the lane (y ${restock.y} within the measured lane band ${LANE_BAND.join('–')})`);
  const idle = vendorStateAt(tina, 570).vendor.spot;
  ok(idle && pointInPolygon(idle.x, idle.y, benches.poly), 'idle spot stands inside benches_south — she sits on the benches');
  const again = vendorStateAt(tina, 540).vendor.spot;
  ok(again.x === sell.x && again.y === sell.y, 'spots are dealt, not rolled: same minute, same spot');
}

// ---------- the stock ledger: dealt, conserved, traceable ----------
console.log('U-034 vendor cycles: inventory movement');
{
  const s540 = vendorStockAt(tina, record, 540);
  eq(s540.held, 5, '9:00: she holds the whole crate out on the blanket (held 5)');
  eq(s540.crate, 0, '9:00: the crate is empty — it is all held');
  eq(s540.soldTotal, 12, 'by 9:00 she has sold 12 (one per selling stop since 00:00)');
  eq(s540.alley, 8, 'by 9:00 the alley supply has refilled 12 (20 − 12)');
  const s555 = vendorStockAt(tina, record, 555);
  eq(s555.soldTotal, 13, '9:15 restock settles the last sale (sold 13)');
  eq(s555.held, 0, '9:15: nothing held — the unsold came back');
  eq(s555.crate, 5, '9:15: the crate is refilled to par');
  eq(s555.alley, 7, '9:15: the refill drew one more from the alley');
  const s570 = vendorStockAt(tina, record, 570);
  ok(s570.crate === 5 && s570.held === 0 && s570.soldTotal === 13, '9:30 idle: nothing moves');
  const s585 = vendorStockAt(tina, record, 585);
  ok(s585.held === 5 && s585.crate === 0, '9:45: the crate goes out again');
  for (const m of [0, 100, 333, 540, 720, 1000, 1439]) {
    const s = vendorStockAt(tina, record, m);
    ok(s.crate + s.held + s.alley + s.soldTotal === record.parStock + record.alleySupply
      && s.crate >= 0 && s.held >= 0 && s.alley >= 0,
      `minute ${m}: buckets conserve the day’s total and never go negative`);
  }
  const { ledger } = vendorStockAt(tina, record, 540);
  eq(ledger.filter((e) => e.movement === 'sold').length, 12, 'the ledger holds one sold record per selling stop');
  const last = ledger[ledger.length - 1];
  ok(last.movement === 'hold-out' && last.minute === 540, 'the last movement by 9:00 is the 9:00 hold-out');
  ok(ledger.every((e) => e.itemId === 'syringes' && e.source === 'vendor:tina_2010' && e.reason === 'vendor-cycle'),
    'every ledger record names the item, the vendor, and the reason (Economy history shape)');
}

// ---------- the spawner stands her alongside the cast ----------
console.log('U-034 vendor cycles: spawner integration');
{
  const spawner = createZoneSpawner({ routines: true });
  spawner.sync({ zone: zoneById('merch_block_south'), hour: 9, minuteOfDay: 540 });
  const body = spawner.active().find((n) => n.identityId === 'tina_2010');
  ok(body && body.activity === 'selling' && body.zoneId === 'merch_block_south',
    'at 9:00 the spawner stands Tina selling on the merch block');
  spawner.sync({ zone: zoneById('benches_south'), hour: 9, minuteOfDay: 570 });
  const idleBody = spawner.active().find((n) => n.identityId === 'tina_2010');
  ok(idleBody && idleBody.activity === 'idle' && idleBody.zoneId === 'benches_south',
    'at 9:30 the spawner stands her idle on the benches');
  const dealt = dealVendorStates(540);
  ok(dealt.length === 2 && dealt.some((s) => s.identityId === 'eli_2018'),
    'dealVendorStates deals the table’s vendors (Tina’s circuit + Eli’s train, U-037)');
  const tinaDealt = dealt.find((s) => s.identityId === 'tina_2010');
  ok(tinaDealt && tinaDealt.activity === 'selling',
    'Tina is dealt selling at 9:00, as before');
}

// ---------- the v1-economy.js leg, pinned honestly ----------
console.log('U-034 vendor cycles: the Economy interface, as it stands');
{
  Economy.reset();
  const res = Economy.addItem('syringes', 1, 'vendor-cycle', 'vendor:tina_2010');
  ok(res.ok === false && res.code === 'unknown-item',
    'the Economy rejects the vendor’s line: its catalog is a closed player-inventory list (the gap, pinned)');
  eq(Economy.getHistory().length, 0, 'the rejected movement recorded nothing in the player ledger');
  const src = fs.readFileSync(new URL('../client/js/npc.js', import.meta.url), 'utf8');
  ok(!/Math\.random/.test(src), 'no Math.random anywhere in npc.js (chance doctrine)');
}

console.log(failures === 0
  ? `VENDOR CYCLES OK: ${checks} checks, ALL PASS`
  : `VENDOR CYCLES: ${failures} of ${checks} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
