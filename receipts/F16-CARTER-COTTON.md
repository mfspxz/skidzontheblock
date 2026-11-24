# F-16 — The Carter-Cotton pinch: streets win their own ground

**Lane:** F-16 fix, world/collision, 2026-11-24.
**Source:** docs/playtest/BASELINE-V13.md F-16 (NEW, playtest wave v13/v13.1).
**Result: FIXED, TEST-VERIFIED in-tree. NOT deployed** (live still
serves v13.1; this lands with the next bundle).

## The defect as reported

The Carter-Cotton Building footprint (OSM way 124047020) intrudes
into the Hastings collision band at x ≈ 142,490–143,010: band-centre
and north rows solid for ~520 px, only a southern gutter
(y ≈ 137,220+) threading. S11's pilot was held at the wall from
hour ~13 to ~17 and starved in the meantime; S1's cross-town walk
logged 169 stuck-recoveries. A player walking the road centre east
from Cambie hits a wall the map does not explain.

## Reproduction — measured, from the shipped geometry + code

The collision grid (client/js/map.js) is built from building
polygons ONLY (`fillPolygon` for every building, plus the world
borders and the port block). Streets are never carved: a road is
open only where no footprint covers it. One precedent exists —
the port block carves its shore corridor after re-filling
precinct buildings, in its own words: "the one footprint that
swallows it whole in the data loses to the street."

Why this footprint swallows the street — a layer offset, measured
over the whole layer, not inferred from one building:

- Every one of the 2,157 dealt footprints in
  client/js/dtes-geometry.js sits at a uniform translation of
  **(+2322, +1781) px** from its OSM geometry projected through
  the game's own frame (map.js's projection: origin
  49.320/−123.170, 32 px/m, lon scaled by cos(originLat)).
  Measured per building on bbox min corners: Δx ∈ [2321.1,
  2322.0], Δy = 1781.1 everywhere — sub-pixel compiler rounding,
  no exceptions, shapes and sizes identical. In metres:
  +72.6 m east, +55.7 m south.
- Carter-Cotton at its true projected position: bbox
  x [140,170, 140,924], y [134,278, 135,481] — its south edge
  clears the Hastings band's north edge (y 136,951) by
  **1,469 px (45.9 m)**. Dealt, it stands at y up to 137,262 —
  **9 px from the band's south edge** (band [136,951, 137,271]) —
  covering the centre row across x [142,498, 142,997].

Before-probe (scratch probe against the real Map module,
body box 6×8 px per SPAWN_SIDEWALK; logs in
~/workspace/skidz-f16-scratch/before.txt):

- Hastings centre row, Cambie → Main: **572/1431 cells open**.
- Body-walk confined to the Hastings band, Cambie → Main:
  **BLOCKED** (52,832 body cells visited, no through-route).
- Carter-Cotton samples inside the polygon and inside a street
  rect: 472/476 solid — the street's ground was the building's.

Alternatives measured and rejected:

- **Translate the whole building layer by (−2322, −1781).**
  A full-depth-seal census (a street column counts sealed when
  every band row is covered) shows the avenues stay sealed in
  BOTH frames — Hastings 34 sealed runs dealt vs 34 at true
  positions, Pender 13 dealt vs **35** true — because the dealt
  bands (8–10 m) are narrower than the real road allowances and
  real frontage footprints overlap them in any frame; off-band
  open ground is what carries movement today. The translation
  would move every pinch to a different address, re-deal every
  facade/door/art rect on the map, and buy no open streets.
  It is a world-alignment decision above this lane, recorded
  here, not taken here.
- **Move Carter-Cotton alone to its true position.** Its true
  lot is occupied in the dealt frame by four other dealt
  buildings (301848104, 301848106, News-Advertiser Building
  301849520, Charles Chang Innovation Centre 363411862) and
  eight dealt alley/footway lines — the whole block is dealt
  in the shifted frame, consistently. Moving one building
  stacks it on its neighbours.

## The fix (client/js/map.js)

The port's rule, dealt for the whole street network:

1. `clearGridRect` relocated beside `fillGridRect` (pure move,
   no behaviour change) so the carve can use it.
