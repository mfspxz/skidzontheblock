// Live smoke — WO-201/WO-202 against production
// (skidz-governor.cutecity.workers.dev). A fresh smoke
// identity (left in production as an artifact, per the
// established pattern) proves, over the real network:
//  - the catalog serves live, provider 'none';
//  - a grant lands and the entitlements read folds it;
//  - a purchase attempt is refused live with
//    'payment-not-configured' and grants nothing;
//  - a second identity reads the first's entitlements
//    and resolves the golden skin (the second-world
//    dress, live);
//  - a refund revokes live; the fold empties.
// Run: node tools/wo201_wo202_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient, fetchTransport,
} from '../client/js/systems/sync.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { createStoreClient, skinForGhost } from '../client/js/systems/store.js';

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

const health = await raw('/health');
ok(health.body && health.body.ok === true, 'production health ok');

const catalog = await raw('/v1/store/catalog');
ok(catalog.status === 200 && catalog.body.skus.length === 15
  && catalog.body.paymentProvider === 'none',
'catalog serves live: 15 SKUs, provider none');

const idA = (await generateIdentity()).identity;
const acctA = idA.accountId;
console.log('smoke account A:', acctA);
const syncA = createSyncClient({
  identity: idA, governor: createGovernor(), transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
ok((await syncA.register()).ok, 'A registered on production');
const storeA = createStoreClient({
  identity: idA, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
{
  const g = await storeA.grant({ skuId: 'skin-golden-stain', ref: 'smoke-wo201-skin', source: 'grant' });
  ok(g.ok && g.already === false, 'grant lands live');
  const g2 = await storeA.grant({ skuId: 'locker-slots', ref: 'smoke-wo201-locker', source: 'grant' });
  ok(g2.ok, 'slot grant lands live');
  const view = await storeA.entitlements();
  ok(view.ok && view.owned.length === 2 && view.bonuses.lockerSlots === 4,
    'live fold: skin owned, locker bonus +4');
  const attempt = await storeA.purchase('the-pigeon', { providerRef: 'smoke-order-1' });
  ok(!attempt.ok && attempt.code === 'payment-not-configured' && attempt.provider === 'none',
    'purchase refused live: payment-not-configured');
  const view2 = await storeA.entitlements();
  ok(view2.entries.length === view.entries.length
    && !view2.owned.some(o => o.skuId === 'the-pigeon'),
  'the live refusal granted nothing and wrote nothing');
}
const idB = (await generateIdentity()).identity;
console.log('smoke account B:', idB.accountId);
const syncB = createSyncClient({
  identity: idB, governor: createGovernor(), transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
ok((await syncB.register()).ok, 'B registered on production');
const storeB = createStoreClient({
  identity: idB, transport: fetchTransport(BASE), storage: createMemoryStorage(),
});
{
  const viewB = await storeB.entitlements(acctA);
  ok(viewB.ok && viewB.owned.some(o => o.skuId === 'skin-golden-stain'),
    "B reads A's entitlements live (public read)");
  const skin = skinForGhost({ cause: 'dug', tier: 'T1' }, viewB.owned);
  ok(skin.style === 'golden', "A's ghost resolves golden in B's world, live");
  const revoked = await storeA.revoke({ skuId: 'skin-golden-stain', ref: 'smoke-wo201-skin' });
  ok(revoked.ok, 'refund revokes live');
  const viewB2 = await storeB.entitlements(acctA);
  ok(!viewB2.owned.some(o => o.skuId === 'skin-golden-stain')
    && viewB2.owned.some(o => o.skuId === 'locker-slots'),
  "B's next read: skin revoked, locker (not refunded) still owned");
  const viewFinal = await raw(`/v1/store/entitlements?account=${acctA}`);
  ok(viewFinal.body.storeCount >= 4,
    'the entitlements read carries the store stream count live (grant, grant, purchase attempt, revoke)');
}

console.log(`WO-201/202 LIVE SMOKE DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-201/202 LIVE SMOKE: FAILURES PRESENT');
