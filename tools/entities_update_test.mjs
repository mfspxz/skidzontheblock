// ENTITIES-UPDATE ACCEPTANCE (Lane A, Wave 14, Unit 1) —
// failing-first spec for the coordinator's integration pass.
//
// WO-004 intended v1-entities.js to refresh in the loop:
// Entities.update(dt, state) re-derives the clock from
// vancouverNow() on a 1 s cadence (v1-entities.js:204-208:
// clockTimer reset to 1, updateClock()) and re-syncs the
// weather view on every call (syncWeather(), :64-67).
// receipts/WIRING-DETERMINISM-laneA.md proved the shipped
// fact: NOTHING in client/ calls Entities.update — v1.js:76
// calls Entities.init() once, so the entities clock/weather
// view is frozen at boot.
//
// This suite pins both directions in one run:
//   SHIPPED-STATE — boots the real game through main.js
//     (boot_test idiom), pumps frames, and asserts the
//     INTENDED behaviour (clock tracks vancouverNow, weather
//     view follows the client). Those checks are EXPECTED
//     RED today and flip green the moment integration wires
//     the call. Diagnostic checks beside them (PASS today)
//     document the frozen mechanism itself.
//   DRIVEN-STATE — calls Entities.update(dt, state) directly,
//     the way a loop would, against the REAL module: the
//     clock advances across a scripted minute boundary, the
//     1 s cadence is exact (no early refresh), and a changed
//     weather-client state is reflected in the view after
//     update, where the frozen-at-init view was not. GREEN
//     today — the module honours its contract when driven.
//
// Scripted time: vancouverNow() derives from Date.now(), so
// the harness overrides Date.now to place the wall clock
// seconds past a Vancouver minute boundary deterministically
// (no sleeps, no boundary races — the determinism harness's
// bracket technique, extended).
//
// Exit code is 1 while any EXPECTED RED check is red: this
// suite is the integration pass's failing-first gate.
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'entities-update-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

