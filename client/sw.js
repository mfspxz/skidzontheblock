// SkidZ service worker.
//
// Static shell cache: imported with the Kimi baseline (U-002b).
// DEPLOY-V16: NETWORK-FIRST for the shell (modules, html, css,
// manifest) and for assets — a returning browser always gets the
// NEW build; the cache is only an offline/failure fallback. The
// old cache-first shell caused mixed-version module graphs and
// black-screen boots (receipts/DEPLOY-V15.md). SW_REV bumps the
// cache name independently of js/config.js so every old precache
// is purged on activate even when SW_CACHE.version is unchanged.
//
// Weather cache (U-018): the cache version is stamped from
// client/js/config.js (SW_CACHE) — bump it there to invalidate every
// SW cache here. The SW intercepts the Open-Meteo forecast calls
// weather.js makes, keeps the last good response as an envelope whose
// `state` snapshot uses weather.js's own client-state shape, and
// during a network outage serves that stale weather back with its age
// labelled (X-Skidz-Weather-Stale / X-Skidz-Weather-Age-S headers and
// a `skidzCache` field in the body). An HTTP error response falls
// back the same way (U-020). If nothing is cached the request
// fails honestly and the page's own OFFLINE MODEL takes over.
//
// No polling loops (G2): caches update on fetch events and on the
// page's own throttled refresh only. Nothing here runs on a timer.
import { SW_CACHE } from './js/config.js';

const SW_REV = 'nf1'; // DEPLOY-V16: network-first revision; bump to abandon old precaches.
const CACHE_NAME = `skidz-static-v${SW_CACHE.version}-${SW_REV}`;
const WEATHER_CACHE_NAME = `skidz-weather-v${SW_CACHE.version}`;
const CACHE_PREFIX = 'skidz-';
const CURRENT_CACHES = new Set([CACHE_NAME, WEATHER_CACHE_NAME]);
const WEATHER_KEY = new URL(SW_CACHE.weatherKey, self.registration.scope).href;
const ASSET_ROOT = new URL('assets/', self.registration.scope).href;
const OFFLINE_PAGE = new URL('index.html', self.registration.scope).href;

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css',
  './js/main.js',
  './js/config.js',
  './js/input.js',
  './js/map.js',
  './js/player.js',
  './js/ui.js',
  './js/audio.js',
  './js/v1.js',
  './js/v1-entities.js',
  './js/v1-spray.js',
  './js/v1-test.js',
  './js/minigames-extra.js',
  './js/dtes-places.js',
  './js/dtes-geometry.js',
  './assets/art/characters/hustler/hustler_down_0.svg',
  './assets/art/characters/delivery_transit/transit_passenger_rain.svg',
  './assets/art/characters/delivery_transit/transit_passenger_commercial.svg',
  './assets/art/characters/delivery_transit/delivery_worker_cedar.svg',
  './assets/art/characters/delivery_transit/delivery_worker_rush.svg',
  './assets/benchmark/player.svg',
  './assets/benchmark/player.png',
  './assets/audio/soundtrack/cash.wav',
  './assets/audio/soundtrack/success.wav',
  './assets/audio/soundtrack/warning.wav',
  './assets/audio/soundtrack/click.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_000.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_001.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_004.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_005.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_010.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_011.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_013.wav',
  './assets/audio/voice/the_twenty_dollar_emergency_016.wav',
  './assets/audio/voice/the_last_train_to_thursday_000.wav',
  './assets/audio/voice/the_last_train_to_thursday_021.wav',
  './assets/audio/voice/the_last_train_to_thursday_027.wav',
].map(path => new URL(path, self.registration.scope).href);
const SHELL_SET = new Set(SHELL);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    // DEPLOY-V15 (black-screen fix): activate immediately, never
    // wait for every old client to close. A waiting worker leaves
    // the OLD worker in control, and the old worker serves its
    // precached shell cache-first while non-shell modules arrive
    // fresh from the network — a mixed-version module graph whose
    // first cross-version import kills the game's boot and paints
    // the canvas black (v13.1 -> v14, receipts/DEPLOY-V15.md).
    // The activate handler below purges the old caches and claims
    // clients, so activation is the consistency point.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && !CURRENT_CACHES.has(name))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function isCacheableAsset(url) {
  return url.href.startsWith(ASSET_ROOT) && /\.(?:png|svg|wav)$/i.test(url.pathname);
}

