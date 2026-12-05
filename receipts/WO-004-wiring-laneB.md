# RECEIPT — WO-004 WIRING into v1-entities.js (Lane B, Wave 2, Unit 1)

Date: 2026-11-23 · Builder: Lane B subagent · Status: DONE.
Applies the wiring Lane A's WO-004 receipt specified (that receipt's
"wiring notes" §1–2; §3, WO-008 consuming survivalEffects(), already
landed with survival.js in Lane A's Wave 2).

## Changed — client/js/v1-entities.js (only file touched)

- Imports `createWeatherClient, updateWeather, survivalEffects,
  vancouverNow` from `./weather.js`.
- The inline `weather` object + `refreshWeather()` (its own
  Open-Meteo fetch, its own 'LIVE OPEN-METEO' label) are DELETED.
  In their place: one module-level `weatherClient =
  createWeatherClient()`, and `weather` is now a view refreshed from
  the client on every `update()` via `syncWeather()` (which calls
  `updateWeather(weatherClient)` where `weatherTimer` used to be
  decremented; weather.js throttles itself by its refreshMs dial —
  the 10-minute floor, G2).
- The view's display fields are read from `survivalEffects()`:
  `mode` (verbatim 'LIVE' / 'OFFLINE MODEL'), `temperature`
  (temperatureC), `wind` (windKmh); `code` passes through from the
  client; the full effects object rides along as `weather.effects`
  for WO-008-era consumers. `weather.rain` keeps the baseline's own
  0..1 traffic normalization (live mm/5 clamped to [0.08, 1];
  offline = the client's offlineRain prior), now computed off the
  weather client's state instead of a private fetch.
- `updateClock()`'s local Intl derivation is DELETED. The clock is
  `vancouverNow()`: `clock.text` is its `text` verbatim (feeds the
  HUD line in drawOverlay, unchanged), `clock.hour/minute` from it,
  `weekday` derived from its date parts, `context.game.hour` set
  from `hourFloat`. The baseline's rush windows (07:00–09:30,
  15:00–18:30) are preserved, now fed by `hourFloat` — note
  weather.js's own `rush` flag uses different windows and is NOT
  used here; the entities' existing rush logic kept its shape.
- `getDebug()` also returns `weatherClient`, so the entities
  surface exposes the client itself next to the view.

## Acceptance

- `node tools/wo004_wiring_test.mjs` — 8/8 PASS (new): boots the
  real game through main.js with fetch forced to fail; the surface
  mode equals the client's mode string verbatim ('OFFLINE MODEL'),
  is one of the two verbatim labels, display fields equal
  survivalEffects() output, clock text equals vancouverNow()'s
  text, and the stale 'LIVE OPEN-METEO' label is gone.
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero throws).
- Regressions: `tools/wo005_status_test.mjs` PASS,
  `tools/wo006_factions_test.mjs` PASS.

## Chance Doctrine note

No chance mechanics touched: this wiring moves no rolls. The old
inline rain normalization was a deterministic function of the
fetched weather (input), and remains one.

## Blockers

None.
