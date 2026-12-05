// Headless acceptance test — U-011 DAWN SETTLEMENT (the 07:00 rite).
//
// Proves: a full night — stains, dig reports in the simulateNight
// shape, depot runs in the depot book, a dawn-buff result — folds
// into ONE sealed settlement receipt whose figures match the
// sources to the cent; the buff longevity rep lands on the
// governor exactly once; a night settles once and a depot run
// settles once; a depot book with a broken chain settles NOTHING
// (fails closed, governor untouched); the dawn ledger itself
// verifies under the governor's auditChain.
// Run: node tools/dawn_test.mjs
import { createDawnLedger, settlementHeadline, isSettlementHour, DAWN_DIALS } from '../client/js/dawn.js';
import { createDepotLedger } from '../client/js/depot.js';
import { createGovernor, auditChain } from '../client/js/systems/governor.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// --- the night, as recorded by its own systems ---------------------------
const depot = createDepotLedger();
depot.recordRun({ runId: 'night-run-1', containers: 100, rejects: 0, at: 100 });   // paid 210¢
depot.recordRun({ runId: 'night-run-2', containers: 100, rejects: 30, at: 200 });  // held 147¢

const digReports = [
  { tier: 'street', digs: [{ hour: 2, diggerId: 'shovel', stolen: 140, fraction: 0.5 }],
    totalStolen: 140, cashBankedTowardStatus: 0, dug: true },
  { tier: 'lockup', digs: [], totalStolen: 0, cashBankedTowardStatus: 500, dug: false },
];
const stains = [{ id: 'st_1', cause: 'bus' }, { id: 'st_2', cause: 'cold' }];
const buffResult = {
  route: ['p1', 'p2'],
  buffed: [{ pieceId: 'p1', repAwarded: 5 }, { pieceId: 'p2', repAwarded: 7 }],
  notes: [{ id: 'n1' }],
  secretPiece: null,
};

const governor = createGovernor();
const dawn = createDawnLedger();
const repBefore = governor.totals().rep;

const settled = dawn.settleDawn({
  night: '2026-11-23', at: 7, stains, digReports, buffResult, depotLedger: depot, governor,
});
ok(settled.ok === true, 'the rite settles a full night');
const d = settled.settlement.data;
ok(d.stains.count === 2 && d.stains.ids.join(',') === 'st_1,st_2', 'stains recorded with their ids');
ok(d.digs.count === 1 && d.digs.totalStolen === 140 && d.digs.cashBankedTowardStatus === 500
  && d.digs.sleepers === 2, 'digs fold: 1 dig, 140¢ taken, 500¢ banked by the safe sleeper');
ok(d.depot.runs.join(',') === 'night-run-1,night-run-2' && d.depot.grossCents === 1700
  && d.depot.paidCents === 210 && d.depot.heldCents === 147 && d.depot.is_simulated === true,
  'depot folds: gross 1700¢, paid 210¢, held 147¢, simulated as always');
ok(d.buffs.pieces === 2 && d.buffs.notes === 1 && d.buffs.repAwarded === 12,
  'buffs fold: 2 pieces, 1 note, 12 rep');
ok(governor.totals().rep === repBefore + 12, 'the buff rep lands on the governor at dawn');
ok(d.governorRepReceipt === governor.receipts().account.length,
  'the settlement names the governor receipt it made');

// --- once only -------------------------------------------------------------
const again = dawn.settleDawn({ night: '2026-11-23', stains: [], depotLedger: depot, governor });
ok(again.code === 'already-settled' && governor.totals().rep === repBefore + 12,
  'the same night never settles twice (and rep never lands twice)');

const dawn2 = createDawnLedger();
dawn2.settleDawn({ night: 'n1', depotLedger: depot });
const cross = dawn2.settleDawn({ night: 'n2', depotLedger: depot });
ok(cross.code === 'run-already-settled', 'a depot run never settles on two dawns');

// --- fails closed ------------------------------------------------------------
const badDepot = createDepotLedger();
badDepot.recordRun({ runId: 'bad-run', containers: 10, rejects: 0, at: 1 });
badDepot.liveChain()[0].data.paidCents = 999999;
const dawn3 = createDawnLedger();
const gov3 = createGovernor();
const refused = dawn3.settleDawn({
  night: 'n-bad', depotLedger: badDepot, buffResult, governor: gov3,
});
ok(refused.code === 'depot-chain-broken' && dawn3.settlements().length === 0
  && gov3.totals().rep === 0, 'a broken depot book settles NOTHING — no receipt, no rep');

// --- the dawn book itself ------------------------------------------------------
ok(dawn.verify().ok === true && auditChain(dawn.settlements()).ok === true,
  'the dawn ledger verifies under the governor auditChain');
const tampered = dawn.settlements();
tampered[0].data.digs.totalStolen = 0;
ok(auditChain(tampered).ok === false, 'a tampered settlement fails its seal');

// --- headline + hour ------------------------------------------------------------
const headline = settlementHeadline(settled.settlement);
ok(headline.includes('2 stains laid') && headline.includes('140¢ taken')
  && headline.includes('paid 210¢ / held 147¢') && headline.includes('12 rep'),
  `headline reads the settlement: ${headline}`);
ok(isSettlementHour(7.0) && isSettlementHour(7.99) && !isSettlementHour(6.99)
  && DAWN_DIALS.settleHour === 7, 'the rite belongs to the 07:00 hour (dial, G3)');

// --- a quiet night still settles, and says so -------------------------------------
const dawn4 = createDawnLedger();
const quiet = dawn4.settleDawn({ night: 'quiet-night' });
ok(quiet.ok && quiet.settlement.data.stains.count === 0
  && quiet.settlement.data.depot.grossCents === 0,
  'an empty night settles as an honest zero');

console.log(`DAWN TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
