// THE UNWIRED WORLD, IN THE LOOP (Closure Lane D, Unit 3)
// — the shipped loop (main.js imported headlessly, the
// integration surface) consumes the three finished
// services:
//   (c) THE BRIDGE GATE: walking into a Gastown episode
//       zone asks the WO-203 gate; with no entitlement on
//       the books (the fetch stub is dead — no fold can be
//       read), the gate closes and the body is put back
//       outside the district. The verdict is read off the
//       loop's own debug surface.
//   (d) THE TRAVEL DESK: E at the Main Street–Science
//       World desk runs WO-402's attest; offline, the desk
//       answers with the named refusal (stage + code on
//       the debug surface) — never a fake arrival.
//   (b) THE ZONE: no WebSocket exists headless, so the
//       zone client stays unbuilt and the status reads
//       null — offline is single-player, plainly (C3).
// SRO interiors are proven at module level
// (tools/sro_interior_test.mjs); here their load failure
// on the dead fetch is part of the boot (no throw).
// Run: node tools/unwired_world_loop_test.mjs

const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(fn);
}
function dispatch(type, ev) {
  for (const fn of [...(listeners.get(type) || [])]) fn(ev);
}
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
  addEventListener: addListener, removeEventListener() {},
  body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = addListener;
globalThis.removeEventListener = () => {};
const rafQueue = [];
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'unwired-world-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
};

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const { Player } = await import('../client/js/player.js');
const { Map: GameMap } = await import('../client/js/map.js');
const { V1 } = await import('../client/js/v1.js');
const { zoneById, zoneAtAll } = await import('../client/js/v1-corners.js');
const { EPISODE_PACKAGES } = await import('../client/js/systems/episodes.js');
await import('../client/js/main.js');
const game = globalThis.__eastVanGame;

let clock = 0;
async function pump(frames) {
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    clock += 16.7;
    for (const cb of q) cb(clock);
    await new Promise((r) => setImmediate(r));
  }
}

// boot until the identity exists (the gate/desk read it)
await pump(30);
for (let i = 0; i < 60 && !game.syncClient; i += 1) {
  await new Promise((r) => setImmediate(r));
  await pump(2);
}
check('the loop booted with a sync identity', Boolean(game.syncClient?.signer?.identity));
check('zone status is honestly null headless (no WebSocket, no fake presence)',
  V1.getDebugState().zoneStatus === null, JSON.stringify(V1.getDebugState().zoneStatus));

// --- (c) the bridge gate ----------------------------------
const EPISODE_ZONE_IDS = new Set(EPISODE_PACKAGES.flatMap((p) => p.content.zones));
const episodeZone = EPISODE_PACKAGES[0].content.zones
  .map((id) => zoneById(id))
  .find((z) => z && zoneAtAll(z.centroid.x, z.centroid.y)?.id === z.id);
check('a Gastown episode zone resolves at its own centroid', Boolean(episodeZone),
  EPISODE_PACKAGES[0].content.zones.join(','));
// stand outside first (the gate remembers the last outside ground)
Player.x = GameMap.spawnPoints[0].x;
Player.y = GameMap.spawnPoints[0].y;
await pump(3);
Player.x = episodeZone.centroid.x;
Player.y = episodeZone.centroid.y;
await pump(40);
const verdict = V1.getDebugState().episodeVerdict;
check('crossing into the district asked the gate and it closed (no entitlement readable)',
  verdict?.decision === 'closed', JSON.stringify(verdict));
check('the gate\'s refusal carries a named code', typeof verdict?.code === 'string' && verdict.code.length > 0,
  JSON.stringify(verdict));
const zoneNow = zoneAtAll(Player.x, Player.y);
check('the body was put back outside the district',
  !zoneNow || !EPISODE_ZONE_IDS.has(zoneNow.id), `zone=${zoneNow?.id} at ${Math.round(Player.x)},${Math.round(Player.y)}`);

// --- (d) the travel desk ------------------------------------
const station = GameMap.skyTrainStations.find((s) => s.id === 'main-science-world');
check('the Main Street–Science World station exists', Boolean(station));
Player.x = station.x + 34;
Player.y = station.y - 30;
await pump(3);
dispatch('keydown', { code: 'KeyE', key: 'e', repeat: false, preventDefault() {} });
await pump(6);
dispatch('keyup', { code: 'KeyE', key: 'e', repeat: false, preventDefault() {} });
for (let i = 0; i < 20; i += 1) await new Promise((r) => setImmediate(r));
await pump(4);
const travel = V1.getDebugState().lastTravel;
check('the desk ran the attestation and answered with the named offline refusal',
  travel?.ok === false && travel?.stage === 'attest' && typeof travel?.code === 'string',
  JSON.stringify(travel));

console.log(`\n${total - failures}/${total} unwired-world loop checks passed`);
process.exit(failures ? 1 : 0);
