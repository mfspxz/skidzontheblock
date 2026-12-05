// Headless acceptance test — DAWN LIVE-SETTLEMENT PARITY
// (Lane D, Wave 8, Unit 2). The U-011 dawn test
// (tools/dawn_test.mjs) proved the 07:00 rite against a
// LOCAL governor. The governor is now a live service with
// identity sync (WO-101/102), and the depot book already
// settles against it cent-for-cent (DEPOT-LIVE, 56/56).
// This test composes one full night the real way — a real
// depot book, a real dealt simulateNight report, a real
// runDawnBuff result — settles it with dawn.js's
// settleDawn, and routes settlement's ONE governor move
// (the buff longevity rep-grant) through the REAL sync
// client: settleDawn is handed a governor whose propose()
// is the sync client's propose, so the grant applies
// provisionally to the local governor and queues in the
// persisted outbox in the same call — the composition the
// integration pass will wire. It proves:
//
//  - the settlement folds the night's sources exactly
//    (depot gross/paid/held, the dig report's own counts,
//    the buff's rep) and the headline reads off the
//    settled receipt;
//  - the rep-grant lands server-side exactly once: the
//    server fold == the local fold (rep + cash-handled),
//    over the wire, raw /v1/totals agreeing;
//  - a second settle of the same night refuses
//    'already-settled' BEFORE anything moves — locally
//    (outbox and governor totals untouched) and on the
//    wire (a re-sync settles nothing new, envelope count
//    unmoved), both before and after the first sync.
//
// Settlement runs twice: against the WO-102 harness
// service (real Worker fetch handler + FakeD1), and as a
// LIVE SMOKE against production
// (skidz-governor.cutecity.workers.dev) with this test's
// own fresh smoke identity. dawn.js, depot.js, sleep.js,
// buff.js, adapter.js and sync.js are consumed read-only.
// Run: node tools/dawn_live_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor, auditChain } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient, fetchTransport, SYNC_DIALS,
} from '../client/js/systems/sync.js';
import { normalizeTransition } from '../client/js/systems/adapter.js';
import { createDepotLedger } from '../client/js/depot.js';
import { createDawnLedger, settlementHeadline } from '../client/js/dawn.js';
import { createAccount, createCharacter } from '../client/js/stain.js';
import {
  createSpot, createSpotRegistry, placementFor, simulateNight,
} from '../client/js/sleep.js';
import {
  BUFF_DIALS, createPieceStore, createBuffCrewStore, runDawnBuff,
} from '../client/js/buff.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const HOUR = 3600000;
const STROKES = [{
  color: '#e927a9',
  points: [[10, 10], [30, 12], [50, 10], [70, 14], [90, 10], [110, 12]],
}];

// ----------------------------------------------------------------
// The night, composed from its own systems (shared by both runs).
function composeNight() {
  // The depot book: one paid run, one run held under review.
  const depot = createDepotLedger();
  depot.recordRun({ runId: 'night-run-1', containers: 100, rejects: 0, at: 100 });  // paid 210
  depot.recordRun({ runId: 'night-run-2', containers: 100, rejects: 30, at: 200 }); // held 147

  // A dealt night over a street sleeper (seed 42).
  const registry = createSpotRegistry([
    createSpot({ id: 'spot-shelter-bed', zone: 'core', x: 100, y: 50, tier: 'shelter', label: 'Shelter bed' }),
  ]);
  const sleeperAccount = createAccount(0);
  const sleeper = createCharacter('dawn-sleeper');
  sleeper.cash = 1000; sleeper.zone = 'core'; sleeper.x = 33; sleeper.y = 44;
  const placement = placementFor(sleeper, registry);
  const report = simulateNight({ account: sleeperAccount, character: sleeper, placement, seed: 42 });
  const reportAgain = simulateNight({
    account: createAccount(0),
    character: Object.assign(createCharacter('dawn-sleeper'), { cash: 1000, zone: 'core', x: 33, y: 44 }),
    placement, seed: 42,
  });

  // The dawn crew's real pass: one piece, signed 72h before
  // dawn — longevity rep hits the dial cap.
  const storage = createMemoryStorage();
  const pieces = createPieceStore(storage);
  const crew = createBuffCrewStore(storage);
  const author = createAccount(0);
  pieces.register({ surfaceId: 'wall-dawn', strokes: STROKES, authorId: 'author-1', at: 0, precipMm: 0 });
  const buffResult = runDawnBuff({
    pieceStore: pieces, crewStore: crew, accountsById: { 'author-1': author },
    at: 72 * HOUR, rng: lcg(5),
  });

  const stains = [{ id: 'st_1', cause: 'bus' }, { id: 'st_2', cause: 'cold' }];
  return { depot, report, reportAgain, buffResult, stains };
}

