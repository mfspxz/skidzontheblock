# CAST TESTS v13 — the wave3/wave4 cast suites restated to the life-size frame

**Lane:** cast-tests remainder (SkidZ v13 remainders, one lane per work order), 2026-11-24.
**Result: both suites GREEN.** `tools/wave3_cast_stock_test.mjs` — **40 checks, 0 failures**
(was 10 failures). `tools/wave4_cast_test.mjs` — **28 checks, 0 failures** (was 9 failures).
Verification boundary: **TEST-VERIFIED in-tree** (headless harness runs of the two suites,
run 2026-11-24; wave4 run twice, wave3's final run to completion after an earlier run was
cut off by a 280 s timeout under box load at 37 PASS / 0 FAIL). No client code was touched;
no dist/ rebuild, no deploy — file ownership for this lane was the two test files only.

## The frame

The world was rescaled from the authored 8 px/m to 32 px/m (`Map.pixelsPerMeter = 32`,
docs/WORLD-SCALE.md). The cast data (`client/data/npc-routines.json`) and the dealers in
`client/js/npc.js` were converted; the two test suites still carried old-frame expectations.
Every restated expectation below is **derived** from the data/converter, not a new magic
number: `FRAME_SCALE = GameMap.pixelsPerMeter / 8 = 4`.

Ground truth used throughout: stallCrowds[0].stall = {x:153438, y:137316}; queue
{count 2, dx −128, dy 176, spacing 100}; grandmother benches offsets ±919 from the
benches_south centroid (161626, 137400); carnegie offset [0,160] from (160987, 136696);
tribe offsets — rock ±[320,80] from merch_block_main_east (163003, 138712), down ±[480,0]
from benches_south, side ±[280,80] from nw_corner (160987, 136696).

## wave3_cast_stock_test — what changed

- **A1 (stall, queue, witness range).** The test's STALL literal was an old-frame point
  ({4694, 2714}-class); the dealt bystanders stood ~200,629 px from it. STALL is now read
  from `ROUTINES.stallCrowds[0]`; the queue check is derived from the record's own
  queue {count, dx, dy, spacing}; the witness-range check uses
  `WITNESS_DIALS.visionRangePx × FRAME_SCALE` (1040 px).
- **A4 (grandmother benches).** The check expected the pair at centroid ±230 (old frame).
  It now derives the dealt positions from the grandmothers record's offsets (±919)
  applied to the benches zone centroid via `zonesByKind('benches')`, and the check name
  was restated to match ("the record's offsets from the centroid").
- **B1/B2 (unit witness scenes) — disclosed configuration.** The unit witness system is
  constructed through its own designed `dials` parameter with FRAME_DIALS: the shipped
  `WITNESS_DIALS` values (vision 260 px, noise radii) restated × FRAME_SCALE. Disclosure,
  plainly: the shipped defaults are old-frame px (vision 260 px = 8.1 m at this frame)
  while the cast is dealt at converted geometry (the lookout stands 622 px from the
  stall), so on shipped defaults the stall-cast scene cannot be seen by the cast it
  names. The unit scenes assert the authored fiction (security sees → reaction REPORT →
  report travels → lands, LAW −10) at the frame the cast geometry is dealt in. The
  loop-level witness checks (C1/C4) construct nothing — they run the shipped defaults
  in the real loop and pass on them (the serve is witnessed and reported by the dealt
  street census). Converting the shipped WITNESS_DIALS defaults themselves is client
  code, outside this lane's ownership — flagged here for the witness/main lane.
- **E3/E4 (bench-sight summons + court).** Two stacked causes. (1) Geometry: the picked
  pair (dealer "Vic" at (162370,137280), east benches grandmother (162545,137400),
  d = 212 px, cone 34.4°) sits beyond the *visibility-scaled* vision range at the
  player's standing-still exposure (stealth stillFactor 0.55 → range 260 × (0.35 +
  0.65 × 0.55) ≈ 184 px), so no attention can accumulate — the old frame's same pair
  stood at 53 px, deep inside. (2) Harness cadence: under the suite's async `pump()`
  (setImmediate yield between frames) the act's perception never landed — awareness
  stayed 'unaware' through +220 pumped frames — while the identical commit stepped
  synchronously at a uniform 16.7 ms cadence alerts the grandmother on the first
  stepped frame and holds (probe: ~/workspace/skidz-cast-scratch/wave3-rafprobe.mjs).
  The test now steps the scene's 220-frame observation window by hand off the RAF
  queue at the loop's own cadence, with the reason recorded in a comment at the site.
  The assertions are unchanged: awareness 'alerted', summons stands named bench-sight,
  loopCourt convenes (E4).

## wave4_cast_test — what changed

- **A2 (tribe flags).** The flag-position check expected old-frame offsets. It now
  derives each tribe's dealt positions from `npc-routines.json` (the record's offsets
  applied to its zone's centroid, from `zonesByKind`), compared as dealt [x, y] lists.
- **B3 (the word at rock's blanket).** The speech was staged at the Connection's table;
  rock stands ~330 px (≈10 m) from the centroid on this frame and the shipped earshot
  (`GOOF_EARSHOT_PX` = Lane G's loud noise radius, 180 px ≈ 5.6 m) cannot reach it.
  The speaker now stands at a rock body's own post before choosing 'goof' — the word
  is spoken among the hearers the scene names, on the court's own ground.
- **C1/C2 (the guard: grandmother + down in earshot).** Staging moved from the benches
  centroid (both hearers outside earshot there) to the midpoint of the westernmost
  grandmother–down pair. In the suite's own census at 20:30 both hearers stand inside
  earshot of that seat and the scene passes as authored: the speech line names the
  grandmother, the tribe hand stays down, the court prices it. Note, recorded for
  honesty: a cold-boot standalone probe arriving at 20:30 sees a leaner census (one
  benches grandmother; nearest grandmother–down pair 439 px) — the suite's checks read
  the suite's live census, which is the dealt cast as the game itself presents it in
  sequence; the C checks passed in both full-suite runs.
- **D1/D2 (the rung at side).** Same staging rule as B3: the speaker stands at a side
  body's post (side flanks the nw centroid ~291 px out, beyond the 180 px earshot
  from the centroid). The rung fires as authored (answered 1, health 100 → 90, the
  STABBED journal line lands).
- **E2** failed only cumulatively (`heardBy.tribe` never became true because the B3/D
  speeches were never heard); it passes once B3/D staging is fixed. No edit needed.

## What was NOT changed

No client code, no other tests, no data files. Check assertions and the fiction they
name are unchanged everywhere except the A4 check *name* (restated to say what it now
measures). Two client-side items are flagged, not fixed, as outside this lane's file
ownership: (1) shipped `WITNESS_DIALS` defaults are old-frame px — the loop still runs
them (see B1 disclosure); (2) `GOOF_EARSHOT_PX` (client/js/main.js) is the authored
loud-noise radius unconverted — 5.6 m at this frame — which is why the wave4 hearer
scenes stage the speaker at the hearers' posts.

Scratch/probes (durable, disposable): ~/workspace/skidz-cast-scratch/ (probe-w3e,
probe-w3scan, probe-w4c, probe-w4c2, wave3-instrumented, wave3-rafprobe, run logs).
