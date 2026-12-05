# SMALL REMAINDERS (v13) — blanket_pricing, ride_parking, night_loop_space

**Lane:** small test remainders, 2026-11-24. Scope: the three suites
named in receipts/V13-INTEGRATION.md. File ownership honoured:
test files only; **no client code edited** (a playtest lane owns
the live tree). Verification boundary: **TEST-VERIFIED** for the
one suite fixed; the other two suites' remaining failures are
proven client-side defects, named precisely below for their
owning lanes. No dist/ rebuilt, nothing deployed.

## 1. blanket_pricing_test — FIXED, test-side. 37/37 green.

Before: 37 checks, 2 failures. The Pender probe point
(162805.6, 139639.8) stood 0.19 px inside merch_block_main_east's
south edge (zone poly maxY 139640), so it priced at the blanket
$9 instead of the package's $12 Pender reset. Cause: at the
32 px/m frame, Pender's centreline (Map data, self-converted)
lands essentially coincident with the zone's south boundary —
the old probe literal was the centreline itself.

Fix (tools/blanket_pricing_test.mjs, the world-scale receipt's
own prescription, quoted in V13-INTEGRATION): the probe moves
**1 m south** — `py = pender.centerY + 32` — still on Pender's
roadway, now in no zone, pricing $12. No assertion changed.
After: **BLANKET PRICING OK: 37 checks, 0 failures.**

## 2. ride_parking_test — 148/149. CLIENT DEFECT, not fixed here.

The one failure stands: `skateboard: not inside a building
footprint`. The dealt placement is entirely client-side (the
test supplies no coordinates), and the failure is provable to
one code path:

- Dealt evidence (probe run, this lane): skateboard at
  **(212417.9, 158048.7)**, anchor (212290, 157738) — inside the
  footprint polygon of the building named "DTES building", on a
  walkable tile (the suite's walkable check passes). The dealt
  point sits ~336 px from its anchor.
- **Defect: `client/js/v1-entities.js`, `parkingSpot(x, y)`,
  line 931 — `return first;`.** `placeAt` routes every ride
  through `parkingSpot` (line 922). Its ring search (lines
  925–930) returns only candidates proven walkable AND outside
  every footprint via `insideFootprint` (line 906); when the
  search exhausts, line 931 returns `first` (the
  `nearestWalkable` result) **unconditionally — including when
  `first` is itself inside a footprint**, the exact sliver case
  the function's own comment (lines 903–905) names. An
  inside-footprint dealt point can reach the output only via
  line 931.
- Contributing pre-rescale constants in the same neighbourhood
  (owner's call, not asserted as the cause): the ring search
  caps at radius 128 px (line 925; 4 m at 32 px/m, was 16 m),
  and `rideParkingAnchors` insets anchors 12 px from block edges
  (lines 894–901; 0.375 m at the life-size frame, was 1.5 m).
- **Owner: WO-18 / rides lane.** Suggested shape (not applied):
  keep searching past 128 px or return a checked fallback —
  never an unchecked point.

## 3. night_loop_space_test — 8/12. CLIENT DEFECT, not fixed here.

The four failures stand (this lane measured 4, both runs;
V13-INTEGRATION recorded 3 — the fourth, "exposure records
accumulate", is a direct consequence of the same zero digs):
0 digs, 0 dug nights, 0 exposure nights across all six arms
× 600 nights through the shipped seam. The test replicates
main.js's spot registry exactly and passes `Map` exactly as
the shipped call site does (`client/js/main.js` line 475) —
this is shipped behaviour, not a test artefact.

- Measured (probe run, this lane): Map extents are now
  220,589 × 181,675. Projected through the seam, the four spots
  the suite uses land at route-space (632, 671), (736, 672),
  (694, 660), (696, 671) — **184–249 px from the nearest route**
  (route-alleys in every case), against a largest digger search
  radius of **95 px** (`client/js/sleep.js` line 240,
  digger-shovel). Zero digs is mathematically forced.
- **Defect: `client/js/sleep.js`, `projectPlacementToRouteSpace`,
  lines 189–198, on a stale premise stated at line 172** —
  "the shipped loop's world is a GIS projection 21,494 × 13,804
  px". The projection scales by the FULL world width; the
  32 px/m rescale grew the world ~10.3× in width and moved the
  origin NW (Stanley Park frame), so the DTES cluster — which
  at the old frame projected beside the Pender/Hastings routes —
  now projects into the alley loop's dead interior, beyond
  every search radius. The dig math, routes, and dials are
  untouched and consistent; the seam's frame premise is what
  the rescale broke.
- **Owner: sleep lane.** Suggested shape (not applied): project
  over the play-area (DTES slice) extents the route frame was
  tuned against, not the full world — or pass a world window at
  the main.js call site. The suite's regression-guard arm
  (unprojected world pixels → 0 digs) still passes, so the F1
  guard itself is intact.
- Test-side housekeeping done here: the suite header's stale
  frame figure (21,494×13,804) updated to the current extents
  with the old figure kept as provenance. No assertion changed.

## Gate

- blanket_pricing_test: **37/37** (was 35/37).
- ride_parking_test: 148/149 — skateboard failure stands,
  client defect §2 above.
- night_loop_space_test: 8/12 — four failures stand, client
  defect §3 above.
- boot_test: **BOOT OK** on the tree as left.
