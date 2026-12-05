// THE EILEEN RUN — the factory's first proof, as a permanent
// gate (operator directive, Dec 4 2026). One ordinary player
// journey, walked with the ordinary keys (no teleports):
// take Mira's soup, buy a second bowl, travel the formerly
// blocked Hastings approach, deliver one bowl for one payout
// ($20, once), sell the extra bowl as repeat trade ($3, its
// own price), then refresh and verify the save held all of it.
//
// The defects this gate exists against (player audit P0/P1 +
// the v17 refresh finding, all reproduced on the v16 build —
// release/eileen/REPRO-V16.txt):
//  - Eileen stood inside a solid building footprint at
//    Hastings/Main; the directed approach stalled at the face
//    228.7px away, beyond the 78px interact range.
//  - The $20 mission bonus paid per bowl carried (two bowls
//    collected $20 twice: cash 37 -> 57 -> 77).
//  - The jam state (mission, cash, soup) was never persisted;
//    a refresh reset it to start/40/0.
//
// Run: node tools/eileen_run_test.mjs
// The refresh half runs as a child process against the exact
// localStorage captured at the end of the journey.

import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REFRESH = process.argv[2] === '--refresh';
const STORAGE_FILE = process.argv[3] || '/tmp/eileen-run-storage.json';

// ---------- headless stubs (same shape as secret_loop_test) --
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
const storeMap = new Map();
if (REFRESH && fs.existsSync(STORAGE_FILE)) {
  for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf8')))) storeMap.set(k, v);
}
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'eileen-run-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  addEventListener() {}
  removeEventListener() {}
};

// ---------- driver -------------------------------------------
let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const { Player } = await import('../client/js/player.js');
const { V1 } = await import('../client/js/v1.js');
const { Map: GameMap } = await import('../client/js/map.js');
await import('../client/js/main.js');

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
async function press(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(2);
}
const held = new Set();
function setHeld(codes) {
  for (const c of [...held]) if (!codes.includes(c)) {
    dispatch('keyup', { code: c, key: c, repeat: false, preventDefault() {} });
    held.delete(c);
  }
  for (const c of codes) if (!held.has(c)) {
    dispatch('keydown', { code: c, key: c, repeat: false, preventDefault() {} });
    held.add(c);
  }
}
async function walkTo(tx, ty, { tol = 14, maxSteps = 9000 } = {}) {
  let stall = 0; let lastX = Player.x; let lastY = Player.y; let minDist = Infinity;
  for (let i = 0; i < maxSteps; i += 1) {
    const dx = tx - Player.x; const dy = ty - Player.y;
    const d = Math.hypot(dx, dy);
    if (d < minDist) minDist = d;
    if (d <= tol) { setHeld([]); return { arrived: true, minDist }; }
    const codes = [];
    if (dx > 6) codes.push('KeyD'); else if (dx < -6) codes.push('KeyA');
    if (dy > 6) codes.push('KeyS'); else if (dy < -6) codes.push('KeyW');
    setHeld(codes);
    await pump(3);
    if (Math.hypot(Player.x - lastX, Player.y - lastY) < 0.6) stall += 1; else stall = 0;
    lastX = Player.x; lastY = Player.y;
    if (stall > 50) { setHeld([]); return { arrived: false, stalled: true, minDist, x: Math.round(Player.x), y: Math.round(Player.y) }; }
  }
  setHeld([]);
  return { arrived: false, timeout: true, minDist };
}

const S = () => V1.getDebugState().state;
const npc = (id) => V1.getDebugState().npcs.find((n) => n.id === id);
// A scene may have opened a dialogue on the road; E advances an
// open dialogue instead of interacting, so clear it before any
// deliberate talk.
async function clearDialogue() {
  for (let i = 0; i < 8 && S().dialogue; i += 1) {
    await press('KeyE', 'e');
    await pump(3);
  }
}

await pump(30);