// Settle one composed night through a sync client and run
// the parity assertions. Returns the moving parts.
async function settleThroughSync({ client, governor, night, label }) {
  const { depot, report, reportAgain, buffResult, stains } = composeNight();

  ok(deepEq(report, reportAgain), `${label}: the dealt night replays byte-identical (seed 42)`);
  const repAwarded = buffResult.buffed.reduce((sum, b) => sum + (b.repAwarded || 0), 0);
  ok(buffResult.buffed.length === 1 && repAwarded === BUFF_DIALS.longevityRepCap,
    `${label}: the dawn crew buffs 1 piece, longevity rep at the cap (${repAwarded})`);

  // Production order: the depot's paid share was proposed
  // by the job wiring at the count, before dawn.
  const paidTransition = normalizeTransition(depot.governorTransitionFor('night-run-1'));
  ok(client.propose(paidTransition).ok === true, `${label}: depot paid transition proposed pre-dawn`);
  ok(governor.totals().cashHandled === 210 && governor.totals().rep === 0,
    `${label}: local fold pre-dawn: 210¢ handled, no rep yet`);

  // The rite. settleDawn's one governor move routes
  // through the sync client's propose.
  const dawn = createDawnLedger();
  const syncGovernor = { propose: (t) => client.propose(t) };
  const settled = dawn.settleDawn({
    night, at: 7, stains, digReports: [report], buffResult, depotLedger: depot, governor: syncGovernor,
  });
  ok(settled.ok === true, `${label}: the rite settles the composed night`);
  const d = settled.settlement.data;
  ok(d.stains.count === 2 && d.stains.ids.join(',') === 'st_1,st_2', `${label}: stains folded with ids`);
  ok(d.digs.count === report.digs.length && d.digs.totalStolen === report.totalStolen
    && d.digs.cashBankedTowardStatus === report.cashBankedTowardStatus && d.digs.sleepers === 1,
    `${label}: digs fold == the dealt report's own counts (${report.digs.length} digs, ${report.totalStolen}¢ taken)`);
  ok(d.depot.runs.join(',') === 'night-run-1,night-run-2' && d.depot.grossCents === 1700
    && d.depot.paidCents === 210 && d.depot.heldCents === 147,
    `${label}: depot folds: gross 1700¢, paid 210¢, held 147¢`);
  ok(d.buffs.pieces === 1 && d.buffs.repAwarded === repAwarded,
    `${label}: buffs fold: 1 piece, ${repAwarded} rep`);
  ok(d.governorRepReceipt === governor.receipts().account.length
    && governor.receipts().account[d.governorRepReceipt - 1].data.source === 'buff-longevity',
    `${label}: the settlement names the governor receipt it made (the buff-longevity grant)`);
  ok(governor.totals().rep === repAwarded && governor.totals().cashHandled === 210,
    `${label}: local fold post-settle (provisional): rep ${repAwarded}, cash 210¢`);
  ok(client.status().pending === 2, `${label}: outbox holds exactly the 2 transitions (depot + dawn grant)`);
  const headline = settlementHeadline(settled.settlement);
  ok(headline.includes('2 stains laid') && headline.includes('paid 210¢ / held 147¢')
    && headline.includes(`earned the block ${repAwarded} rep`),
    `${label}: headline reads off the settled receipt: ${headline}`);
  ok(dawn.verify().ok === true && auditChain(dawn.settlements()).ok === true,
    `${label}: the dawn ledger verifies under the governor auditChain`);

  // Second settle of the same night: refused BEFORE
  // anything moves — locally first.
  const pendingBefore = client.status().pending;
  const totalsBefore = governor.totals();
  const again = dawn.settleDawn({
    night, at: 7, stains, digReports: [report], buffResult, depotLedger: depot, governor: syncGovernor,
  });
  ok(again.ok === false && again.code === 'already-settled',
    `${label}: second settle of the night refuses already-settled`);
  ok(client.status().pending === pendingBefore && deepEq(governor.totals(), totalsBefore),
    `${label}: the refusal moved nothing locally (outbox + governor fold untouched)`);

  return { dawn, repAwarded };
}

