# Receipt — U-018 WEATHER DATA CACHE + SERVICE WORKER (Lane D, Wave 3, Unit 1)

Package: docs/production-package/PRODUCTION-PACKAGE.md U-018
(files: client/sw.js, client/js/config.js; test: weather cache
persists across sessions and serves stale data during network
outages). Serves WO-011 (offline bundle): the game must play a full
life with networking disabled; weather is the one live input, so its
last-known state has to survive the outage honestly labelled.

## What existed

client/sw.js was NOT new: the Kimi baseline import (U-002b) already
shipped a static shell cache — precached shell, cache-first assets
with range support, network-first navigation. Its cache version was
a hardcoded string ('skidz-v1-r15.1'), and it ignored all
cross-origin requests, so Open-Meteo weather simply failed offline.
This unit extends that worker; the static behaviour is unchanged.

## Built

- client/js/config.js — new SW_CACHE export: the single stamp for
  every SW cache name (version), the weather envelope key, and the
  one cross-origin host/path the SW intercepts. Bump `version` to
  invalidate all SW caches on the next activate.
- client/sw.js — now a module worker importing SW_CACHE from
  config.js. Cache names: `skidz-static-v<version>` and
  `skidz-weather-v<version>`; activate deletes any other `skidz-*`
  cache (the baseline's included) and claims clients.
  - Weather: GETs to api.open-meteo.com/v1/forecast are intercepted
    before the same-origin gate. Network-first: a good response is
    served untouched and stored as an envelope {v, cachedAt, url,
    state, body} under the fixed weatherKey. `state` is the payload
    mapped onto weather.js's client-state shape (mode, temperature,
    precipitation, rain, weatherCode, wind, observedAt — read from
    weather.js, which is NOT edited). On a network throw, the
    envelope is served back as the original API-shaped body plus a
    `skidzCache` field {stale, cachedAt, ageS, observedAt} and
    X-Skidz-Weather-Stale: 1 / X-Skidz-Weather-Age-S headers — the
    age is the true composed age, never rounded down to look fresh
    (CHANCE-DOCTRINE rule 4: numbers shown are true numbers).
    weather.js parses body.current only, so the extra field is
    inert to the current client. With nothing cached, the request
    rejects and the page's own OFFLINE MODEL label takes over —
    the SW invents no weather.
  - No timers anywhere (G2): caches update on fetch events and the
    page's throttled refreshWeather only. The test asserts the
    source contains no setInterval/setTimeout.

## Acceptance — tools/sw_cache_test.mjs (14/14 PASS)

Headless lifecycle against a mock Cache Storage + fetch surface:
install precaches the shell into the config-stamped cache → offline
weather with an empty cache rejects → weather online serves the
live payload and stores the envelope with the weather.js state
shape → envelope aged 1 h, network cut: stale weather served with
age ≈ 3600 s in both header and body → shell bundle file
(js/main.js) and a runtime-cached asset both served from cache with
the network down → activate deletes a seeded legacy cache and
keeps the current pair. Boot test: BOOT OK (180 frames).

## Wiring still needed (NOT done here — files not Lane D's)

1. Registration: nothing in the client currently registers the
   service worker (grep: no `serviceWorker` reference in
   client/index.html or client/js/*.js). The main.js/index.html
   owner needs:
   `navigator.serviceWorker.register('./sw.js', { type: 'module' })`
   — module type is REQUIRED now that sw.js imports config.js.
   Until this lands, the SW is inert in the browser (the headless
   lifecycle above is the proof of the worker itself).
2. Optional: a page-side read of the `skidzCache` body field /
   stale headers to show "weather as of HH:MM" in the HUD — the
   data is on the response; no SW change needed.

## G4 manual section (draft — for the docs/manual owner)

SKIDZ MANUAL §OFFLINE WEATHER: The block keeps its last weather.
When the network dies, the game serves the most recent real
Open-Meteo reading it cached and labels it with its true age —
headers and a skidzCache field say exactly how stale it is. If no
reading was ever cached, the request fails and the game's OFFLINE
MODEL label shows instead; nothing is fabricated. Cache versions
are stamped from config (SW_CACHE.version): bump the dial and
every old cache is deleted on the next activate. How: network-first
on fetch events only. Why: WO-011's exit gate is a full life played
with networking disabled, and a stale-but-labelled sky beats a
silent fake one. ELI25: the game remembers the last real weather
report like a note on the fridge — it tells you when the note was
written, and if there is no note it says so.