if (REFRESH) {
  // Second boot, same storage: the save is the only witness.
  check('after refresh the mission stands completed', S().mission === 'soup_done', `mission=${S().mission}`);
  check('after refresh the payout stands in the purse', S().cash === 60, `cash=${S().cash}`);
  check('after refresh both bowls stand consumed', S().inventory.soup === 0, `soup=${S().inventory.soup}`);
  console.log(`\n${total - failures}/${total} eileen refresh checks passed`);
  process.exit(failures ? 1 : 0);
}

// ---------- the journey --------------------------------------
const eileen = npc('eileen');
const mira = npc('mira');
check('boots to a fresh jam (cash 40, mission start)', S().cash === 40 && S().mission === 'start',
  `cash=${S().cash} mission=${S().mission}`);

// Eileen stands on ground the body can occupy (player.js's own
// collision rule: half 6x8 over TILE, Map.isSolid).
{
  const TILE = GameMap.tileSize;
  const fits = (() => {
    const left = Math.floor((eileen.x - 6) / TILE), right = Math.floor((eileen.x + 6 - 0.0001) / TILE);
    const top = Math.floor((eileen.y - 8) / TILE), bottom = Math.floor((eileen.y + 8 - 0.0001) / TILE);
    for (let ty = top; ty <= bottom; ty += 1) for (let tx = left; tx <= right; tx += 1) {
      if (GameMap.isSolid(tx, ty)) return false;
    }
    return true;
  })();
  check('Eileen stands on occupiable ground', fits, `at ${Math.round(eileen.x)},${Math.round(eileen.y)}`);
}

const toMira = await walkTo(mira.x, mira.y, { tol: 40 });
check('walked from spawn to Mira', toMira.arrived, JSON.stringify(toMira));
await press('KeyE', 'e');
await pump(10);
check('Mira hands over the mission bowl', S().mission === 'deliver_soup' && S().inventory.soup === 1 && S().cash === 40,
  `mission=${S().mission} soup=${S().inventory.soup} cash=${S().cash}`);
await press('Space', ' ');
await pump(5);
check('a second bowl bought at Mira for $3', S().inventory.soup === 2 && S().cash === 37,
  `soup=${S().inventory.soup} cash=${S().cash}`);

// The formerly blocked approach: east along Hastings to Main,
// south at the corner, in to Eileen on the corner ground.
const leg1 = await walkTo(eileen.x + 170, 137180, { tol: 30 });
check('travelled east along Hastings to Main', leg1.arrived, JSON.stringify(leg1));
const leg2 = await walkTo(162430, eileen.y, { tol: 24 });
check('turned south at the Main corner', leg2.arrived, JSON.stringify(leg2));
const leg3 = await walkTo(eileen.x, eileen.y, { tol: 10 });
check('reached Eileen through the formerly blocked approach', leg3.arrived && leg3.minDist <= 78,
  JSON.stringify(leg3));

await clearDialogue();
await press('KeyE', 'e');
await pump(5);
check('one bowl delivered, one payout: +$20 exactly', S().cash === 57 && S().inventory.soup === 1 && S().mission === 'soup_done',
  `cash=${S().cash} soup=${S().inventory.soup} mission=${S().mission}`);
await press('KeyE', 'e');
await pump(5);
check('the extra bowl is repeat trade at $3, not a second bonus', S().cash === 60 && S().inventory.soup === 0,
  `cash=${S().cash} soup=${S().inventory.soup}`);
await press('KeyE', 'e');
await pump(5);
check('empty hands pay nothing more', S().cash === 60, `cash=${S().cash}`);

// Refresh: hand the exact storage to a fresh boot.
fs.writeFileSync(STORAGE_FILE, JSON.stringify(Object.fromEntries(storeMap), null, 1));
const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--refresh', STORAGE_FILE],
  { encoding: 'utf8', timeout: 120000 });
process.stdout.write(child.stdout || '');
check('refresh child boot verified the save', child.status === 0, `exit=${child.status} ${(child.stderr || '').slice(0, 200)}`);

console.log(`\n${total - failures}/${total} eileen run checks passed`);
process.exit(failures ? 1 : 0);
