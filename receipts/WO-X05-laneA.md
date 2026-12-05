# WO-X05 PERFORMANCE SLICE — FRAME-BUDGET PROBE (Lane A, Wave 4, Unit 2)

Naming note: the dev plan's WO-X05 slot says "press kit";
this unit is the performance slice as briefed by the
coordinator (tools/perf_probe.mjs). No client files changed.

## Built

tools/perf_probe.mjs — a frame-budget harness that boots the
real client through the boot_test stub harness, pumps warmup
frames, times whole frames through the real rAF loop, then
times each system's update/draw surface directly (the same
module instances main.js runs) and reports against the
budget table in its exported PERF_DIALS (frame 16.7 ms;
per-system budgets inside). Measurement only — no
optimization work, per brief.

Method caveats, stated plainly:
- Headless ctx is a no-op stub: draw numbers are JS-side
  cost only, no raster/GPU time. Real-browser draw will cost
  more; the probe ranks systems, it does not certify 60 fps.
- Whole-frame timing runs in boot/menu state: the draw path
  runs in full; play-only update work idles.
- V1.update takes main.js's internal game object and cannot
  be called directly; it is reported as the residual
  (whole frame − directly measured systems), labelled.

## Measured (two runs, Node on this VM, 200 iters/system)

| system | run 1 ms | run 2 ms | budget ms | verdict |
|---|---|---|---|---|
| map.update | 0.044 | 0.011 | 2.00 | ok |
| map.draw | 3.123 | 3.358 | 6.00 | ok |
| player.update | 0.277 | 0.001 | 0.50 | ok |
| player.draw | 0.001 | 0.009 | 1.00 | ok |
| v1.draw | 0.015 | 0.009 | 3.00 | ok |
| juice.update | 0.000 | 0.000 | 0.25 | ok |
| juice.drawWorld | 0.000 | 0.000 | 0.50 | ok |
| juice.drawScreen | 0.000 | 0.000 | 0.25 | ok |
| ui.draw | 0.022 | 0.026 | 2.00 | ok |
| **whole frame** | **4.237** | **3.878** | **16.70** | **ok** |
| measured sum | 3.483 | 3.413 | — | — |
| residual (v1.update + glue) | 0.754 | 0.464 | — | — |

## Over budget

None. Every system is inside its budget and the whole frame
sits at roughly a quarter of the 16.7 ms budget on JS-side
cost. One name for the ship decision anyway: **map.draw is
~85–98% of the measured system cost** (3.1–3.4 ms of ~3.4 ms)
— it is the only system within sight of its budget and the
obvious first target if a real-browser profile ever pushes
the frame over. player.update's run-1 0.277 ms did not
reproduce (0.001 ms run 2); both are far under budget.

## Verification

- `node tools/perf_probe.mjs` → PERF PROBE DONE, exit 0
  (both runs above).
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after the probe landed.

## Chance doctrine

No randomness touched. Timings are measured, not modelled.
