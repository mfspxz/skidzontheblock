// Headless acceptance test — WO-102 NOTER-ENVELOPE SYNC
// (Lane B, Wave 5, Unit 1). Harness: node driving the
// Worker's real fetch handler against FakeD1, with the REAL
// client sync module (client/js/systems/sync.js) talking to
// it through a switchable transport — the switch is the
// offline link.
//
// Proves:
//  - registration pins a key; the same key re-registers
//    idempotently; a different key for the account is a
//    conflict; a key id that does not name its key refuses;
//  - an unregistered author is refused distinctly (403);
//  - transitions proposed while OFFLINE queue in order and
//    settle on reconnect: server totals == local totals,
//    server receipt seals == a lockstep local governor's;
//  - a second client holding the same identity pulls the
//    same totals; sync never writes the local governor and
//    never destroys local archived lives;
//  - forged envelopes reject with DISTINCT codes: missing
//    signature, wrong key id, wrong-key signature, tampered
//    content (stale hash), rehashed tamper (bad signature),
//    version-vector gap, broken inner envelope seal, stale
//    inner head — none of them move the totals;
//  - a governor rejection at settlement lands in the
//    rejected list with its code, the queue continues, the
//    server fold is adopted as canonical, divergence is
//    reported, not hidden;
//  - start-life rides the queue and archives server-side.
// Run: node tools/wo102_sync_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createGovernor } from '../client/js/systems/governor.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, importIdentity, exportIdentity,
  createSyncClient, createNoterSigner, envelopeSeal, GENESIS,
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
console.log('identity + registration');
const madeA = await generateIdentity();
ok(madeA.ok, 'identity A generated (Ed25519 via WebCrypto)');
const identityA = madeA.identity;
const acctA = identityA.accountId;
{
  const r1 = await raw('POST', '/v1/register', { accountId: acctA, keyId: identityA.keyId, publicKey: identityA.publicKey });
  ok(r1.status === 200 && r1.body.ok && r1.body.already === false, 'first registration pins the key');
  const r2 = await raw('POST', '/v1/register', { accountId: acctA, keyId: identityA.keyId, publicKey: identityA.publicKey });
  ok(r2.status === 200 && r2.body.already === true, 'same key re-registers idempotently');
  const other = (await generateIdentity()).identity;
  const r3 = await raw('POST', '/v1/register', { accountId: acctA, keyId: other.keyId, publicKey: other.publicKey });
  ok(r3.status === 409 && r3.body.code === 'identity-key-conflict', 'a different key for the account is a conflict');
  const r4 = await raw('POST', '/v1/register', { accountId: 'acct-bogus', keyId: 'deadbeefdeadbeef', publicKey: other.publicKey });
  ok(r4.status === 400 && r4.body.code === 'identity-key-id-mismatch', 'a key id that does not name its key is refused');
}

// ----------------------------------------------------------------
console.log('offline queue settles in order on reconnect');
const storageA = createMemoryStorage();
const govA = createGovernor();
const linkA = switchableTransport();
const clientA = createSyncClient({ identity: identityA, governor: govA, transport: linkA.transport, storage: storageA });
const script = [
  { type: 'rep-grant', amount: 30, source: 'errand-pay' },
  { type: 'cash-handled', amount: 488, source: 'errand-pay' },
  { type: 'faction-action', action: 'dealing' },
];
linkA.link.up = false; // the link is down: play offline
for (const t of script) {
  const r = clientA.propose(t);
  ok(r.ok && r.queued, `offline propose queues: ${t.type}`);
}
{
  const off = await clientA.sync();
  ok(off.ok === false && off.code === 'offline' && off.pending === 3, 'sync while offline reports offline, queue intact');
  ok(clientA.status().pending === 3, 'outbox persists the 3 queued transitions');
}
linkA.link.up = true; // reconnect: the block settles its books
{
  const done = await clientA.sync();
  ok(done.ok && done.synced === 3 && done.pending === 0, 'reconnect drains the queue in order (3/3)');
  ok(deepEq(done.totals, govA.totals()), 'server totals == local totals after settlement');
  ok(done.diverged === false, 'no divergence on a clean settle');
  const lockstep = createGovernor();
  for (const t of script) lockstep.propose(t);
  const storedSeals = env.DB.receipts.filter(r => r.account_id === acctA).map(r => r.seal).sort();
  const localSeals = [...lockstep.receipts('account'), ...lockstep.receipts('life')].map(r => r.seal).sort();
  ok(deepEq(storedSeals, localSeals), 'server receipt seals == lockstep local seals (order proven)');
  const t = await raw('GET', `/v1/totals?account=${acctA}`);
  ok(t.body.envelopeCount === 3 && t.body.envelopeHead === clientA.status().head, 'totals carries the head + stream count the client tracks');
}

