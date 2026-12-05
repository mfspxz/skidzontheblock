# PERF BASELINE v2 (Lane A, Wave 11, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Re-run of the WO-X05 frame-budget probe (receipts/
WO-X05-laneA.md) against the current tree — the
before-integration picture, taken the same way, so the
coordinator's integration pass has a baseline to measure
its wiring against. Measurement only: no client code
changed, PERF_DIALS unchanged, the probe needed no fix.

## Method (same as Wave 4, stated plainly)

- tools/perf_probe.mjs as shipped: boots the real client
  through the boot_test stub harness, 60 warmup frames,
  whole-frame timing over 240 frames through the real rAF
  loop, then 200 iterations per system surface.
- Headless caveats carry over verbatim: the ctx is a no-op
  stub, so draw numbers are JS-side cost only (no raster/
  GPU); whole-frame timing runs in boot/menu state — the
  draw path runs in full, play-only update work idles.
  V1.update is the residual, labelled as such.
- Load, honestly: this box is shared (other campaigns
  running). Load average 9.12 / 10.19 / 9.74 at probe time,
  memory 6.4 of 7.9 GB used. Three runs taken; the best
  whole-frame run is the headline, all three are tabled.
  Wave 4 tabled two runs on an unrecorded load.

## Measured

| system | W4 run 1 | W4 run 2 | W11 run 1 | W11 run 2 | W11 run 3 | budget |
|---|---|---|---|---|---|---|
| map.update | 0.044 | 0.011 | 0.019 | 0.018 | 0.016 | 2.00 |
| map.draw | 3.123 | 3.358 | 2.249 | 1.971 | 2.535 | 6.00 |
| player.update | 0.277 | 0.001 | 0.001 | 0.001 | 0.001 | 0.50 |
| player.draw | 0.001 | 0.009 | 0.002 | 0.001 | 0.006 | 1.00 |
| v1.draw | 0.015 | 0.009 | 0.007 | 0.007 | 0.022 | 3.00 |
| juice.update | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 | 0.25 |
| juice.drawWorld | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 | 0.50 |
| juice.drawScreen | 0.000 | 0.000 | 0.000 | 0.000 | 0.000 | 0.25 |
| ui.draw | 0.022 | 0.026 | 0.033 | 0.044 | 0.116 | 2.00 |
| **whole frame** | **4.237** | **3.878** | **3.247** | **3.091** | **2.843** | **16.70** |
| measured sum | 3.483 | 3.413 | 2.310 | 2.043 | 2.697 | — |
| residual | 0.754 | 0.464 | 0.937 | 1.048 | 0.146 | — |

(ms per call / per frame, JS-side cost only.)

## Verdict

Nothing over budget, in any run. The whole frame's best
(2.843 ms) is 17% of the 16.7 ms budget; even the slowest
of the three runs (3.247 ms) beats Wave 4's best (3.878).
No system regressed materially past its Wave 4 share:

- map.draw is cheaper in absolute terms than Wave 4 in
  every run (1.971–2.535 vs 3.123–3.358) despite map.js
  having gained the zone layer and the dwell fix since.
  No cause claimed — the numbers are the numbers, on a
  shared box. Its SHARE is unchanged: 94–97% of the
  measured system sum, same as Wave 4's 85–98%. It
  remains the only system within sight of its budget
  and the first target if a real-browser profile ever
  pushes the frame over.
- ui.draw is the one system that grew in absolute terms
  across all three runs (0.033–0.116 vs Wave 4's
  0.022–0.026) — consistent with the U-030 zone plate's
  added draw work (ui.js 26,066 → 30,669 bytes since
  Wave 4). The worst observation, 0.116 ms, is still
  17× under its 2.00 ms budget, and the run-3 spike did
  not reproduce in runs 1–2 (the same one-off pattern
  as Wave 4's player.update 0.277). Recorded as a
  WATCH item, not a regression: the integration pass
  should re-measure ui.draw once the plate reads the
  live zone feed instead of the standing derivation.

## Findings for the integration pass

1. map.draw: still ~95% of measured cost. First target
   if a real-browser profile pushes the frame over.
2. ui.draw: watch item (above). Re-measure after the
   zone feed is wired into the loop.
3. This baseline is boot/menu state by construction —
   the Phase 1 systems (governor, sync, encounters,
   day cycle) are not in the frame loop yet, so their
   per-frame cost is unmeasured, not zero. The pass
   that wires them owes a perf run in play state
   before anyone claims the frame still fits.

## Verification

- `node tools/perf_probe.mjs` → PERF PROBE DONE, OVER
  BUDGET: none (×3 runs, tabled above).
- `node tools/boot_test.mjs` → BOOT OK (180 frames,
  zero throws) at wave end.

## Chance doctrine

No randomness touched. Timings are measured, not
modelled; three runs tabled, none cherry-picked away.
