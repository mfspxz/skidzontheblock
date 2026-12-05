# PERF BASELINE v5 — COMPOSED PLAY-STATE (Lane A, Wave 16, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The play-state perf run has been the integration pass's
named debt since Wave 11 (PERF2–PERF4 each restated it):
the shipped loop does not yet consume the play surfaces,
so no real play frame exists to time. This unit composes
one headlessly from the real modules — the composition
method is the bundle population smoke's (BUNDLE-REFRESH3),
extended to a full frame — and times it. **This is the
integration pass's BEFORE number: a floor with named
exclusions, not the play-state run itself.** New tool:
tools/perf_composed.mjs (a sibling of perf_probe.mjs, not
a *_test — no regression-manifest entry applies).

## The composed frame (dt = 1/60, per frame)

Player stands on the merch blanket at Main & Hastings —
merch_block_south centroid (7343, 2767), zone record from
v1-corners.js — at Friday 23:00 (minuteOfDay 1380):

- Map.update — steps transit internally (stepTransit, the
  W2 wiring) + camera follow; Map.draw at the real camera,
  full place set, buses on it.
- Player.update/draw — idle (no input device; see
  exclusions).
- Entities.update — driven exactly as the Wave 14
  acceptance drives it: Entities.update(dt,
  V1.getDebugState().state).
- Population: spawner.sync for the player's zone
  (createZoneSpawner({ routines: true }), hour 23,
  minuteOfDay 1380, weather input per variant) +
  populationStatesAt(1380) + dealBarCrowds({ weekday: 5,
  minuteOfDay: 1380 }) — the Friday Lamplighter pair.
- Zone plate: createZoneStatusFeed({ governor }) over a
  real createGovernor(); feed.update(player pos, spawner
  bodies as census) per frame; UI.setZoneFeed(feed), so
  the U-030 plate derivation runs inside UI.draw.
- Weather → survival: weather.js client → survivalEffects
  → survival.js updateSurvival tick, hourFloat 23.
- V1.draw, Juice.update/drawWorld/drawScreen — as in
  perf_probe.

Weather variants (the source is stated, per the brief):
- **A, offline-model**: createWeatherClient() untouched.
  The harness fetch is dead, so the client sits in its
  labelled OFFLINE MODEL mode and derives dry by its own
  rules (weatherCode null → condition 'unknown',
  isRaining false). updateWeather() called per frame as a
  loop would; it self-throttles refresh attempts at the
  10-minute dial.
- **B, rain-pinned**: a LIVE-shaped fixture pinned onto a
  weather client (mode LIVE, code 63, 2.5 mm, 6 °C, wind
  25); the population weather input is { condition:
  'rain', raining: true } — the bundle smoke's own
  pinning method. Exercises the U-035 override path.

## Method

60 warmup frames, 240 timed frames per run, 3 runs per
variant, best is the headline (the PERF2–PERF4
discipline). Load average 25.22 at every run start —
heavier weather than PERF4's ~18–24; the numbers are
same-day comparable to each other, and across waves only
as weather reports. Headless caveat unchanged: no-op ctx,
JS-side cost only, no raster/GPU.

## Measured (ms per composed frame)

| variant | run 1 | run 2 | run 3 | BEST |
|---|---|---|---|---|
| A offline-model | 3.124 | 1.241 | 1.308 | **1.241** |
| B rain-pinned | 2.180 | 2.293 | 1.770 | **1.770** |

Surface split of each variant's best run (ms/frame):

| surface | A | B |
|---|---|---|
| weather + survival tick | 0.010 | 0.002 |
| map.update (+transit step) | 0.027 | 0.048 |
| entities.update | 0.308 | 0.505 |
| population deal (per-frame ceiling) | 0.222 | 0.295 |
| zoneFeed.update | 0.204 | 0.078 |
| map.draw | 0.100 | 0.472 |
| player.update + draw | 0.007 | 0.030 |
| v1.draw | 0.022 | 0.014 |
| juice (all three) | 0.004 | 0.016 |
| ui.draw (+ live zone plate) | 0.332 | 0.307 |

Composition checks (the frame really was play-shaped):
variant A dealt 8 spawner bodies in the player's zone and
the plate read "Merch Blanket — Hastings, south side"
from the live feed; variant B dealt 0 bodies in the
player's zone — the U-035 override law moves this zone's
cast out in rain (huddle/cover destinations are other
zones; the named population itself is conserved and dealt
by populationStatesAt, and the feed census honestly
counts 0 here).

## How to read this number

- **Best composed play frame: 1.241 ms dry / 1.770 ms
  rain — 7–11% of the 16.7 ms budget**, at load ~25,
  JS-side only. The composed play frame costs roughly
  what PERF4's boot-state whole frame cost (0.739 ms
  best at load ~19) plus the play surfaces — there is no
  perf obstacle to the integration pass at these
  magnitudes.
- The two biggest composed surfaces are entities.update
  (0.31–0.51) and ui.draw with the plate fed live
  (0.31–0.33, inside its 2.00 budget) — PERF4's standing
  ui watch item now has a composed reading; it does not
  become a finding.
- The population-deal line is a **ceiling**: the deal
  runs per frame here, but the deal is minute-keyed by
  construction (the U-033 hookup's shape) — an integrated
  loop that deals on minute change pays a small fraction
  of 0.22–0.30.

## Exclusions — what only the integrated loop adds

1. **Input.** Player.update runs idle; there is no input
   device in the harness. Held-key / pointer cost in the
   integrated loop is unmeasured here.
2. **Save.** systems/save.js envelope writes (U-022
   schema) are event/interval-driven, not per frame;
   excluded entirely.
3. **Governor sync traffic.** sync.js propose/outbox
   flushes are transition- and network-driven, not per
   frame; excluded. (The governor fold itself IS
   composed — the zone feed's derive reads it per frame.)
4. **Entities.draw / drawOverlay.** No caller exists in
   the shipped client (grep: v1-entities.js only). If
   integration wires them, their draw cost adds to this
   floor, unmeasured.
5. **main.js loop glue.** This scenario composes the
   surfaces directly; it replaces the boot-state frame,
   it does not stack on PERF4's whole-frame number.
6. **Raster/GPU.** No-op ctx; the standing headless
   caveat. A real-browser profile remains the only cure.

## Verification

- `node tools/perf_composed.mjs` → PERF COMPOSED DONE
  (both variants, all runs tabled above).
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after the tool landed.

## Chance doctrine

No randomness touched. All inputs are dealt and stated
(Friday 23:00, fixed stand point, pinned or derived
weather); timings are measured, all runs printed, the
load-polluted ones not buried.
