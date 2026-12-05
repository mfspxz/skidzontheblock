// Headless acceptance test — WO-203 EPISODE FRAMEWORK
// (Lane B, Wave 10, Unit 1; spec 7.1, dev plan WO-203).
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1, with the real store client and the real
// episode gate talking through a switchable transport
// (the WO-101/102/201 pattern).
//
// Proves the plan acceptance — "a test district loads for
// entitled accounts and is politely, diegetically closed
// for others":
//  - the Gastown package verifies (hash recomputes, SKU
//    is a real episode SKU); a tampered package refuses;
//  - the pure access check: no entitlement -> the closed
//    record (the bridge keeper's lines) with the STORE
//    named as the reason (SKU, price, where it is sold);
//    entitled -> open;
//  - the base box is free forever: a district with no
//    package is open by construction, no fold read;
//  - through the real gate + real store client: closed
//    before the grant, loads after it (4 real derived
//    zones resolved, the Steam Clock among its member
//    landmarks, the intro carried), closed again after
//    the refund revokes;
//  - offline: the cached VERIFIED fold decides, labelled
//    local-only; with no cached fold the gate refuses
//    honestly rather than guessing;
//  - a broken stored chain WITHHOLDS the district (the
//    store client's code is the gate's answer; no
//    content loads);
//  - a package naming content the world record does not
//    carry fails 'episode-content-missing' and loads
//    nothing.
// Run: node tools/wo203_episodes_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createMemoryStorage } from '../client/js/replay.js';
import { generateIdentity } from '../client/js/systems/sync.js';
import { createStoreClient } from '../client/js/systems/store.js';
import {
  EPISODE_PACKAGES, EPISODE_DIALS, packageBySku, packageHash,
  verifyPackage, episodeAccess, baseAccess, loadEpisode,
  createEpisodeGate,
} from '../client/js/systems/episodes.js';
import { ALL_ZONES } from '../client/js/v1-corners.js';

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
console.log('the package verifies; tampering refuses');
{
  ok(EPISODE_PACKAGES.length === 1, 'one launch package (the test district)');
  const pkg = packageBySku('episode-gastown');
  ok(pkg && pkg.district === 'gastown', 'the package is Gastown, keyed by its SKU');
  const v = verifyPackage(pkg);
  ok(v.ok && v.hash === pkg.contentHash && v.hash === packageHash(pkg),
    'the content hash recomputes');
  const tampered = { ...pkg, title: 'Gastown (Free, Honest)' };
  ok(!verifyPackage(tampered).ok && verifyPackage(tampered).code === 'package-hash-mismatch',
    'a retitled package fails its hash');
  ok(verifyPackage({ ...pkg, skuId: 'the-pigeon' }).code === 'package-sku-not-an-episode',
    'a package pointing at a non-episode SKU is not a package');
  ok(episodeAccess([], 'episode-nope').code === 'unknown-episode',
    'an unknown episode refuses as unknown');
}

// ----------------------------------------------------------------
console.log('the pure access check: closed politely, store named');
{
  const closed = episodeAccess([], 'episode-gastown');
  ok(!closed.ok && closed.code === 'episode-not-entitled', 'no entitlement -> closed');
  ok(closed.closed.keeper === 'The Bridge Keeper'
    && closed.closed.lines.length >= 3
    && closed.closed.lines.join(' ').includes('fare'),
    'the refusal is diegetic: the keeper speaks, the fare is named');
  ok(closed.store.skuId === 'episode-gastown' && closed.store.name === 'Episode: Gastown'
    && closed.store.priceCents === 1499 && closed.store.soldVia === EPISODE_DIALS.soldVia,
    'the store is named as the reason (SKU, price, where it is sold)');
  const open = episodeAccess(
    [{ skuId: 'episode-gastown', kind: 'episode', count: 1, refs: ['promo-g1'] }],
    'episode-gastown');
  ok(open.ok && open.entitled && open.district === 'gastown', 'entitled -> open');
}

// ----------------------------------------------------------------
console.log('the base box is free forever');
{
  const free = baseAccess('core');
  ok(free.ok && free.entitled === 'free' && free.code === 'base-box-free',
    'the Core has no package and no gate');
  ok(!baseAccess('gastown').ok && baseAccess('gastown').code === 'episode-district',
    'Gastown is episode ground, not base box');
}

