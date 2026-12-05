# SLEEP PROJECTION FIX — the seam's stale frame, corrected

**Lane:** sleep projection fix, 2026-11-24. Defect proven in
receipts/SMALL-REMAINDERS-V13.md §3 (owner: sleep lane; suggested
shape: project over the DTES slice extents, not the full world).
File ownership honoured: `client/js/sleep.js` projection +
`tools/night_loop_space_test.mjs` fixture only. Dig math,
routes, and dials untouched. No dist/ rebuilt, nothing deployed.
Verification boundary: **TEST-VERIFIED**.

## The defect

`projectPlacementToRouteSpace` (sleep.js) scaled placements by
the FULL world width on the premise stated in its comment —
"the shipped loop's world is a GIS projection 21,494 × 13,804
px". That was true when the seam was written: the world WAS the
DTES slice. The 32 px/m life-size rescale kept the slice's
east/south edges and moved the origin NW (world now
220,589 × 181,675), so the full-world projection shrank the
slice ~10× and dropped the DTES cluster into the alley loop's
dead interior.

## Before (measured, probe run this lane)

Projected through the shipped seam, the suite's placements land
at route-space (632, 671), (736, 672), (694, 660), (696, 671) —
**184–249 px from the nearest route** (route-alleys in every
case) against a largest digger search radius of **95 px**
(digger-shovel). Result: **0 digs, 0 dug nights, 0 exposure
nights across 3,600 dealt nights** — mathematically forced, not
a tuning miss. (Probe numbers reproduce SMALL-REMAINDERS §3
exactly.)

## The fix

The projection window is now the DTES slice the route frame was
tuned against, read off the world's own dealt street network:
every avenue starts at the slice's west edge and every cross
street at its north edge, and both run to the world's far
edges, so the window is `streets[0].x / crossStreets[0].y →
world.width / world.height`. Measured window: origin
(134,675, 126,460), extents 85,914 × 55,215 px — the old world
at the uniform ×4 rescale (21,478 × 13,804 in old px; the 16 px
width delta is the new frame's own longitude scale, not a
fudge). The placement is translated by the window origin,
scaled uniformly (route width / window width), letterboxed
vertically — the seam's original construction, over the frame
it was tuned on. A world with no dealt network (module
callers) keeps the full-extents projection it always had;
placements in the open territory west/north of the slice
project outside the route frame, which is the honest
geography — no route passes there.

Projected positions after the fix (same probe): shelter
(56, 265) 24 px from route-alleys; doorway (322, 268) 33 px
from route-pender; couch (214, 236) 64 px from route-pender;
squat (220, 267) 33 px from route-pender — every arm inside
every digger's search radius (80–95 px).

## Test-side change (owned, minimal)

The suite's seam-fixture point (4650, 2747) was an old-frame
coordinate; at the 32 px/m frame that ground is open territory
north-west of the slice and projects off-frame by design. The
fixture now uses a real loop placement — the Hastings & Main
spawn (Map.spawnPoints[1]) — with every assertion unchanged in
meaning (no mutation, fields ride through, lands inside the
route frame, null world passes through). No other assertion in
the suite was touched; the header's frame figures were already
corrected by the small-remainders lane.

## Proof

- `tools/night_loop_space_test.mjs`: **12/12 ALL PASS**
  (was 8/12). Through the seam: **652 digs across 3,600 dealt
  nights** (shelter 47, doorway 158, squat 126, in-place
  Hastings & Main 184, in-place Pigeon Park 137; couch 0 digs
  but 142 exposure nights — the sim's own behaviour, no
  assertion asks a couch to be dug). Rough spots genuinely
  dug ✓; exposure records accumulate (1,021 nights with
  exposure > 0) ✓; every dig names digger, route, hour, and
  exposure at/over threshold ✓; determinism through the seam
  byte-identical ✓. The regression-guard arm still passes:
  unprojected world pixels see zero digs (the F1 defect,
  reproduced on demand).
- `tools/boot_test.mjs`: **BOOT OK** (180 frames, no throw).

## Boundary

TEST-VERIFIED in-tree. The fix rides the next integration /
deploy; the live bundle is unchanged by this lane.
