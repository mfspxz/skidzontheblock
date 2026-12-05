// Headless acceptance test — WO-401 OPERATOR KIT
// (Lane B, Wave 12, Unit 1; spec 8.1, dev plan WO-401).
//
// The plan acceptance: "a clean operator (test account,
// docs only) stands up a block in under a day." This
// harness plays that operator, following
// operator-kit/OPERATOR-MANUAL.md step by step:
//
//  1. KEYGEN — an operator keypair (the keygen tool's own
//     code path: WebCrypto Ed25519 + keyIdFor); the key
//     id names the key material.
//  2. TWIN IMPORT — the importer on the flagship's frozen
//     extract reproduces the flagship's world exactly
//     (structural parity with data/world.json), and on a
//     Gastown sub-box produces a new block package.
//  3. STAND UP — the reference Worker, configured ONLY
//     from the manual's vars (fresh FakeD1, the operator
//     env), introduces itself at GET /v1/block with the
//     operator's own identity and dial choices (no
//     flagship presets anywhere: the box zones are the
//     operator's, the peer list starts empty).
//  4. PLAY — a test account registers and proposes on
//     the new block; the imported block's zone answers
//     through the zone route with a DO binding present,
//     and refuses honestly without one.
// Run: node tools/wo401_operator_kit_test.mjs
import { readFileSync } from 'node:fs';
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { keyIdFor } from '../backend/src/noter.js';
import { importTwin } from './twin_import.mjs';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const clone = (v) => JSON.parse(JSON.stringify(v));

// --- step 1: keygen (the manual's first step) ---------------
const pair = await globalThis.crypto.subtle.generateKey(
  { name: 'Ed25519' }, true, ['sign', 'verify'],
);
const publicJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.publicKey);
const privateJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.privateKey);
const operatorKeyId = keyIdFor(publicJwk.x);
ok(typeof operatorKeyId === 'string' && operatorKeyId.length === 16,
  'keygen: the key id is the fingerprint of the key material');
ok(keyIdFor(publicJwk.x) === operatorKeyId, 'keygen: the key id is stable');

// --- step 2: the twin importer -------------------------------
const extract = JSON.parse(readFileSync('data/osm-dtes-core-raw.json', 'utf8'));
const DTES = { south: 49.276, west: -123.112, north: 49.2845, east: -123.075 };
const flagshipTwin = importTwin({
  extract, bbox: DTES, blockId: 'flagship', blockName: 'SkidZ Flagship',
});
const shippedWorld = JSON.parse(readFileSync('data/world.json', 'utf8'));
ok(flagshipTwin.manifest.counts.buildings === 2157
  && flagshipTwin.manifest.counts.roads === 2490
  && flagshipTwin.manifest.counts.pois === 1489
  && flagshipTwin.manifest.counts.surfaces === 4647,
'parity: the importer reproduces the flagship counts (2157/2490/1489/4647)');
ok(flagshipTwin.manifest.counts.collisionBlocked === 869199
  && flagshipTwin.manifest.counts.collisionBlocked === shippedWorld.meta.collision.blocked,
'parity: the collision raster matches cell for cell (869199 blocked)');
ok(JSON.stringify(flagshipTwin.world.buildings) === JSON.stringify(shippedWorld.buildings),
  'parity: every building record is identical to the shipped world');
ok(JSON.stringify(flagshipTwin.world.roads) === JSON.stringify(shippedWorld.roads),
  'parity: every road record is identical');
ok(JSON.stringify(flagshipTwin.world.pois) === JSON.stringify(shippedWorld.pois),
  'parity: every poi record is identical');
ok(JSON.stringify(flagshipTwin.world.surfaces) === JSON.stringify(shippedWorld.surfaces),
  'parity: every surface record is identical');
ok(flagshipTwin.world.meta.width_px === shippedWorld.meta.width_px
  && flagshipTwin.world.meta.height_px === shippedWorld.meta.height_px
  && flagshipTwin.world.meta.width_m === shippedWorld.meta.width_m
  && flagshipTwin.world.meta.height_m === shippedWorld.meta.height_m,
'parity: the world frame matches (px + rounded metres)');
const shippedCollision = readFileSync('data/collision.bin');
ok(Buffer.compare(Buffer.from(flagshipTwin.collision), shippedCollision) === 0,
  'parity: collision.bin is byte-identical');