// ----------------------------------------------------------------
console.log('second client, same identity');
const storageB = createMemoryStorage();
{
  const imp = importIdentity(storageB, exportIdentity(identityA));
  ok(imp.ok, 'identity exports and imports (the device-move path)');
  const bad = importIdentity(createMemoryStorage(), { ...exportIdentity(identityA), keyId: 'deadbeefdeadbeef' });
  ok(!bad.ok && bad.code === 'invalid-identity-record', 'an identity record whose key id lies is refused at import');
}
const govB = createGovernor();
const linkB = switchableTransport();
const clientB = createSyncClient({ identity: identityA, governor: govB, transport: linkB.transport, storage: storageB });
{
  const pulled = await clientB.pullTotals();
  ok(pulled.ok && deepEq(pulled.totals, govA.totals()), 'second client pulls the same totals');
  ok(clientB.status().head === clientA.status().head
    && clientB.status().envelopeCount === 3, 'second client chains from the same head + count');
}

// ----------------------------------------------------------------
console.log('forgery battery — distinct codes, totals unmoved');
const signerA = createNoterSigner(identityA);
async function serverView() {
  const t = await raw('GET', `/v1/totals?account=${acctA}`);
  return { totals: t.body.totals, head: t.body.envelopeHead, count: t.body.envelopeCount };
}
async function forge(label, mutate, expectStatus, expectCode, signer = signerA, positionDelta = 1) {
  const view = await serverView();
  const transition = { type: 'rep-grant', amount: 7, source: 'forge-probe' };
  const content = {
    accountId: acctA, transition,
    prevSeal: view.head, seal: envelopeSeal(acctA, transition, view.head),
  };
  let envelope = await signer.sign({
    kind: 'governor-sync', streamKey: acctA, position: view.count + positionDelta, content,
  });
  envelope = await mutate(envelope, view);
  const res = await raw('POST', '/v1/sync', { envelopes: [envelope] });
  const code = res.body.code || (res.body.results && res.body.results[0] && res.body.results[0].code);
  ok(res.status === expectStatus && code === expectCode, `${label} -> ${expectStatus} ${expectCode} (got ${res.status} ${code})`);
  const after = await serverView();
  ok(deepEq(after.totals, view.totals) && after.count === view.count, `${label}: totals + count unmoved`);
}
await forge('unsigned envelope', (e) => { delete e.signature; return e; },
  401, 'identity-signature-missing');
{
  // A different (registered) identity signing FOR account A:
  // its key id is not A's pinned key id.
  const otherId = (await generateIdentity()).identity;
  await raw('POST', '/v1/register', { accountId: otherId.accountId, keyId: otherId.keyId, publicKey: otherId.publicKey });
  const otherSigner = createNoterSigner(otherId);
  // The envelope CLAIMS account A as author but carries the
  // other identity's key id: not A's pinned key.
  await forge('wrong-identity envelope', (e) => {
    e.author = acctA;
    return e;
  }, 401, 'identity-key-mismatch', otherSigner);
  // Same attacker, now forging A's key id onto the envelope:
  // the signature is checked against A's pinned key and fails.
  await forge('forged key id, wrong-key signature', (e) => {
    e.author = acctA;
    e.author_key_id = identityA.keyId;
    return e;
  }, 401, 'identity-signature-mismatch', otherSigner);
}
await forge('tampered content, stale hash', (e) => {
  e.content = { ...e.content, transition: { ...e.content.transition, amount: 7000 } };
  return e;
}, 401, 'content-hash-mismatch');
await forge('tampered content, rehashed', async (e) => e, 401, 'identity-signature-mismatch', {
  // a signer that rehashes after tampering but cannot sign as A:
  // emulate by signing the tampered content with the wrong key
  sign: async ({ kind, streamKey, position, content }) => {
    const bad = (await generateIdentity()).identity;
    const s = createNoterSigner(bad);
    const env2 = await s.sign({
      kind, streamKey, position,
      content: { ...content, transition: { ...content.transition, amount: 7000 } },
    });
    env2.author = acctA;
    env2.author_key_id = identityA.keyId;
    return env2;
  },
});
await forge('version vector skipped ahead', (e) => e, 409, 'version-vector-gap', signerA, 5);
await forge('inner seal broken after signing', (e) => {
  // Editing the content after signing trips the content
  // hash before the inner seal is even reached.
  e.content = { ...e.content, seal: 'f'.repeat(16) };
  return e;
}, 401, 'content-hash-mismatch');
// The case above trips the content hash first (the content
// changed after signing). The pure inner-seal case needs the
// content sealed into the Noter envelope AS broken — sign
// content whose inner seal is wrong from the start:
{
  const view = await serverView();
  const transition = { type: 'rep-grant', amount: 7, source: 'forge-probe' };
  const content = { accountId: acctA, transition, prevSeal: view.head, seal: 'f'.repeat(16) };
  const envelope = await signerA.sign({
    kind: 'governor-sync', streamKey: acctA, position: view.count + 1, content,
  });
  const res = await raw('POST', '/v1/sync', { envelopes: [envelope] });
  const code = res.body.code || (res.body.results && res.body.results[0] && res.body.results[0].code);
  ok(res.status === 401 && code === 'envelope-seal-mismatch', `broken inner seal -> 401 envelope-seal-mismatch (got ${res.status} ${code})`);
  const staleContent = {
    accountId: acctA, transition,
    prevSeal: GENESIS, seal: envelopeSeal(acctA, transition, GENESIS),
  };
  const staleEnv = await signerA.sign({
    kind: 'governor-sync', streamKey: acctA, position: view.count + 1, content: staleContent,
  });
  const res2 = await raw('POST', '/v1/sync', { envelopes: [staleEnv] });
  const code2 = res2.body.code || (res2.body.results && res2.body.results[0] && res2.body.results[0].code);
  ok(res2.status === 401 && code2 === 'envelope-stale-head', `replayed inner head -> 401 envelope-stale-head (got ${res2.status} ${code2})`);
  const after = await serverView();
  ok(deepEq(after.totals, view.totals) && after.count === view.count, 'inner-chain forgeries move nothing');
}
{
  // Unregistered author: distinct from every failure above.
  const ghost = (await generateIdentity()).identity;
  const ghostSigner = createNoterSigner(ghost);
  const transition = { type: 'rep-grant', amount: 1, source: 'ghost' };
  const content = {
    accountId: ghost.accountId, transition,
    prevSeal: GENESIS, seal: envelopeSeal(ghost.accountId, transition, GENESIS),
  };
  const envelope = await ghostSigner.sign({
    kind: 'governor-sync', streamKey: ghost.accountId, position: 1, content,
  });
  const res = await raw('POST', '/v1/sync', { envelopes: [envelope] });
  ok(res.status === 403 && res.body.code === 'identity-unregistered', 'unregistered author -> 403 identity-unregistered');
}

