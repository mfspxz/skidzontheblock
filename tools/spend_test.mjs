// Headless acceptance test — GOVERNOR SPEND TRANSITION
// (Lane B, Wave 8, Unit 1). Closes the WO-105 trust gap:
// the press's print charge stops being a client-side
// economy act and becomes a governor transition the
// server folds identically (one semantics — the backend
// hydrates this same governor module).
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1, with the real sync + papers clients
// talking through a switchable transport (the offline
// link), the WO-101/102 pattern.
//
// Proves:
//  - lockstep parity: a script interleaving spends with
//    earnings folds identically local vs server, receipt
//    seals compared per step; rep and tier are untouched
//    by spends; the fold can reach exactly zero;
//  - refusals with distinct codes, both sides: overspend
//    -> 'insufficient-cash' (422 on the wire, totals and
//    head unmoved), zero/negative -> 'invalid-amount',
//    missing/empty purpose -> 'invalid-purpose';
//  - the print flow end to end: earn through sync,
//    publish with NO pay hook — the charge proposes a
//    governor spend through the sync client, and after
//    settlement the server fold carries the debit; an
//    idempotent re-publish never debits twice;
//  - the desk refusal: a publisher whose local fold
//    cannot cover the quote is refused locally with
//    'insufficient-cash' and the paper never queues;
//  - offline (spec 6.7): earnings + a publish queue
//    offline; on reconnect the paper lands, the spend
//    proposes against the provisional fold, and the
//    whole queue settles with the debit on the server.
// Run: node tools/spend_test.mjs
import worker from '../backend/src/worker.js';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient,
} from '../client/js/systems/sync.js';
import { createPapersClient, buildManifest } from '../client/js/systems/papers.js';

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
function makeEnvelopeClient(accountId) {
  let head = GENESIS;
  return {
    envelope(transition) {
      return { accountId, transition, prevSeal: head, seal: envelopeSeal(accountId, transition, head) };
    },
    accept(e) { head = e.seal; },
  };
}

// ----------------------------------------------------------------
console.log('lockstep parity: spends fold identically, seals per step');
const ACCT = 'acct-spend-lockstep';
const client = makeEnvelopeClient(ACCT);
const local = createGovernor();
const script = [
  { type: 'rep-grant', amount: 30, source: 'errand-pay' },
  { type: 'cash-handled', amount: 1000, source: 'errand-pay' },
  { type: 'spend', amount: 7, purpose: 'print' },
  { type: 'faction-action', action: 'dealing' },
  { type: 'spend', amount: 250, purpose: 'supplies' },
  { type: 'promotion', toTier: 'T1' },
  { type: 'spend', amount: 743, purpose: 'print' },
];
for (const transition of script) {
  const localResult = local.propose(transition);
  ok(localResult.ok, `local accepts ${transition.type}${transition.type === 'spend' ? ` (${transition.purpose})` : ''}`);
  const envelope = client.envelope(transition);
  const res = await raw('POST', '/v1/propose', envelope);
  ok(res.status === 200 && res.body.ok, `server accepts sealed ${transition.type}`);
  if (res.body.ok) client.accept(envelope);
  ok(deepEq(res.body.receipts.map(r => r.seal), localResult.receipts.map(r => r.seal)),
    `receipt seals identical for ${transition.type}`);
  ok(deepEq(res.body.totals, local.totals()), `totals identical after ${transition.type}`);
}
{
  const t = local.totals();
  ok(t.cashHandled === 0, 'the fold reaches exactly zero (1000 − 7 − 250 − 743)');
  ok(t.rep === 30 && t.tier === 'T1', 'rep and tier untouched by spends');
  const spendReceipt = local.receipts('life').find(r => r.type === 'spend');
  ok(spendReceipt && spendReceipt.data.amount === 7 && spendReceipt.data.purpose === 'print'
    && spendReceipt.scope === 'life', 'the spend receipt carries amount + purpose on the life chain');
}