// ----------------------------------------------------------------
console.log('content resolution: real zones, real landmarks, all or nothing');
{
  const pkg = packageBySku('episode-gastown');
  const loaded = loadEpisode(pkg, ALL_ZONES);
  ok(loaded.ok && loaded.zones.length === 4, 'the test district loads: 4 zones resolve');
  ok(loaded.zones.every(z => typeof z.memberCount === 'number' && z.memberCount > 0),
    'every loaded zone carries its real member count');
  ok(loaded.landmarks.includes('Gastown Steam Clock'),
    'the Steam Clock stands in the loaded district (a member of its zones)');
  ok(Array.isArray(loaded.intro) && loaded.intro.length >= 3,
    "the new block's introduction is carried by the package");
  const broken = { ...pkg, content: { ...pkg.content, zones: [...pkg.content.zones, 'nowhere-face'] } };
  const rehashed = { ...broken, contentHash: packageHash(broken) };
  const refused = loadEpisode(rehashed, ALL_ZONES);
  ok(!refused.ok && refused.code === 'episode-content-missing'
    && deepEq(refused.missing, ['nowhere-face']) && !refused.zones,
    'a package naming absent ground loads nothing and names the gap');
}

// ----------------------------------------------------------------
console.log('the gate, end to end: closed -> grant -> loads -> revoke -> closed');
{
  const idA = (await generateIdentity()).identity;
  await register(idA);
  const { transport, link } = switchableTransport();
  const storeA = createStoreClient({ identity: idA, transport, storage: createMemoryStorage() });
  const gate = createEpisodeGate({ storeClient: storeA });

  const before = await gate.enter({ accountId: idA.accountId, skuId: 'episode-gastown' });
  ok(!before.ok && before.code === 'episode-not-entitled' && before.source === 'server'
    && before.closed.keeper === 'The Bridge Keeper' && !before.episode,
  'before the grant the district is politely, diegetically closed');

  const granted = await storeA.grant({ skuId: 'episode-gastown', ref: 'promo-gastown-1' });
  ok(granted.ok, 'the grant lands on the store stream');
  const inside = await gate.enter({ accountId: idA.accountId, skuId: 'episode-gastown' });
  ok(inside.ok && inside.entitled && inside.source === 'server' && !inside.offline
    && inside.episode.district === 'gastown' && inside.episode.zones.length === 4
    && inside.episode.landmarks.includes('Gastown Steam Clock'),
  'after the grant the test district loads for the entitled account');

  // Offline: the cached verified fold decides, labelled.
  link.up = false;
  const offlineIn = await gate.enter({ accountId: idA.accountId, skuId: 'episode-gastown' });
  ok(offlineIn.ok && offlineIn.source === 'local-only' && offlineIn.offline === true
    && offlineIn.episode.district === 'gastown',
  'offline, the cached verified fold still opens the district — labelled local-only');
  link.up = true;

  const revoked = await storeA.revoke({ skuId: 'episode-gastown', ref: 'promo-gastown-1' });
  ok(revoked.ok, 'the refund revokes');
  const after = await gate.enter({ accountId: idA.accountId, skuId: 'episode-gastown' });
  ok(!after.ok && after.code === 'episode-not-entitled' && !after.episode,
    'after the revoke the district is closed again');

  // A stranger with no fold at all, offline: honest refusal.
  const idB = (await generateIdentity()).identity;
  await register(idB);
  const storeB = createStoreClient({ identity: idB, transport, storage: createMemoryStorage() });
  const gateB = createEpisodeGate({ storeClient: storeB });
  link.up = false;
  const noFold = await gateB.enter({ accountId: idB.accountId, skuId: 'episode-gastown' });
  ok(!noFold.ok && noFold.code === 'episode-not-entitled' && noFold.source === 'local-only',
    'offline with no cached fold, the gate refuses honestly instead of guessing');
  link.up = true;
}

// ----------------------------------------------------------------
console.log('a broken chain withholds the district entirely');
{
  const idC = (await generateIdentity()).identity;
  await register(idC);
  const storeC = createStoreClient({
    identity: idC, transport: workerTransport(), storage: createMemoryStorage(),
  });
  await storeC.grant({ skuId: 'episode-gastown', ref: 'promo-gastown-c' });
  const gate = createEpisodeGate({ storeClient: storeC });
  const row = env.DB.entitlements.find(e => e.account_id === idC.accountId);
  row.seal = 'deadbeefdeadbeef';
  const held = await gate.enter({ accountId: idC.accountId, skuId: 'episode-gastown' });
  ok(!held.ok && held.withheld === true && held.code === 'stored-chain-broken' && !held.episode,
    'the gate withholds on the broken chain — no content, no guess');
}

console.log(`WO-203 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-203: FAILURES PRESENT');
