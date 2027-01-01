// SkidZ service worker.
//
// Static shell cache: imported with the Kimi baseline (U-002b).
// DEPLOY-V16: NETWORK-FIRST for the shell (modules, html, css,
// manifest) and for assets — a returning browser always gets the
// NEW build; the cache is only an offline/failure fallback. The
// old cache-first shell caused mixed-version module graphs and
// black-screen boots (receipts/DEPLOY-V15.md). SW_REV bumps the
// cache name independently of js/config.js. Activation retires only
// recognized predecessors in this scope.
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

// Increment SW_REV for every shell release, even when the list of URLs stays the same.
const SW_REV = 'nf6';
const scope = new URL(self.registration.scope);
const scopeSuffix = scope.pathname === '/' ? '' : ':' + encodeURIComponent(scope.pathname);
const CACHE_NAME = `skidz-static-v${SW_CACHE.version}-${SW_REV}${scopeSuffix}`;
const WEATHER_CACHE_NAME = `skidz-weather-v${SW_CACHE.version}${scopeSuffix}`;
// Retire only known predecessor caches for THIS registration. Other apps
// on this origin can also use Cache Storage, including names starting skidz-.
const retired = new Set(['skidz-static-v5-nf1' + scopeSuffix, 'skidz-static-v5-nf2' + scopeSuffix, 'skidz-static-v5-nf3' + scopeSuffix, 'skidz-static-v5-nf4' + scopeSuffix, 'skidz-static-v5-nf5' + scopeSuffix]);
if (!scopeSuffix) {
  for (let v = 1; v <= 5; v++) retired.add('skidz-static-v' + v);
}
const WEATHER_KEY = new URL(SW_CACHE.weatherKey, self.registration.scope).href;
const ASSET_ROOT = new URL('assets/', self.registration.scope).href;
const OFFLINE_PAGE = new URL('index.html', self.registration.scope).href;

// Complete game startup graph. tools/sw_guard_test.mjs checks closure against
// the document, its entry points, the JS imports and the JSON dependencies.
const SHELL = [
  './assets/drive/generated-art.json',
  './css/morph.css',
  './data/bus-timetables.json',
  './data/bathhouse.json',
  './data/city-records.json',
  './data/corners.json',
  './data/dial.json',
  './data/dialogue-street.json',
  './data/elevation.json',
  './data/encounters-waves.json',
  './data/furniture.json',
  './data/hauntings-curated.json',
  './data/lonsdale.json',
  './data/manual-index.json',
  './data/merch-block.json',
  './data/missions/v1-missions.json',
  './data/npc-routines.json',
  './data/population-density.json',
  './data/sewers.json',
  './data/street-life.json',
  './data/teamjerks.json',
  './data/train-yards.json',
  './data/washrooms.json',
  './data/waterfront.json',
  './index.html',
  './js/art-boards.js',
  './js/systems/art-desk.js',
  './js/systems/sparkle-pony.js',
  './js/art-runtime.js',
  './js/assets.js',
  './js/audio.js',
  './js/buff.js',
  './js/building-art.js',
  './js/bus-schedule.js',
  './js/bus-timetable.js',
  './js/config.js',
  './js/compat.js',
  './js/credits.js',
  './js/dawn.js',
  './js/depot.js',
  './js/dtes-geometry.js',
  './js/dtes-places.js',
  './js/elevation.js',
  './js/gta2-drive.js',
  './js/input.js',
  './js/jobs.js',
  './js/juice.js',
  './js/landmarks.js',
  './js/main.js',
  './js/map-west.js',
  './js/map.js',
  './js/minigames-extra.js',
  './js/minigames.js',
  './js/npc-exchange.js',
  './js/npc.js',
  './js/parks.js',
  './js/player.js',
  './js/rag.js',
  './js/replay.js',
  './js/select.js',
  './js/sleep.js',
  './js/stain.js',
  './js/start-screen.js',
  './js/suite-nav.js',
  './js/survival.js',
  './js/systems/adapter.js',
  './js/systems/appearance.js',
  './js/systems/bathhouse.js',
  './js/systems/bus.js',
  './js/systems/character.js',
  './js/systems/charactergen.js',
  './js/systems/cityrecords.js',
  './js/systems/cognition.js',
  './js/systems/day.js',
  './js/systems/dealing.js',
  './js/systems/density.js',
  './js/systems/dial.js',
  './js/systems/dialogue.js',
  './js/systems/dials.js',
  './js/systems/economy.js',
  './js/systems/effects.js',
  './js/systems/episodes.js',
  './js/systems/factions.js',
  './js/systems/federation.js',
  './js/systems/furniture.js',
  './js/systems/gender.js',
  './js/systems/governor.js',
  './js/systems/haunting.js',
  './js/systems/lonsdale.js',
  './js/systems/manuals.js',
  './js/systems/notes-grammar.js',
  './js/systems/papers.js',
  './js/systems/party.js',
  './js/systems/night-bus-cast.js',
  './js/systems/night-bus-people.js',
  './js/systems/night-bus-roster.js',
  './js/systems/night-bus-visit.js',
  './js/systems/night-bus-weather.js',
  './js/systems/night-bus.js',
  './data/ckdog-ontology.json',
  './data/genesis-live.json',
  './js/systems/ckdog.js',
  './js/systems/percyphon-live.js',
  './js/systems/resident-render.js',
  './js/systems/percyphon-wire.js',
  './js/systems/pigs.js',
  './js/systems/port.js',
  './js/systems/quests.js',
  './js/systems/save.js',
  './js/systems/sewers.js',
  './js/systems/spritegen.js',
  './js/systems/stealth.js',
  './js/systems/store-catalog.js',
  './js/systems/store.js',
  './js/systems/streetlife.js',
  './js/systems/sync.js',
  './js/systems/teamjerks.js',
  './js/systems/traffic-paint.js',
  './js/systems/trainyards.js',
  './js/systems/travel.js',
  './js/systems/trust.js',
  './js/systems/walls.js',
  './js/systems/washrooms.js',
  './js/systems/waterfront.js',
  './js/systems/witness.js',
  './js/systems/zone-net.js',
  './js/topo.js',
  './js/transit.js',
  './js/transitions.js',
  './js/ui.js',
  './js/v1-corners.js',
  './js/v1-economy.js',
  './js/v1-entities.js',
  './js/v1-merch.js',
  './js/v1-rides.js',
  './js/v1-secret.js',
  './js/v1-spray.js',
  './js/v1-sros.js',
  './js/v1.js',
  './js/weather.js',
  './manifest.webmanifest',
  './style.css',
].map(path => new URL(path, scope).href);
const SHELL_SET = new Set(SHELL);

