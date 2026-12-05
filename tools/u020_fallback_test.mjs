// U-020 acceptance tests (headless, node), two halves:
//  (1) client/js/weather.js consumes the service worker's stale
//      contract (U-018): a stale-labelled response surfaces mode
//      'STALE' with the true age, never as live; a fresh response is
//      unchanged; a failure with no cache still lands on OFFLINE
//      MODEL.
//  (2) client/sw.js: an HTTP error response (not just a network
//      throw) now falls back to the labelled stale envelope when a
//      reading is cached, and passes through untouched when none is.
import { readFile } from 'node:fs/promises';
import { SW_CACHE } from '../client/js/config.js';
import {
  createWeatherClient, refreshWeather, survivalEffects, weatherUrl, modeText, formatAge,
} from '../client/js/weather.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

const rainBody = {
  timezone: 'America/Vancouver',
  current: { time: '2026-11-23T03:00', temperature_2m: -3, precipitation: 2.4, rain: 2.4, weather_code: 65, wind_speed_10m: 30 },
};
const cachedAtMs = Date.parse('2026-11-23T02:00:00Z');

// --- (1a) a fresh client carries every field, temperature included --------
const pristine = createWeatherClient();
check('fresh client initializes temperature/precipitation/wind to null/0',
  pristine.temperature === null && pristine.precipitation === 0 && pristine.wind === null
  && pristine.stale === false && pristine.staleAgeS === null && pristine.cachedAt === null);

// --- (1b) stale via the skidzCache body field (headers absent) -----------
const staleBodyFetch = async () => ({
  ok: true, status: 200,
  json: async () => ({
    ...rainBody,
    skidzCache: { stale: true, cachedAt: cachedAtMs, ageS: 3600, observedAt: '2026-11-23T03:00' },
  }),
});
const stale = createWeatherClient();
await refreshWeather(stale, staleBodyFetch);
check('stale body field → mode STALE, not LIVE', stale.mode === 'STALE' && stale.stale === true);
check('stale age is the SW true age, verbatim', stale.staleAgeS === 3600 && stale.cachedAt === cachedAtMs);
check('stale reading still parses as a real reading', stale.temperature === -3 && stale.weatherCode === 65);
check('mode text names stale + age', modeText(stale) === 'STALE 1.0H OLD');
const sfx = survivalEffects(stale);
check('stale effects use the measured rain (not the offline prior)',
  sfx.raining === true && sfx.rainMm === 2.4 && sfx.wetRate > 0.5 && sfx.cold === true);
check('stale effects expose stale + age', sfx.mode === 'STALE' && sfx.stale === true && sfx.staleAgeS === 3600);

// --- (1b) stale via headers only (no body field) ---------------------------
const headerFetch = async () => ({
  ok: true, status: 200,
  headers: new Headers({ 'X-Skidz-Weather-Stale': '1', 'X-Skidz-Weather-Age-S': '2700' }),
  json: async () => rainBody,
});
const headerStale = createWeatherClient();
await refreshWeather(headerStale, headerFetch);
check('stale headers alone → mode STALE with header age',
  headerStale.mode === 'STALE' && headerStale.staleAgeS === 2700 && headerStale.cachedAt === null);
check('mode text: 2700s reads 45M OLD', modeText(headerStale) === 'STALE 45M OLD');

// --- (1c) fresh response unchanged -----------------------------------------
const fresh = createWeatherClient();
await refreshWeather(fresh, async () => ({ ok: true, status: 200, json: async () => rainBody }));
check('fresh response → LIVE, stale fields clear',
  fresh.mode === 'LIVE' && fresh.stale === false && fresh.staleAgeS === null && fresh.cachedAt === null);
check('mode text passes LIVE through verbatim', modeText(fresh) === 'LIVE');
check('fresh effects carry no stale flag', survivalEffects(fresh).stale === false);

// --- (1d) failure with no cache still lands on OFFLINE MODEL ---------------
await refreshWeather(stale, async () => { throw new Error('network down'); });
check('failure after stale → OFFLINE MODEL, stale cleared',
  stale.mode === 'OFFLINE MODEL' && stale.stale === false && stale.staleAgeS === null);
check('mode text passes OFFLINE MODEL through verbatim', modeText(stale) === 'OFFLINE MODEL');

// --- (1e) formatAge never understates ---------------------------------------
check('formatAge: exact seconds, minutes/hours round up',
  formatAge(0) === '0S' && formatAge(59) === '59S' && formatAge(61) === '2M'
  && formatAge(3599) === '60M' && formatAge(3600) === '1.0H' && formatAge(null) === 'UNKNOWN AGE');

// --- (2) sw.js: HTTP-error fallback -----------------------------------------
const SCOPE = 'http://localhost:8000/';
const WEATHER_NAME = `skidz-weather-v${SW_CACHE.version}`;
const network = { mode: 'live' }; // 'live' | 'http-error' | 'down'
const realFetch = globalThis.fetch;
globalThis.fetch = async (input) => {
  const url = typeof input === 'string' ? input : input.url;
  if (network.mode === 'down') throw new TypeError('fetch failed (network down)');
  if (url.includes(SW_CACHE.weatherHost)) {
    if (network.mode === 'http-error') {
      return new Response('upstream broken', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    }
    return new Response(JSON.stringify(rainBody), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response(`BODY ${url}`, { status: 200, headers: { 'Content-Type': 'text/plain' } });
};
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
  return responded;
}

// Seed the weather cache through a live fetch, then break the API
// with an HTTP 503 (network reachable, upstream dead).
const seedRes = await fireFetch(weatherUrl());
check('sw: live weather seeds the cache', seedRes.status === 200 && cacheStorage.byName.has(WEATHER_NAME));
network.mode = 'http-error';
const httpStaleRes = await fireFetch(weatherUrl());
const httpStaleJson = await httpStaleRes.json();
check('sw: HTTP 503 with a cached reading → stale envelope served',
  httpStaleRes.status === 200 && httpStaleRes.headers.get('X-Skidz-Weather-Stale') === '1'
  && httpStaleJson.skidzCache && httpStaleJson.skidzCache.stale === true
  && httpStaleJson.current.temperature_2m === -3);
// Empty the weather cache: the same 503 must pass through untouched.
await cacheStorage.delete(WEATHER_NAME);
const passthrough = await fireFetch(weatherUrl());
check('sw: HTTP 503 with nothing cached passes through (no invented weather)',
  passthrough.status === 503 && (await passthrough.text()) === 'upstream broken');

const swSource = await readFile(new URL('../client/sw.js', import.meta.url), 'utf8');
check('sw: still no timers/polling (G2)', !/setInterval|setTimeout/.test(swSource));

globalThis.fetch = realFetch;
console.log(failures ? `U-020 FALLBACK FAIL: ${failures}` : 'U-020 FALLBACK OK');
process.exitCode = failures ? 1 : 0;
