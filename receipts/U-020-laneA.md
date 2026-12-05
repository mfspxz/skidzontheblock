# Receipt — U-020 OFFLINE WEATHER FALLBACK (Lane A, Wave 8, Unit 2)

Package: docs/production-package/PRODUCTION-PACKAGE.md U-020
(files: client/sw.js, systems/day.js; test: simulate network
failure and verify last-known weather persists without polling).
Deps U-018 (service worker) + U-019 (day cycle) both landed.
Built in client/js/weather.js + client/sw.js per the wave brief.

## Built

### weather.js — the client consumes the SW's stale contract

- refreshWeather() now reads the U-018 label on the payload it
  already parses: the `skidzCache` body field
  (`{ stale: true, ageS, cachedAt, observedAt }`) and/or the
  `X-Skidz-Weather-Stale: 1` / `X-Skidz-Weather-Age-S` headers
  (either source suffices; the body field's age wins when both
  are present). A labelled payload surfaces as mode 'STALE' with
  `state.stale = true`, `state.staleAgeS` = the SW's true age
  verbatim, `state.cachedAt` recorded. Unlabelled payload →
  'LIVE' with the stale fields cleared; any failure → 'OFFLINE
  MODEL' with them cleared. Stale is never presented as live.
- survivalEffects(): LIVE and STALE are both measured readings —
  rainMm/wetRate now key off either (only OFFLINE MODEL uses the
  prior), and the surface exposes `stale` + `staleAgeS` so
  consumers can label without re-reading the client.
- `modeText(state)`: the display label — 'LIVE' / 'OFFLINE MODEL'
  pass through verbatim; STALE renders 'STALE 45M OLD' style with
  its true age. `formatAge()` rounds minute/hour ages UP, so a
  label never understates staleness (doctrine rule 4).
- With no cache at all the SW request still rejects and the
  client lands on OFFLINE MODEL, exactly as before.

### sw.js — one minimal branch (for Lane D, the worker's owner)

weatherResponse() previously fell back to the stale envelope
only when fetch() threw. An HTTP error response (API outage,
captive portal — network reachable, upstream dead) was passed
through untouched, so the client dropped to OFFLINE MODEL even
with a good reading cached. Now: a non-ok response falls back to
the same labelled stale envelope; with nothing cached the error
response passes through untouched. The stale-serve block was
extracted into `staleFromCache()` so both paths share it; the
ok-path behaviour is unchanged. No timers added (G2).

## Acceptance — tools/u020_fallback_test.mjs (19/19 PASS)

- Stale via body field (no headers): mode STALE, age 3600
  verbatim, reading parses (−3 °C, code 65), modeText
  'STALE 1.0H OLD', effects use the measured rain (wetRate > 0.5)
  and expose stale + age. Stale via headers only: age 2700 from
  the header, cachedAt null, 'STALE 45M OLD'.
- Fresh response: LIVE, stale fields clear, effects unstaled.
  Failure after a stale reading: OFFLINE MODEL, stale cleared.
  formatAge edges (0S / 59S / 61→2M / 3599→60M / 3600→1.0H).
- SW half (mock lifecycle, sw_cache_test's harness pattern): live
  fetch seeds the cache → HTTP 503 serves the stale envelope
  (200, stale header, body mark, real reading) → weather cache
  emptied → the same 503 passes through untouched.
- Regressions: weather_test OK · sw_cache_test OK (Lane D's
  suite, unmodified) · wo004_wiring_test 8/8 · day_cycle_test OK
  · survival_test OK · boot_test OK · replay_regression 20/21
  suites (432/433) — the one red is credits_test, below.

## Found + fixed en route (my own edit, owned)

My first weather.js edit dropped `temperature: null` from the
createWeatherClient literal while adding the stale fields —
temperature only appeared after the first refresh assigned it,
and wo004_wiring_test caught it (entities view read
temperatureC === undefined). Restored in the literal; a guard
check for the fresh-client field shape now opens the U-020 test.

## Owes / notes for other owners

1. **Credits wall re-cut (Lane C)**: weather.js changed, so
   credits_test's "weather: wall hash == the file on disk" fails
   by the wall's own design until the weather panel is re-cut to
   the new manifest sha256 for client/js/weather.js (this unit
   signed it; see the proof-ledger manifest). Every other panel
   verifies.
2. **v1-entities.js (integration pass)**: its traffic rain
   normalization keys on `weatherClient.mode === 'LIVE'`, so
   under STALE it uses the offline prior for traffic scaling
   only; the displayed mode already comes from survivalEffects
   verbatim and will read 'STALE'. If traffic should scale off
   the stale mm, the one-word widening is
   `mode === 'LIVE' || mode === 'STALE'` — coordinator's call,
   not made here. modeText() is available when the HUD wants
   the age in the label.
3. wo004_wiring_test flaked once under the regression harness
   at load average ~19 (7/8, then 8/8 standalone and on harness
   re-run) — the test's 50 ms settle window racing the box, not
   a code path; noted, not chased.

## G4 manual section (draft, for the docs/manual owner)

§STALE WEATHER. When the network dies, the game does not invent
a sky. The service worker hands back the last real Open-Meteo
reading it cached and says how old it is; the game believes the
numbers and prints the age — STALE 45M OLD — next to them. An
HTTP error from the API counts as dying, same as no network.
How: the worker labels the cached response in headers and a
body field; weather.js reads the label and surfaces a STALE
state with the true age; survival drinks the measured rain,
because old rain still gets you wet. Why: a labelled old truth
beats a fresh lie and beats a silent model — the player can
price the staleness themselves. ELI25: it's yesterday's weather
report read aloud with the date still on it — useful, and
nobody pretends it's today's.
