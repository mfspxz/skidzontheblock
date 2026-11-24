# CENSUS DETERMINISM — the cast census is a deal, not a history

**Lane:** census history-dependence diagnosis (re-dispatch; the first lane died in a
runtime restart — it left one durable thing, the experiment probe, preserved at
~/workspace/skidz-census-scratch/probe-census.mjs and used as-is).
**Verdict: NO history-dependence, and NO defect.** The census the wave4 suite reads
at 20:30 is a deterministic function of the deal — the same census in every
history, byte-identical. The CAST-TESTS-V13 caveat ("a cold-boot probe sees a
leaner census… the suite's checks read the suite's live census, which is the dealt
cast as the game itself presents it in sequence") misattributes the discrepancy:
the census never differed between probe and suite. **The earshot yardstick did.**
Verification boundary: **TEST-VERIFIED in-tree.** No client code changed — none
was needed. No dist/, no deploy.

## The caveat under diagnosis

CAST-TESTS-V13, §C1/C2: the suite stages its guard scene at the midpoint of the
westernmost grandmother–down pair and passes; "a cold-boot standalone probe
arriving at 20:30 sees a leaner census (one benches grandmother; nearest
grandmother–down pair 439 px)" — 439 px > 2 × 180 px earshot, hence
"unstageable", hence the history-dependence reading.

## The trace (construction, end to end)

- The suite's `census()` is `Entities.populationBodies()` (v1-entities.js).
  Its grandmother and tribe layers are **re-dealt from scratch on every
  `updatePopulation()`**: `grandmotherBodies = dealGrandmothers({ minuteOfDay })`,
  `tribeBodies = dealTribes({ minuteOfDay })` — no carried state between calls.
- npc.js's deals are pure and say so: "Deal every grandmother standing at a
  minute of the day. Pure: same minute in → same court out." Positions are
  record offsets from zone centroids; counts are the record's window table.
- **Zero `Math.random`** in npc.js, v1-entities.js, v1-corners.js, density.js
  (grep-verified this lane). No Date input reaches the dealt layers at all:
  their only time input is the entities clock's `minuteOfDay`.
- The spawner layer (`createZoneSpawner`, npc.js) is likewise a pure function
  of its sync inputs (zone, hour, minuteOfDay, weather, calendar date) behind
  a signature cache — an unchanged deal is a no-op, never a re-roll.
- The two non-minute inputs are designed, and neither is run history:
  (1) **player position** gates which zones the spawner syncs
  (CENSUS_RADIUS_PX = 6000) — a measurement-position input, controlled in
  every probe below by reading the census from the benches centroid;
  (2) the **real calendar date** feeds density.js's day-type / cheque-day
  factor for the spawner layer only (`date: new Date()` in updatePopulation).
  The grandmother/tribe layers never read it.

## The pure deal at 20:30 (minute 1230) — the whole mystery in one line

`dealGrandmothers(1230)` = exactly one body, `grandmothers-benches:
benches_south:1` at (160707, 137400) — the evening window (17:00–21:00) deals
count 1, offset −919, per the record's own source text ("the thinning is the
data's, not a roll"). `dealTribes(1230)` downs at (161146, 137400) and
(162106, 137400). Nearest grandmother–down pair: **439 px** — the cold probe's
exact numbers. The probe was measuring the true and only census. Three
consecutive deal calls hash identically (sha256 97956c6a…).

## Three histories, one census (measured this lane)

Booted the shipped loop three ways, read `populationBodies()` from the
benches centroid at 20:30 in each (probes in ~/workspace/skidz-census-scratch/):

| History | Dealt-layer hash | Full-census hash | Total |
|---|---|---|---|
| cold — boot 23:50, jump to next-day 20:30, no play | 57edae87ac79ae5d | 20208bfb7b0fb7bb | 98 |
| warm — boot 23:50, wave4 §B replayed (court audience, goof spoken), same jump | 57edae87ac79ae5d | 20208bfb7b0fb7bb | 98 |
| direct — boot straight at 20:30 (a different weekday) | 57edae87ac79ae5d | 20208bfb7b0fb7bb | 98 |

Every history: 1 grandmother at (160707, 137400), downs at ±480, pair 439 px.
Gameplay history, boot path, and weekday all move nothing.

## What actually differed: the yardstick, mid-diagnosis

- probe-w4c.mjs (the "cold-boot probe") is timestamped **2026-11-24 09:33 UTC**
  and was run against the pre-sweep dials: `WITNESS_DIALS.noiseRadiusPx.loud`
  = **180**. Against 180, the pair 439 > 2 × 180 is genuinely unstageable —
  the cast lane's arithmetic was right for the tree it measured.
- The dead-frame sweep (commit `1aa75a7`, **10:14:51 UTC**) restated the loud
  radius to **720** — its authored 22.5 m at the shipped 32 px/m, the same
  fix the sweep applied to the whole witness family.
- The wave4 suite's green runs are logged at **10:38 and 10:58 UTC**
  (~/workspace/skidz-cast-scratch/wave4-run1.txt, wave4-run2.txt) — after the
  sweep. Against 720, the midpoint seat (219.5 px from each hearer) stages
  honestly, on the identical census.
- Re-run this lane on the current tree: wave4_cast_test **28 checks,
  0 failures**.

So the sequence the caveat sensed was real — but it was the *dials'* history
(a concurrent lane restating a frame-stale constant mid-diagnosis), not the
census's. Lesson, recorded for the next lane: when a probe and a suite
disagree about geometry, check `git log` on the dial's file for a concurrent
restatement before concluding statefulness.

## The pin

`tools/wave4_census_determinism_test.mjs` — **6 checks, 0 failures** this lane.
It constructs all three histories explicitly in child processes and asserts:
the three censuses are byte-identical (dealt layer and full); the
grandmother/down rows equal npc.js's pure deals at minute 1230 exactly; and
the §C staging property holds against the LIVE earshot derived from
WITNESS_DIALS (pair/2 ≤ earshot — the derivation wave4_cast_test itself
uses, never a re-typed number). If a future change makes the census depend
on run history — a roll, a carried-over body, a stateful spawner — this
suite fails loudly. One honest boundary on the full-hash check: the three
histories run minutes apart on one calendar day; the spawner layer's
density factor legitimately reads the calendar (cheque-day pulse), so a
cross-day full-census difference would be designed calendar dependence,
not history — the dealt-layer assertions are date-free and load-bearing.

## Files

- `tools/wave4_census_determinism_test.mjs` — new, this lane (the pin).
- This receipt. No client code, no data, no other tests touched.
- Scratch/probes (durable, disposable): ~/workspace/skidz-census-scratch/
  (probe-census.mjs — the first lane's, probe-census-direct.mjs,
  probe-deal.mjs, cold/warm/direct logs, wave4 suite log, determinism log).
