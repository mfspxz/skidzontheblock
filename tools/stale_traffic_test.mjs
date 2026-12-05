// STALE-TRAFFIC ACCEPTANCE (Lane A, Wave 14, Unit 2) —
// failing-first spec for the coordinator's integration pass.
//
// v1-entities.js weatherView() (line 47) computes the rain
// factor traffic scales by (updateTraffic: active count
// x (1 + rain x 0.25), speed x (1 - rain x 0.3)). Its
// normalization, lines 54-56, keys on the LIVE mode only:
//
//   rain: weatherClient.mode === 'LIVE'
//     ? Math.max(0.08, Math.min(1, (weatherClient.rain
//         || weatherClient.precipitation || 0) / 5))
//     : weatherClient.cfg.offlineRain,
//
// Under U-020's STALE contract a STALE reading is a REAL
// measurement with its true age labelled — weather.js's own
// survivalEffects() already treats LIVE and STALE alike
// (hasReading = mode LIVE || STALE). The entities view does
// not: identical measured rain under STALE falls back to
// the offline prior (cfg.offlineRain, 0.35), so traffic
// behaves as if it were not raining the measured amount.
//
// Intended behaviour pinned here: given identical measured
// rain, LIVE and STALE produce the SAME traffic scaling,
// differing only in the mode label the HUD shows; OFFLINE
// MODEL keeps the prior. The module exposes no seam for the
// mode predicate (weatherView is internal; the only surface
// is getDebug() after init/syncWeather), so the widened
// behaviour cannot be expressed without editing the module:
// the STALE == LIVE checks below are EXPECTED RED today,
// and the coordinator's edit is the one expression named
// in receipts/STALE-TRAFFIC-ACCEPTANCE-laneA.md — widen
// line 54's predicate to
//   weatherClient.mode === 'LIVE' || weatherClient.mode === 'STALE'
//
// Driving method: the REAL module, booted through main.js
// (boot_test idiom). getDebug().weatherClient is the live
// internal client; the suite assigns weather.js client-state
// fields directly (the exact shape refreshWeather produces,
// incl. the U-020 skidzCache age fields on STALE), pins
// lastAttemptAt so updateWeather's throttle cannot refetch
// over the assigned state, then calls Entities.update() —
// whose syncWeather() recomputes the view — and reads the
// view back through getDebug().weather.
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'stale-traffic-test', maxTouchPoints: 0 }, configurable: true });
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
  console.log(`${ok ? 'PASS' : 'FAIL (EXPECTED RED — normalization not yet widened)'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const { survivalEffects } = await import(new URL('../client/js/weather.js', import.meta.url));
await import(new URL('../client/js/main.js', import.meta.url));
const { Entities } = await import(new URL('../client/js/v1-entities.js', import.meta.url));
const { V1 } = await import(new URL('../client/js/v1.js', import.meta.url));
const v1State = V1.getDebugState().state;
const client = Entities.getDebug().weatherClient;

// Assign a full client state in weather.js's own shape and
// re-derive the entities view through the module's own
// sync path (Entities.update -> syncWeather -> weatherView).
function drive(fields) {
  Object.assign(client, { lastAttemptAt: Date.now(), lastError: null }, fields);
  Entities.update(0.001, v1State);
  return Entities.getDebug().weather;
}
// updateTraffic's scaling, from v1-entities.js updateTraffic:
// active count factor (1 + rain x 0.25); speed factor
// (1 - rain x 0.3) on the non-rush base.
const speedFactor = (rain) => 1 - rain * 0.3;
const activeFactor = (rain) => 1 + rain * 0.25;

const MEASURED = { precipitation: 2.5, rain: 2.5, weatherCode: 65, temperature: 8, wind: 20 };
const EXPECTED_MEASURED_FACTOR = 0.5; // clamp(2.5 / 5, 0.08, 1)

console.log('--- LIVE (baseline: correct today) ---');
const live = drive({ mode: 'LIVE', stale: false, staleAgeS: null, cachedAt: null, ...MEASURED });
check('LIVE: rain factor is the measured normalization (2.5mm / 5 = 0.5)',
  Math.abs(live.rain - EXPECTED_MEASURED_FACTOR) < 1e-9, `rain=${live.rain}`);
check('LIVE: view mode label is LIVE', live.mode === 'LIVE', live.mode);

console.log('--- STALE (identical measured rain, true age labelled) ---');
const stale = drive({ mode: 'STALE', stale: true, staleAgeS: 3600, cachedAt: Date.now() - 3600000, ...MEASURED });
check('STALE: view mode label is STALE (labels differ — intended)',
  stale.mode === 'STALE' && stale.mode !== live.mode, stale.mode);
check('STALE: weather.js survivalEffects already treats STALE as a measured reading',
  survivalEffects(client).rainMm === MEASURED.precipitation && survivalEffects(client).stale === true,
  `rainMm=${survivalEffects(client).rainMm}`);
check('diagnostic: STALE rain factor is now the measured normalization (the bug, fixed, in one number)',
  Math.abs(stale.rain - EXPECTED_MEASURED_FACTOR) < 1e-9,
  `rain=${stale.rain} offlineRain=${client.cfg.offlineRain}`);
checkIntended('STALE == LIVE: identical measured rain yields the identical rain factor',
  Math.abs(stale.rain - live.rain) < 1e-9,
  `stale=${stale.rain} live=${live.rain}`);
checkIntended('STALE == LIVE: traffic speed scaling identical',
  Math.abs(speedFactor(stale.rain) - speedFactor(live.rain)) < 1e-9,
  `stale=${speedFactor(stale.rain)} live=${speedFactor(live.rain)}`);
checkIntended('STALE == LIVE: traffic active-count scaling identical',
  Math.abs(activeFactor(stale.rain) - activeFactor(live.rain)) < 1e-9,
  `stale=${activeFactor(stale.rain)} live=${activeFactor(live.rain)}`);

console.log('--- OFFLINE MODEL (prior preserved, before and after the fix) ---');
const offline = drive({
  mode: 'OFFLINE MODEL', stale: false, staleAgeS: null, cachedAt: null,
  precipitation: 0, rain: client.cfg.offlineRain, weatherCode: null, temperature: null, wind: null,
});
check('OFFLINE MODEL: rain factor stays the offline prior',
  Math.abs(offline.rain - client.cfg.offlineRain) < 1e-9, `rain=${offline.rain}`);
check('OFFLINE MODEL: view mode label is OFFLINE MODEL', offline.mode === 'OFFLINE MODEL', offline.mode);

console.log(`\nSTALE-TRAFFIC ACCEPTANCE: ${checks - failures - expectedRed}/${checks} pass, ${expectedRed} expected-red (STALE widening), ${failures} unexpected failures`);
if (expectedRed > 0) console.log('SUITE RED BY DESIGN: the STALE == LIVE checks flip green when the weatherView() predicate widens to LIVE || STALE (v1-entities.js:54).');
if (failures > 0 || expectedRed > 0) process.exitCode = 1;
