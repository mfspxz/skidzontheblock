# Receipt — U-019 TIME-WEATHER SYNCHRONIZATION (Lane A, Wave 8, Unit 1)

Package: docs/production-package/PRODUCTION-PACKAGE.md U-019
(files: systems/day.js, client/js/main.js; test: weather updates
align with real Vancouver time progression). Built entirely inside
client/js/systems/day.js (was a 1-line stub) — main.js belongs to
the coordinator's integration pass, so the module is complete and
self-contained and the wiring is two lines, specified below.

## Built

- `createDayCycle({ weatherClient, clock, dials })` → `{ update,
  snapshot, now, hourFloat, dayKey, phase, effects, weather,
  dials }`. Defaults: a fresh weather.js client and vancouverNow.
- `update(nowMs)` is the loop entry point (no timers, no polling —
  G2). It delegates weather refresh to weather.js's updateWeather
  (which throttles itself by the refreshMs dial), re-derives the
  Vancouver reading, and builds one snapshot the loop can ask:
  hour/minute/hourFloat/text, dayKey, isNight, rush, phase,
  weatherPhase (the survival condition), weatherMode, and the full
  survivalEffects() object. `effects()` also recomputes the surface
  live from the weather state on every read.
- The game day runs 07:00 → 07:00 Vancouver (DAY_DIALS.dayStartHour
  = 7 — a dial, G3). `dayKeyFor()` maps a reading to the date of the
  most recent break (06:59 belongs to yesterday's game day).
- Rollover: when the day key changes between updates, update()
  returns one `{ type: 'day-rollover', day, previousDay, at,
  hourFloat, text }` event — the event the dawn settlement consumes
  (dawn.js's rite keys off the same break: the test asserts
  DAY_DIALS.dayStartHour === DAWN_DIALS.settleHour and that the
  'dawn' phase window equals isSettlementHour across 24h). The
  first update after creation only sets the baseline and fires
  nothing — a fresh cycle never invents a settlement for a day it
  did not watch.
- `phaseFor()`: 'dawn' in the settlement window, else the clock's
  own isNight → 'night', rush → 'rush', else 'day'.
- Deterministic from its inputs (clock readings + weather state);
  no randomness anywhere (CHANCE-DOCTRINE: clock and sky are
  inputs). The injected `clock` option is the test seam.

## Acceptance — tools/day_cycle_test.mjs (18/18 PASS)

- Scripted 24h walk (25 hourly samples from Vancouver 08:00,
  base derived from the platform tz database, never a hardcoded
  offset): exactly ONE day-rollover, fired at 07:00 with the new
  and previous game days named; at every step hourFloat/text/
  dayKey agree with vancouverNow() and weatherPhase/effects agree
  with survivalEffects() on the same client.
- The same walk over a never-refreshed OFFLINE MODEL client
  produces a byte-identical event array — offline weather drives
  the same day shape as live-shaped weather.
- dayKeyFor edges: 06:59 → yesterday, 07:00 → today, Mar 1 03:00
  → Feb 28. Delegation: three updates inside refreshMs fetch
  once, an update past it fetches again (weather.js's throttle,
  exercised on the wall clock — refreshWeather stamps
  lastAttemptAt with Date.now(); the scripted walk pins the
  refresh dial instead, noted in the test).
- Regressions: weather_test WEATHER OK; boot_test BOOT OK.

## Wiring notes (for the coordinator's integration pass — main.js)

```js
import { createDayCycle } from './js/systems/day.js';
const day = createDayCycle({ weatherClient }); // or default client
// per frame / per tick:
for (const ev of day.update(Date.now())) {
  if (ev.type === 'day-rollover') settleDawn(/* ... */);
}
const snap = day.snapshot(); // hour, phase, effects for HUD/survival
```

v1-entities.js already maintains its own weatherClient + clock
view (WO-004 wiring); the integration pass decides whether the
entities view reads from this cycle or keeps its own client —
the day cycle adds the day boundary + phase, which nothing else
currently owns.

## G4 manual section (draft, for the docs/manual owner)

§DAY. One object owns the day. The loop asks it for the Vancouver
hour, the phase of the day, the weather's survival numbers, and —
once per day, at 07:00 — a rollover event that says the night is
over and names the day that ended and the day that began. The dawn
settlement consumes that event. How: the clock is re-derived from
real time on every call (no accumulator, no drift), the weather
rides weather.js's throttled client, and a game day is defined as
07:00 to 07:00 so the settlement break and the day break are the
same line. Why: sleep, dawn settlement, and the night curve all
keyed off their own private clocks would drift apart; one day
object means one break, seen by everyone. ELI25: the game wears
one watch, set to Vancouver; when it strikes 7 AM the day flips
and the game says so, once, out loud.
