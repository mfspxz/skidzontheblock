# TOPOGRAPHY — real elevation, pseudo-3D relief, slope physics

Lane: TOPOGRAPHY (Zack's order, 2026-11-23: "add some more
pseudo 3d... lets get real topography... and add visibility to
real elevation... lets add topo and physics"). Built on the
scale lane's 32 px/m frame (docs/WORLD-SCALE.md).

## 1. The elevation grid — real data, sourced

`client/data/elevation.json` — 345 × 284 cells at 20 m, aligned
to the world frame (origin lat 49.320 / lon −123.170, 32 px/m),
values int16 decimetres, base64. Baked by
`tools/build_elevation.py` (rerunnable; tiles + coverage cached
in ~/workspace/skidz-topo-scratch/).

- **Primary: NRCan HRDEM Mosaic DTM** (CanElevation series) —
  LiDAR-derived bare-earth elevation, CGVD2013 — one WCS 1.1.1
  GetCoverage from datacube.services.geo.ca/ows/elevation at
  20 m posts over the full frame (served lattice 531 × 186,
  read back from its own geotransform and resampled by true
  coordinates; 12.8% of posts nodata). This is the federal
  service on the same LiDAR lineage as the city's DEM.
- **Fill: AWS Terrain Tiles (terrarium), zoom 15** — an
  SRTM/CDED-class composite covering the whole frame including
  the harbour. It fills every HRDEM nodata post (offshore,
  coverage seams) and nothing else. Its 65 void pixels
  (pure black) are treated as sea.
- **City of Vancouver DEM, attempted first as ordered**: the
  portal's Digital Elevation Model (LiDAR 2013, ~1 m) ships
  only as a single 1.91 GB TIF zip with no API cut, and there
  is no API-served contours dataset (catalogue id `contours`
  verified 404, 2026-11-23). The HRDEM mosaic — which ingests
  municipal LiDAR including Vancouver's — is the practical
  city-grade path; the 1.91 GB zip remains the named upgrade
  if a future lane wants the last metre of fidelity.
- Vertical datums differ by source (HRDEM CGVD2013, tiles
  EGM-class) at sub-metre scale locally; immaterial here and
  recorded rather than hidden.

Validation (tools/topo_test.mjs, 18/18): inlet 1.3 m and
Siwash Rock 0.2 m (sea level); Main × Hastings 11.7 m and
Victory Square 18.8 m (the bench); False Creek flats 4.3 m;
the bench stands 17.2 m over the inlet at Oppenheimer; the
frame's NE shoulder reads 55.2 m. Two honest deltas:

- **Stanley Park**: grid max over the park bounds is 75.7 m
  vs the published park high of 64 m (Prospect Point, multiple
  published sources). The check is a bounds maximum, not the
  lookout post — the lookout's own coordinates could not be
  sourced from a dataset (the remembered pair lands in the
  inlet and reads −0.5 m), so no point check is claimed there.
  The bluff face itself is in the grid at grade 0.78.
- **Western North Shore slope**: both sources agree it reads
  low (single digits to ~10 m) along lon −123.105 while the
  frame's east shoulder rises properly. Recorded as the data
  says, not corrected by hand — no invented heights anywhere
  in the grid.

## 2. Pseudo-3D visibility (client/js/topo.js)

A separate relief module, hooked into map.js's ground pass by
one marked call (`Topo.drawRelief`, last in the ground pass):
an offscreen canvas at grid resolution carrying —

- **water**: cells ≤ 0.5 m painted near-opaque deep inlet
  blue, so Burrard Inlet exists on the ground for the first
  time (before this pass the harbour was grey land fill);
- **hillshade**: NW-lit shading from the grid's true gradient
  (3× exaggeration, shade only);
- **high-ground tint**: above 30 m a cool tint, so the park
  bluff and the north shoulder read as UP;
- **sight lines**: map.js `labelAlpha` now adds a reveal bonus
  from the real elevation difference (viewer above target:
  +1.2 m of reveal per metre of advantage, capped at 30 m;
  uphill earns nothing; no grid → bonus 0, shipped behaviour).

LANKY, named plainly: the relief is a shading overlay on the
flat plane, not true offset ground planes — buildings and the
park dioramas keep their own shading under a light relief
tint, and the relief draws over roads and park art alike.
True raised/lowered planes are future work; the shapes that
were absent (inlet, bench edge, bluff) now read.

## 3. Physics (client/js/elevation.js + player.js)

`slopeSpeedFactor(x, y, dirX, dirY)`: the gradient along the
movement direction, from the grid, as a bounded multiplier —
factor = clamp(1 − 2.2 · gradeAlong, 0.50, 1.35) — applied in
player.js to BOTH the on-foot speed (CONFIG.PLAYER.speed,
180 px/s at the shipped frame, untouched as the flat baseline)
and ride top speeds. Proof (topo_test): at the bluff face the
same run measures 0.50 uphill vs 1.35 downhill; on the
Oppenheimer bench, factors sit within [0.93, 1.00]; a 3,000-
point sweep never escapes the bounds.

**Owed, named**: dealt traffic and NPC bodies do not yet feel
slope. For transit this is deliberate, not lazy — dealt
arrivals are timetable-true by construction (WO-1), and
re-pricing vehicle speed by slope is a transit-lane decision
that must re-derive against the published schedule, the same
reasoning RENDERER-SPEC §1 records for zoom.

Collision/standing are untouched: slope does not move a body's
feet this pass (the task's "where trivially safe" — it wasn't:
collision semantics are the estate's most-tuned contract).

## 4. Verification boundary

TEST-VERIFIED at the module + headless level:
`tools/topo_test.mjs` 18/18; `tools/boot_test.mjs` BOOT OK
(the Merch 404 line is the pre-existing node-harness artifact
named in earlier receipts); `tools/renderer_depth_test.mjs`
18/18. `tools/map_render_test.mjs` stands at 8/18 — every
failure is the scale lane's frame change (golden captured at
the old 21,494 × 13,804 frame), already named as the owner's
re-capture in the live-defects receipt; this lane contributes
zero op drift there (the suite stubs fetch to 404, the grid
never installs, the relief pass no-ops).

NOT proven: how the relief actually looks in a browser at
street level (no screenshot pass this lane — the playtest
pipeline owns visual proof), and the in-browser fetch path of
elevation.json from the play host (the bundle ships at wave
integration; dist/ was not rebuilt).

## 5. Commit state

Committed by this lane: client/data/elevation.json,
client/js/elevation.js, client/js/topo.js,
tools/build_elevation.py, tools/topo_test.mjs, this receipt.
**Held in the working tree for wave integration** (shared
files carrying other lanes' uncommitted work; selective
staging only): the three marked TOPOGRAPHY edits in
client/js/map.js (imports, the drawRelief call, the
labelAlpha sight bonus) and the marked edits in
client/js/player.js (import + slope factor on feet and
rides). Both files' TOPOGRAPHY regions are grep-marked
`TOPOGRAPHY (2026-11-23)`.
