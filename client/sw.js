const CACHE_VERSION = 'skidz-v1-r15.1';
const CACHE_NAME = `skidz-static-${CACHE_VERSION}`;
const CACHE_PREFIX = 'skidz-static-';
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
  './assets/audio/soundtrack/title.wav',
  './assets/audio/soundtrack/explore.wav',
  './assets/audio/soundtrack/night.wav',
  './assets/audio/soundtrack/chase.wav',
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
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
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

async function staticResponse(request, url, cache) {
  const cached = await cache.match(url.href, { ignoreSearch: true });
  if (cached) return request.headers.has('Range') ? rangeResponse(request, cached) : cached;
  const response = await fetch(request);
  if (!request.headers.has('Range') && response.status === 200 && isCacheableAsset(url) && hasExpectedType(url, response)) {
    await cache.put(url.href, response.clone());
  }
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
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
