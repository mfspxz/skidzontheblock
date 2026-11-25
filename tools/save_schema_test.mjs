// U-022 acceptance tests for the player-state save contract
// (client/js/player.js + client/js/config.js; headless, node).
// The package test: player state (position, inventory,
// status) serializes to Ed25519-signable JSON with offline
// persistence. Proven here: canonical bytes are stable
// across key insertion order; the state round-trips through
// systems/save.js's envelope and restores deep-equal; a
// tampered byte breaks the WO-102 signature check; legacy
// plain states migrate, and unreadable ones refuse honestly.
//
// player.js pulls map.js/input.js, so the DOM surface is
// stubbed first (the boot_test.mjs pattern) and the module
// is imported dynamically.
import { deepStrictEqual } from 'node:assert';

const rafQueue = [];
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    return typeof k === 'string' ? (() => {}) : undefined;
  },
  set: () => true,
});
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(), querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'save-schema-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const {
  Player, PLAYER_STATE_KEY, normalizePlayerState, normalizeInventory,
  snapshotPlayerState, applyPlayerState, canonicalPlayerState,
  playerStateBytes, savePlayerState, loadPlayerState,
  signPlayerState, verifyPlayerState,
} = await import('../client/js/player.js');
const { generateIdentity, createNoterSigner, contentHash } = await import('../client/js/systems/sync.js');
const { saveSlot, SAVE_VERSION } = await import('../client/js/systems/save.js');
const { PLAYER_STATE_SCHEMA } = await import('../client/js/config.js');

let failures = 0;
let checks = 0;
function check(name, cond) {
  checks += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}
function deepEq(a, b) {
  try { deepStrictEqual(a, b); return true; } catch { return false; }
}
function memStorage() {
  const map = new Map();
  return {
    get: (k) => (map.has(k) ? map.get(k) : null),
    set: (k, v) => { map.set(k, String(v)); },
    remove: (k) => { map.delete(k); },
    raw: (k) => map.get(k),
  };
}

// ------------------------------------------ the test state
const stateA = {
  position: { x: 7180, y: 2811 },
  facing: 'left',
  status: { health: 76, sanity: 88, sleep: 41, battery: 63 },
  inventory: { cash: 488, items: [{ id: 'side', count: 3 }, { id: 'spray', count: 1 }] },
};
// The same state, every object built in a different key
// order, inventory items reversed and one's count split
// across two entries.
const stateB = {
  inventory: { items: [{ id: 'spray', count: 1 }, { id: 'side', count: 1 }, { id: 'side', count: 2 }], cash: 488 },
  status: { battery: 63, sleep: 41, sanity: 88, health: 76 },
  facing: 'left',
  position: { y: 2811, x: 7180 },
};

// ------------------------------------- canonical stability
check('schema registry is stamped in config.js',
  // Version 2 since v13.1 (F-14): v1 positions are pre-life-size
  // frame pixels; the 1->2 migration in player.js converts them.
  PLAYER_STATE_SCHEMA.name === 'skidz.player-state' && PLAYER_STATE_SCHEMA.version === 2);
check('normalization merges split item counts and sorts by id',
  deepEq(normalizeInventory(stateB.inventory), stateA.inventory));
check('canonical JSON is identical across key insertion order',
  canonicalPlayerState(stateA) === canonicalPlayerState(stateB));
check('signable bytes are identical across key insertion order',
  Buffer.from(playerStateBytes(stateA)).equals(Buffer.from(playerStateBytes(stateB))));
check('canonical form is sorted, closed JSON',
  canonicalPlayerState(stateA).startsWith('{"facing":"left","inventory":'));

// -------------------------------------------- snapshot/apply
{
  const snap = snapshotPlayerState(
    { x: 100.5, y: 200.25, facing: 'up', stats: { health: 1, sanity: 2, sleep: 3, battery: 4 } },
    { inventory: { cash: 25, items: [{ id: 'rock', count: 2 }] } },
  );
  check('snapshot maps a live-shaped source into the contract shape',
    deepEq(snap, {
      position: { x: 100.5, y: 200.25 }, facing: 'up',
      status: { health: 1, sanity: 2, sleep: 3, battery: 4 },
      inventory: { cash: 25, items: [{ id: 'rock', count: 2 }] },
    }));
  const liveSnap = snapshotPlayerState(Player);
  check('snapshot of the real Player reads its position and stats',
    liveSnap.position.x === Player.x && liveSnap.position.y === Player.y
    && liveSnap.status.health === Player.stats.health && liveSnap.facing === Player.facing);
  const target = { x: 0, y: 0, facing: 'down', stats: { health: 0, sanity: 0, sleep: 0, battery: 0 } };
  applyPlayerState(stateA, target);
  check('apply restores position, facing and status onto a target',
    target.x === 7180 && target.y === 2811 && target.facing === 'left'
    && target.stats.health === 76 && target.stats.battery === 63);
  check('snapshot of the applied target round-trips the state (minus inventory)',
    deepEq(snapshotPlayerState(target), { ...normalizePlayerState(stateA), inventory: { cash: 0, items: [] } }));
}

