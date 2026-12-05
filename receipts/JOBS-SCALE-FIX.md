# JOBS-SCALE-FIX — jobs distance/fare math reads the world's one scale

*Lane: jobs px/m defect fix (found by the rides-constants lane,
receipts/RIDES-CONSTANTS.md). Verification boundary:
**TEST-VERIFIED** (headless suites on the working tree; no
deploy — the bundle ships at wave integration).*

## The defect

`client/js/jobs.js` carried `pixelsPerMeter: 8` in JOBS_DIALS —
a hardcoded copy of the dead frame's scale, left behind when
the world recompiled at 32 px/m. Every route distance the job
system measured (px ÷ 8) read **4× its true metres**, and every
distance-priced payout inherited the inflation: trike fares
(1.2¢/m), errand pay (0.5¢/m on the carry leg), commission pay
(1.0¢/m), crew pay (0.8¢/m), plus every `distanceM` written to a
receipt. The dial's own comment claimed it "matches
TRANSIT_CONFIG" — transit.js moved to 32 in the v13 integration;
jobs.js was the last holder of the 8.

## The fix (smallest targeted change)

- `JOBS_DIALS.pixelsPerMeter` now reads
  `DTES_DATA.meta.pixelsPerMeter` — the world's one scale, the
  same source v1-rides.js and map.js read. No second constant
  lives in jobs.js; if the world ever rescales, jobs follows.
- **No rate was touched.** farePerMeterCents 1.2, errand 0.5,
  commission 1.0, crew 0.8, all bases unchanged.
- One comment-only restatement beside it: `walkPxPerSec`'s
  comment cited the dead frame ("5 km/h at 8 px/m"); the value
  (111 px/s ≈ 3.5 m/s at the world scale) is unchanged — speeds
  are px/s dials and never fed the distance math.
- `tools/jobs_test.mjs`: the fixture-grid comment restated at
  the world scale, and one new pin — JOBS_DIALS.pixelsPerMeter
  === DTES_DATA.meta.pixelsPerMeter === 32 — so a second scale
  can't creep back (same pin shape as rides_test).

## What a typical job paid, before and after

Measured on the live wiring's own graph (Map.spawnPoints, the
exact graph main.js hands createJobSystem; seeded rng, 12
shifts, 36 fares; harness preserved at
~/workspace/skidz-jobs-scratch/measure_fares.mjs):

| | before (÷8) | after (÷32) |
| --- | --- | --- |
| Hastings at Main → Pigeon Park ride | 1,097.4 "m" → **1,617¢** | **274.3 m → 629¢** |
| Median ride (36 fares) | 2,858 "m" → **3,730¢** | **714.5 m → 1,157¢** |
| Longest ride | 8,164 "m" → 10,097¢ | 2,041 m → 2,749¢ |

Why the new number is right: the rates are design values in
cents **per metre**, authored when the world compiled at
8 px/m and px÷8 *was* a true metre — the same dials paid
629¢-class fares for this geography then. The recompile
quadrupled every route's px length; the stale divisor turned
that into quadruple metres and quadruple distance pay
(a $37 median pedicab fare for a sub-kilometre ride; a
2.9 "km" trip between DTES corners that are ~700 m apart).
The fix restores the authored rates against true metres —
nothing was rebalanced by hand in either direction: the
flag fall is still 300¢, the rate still 1.2¢/m, and a median
715 m ride now pays 300 + 1.2 × 714.5 ≈ **1,157¢**, in family
with the game's other price points (errand base 150¢,
commission base 400¢, crew base 800¢).

## Proofs (this lane's runs)

Baseline before the edit: jobs 46, jobs2 26, tip 24, economy
71 — all pass; boot OK. After the edit:

| Suite | Result |
| --- | --- |
| `tools/jobs_test.mjs` | **47 checks, ALL PASS** (46 + the new scale pin) |
| `tools/jobs2_test.mjs` | **26 checks, ALL PASS** (its commission expectation derives from JOBS_DIALS — it followed the dial) |
| `tools/tip_test.mjs` | **24 checks, ALL PASS** |
| `tools/economy_core_test.mjs` | **71 checks, 0 failures** |
| `tools/depot_swap_test.mjs` | **36 checks, ALL PASS** |
| `tools/promotion_test.mjs` | **19 checks, ALL PASS** |
| `tools/gap_fixes_test.mjs` | **27 checks, ALL PASS** |
| `tools/full_life_test.mjs` | **46 checks, ALL PASS** |
| `tools/full_life_live_test.mjs` | **119 checks, ALL PASS** |
| `tools/boot_test.mjs` | **BOOT OK** (the Merch HTTP 404 stderr line is the harness's known pre-existing line) |

Post-fix measurement with default dials reproduces the true-
scale run exactly (median 714.5 m / 1,157¢), proving the live
wiring — which passes no dial override — now deals true metres.

## Not touched

- No fare/pay rate, base, split, or tip dial changed; depot
  money (container counts × deposit rate) never used the scale
  and is untouched.
- jobs.js speed dials (walkPxPerSec, trikePxPerSec) keep their
  values — px/s movement dials, not scale conversions.
