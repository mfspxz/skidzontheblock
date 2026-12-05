// Headless acceptance test — WO-202 COSMETICS + SLOTS
// (Lane B, Wave 9, Unit 2; spec 7.1–7.3, dev plan WO-202).
//
// The plan's WO-202 scope: the 7.1 launch SKUs (built as
// the shared catalog in WO-201), rendering on ghosts /
// stains / sleepers, slot effects, and the 7.2 NEVER
// LIST audit as a release-blocking checklist. The client
// store surface (systems/store.js) is the vehicle.
//
// Harness: node driving the Worker's real fetch handler
// against FakeD1; two store clients (two identities);
// a recording canvas stub for the render proof.
//
// Proves:
//  - the store's locker base dial agrees with stain.js
//    (the two can never silently drift);
//  - slot SKUs price into capacities: locker / inventory
//    / character bonuses fold from entitlements, capped;
//  - cosmetics resolve deterministically from the owned
//    view (first owned per category, catalog order);
//  - a phantom skin dresses a ghost: the golden
//    bloodstain renders golden on ANY cause; without a
//    skin the base stain.js skin is untouched;
//  - THE ACCEPTANCE: a bought outfit renders on the
//    buyer's ghost in a SECOND client's world — client B
//    reads A's entitlements (public read), resolves A's
//    skin, and the recorded canvas calls show the golden
//    body, the outfit's trim band, the title, and the
//    pigeon;
//  - revocation undresses the ghost in the second world
//    too (the fold is the single source of dress);
//  - the catalog's offline labels: bundled -> server ->
//    cache, never unlabelled; entitlements degrade to a
//    labelled local-only view.
// Run: node tools/wo202_cosmetics_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { createMemoryStorage, createReplayStore } from '../client/js/replay.js';
import { generateIdentity } from '../client/js/systems/sync.js';
import {
  createStoreClient, resolveCosmetics, skinForGhost, drawCosmeticGhost,
  slotBonuses, lockerCapacity, inventoryCapacity,
} from '../client/js/systems/store.js';
import { STORE_DIALS } from '../client/js/systems/store-catalog.js';
import { createStainStore, ghostSkin, STAIN_DIALS } from '../client/js/stain.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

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
async function register(identity) {
  const res = await workerTransport()('/v1/register', {
    method: 'POST',
    body: { accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey },
  });
  if (!(res.status === 200 && res.body.ok)) throw new Error('register failed');
}

// A recording canvas stub: every fillRect remembers the
// fillStyle in force, every fillText its string.
function recordingCtx() {
  const calls = { rects: [], texts: [] };
  return {
    calls,
    fillStyle: '#000', globalAlpha: 1,
    save() {}, restore() {}, translate() {}, scale() {},
    fillRect(x, y, w, h) { calls.rects.push({ fillStyle: this.fillStyle, x, y, w, h }); },
    fillText(text, x, y) { calls.texts.push({ fillStyle: this.fillStyle, text, x, y }); },
  };
}

// ----------------------------------------------------------------
console.log('dial agreement + slot capacities');
ok(STORE_DIALS.lockerBaseSlots === STAIN_DIALS.lockerSlots,
  'STORE_DIALS.lockerBaseSlots == STAIN_DIALS.lockerSlots (no silent drift)');
{
  const owned = [
    { skuId: 'locker-slots', kind: 'locker-slots', name: 'Locker +4', count: 2, refs: ['a', 'b'] },
    { skuId: 'inventory-slots', kind: 'inventory-slots', name: 'Inventory +2', count: 1, refs: ['c'] },
    { skuId: 'character-slot', kind: 'character-slots', name: 'Character Slot', count: 1, refs: ['d'] },
  ];
  const bonuses = slotBonuses(owned);
  ok(bonuses.lockerSlots === 8 && bonuses.inventorySlots === 2 && bonuses.characterSlots === 1,
    'bonuses fold from counts (2x +4, 1x +2, 1x +1)');
  ok(lockerCapacity(owned) === 12 && inventoryCapacity(owned) === 10,
    'capacities = base + bonus (locker 4+8, inventory 8+2)');
  ok(lockerCapacity([]) === STAIN_DIALS.lockerSlots, 'an undressed account keeps the base locker');
}

// ----------------------------------------------------------------
console.log('cosmetics resolution + dressed skins (pure)');
{
  const owned = [
    { skuId: 'outfit-night-runner', kind: 'outfit', name: 'Night Runner', count: 1, refs: ['r'] },
    { skuId: 'outfit-rain-slicker', kind: 'outfit', name: 'Rain Slicker', count: 1, refs: ['r'] },
    { skuId: 'skin-golden-stain', kind: 'phantom-skin', name: 'Golden Bloodstain', count: 1, refs: ['r'] },
  ];
  const cosmetics = resolveCosmetics(owned);
  ok(cosmetics.outfit.id === 'outfit-rain-slicker',
    'the first owned outfit in catalog order dresses the ghost');
  ok(cosmetics.phantomSkin.id === 'skin-golden-stain' && cosmetics.title === null,
    'skin resolves; an unowned category resolves null, never invented');

  const stain = { cause: 'dug', tier: 'T1' };
  const base = ghostSkin(stain.cause, stain.tier);
  ok(base.style === 'clutch', 'the base skin for a dug death is the clutch skin');
  const dressed = skinForGhost(stain, owned);
  ok(dressed.style === 'golden' && dressed.alpha === STAIN_DIALS.ghostAlphaGolden,
    'the golden bloodstain skin overrides any cause: golden, at the golden alpha');
  const undressed = skinForGhost(stain, []);
  ok(undressed.style === 'clutch' && undressed.alpha === base.alpha,
    'without entitlements the base skin is byte-identical');
  const t4 = skinForGhost({ cause: 'bus', tier: 'T4' }, []);
  ok(t4.style === 'golden', 'a T4 death is golden by tier even with no skin owned');
}