// ----------------------------------------------------------------
console.log('governor rejection at settlement: rejected list, queue continues, server canonical');
{
  // Client B's local governor is fresh (rep 0) while the
  // server already holds A's settled life. B plays a full
  // promotion path locally, then a death (archive), then
  // syncs. The promotion is earned on B's local fold but the
  // server's fold walks a different road: B's rep-grant
  // lands on A's rep, so by promotion time the server's
  // tier is still T0 and B's promotion IS next-tier... make
  // it fail deterministically instead: B proposes promotion
  // TWICE locally is impossible (local governor refuses the
  // second). Use two devices in true divergence: B queues a
  // promotion earned locally; A promotes first on the
  // server; B's queued promotion then hits not-next-tier.
  const govB2 = createGovernor();
  const storageB2 = createMemoryStorage();
  const clientB2 = createSyncClient({ identity: identityA, governor: govB2, transport: switchableTransport().transport, storage: storageB2 });
  await clientB2.register();
  // B2 earns a promotion locally from zero:
  clientB2.propose({ type: 'rep-grant', amount: 30, source: 'errand-pay' });
  clientB2.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
  clientB2.propose({ type: 'faction-action', action: 'dealing' });
  clientB2.propose({ type: 'promotion', toTier: 'T1' });
  // Meanwhile A promotes on the server first (A's local fold
  // already satisfies T1 from the earlier script + one more
  // cash-handled to be safe):
  clientA.propose({ type: 'promotion', toTier: 'T1' });
  const aSync = await clientA.sync();
  ok(aSync.ok && govA.totals().tier === 'T1', 'A settles its promotion first');
  const bReceiptsBefore = JSON.stringify(govB2.receipts());
  const b2 = await clientB2.sync();
  ok(b2.ok, 'B2 sync completes despite the doomed promotion');
  ok(b2.rejected.length === 1 && b2.rejected[0].code === 'not-next-tier'
    && b2.rejected[0].transition.type === 'promotion',
  'the promotion lands in the rejected list with the governor code');
  ok(b2.synced === 3, 'the three honest transitions settle around it');
  ok(b2.diverged === true, 'divergence is reported (local fold != server fold)');
  ok(deepEq(b2.totals, (await raw('GET', `/v1/totals?account=${acctA}`)).body.totals),
    'the server fold is adopted as canonical');
  ok(JSON.stringify(govB2.receipts()) === bReceiptsBefore, 'sync never writes the local governor');
  ok(clientB2.status().rejected.length === 1, 'the rejection persists in the sync state');
}

