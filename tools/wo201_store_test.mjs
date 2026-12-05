// Headless acceptance test — WO-201 ENTITLEMENT LEDGER
// (Lane B, Wave 9, Unit 1; spec 7.4, dev plan WO-201).
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1, with the real store client talking
// through a switchable transport (the WO-101/102 pattern).
//
// Proves:
//  - the catalog audit (spec 7.2 NEVER LIST) passes on
//    the shipped catalog and FAILS on a poisoned one;
//    the server serves the audited catalog;
//  - grant (the promo / grant path) -> the entitlement
//    verifies: the served chain's seals recompute and
//    the fold the client re-derives equals the server's;
//  - grants are idempotent per ref; a non-repeatable
//    under a second ref conflicts; slot SKUs stack to
//    the dial cap and refuse past it;
//  - purchase attempts route through the payment swap
//    point: refused 'payment-not-configured', and the
//    refusal grants nothing, charges nothing, writes no
//    ledger entry, and moves no governor state;
//  - refund -> revoke: the entitlement leaves the fold,
//    the entries stay in the chain (append-only), and
//    the earned world (governor totals + receipt count)
//    is byte-identical before and after;
//  - the forgery battery: wrong key, unregistered
//    author, tampered content, version-vector gap —
//    each refused with its distinct code, fold unmoved;
//  - a tampered stored chain is caught on read
//    ('stored-chain-broken'), never folded.
// Run: node tools/wo201_store_test.mjs
import worker from '../backend/src/worker.js';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createNoterSigner,
} from '../client/js/systems/sync.js';
import { createStoreClient } from '../client/js/systems/store.js';
import {
  STORE_SKUS, auditCatalog, verifyEntitlementChain, foldEntitlements,
} from '../client/js/systems/store-catalog.js';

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
  return workerTransport()(path, { method, body });
}
async function register(identity) {
  const res = await raw('POST', '/v1/register', {
    accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey,
  });
  if (!(res.status === 200 && res.body.ok)) throw new Error(`register failed: ${JSON.stringify(res)}`);
}

// ----------------------------------------------------------------
console.log('the NEVER LIST audit (spec 7.2): shipped catalog passes, poisoned fails');
{
  ok(auditCatalog().ok, 'the shipped catalog passes the audit');
  const poisoned = [...STORE_SKUS, {
    id: 'bag-of-cash', kind: 'outfit', name: 'Bag of Cash', priceCents: 100, grants: { cash: 500 },
  }];
  const verdict = auditCatalog(poisoned);
  ok(!verdict.ok && verdict.failures.some(f => f.includes('never-list')),
    'a SKU granting cash fails the audit by name');
  const offList = [...STORE_SKUS, { id: 'wings', kind: 'power', name: 'Wings', priceCents: 100 }];
  ok(!auditCatalog(offList).ok, 'a kind outside 7.1 fails the audit');
  const served = await raw('GET', '/v1/store/catalog');
  ok(served.status === 200 && served.body.skus.length === STORE_SKUS.length
    && served.body.paymentProvider === 'none' && served.body.currency === 'USD',
  'the server serves the audited catalog, provider: none');
}

// ----------------------------------------------------------------
console.log('grant -> verify: the entitlement lands and the chain recomputes');
const idA = (await generateIdentity()).identity;
await register(idA);
const linkA = switchableTransport();
const storeA = createStoreClient({
  identity: idA, transport: linkA.transport, storage: createMemoryStorage(),
});
{
  const granted = await storeA.grant({ skuId: 'outfit-rain-slicker', ref: 'promo-launch-1' });
  ok(granted.ok && granted.already === false, 'the grant lands');
  ok(granted.entry && granted.entry.action === 'grant' && granted.entry.source === 'grant',
    'the entry is a grant receipt on the ledger');
  const view = await storeA.entitlements();
  ok(view.ok && view.source === 'server', 'the entitlements read answers');
  ok(verifyEntitlementChain(view.entries).ok, 'the served chain verifies seal-for-seal');
  ok(deepEq(foldEntitlements(view.entries), view.owned), 'the client re-fold equals the server fold');
  ok(view.owned.some(o => o.skuId === 'outfit-rain-slicker' && o.count === 1),
    'the outfit is owned');

  const again = await storeA.grant({ skuId: 'outfit-rain-slicker', ref: 'promo-launch-1' });
  ok(again.ok && again.already === true, 're-granting the same ref is idempotent');
  const view2 = await storeA.entitlements();
  ok(view2.entries.length === 1, 'no duplicate entry was written');

  const conflict = await storeA.grant({ skuId: 'outfit-rain-slicker', ref: 'promo-other' });
  ok(!conflict.ok && conflict.code === 'store-already-owned',
    'a non-repeatable under a second ref conflicts, not duplicates');
  const bad = await storeA.grant({ skuId: 'not-a-sku', ref: 'promo-x' });
  ok(!bad.ok && bad.code === 'unknown-sku', 'an unknown SKU is refused by name');
  const noRef = await storeA.grant({ skuId: 'the-pigeon', ref: '' });
  ok(!noRef.ok && noRef.code === 'invalid-grant', 'a grant without a ref is refused');
}

