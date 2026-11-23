// WO-004 wiring test (Lane B, Wave 2): v1-entities.js must run on
// weather.js — the entities surface exposes the weather client's
// mode string verbatim ('LIVE' / 'OFFLINE MODEL') and a clock text
// equal to vancouverNow()'s. Boots the real game through main.js
// (same DOM harness as boot_test) and inspects Entities.getDebug().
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

await import(new URL('../client/js/main.js', import.meta.url));
const { Entities } = await import(new URL('../client/js/v1-entities.js', import.meta.url));
const { vancouverNow, survivalEffects } = await import(new URL('../client/js/weather.js', import.meta.url));

function pump(frames) {
  const t0 = Date.now();
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    for (const cb of q) cb(t0 + i * 16.7);
  }
}

pump(180);
// Let the fire-and-forget weather refresh settle, then pump again so
// syncWeather() refreshes the entities view off the settled client.
await new Promise((resolve) => setTimeout(resolve, 50));
pump(30);

const debug = Entities.getDebug();
const before = vancouverNow();
const after = vancouverNow();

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
  "clock text equals vancouverNow()'s text",
  debug.clock.text === before.text || debug.clock.text === after.text,
  `clock=${debug.clock.text} vancouverNow=${after.text}`,
);
check(
  'clock hour/minute match vancouverNow()',
  (debug.clock.hour === before.hour || debug.clock.hour === after.hour)
    && Math.abs(debug.clock.minute - after.minute) <= 1,
  `clock=${debug.clock.hour}:${String(debug.clock.minute).padStart(2, '0')}`,
);
check(
  'no stale inline-weather label survives (LIVE OPEN-METEO is gone)',
  debug.weather.mode !== 'LIVE OPEN-METEO',
);

console.log(`\nWO-004 WIRING ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