// These have runtime fallbacks. A lost image or voice line must never veto
// an otherwise usable update.
const OPTIONAL = [
  './assets/machine-001/sprite.jpg',
  './assets/machine-001/concept-title.png',
  './assets/brand/skidz-wordmark.png',
  './js/v1-test.js',
  './data/sros.json',
  './data/rag/issue-001.json',
  './assets/benchmark/player.png',
  './assets/buildings/bsf_0.png',
  './assets/buildings/bsf_1.png',
  './assets/buildings/bsf_2.png',
  './assets/buildings/bsf_3.png',
  './assets/buildings/bsf_4.png',
  './assets/buildings/bsf_5.png',
  './assets/sprites/npc_00.png',
  './assets/sprites/npc_01.png',
  './assets/sprites/npc_02.png',
  './assets/sprites/npc_03.png',
  './assets/sprites/npc_04.png',
  './assets/sprites/npc_05.png',
  './assets/sprites/npc_06.png',
  './assets/sprites/npc_07.png',
  './assets/sprites/npc_08.png',
  './assets/sprites/npc_09.png',
  './assets/sprites/npc_10.png',
  './assets/sprites/npc_11.png',
  './assets/sprites/npc_12.png',
  './assets/sprites/npc_13.png',
  './assets/sprites/player_down_0.png',
  './assets/sprites/player_down_1.png',
  './assets/sprites/player_left_0.png',
  './assets/sprites/player_left_1.png',
  './assets/sprites/player_right_0.png',
  './assets/sprites/player_right_1.png',
  './assets/sprites/player_up_0.png',
  './assets/sprites/player_up_1.png',
  './assets/tiles/gta_asphalt_15.png',
  './assets/tiles/gta_asphalt_24.png',
  './assets/tiles/gta_asphalt_25.png',
  './assets/tiles/gta_asphalt_4.png',
  './assets/tiles/gta_fac_00.png',
  './assets/tiles/gta_fac_01.png',
  './assets/tiles/gta_fac_02.png',
  './assets/tiles/gta_fac_03.png',
  './assets/tiles/gta_fac_04.png',
  './assets/tiles/gta_fac_05.png',
  './assets/tiles/gta_fac_06.png',
  './assets/tiles/gta_fac_07.png',
  './assets/tiles/gta_fac_08.png',
  './assets/tiles/gta_fac_09.png',
  './assets/tiles/gta_fac_10.png',
  './assets/tiles/gta_fac_11.png',
  './assets/tiles/gta_grass_608.png',
  './assets/tiles/gta_grass_609.png',
  './assets/tiles/gta_grass_610.png',
  './assets/tiles/gta_grass_611.png',
  './assets/tiles/gta_road_33.png',
  './assets/tiles/gta_road_39.png',
  './assets/tiles/gta_road_42.png',
  './assets/tiles/gta_road_43.png',
  './assets/tiles/gta_sidewalk_177.png',
  './assets/tiles/gta_sidewalk_190.png',
  './assets/tiles/gta_sidewalk_38.png',
  './assets/tiles/gta_sidewalk_93.png',
  './assets/tiles/skidz_tile_00.png',
  './assets/tiles/skidz_tile_01.png',
  './assets/tiles/skidz_tile_02.png',
  './assets/tiles/skidz_tile_03.png',
  './assets/tiles/skidz_tile_04.png',
  './assets/tiles/skidz_tile_05.png',
  './assets/tiles/skidz_tile_06.png',
  './assets/tiles/skidz_tile_07.png',
  './assets/tiles/skidz_tile_08.png',
  './assets/tiles/skidz_tile_09.png',
  './assets/tiles/skidz_tile_10.png',
  './assets/tiles/skidz_tile_11.png',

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
].map(path => new URL(path, scope).href);
const OPTIONAL_SET = new Set(OPTIONAL);