// ----------------------------------------------------------------
console.log('slots: repeatables stack to the dial cap, then refuse');
{
  for (const ref of ['itch-locker-1', 'itch-locker-2', 'itch-locker-3']) {
    const g = await storeA.grant({ skuId: 'locker-slots', ref, source: 'itch' });
    ok(g.ok, `locker copy under ${ref} lands`);
  }
  const view = await storeA.entitlements();
  ok(view.bonuses.lockerSlots === 12, 'three copies fold to the +12 dial cap');
  const over = await storeA.grant({ skuId: 'locker-slots', ref: 'itch-locker-4', source: 'itch' });
  ok(!over.ok && over.code === 'store-slot-cap-reached', 'a fourth copy is refused at the cap');
  const view2 = await storeA.entitlements();
  ok(view2.entries.filter(e => e.skuId === 'locker-slots' && e.action === 'grant').length === 3,
    'the refused copy wrote no entry');
}

// ----------------------------------------------------------------
console.log('purchase: the swap point refuses honestly and nothing moves');
// Give the account an earned world first, so "untouched"
// is a measured claim, not a vacuous one.
{
  let head = GENESIS;
  const earn = { type: 'cash-handled', amount: 488, source: 'errand-pay' };
  const envelope = {
    accountId: idA.accountId, transition: earn, prevSeal: head,
    seal: envelopeSeal(idA.accountId, earn, head),
  };
  const res = await raw('POST', '/v1/propose', envelope);
  ok(res.status === 200 && res.body.ok, 'the account earns an earned world (488 cash-handled)');
}
const totalsBefore = (await raw('GET', `/v1/totals?account=${idA.accountId}`)).body;
const entriesBefore = (await storeA.entitlements()).entries.length;
{
  const attempt = await storeA.purchase('skin-golden-stain', { providerRef: 'itch-order-123' });
  ok(!attempt.ok && attempt.code === 'payment-not-configured',
    "the purchase is refused 'payment-not-configured'");
  ok(attempt.provider === 'none' && attempt.queued === false,
    'the refusal names the (absent) provider and queues nothing');
  const unknown = await storeA.purchase('not-a-sku');
  ok(!unknown.ok && unknown.code === 'unknown-sku', 'an unknown SKU never reaches the swap point');

  const view = await storeA.entitlements();
  ok(view.entries.length === entriesBefore, 'the refusal wrote no ledger entry');
  ok(!view.owned.some(o => o.skuId === 'skin-golden-stain'), 'the refusal granted nothing');
  const totalsAfter = (await raw('GET', `/v1/totals?account=${idA.accountId}`)).body;
  ok(deepEq(totalsAfter.totals, totalsBefore.totals)
    && totalsAfter.envelopeHead === totalsBefore.envelopeHead
    && totalsAfter.receipts.life === totalsBefore.receipts.life,
  'the refusal charged nothing: governor totals, head, and receipts unmoved');

  linkA.link.up = false;
  const offline = await storeA.purchase('the-pigeon');
  ok(!offline.ok && offline.code === 'offline' && offline.queued === false
    && storeA.status().pending === 0,
  'an offline purchase attempt queues nothing (there is no queue)');
  linkA.link.up = true;
}

// ----------------------------------------------------------------
console.log('refund -> revoke: entitlement revoked, earned world untouched');
{
  const revoked = await storeA.revoke({ skuId: 'outfit-rain-slicker', ref: 'promo-launch-1' });
  ok(revoked.ok && revoked.already === false, 'the refund revokes');
  const view = await storeA.entitlements();
  ok(!view.owned.some(o => o.skuId === 'outfit-rain-slicker'), 'the outfit leaves the fold');
  ok(view.entries.length === entriesBefore + 1,
    'the chain GREW by the revoke alone (both entries are history; nothing was rewritten)');
  ok(verifyEntitlementChain(view.entries).ok, 'the chain still verifies after the revoke');
  const totals = (await raw('GET', `/v1/totals?account=${idA.accountId}`)).body;
  ok(deepEq(totals.totals, totalsBefore.totals) && totals.receipts.life === totalsBefore.receipts.life,
    'the earned world is byte-identical after the refund');

  const again = await storeA.revoke({ skuId: 'outfit-rain-slicker', ref: 'promo-launch-1' });
  ok(again.ok && again.already === true, 're-revoking is idempotent');
  const never = await storeA.revoke({ skuId: 'the-pigeon', ref: 'promo-never' });
  ok(!never.ok && never.code === 'unknown-grant', 'revoking a grant that never was is refused');

  const regrant = await storeA.grant({ skuId: 'outfit-rain-slicker', ref: 'promo-launch-1' });
  ok(regrant.ok && regrant.already === false,
    'a revoked ref may be granted again (a refund undone is a fresh entry)');
  const view2 = await storeA.entitlements();
  ok(view2.owned.some(o => o.skuId === 'outfit-rain-slicker'), 'the outfit is owned again');
}