// ----------------------------------------------------------------
// Harness settlement: real Worker + FakeD1, real sync client.
console.log('harness settlement — dawn rep-grant vs the server fold');
const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };
function workerTransport() {
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
{
  const made = await generateIdentity();
  ok(made.ok, 'harness identity generated (Ed25519 via WebCrypto)');
  const identity = made.identity;
  const governor = createGovernor();
  const client = createSyncClient({
    identity, governor, transport: workerTransport(), storage: createMemoryStorage(),
  });
  const transport = workerTransport();
  const rawTotals = async () => {
    const res = await transport(`/v1/totals?account=${encodeURIComponent(identity.accountId)}`, { method: 'GET' });
    return res.body;
  };

  const { dawn, repAwarded } = await settleThroughSync({
    client, governor, night: '2026-11-23', label: 'harness',
  });

  const settled = await client.sync();
  ok(settled.ok === true && settled.synced === 2 && settled.pending === 0,
    'harness: sync settles both transitions (depot + dawn grant)');
  ok(settled.diverged === false, 'harness: sync reports no divergence');
  ok(settled.totals.rep === repAwarded && settled.totals.cashHandled === 210,
    `harness: server fold carries the dawn rep exactly once (rep ${repAwarded})`);
  ok(deepEq(settled.totals, governor.totals()),
    'harness: server fold == local fold, whole totals object');
  const raw = await rawTotals();
  ok(raw.totals.rep === repAwarded && raw.totals.cashHandled === 210 && raw.envelopeCount === 2,
    'harness: raw /v1/totals agrees (rep 10, 210¢, 2 envelopes)');

  // The refusal still holds after settlement — and a
  // re-sync proves nothing travels for it, on the wire.
  const again = dawn.settleDawn({ night: '2026-11-23', governor: { propose: (t) => client.propose(t) } });
  ok(again.ok === false && again.code === 'already-settled' && client.status().pending === 0,
    'harness: post-sync second settle still refuses, queues nothing');
  const resynced = await client.sync();
  const rawAfter = await rawTotals();
  ok(resynced.ok === true && resynced.synced === 0 && rawAfter.envelopeCount === 2
    && rawAfter.totals.rep === repAwarded,
    'harness: re-sync settles nothing new — the grant exists exactly once on the wire');
}

// ----------------------------------------------------------------
// Live smoke: production, this test's own smoke identity.
console.log('live smoke — production governor service');
try {
  const liveMade = await generateIdentity();
  ok(liveMade.ok, 'live identity generated');
  const liveIdentity = liveMade.identity;
  const liveGovernor = createGovernor();
  const liveClient = createSyncClient({
    identity: liveIdentity,
    governor: liveGovernor,
    transport: fetchTransport(),
    storage: createMemoryStorage(),
  });
  const { dawn, repAwarded } = await settleThroughSync({
    client: liveClient, governor: liveGovernor, night: 'live-dawn-1', label: 'live',
  });
  const liveSettled = await liveClient.sync();
  ok(liveSettled.ok === true && liveSettled.synced === 2 && liveSettled.diverged === false
    && liveSettled.totals.rep === repAwarded && liveSettled.totals.cashHandled === 210
    && deepEq(liveSettled.totals, liveGovernor.totals()),
    `live: server fold == local fold (rep ${repAwarded}, 210¢) — the dawn grant landed exactly once`);
  const again = dawn.settleDawn({ night: 'live-dawn-1', governor: { propose: (t) => liveClient.propose(t) } });
  ok(again.ok === false && again.code === 'already-settled' && liveClient.status().pending === 0,
    'live: second settle refuses already-settled, queues nothing');
  const liveResync = await liveClient.sync();
  const rawLive = await fetch(
    `${SYNC_DIALS.endpoint}/v1/totals?account=${encodeURIComponent(liveIdentity.accountId)}`,
  ).then(r => r.json());
  ok(liveResync.ok === true && liveResync.synced === 0 && rawLive.ok === true
    && rawLive.envelopeCount === 2 && rawLive.totals.rep === repAwarded
    && rawLive.totals.cashHandled === 210,
    'live: raw /v1/totals agrees (rep 10, 210¢, 2 envelopes) after a no-op re-sync');
  console.log(`  live smoke account: ${liveIdentity.accountId} (remains as a smoke artifact, WO-101 pattern)`);
} catch (err) {
  ok(false, `live smoke threw: ${err && err.message ? err.message : err}`);
}

console.log(`DAWN LIVE TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