// ----------------------------------------------------------------
console.log('refusals: distinct codes, both sides, nothing moves');
{
  const g = createGovernor();
  g.propose({ type: 'cash-handled', amount: 100, source: 'seed' });
  ok(g.propose({ type: 'spend', amount: 101, purpose: 'print' }).code === 'insufficient-cash',
    'local overspend -> insufficient-cash');
  ok(g.propose({ type: 'spend', amount: 0, purpose: 'print' }).code === 'invalid-amount',
    'zero spend -> invalid-amount');
  ok(g.propose({ type: 'spend', amount: -5, purpose: 'print' }).code === 'invalid-amount',
    'negative spend -> invalid-amount');
  ok(g.propose({ type: 'spend', amount: 10 }).code === 'invalid-purpose',
    'missing purpose -> invalid-purpose');
  ok(g.propose({ type: 'spend', amount: 10, purpose: '' }).code === 'invalid-purpose',
    'empty purpose -> invalid-purpose');
  ok(g.totals().cashHandled === 100 && g.receipts('life').length === 1,
    'refused spends leave no receipt and the fold unmoved');

  const before = await raw('GET', `/v1/totals?account=${ACCT}`);
  const over = client.envelope({ type: 'spend', amount: 1, purpose: 'print' });
  const res = await raw('POST', '/v1/propose', over);
  ok(res.status === 422 && res.body.code === 'insufficient-cash',
    'server overspend -> 422 insufficient-cash (the fold is at zero)');
  const noPurpose = client.envelope({ type: 'spend', amount: 1 });
  const res2 = await raw('POST', '/v1/propose', noPurpose);
  ok(res2.status === 422 && res2.body.code === 'invalid-purpose',
    'server spend without purpose -> 422 invalid-purpose');
  const after = await raw('GET', `/v1/totals?account=${ACCT}`);
  ok(deepEq(after.body.totals, before.body.totals)
    && after.body.envelopeHead === before.body.envelopeHead,
  'wire refusals move neither totals nor head');
  // The chain continues from the unmoved head:
  const earn = client.envelope({ type: 'cash-handled', amount: 5, source: 'after-refusals' });
  const res3 = await raw('POST', '/v1/propose', earn);
  ok(res3.status === 200 && res3.body.ok, 'the next honest envelope still chains and settles');
}

// ----------------------------------------------------------------
console.log('sync path: a spend settles through the WO-102 queue');
const idS = (await generateIdentity()).identity;
const govS = createGovernor();
const syncS = createSyncClient({
  identity: idS, governor: govS, transport: switchableTransport().transport, storage: createMemoryStorage(),
});
{
  syncS.propose({ type: 'rep-grant', amount: 30, source: 'errand-pay' });
  syncS.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
  const s1 = await syncS.sync();
  ok(s1.ok && s1.synced === 2, 'earnings settle through sync');
  const spend = syncS.propose({ type: 'spend', amount: 9, purpose: 'print' });
  ok(spend.ok && spend.queued, 'the spend proposes locally and queues');
  ok(govS.totals().cashHandled === 479, 'the local fold debits at once (provisional)');
  const s2 = await syncS.sync();
  ok(s2.ok && s2.synced === 1 && s2.diverged === false, 'the spend settles; folds agree');
  const t = await raw('GET', `/v1/totals?account=${idS.accountId}`);
  ok(t.body.totals.cashHandled === 479 && t.body.totals.rep === 30,
    'the server fold carries the debit (488 − 9)');
  const storedSeals = env.DB.receipts.filter(r => r.account_id === idS.accountId).map(r => r.seal).sort();
  const localSeals = [...govS.receipts('account'), ...govS.receipts('life')].map(r => r.seal).sort();
  ok(deepEq(storedSeals, localSeals), 'stored seals == local seals on the sync path too');
}

// ----------------------------------------------------------------
console.log('print flow end to end: publish charges a governor spend');
const idP = (await generateIdentity()).identity;
const govP = createGovernor();
const linkP = switchableTransport();
const syncP = createSyncClient({
  identity: idP, governor: govP, transport: linkP.transport, storage: createMemoryStorage(),
});
const papersP = createPapersClient({
  identity: idP, transport: linkP.transport, storage: createMemoryStorage(), syncClient: syncP,
});
const manifestP = buildManifest(idP, {
  masthead: 'SPEND TEST PRESS', issueNo: 1,
  pages: [
    { heading: 'LEDGER', body: 'The print bill is a governor spend now.' },
    { heading: 'PROOF', body: 'The server fold carries the debit.' },
  ],
  zoneDistribution: [], publishedAt: 1760000000000,
});
{
  syncP.propose({ type: 'rep-grant', amount: 30, source: 'errand-pay' });
  syncP.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
  await syncP.sync();
  const pub = await papersP.publish(manifestP, { homeZone: 'gastown' });
  ok(pub.ok && pub.published, 'the paper publishes with no pay hook');
  ok(pub.printCost === 9, 'the charge is the dial math (5 + 2 x 2 pages)');
  ok(pub.payment && pub.payment.ok && pub.payment.via === 'governor-spend'
    && pub.payment.amount === 9 && pub.payment.queued,
  'the charge proposed a governor spend through the sync client');
  ok(govP.totals().cashHandled === 479, 'the local fold debits provisionally at publish');
  const box = await raw('GET', '/v1/boxes?zone=gastown');
  ok(box.body.papers.some(p => p.masthead === 'SPEND TEST PRESS'), 'the home box stocks the issue');
  const settled = await syncP.sync();
  ok(settled.ok && settled.synced === 1, 'the print spend settles');
  const t = await raw('GET', `/v1/totals?account=${idP.accountId}`);
  ok(t.body.totals.cashHandled === 479 && t.body.paperCount === 1,
    'the server fold carries the print debit (488 − 9)');
  const again = await papersP.publish(manifestP, { homeZone: 'gastown' });
  ok(again.ok && again.already === true && again.payment === null,
    'an idempotent re-publish charges nothing');
  const t2 = await raw('GET', `/v1/totals?account=${idP.accountId}`);
  ok(t2.body.totals.cashHandled === 479, 'no second debit after re-publish + settle');
}

