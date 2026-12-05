// Headless acceptance test — DIVERGED-CHAIN RESOLUTION
// (Lane B, Wave 8, Unit 2). WO-102 settled queues and
// REPORTED divergence; resolving the diverged local
// chain was named there as integration-layer work. This
// is that work: sync.resolveDivergence() makes the local
// governor BE the server's canonical chain.
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1, real sync clients through a switchable
// transport (the WO-102 pattern).
//
// Proves:
//  - the Wave 5 two-device promotion divergence,
//    manufactured exactly (A promotes on the server
//    first; B's queued promotion is rejected
//    'not-next-tier' at settlement), resolves: after
//    resolveDivergence the local fold EQUALS the server
//    fold and the local chains equal the served chains
//    (GET /v1/chains) receipt for receipt;
//  - archived lives are intact on both sides: B's death
//    rode the queue (the start-life path) during the
//    resolution's drain, the canonical archive holds
//    the shared life, and B's solo view of that life is
//    preserved verbatim in the sync state — not dropped;
//  - the rejected list is retained with its code and
//    named in the resolution record;
//  - the outbox re-chains from the server head: the
//    next proposal after resolution settles cleanly;
//  - a second resolveDivergence is a no-op, and a
//    solo device whose chains already match resolves
//    as a no-op with nothing preserved;
//  - an offline resolution refuses at the sync stage
//    and touches nothing;
//  - governor.restoreChains audits before it swaps:
//    a tampered canonical chain is refused whole.
// Run: node tools/divergence_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient,
} from '../client/js/systems/sync.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };

