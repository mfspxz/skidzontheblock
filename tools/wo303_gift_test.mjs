// Headless acceptance test — WO-303 TRADE (GIFT FIRST)
// (Lane B, Wave 11, Unit 2; spec 7.4 / plan WO-303;
// trade windows deferred to the O3 review — gift only).
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1, with the real store clients (the
// wo201 pattern).
//
// Proves the plan acceptance — a gifted outfit's ledger
// chain verifies end-to-end by a third party:
//  - the gift is a two-chain ledger operation: gift-out
//    on the giver's chain (source 'gift'), a grant on
//    the receiver's chain (source 'gift') under the
//    derived ref gift:<giver>:<ref>;
//  - the folds move with the entries: the giver no
//    longer owns it, the receiver owns it under the
//    gift ref, and the receiver's ghost dresses in it;
//  - a third party re-proves the transfer from the two
//    public entitlement reads alone (verifyGift);
//  - refusals write NOTHING on either chain: not-owned,
//    self-gift, receiver-already-owned, unknown sku;
//  - the transfer is idempotent — re-sending it returns
//    already:true and appends nothing;
//  - tamper battery: a flipped seal breaks the chain
//    verdict; a gift grant with NO giver gift-out (the
//    operator grant path can mint the entry shape)
//    refuses 'gift-out-missing'; a gift-out recorded
//    after a revoke refuses 'gift-not-held';
//  - onward gifting works under the gift ref, and the
//    next ref nests the whole chain of custody;
//  - the earned world (governor totals) is
//    byte-identical before and after every gift.
// Run: node tools/wo303_gift_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createNoterSigner,
} from '../client/js/systems/sync.js';
import {
  createStoreClient, resolveCosmetics, giftRefFor, verifyGift,
} from '../client/js/systems/store.js';
import {
  entitlementSeal, ENTITLEMENT_GENESIS,
} from '../client/js/systems/store-catalog.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const clone = (v) => JSON.parse(JSON.stringify(v));