const GASTOWN = { south: 49.2835, west: -123.1100, north: 49.2858, east: -123.1075 };
const gastown = importTwin({
  extract, bbox: GASTOWN, blockId: 'gastown', blockName: 'Gastown (operator test block)',
});
ok(gastown.manifest.counts.buildings > 0 && gastown.manifest.counts.roads > 0
  && gastown.manifest.counts.pois > 0
  && gastown.manifest.counts.buildings < flagshipTwin.manifest.counts.buildings,
`import: a foreign box becomes a block, clipped to its own streets `
  + `(${gastown.manifest.counts.buildings} buildings, `
  + `${gastown.manifest.counts.roads} roads, ${gastown.manifest.counts.pois} pois)`);
ok(gastown.world.meta.origin.lat === GASTOWN.south && gastown.world.meta.origin.lon === GASTOWN.west,
  'import: the block frame is the operator\'s box, not the flagship\'s');
ok(gastown.manifest.zones.length === 0 && gastown.manifest.blockId === 'gastown',
  'import: zones start empty — naming corners is the operator\'s act');

// --- step 3: stand the block up (manual vars only) -----------
const operatorEnv = {
  DB: new FakeD1(),
  BLOCK_ID: 'gastown',
  BLOCK_NAME: 'Gastown (operator test block)',
  OPERATOR_KEY_ID: operatorKeyId,
  OPERATOR_PUBLIC_KEY: publicJwk.x,
  OPERATOR_PRIVATE_KEY_JWK: JSON.stringify(privateJwk),
  FEDERATION_PEERS: '[]',
  PRESS_FLAGSHIP_ZONES: 'steam-clock',
};
async function call(env, method, path, body) {
  const req = new Request(`https://block.test${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const res = await worker.fetch(req, env);
  return { status: res.status, body: await res.json() };
}

const view = await call(operatorEnv, 'GET', '/v1/block');
ok(view.status === 200 && view.body.blockId === 'gastown'
  && view.body.blockName === 'Gastown (operator test block)',
'standup: GET /v1/block names the operator\'s block');
ok(view.body.operator && view.body.operator.keyId === operatorKeyId
  && view.body.operator.publicKey === publicJwk.x,
'standup: the block publishes its operator key');
ok(Array.isArray(view.body.peers) && view.body.peers.length === 0,
  'standup: a fresh block peers with nobody — peering is a choice, not a default');
ok(JSON.stringify(view.body.dials.flagshipZones) === JSON.stringify(['steam-clock']),
  'standup: the box zones are the operator\'s dial, not the flagship preset (main-hastings)');

// --- step 4: the block plays ----------------------------------
const ACCT = 'acct-operator-smoke';
const env1 = {
  accountId: ACCT,
  transition: { type: 'cash-handled', amount: 500, source: 'errand-pay' },
  prevSeal: GENESIS, seal: '',
};
env1.seal = envelopeSeal(env1.accountId, env1.transition, env1.prevSeal);
const played = await call(operatorEnv, 'POST', '/v1/propose', env1);
ok(played.status === 200 && played.body.ok && played.body.totals.cashHandled === 500,
  'play: a governor transition settles on the clean operator\'s block');
const totals = await call(operatorEnv, 'GET', `/v1/totals?account=${ACCT}`);
ok(totals.status === 200 && totals.body.totals.cashHandled === 500,
  'play: the new block folds its own books');

// The imported zone answers through the zone route when a
// DO binding exists (a stub here — the real ZoneRoom is
// WO-301's suite), and refuses honestly without one.
const noBinding = await call(operatorEnv, 'GET', '/v1/zones/steam-clock/state');
ok(noBinding.status === 503 && noBinding.body.code === 'zone-net-unavailable',
  'play: without the DO binding the zone route refuses honestly');
const stubEnv = {
  ...operatorEnv,
  ZONE: {
    idFromName: (name) => name,
    get: (id) => ({
      fetch: async () => new Response(JSON.stringify({ ok: true, zone: id, players: [] }), {
        headers: { 'content-type': 'application/json' },
      }),
    }),
  },
};
const zoneRead = await call(stubEnv, 'GET', '/v1/zones/steam-clock/state');
ok(zoneRead.status === 200 && zoneRead.body.zone === 'steam-clock',
  'play: the imported block\'s named zone routes to its room');

console.log(`WO-401 DONE: ${checks} checks`);
