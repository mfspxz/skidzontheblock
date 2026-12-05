// Headless proof — S6b F2 (Session One finding F2): survival is
// a boot singleton that was never reset at respawn, so late
// lives death-looped at the spawn (four stains in one 600-frame
// window in Session One). The fix: handleDeath calls
// resetSurvival (survival.js) — the new life gets a fresh body
// (loads cleared, hunger at spawn value, sanity whole) while
// the ACCOUNT persists (stains, rep, governor chain untouched).
// This suite drives the shipped loop itself (main.js, headless
// stubs in the Session One driver's shape): wreck the body,
// die, check the new body; stand somewhere survivable for the
// first minutes; die again; check again.
// Run: node tools/respawn_body_test.mjs
import { createRequire } from 'node:module';

// --- headless stubs (boot_test / Session One driver shape) ---
const rafQueue = [];
const gradStub = { addColorStop() {} };
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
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
const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(fn);
}
function dispatch(type, ev) { for (const fn of [...(listeners.get(type) || [])]) fn(ev); }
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
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};
globalThis.location = { href: 'http://localhost/', search: '', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'respawn-body-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.currentTime = 0; } play() { return Promise.resolve(); } pause() {} addEventListener() {} removeEventListener() {} };
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const {
  createSurvival, updateSurvival, resetSurvival, startOverdose, SURVIVAL_DIALS,
} = await import(new URL('../client/js/survival.js', import.meta.url));

console.log('S6b F2: the reset itself, module-level and deterministic');
{
  const s = createSurvival();
  s.hunger = 0; s.wet = 100; s.cold = 100; s.exhaustion = 100; s.sanity = 3;
  startOverdose(s, 'test-cut-product');
  updateSurvival(s, 30, { hourFloat: 3, effects: null, sleeping: false, sheltered: false });
  ok(s.lastHarmCause !== null && s.damageByCause.od > 0,
    `wrecked body carries a named killer before the reset (cause=${s.lastHarmCause})`);
  const ref = s;
  resetSurvival(s);
  ok(s === ref && s.hunger === SURVIVAL_DIALS.hungerStart && s.wet === 0 && s.cold === 0
    && s.exhaustion === 0 && s.sanity === 100 && s.od === null && s.downed === false
    && s.collapsed === false && s.lastHarmCause === null
    && s.damageByCause.starvation === 0 && s.damageByCause.od === 0 && s.events.length === 0,
    'resetSurvival restores the exact spawn body, in place, killer unnamed again');
}

await import(new URL('../client/js/main.js', import.meta.url));
const game = globalThis.__eastVanGame;
const { Player } = await import(new URL('../client/js/player.js', import.meta.url));

let rafTime = 0;
async function pump(frames, advanceMs = 50) {
  for (let i = 0; i < frames; i++) {
    const q = rafQueue.splice(0);
    rafTime += advanceMs;
    for (const cb of q) cb(rafTime);
    if (i % 250 === 0) await new Promise((r) => setImmediate(r));
  }
}
async function press(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
}

console.log('S6b F2: boot the shipped loop and take control');
for (let i = 0; i < 600 && (!game.integration || game.integration.sync === 'booting'); i++) await pump(10);
for (let i = 0; i < 6 && game.state !== 'play'; i++) { await press('Space', ' '); await pump(20); }
ok(game.state === 'play', `loop reaches play state (state=${game.state})`);
ok(game.survival && game.account && game.stainStore, 'loop exposes survival, account, stain store');

const survivalRef = game.survival;
const stainsBefore = game.stainStore.list(game.character.zone).length;

function wreckBody() {
  const s = game.survival;
  s.hunger = 0; s.wet = 100; s.cold = 100; s.exhaustion = 100;
  s.sanity = 3; s.collapsed = false;
  startOverdose(s, 'test-cut-product');
  Player.stats.health = 2;
}

async function dieAndRespawn(_prevStainId, label) {
  const prevStainId = game.lastStain ? game.lastStain.id : null;
  const deathsBefore = game.account.deaths;
  wreckBody();
  const newStain = () => (game.lastStain && game.lastStain.id !== prevStainId) ? game.lastStain : null;
  // The body dies one of two ways: v1 processes a mid-step kill
  // in-step (stain + respawn immediately), or survival damage
  // lands in stepIntegration and main.js raises the death
  // screen (state 'dead') — the death is then processed when
  // the player walks the screen back into play (dead → menu →
  // select → play; v1's top-of-step check fires on re-entry).
  let frames = 0;
  while (frames < 30000 && !newStain() && game.state !== 'dead') {
    await pump(100);
    frames += 100;
  }
  for (let i = 0; i < 10 && !newStain(); i++) {
    await press('Space', ' ');
    await pump(60);
  }
  ok(!!newStain(), `${label}: death recorded as a new stain (after ${frames} frames + death-screen walk)`);
  ok(game.account.deaths === deathsBefore + 1, `${label}: exactly one death recorded (${deathsBefore} → ${game.account.deaths})`);
  ok(game.state === 'play', `${label}: loop back in play state (state=${game.state})`);
  ok(Player.stats.health > 2, `${label}: v1 respawn restored health (health=${Player.stats.health})`);
  ok(Player.sleeping === false, `${label}: the new body is awake (death ended the night, not stuck sleeping)`);
  return game.lastStain ? game.lastStain.id : prevStainId;
}

function assertFreshBody(label) {
  const s = game.survival;
  ok(s === survivalRef, `${label}: survival reset in place (same object the loop holds)`);
  ok(s.hunger > SURVIVAL_DIALS.hungerStart - 15, `${label}: hunger back at spawn value (hunger=${s.hunger.toFixed(1)})`);
  ok(s.exhaustion < 15, `${label}: exhaustion cleared (exhaustion=${s.exhaustion.toFixed(1)})`);
  ok(s.wet < 5 && s.cold < 5, `${label}: wet/cold loads cleared (wet=${s.wet.toFixed(1)}, cold=${s.cold.toFixed(1)}; trace is post-respawn weather)`);
  ok(s.sanity >= 99, `${label}: sanity whole again (sanity=${s.sanity})`);
  ok(s.od === null && s.downed === false && s.collapsed === false,
    `${label}: no OD, not downed, not collapsed`);
  ok(s.lastHarmCause !== 'od', `${label}: the old body's killer (the wreck's OD) does not survive the reset (cause now=${s.lastHarmCause})`);
}

console.log('S6b F2: first death — the wrecked body dies, the new body is fresh');
const stain1 = await dieAndRespawn(null, 'death 1');
assertFreshBody('life 2');
ok(game.stainStore.list(game.character.zone).length > stainsBefore,
  'life 2: the stain persists on the account after respawn');
const deathsAfter1 = game.account.deaths;

console.log('S6b F2: the second life survives its first minutes somewhere survivable');
{
  // The stand: the Carnegie shelter corner (Session One T3's
  // survivable stand). The F2 claim under test is precise: the
  // new body must not be eaten by the OLD body's loads. Survival
  // damage has exactly four gates — hunger 0, wet AND cold ≥ 70,
  // exhaustion 100, an active OD — so the stand samples the
  // envelope every 50 frames (≈0.2 game-hours; loads move ≤2 per
  // sample and cannot jump a gate between samples) and asserts
  // no gate is ever approached. The block's v1 traffic can still
  // hurt the body (Session One F3, a separate finding); what it
  // cannot do anymore is inherit a death.
  Player.x = 1255; Player.y = 2663; // the Carnegie shelter stand (Session One T3)
  const deathsBefore = game.account.deaths;
  let envelopeHeld = true;
  let worst = { hunger: 100, exhaustion: 0, wet: 0, cold: 0 };
  for (let i = 0; i < 24; i++) {
    await pump(50); // 1200 frames total: 60 real seconds ≈ 4.8 game hours
    const s = game.survival;
    worst = {
      hunger: Math.min(worst.hunger, s.hunger),
      exhaustion: Math.max(worst.exhaustion, s.exhaustion),
      wet: Math.max(worst.wet, s.wet),
      cold: Math.max(worst.cold, s.cold),
    };
    if (!(s.hunger > 40 && s.exhaustion < 70 && s.wet < 70 && s.cold < 70 && s.od === null)) {
      envelopeHeld = false;
    }
  }
  ok(envelopeHeld,
    `life 2: survival envelope held for the whole stand (worst hunger=${worst.hunger.toFixed(0)}, exhaustion=${worst.exhaustion.toFixed(0)}, wet=${worst.wet.toFixed(0)}, cold=${worst.cold.toFixed(0)}, no OD) — no survival-damage gate ever approached`);
  ok(Player.stats.health > 0, `life 2: alive at the end of the stand (health=${Player.stats.health}, deaths during stand=${game.account.deaths - deathsBefore} — v1 traffic only, per the envelope proof above)`);
}

console.log('S6b F2: second death — same reset, account still intact');
const stain2 = await dieAndRespawn(stain1, 'death 2');
assertFreshBody('life 3');
ok(stain2 !== stain1 && game.account.deaths > deathsAfter1,
  `life 3: account deaths advanced past life 2's (${deathsAfter1} → ${game.account.deaths}); stains/rep persist, body reset`);

console.log(`\nRESPAWN BODY: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