// --------------------------------- envelope round-trip (save.js)
{
  const storage = memStorage();
  const envelope = savePlayerState(storage, stateA, { now: 1700000000000 });
  check('save rides the save.js envelope, stamped once',
    envelope.saveVersion === SAVE_VERSION && envelope.savedAt === 1700000000000);
  const raw = JSON.parse(storage.raw(PLAYER_STATE_KEY));
  check('the stored payload is versioned under the schema name',
    raw.data.schema === 'skidz.player-state' && raw.data.schemaVersion === PLAYER_STATE_SCHEMA.version);
  const loaded = loadPlayerState(storage);
  check('a state restored from the envelope deep-equals the original',
    loaded && deepEq(loaded.state, normalizePlayerState(stateA)));
  check('a clean current save reports no migration', loaded && loaded.migratedFrom === null);
}

// -------------------------------------------- legacy migration
{
  const storage = memStorage();
  storage.set(PLAYER_STATE_KEY, JSON.stringify(stateA)); // bare payload, no envelope, no stamp
  const loaded = loadPlayerState(storage);
  check('a legacy plain schema-shaped state migrates',
    loaded && loaded.migratedFrom === 'legacy-plain' && deepEq(loaded.state, normalizePlayerState(stateA)));
  check('save.js wrote the migrated envelope forward',
    JSON.parse(storage.raw(PLAYER_STATE_KEY)).saveVersion === SAVE_VERSION);
}
{
  const storage = memStorage();
  storage.set(PLAYER_STATE_KEY, JSON.stringify({
    x: 42, y: 99, facing: 'right', stats: { health: 55, sanity: 66, sleep: 77, battery: 88 },
  }));
  const loaded = loadPlayerState(storage);
  check('a legacy raw Player-shaped state migrates',
    loaded && loaded.migratedFrom === 'legacy-plain'
    && loaded.state.position.x === 42 && loaded.state.position.y === 99
    && loaded.state.facing === 'right' && loaded.state.status.sleep === 77);
}

// --------------------------------- F-14: the v1 -> v2 frame migration
{
  const storage = memStorage();
  // A v13.0-era save: stamped schemaVersion 1, position in the
  // pre-life-size frame (mid-Hastings, x 5000 / y 2662 at 8 px/m).
  saveSlot(storage, PLAYER_STATE_KEY, {
    schema: 'skidz.player-state', schemaVersion: 1,
    state: {
      position: { x: 5000, y: 2662 }, facing: 'down',
      status: { health: 76, sanity: 88, sleep: 41, battery: 63 },
      inventory: { cash: 4000, items: [] },
    },
  });
  const loaded = loadPlayerState(storage);
  check('a v1 save migrates (migratedFrom === 1)', loaded && loaded.migratedFrom === 1);
  check('the v1 position converts onto the life-size Hastings band',
    loaded && Math.abs(loaded.state.position.x - 154672) <= 4 && Math.abs(loaded.state.position.y - 137108) <= 4);
  check('stats and facing survive the frame migration',
    loaded && loaded.state.status.health === 76 && loaded.state.facing === 'down');
}

// -------------------------------------------------- refusals
{
  const storage = memStorage();
  check('a missing slot loads as null', loadPlayerState(storage) === null);
  storage.set(PLAYER_STATE_KEY, '{not json');
  check('a corrupt payload loads as null', loadPlayerState(storage) === null);
  storage.set(PLAYER_STATE_KEY, JSON.stringify({ hello: 'world' }));
  check('a payload that is no player state at all loads as null', loadPlayerState(storage) === null);
  const future = memStorage();
  saveSlot(future, PLAYER_STATE_KEY, { schema: 'skidz.player-state', schemaVersion: 99, state: stateA });
  check('a save from a newer schema version is refused, never guessed', loadPlayerState(future) === null);
}

// --------------------------------------- WO-102 signing surface
{
  const made = await generateIdentity();
  check('identity generation (WO-102 surface) works', made.ok === true);
  const identity = made.identity;
  const signer = createNoterSigner(identity);
  const envelope = await signPlayerState(signer, stateA, { position: 1, now: 1700000000000 });
  check('the signed envelope is a Noter envelope of kind player-state',
    envelope.envelope === 'noter-federation/1' && envelope.kind === 'player-state');
  check('its content hash covers the canonical state',
    envelope.content_hash === contentHash(normalizePlayerState(stateA)));
  const verified = await verifyPlayerState(envelope, identity.publicKey);
  check('the signature verifies against the signer key',
    verified.ok === true && deepEq(verified.state, normalizePlayerState(stateA)));

  const tamperedContent = JSON.parse(JSON.stringify(envelope));
  tamperedContent.content.position.x += 1; // one value changed in the signed content
  const badContent = await verifyPlayerState(tamperedContent, identity.publicKey);
  check('a tampered content byte breaks the check (hash gate)',
    badContent.ok === false && badContent.code === 'player-state-hash-mismatch');

  const tamperedEnvelope = JSON.parse(JSON.stringify(envelope));
  tamperedEnvelope.timestamp = '2023-11-14T22:13:21.000Z'; // covered by the signature, not the content hash
  const badSig = await verifyPlayerState(tamperedEnvelope, identity.publicKey);
  check('a tampered envelope byte breaks the signature check',
    badSig.ok === false && badSig.code === 'player-state-signature-mismatch');

  const other = await generateIdentity();
  const wrongKey = await verifyPlayerState(envelope, other.identity.publicKey);
  check('verification against a different key fails', wrongKey.ok === false);
}

console.log(failures === 0 ? `SAVE SCHEMA OK: ${checks} checks, ALL PASS` : `SAVE SCHEMA FAIL: ${failures}/${checks} failed`);
process.exitCode = failures === 0 ? 0 : 1;