let checks = 0;
let failures = 0;
let expectedRed = 0;
function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}
function checkIntended(name, ok, detail = '') {
  checks += 1;
  if (!ok) expectedRed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL (EXPECTED RED — integration not yet wired)'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const realDateNow = Date.now.bind(Date);
// Scripted instant 2.5 s past the next Vancouver minute
// boundary after `fromMs` — vancouverNow() of it is known
// exactly, and its minute differs from the current one.
function pastNextMinute(fromMs) {
  const vn = vancouverNow(fromMs);
  return fromMs + (60 - vn.second) * 1000 + 2500;
}

// Init bracket (determinism-harness technique): weather.js
// first (pure — does not init entities), sample, then main.js.
const { vancouverNow } = await import(new URL('../client/js/weather.js', import.meta.url));
const before = vancouverNow();
await import(new URL('../client/js/main.js', import.meta.url));
const { Entities } = await import(new URL('../client/js/v1-entities.js', import.meta.url));
const { V1 } = await import(new URL('../client/js/v1.js', import.meta.url));
const after = vancouverNow();
const v1State = V1.getDebugState().state;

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
async function waitForWeatherSettled(boundMs = 10000) {
  const start = Date.now();
  for (;;) {
    await tick();
    const client = Entities.getDebug().weatherClient;
    if (client && client.lastAttemptAt > 0 && client.lastError !== null) return true;
    if (Date.now() - start > boundMs) return false;
  }
}

console.log('--- SHIPPED-STATE (real main.js loop, as shipped) ---');
pump(180);
const settled = await waitForWeatherSettled();
check('weather refresh settles to the labelled fallback', settled);
const initClock = Entities.getDebug().clock;
check(
  'diagnostic: init clock equals the bracketed vancouverNow()',
  initClock.text === before.text || initClock.text === after.text,
  `clock=${initClock.text} bracket=${before.text}..${after.text}`,
);

// Move the wall clock past a minute boundary and pump the
// shipped loop: the intended behaviour is that the entities
// clock follows. Today nothing calls update(), so it cannot.
const tShip = pastNextMinute(realDateNow());
const shipExpected = vancouverNow(tShip);
Date.now = () => tShip;
pump(120);
const shippedClock = Entities.getDebug().clock;
checkIntended(
  'SHIPPED: entities clock tracks vancouverNow() across a minute boundary under the game loop',
  shippedClock.text === shipExpected.text && shippedClock.hour === shipExpected.hour && shippedClock.minute === shipExpected.minute,
  `clock=${shippedClock.text} vancouverNow=${shipExpected.text}`,
);
check(
  'diagnostic: shipped clock has left the bracketed init minute (the wiring, in one number)',
  shippedClock.text === shipExpected.text && shippedClock.text !== before.text,
  `clock=${shippedClock.text} init-bracket=${before.text}`,
);

// Same for weather: change the client underneath the shipped
// loop (throttle pinned so no refetch can overwrite it); the
// intended behaviour is that the view re-syncs.
const client = Entities.getDebug().weatherClient;
Object.assign(client, {
  mode: 'LIVE', temperature: 12.5, precipitation: 1.0, rain: 1.0,
  weatherCode: 61, wind: 14, stale: false, staleAgeS: null,
  lastAttemptAt: Date.now(), lastError: null,
});
pump(60);
const shippedWeather = Entities.getDebug().weather;
checkIntended(
  'SHIPPED: entities weather view re-syncs from the client under the game loop',
  shippedWeather.temperature === 12.5 && shippedWeather.mode === 'LIVE',
  `view temp=${shippedWeather.temperature} mode=${shippedWeather.mode}`,
);
check(
  'diagnostic: shipped weather view now follows the client (no longer the frozen init view)',
  shippedWeather.temperature === 12.5 && shippedWeather.mode === 'LIVE',
  `view temp=${shippedWeather.temperature} mode=${shippedWeather.mode}`,
);
Date.now = realDateNow;

console.log('--- DRIVEN-STATE (Entities.update called per frame, as a loop would) ---');
// A single update(1.0) deterministically fires updateClock:
// clockTimer (<= 1 by construction) minus 1.0 is <= 0, and
// update() resets it to exactly 1 — the cadence phase is
// known from here on.
const t1 = pastNextMinute(realDateNow());
const exp1 = vancouverNow(t1);
Object.assign(client, {
  mode: 'LIVE', temperature: -3, precipitation: 2.4, rain: 2.4,
  weatherCode: 65, wind: 30, stale: false, staleAgeS: null,
  lastAttemptAt: t1, lastError: null,
});
Date.now = () => t1;
Entities.update(1.0, v1State);
const driven1 = Entities.getDebug();
check(
  'DRIVEN: one update() advances the clock across the scripted minute boundary',
  driven1.clock.text === exp1.text && driven1.clock.hour === exp1.hour && driven1.clock.minute === exp1.minute,
  `clock=${driven1.clock.text} expected=${exp1.text}`,
);
check(
  'DRIVEN: update() re-syncs the weather view from the changed client',
  driven1.weather.temperature === -3 && driven1.weather.mode === 'LIVE' && driven1.weather.wind === 30,
  `view temp=${driven1.weather.temperature} mode=${driven1.weather.mode} wind=${driven1.weather.wind}`,
);
check(
  'DRIVEN: re-synced rain factor is the measured normalization (2.4mm / 5 = 0.48)',
  Math.abs(driven1.weather.rain - 0.48) < 1e-9,
  `rain=${driven1.weather.rain}`,
);

// 1 s cadence, exact: after the firing update the timer is
// exactly 1. Sub-second updates must NOT refresh the clock,
// even with the wall clock already a minute further on; the
// update that carries the accumulated dt past 1 s must.
const t2 = t1 + 65000;
const exp2 = vancouverNow(t2);
Date.now = () => t2;
Entities.update(0.016, v1State);
check(
  'DRIVEN: cadence — 0.016 s after a refresh, clock does not advance early',
  Entities.getDebug().clock.text === exp1.text,
  `clock=${Entities.getDebug().clock.text} expected=${exp1.text}`,
);
Entities.update(0.5, v1State);
check(
  'DRIVEN: cadence — 0.516 s accumulated, clock still does not advance early',
  Entities.getDebug().clock.text === exp1.text,
  `clock=${Entities.getDebug().clock.text} expected=${exp1.text}`,
);
Entities.update(0.5, v1State);
check(
  'DRIVEN: cadence — 1.016 s accumulated, clock advances to the new minute',
  Entities.getDebug().clock.text === exp2.text && Entities.getDebug().clock.minute === exp2.minute,
  `clock=${Entities.getDebug().clock.text} expected=${exp2.text}`,
);
Date.now = realDateNow;

console.log(`\nENTITIES-UPDATE ACCEPTANCE: ${checks - failures - expectedRed}/${checks} pass, ${expectedRed} expected-red (shipped wiring), ${failures} unexpected failures`);
if (expectedRed > 0) console.log('SUITE RED BY DESIGN: the SHIPPED-STATE checks flip green when integration wires Entities.update into the loop.');
if (failures > 0 || expectedRed > 0) process.exitCode = 1;
