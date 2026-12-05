// Live smoke — WO-303 TRADE (GIFT) against production
// (skidz-governor.cutecity.workers.dev). Two fresh
// smoke identities (left in production as artifacts,
// per the established pattern) prove, over the real
// network:
//  - a grant lands on A; A gifts the outfit to B;
//  - the two public entitlement reads, folded by a
//    third-party verifier (verifyGift), prove the
//    transfer end-to-end against production data;
//  - B's own client reads the outfit as owned under
//    the gift ref.
// Run: node tools/wo303_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import { generateIdentity, fetchTransport } from '../client/js/systems/sync.js';
import {
  createStoreClient, giftRefFor, verifyGift,
} from '../client/js/systems/store.js';

const BASE = 'https://skidz-governor.cutecity.workers.dev';
let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
async function raw(path) {
  const res = await fetch(`${BASE}${path}`);
  return { status: res.status, body: await res.json() };
}
async function register(identity) {
  const res = await fetch(`${BASE}/v1/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey,
    }),
  }).then(r => r.json());
  return res.ok === true;
}

const health = await raw('/health');
ok(health.body && health.body.ok === true, 'production health ok');

const idA = (await generateIdentity()).identity;
const idB = (await generateIdentity()).identity;
console.log('smoke giver:', idA.accountId);
console.log('smoke receiver:', idB.accountId);
ok(await register(idA) && await register(idB), 'both identities registered on production');

const storeA = createStoreClient({
  identity: idA, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
const storeB = createStoreClient({
  identity: idB, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});

const granted = await storeA.grant({ skuId: 'outfit-rain-slicker', ref: 'smoke-gift-1' });
ok(granted.ok, 'the grant lands on production');

const gifted = await storeA.gift({
  skuId: 'outfit-rain-slicker', ref: 'smoke-gift-1', to: idB.accountId,
});
ok(gifted.ok && gifted.giftRef === giftRefFor(idA.accountId, 'smoke-gift-1'),
  'the gift lands on production under the derived gift ref');
ok(!gifted.giverOwned.some(o => o.skuId === 'outfit-rain-slicker'),
  'the giver no longer owns the outfit (live fold)');

const aRead = await raw(`/v1/store/entitlements?account=${encodeURIComponent(idA.accountId)}`);
const bRead = await raw(`/v1/store/entitlements?account=${encodeURIComponent(idB.accountId)}`);
const proof = verifyGift(aRead.body.entries, bRead.body.entries, {
  giver: idA.accountId, skuId: 'outfit-rain-slicker', ref: 'smoke-gift-1',
});
ok(proof.ok && proof.ownedNow === true,
  'a third party verifies the production gift from the two public reads alone');

const viewB = await storeB.entitlements();
ok(viewB.ok && viewB.owned.some(o => o.skuId === 'outfit-rain-slicker'
  && o.refs.includes(giftRefFor(idA.accountId, 'smoke-gift-1'))),
"B's own client reads the outfit owned under the gift ref");

console.log(`WO-303 LIVE SMOKE DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-303 LIVE SMOKE: FAILURES PRESENT');