const env = { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60' };

function workerTransport() {
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
const transport = workerTransport();
async function raw(method, path, body) { return transport(path, { method, body }); }

async function register(identity) {
  const res = await raw('POST', '/v1/register', {
    accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey,
  });
  if (!(res.status === 200 && res.body.ok)) throw new Error(`register failed: ${JSON.stringify(res)}`);
}

function storeClient(identity) {
  return createStoreClient({
    identity, transport, storage: createMemoryStorage(),
  });
}

async function entriesOf(accountId) {
  const res = await raw('GET', `/v1/store/entitlements?account=${encodeURIComponent(accountId)}`);
  if (!(res.status === 200 && res.body.ok)) throw new Error(`entitlements read failed: ${JSON.stringify(res)}`);
  return res.body;
}

// ----------------------------------------------------------------
console.log('setup: A holds an outfit; the earned world is snapshotted');
const idA = (await generateIdentity()).identity;
const idB = (await generateIdentity()).identity;
const idC = (await generateIdentity()).identity;
for (const id of [idA, idB, idC]) await register(id);
const storeA = storeClient(idA);
const storeB = storeClient(idB);
const storeC = storeClient(idC);
let totalsBefore;
{
  // A has an earned world too — a governor receipt chain
  // the gift must never touch.
  const envelope = {
    accountId: idA.accountId,
    transition: { type: 'cash-handled', amount: 100, source: 'shift' },
    prevSeal: GENESIS,
    seal: envelopeSeal(idA.accountId, { type: 'cash-handled', amount: 100, source: 'shift' }, GENESIS),
  };
  const res = await raw('POST', '/v1/propose', envelope);
  ok(res.status === 200 && res.body.ok, "A's governor receipt lands");
  const totals = await raw('GET', `/v1/totals?account=${encodeURIComponent(idA.accountId)}`);
  // The earned world = the governor fold + the receipt
  // chains. (The totals response also carries stream
  // counters — storeCount legitimately moves when store
  // acts settle; those are not the earned world.)
  totalsBefore = JSON.stringify({
    totals: totals.body.totals, receipts: totals.body.receipts,
    archivedLives: totals.body.archivedLives, envelopeHead: totals.body.envelopeHead,
  });

  const granted = await storeA.grant({ skuId: 'outfit-rain-slicker', ref: 'promo-gift-1' });
  ok(granted.ok && granted.already === false, 'A is granted the outfit under promo-gift-1');
}

// ----------------------------------------------------------------
console.log('the gift: gift-out on one chain, gift grant on the other');
const GIFT_REF = giftRefFor(idA.accountId, 'promo-gift-1');
let giftResult;
{
  giftResult = await storeA.gift({
    skuId: 'outfit-rain-slicker', ref: 'promo-gift-1', to: idB.accountId,
  });
  ok(giftResult.ok && giftResult.already === false, 'the gift lands');
  ok(giftResult.entry.action === 'gift-out' && giftResult.entry.source === 'gift'
    && giftResult.entry.ref === 'promo-gift-1',
  "the giver's chain records the gift-out under the held ref");
  ok(giftResult.receiverEntry.action === 'grant' && giftResult.receiverEntry.source === 'gift'
    && giftResult.receiverEntry.ref === GIFT_REF && giftResult.giftRef === GIFT_REF,
  "the receiver's chain records the grant under gift:<giver>:<ref>");
  ok(!giftResult.giverOwned.some(o => o.skuId === 'outfit-rain-slicker'),
    'the giver no longer owns the outfit');
  const receiverRow = giftResult.owned.find(o => o.skuId === 'outfit-rain-slicker');
  ok(receiverRow && deepEq(receiverRow.refs, [GIFT_REF]),
    'the receiver owns it under the gift ref alone');

  const viewB = await storeB.entitlements();
  ok(viewB.ok && viewB.owned.some(o => o.skuId === 'outfit-rain-slicker'),
    "B's own client reads the outfit as owned");
  const dressed = resolveCosmetics(viewB.owned);
  ok(dressed.outfit && dressed.outfit.id === 'outfit-rain-slicker',
    "the gifted outfit dresses B's ghost (resolveCosmetics)");
}

// ----------------------------------------------------------------
console.log('the third-party proof: the transfer from the two public reads alone');
{
  const aView = await entriesOf(idA.accountId);
  const bView = await entriesOf(idB.accountId);
  const proof = verifyGift(aView.entries, bView.entries, {
    giver: idA.accountId, skuId: 'outfit-rain-slicker', ref: 'promo-gift-1',
  });
  ok(proof.ok && proof.ownedNow === true && proof.giftRef === GIFT_REF,
    'a third party verifies the gift end-to-end from the public chains');

  const again = await storeA.gift({
    skuId: 'outfit-rain-slicker', ref: 'promo-gift-1', to: idB.accountId,
  });
  ok(again.ok && again.already === true, 're-sending the same gift is idempotent');
  const aAfter = await entriesOf(idA.accountId);
  const bAfter = await entriesOf(idB.accountId);
  ok(aAfter.entries.length === aView.entries.length
    && bAfter.entries.length === bView.entries.length,
  'the idempotent re-send appended nothing on either chain');
}

// ----------------------------------------------------------------
console.log('refusals write nothing on either chain');
{
  const counts = async () => {
    const a = await entriesOf(idA.accountId);
    const b = await entriesOf(idB.accountId);
    return [a.entries.length, b.entries.length];
  };
  const before = await counts();

  const notOwned = await storeA.gift({
    skuId: 'outfit-rain-slicker', ref: 'promo-never-held', to: idB.accountId,
  });
  ok(!notOwned.ok && notOwned.code === 'gift-not-owned',
    'gifting a ref you do not hold refuses');

  const pg = await storeA.grant({ skuId: 'the-pigeon', ref: 'pg-1' });
  ok(pg.ok, 'setup: A holds the pigeon');
  const self = await storeA.gift({ skuId: 'the-pigeon', ref: 'pg-1', to: idA.accountId });
  ok(!self.ok && self.code === 'gift-to-self', 'gifting yourself refuses');

  const tb = await storeB.grant({ skuId: 'title-block-regular', ref: 't-b' });
  const ta = await storeA.grant({ skuId: 'title-block-regular', ref: 't-a' });
  ok(tb.ok && ta.ok, 'setup: both hold the Block Regular title under their own refs');
  const conflict = await storeA.gift({ skuId: 'title-block-regular', ref: 't-a', to: idB.accountId });
  ok(!conflict.ok && conflict.code === 'store-already-owned',
    'gifting a non-repeatable the receiver already owns conflicts, like a grant');

  const badSku = await storeA.gift({ skuId: 'not-a-sku', ref: 'x', to: idB.accountId });
  ok(!badSku.ok && badSku.code === 'unknown-sku', 'an unknown SKU refuses by name');

  const noTo = await storeA.gift({ skuId: 'the-pigeon', ref: 'pg-1', to: '' });
  ok(!noTo.ok && noTo.code === 'invalid-gift', 'a gift with no receiver refuses');

  const after = await counts();
  // The two setup grants (pg-1, t-b, t-a) legitimately
  // appended; the five refusals appended nothing.
  ok(after[0] === before[0] + 2 && after[1] === before[1] + 1,
    'only the setup grants landed — every refusal wrote nothing');
}

// ----------------------------------------------------------------
console.log('the tamper battery on the gift proof');
{
  const aView = await entriesOf(idA.accountId);
  const bView = await entriesOf(idB.accountId);
  const claim = { giver: idA.accountId, skuId: 'outfit-rain-slicker', ref: 'promo-gift-1' };

  const flipped = clone(bView.entries);
  const grantEntry = flipped.find(e => e.action === 'grant' && e.ref === GIFT_REF);
  grantEntry.seal = grantEntry.seal.replace(/.$/, grantEntry.seal.endsWith('0') ? '1' : '0');
  ok(verifyGift(aView.entries, flipped, claim).code === 'receiver-chain-broken',
    'a flipped seal on the receiver chain breaks the proof');

  // A gift-shaped grant with NO gift-out behind it: the
  // operator grant path can mint the entry shape, but
  // the proof demands the giver's side of the transfer.
  await storeB.grant({
    skuId: 'the-pigeon', ref: giftRefFor(idA.accountId, 'promo-fake'), source: 'gift',
  });
  const bView2 = await entriesOf(idB.accountId);
  const forged = verifyGift(aView.entries, bView2.entries, {
    giver: idA.accountId, skuId: 'the-pigeon', ref: 'promo-fake',
  });
  ok(!forged.ok && forged.code === 'gift-out-missing',
    "a receiver grant alone is not a gift: the giver's gift-out is demanded");

  // A foreign chain, validly sealed, where the gift-out
  // was recorded AFTER the ref was revoked: the giver
  // did not hold it at gift time.
  const sealChain = (rawEntries) => {
    let prev = ENTITLEMENT_GENESIS;
    return rawEntries.map((e, i) => {
      const entry = { seq: i + 1, accountId: idA.accountId, prev, seal: '', ...e };
      entry.seal = entitlementSeal(entry);
      prev = entry.seal;
      return entry;
    });
  };
  const foreign = sealChain([
    { skuId: 'the-pigeon', action: 'grant', source: 'grant', ref: 'pg-x' },
    { skuId: 'the-pigeon', action: 'revoke', source: 'refund', ref: 'pg-x' },
    { skuId: 'the-pigeon', action: 'gift-out', source: 'gift', ref: 'pg-x' },
  ]);
  const notHeld = verifyGift(foreign, bView2.entries, {
    giver: idA.accountId, skuId: 'the-pigeon', ref: 'pg-x',
  });
  ok(!notHeld.ok && notHeld.code === 'gift-not-held',
    'a gift-out recorded after a revoke refuses: the giver did not hold it then');
}

// ----------------------------------------------------------------
console.log('onward: B gifts it to C under the gift ref; custody nests');
{
  const onward = await storeB.gift({
    skuId: 'outfit-rain-slicker', ref: GIFT_REF, to: idC.accountId,
  });
  const nestedRef = giftRefFor(idB.accountId, GIFT_REF);
  ok(onward.ok && onward.giftRef === nestedRef,
    "the onward gift lands; C's ref nests the whole path (gift:<B>:gift:<A>:promo-gift-1)");
  const bView = await entriesOf(idB.accountId);
  const cView = await entriesOf(idC.accountId);
  const proof = verifyGift(bView.entries, cView.entries, {
    giver: idB.accountId, skuId: 'outfit-rain-slicker', ref: GIFT_REF,
  });
  ok(proof.ok && proof.ownedNow === true, 'the onward transfer verifies end-to-end too');
  const aView = await entriesOf(idA.accountId);
  const firstProof = verifyGift(aView.entries, bView.entries, {
    giver: idA.accountId, skuId: 'outfit-rain-slicker', ref: 'promo-gift-1',
  });
  ok(firstProof.ok && firstProof.ownedNow === false,
    'the original gift still verifies as history — ownedNow honestly reports B passed it on');
}

// ----------------------------------------------------------------
console.log('the forgery battery on the gift route; the earned world untouched');
{
  const stranger = (await generateIdentity()).identity; // never registered
  const refused = await storeClient(stranger).gift({
    skuId: 'the-pigeon', ref: 'pg-1', to: idB.accountId,
  });
  ok(!refused.ok && refused.code === 'identity-unregistered',
    'an unregistered giver is refused at the identity gate');

  const signer = createNoterSigner(idA);
  const gap = await signer.sign({
    kind: 'store-gift', streamKey: `${idA.accountId}:store`,
    position: 99, content: { skuId: 'the-pigeon', ref: 'pg-1', to: idB.accountId }, now: Date.now(),
  });
  const gapRes = await raw('POST', '/v1/store/gift', gap);
  ok(gapRes.status === 409 && gapRes.body.code === 'version-vector-gap',
    'a version-vector gap refuses');

  const totals = await raw('GET', `/v1/totals?account=${encodeURIComponent(idA.accountId)}`);
  const earnedAfter = JSON.stringify({
    totals: totals.body.totals, receipts: totals.body.receipts,
    archivedLives: totals.body.archivedLives, envelopeHead: totals.body.envelopeHead,
  });
  ok(earnedAfter === totalsBefore,
    "A's earned world (governor fold + receipt chains) is byte-identical after every gift: a different ledger");
}

console.log(`WO-303 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-303: FAILURES PRESENT');
