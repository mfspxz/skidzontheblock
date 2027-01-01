// U-025 acceptance tests — OFFLINE FALLBACK CHAIN
// (production package U-025; files: client/sw.js,
// client/js/config.js; deps U-021 U-022 U-023 U-024; test:
// simulate complete network loss and verify the game
// continues with cached world state and local saves).
//
// One chain, composed from the REAL surfaces, every
// degradation LABELLED:
//   service worker (U-018) → weather.js stale contract
//   (U-020) → U-022 local save → transit simulation label →
//   WO-102 sync offline queue → day.js Vancouver clock.
// An unlabelled silent fallback anywhere is a failure.
//
// Section A re-pins the U-024 WEATHER CACHE LAYER contract
// end to end (build: U-018's SW envelope + U-020's client
// consumption): network-first, stale served with its true
// age, empty cache answers honestly. Section B cuts the
// network completely and walks the chain.
//
// DOM stubs first (player.js's import chain — the
// save_schema_test.mjs pattern); modules import dynamically.
import { deepStrictEqual } from 'node:assert';
import { readFile } from 'node:fs/promises';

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
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'offline-chain-test', maxTouchPoints: 0 }, configurable: true });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const { SW_CACHE } = await import('../client/js/config.js');
const {
  createWeatherClient, refreshWeather, survivalEffects, weatherUrl, modeText, vancouverNow,
} = await import('../client/js/weather.js');
const { createDayCycle } = await import('../client/js/systems/day.js');
const { createTransitClient, refreshTransit, updateTransit, statusLine } = await import('../client/js/transit.js');
const { generateIdentity, createSyncClient } = await import('../client/js/systems/sync.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { createMemoryStorage } = await import('../client/js/replay.js');
const { savePlayerState, loadPlayerState, normalizePlayerState } = await import('../client/js/player.js');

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
  };
}
function vancouverMs(year, month, day, hourFloat) {
  const probe = Date.UTC(year, month - 1, day);
  let ms = probe + Math.round((hourFloat - vancouverNow(probe).hourFloat) * 3600000);
  const r = vancouverNow(ms);
  const dayDiff = (Date.UTC(year, month - 1, day) - Date.UTC(r.year, r.month - 1, r.day)) / 86400000;
  ms += dayDiff * 86400000;
  return ms;
}

// --- the switchable network ---------------------------------------------
const SCOPE = 'http://localhost:8000/';
const STATIC_NAME = `skidz-static-v${SW_CACHE.version}-nf4`;
const WEATHER_NAME = `skidz-weather-v${SW_CACHE.version}`;
const WEATHER_KEY = new URL(SW_CACHE.weatherKey, SCOPE).href;
const network = { down: false, temp: 5.3 };
const liveBody = () => ({
  timezone: 'America/Vancouver',
  current: {
    time: '2026-11-23T03:00', temperature_2m: network.temp,
    precipitation: 2.4, rain: 2.4, weather_code: 65, wind_speed_10m: 30,
  },
});
globalThis.fetch = async (input) => {
  const url = typeof input === 'string' ? input : input.url;
  if (network.down) throw new TypeError('fetch failed (network down)');
  if (url.includes(SW_CACHE.weatherHost)) {
    return new Response(JSON.stringify(liveBody()), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  if (url.endsWith('.svg')) {
    return new Response('<svg>v1</svg>', { status: 200, headers: { 'Content-Type': 'image/svg+xml' } });
  }
  const ext = url === SCOPE ? 'html' : url.split('.').pop();
  const type = { js: 'text/javascript', css: 'text/css', html: 'text/html',
    json: 'application/json', webmanifest: 'application/manifest+json',
    png: 'image/png', jpg: 'image/jpeg', wav: 'audio/wav' }[ext];
  const body = ext === 'json' || ext === 'webmanifest' ? '{}' : `BODY ${url}`;
  return new Response(body, { status: 200, headers: { 'Content-Type': type || 'text/plain' } });
};

// --- mock Cache Storage + worker global (sw_cache_test pattern) ----------
class MockCache {
  constructor() { this.store = new Map(); }
  async match(key) {
    const hit = this.store.get(typeof key === 'string' ? key : key.url);
    return hit ? hit.clone() : undefined;
  }
  async put(key, response) { this.store.set(typeof key === 'string' ? key : key.url, response.clone()); }
  async addAll(urls) {
    for (const u of urls) {
      const res = await globalThis.fetch(u);
      if (!res.ok) throw new Error(`addAll failed for ${u}`);
      await this.put(u, res);
    }
  }
  async delete(key) { return this.store.delete(typeof key === 'string' ? key : key.url); }
  async keys() { return [...this.store.keys()].map((u) => new Request(u)); }
}
const cacheStorage = {
  byName: new Map(),
  async open(name) {
    if (!this.byName.has(name)) this.byName.set(name, new MockCache());
    return this.byName.get(name);
  },
  async keys() { return [...this.byName.keys()]; },
  async delete(name) { return this.byName.delete(name); },
  async has(name) { return this.byName.has(name); },
};
globalThis.caches = cacheStorage;
const handlers = {};
globalThis.self = {
  addEventListener: (type, fn) => { handlers[type] = fn; },
  location: { origin: new URL(SCOPE).origin },
  registration: { scope: SCOPE },
  clients: { claim: async () => {} },
  skipWaiting: () => {},
};
await import('../client/sw.js');
function fireFetch(url) {
  let responded = null;
  handlers.fetch({ request: new Request(url), respondWith: (p) => { responded = p; } });
  return responded; // null = the SW passed the request through
}
// The page's fetch, as a browser would route it: through the
// SW first, out to the network only when the SW passes through.
async function pageFetch(url) {
  const responded = fireFetch(url);
  if (responded) return responded;
  return globalThis.fetch(url);
}
async function fireLifecycle(type) {
  let pending = null;
  handlers[type]({ waitUntil: (p) => { pending = p; } });
  await pending;
}

// The one weather client for the whole chain (pinned refresh:
// the chain drives refreshes explicitly, never by throttle).
const weather = createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER });

// =====================================================================
// Section A — U-024 WEATHER CACHE LAYER, re-pinned end to end.
// Build: U-018 (SW envelope, network-first) + U-020 (client
// consumes the stale contract). This section is its acceptance.
// =====================================================================
console.log('--- U-024 weather cache layer ---');
await fireLifecycle('install');
check('U-024: install precaches the shell into the config-stamped cache',
  cacheStorage.byName.has(STATIC_NAME) && cacheStorage.byName.get(STATIC_NAME).store.size > 10);

network.down = true;
let rejected = false;
try { await fireFetch(weatherUrl()); } catch (_e) { rejected = true; }
check('U-024: offline weather with an empty cache rejects — no invented data', rejected);
await refreshWeather(weather, pageFetch);
check('U-024: empty-cache failure lands on the labelled OFFLINE MODEL',
  weather.mode === 'OFFLINE MODEL' && modeText(weather) === 'OFFLINE MODEL');

network.down = false;
await refreshWeather(weather, pageFetch);
check('U-024: online fetch serves LIVE and seeds the cache envelope',
  weather.mode === 'LIVE' && weather.temperature === 5.3 && cacheStorage.byName.has(WEATHER_NAME));
network.temp = 9.9;
await refreshWeather(weather, pageFetch);
const envelope1 = JSON.parse(await (await cacheStorage.byName.get(WEATHER_NAME).match(WEATHER_KEY)).text());
check('U-024: network-first — a fresher reading beats and replaces the cache',
  weather.temperature === 9.9 && envelope1.state.temperature === 9.9);

// Age the cached reading one hour; its true age must ride along.
envelope1.cachedAt -= 3600000;
await cacheStorage.byName.get(WEATHER_NAME).put(
  WEATHER_KEY, new Response(JSON.stringify(envelope1), { headers: { 'Content-Type': 'application/json' } }),
);

// =====================================================================
// Section B — U-025: COMPLETE network loss. The game continues,
// every degradation labelled.
// =====================================================================
console.log('--- U-025 offline fallback chain ---');
network.down = true;

const shellRes = await fireFetch(`${SCOPE}js/main.js`);
check('chain: the shell bundle is served from cache with the network down',
  shellRes && shellRes.status === 200 && (await shellRes.text()) === `BODY ${SCOPE}js/main.js`);

await refreshWeather(weather, pageFetch);
check('chain: weather degrades to STALE, labelled, never dressed as live',
  weather.mode === 'STALE' && weather.stale === true && modeText(weather).startsWith('STALE ')
  && modeText(weather).endsWith(' OLD'));
