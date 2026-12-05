// Headless acceptance test — DEPOT LIVE-SETTLEMENT PARITY
// (Lane D, Wave 7, Unit 2). The WO-007→U-016 swap proof
// (tools/depot_swap_test.mjs, 36/36) settled depot receipts
// against a LOCAL governor. The governor is now a live
// service with identity sync (WO-101/102). This test drives
// depot.js's REAL governor transitions — extracted from the
// depot ledger, normalized through systems/adapter.js, and
// proposed through the REAL sync client (client/js/systems/
// sync.js, read-only) — and proves the server's fold equals
// the local depot ledger's fold cent-for-cent:
//
//  - the four locked payout vectors (1000/333/600/10000¢),
//    through recordRun like production (the 333¢ vector
//    rides a rate-1¢ dial variant — only containerRateCents
//    differs; the split/review dials are DEPOT_DIALS' own,
//    asserted — because gross is accepted × rate and 333
//    is not a multiple of the 10¢ rate);
//  - review holds settle NOTHING until release, server-side
//    too: while a run is held, the server's cash-handled is
//    short exactly the held share;
//  - release settles exactly the held share (the transition
//    extracted from the release receipt via the adapter's
//    transitionFromReceipt, the depot-receipt path);
//  - forfeit settles nothing, ever: no transition exists,
//    the held share moves to the house in the local fold
//    only, and the server total does not move.
//
// Settlement runs twice: against the WO-102 harness service
// (real Worker fetch handler + FakeD1), and as a LIVE SMOKE
// against production (skidz-governor.cutecity.workers.dev)
// with this test's own fresh smoke identity. depot.js,
// adapter.js and sync.js are consumed read-only.
// Run: node tools/depot_live_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor, auditChain } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient, fetchTransport, SYNC_DIALS,
} from '../client/js/systems/sync.js';
import { normalizeTransition, transitionFromReceipt } from '../client/js/systems/adapter.js';
import { createDepotLedger, depotPayout, DEPOT_DIALS } from '../client/js/depot.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// The four locked vectors: gross -> [customer, driver, house].
const VECTORS = [
  [1000, 690, 210, 100],
  [333, 229, 69, 35],
  [600, 414, 126, 60],
  [10000, 6900, 2100, 1000],
];

// ----------------------------------------------------------------
// The depot book: paid vectors + two review runs, one book.
console.log('depot book — locked vectors + review runs');
const book = createDepotLedger();
const runs = [
  // runId, containers, rejects (default 10¢ rate dial)
  ['vec-1000', 100, 0],     // gross 1000 -> driver 210
  ['vec-600', 60, 0],       // gross 600  -> driver 126
  ['vec-10000', 1000, 0],   // gross 10000 -> driver 2100
  ['review-hold', 100, 30], // gross 700, 30% rejects -> held 147
  ['review-forfeit', 50, 15], // gross 350, 30% rejects -> held 73
];
for (const [runId, containers, rejects] of runs) {
  const r = book.recordRun({ runId, containers, rejects });
  ok(r.ok === true, `recordRun ${runId} accepted`);
}
// The 333¢ vector through the full recordRun path on a
// rate-1¢ dial variant (split/review dials asserted equal).
const pennyDials = { ...DEPOT_DIALS, containerRateCents: 1 };
ok(pennyDials.splitCustomerBp === DEPOT_DIALS.splitCustomerBp
  && pennyDials.splitDriverBp === DEPOT_DIALS.splitDriverBp
  && pennyDials.rejectReviewFrac === DEPOT_DIALS.rejectReviewFrac,
  'rate-variant dials: split + review dials are DEPOT_DIALS verbatim');
const pennyBook = createDepotLedger(pennyDials);
ok(pennyBook.recordRun({ runId: 'vec-333', containers: 333, rejects: 0 }).ok === true,
  'recordRun vec-333 accepted (rate-1 variant)');

for (const [gross, customer, driver, house] of VECTORS) {
  const split = depotPayout(gross);
  ok(split.customer === customer && split.driver === driver && split.house === house
    && split.is_simulated === true,
    `locked vector ${gross}¢ -> ${customer}/${driver}/${house}`);
}
const bookReceipts = Object.fromEntries(book.receipts().map(r => [r.data.runId, r.data]));
ok(bookReceipts['vec-1000'].grossCents === 1000 && bookReceipts['vec-1000'].paidCents === 210,
  'vec-1000 run: gross 1000, paid 210');