function hasExpectedType(url, response) {
  const type = response.headers.get('Content-Type') || '';
  if (/\.svg$/i.test(url.pathname)) return /image\/svg\+xml/i.test(type);
  if (/\.png$/i.test(url.pathname)) return /image\/png/i.test(type);
  if (/\.wav$/i.test(url.pathname)) return /^(?:audio\/|application\/octet-stream)/i.test(type);
  return false;
}

async function rangeResponse(request, response) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!match) return response;
  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  let start;
  let end;
  if (!match[1] && match[2]) {
    const suffix = Number(match[2]);
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1] || 0);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= size || end < start) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  const length = end - start + 1;
  return new Response(buffer.slice(start, end + 1), {
    status: 206,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Length': String(length),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
    },
  });
}

// Network-first: the fresh build always wins when the network
// answers; the precache is only a fallback for outage/HTTP failure
// (range requests against the fallback keep their old semantics).
async function staticResponse(request, url, cache) {
  const cachedFallback = async () => {
    const cached = await cache.match(url.href, { ignoreSearch: true });
    if (!cached) return null;
    return request.headers.has('Range') ? rangeResponse(request, cached) : cached;
  };
  let response;
  try {
    response = await fetch(request);
  } catch (networkError) {
    const cached = await cachedFallback();
    if (cached) return cached;
    throw networkError;
  }
  if (!response.ok) {
    const cached = await cachedFallback();
    return cached || response;
  }
  if (!request.headers.has('Range') && response.status === 200 &&
      (SHELL_SET.has(url.href) || (isCacheableAsset(url) && hasExpectedType(url, response)))) {
    await cache.put(url.href, response.clone());
  }
  return response;
}

// ---------------------------------------------------------------------
// Weather (U-018) — last-known Open-Meteo response, served stale with
// its age labelled when the network is down.
// ---------------------------------------------------------------------

function isWeatherRequest(url) {
  return url.hostname === SW_CACHE.weatherHost && url.pathname.startsWith(SW_CACHE.weatherPath);
}

// Map an Open-Meteo payload onto weather.js's client-state shape
// (createWeatherClient's fields) — the snapshot stored in the envelope.
function weatherStateFrom(body) {
  const cur = (body && body.current) || {};
  return {
    mode: 'LIVE',
    temperature: cur.temperature_2m ?? null,
    precipitation: cur.precipitation ?? 0,
    rain: cur.rain ?? 0,
    weatherCode: cur.weather_code ?? null,
    wind: cur.wind_speed_10m ?? null,
    observedAt: cur.time ?? null,
  };
}

// Serve the cached envelope as a stale response with its true age
// labelled, or null when nothing is cached.
async function staleFromCache(cache) {
  const hit = await cache.match(WEATHER_KEY);
  if (!hit) return null;
  const envelope = await hit.json();
  const ageS = Math.max(0, Math.round((Date.now() - envelope.cachedAt) / 1000));
  const body = {
    ...envelope.body,
    skidzCache: {
      stale: true,
      cachedAt: envelope.cachedAt,
      ageS,
      observedAt: envelope.state ? envelope.state.observedAt : null,
    },
  };
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'X-Skidz-Weather-Stale': '1',
      'X-Skidz-Weather-Age-S': String(ageS),
    },
  });
}

async function weatherResponse(request) {
  const cache = await caches.open(WEATHER_CACHE_NAME);
  let response;
  try {
    response = await fetch(request);
  } catch (networkError) {
    const stale = await staleFromCache(cache);
    if (stale) return stale;
    throw networkError; // nothing cached: fail honestly
  }
  if (!response.ok) {
    // U-020: an HTTP failure (API outage, captive portal) with a
    // cached reading falls back to the labelled stale envelope,
    // exactly like a network throw. With nothing cached, the error
    // response passes through untouched and the page's own OFFLINE
    // MODEL takes over — the SW still invents no weather.
    const stale = await staleFromCache(cache);
    if (stale) return stale;
    return response;
  }
  if (response.ok) {
    try {
      const body = await response.clone().json();
      const envelope = {
        v: 1,
        cachedAt: Date.now(),
        url: request.url,
        state: weatherStateFrom(body),
        body,
      };
      await cache.put(WEATHER_KEY, new Response(JSON.stringify(envelope), {
        headers: { 'Content-Type': 'application/json' },
      }));
    } catch (_parseError) {
      // Unparseable payload: serve it untouched, cache nothing.
    }
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (isWeatherRequest(url)) {
    event.respondWith(weatherResponse(request));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch (_error) {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(OFFLINE_PAGE);
        return cached || Response.error();
      }
    })());
    return;
  }

  if (!SHELL_SET.has(url.href) && !isCacheableAsset(url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return staticResponse(request, url, cache);
  })());
});