// ----------------------------------------------------------------
console.log('start-life rides the queue; archives are never destroyed by sync');
{
  clientA.propose({ type: 'cash-handled', amount: 10, source: 'last-errand' });
  clientA.startLife();
  ok(govA.archivedLivesCount() === 1, 'local archive holds the dead life');
  const s = await clientA.sync();
  ok(s.ok && s.synced === 2, 'cash + start-life settle in order');
  const t = await raw('GET', `/v1/totals?account=${acctA}`);
  ok(t.body.archivedLives === 1, 'server archived the life');
  // The account is shared: B2's settled rep-grant also lives
  // on the server's account chain (rep 60, not A's local 30).
  // What must match exactly is the post-death LIFE fold:
  // fresh life, zeroed cash, back to T0.
  ok(t.body.totals.cashHandled === 0 && t.body.totals.tier === 'T0'
    && t.body.totals.rep === 60 && govA.totals().rep === 30,
  'post-death life fold matches; account rep is the shared chain\'s');
  // A later sync by the second client must not touch archives:
  await clientB.sync();
  ok(govB.archivedLivesCount() === 0 && (await raw('GET', `/v1/totals?account=${acctA}`)).body.archivedLives === 1,
    'syncs never destroy archived lives, either side');
}

console.log(`WO-102 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-102: FAILURES PRESENT');