// ----------------------------------------------------------------
console.log("ACCEPTANCE: a bought outfit renders on the buyer's ghost in a second client's world");
const idA = (await generateIdentity()).identity;
const idB = (await generateIdentity()).identity;
await register(idA);
await register(idB);
const storeA = createStoreClient({
  identity: idA, transport: workerTransport(), storage: createMemoryStorage(),
});
const storeB = createStoreClient({
  identity: idB, transport: workerTransport(), storage: createMemoryStorage(),
});
{
  for (const [skuId, ref] of [
    ['outfit-night-runner', 'itch-a-outfit'],
    ['skin-golden-stain', 'itch-a-skin'],
    ['title-night-mayor', 'itch-a-title'],
    ['the-pigeon', 'itch-a-pigeon'],
  ]) {
    const g = await storeA.grant({ skuId, ref, source: 'itch' });
    ok(g.ok, `A is granted ${skuId}`);
  }
  // A's death, in A's world: a stain in the haunting record shape.
  const stainStore = createStainStore(createMemoryStorage());
  const replayStore = createReplayStore(createMemoryStorage());
  void replayStore;
  const stain = stainStore.write({
    zone: 'main-hastings', x: 120, y: 240, at: 1000, cause: 'dug', tier: 'T2',
    charName: 'A', replayRef: 'replay-a-1',
  });

  // B's world: B reads A's entitlements (the public read)
  // and renders A's ghost from A's stain.
  const viewB = await storeB.entitlements(idA.accountId);
  ok(viewB.ok && viewB.source === 'server', "B reads A's entitlements from the server");
  const skinB = skinForGhost(stain, viewB.owned);
  ok(skinB.style === 'golden', "in B's world, A's ghost wears the golden skin");
  const ctx = recordingCtx();
  drawCosmeticGhost(ctx, { x: stain.x, y: stain.y }, stain, viewB.owned);
  ok(ctx.calls.rects.some(r => r.fillStyle === '#ffd94a'),
    "the recorded canvas shows the golden body in B's world");
  ok(ctx.calls.rects.some(r => r.fillStyle === '#9fb6ff'),
    "the recorded canvas shows the Night Runner trim band (the bought outfit)");
  ok(ctx.calls.rects.some(r => r.fillStyle === '#8d9299'),
    'the recorded canvas shows the pigeon on the shoulder');
  ok(ctx.calls.texts.some(t => t.text === 'Night Mayor'),
    'the recorded canvas draws the title over the head');

  // A stranger with no entitlements renders plain in B's world too.
  const plain = recordingCtx();
  drawCosmeticGhost(plain, { x: 0, y: 0 }, stain, []);
  ok(!plain.calls.rects.some(r => r.fillStyle === '#9fb6ff')
    && !plain.calls.texts.length,
  'an unentitled ghost draws no outfit, no title');

  // Refund the outfit: B's next read undresses the ghost.
  const revoked = await storeA.revoke({ skuId: 'outfit-night-runner', ref: 'itch-a-outfit' });
  ok(revoked.ok, 'A refunds the outfit');
  const viewB2 = await storeB.entitlements(idA.accountId);
  const after = recordingCtx();
  drawCosmeticGhost(after, { x: stain.x, y: stain.y }, stain, viewB2.owned);
  ok(!after.calls.rects.some(r => r.fillStyle === '#9fb6ff')
    && after.calls.rects.some(r => r.fillStyle === '#ffd94a'),
  "after the refund, B's world shows the ghost without the outfit — skin (not refunded) still golden");
}

// ----------------------------------------------------------------
console.log('offline labels: the catalog and the fold never pretend');
{
  const link = switchableTransport();
  const storeC = createStoreClient({
    identity: (await generateIdentity()).identity, transport: link.transport, storage: createMemoryStorage(),
  });
  link.link.up = false;
  const bundled = await storeC.catalog();
  ok(bundled.source === 'bundled' && bundled.skus.length > 0,
    'offline with no cache: the bundled catalog answers, labelled bundled');
  link.link.up = true;
  const served = await storeC.catalog();
  ok(served.ok && served.source === 'server', 'online: the server catalog, labelled server');
  link.link.up = false;
  const cached = await storeC.catalog();
  ok(cached.source === 'cache' && cached.skus.length === served.skus.length,
    'offline again: the last server copy, labelled cache');
  const offlineFold = await storeC.entitlements();
  ok(!offlineFold.ok && offlineFold.source === 'local-only',
    'offline entitlements degrade to a labelled local-only view');
}

console.log(`WO-202 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-202: FAILURES PRESENT');
