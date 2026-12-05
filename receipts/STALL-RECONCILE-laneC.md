# STALL RECONCILIATION — Lane C, Wave 9, Unit 1

Status: STOPPED on the brief's own evidence condition — no
code changed. The compiled polygon does NOT cover the
sidewalk in the playable world; it covers building ground.
Moving the stalls would put them inside solid collision.
The frame reconciliation is a coordinator call (options at
the end). Everything below was measured this session
against the shipped code and data.

## The ruling's premise, checked

Ruling: the compiled zone geometry is authoritative (built
from OSM); the package's U-038 places the blanket on the
south side; the five hastings-south stalls at y 2719 are
misplaced; move the stalls into merch_block_south, onto its
sidewalk edge — unless the polygon covers roadway rather
than sidewalk.

The polygon covers neither roadway nor sidewalk in the
playable world. It covers block interior and three named
buildings. Details:

## The playable world's geometry (client/js/map.js)

- Hastings Street rect: y 2622.77–2702.77 (centerY 2662.77,
  height 80). Main Street rect: x 6942.60–7022.60 (centerX
  6982.60). Playable Main × Hastings = (6983, 2663).
- The blanket row today: y = 2702.77 + 16 = 2718.77 ≈ 2719,
  x 7098–7689 (blanket-main-01 … cardboard-half-gore-05) —
  16 px south of the road's south edge. That is the game's
  own sidewalk convention: map.js places street-side points
  at road edge + 16 (see the place-placement code in
  map.js). The row stands on open ground — no building
  polygon contains the sampled stall-band point (7403,
  2719).

## The compiled polygon (client/data/corners.json)

- merch_block_south poly: [[7180,2915],[7626,2915],
  [7626,3043],[7180,3043]].
- Its construction (tools/rust/src/bin/build-corners.rs,
  from data/world.json): the OSM centreline intersection
  Main × Hastings = (7180, 2811); Hastings half-width
  ASSUMED 13 m → road south edge at 2811 + 104 = 2915;
  the polygon is the 16 m frontage band south of that
  assumed edge (2915–3043). In data/world.json's own frame
  it is a frontage band — not roadway.
- But the playable client does not share that frame.
  data/world.json's origin is (lat 49.276, lon −123.112);
  the playable street projection puts the Hastings
  centreline at y 2663 where world.json puts it at 2811
  (Δy ≈ +148), and Main at x 6983 vs 7180 (Δx ≈ +197).
- Read as playable coordinates — which is how
  v1-corners.js reads it — the polygon's footprint
  (x 7180–7626, y 2915–3043) is block interior between
  Hastings (ends y 2703) and Pender (y 3263–3327):
  - it intersects the playable building footprints of
    'DTES building', 'Dawson Building', and 'Maple Hotel'
    (Map.buildings bounding boxes);
  - the sample point (7600, 3020) is INSIDE the Dawson
    Building polygon (point-in-polygon, Map.buildings);
  - the Garlane Pharmacy place sits at (7658, 3004),
    inside the footprint.
  Buildings are rasterized into the collision grid
  (map.js fillPolygon over every building), so stalls
  moved to the polygon would stand inside solid ground —
  unreachable, undrawable as street furniture.
- The frame tangle is bigger than this zone: the
  playable building layer is itself projected in a
  different frame from data/world.json (world.json's
  Dawson Building poly sits at x 6759–7069, y 2532–2691;
  the playable Map.buildings Dawson sits at ~(7636,
  2987)+), while Map.places tracks world.json closely
  (Carnegie POI: world (6954, 3004), playable place
  (6927, 3007)). And the Wave 8 benches/Carnegie stall
  "hits" are frame accidents: blanket-main-pender-07 at
  playable (7039, 2916) falls 1 px inside benches_south's
  y-range, but in playable geography it stands on Main's
  east side south of Hastings — not west on the benches.

## What the playable sidewalk actually is

South of Hastings, in playable coords: y 2703 (road edge)
to the building line. The blanket row already stands on
it, at y 2719, under the game's own +16 convention. A
playable-frame blanket zone would run roughly x 7023
(Main's east edge) → the alley, y 2703–~2743 — but
redrawing the compiled polygon is not this lane's call:
the brief forbids editing the polygons, and every zone
surface (U-027 feed, U-030 UI, U-029b merch) reads them.

## Decision needed (coordinator)

How to reconcile the compiled corners frame with the
playable frame. Options, unranked:
(a) recompile corners.json in the playable projection
    (rebuild build-corners against the client's street
    geometry instead of data/world.json's frame);
(b) apply a frame transform in v1-corners.js at load
    (translate/scale the compiled polys into playable
    coords — note the frames differ by more than a pure
    translation: the compiled road gap is 208 px vs the
    playable road height of 80 px);
(c) re-anchor merch_block_south alone to the playable
    sidewalk band above, leaving the other five zones
    in the compiled frame.

Until then: the blanket row trades at catalog under the
legacy path (unchanged from Wave 8), and the zone merch
rules bite exactly where a zone polygon genuinely
contains a stall in playable coords. The U-029b logic
prices any stall that stands in a zone, whichever option
is chosen — no merch code needs to change when the
geometry is reconciled.

## G4 manual section (draft)

§THE TWO MAPS — The block keeps two maps of itself. One
was drawn from the survey data, corner by corner, with
the blanket market laid along the south frontage of
Hastings. The other is the map you walk: its Hastings
runs a hundred and fifty pixels north of the survey's,
and its buildings stand in a third alignment again. The
blanket row stands on the walked map's sidewalk, where
the game's own rule puts street furniture — sixteen
pixels off the road's edge. The survey's blanket zone,
read on the walked map, falls inside the Dawson
Building. Neither map is lying; they were never pinned
to each other. Until someone pins them, the row trades
at catalog and the zone rules bite only where the two
maps happen to agree.