function workerTransport() {
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
function switchableTransport() {
  const inner = workerTransport();
  const link = { up: true };
  const transport = async (path, opts) => {
    if (!link.up) throw new Error('link down');
    return inner(path, opts);
  };
  return { transport, link };
}
async function raw(method, path, body) {
  const t = workerTransport();
  return t(path, { method, body });
}

// ----------------------------------------------------------------
console.log('setup: one identity, two devices; A settles a promotion first');
const identity = (await generateIdentity()).identity;
const acct = identity.accountId;
const govA = createGovernor();
const clientA = createSyncClient({
  identity, governor: govA, transport: switchableTransport().transport, storage: createMemoryStorage(),
});
const govB = createGovernor();
const linkB = switchableTransport();
const clientB = createSyncClient({
  identity, governor: govB, transport: linkB.transport, storage: createMemoryStorage(),
});
{
  for (const t of [
    { type: 'rep-grant', amount: 30, source: 'errand-pay' },
    { type: 'cash-handled', amount: 488, source: 'errand-pay' },
    { type: 'faction-action', action: 'dealing' },
    { type: 'promotion', toTier: 'T1' },
  ]) clientA.propose(t);
  const s = await clientA.sync();
  ok(s.ok && govA.totals().tier === 'T1', 'A settles its promotion on the server');
}

// ----------------------------------------------------------------
console.log('B plays offline: earns the same promotion, dies, earns again');
linkB.link.up = false;
{
  for (const t of [
    { type: 'rep-grant', amount: 30, source: 'errand-pay' },
    { type: 'cash-handled', amount: 488, source: 'errand-pay' },
    { type: 'faction-action', action: 'dealing' },
    { type: 'promotion', toTier: 'T1' },
  ]) {
    const r = clientB.propose(t);
    ok(r.ok && r.queued, `B offline propose queues: ${t.type}`);
  }
  clientB.startLife();
  ok(govB.archivedLivesCount() === 1, 'B archives its dead life locally');
  clientB.propose({ type: 'cash-handled', amount: 100, source: 'second-life' });
  const t = govB.totals();
  ok(t.rep === 30 && t.cashHandled === 100 && t.tier === 'T0', 'B local fold: the solo view (rep 30, fresh life)');
  const server = await raw('GET', `/v1/totals?account=${acct}`);
  ok(server.body.archivedLives === 0 && server.body.totals.tier === 'T1',
    'the server has seen none of it yet');
}
const bSoloArchive = govB.archivedLife(0);

// ----------------------------------------------------------------
console.log('B syncs: the Wave 5 divergence, manufactured exactly');
linkB.link.up = true;
{
  const s = await clientB.sync();
  ok(s.ok && s.synced === 5, 'five settle around the doomed promotion (rep, cash, dealing, start-life, cash)');
  ok(s.rejected.length === 1 && s.rejected[0].code === 'not-next-tier'
    && s.rejected[0].transition.type === 'promotion',
  'the promotion is rejected with the governor code');
  ok(s.diverged === true, 'sync reports the divergence');
  const server = await raw('GET', `/v1/totals?account=${acct}`);
  ok(server.body.archivedLives === 1, 'the death rode the queue: the server archived the shared life');
  ok(server.body.totals.rep === 60 && govB.totals().rep === 30,
    'the folds genuinely differ (server rep 60, B local rep 30)');
}

// ----------------------------------------------------------------
console.log('resolveDivergence: the local governor becomes the canonical chain');
{
  const res = await clientB.resolveDivergence();
  ok(res.ok && res.noop === false && res.diverged === true, 'the resolution runs and reports itself');
  const server = await raw('GET', `/v1/totals?account=${acct}`);
  ok(deepEq(govB.totals(), server.body.totals), 'after resolution the local fold EQUALS the server fold');
  ok(deepEq(res.totals, server.body.totals) && deepEq(res.localTotals, server.body.totals),
    'the result carries the one fold, both ways');
  const chains = await raw('GET', `/v1/chains?account=${acct}`);
  ok(chains.status === 200 && chains.body.ok, 'GET /v1/chains serves the stored chains');
  ok(deepEq(govB.receipts('account'), chains.body.chains.account)
    && deepEq(govB.receipts('life'), chains.body.chains.life)
    && deepEq(govB.archivedLives(), chains.body.chains.archived),
  'the local chains equal the served chains, receipt for receipt');
  ok(govB.archivedLivesCount() === 1 && chains.body.chains.archived[0].length === 5,
    'archived lives intact on both sides (the canonical archive holds the shared life)');
  ok(res.rejected.length === 1 && res.rejected[0].code === 'not-next-tier'
    && res.resolution.rejected.length === 1,
  'the rejected list is retained with its code and named in the resolution record');
  ok(res.resolution.archivesLocal === 1 && res.resolution.archivesCanonical === 1
    && res.resolution.localTotalsBefore.rep === 30 && res.resolution.serverTotals.rep === 60,
  'the record names both folds and both archive counts');
  const preserved = clientB.preservedArchives();
  ok(preserved.length === 1 && deepEq(preserved[0].chain, bSoloArchive),
    'B\'s solo view of the dead life is preserved verbatim — not dropped');
  ok(clientB.status().lastResolution && clientB.status().lastResolution.head === clientB.status().head,
    'the resolution persists in the sync state');
  // The outbox re-chains from the server head:
  clientB.propose({ type: 'rep-grant', amount: 5, source: 'after-resolution' });
  const s = await clientB.sync();
  ok(s.ok && s.synced === 1 && s.diverged === false, 'the next proposal settles cleanly off the server head');
  const after = await raw('GET', `/v1/totals?account=${acct}`);
  ok(after.body.totals.rep === 65 && govB.totals().rep === 65, 'both folds walk on together (rep 65)');
}

// ----------------------------------------------------------------
console.log('a second resolution is a no-op');
{
  const receiptsBefore = JSON.stringify(govB.receipts());
  const res = await clientB.resolveDivergence();
  ok(res.ok && res.noop === true && res.diverged === false, 'second resolveDivergence reports noop');
  ok(JSON.stringify(govB.receipts()) === receiptsBefore, 'the governor is byte-identical after the no-op');
  ok(res.rejected.length === 1, 'the rejected history is still carried, not erased');
}

// ----------------------------------------------------------------
console.log('a solo device already canonical resolves as a no-op');
{
  const idE = (await generateIdentity()).identity;
  const govE = createGovernor();
  const clientE = createSyncClient({
    identity: idE, governor: govE, transport: switchableTransport().transport, storage: createMemoryStorage(),
  });
  clientE.propose({ type: 'rep-grant', amount: 30, source: 'errand-pay' });
  clientE.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
  clientE.startLife();
  await clientE.sync();
  const res = await clientE.resolveDivergence();
  ok(res.ok && res.noop === true, 'solo device: chains already match, resolution is a no-op');
  ok(clientE.preservedArchives().length === 0 && govE.archivedLivesCount() === 1,
    'the solo archive matches the canonical one exactly — nothing preserved, nothing lost');
}

// ----------------------------------------------------------------
console.log('an offline resolution refuses at the sync stage and touches nothing');
{
  linkB.link.up = false;
  clientB.propose({ type: 'cash-handled', amount: 1, source: 'offline-probe' });
  const receiptsBefore = JSON.stringify(govB.receipts());
  const res = await clientB.resolveDivergence();
  ok(!res.ok && res.code === 'offline' && res.stage === 'sync' && res.pending === 1,
    'offline: resolution stops at the drain, queue intact');
  ok(JSON.stringify(govB.receipts()) === receiptsBefore, 'the local governor is untouched');
  linkB.link.up = true;
  const s = await clientB.sync();
  ok(s.ok && s.synced === 1, 'the queued probe settles when the link returns');
}

// ----------------------------------------------------------------
console.log('restoreChains audits before it swaps');
{
  const g = createGovernor();
  g.propose({ type: 'rep-grant', amount: 3, source: 'seed' });
  const good = {
    account: [{ seq: 1, scope: 'account', type: 'rep-grant', data: { amount: 9, source: 'canon' }, prev: 'GENESIS', seal: '' }],
    life: [],
    archived: [],
  };
  // Seal the fixture the way the governor itself would:
  const donor = createGovernor();
  donor.propose({ type: 'rep-grant', amount: 9, source: 'canon' });
  good.account = donor.receipts('account');
  const tampered = JSON.parse(JSON.stringify(good));
  tampered.account[0].data.amount = 9000;
  const refused = g.restoreChains(tampered);
  ok(!refused.ok && refused.code === 'seal-mismatch' && g.totals().rep === 3,
    'a tampered chain is refused whole; the governor keeps its own fold');
  const swapped = g.restoreChains(good);
  ok(swapped.ok && g.totals().rep === 9 && g.receipts('account').length === 1,
    'an audited chain restores and folds');
}

console.log(`DIVERGENCE DONE: ${checks} checks`);
if (process.exitCode) console.error('DIVERGENCE: FAILURES PRESENT');
