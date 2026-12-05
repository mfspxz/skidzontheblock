# RIDES-CONSTANTS — rides estate restated at 32 px/m, BMX inversion killed

*Lane: rides estate constants + BMX inversion (named in
receipts/RFC4-RENDERER-SCALE.md and receipts/V13-INTEGRATION.md).
Verification boundary: **TEST-VERIFIED** (headless suites on the
working tree; no deploy — the bundle ships at wave integration).*

## What was wrong

1. **Both rides suites hardcoded the dead 8 px/m frame.**
   `tools/rides_test.mjs` pinned `PIXELS_PER_METER === 8` and the
   px conversions computed from it (wheelchair 4 px/s, BMX 96 px/s);
   `tools/rides_physics_test.mjs` asserted the same numbers
   embodied. The world compiles at 32 px/m
   (`DTES_DATA.meta.pixelsPerMeter = 32`), so the roster code —
   which derives every px conversion from that one constant — was
   already moving bodies at the new scale while the suites
   asserted the old one: rides_test 3 failures, rides_physics
   9 of 12 failing on first run of this lane.
2. **The BMX inversion, in the roster's own terms.** The roster
   table is stated in m/s, and at the old reading the BMX's
   96 px/s sat under the player's 180 px/s foot speed. At
   32 px/m the foot baseline is 180 px/s = **5.625 m/s**
   (20.25 km/h — a sprint, not a walk), and the ladder around it
   was mis-ordered at the fast end: BMX 12.0 m/s above the geared
   bicycle's 8.0 and the e-bike's 11.0 — a single-low-gear BMX
   does not outrun either in the world.

## The re-derived ladder (client/js/v1-rides.js)

Top speeds are real-world flat-ground tops, converted honestly
(km/h ÷ 3.6). The wheelchair keeps the package's U-047 number
verbatim — it is a pinned contract other units prove against.
Everything else orders relative to the 5.625 m/s foot sprint:

| Ride | Was (m/s) | Now (m/s) | km/h | Justification |
| --- | --- | --- | --- | --- |
| Crutches | 0.4 | 0.4 | 1.4 | assisted ambulation; not wheels |
| Wheelchair | 0.5 | 0.5 | 1.8 | package U-047 pin, verbatim |
| Electric wheelchair | 2.0 | 2.0 | 7.2 | powerchair tops run 6–10 km/h |
| Mobility scooter | 2.2 | 2.2 | 7.9 | mobility scooters cap ~8 km/h |
| Scooter (kick) | 3.0 | 3.0 | 10.8 | kick-scooter cruise/top 10–15 km/h |
| Trick scooter | 3.5 | 3.5 | 12.6 | same legs, lighter deck |
| Skateboard | 4.0 | **5.5** | 19.8 | pushed flat-ground top ~20 km/h — a hair under the foot sprint |
| Rollerblades | 5.0 | **6.5** | 23.4 | fit inline skater's top, mid-20s km/h |
| Electric scooter | 7.0 | 7.0 | 25.2 | the standard 25 km/h e-scooter class |
| Skate towed by dog | 6.0 | **7.5** | 27.0 | a big dog's towing sprint |
| E-skate | 8.0 | **9.0** | 32.4 | mid-range e-board top |
| BMX | 12.0 | **10.5** | 37.8 | BMX sprint top; one low gear spins out — under a geared bike, never above it |
| Bicycle | 8.0 | **11.0** | 39.6 | fit rider's flat top on gears |
| E-bike | 11.0 | **12.0** | 43.2 | motor + pedalling past the assist cap; the roster's fastest seat |

Ordering proofs now asserted in `tools/rides_test.mjs`:
skateboard < BMX, BMX < bicycle < e-bike, and the anti-inversion
check — the BMX instance converts to **336 px/s > 180 px/s**
foot. A loop check also proves every instance's px conversions
are exactly its m/s values × the one world scale: no px constant
lives in the roster at all.

Accelerations are unchanged (they were never scale-stale — they
are stated in m/s² and convert through the same constant).

## The suites, restated in metres

- `tools/rides_test.mjs`: scale pin 8 → 32; instance conversions
  restated (wheelchair 0.5 m/s = 16 px/s, accel 12.8 px/s²; BMX
  10.5 m/s = 336 px/s); the ordering block added (above).
- `tools/rides_physics_test.mjs`: every embodied expectation
  restated at 32 px/m — wheelchair settles 16 px/s and covers
  ~150 px in 10 s (1.25 s accel + cruise; measured 150.1); BMX
  settles 336 px/s, time-to-top = 10.5/2.8 = **3.75 s**; bicycle
  352 px/s (and ≠ the old flat 310 by a stated 30 px/s margin —
  the old 100 px/s margin was itself an 8 px/m artefact); full
  rain BMX = 336 × 0.65 = 218.4 px/s; crutches 12.8 px/s.
  One measurement fix, named: the braking check now detects the
  frame `vx` crosses zero instead of `|v| ≤ 0.1` — at 32 px/m
  one frame's accel step is ~1.49 px/s, so the old test stepped
  clean over the crossing and reported a null brake time that
  was a test artefact, not physics.

## Proofs (this lane's runs)

| Suite | Result |
| --- | --- |
| `tools/rides_test.mjs` | **29 checks, ALL PASS** (was 25 checks, 3 failures) |
| `tools/rides_physics_test.mjs` | **12/12 PASS** (was 3/12) |
| `tools/boot_test.mjs` | **BOOT OK** (180 frames; the Merch HTTP 404 stderr line is the harness's known pre-existing line, also recorded in RFC4-RENDERER-SCALE) |

## Not touched / remainders named

- **Ambient traffic copies** (`v1-entities.js` RIDE_SPECS) keep
  their jam numbers — scenery pacing, not player physics, per
  the roster file's own header. That merge stays another unit's.
- **Found, outside this lane's ownership:** `client/js/jobs.js`
  still carries `pixelsPerMeter: 8` in its dials — a second,
  stale scale feeding job distance/fare math at the 32 px/m
  frame. Flagged for the jobs estate; not edited here.
- No pedicab entry was added: the roster is the jam's fourteen
  ids by contract (the roster test pins the set and order), and
  a fifteenth ride is a roster decision for its own unit.