ok(bookReceipts['vec-600'].grossCents === 600 && bookReceipts['vec-600'].paidCents === 126,
  'vec-600 run: gross 600, paid 126');
ok(bookReceipts['vec-10000'].grossCents === 10000 && bookReceipts['vec-10000'].paidCents === 2100,
  'vec-10000 run: gross 10000, paid 2100');
const pennyRun = pennyBook.receipts()[0].data;
ok(pennyRun.grossCents === 333 && pennyRun.split.driver === 69 && pennyRun.paidCents === 69,
  'vec-333 run: gross 333, split driver 69, paid 69');
ok(bookReceipts['review-hold'].status === 'review' && bookReceipts['review-hold'].heldCents === 147
  && bookReceipts['review-hold'].paidCents === 0,
  'review-hold: status review, 147 held, 0 paid');
ok(bookReceipts['review-forfeit'].status === 'review' && bookReceipts['review-forfeit'].heldCents === 73,
  'review-forfeit: status review, 73 held');
ok(book.governorTransitionFor('review-hold') === null
  && book.governorTransitionFor('review-forfeit') === null,
  'held runs emit NO governor transition');
ok(book.verify().ok === true && auditChain(book.receipts()).ok === true,
  'depot book verifies under the governor auditChain');

const PAID_BEFORE_RELEASE = 210 + 126 + 2100 + 69; // 2505
const localFold = () => book.totals().driverPaidCents + pennyBook.totals().driverPaidCents;
ok(localFold() === PAID_BEFORE_RELEASE,
  `local depot fold before release: driverPaid ${PAID_BEFORE_RELEASE}¢`);
ok(book.totals().driverHeldCents === 220, 'local depot fold: 220¢ held (147 + 73)');