check('chain: the stale age is the true age (~1h, never understated)',
  weather.staleAgeS >= 3595 && weather.staleAgeS <= 3700);
const fx = survivalEffects(weather);
check('chain: survival drinks the measured stale rain, flagged stale',
  fx.mode === 'STALE' && fx.stale === true && fx.rainMm === 2.4 && fx.raining === true);

const saveStorage = memStorage();
const state = {
  position: { x: 7180, y: 2811 },
  facing: 'left',
  status: { health: 76, sanity: 88, sleep: 41, battery: 63 },
  inventory: { cash: 488, items: [{ id: 'side', count: 3 }] },
};
savePlayerState(saveStorage, state, { now: vancouverMs(2026, 11, 23, 3) });
const loaded = loadPlayerState(saveStorage);
check('chain: the U-022 local save loads offline, deep-equal',
  loaded && deepEq(loaded.state, normalizePlayerState(state)));

const transit = createTransitClient({
  simRoutes: [{ id: '20', path: [{ x: 0, y: 0, stop: 'start' }, { x: 800, y: 0, stop: 'end' }] }],
});
await refreshTransit(transit, async () => { throw new TypeError('fetch failed (network down)'); });
check('chain: transit degrades to the labelled simulation',
  transit.mode === 'simulation' && statusLine(transit) === 'SIMULATED TRANSIT — repeater: unreachable');
const frame = updateTransit(transit, 1, Date.now());
check('chain: simulated vehicles roll, every one flagged simulated in the data',
  frame.vehicles.length > 0 && frame.vehicles.every((v) => v.simulated === true)
  && frame.label === statusLine(transit));

const made = await generateIdentity();
check('chain: a WO-102 identity generates offline (WebCrypto is local)', made.ok === true);
const governor = createGovernor();
const syncClient = createSyncClient({
  identity: made.identity,
  governor,
  transport: async () => { throw new Error('link down'); },
  storage: createMemoryStorage(),
});
const p1 = syncClient.propose({ type: 'rep-grant', amount: 30, source: 'offline-chain' });
const p2 = syncClient.propose({ type: 'cash-handled', amount: 488, source: 'offline-chain' });
check('chain: offline proposals apply locally and queue without erroring the caller',
  p1.ok && p1.queued && p2.ok && p2.queued && syncClient.status().pending === 2);
const syncResult = await syncClient.sync();
check('chain: sync under total loss reports offline, queue intact, nothing settled silently',
  syncResult.ok === false && syncResult.code === 'offline' && syncResult.pending === 2
  && syncClient.status().pending === 2);
check('chain: the local governor holds the provisional totals (rep 30, cash 488)',
  governor.totals().rep === 30 && governor.totals().cashHandled === 488);

const day = createDayCycle({ weatherClient: weather });
const nightMs = vancouverMs(2026, 11, 23, 3);
day.update(nightMs);
check('chain: the day cycle keeps Vancouver time from the platform tz, offline',
  day.snapshot().text === '03:00' && day.dayKey() === '2026-11-22'
  && day.snapshot().now.hourFloat === vancouverNow(nightMs).hourFloat);
check('chain: the day snapshot carries the stale-weather label through',
  day.snapshot().weatherMode === 'STALE' && day.snapshot().weatherPhase === 'rain');

// The label audit: under total loss, no surface claims to be live.
check('label audit: weather, transit, and sync all name their degradation',
  modeText(weather) !== 'LIVE' && statusLine(transit).startsWith('SIMULATED TRANSIT')
  && syncResult.code === 'offline' && !statusLine(transit).includes('GTFS-RT via repeater'));

const swSource = await readFile(new URL('../client/sw.js', import.meta.url), 'utf8');
const daySource = await readFile(new URL('../client/js/systems/day.js', import.meta.url), 'utf8');
check('chain: no timers/polling anywhere in the chain (G2)',
  !/setInterval|setTimeout/.test(swSource) && !/setInterval|setTimeout/.test(daySource));

console.log(failures === 0 ? `OFFLINE CHAIN OK: ${checks} checks, ALL PASS` : `OFFLINE CHAIN FAIL: ${failures}/${checks} failed`);
process.exitCode = failures === 0 ? 0 : 1;
