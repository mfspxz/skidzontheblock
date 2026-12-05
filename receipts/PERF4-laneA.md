# PERF BASELINE v4 (Lane A, Wave 15, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Re-run of the WO-X05 frame-budget probe (v1: receipts/
WO-X05-laneA.md; v2: PERF2; v3: PERF3) after the Wave 15
map render cut (receipts/MAP-RENDER-laneA.md). One probe
addition, labelled in the probe source: a play-adjacent
scenario, `map.draw@main-hastings` — the map layer with
the camera on Main & Hastings (view 6503,2393,960×540,
full place set), the view the boot-state camera never
sits on. Map layer only: the zone plate is ui.draw fed
by integration wiring and is not expressible here.
**The true play-state run remains the integration
pass's debt — restated, not reached for, as in v2/v3.**

## Method (same as Waves 4/11/13)

- tools/perf_probe.mjs: boots the real client through
  the boot_test stub harness, 60 warmup frames,
  whole-frame timing over 240 frames through the real
  rAF loop, then 200 iterations per system surface.
  Headless caveat unchanged: ctx is a no-op stub, so
  draw numbers are JS-side cost only (no raster/GPU).
- Load: 23.69 / 18.80 / 17.45 at start, ~18–24 through
  the runs — the same weather as v3 (22–23), so the
  per-system direct timings compare across waves; the
  whole-frame spread remains load-dominated. Three
  runs, all tabled, best is the headline.

## Measured

| system | W13 run 1 | W13 run 2 | W13 run 3 | W15 run 1 | W15 run 2 | W15 run 3 | budget |
|---|---|---|---|---|---|---|---|
| map.update | 0.028 | 0.008 | 0.007 | 0.022 | 0.265 | 0.089 | 2.00 |
| map.draw | 3.009 | 1.609 | 4.014 | **0.124** | **0.109** | **0.371** | 6.00 |
| map.draw@main-hastings | — | — | — | 0.385 | 0.357 | **0.118** | 6.00 |
| player.update | 0.001 | 0.001 | 0.001 | 0.007 | 0.001 | 0.001 | 0.50 |
| player.draw | 0.008 | 0.001 | 0.001 | 0.006 | 0.025 | 0.005 | 1.00 |
| v1.draw | 0.015 | 0.009 | 0.008 | 0.106 | 0.016 | 0.251 | 3.00 |
| juice.update | 0.003 | 0.000 | 0.000 | 0.004 | 0.003 | 0.000 | 0.25 |
| juice.drawWorld | 0.005 | 0.001 | 0.000 | 0.005 | 0.004 | 0.000 | 0.50 |
| juice.drawScreen | 0.000 | 0.000 | 0.000 | 0.004 | 0.000 | 0.000 | 0.25 |
| ui.draw | 0.375 | 0.026 | 0.031 | 0.342 | 0.109 | 0.547 | 2.00 |
| **whole frame** | **10.905** | **1.820** | **5.773** | **0.739** | **0.857** | **3.765** | **16.70** |
| measured sum | 3.443 | 1.655 | 4.063 | 1.003 | 0.889 | 1.382 | — |
| residual | 7.463 | 0.164 | 1.710 | −0.265 | −0.032 | 2.382 | — |

(ms per call / per frame, JS-side cost only. Negative
residuals in runs 1–2: at this load the directly timed
systems can sum above the separately timed frame mean —
the whole-frame number is a weather report, as v3
stated; the per-system rows are the comparison.)

## Verdict

- **map.draw, same scenario, same method: best
  1.609 → 0.109 ms (≈15×), worst 4.014 → 0.371.**
  Against its 6.00 budget it went from "the only system
  within sight of its budget" to 16–55× under it.
- **map.draw@main-hastings (new scenario): best
  0.118 ms.** Its pre-change reference is the Unit 1
  measurement (same no-op-ctx style, load ~17.5):
  7.291 ms/call at this camera, of which 5.909 ms was
  the view-independent road layer. The op stream at
  this camera fell 5,622 → 396 (MAP-RENDER receipt).
- **Share: map.draw is 12–27% of the measured system
  sum** across the three runs (v3: 87–99%). The
  three-wave finding — map.draw first, everything else
  noise — is closed. No system is over budget in any
  run; the whole frame's best (0.739 ms) is 4% of the
  16.7 ms budget.
- What remains on top varies by run (ui.draw 0.109–
  0.547, residual load noise) — no new first target is
  named at these magnitudes; ui.draw's standing watch
  (re-measure when the zone plate reads the live feed)
  carries to the integration pass unchanged.

## Findings for the integration pass (updated)

1. ~~map.draw~~ — CUT (Wave 15). If a real-browser
   profile ever indicts the map again, the named next
   cut is the cached static layer (MAP-RENDER receipt).
2. ui.draw: watch item, unchanged — re-measure after
   the zone feed is wired into the loop.
3. Play-state perf run: still owed, still this pass's
   debt — the play-adjacent map scenario above is the
   map layer only and does not discharge it.

## Verification

- `node tools/perf_probe.mjs` → PERF PROBE DONE, OVER
  BUDGET: none (×3 runs, tabled above).
- `node tools/boot_test.mjs` → BOOT OK (180 frames,
  zero throws) at wave end.
- `node tools/map_render_test.mjs` → MAP RENDER OK
  18/18 (the equivalence bar this cut was held to).

## Chance doctrine

No randomness touched. Timings are measured, not
modelled; all three runs tabled, the load-polluted
ones printed, not buried.