// ----------------------------------------------------------------
// Harness settlement: real Worker + FakeD1, real sync client.
console.log('harness settlement — server fold vs local fold');
const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };
function workerTransport() {
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
const made = await generateIdentity();
ok(made.ok, 'harness identity generated (Ed25519 via WebCrypto)');
const identity = made.identity;
const governor = createGovernor();
const client = createSyncClient({
  identity, governor, transport: workerTransport(), storage: createMemoryStorage(),
});

// Drive every paid run's real transition through the adapter
// into the sync client's outbox (provisional local apply).
const paidRuns = [
  [book, 'vec-1000'], [book, 'vec-600'], [book, 'vec-10000'], [pennyBook, 'vec-333'],
];
for (const [ledger, runId] of paidRuns) {
  const raw = ledger.governorTransitionFor(runId);
  ok(raw !== null && raw.type === 'cash-handled' && raw.source === 'depot-payout',
    `${runId}: ledger emits its cash-handled transition`);
  const adapted = normalizeTransition(raw);
  ok(deepEq(adapted, raw), `${runId}: adapter passes the flat core shape through unchanged`);
  const res = client.propose(adapted);
  ok(res.ok === true && res.queued === true, `${runId}: proposed + queued via sync client`);
}
ok(governor.totals().cashHandled === PAID_BEFORE_RELEASE,
  'local governor fold (provisional) == depot fold before sync');

const settled = await client.sync();
ok(settled.ok === true && settled.synced === 4 && settled.pending === 0,
  'sync settles all 4 depot transitions');
ok(settled.diverged === false, 'sync reports no divergence');
ok(settled.totals.cashHandled === PAID_BEFORE_RELEASE,
  `server fold == local depot fold: ${PAID_BEFORE_RELEASE}¢ cash-handled`);
ok(settled.totals.cashHandled === governor.totals().cashHandled,
  'server fold == local governor fold, cent-for-cent');
{
  const t = workerTransport();
  const totalsRes = await t(`/v1/totals?account=${encodeURIComponent(identity.accountId)}`, { method: 'GET' });
  ok(totalsRes.status === 200 && totalsRes.body.totals.cashHandled === PAID_BEFORE_RELEASE
    && totalsRes.body.envelopeCount === 4,
    'raw /v1/totals agrees: 2505¢ over 4 envelopes (held 220¢ settled NOTHING)');
}

// ----------------------------------------------------------------
// Review paths, server-side: release pays exactly the held
// share; forfeit pays nothing and moves nothing.
console.log('review paths — release + forfeit against the server fold');
const release = book.resolveReview('review-hold', { outcome: 'released' });
ok(release.ok === true, 'review-hold released in the local book');
const releaseTransition = transitionFromReceipt(release.receipt);
ok(deepEq(releaseTransition, { type: 'cash-handled', amount: 147, source: 'depot-payout', jobId: 'review-hold' }),
  'release transition extracted from the receipt via transitionFromReceipt: exactly the held 147¢');
ok(client.propose(releaseTransition).ok === true, 'release transition proposed');
const settledRelease = await client.sync();
ok(settledRelease.ok === true && settledRelease.totals.cashHandled === PAID_BEFORE_RELEASE + 147,
  `server fold after release: ${PAID_BEFORE_RELEASE + 147}¢ (exactly the held share more)`);
ok(localFold() === PAID_BEFORE_RELEASE + 147
  && settledRelease.totals.cashHandled === localFold(),
  'server fold == local depot fold after release, cent-for-cent');
ok(book.totals().driverHeldCents === 73, 'local fold: only the forfeit-bound 73¢ still held');

const forfeit = book.resolveReview('review-forfeit', { outcome: 'forfeited' });
ok(forfeit.ok === true && transitionFromReceipt(forfeit.receipt) === null,
  'forfeit receipt carries NO governor transition');
const settledForfeit = await client.sync();
ok(settledForfeit.ok === true && settledForfeit.synced === 0
  && settledForfeit.totals.cashHandled === PAID_BEFORE_RELEASE + 147,
  'forfeit settles nothing: server fold unmoved at 2652¢');
ok(book.totals().driverHeldCents === 0 && book.totals().houseCents
  === (100 + 60 + 1000 + 70 + 36) + 73,
  'local fold: held 0, house carries the forfeited 73¢');
ok(settledForfeit.totals.cashHandled === localFold() && localFold() === 2652,
  'final parity: server == governor == depot fold at 2652¢');

// ----------------------------------------------------------------
// Live smoke: production, this test's own smoke identity.
console.log('live smoke — production governor service');
const FINAL_LIVE = 210 + 147; // 357
try {
  const liveMade = await generateIdentity();
  ok(liveMade.ok, 'live identity generated');
  const liveIdentity = liveMade.identity;
  const liveBook = createDepotLedger();
  liveBook.recordRun({ runId: 'live-vec-1000', containers: 100, rejects: 0 });
  liveBook.recordRun({ runId: 'live-review', containers: 100, rejects: 30 });
  const liveGovernor = createGovernor();
  const liveClient = createSyncClient({
    identity: liveIdentity,
    governor: liveGovernor,
    transport: fetchTransport(),
    storage: createMemoryStorage(),
  });
  ok(liveClient.propose(normalizeTransition(liveBook.governorTransitionFor('live-vec-1000'))).ok === true,
    'live: paid depot transition proposed');
  const liveSettled = await liveClient.sync();
  ok(liveSettled.ok === true && liveSettled.totals.cashHandled === 210,
    'live: server folds the depot run at 210¢ (review run held, settles nothing)');
  const liveRelease = liveBook.resolveReview('live-review', { outcome: 'released' });
  ok(liveClient.propose(transitionFromReceipt(liveRelease.receipt)).ok === true,
    'live: release transition proposed');
  const liveSettled2 = await liveClient.sync();
  ok(liveSettled2.ok === true && liveSettled2.totals.cashHandled === FINAL_LIVE
    && liveSettled2.totals.cashHandled === liveBook.totals().driverPaidCents,
    `live: server fold == local depot fold at ${FINAL_LIVE}¢ after release`);
  const rawTotals = await fetch(
    `${SYNC_DIALS.endpoint}/v1/totals?account=${encodeURIComponent(liveIdentity.accountId)}`,
  ).then(r => r.json());
  ok(rawTotals.ok === true && rawTotals.totals.cashHandled === FINAL_LIVE
    && rawTotals.envelopeCount === 2,
    'live: raw /v1/totals agrees (357¢, 2 envelopes)');
  console.log(`  live smoke account: ${liveIdentity.accountId} (remains as a smoke artifact, WO-101 pattern)`);
} catch (err) {
  ok(false, `live smoke threw: ${err && err.message ? err.message : err}`);
}

console.log(`DEPOT LIVE TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
