# WO-X01 — DIAL SHEET + G3 AUDIT (Lane A, Wave 3, Unit 1)

Dev plan WO-X01 (balance pass + dial sheet) + brief scope:
consolidate every exported dial registry into
docs/DIAL-SHEET.md; audit the new estate modules for buried
tuning constants; fix violations only in Lane A's own files
(transit.js, weather.js, survival.js); report the rest here.

## Deliverable 1 — docs/DIAL-SHEET.md

All 13 exported registries, values captured by importing the
modules and reading the live objects (not hand-transcribed):

TRANSIT_CONFIG, WEATHER_CONFIG, SURVIVAL_DIALS, STAIN_DIALS,
REPLAY_DIALS, SLEEP_DIALS, BUFF_DIALS, JOBS_DIALS,
CREDITS_DIALS, systems/dials.js `Dials` (shipped sheet), and
the jam-baseline CONFIG, BUS_TUNING, SKYTRAIN_TUNING.
Completeness verified by grep: every registry name found by
`grep '^export const …(CONFIG|DIALS|TUNING)'` over client/js
appears in the sheet.

## Fixes applied (own files only)

### transit.js — 2 violation groups, FIXED
- Sim route fallback defaults buried in createSimulation:
  `r.speedPxS || 140`, `r.headwayS || 300` → new dials
  `simDefaultSpeedPxS: 140`, `simDefaultHeadwayS: 300`.
- Dwelling speed threshold buried twice in updateBoarding:
  `v.speed < 0.5` → new dial `dwellSpeedMaxMps: 0.5`.
Reviewed, NOT violations: METERS_PER_DEGREE 111320 (physical
constant), s→ms ×1000, lerp/bearing math, 0/1 identities.

### weather.js — 3 violation groups, FIXED
- survivalEffects wet rate: `+ (raining ? 0.1 : 0)` →
  dial `wetRateRainingBump: 0.1`; offline branch
  `cfg.offlineRain * 0.5` → dial `offlineWetRateFactor: 0.5`.