async function fillShell(cache) {
  // Fetch fresh copies before replacing anything. A 200 HTML error page is
  // a failed module fetch. Reject invalid media types before activation.
  const responses = await Promise.all(SHELL.map(async href => {
    // A static host may redirect /index.html to /. Read the canonical
    // document at the game root, while using one stable offline key.
    const source = href === OFFLINE_PAGE ? scope.href : href;
    const response = await fetch(source, { cache: 'reload', redirect: 'error' });
    const url = new URL(href);
    if (response.status !== 200 || !hasExpectedType(url, response)) {
      throw new Error('Invalid shell response for ' + url.pathname);
    }
    if (/\.(json|webmanifest)$/.test(url.pathname)) await response.clone().json();
    return response;
  }));
  await Promise.all(responses.map((response, i) => cache.put(SHELL[i], response)));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await fillShell(cache);
    await Promise.all(OPTIONAL.map(async href => {
      try {
        const response = await fetch(href, { cache: 'reload', redirect: 'error' });
        if (response.status === 200 && hasExpectedType(new URL(href), response)) {
          await cache.put(href, response);
        }
      } catch (_) { /* Optional assets can also be cached on first use. */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => retired.has(name)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

function isCacheableAsset(url) {
  return url.href.startsWith(ASSET_ROOT) && /\.(?:png|svg|jpe?g|wav)$/i.test(url.pathname);
}

function hasExpectedType(url, response) {
  const type = response.headers.get('Content-Type') || '';
  if (/\.js$/i.test(url.pathname)) return /^(text|application)\/(java|ecma)script(?:;|$)/i.test(type);
  if (/\.json$/i.test(url.pathname)) return /^application\/json(?:;|$)/i.test(type);
  if (/\.webmanifest$/i.test(url.pathname)) return /^application\/(manifest\+)?json(?:;|$)/i.test(type);
  if (/\.html$/i.test(url.pathname)) return /^text\/html(?:;|$)/i.test(type);
  if (/\.css$/i.test(url.pathname)) return /^text\/css(?:;|$)/i.test(type);
  if (/\.jpe?g$/i.test(url.pathname)) return /^image\/jpeg(?:;|$)/i.test(type);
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
  if (!response.ok || response.redirected || !hasExpectedType(url, response)) {
    const cached = await cachedFallback();
    return cached || response;
  }
  // Keep the installed snapshot coherent. A live module fetch must never
  // update one isolated file in the snapshot used by the next offline boot.
  if (!SHELL_SET.has(url.href) && !request.headers.has('Range') && response.status === 200) {
    try { await cache.put(url.href, response.clone()); } catch (_) { /* e.g. quota */ }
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
    // Never replace an unrelated route with the game during an outage.
    if (url.pathname !== scope.pathname && url.pathname !== new URL(OFFLINE_PAGE).pathname) return;
    event.respondWith((async () => {
      let response;
      try {
        response = await fetch(request);
        if (response.ok) return response;
      } catch (_) { /* the installed document is the offline entry point */ }
      const cache = await caches.open(CACHE_NAME);
      return await cache.match(OFFLINE_PAGE) || response || Response.error();
    })());
    return;
  }

  if (!SHELL_SET.has(url.href) && !OPTIONAL_SET.has(url.href) && !isCacheableAsset(url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return staticResponse(request, url, cache);
  })());
});
