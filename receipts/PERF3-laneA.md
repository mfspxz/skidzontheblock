# PERF BASELINE v3 (Lane A, Wave 13, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Re-run of the WO-X05 frame-budget probe (v1: receipts/
WO-X05-laneA.md; v2: receipts/PERF2-laneA.md) against the
v3 bundle tree state — the tree the playtest bundle
(skidz-bundle-v3-8ae4ec15a878, receipts/BUNDLE-REFRESH3-
laneA.md) was assembled from this wave. Measurement only:
no client code changed, PERF_DIALS unchanged, the probe
needed no fix.

## Method (same as Waves 4/11, stated plainly)

- tools/perf_probe.mjs as shipped: boots the real client
  through the boot_test stub harness, 60 warmup frames,
  whole-frame timing over 240 frames through the real rAF
  loop, then 200 iterations per system surface.
- Headless caveats carry over verbatim: the ctx is a no-op
  stub, so draw numbers are JS-side cost only (no raster/
  GPU); whole-frame timing runs in boot/menu state — the
  draw path runs in full, play-only update work idles.
  V1.update is the residual, labelled as such.
- **Scope honesty, restated from v2: this baseline is
  boot/menu state by construction. The play-state perf
  run remains the integration pass's debt — the Phase 1
  systems are still not in the frame loop, so their
  per-frame cost is unmeasured, not zero. This unit does
  not reach for it.**
- Load, honestly: this box is shared and heavily loaded
  right now (other campaigns + four factory lanes).
  Load average 22.85 / 23.18 / 19.10 at probe start,
  22–23 through all three runs — more than double v2's
  ~9–10. Three runs taken; the best whole-frame run is
  the headline, all three are tabled. The run-to-run
  spread is load-dominated this time (see Verdict), so
  the per-system direct timings are the numbers to
  compare across waves, not the whole-frame spread.

## Measured

| system | W11 run 1 | W11 run 2 | W11 run 3 | W13 run 1 | W13 run 2 | W13 run 3 | budget |
|---|---|---|---|---|---|---|---|
| map.update | 0.019 | 0.018 | 0.016 | 0.028 | 0.008 | 0.007 | 2.00 |
| map.draw | 2.249 | 1.971 | 2.535 | 3.009 | 1.609 | 4.014 | 6.00 |
| player.update | 0.001 | 0.001 | 0.001 | 0.001 | 0.001 | 0.001 | 0.50 |
| player.draw | 0.002 | 0.001 | 0.006 | 0.008 | 0.001 | 0.001 | 1.00 |
| v1.draw | 0.007 | 0.007 | 0.022 | 0.015 | 0.009 | 0.008 | 3.00 |
| juice.update | 0.000 | 0.000 | 0.000 | 0.003 | 0.000 | 0.000 | 0.25 |
| juice.drawWorld | 0.000 | 0.000 | 0.000 | 0.005 | 0.001 | 0.000 | 0.50 |
| juice.drawScreen | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 | 0.25 |
| ui.draw | 0.033 | 0.044 | 0.116 | 0.375 | 0.026 | 0.031 | 2.00 |
| **whole frame** | **3.247** | **3.091** | **2.843** | **10.905** | **1.820** | **5.773** | **16.70** |
| measured sum | 2.310 | 2.043 | 2.697 | 3.443 | 1.655 | 4.063 | — |
| residual | 0.937 | 1.048 | 0.146 | 7.463 | 0.164 | 1.710 | — |

(ms per call / per frame, JS-side cost only.)

## Verdict

Nothing over budget, in any run — including run 1, whose
10.905 ms whole frame (65% of budget) is scheduler noise
under load 23: its residual is 7.463 ms against per-system
direct timings totalling 3.443 ms, i.e. the frame loop
waited, the systems didn't grow. Stated exactly:

- The whole frame's best (1.820 ms) is 11% of the 16.7 ms
  budget, better than v2's best (2.843). No trend claimed
  either way: at this load the whole-frame number is a
  weather report, not a measurement. The comparable
  per-system timings say the tree did not get slower —
  map.draw's best (1.609) beats every v2 run, and its
  worst (4.014) is a load observation, still 1.5× under
  its 6.00 budget.
- map.draw's SHARE is unchanged: 87–99% of the measured
  system sum across the three runs (v2: 94–97%). It
  remains the only system within sight of its budget and
  the first target if a real-browser profile ever pushes
  the frame over.
- ui.draw (v2's watch item): 0.026 / 0.031 in runs 2–3 —
  back inside v2's observed band (0.033–0.116) — and
  0.375 in run 1, the same one-off spike pattern v2
  recorded for player.update, under double v2's load.
  Worst observation is still 5× under its 2.00 budget.
  The watch stands until the zone plate reads the live
  feed (integration pass re-measures, as v2 directed);
  nothing in this wave's tree changes the plate's draw
  path — npc.js's new population surfaces are not in the
  frame loop yet.

## Findings for the integration pass (carried + updated)

1. map.draw: still ~90%+ of measured cost. First target
   if a real-browser profile pushes the frame over.
2. ui.draw: watch item (above). Re-measure after the
   zone feed is wired into the loop.
3. Play-state perf run: still owed, still this pass's
   debt — restated, not reached for (see Method).

## Verification

- `node tools/perf_probe.mjs` → PERF PROBE DONE, OVER
  BUDGET: none (×3 runs, tabled above).
- `node tools/boot_test.mjs` → BOOT OK (180 frames,
  zero throws) at wave end.

## Chance doctrine

No randomness touched. Timings are measured, not
modelled; three runs tabled, none cherry-picked away —
the load-polluted run is printed, not buried.