- Cold rate: `(threshold − temp + 1) * 0.1` → dials
  `coldRateOffsetC: 1`, `coldRatePerDegree: 0.1` (expression
  shape preserved — identical arithmetic, identical floats;
  survival_test's coldRate 1.5 fixture still exact).
- vancouverNow night/rush windows hardcoded (22/7,
  7–9/16–18) → dials `nightStartHour: 22`,
  `nightEndHour: 7`, `rushWindows: [[7,9],[16,18]]`;
  vancouverNow takes an optional cfg (default WEATHER_CONFIG).
Reviewed, NOT violations: WMO code ranges in deriveCondition
(external standard table, not tuning), 0..1 rate-scale caps.

### survival.js — NONE
Every logic number routes through SURVIVAL_DIALS. Literals
present are structural: 24 h wrap, the spec's 0..100 pressure
scale bounds, midday (12) initial/fallback hour, dt unit
conversions.

## Audit method (evidence)

Numeric-literal scan over logic lines of each audited file
(registry definition blocks brace-skipped, comments stripped),
then manual classification of every hit. Structural =
unit conversions, 0/1 identities, documented scale bounds,
hash constants, indices/seq, version literals, external
standard tables. Tuning = a number that changes behaviour
(damage, thresholds, radii, rates, speeds, sizes, windows).

## Findings in other lanes' files (REPORT ONLY — not edited)

### systems/ (Lane B)
- dials.js, character.js, factions.js, trust.js,
  governor.js: NONE. All tuning reads from Dials at call
  time; literals are cyrb53 hash constants, indices, seq,
  zero-inits.
- systems/economy.js: G3 VIOLATION. Tuning held in named
  module constants outside Dials (lines 7–25):
  STALL_INTERACT_RADIUS 88, QUEUE_INITIAL_SIZE 3,
  QUEUE_MAX_SIZE 5, SPAWN_MIN_SEC 4, SPAWN_MAX_SEC 8,
  SPAWN_DAY_STEP_SEC 0.35, ORDER_BASE_PATIENCE_SEC 46,
  ORDER_MIN_PATIENCE_SEC 20, order amount steps; plus two
  anonymous buried numbers: day-scale floor 0.45 (line 137)
  and patience-urgency threshold 8 s (line 295). Context
  (WO-006 receipt): jam product-tribes module left untouched
  as WO-007 surface — still a G3 finding for the coordinator.
- systems/dialogue.js: none (content strings only).

### sleep.js (Lane C) — doctrine fix IN FLIGHT
The committed tree carried the CHANCE-DOCTRINE violations
(digChanceByTier, prowlChancePerHour, hazardChancePerHour,
plus a buried find cap 0.95 in simulateNight). During this
audit the fix wave landed in the working tree (uncommitted
at capture): SLEEP_DIALS is now dealt bags (roster / weather
/ sweep) + spotPhysics + detection algebra, exactly per
doctrine rules 1–3; the dial sheet documents the new model.
Coordinator: verify on Lane C's commit. Related: Lane C's
tools/credits_test.mjs:86 still sets
`clones.sleep.digChanceByTier.street` and crashes with a
TypeError against the new registry — their test update is
part of the same in-flight wave (observed, not mine to fix).

### buff.js (Lane C) — doctrine fix IN FLIGHT
Committed tree carried secretPaintChance 0.25; working tree
now deals the crew roster (rosterDraws / rosterBlankCards) —
Mik is on the roster or he isn't, per doctrine. Minor:
dripStrokes jitter factors 0.7 / 0.6 and min drip length 2
(buff.js:97) are render tuning outside BUFF_DIALS.

### jobs.js (Lane C)
- JOBS_DIALS.fareTipChance 0.25 is a flat output-randomness
  roll (tip decided by dice after the ride). Doctrine flag;
  the tip fix is already dispatched (Lane C wave 4, queue
  commit 59a04ce).
- Buried: fare-pick retry cap `attempt < 8` (jobs.js:285).
  Structural (not findings): split rounding ×10000, 1e-9
  epsilon, rounding to 0.1 m for display.

### stain.js (Lane C)
- Minor: ghostSkin render tuning outside STAIN_DIALS —
  alphas 0.85 / 0.6 / 0.5, scaleY 0.25 (stain.js:241–248);
  drawGhost drip alpha 0.7 (line 318). Render values, but
  they tune what the player sees; candidates for STAIN_DIALS.

### credits.js (Lane C) — aggregation gap
DIAL_REGISTRIES (the U-017 dials door) aggregates only 5 of
the 13 registries on the sheet (stain, sleep, buff, transit,
weather). Missing: SURVIVAL_DIALS, REPLAY_DIALS, JOBS_DIALS,
CREDITS_DIALS, systems Dials. The door is incomplete
against the sheet; the sheet is the fix checklist.

### Cross-lane bookkeeping (expected, not a defect)
My transit.js / weather.js edits change those files' hashes.
The credits wall (credits.js, Lane C) embeds manifest hashes
per module, so credits_test's "wall hash == file on disk"
checks for transit/weather fail until Lane C re-cuts those
two panels against the new manifest hashes from my signing
below. Same for sleep/buff/jobs panels while Lane C's own
wave is uncommitted.

## Tests

After every change: boot_test BOOT OK (180 frames, zero
throws). Full suite at unit end: boot OK; transit OK;
transit_integration OK; weather OK; survival OK; stain
38/38; sleep 53/53; buff 35/35; jobs 46/46; books 16/16;
dawn 15/15; depot 33/33; wo004_wiring 8/8; wo005 PASS;
wo006 PASS; wo011_save 9/9. Only failure: credits_test
crash at line 86 (Lane C in-flight, above).

## G4 manual section

docs/DIAL-SHEET.md is the manual's dial chapter (meaning +
current value for every dial, retune instructions at the
top). Fold into docs/manual/SKIDZ-MANUAL.md at integration.

## Chance doctrine

No flat chance rolls in my files before or after this unit;
the fixes move tuning numbers, they do not touch any
resolution mechanic. Doctrine violations found in other
lanes' files are reported above with their fix status.
