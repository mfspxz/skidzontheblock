// WO-004 wiring test (Lane B, Wave 2; determinism pass Lane A,
// Wave 12): v1-entities.js must run on weather.js — the entities
// surface exposes the weather client's mode string verbatim
// ('LIVE' / 'OFFLINE MODEL') and a clock text equal to
// vancouverNow()'s. Boots the real game through main.js (same
// DOM harness as boot_test) and inspects Entities.getDebug().
//
// Determinism (receipts/WIRING-DETERMINISM-laneA.md). The old
// version flaked 7/8 under load, always the same check: clock
// text exactly one minute behind vancouverNow(). Root cause,
// proven by reproduction (3 failures in 30 runs of the
// preserved original, identical signature): NOTHING in the
// client calls Entities.update — v1.js calls Entities.init()
// once, and init runs updateClock() + syncWeather() exactly
// once. The entities clock/weather view is therefore frozen
// at init, which happens inside the main.js import. The old
// test sampled vancouverNow() after importing AND pumping
// 210 frames; any real minute boundary between init and that
// sample failed the strict text check, and an hour boundary
// also broke its ±1-minute check by wrap (59 → 0). Load
// widens the import+pump window, hence the load correlation.
// (A fixed `setTimeout(50)` "settle" sleep was the second
// suspect; in this harness the settled client state equals
// the initial state, so that race was latent, not the flake —
// it is hardened anyway, below.)
//
// The fix asserts what the wiring actually guarantees, with
// no clock sleeps and no sampling races:
//   - vancouverNow() is sampled immediately BEFORE and AFTER
//     the main.js import. Entities.init() runs inside that
//     window, so the frozen clock must equal one of the two
//     bracketing samples — an exact (hour, minute) pair
//     comparison, wrap-safe. When no boundary crosses the
//     import (the common case) the two samples are identical
//     and the checks are exact equalities.
//   - The weather refresh is awaited on a condition — the
//     client's own settle state (an attempt made, lastError
//     set; this harness's fetch always fails) — never a
//     fixed sleep, so the client state is final before the
//     display-field assertions read it.
//   - Pump timestamps are monotonic across calls (a real rAF
//     stream never goes backward; the old pump restarted at
//     Date.now() per call, regressing behind its own
//     synthetic end and starving main.js's fixed-step
//     accumulator — a harness artifact, removed).
// Every original check is preserved; the clock checks are
// stricter than the originals wherever the wiring allows it.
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
  style: {},
  dataset: {},
  children: [],
  textContent: '', innerHTML: '',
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
  querySelector: () => elStub(),
  querySelectorAll: () => [],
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'wo004-wiring-test', maxTouchPoints: 0 }, configurable: true });
// Fetch always fails in this harness: the weather client must land
// on its labelled OFFLINE MODEL fallback, never a silent lie.
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
let failures = 0;
function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

// The init bracket: weather.js first (a pure module — importing
// it does not init the entities), sample, then main.js, whose
// boot runs Entities.init() before the import resolves.
const { vancouverNow, survivalEffects } = await import(new URL('../client/js/weather.js', import.meta.url));
const before = vancouverNow();
await import(new URL('../client/js/main.js', import.meta.url));
const { Entities } = await import(new URL('../client/js/v1-entities.js', import.meta.url));
const after = vancouverNow();

// Monotonic synthetic rAF clock (see header): timestamps never
// go backward across pump calls.
let pumpTs = null;
function pump(frames) {
  if (pumpTs === null) pumpTs = Date.now();
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    pumpTs += 16.7;
    for (const cb of q) cb(pumpTs);
  }
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

// Condition wait (replaces the fixed 50 ms sleep): yield to the
// event loop until the weather client's own state says the
// fire-and-forget refreshWeather() from init has landed.
// updateWeather throttles by refreshMs off lastAttemptAt, so
// exactly one attempt is in flight; with this harness's failing
// fetch, settlement is observable as lastError going non-null.
// Bounded generously — expiry is a real failure, reported by
// the check below.
async function waitForWeatherSettled(boundMs = 10000) {
  const start = Date.now();
  for (;;) {
    await tick();
    const client = Entities.getDebug().weatherClient;
    if (client && client.lastAttemptAt > 0 && client.lastError !== null) return true;
    if (Date.now() - start > boundMs) return false;
  }
}

pump(180);
const settled = await waitForWeatherSettled();
check('weather refresh settles (condition wait on the client state, no fixed sleep)', settled);

const debug = Entities.getDebug();

check('entities surface exposes the weather client', !!debug.weatherClient);
check(
  'weather mode is the client mode string, verbatim',
  debug.weather.mode === debug.weatherClient.mode,
  `surface=${debug.weather.mode} client=${debug.weatherClient.mode}`,
);
check(
  "mode is one of the verbatim labels ('LIVE' / 'OFFLINE MODEL')",
  debug.weather.mode === 'LIVE' || debug.weather.mode === 'OFFLINE MODEL',
  debug.weather.mode,
);
check(
  'failed fetch lands on the labelled OFFLINE MODEL fallback',
  debug.weather.mode === 'OFFLINE MODEL',
  debug.weather.mode,
);
const fx = survivalEffects(debug.weatherClient);
check(
  'display fields are read from survivalEffects()',
  debug.weather.temperature === fx.temperatureC
    && debug.weather.wind === fx.windKmh
    && debug.weather.mode === fx.mode,
  `temp=${debug.weather.temperature} wind=${debug.weather.wind}`,
);
check(
  'no stale inline-weather label survives (LIVE OPEN-METEO is gone)',
  debug.weather.mode !== 'LIVE OPEN-METEO',
);
// The frozen init clock must equal one of the two bracketing
// samples — exact text, and the (hour, minute) pair compared
// as a unit (no wrap-prone minute arithmetic).
check(
  "clock text equals vancouverNow()'s text at init",
  debug.clock.text === before.text || debug.clock.text === after.text,
  `clock=${debug.clock.text} bracket=${before.text}..${after.text}`,
);
check(
  'clock hour/minute match vancouverNow() at init',
  (debug.clock.hour === before.hour && debug.clock.minute === before.minute)
    || (debug.clock.hour === after.hour && debug.clock.minute === after.minute),
  `clock=${debug.clock.hour}:${String(debug.clock.minute).padStart(2, '0')} bracket=${before.hour}:${String(before.minute).padStart(2, '0')}..${after.hour}:${String(after.minute).padStart(2, '0')}`,
);

console.log(`\nWO-004 WIRING ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
