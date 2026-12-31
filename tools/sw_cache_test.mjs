// U-018 acceptance tests for client/sw.js (headless, node).
// Simulates the service-worker lifecycle — install → fetch online →
// fetch offline — against a mock Cache Storage + fetch surface, and
// proves: (1) stale weather is served offline with its age labelled,
// in weather.js's client-state shape; (2) a bundle file is served
// from cache with the network down; (3) with nothing cached, an
// offline weather request fails honestly instead of inventing data;
// (4) the cache version is stamped from client/js/config.js.
import { readFile } from 'node:fs/promises';
import { SW_CACHE } from '../client/js/config.js';
import { weatherUrl } from '../client/js/weather.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

const SCOPE = 'http://localhost:8000/';
const STATIC_NAME = `skidz-static-v${SW_CACHE.version}-nf3`;
const WEATHER_NAME = `skidz-weather-v${SW_CACHE.version}`;
const WEATHER_KEY = new URL(SW_CACHE.weatherKey, SCOPE).href;

// --- mock network ------------------------------------------------------
const network = { down: false, svgBody: '<svg>v1</svg>' };
const liveBody = {
  timezone: 'America/Vancouver',
  current: { time: '2026-11-22T18:45', temperature_2m: 5.3, precipitation: 0.0, rain: 0.0, weather_code: 3, wind_speed_10m: 8.3 },
};
const realFetch = globalThis.fetch;
const bytes = url => readFile(new URL('../client' + (url === SCOPE ? '/index.html' : new URL(url).pathname), import.meta.url));
const originalMain = await bytes(SCOPE + 'js/main.js');
const originalIndex = await bytes(SCOPE + 'index.html');
globalThis.fetch = async (input) => {
  const url = typeof input === 'string' ? input : input.url;
  if (url.endsWith('/js/main.js') && network.badModule) {
    return new Response('<html>error</html>', { headers: { 'Content-Type': 'text/html' } });
  }
  if (url.endsWith('/assets/audio/soundtrack/cash.wav')) throw new TypeError('missing optional asset');
  if (network.down) throw new TypeError('fetch failed (network down)');
  if (url.includes(SW_CACHE.weatherHost)) {
    return new Response(JSON.stringify(liveBody), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  if (url.endsWith('.svg')) {
    return new Response(network.svgBody, { status: 200, headers: { 'Content-Type': 'image/svg+xml' } });
  }
  const ext = url === SCOPE ? 'html' : url.split('.').pop();
  const type = { js: 'text/javascript', css: 'text/css', html: 'text/html',
    json: 'application/json', webmanifest: 'application/manifest+json',
    png: 'image/png', jpg: 'image/jpeg', wav: 'audio/wav' }[ext];
  // Serve actual checked-out game files through the mocked transport.
  const body = ext === 'wav' ? new Uint8Array() : await bytes(url);
  return new Response(body, { status: 200, headers: { 'Content-Type': type || 'text/plain' } });
};

// --- mock Cache Storage --------------------------------------------------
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
  async keys() { return [...this.store.keys()].map(u => new Request(u)); }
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

// --- mock worker global ----------------------------------------------------
const handlers = {};
globalThis.self = {
  addEventListener: (type, fn) => { handlers[type] = fn; },
  location: { origin: new URL(SCOPE).origin },
  registration: { scope: SCOPE },
  clients: { claim: async () => {} },
  skipWaiting: () => { network.claimed = true; },
};

await import('../client/sw.js');
check('sw registers install/activate/fetch handlers',
  typeof handlers.install === 'function' && typeof handlers.activate === 'function' && typeof handlers.fetch === 'function');

function fireFetch(url) {
  let responded = null;
  const event = { request: new Request(url), respondWith: (p) => { responded = p; } };
  handlers.fetch(event);
  return responded; // null = SW passed the request through
}
async function fireLifecycle(type) {
  let pending = null;
  handlers[type]({ waitUntil: (p) => { pending = p; } });
  await pending;
}

// --- install ---------------------------------------------------------------
const previous = 'skidz-static-v5-nf2';
const priorCache = await cacheStorage.open(previous);
await priorCache.put(SCOPE, new Response('previous shell'));
network.badModule = true;
let failedUpdate = false;
try { await fireLifecycle('install'); } catch (_) { failedUpdate = true; }
check('invalid MIME rejects update before activation and preserves the previous shell',
  failedUpdate && !network.claimed && await cacheStorage.has(previous) &&
  await (await priorCache.match(SCOPE)).text() === 'previous shell');
network.badModule = false;
await fireLifecycle('install');
check('a missing optional sound does not block activation', network.claimed);
check('install precaches the shell into the config-stamped static cache',
  cacheStorage.byName.has(STATIC_NAME) && cacheStorage.byName.get(STATIC_NAME).store.size > 10);

// --- offline weather with an empty cache fails honestly --------------------
network.down = true;
let rejected = false;
try { await fireFetch(weatherUrl()); } catch (_e) { rejected = true; }
check('offline weather with nothing cached rejects (no invented data)', rejected);

// --- weather online: live body served, envelope cached ----------------------
network.down = false;
const liveRes = await fireFetch(weatherUrl());
const liveJson = await liveRes.json();
check('weather online serves the live payload', liveRes.status === 200 && liveJson.current.temperature_2m === 5.3 && !liveJson.skidzCache);
const weatherCache = cacheStorage.byName.get(WEATHER_NAME);
check('weather cache exists under the config-stamped name', !!weatherCache);
const envelope = JSON.parse(await (await weatherCache.match(WEATHER_KEY)).text());
check('envelope state uses weather.js client-state shape',
  envelope.state.mode === 'LIVE' && envelope.state.temperature === 5.3 && envelope.state.weatherCode === 3
  && envelope.state.wind === 8.3 && envelope.state.observedAt === '2026-11-22T18:45'
  && typeof envelope.cachedAt === 'number');

// --- age the envelope one hour, cut the network -----------------------------
envelope.cachedAt -= 3600_000;
await weatherCache.put(WEATHER_KEY, new Response(JSON.stringify(envelope), { headers: { 'Content-Type': 'application/json' } }));
network.down = true;
const staleRes = await fireFetch(weatherUrl());
const staleJson = await staleRes.json();
check('offline weather served stale with 200', staleRes.status === 200 && staleJson.current.temperature_2m === 5.3);
check('stale label headers carry the age',
  staleRes.headers.get('X-Skidz-Weather-Stale') === '1'
  && Math.abs(Number(staleRes.headers.get('X-Skidz-Weather-Age-S')) - 3600) <= 2);
check('stale label in body carries the age',
  staleJson.skidzCache && staleJson.skidzCache.stale === true && Math.abs(staleJson.skidzCache.ageS - 3600) <= 2);

// --- bundle file from cache with the network down ---------------------------
const shellRes = await fireFetch(`${SCOPE}js/main.js`);
check('shell bundle file served from cache offline', shellRes && shellRes.status === 200
  && originalMain.equals(new Uint8Array(await shellRes.arrayBuffer())));

let compared = 0;
const script = await readFile(new URL('../client/sw.js', import.meta.url), 'utf8');
const shellList = script.match(/const SHELL = \[([\s\S]*?)\]/)[1];
for (const [, path] of shellList.matchAll(/'\.\/([^']+)'/g)) {
  const url = SCOPE + path;
  const response = await fireFetch(url);
  if (response && response.status === 200 &&
      (await bytes(url)).equals(new Uint8Array(await response.arrayBuffer()))) compared++;
  else check('offline byte mismatch: ' + path, false);
}
check('offline byte-for-byte match for ' + compared + ' startup files', compared > 100);

for (const path of ['js/start-screen.js', 'js/credits.js', 'js/systems/percyphon-wire.js',
  'assets/drive/generated-art.json', 'data/encounters-waves.json', 'data/elevation.json',
  'assets/machine-001/sprite.jpg', 'assets/machine-001/concept-title.png']) {
  const response = await fireFetch(SCOPE + path);
  check('offline cache serves ' + path, response && response.status === 200);
}
const navigation = url => {
  let result = null;
  handlers.fetch({ request: { url, method: 'GET', mode: 'navigate' }, respondWith: p => { result = p; } });
  return result;
};
check('offline root navigation uses the game entry',
  originalIndex.equals(new Uint8Array(await (await navigation(SCOPE + '?demo=mira')).arrayBuffer())));
check('unrelated navigation falls through', navigation(SCOPE + 'credits.html') === null);
network.down = false;
network.badModule = true;
check('an HTML fallback cannot masquerade as a module',
  originalMain.equals(new Uint8Array(await (await fireFetch(SCOPE + 'js/main.js')).arrayBuffer())));
network.badModule = false;

// cacheable asset: online fetch populates, offline fetch serves the cache
network.down = false;
const assetUrl = `${SCOPE}assets/art/characters/hustler/hustler_down_1.svg`;
const assetOnline = await fireFetch(assetUrl);
check('asset online served from network', (await assetOnline.text()) === '<svg>v1</svg>');
network.svgBody = '<svg>v2-must-not-appear</svg>';
network.down = true;
const assetOffline = await fireFetch(assetUrl);
check('asset offline served from cache, not the network', (await assetOffline.text()) === '<svg>v1</svg>');

// --- activate cleans old config versions ------------------------------------
const unrelated = ['other-project', 'skidz-editor-drafts', 'skidz-static-v5-nf1:%2Fother%2F'];
for (const name of unrelated) await cacheStorage.open(name);
await cacheStorage.open('skidz-static-v1');
await cacheStorage.open('skidz-static-v5-nf1');
await fireLifecycle('activate');
const names = await cacheStorage.keys();
check('activate deletes old-version caches, keeps current pair',
  !names.includes(previous) && !names.includes('skidz-static-v5-nf1') && !names.includes('skidz-static-v1') && names.includes(STATIC_NAME) && names.includes(WEATHER_NAME));

check('activation leaves unrelated and other-scope caches untouched', unrelated.every(n => names.includes(n)));

// --- G2: no polling loops in the worker --------------------------------------
const swSource = await readFile(new URL('../client/sw.js', import.meta.url), 'utf8');
check('no timers/polling in sw.js (G2)', !/setInterval|setTimeout/.test(swSource));

globalThis.fetch = realFetch;
console.log(failures === 0 ? 'SW CACHE OK' : `SW CACHE FAILED: ${failures} check(s)`);
process.exit(failures === 0 ? 0 : 1);
