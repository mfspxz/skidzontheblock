# U-026 CORNER ZONES RUNTIME — Lane C, Wave 5, Unit 2

Production package U-026 [GEOGRAPHY]: files client/js/
v1-native-block.js, client/js/v1-corners.js, client/data/
corners.json; deps U-003/U-004 compiled corner data. Package
test: load at Main & Hastings, zone boundaries render with
distinct visual styles for merch blanket, Native Block, and
bench areas.

## Built

client/data/corners.json (new) — the runtime copy of the
U-004 compiled record (repo data/corners.json via
build-corners: 6 zones, polygons in world px, Main × Hastings
at 7180,2811, rules verbatim) with the U-026 presentation
layer merged per zone: label, kind, style (fill, edge,
pattern, pattern colour/step, edge width, label colour).
Geometry and rules are the compiled record untouched; style
is presentation. Derivation was a one-off merge over the
compiled file — re-run the merge if U-004 recompiles.

client/js/v1-corners.js (new) — the runtime:
- CORNER_ZONES normalized with bbox, area, centroid precomputed.
- pointInPolygon (ray cast), zonesAt / zoneAt, zoneById,
  zonesByKind. OVERLAP RULE: the compiled zones overlap
  (benches inside the Carnegie reach; Main-east merch crossing
  the south merch block) — lookup is deterministic, smallest
  containing zone wins; zonesAt returns the full stack in that
  order. The intersection point itself (7180,2811) is in no
  zone: the crossing is not a corner.
- createCornerTracker: feed positions, get {zone, entered,
  exited} crossings — the runtime U-027/U-030 build on.
- drawZone / drawCorners: boundary path, ground fill, pattern
  clipped to the polygon, edge stroke, label — in world
  coordinates, host owns the camera (v1-native-block idiom),
  optional view rect culls off-screen zones. Patterns per
  kind: merch-blanket = checker weave, native-block =
  horizontal stripes, benches = vertical planks, nw-corner =
  pharmacy crosses, carnegie = solid. All render numbers live
  in the style data (G3).

client/js/v1-native-block.js (wired) — imports the runtime:
init annotates every place with its zoneId via zoneAt; draw
renders the native_block zone boundary under its places;
getDebug exposes the native_block zone record.

## Acceptance — tools/corners_test.mjs, 43 checks, ALL PASS

- 6 compiled zones load; anchor 7180,2811; kinds present.
- Lookup at sample points inside each zone: merch south
  (7403,2979), merch main-east (7330,3300), native (7403,2643),
  benches (6940,2947), carnegie (6500,3300), NW (6732,2643).
- Outside: the intersection (7180,2811), east of the block
  (7700,2979), and (0,0) all resolve null.
- Overlaps resolve to the smallest zone; zonesAt(6940,2947)
  = [benches_south, carnegie_sw].
- Tracker: enter/stay/cross/leave events exact.
- Recording-canvas render proof: each named zone's op stream
  starts on its compiled polygon, fills/strokes/labels in its
  own style; the three streams are pairwise distinct and the
  patterns differ (checker / stripes / planks); drawCorners
  paints all six; off-view zones cull.

Full suite at unit end: 26/26 test files green, boot OK
(180 frames, zero throws) with the v1-native-block wiring
live in the game loop.

## Wiring notes (for the coordinator)

- v1-corners.js is not yet imported by main.js/map.js — the
  Native Block module is its first live consumer. A full-map
  draw pass is one line for the integration pass:
  drawCorners(ctx, view) inside the world draw, before
  entities. U-027 (zone status) and U-030 (transition events)
  consume createCornerTracker + zoneAt from this module.
- No main.js edits made, per lane rules.

## G4 manual section (draft)

§CORNERS — The twin's corners are zones, not vibes. Six zones
were compiled from the real block (U-004): two merch-blanket
stretches, the Native Block, the benches, the Carnegie
quadrant, and the NW pharmacy corner. Standing somewhere is a
geometric fact: the smallest zone containing you is your zone,
and the crossing at Main & Hastings belongs to none of them.
Each zone carries its compiled rules (who sets up, who hangs
out, who never does) and renders in its own style — checker
for the blankets, stripes for the Native Block, planks for
the benches — so the ground itself tells you where you are
before anyone says a word.