// ----------------------------------------------------------------
console.log('store-only account: grant -> refused purchase -> revoke (the live-smoke shape)');
{
  // This account never sends a governor envelope, so
  // /v1/totals 404s for it — the store stream must still
  // chain correctly across a purchase refusal (which
  // settles a stream position without writing an entry).
  const idS = (await generateIdentity()).identity;
  await register(idS);
  const storeS = createStoreClient({
    identity: idS, transport: workerTransport(), storage: createMemoryStorage(),
  });
  const totals = await raw('GET', `/v1/totals?account=${idS.accountId}`);
  ok(totals.status === 404, 'the account has no governor row (totals 404s by design)');
  ok((await storeS.grant({ skuId: 'the-pigeon', ref: 'promo-solo' })).ok, 'grant lands');
  const attempt = await storeS.purchase('skin-static');
  ok(!attempt.ok && attempt.code === 'payment-not-configured', 'purchase refused');
  const revoked = await storeS.revoke({ skuId: 'the-pigeon', ref: 'promo-solo' });
  ok(revoked.ok && revoked.already === false,
    'revoke after the refusal still chains (the refusal count was adopted, not resynced to zero)');
  const view = await storeS.entitlements();
  ok(view.entries.length === 2 && view.owned.length === 0,
    'grant + revoke on the chain, fold empty');
}

// ----------------------------------------------------------------
console.log('forgery battery: distinct codes, fold unmoved');
{
  const idB = (await generateIdentity()).identity;
  await register(idB);
  const signerB = createNoterSigner(idB);
  const streamKeyA = `${idA.accountId}:store`;
  const totalsA = await raw('GET', `/v1/totals?account=${idA.accountId}`);
  const posA = totalsA.body.storeCount + 1;

  // B's key signing for A's stream.
  const forged = await signerB.sign({
    kind: 'store-grant', streamKey: streamKeyA, position: posA,
    content: { skuId: 'the-pigeon', ref: 'promo-forged', source: 'grant' },
  });
  forged.author = idA.accountId; // the lie: B's signature, A's name
  const r1 = await raw('POST', '/v1/store/grant', forged);
  ok(r1.status === 401 && r1.body.code === 'identity-key-mismatch',
    'a wrong-key grant -> identity-key-mismatch');

  // Content tampered after signing, by A's own signer.
  const signerA = createNoterSigner(idA);
  const honest = await signerA.sign({
    kind: 'store-grant', streamKey: streamKeyA, position: posA,
    content: { skuId: 'the-pigeon', ref: 'promo-honest', source: 'grant' },
  });
  const tampered = { ...honest, content: { skuId: 'the-pigeon', ref: 'promo-tampered', source: 'grant' } };
  const r2 = await raw('POST', '/v1/store/grant', tampered);
  ok(r2.status === 401 && r2.body.code === 'content-hash-mismatch',
    'a tampered grant -> content-hash-mismatch');

  // Version-vector gap from A's own signer.
  const gap = await signerA.sign({
    kind: 'store-grant', streamKey: streamKeyA, position: posA + 5,
    content: { skuId: 'the-pigeon', ref: 'promo-gap', source: 'grant' },
  });
  const r3 = await raw('POST', '/v1/store/grant', gap);
  ok(r3.status === 409 && r3.body.code === 'version-vector-gap',
    'a skipped stream position -> version-vector-gap');

  // An author nobody registered.
  const idGhost = (await generateIdentity()).identity;
  const signerG = createNoterSigner(idGhost);
  const ghost = await signerG.sign({
    kind: 'store-grant', streamKey: `${idGhost.accountId}:store`, position: 1,
    content: { skuId: 'the-pigeon', ref: 'promo-ghost', source: 'grant' },
  });
  const r4 = await raw('POST', '/v1/store/grant', ghost);
  ok(r4.status === 403 && r4.body.code === 'identity-unregistered',
    'an unregistered author -> identity-unregistered');

  const view = await storeA.entitlements();
  ok(!view.owned.some(o => o.skuId === 'the-pigeon'), 'no forgery dressed the account');
}

// ----------------------------------------------------------------
console.log('a tampered stored chain is caught on read, never folded');
{
  const idC = (await generateIdentity()).identity;
  await register(idC);
  const storeC = createStoreClient({
    identity: idC, transport: workerTransport(), storage: createMemoryStorage(),
  });
  await storeC.grant({ skuId: 'title-block-regular', ref: 'promo-c1' });
  const row = env.DB.entitlements.find(e => e.account_id === idC.accountId);
  row.seal = 'deadbeefdeadbeef';
  const res = await raw('GET', `/v1/store/entitlements?account=${idC.accountId}`);
  ok(res.status === 500 && res.body.code === 'stored-chain-broken',
    'the read refuses a broken chain instead of folding it');
  const viaClient = await storeC.entitlements();
  ok(!viaClient.ok && viaClient.code === 'stored-chain-broken',
    'the client surfaces the broken chain, displays nothing');
}

console.log(`WO-201 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-201: FAILURES PRESENT');