// ----------------------------------------------------------------
console.log('the desk refusal: a fold that cannot cover the quote never queues');
const idR = (await generateIdentity()).identity;
const govR = createGovernor();
const linkR = switchableTransport();
const syncR = createSyncClient({
  identity: idR, governor: govR, transport: linkR.transport, storage: createMemoryStorage(),
});
const papersR = createPapersClient({
  identity: idR, transport: linkR.transport, storage: createMemoryStorage(), syncClient: syncR,
});
{
  syncR.propose({ type: 'cash-handled', amount: 5, source: 'errand-pay' });
  await syncR.sync();
  const manifestR = buildManifest(idR, {
    masthead: 'BROKE PRESS', issueNo: 1,
    pages: [
      { heading: 'ONE', body: 'Cannot afford to print.' },
      { heading: 'TWO', body: 'Nine cash, five in hand.' },
    ],
    zoneDistribution: [], publishedAt: 1760000000000,
  });
  const refused = await papersR.publish(manifestR, { homeZone: 'gastown' });
  ok(!refused.ok && !refused.published && refused.code === 'insufficient-cash',
    'publish refused locally with the governor code');
  ok(papersR.status().pending === 0, 'the refused paper never enters the queue');
  const t = await raw('GET', `/v1/totals?account=${idR.accountId}`);
  ok(t.body.paperCount === 0 && t.body.totals.cashHandled === 5,
    'the server never sees the paper and the fold is unmoved');
}

// ----------------------------------------------------------------
console.log('offline (6.7): publish queues, the spend follows the paper on reconnect');
const idO = (await generateIdentity()).identity;
const govO = createGovernor();
const linkO = switchableTransport();
const syncO = createSyncClient({
  identity: idO, governor: govO, transport: linkO.transport, storage: createMemoryStorage(),
});
const papersO = createPapersClient({
  identity: idO, transport: linkO.transport, storage: createMemoryStorage(), syncClient: syncO,
});
{
  linkO.link.up = false;
  syncO.propose({ type: 'rep-grant', amount: 30, source: 'errand-pay' });
  syncO.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
  const manifestO = buildManifest(idO, {
    masthead: 'OFFLINE PRESS', issueNo: 1,
    pages: [
      { heading: 'DARK', body: 'Filed with the link down.' },
      { heading: 'SETTLED', body: 'Printed when the block settled its books.' },
    ],
    zoneDistribution: [], publishedAt: 1760000000000,
  });
  const queued = await papersO.publish(manifestO, { homeZone: 'gastown' });
  ok(!queued.published && papersO.status().pending === 1,
    'offline publish queues (labelled, not published)');
  ok(govO.totals().cashHandled === 488, 'no spend yet: the charge fires when the paper lands');
  linkO.link.up = true;
  const settle = await syncO.sync();
  ok(settle.ok && settle.synced === 2, 'the earnings settle on reconnect');
  const flushed = await papersO.flush();
  ok(flushed.ok && flushed.results.length === 1
    && flushed.results[0].payment && flushed.results[0].payment.ok
    && flushed.results[0].payment.via === 'governor-spend',
  'the paper lands and its spend proposes against the provisional fold');
  const drain = await syncO.sync();
  ok(drain.ok && drain.synced === 1 && drain.diverged === false, 'the spend settles behind the paper');
  const t = await raw('GET', `/v1/totals?account=${idO.accountId}`);
  ok(t.body.totals.cashHandled === 479 && t.body.paperCount === 1,
    'the server fold carries the offline print debit (488 − 9)');
}

console.log(`SPEND DONE: ${checks} checks`);
if (process.exitCode) console.error('SPEND: FAILURES PRESENT');