2. **After the port block**, every dealt avenue and cross
   street carves its own rect back open
   (`clearGridRect(road.x, top, road.width, …)`), each carve
   clipped at the water's south edge — cross streets run north
   into the inlet, and the water owns its ground (Main's line
   through the shore is already dealt by the shore corridor
   and the dock). The four border stamps are re-dealt after
   the carve, so the world edge stays sealed where street
   rects reach it. No footprint moves, none shrinks; the
   drawing is untouched. Collision alone yields, exactly
   where a footprint swallows a street.
   - Why last, measured mid-lane: the port re-fill restores
     WHOLE polygons for buildings whose bounds clip the
     precinct, and three reach south across Powell — way
     136570544 (centre-row run [144,459, 148,315]), the
     Malkin Building 136258926 ([151,947, 153,627]), way
     136258924 at Carrall. The carve's first placement (before
     the port block) was re-sealed by that re-fill on exactly
     those runs; the suite caught it, the carve moved last,
     and Powell's centre row is open end to end.
3. **Spawn coupling** (the carve's one side effect, caught by
   spawn_traffic_test §A): opening the streets changed what
   the spawn searches find. The Pigeon Park ring search took
   the nearest fitting ground — which the carve had just made
   the Hastings roadway itself (2 §A failures: spawn inside
   the Hastings rect, body box touching it; attribution
   proven — the same suite runs 52/52 on a pristine HEAD
   export). The sidewalk rule is now a stated predicate,
   `offRoadway(x, y)` (centre outside every road rect, body
   box touching none), and both outward searches — the
   Pigeon Park rings and sidewalkCorner's band fallback —
   require it alongside `bodyFitsAt`. Pigeon Park's spawn
   now stands at (153583, 137451), corner 'park': the base
   point's own latitude, off every road, on fitting ground.

## Proof

New suite **tools/f16_carter_cotton_test.mjs — 11/11 PASS**
(also listed in the replay manifest, as it lands):

- Carter-Cotton's dealt footprint byte-identical to the
  shipped geometry (the fix moved nothing);
- Hastings centre row Cambie → Main **1431/1431 open**
  (before: 572/1431);
- band-confined body-walk Cambie → Main **REACHED**
  (before: BLOCKED);
- every avenue centre row open Cambie → Clark (7 avenues,
  Powell included); every cross-street centre column open
  Powell → Prior (13 streets);
- Carter-Cotton still stands: **1550/1550** footprint samples
  more than one cell from any street rect are solid, and zero
  open samples lie deeper — the 63 open samples sit within
  19.9 px of the band's north edge, the single cell row the
  wall face and the road edge share under the grid's
  whole-cell rule (the same rounding fillPolygon fills by);
- world borders sealed on all three probed edges;
- every spawn point off the roadway, point and body box.

After-probe: street-rect samples inside the Carter-Cotton
polygon **0/476 solid** (before: 472/476).

Neighbours, all green: boot OK · world_scale OK (spawn →
Stanley Park reachability re-proven) · port 52/52 ·
spawn_traffic 52/52 · dial_sheet 203/203 · bathhouse 59/59 ·
bus 40/40 · furniture 46/46 · live_defects 16/16 ·
park_survey 455/455 · parks_gap 49/49 · ride_parking 149/149 ·
rides_physics 12/12 · teamjerks 31/31 · tip 24/24 ·
trainyards 34/34 · washrooms 247/247.

Full regression (`node tools/replay_regression.mjs`):
**112/120 suites, 6,658/6,670 checks** — against the v13.0
playtest baseline's 105/120, 6,396/6,444. The 8 red suites
are ALL baseline reds, same owners (bundle 61/63,
credits, integration_closure, respawn_body, secret_loop,
transit_live 27/28, unwired_world_loop, last_remainders
35/39). **Zero new reds.** One flip is this fix's own
mechanism: ride_parking 148/149 → 149/149 (the parked
skateboard's cell stood inside a street-swallowed footprint;
the ground is the street's again). The other flips since
the baseline (blanket_pricing, night_loop_space, rides,
rides_physics, wave3_cast_stock, wave4_cast) carry no
mechanism in this change and are NOT claimed — the tree
moved under several lanes between the baseline and this run.
The manifest guard still fails on 29 other unlisted suites
(pre-existing bookkeeping debt, consolidation-60's note);
this lane's suite is listed, per the manifest's own
convention — the manifest now enumerates 121 suites.

## Boundary

TEST-VERIFIED in-tree at body-box resolution against the
real Map module. NOT claimed: embodied proof — a pilot
walking Hastings at band centre in a live browser belongs
to the playtest pipeline (Chromium is down on this VM; the
03:00 capture and the F-02 traffic probe are owed there
too). Not touched: the drawing (Carter-Cotton still renders
from the shipped footprint, which overlaps the band's north
edge on screen — collision/visual separation on
street-swallowed ground is the port precedent's own shape),
the building layer's uniform offset (recorded above as a
measured fact and a decision above this lane), dist/, live.
