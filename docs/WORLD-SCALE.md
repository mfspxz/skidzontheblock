# WORLD SCALE — LIFE SIZE (Zack's order, 2026-11-23)

*"THE WORLD needs to be bigger; LIKE LIFE SIZE AND THEN THAT
COLLISIONS WONT ALL HAPPEN … VECTOR SCALE IT ALL"* — and the
refinement: *"REAL SCALE TO THE PEOPLE — the player currently
reads like an ant in an empty plaza. Target band: world 3–4×
bigger than current; also try 6×; pick inside that band by proof
(door heights, building frontages, street widths vs the 96×128
player — a person must read life-size against them)."*

Every number in this document was measured from the shipped
geometry by `~/workspace/skidz-worldscale-scratch/measure.mjs`
(2,157 OSM footprints, the shipped street specs, the shipped
player) — not estimated, not remembered.

## 1. The diagnosis (measured, old frame: 8 px/m)

The geography was always life-size — OSM footprints projected at
8 px/m are true scale (median lot frontage 9.7 m, median long
side 21.2 m, 63% of buildings 5–30 m — real DTES lots). What was
NOT life-size was everything measured against the people:

| Fact (old frame) | Measured | Life-size would be |
| --- | --- | --- |
| The player (64 px display) | **8.00 m tall** | 1.7 m |
| The doors he walks through | max 15 px = **0.23× his height** | ≈ his height |
| Façade heights | 18–58 px = 2.25–7.25 m | 2–8 storeys ≈ 6–25 m |
| The camera's view | **120 × 68 m** of city at once | a street corner |
| Stanley Park | outside the world (projects to negative px) | reachable ground |

A 64 px figure in a 120 m-wide view is an ant in a plaza no
matter how good the sprite is. The fix is the frame, not the
figure: the player stays exactly as authored (96×128, displayed
48×64 — RENDERER-SPEC §4.2, the merch scale) and the world
scales up around him until he reads life-size against it.

## 2. The factor, picked by proof

Candidates are pixels-per-metre multipliers of the shipped 8:
3× = 24, 4× = 32, 6× = 48. Decision rule, stated before the
build: inside the band, minimise |person − 1.7 m|; the door
(2.1 m, the standard the façades now draw) must land within
±10% of the player's height; a full DTES crossing on foot
(180 px/s — the speed RENDERER-SPEC §4.4 derives in
body-lengths, so it does not change) must stay under ~10 min;
the view must keep a whole corner in frame (≥ 25 m wide).

| | 1× (now) | 3× (24 px/m) | **4× (32 px/m)** | 6× (48 px/m) |
| --- | --- | --- | --- | --- |
| Person (64 px) | 8.00 m (4.71× life) | 2.67 m (1.57×) | **2.00 m (1.18×)** | 1.33 m (0.78×) |
| Door 2.1 m vs player | 17 px = 0.26× | 50 px = 0.79× | **67 px = 1.05×** | 101 px = 1.58× |
| View span | 120×68 m | 40×23 m | **30×17 m** | 20×11 m |
| Walk Cambie→Clark (2,276 m) | 1.7 min | 5.1 min | **6.7 min** | 10.1 min |
| Walk Main & Hastings → Stanley Park SE (2,692 m) | unreachable | 6.0 min | **8.0 min** | 12.0 min |
| World size (full frame, §3) | 55,148×45,419 | 165,442×136,256 | **220,589×181,675** | 330,884×272,512 |

- **3× loses on the person**: at 2.67 m he is still half again
  too tall — doors at 0.79× his height make him duck through
  the world. The ant is gone but the giant remains.
- **6× loses three ways**: the person inverts to 0.78× life
  (doors tower 1.58× over him — the ant read, mirrored);
  traversal goes tedious (10.1 min across the DTES slice,
  12.0 min to the park, on foot); and the same dealt content
  spreads over 2.25× the pixels of 4×, so the slice reads
  emptier per screen (a 20 m view is one corner at a time).
- **4× (32 px/m) lands**: person 2.00 m — the closest to
  life-size the band allows (Δ0.30 m vs 0.97 at 3×, 0.37 at
  6×); door 67 px against his 64 (1.05×); a 30 m view is one
  whole corner; 6.7 min across the slice, 8.0 to the park,
  with timetable-true buses and the SkyTrain for the haul.

**PIXELS_PER_METER = 32.** One person-metre fact to keep
honest: at 32 px/m the 64 px player is a 2.00 m person —
18% over life-size, the band's minimum error, recorded here
rather than rounded away.

## 3. The frame (the unit of truth is the metre)

- **Projection**: unchanged formula — equirectangular,
  `METERS_PER_DEGREE = 111320`, longitude scaled by
  cos(origin latitude). Real lat/lon is the source of truth;
  world px are a cache of the projection at 32 px/m.
- **Origin**: lon **−123.170**, lat **49.320** — north-west of
  Stanley Park with margin, so the whole real geography sits
  at positive px (the frame every consumer already assumes).
  The old origin (−123.112, 49.2845) sat mid-harbour and cut
  the park off at negative coordinates.
- **Bounds**: lon −123.170 … −123.075, lat 49.269 … 49.320.
  The DTES slice's own south/east edges (Terminal Ave, Clark)
  are unchanged in real terms — same streets, same corners,
  bigger world around them.
- **World size**: 220,589 × 181,675 px = 6,894 × 5,677 m.
- **Stanley Park** (real bounds lon −123.15599…−123.11944,
  lat 49.29300…49.31172): rect ≈ 84,900 × 66,700 px, fully
  inside the frame, ~32,500 px from the west edge, ~29,500 px
  from the north. (Correction to receipts/WO8-PARKS.md: its
  "21249×1667" dropped a digit — the park is 2,084 m tall,
  16,671 px in the old frame, not 208 m.)
- **Collision grid**: CELL = 1 m (32 px). The grid stays a
  1 m grid at any factor — 39.1M cells over the full frame —
  because collision resolution is a property of the metre,
  not of the frame. TILE sampling (32 px) is a body-space
  constant and does not scale.

## 4. Vector scale — what the doctrine means mechanically

World geometry and art placement derive from **vector data**
through the one projection: OSM footprints and ways
(dtes-geometry), lat/lon place and park bounds (dtes-places,
parks.js), GTFS shapes (bus-timetables), the port's lat/lon
frame (systems/port.js). Baked px in data files are a *cache*
of that projection. The migration converts every cache with
the exact transform between the two projections:

```
kx = 4 · cos(49.320°) / cos(49.2845°) ≈ 3.99674   (longitude)
ky = 4                                            (latitude)
x' = kx · x + tx,   tx = 0.058 · LON_SCALE_new · 32 ≈ +134,720
y' = ky · y + ty,   ty = 0.0355 · 111320 · 32 = +126,459.52
```

computed in float64 with the runtime's own operation order, so
a converted point lands where the runtime projection of its
lat/lon lands (sub-millimetre). The converter is
`tools/rescale_world.mjs`; it asserts the Main × Hastings
anchor both ways (old 6983,2663 ↔ the corners.json anchor)
before writing anything.

**Street widths**: NOT re-derived from block-face gaps — the
harness measured those (medians 15–48 m) and they are
building-line distances across whole blocks and plazas, not
road cross-sections. The streets keep their shipped real
cross-sections, now stated in metres in the code: asphalt
8 m (avenues/cross), 10 m (Hastings, Prior/Terminal, Main,
Clark), sidewalk band 1.5 m a side. **Façades**: heights are
dealt in storeys (2 + hash%5, named +2) × 3.1 m; doors are
1.0 × 2.1 m; windows 1.2 × 1.5 m on 3.0 m bays, 3.1 m storey
pitch. **What does not scale** (body/screen space, by the same
argument RENDERER-SPEC §4.3 makes): figure sizes and anchors,
the depth-cap clip (46 px — derived from the body's rise, not
the world's), TILE, fonts, markers, line widths, foot speed
180 px/s (2.8 body-lengths/s at any scale), the headway deck's
speedPxS tuning.

## 5. Every consumer of world coordinates (the flag list)

| Consumer | Form | Migration |
| --- | --- | --- |
| dtes-places meta + places | lat/lon, projected at load | meta updated at the compiler (build-dtes-places.rs constants) and in the generated file |
| dtes-geometry buildings + alleys | baked px points (no living generator — imported V1 source, commit d2f840d) | converted by tools/rescale_world.mjs |
| Streets / cross streets / blocks (map.js) | lat/lon specs + metre cross-sections | follow the projection; widths restated in metres |
| Parks (parks.js) | lat/lon bounds | follow automatically — Stanley Park lands inside the frame |
| Blood Alley (parks.js) | was baked px endpoints | now lat/lon endpoints, projected at load like every park |
| Named alleys (map.js NAMED_ALLEYS) | was baked px bands | converted constants (exact transform), band heights restated in metres |
| Spawn points (map.js) | derived from street geometry + body-fit search | follow automatically; the two px offsets (stall anchor, Pigeon Park base) restated in metres — same real spots |
| Collision grid (map.js) | derived from footprints | CELL = 1 m; border walls at the new frame edges |
| Camera (map.js) | clamps to world rect | follows WORLD_WIDTH/HEIGHT |
| Minimap (ui.js) | maps [0..W]×[0..H] linearly | **unchanged code** — the frame is still 0-based; consequence named: the minimap now spans 6.9 km, so the DTES is a patch on it. A district-zoom minimap is UI work, not this lane |
| Bus sim paths (bus-timetables.json sim.a/sim.b) | baked px polylines | converted; stopMatch indices untouched; shapes stay lat/lon. Regenerating with a widened worldBbox (the generator's clip) extends the NightBus runs west — follow-up, needs the GTFS feed |
| Map's own sim routes (R5/19/3 street lanes) | derived from street geometry | follow; entry/exit overshoot restated in metres |
| Timetable positioning (transit.js) | interpolates scheduled stop times along paths | follows — dealt arrivals stay timetable-true by construction |
| Bus dimensions (minigames-extra.js BUS_ROUTES length, BUS_TUNING.busHeight) | px world sizes (12–19.5 m buses, 3 m width) | scaled ×4 — same real vehicles |
| Port (systems/port.js) | own projection from meta (follows) + internal px offsets (40, 80, 700, 210, 32 …) | projection follows automatically; **the px offsets are WO-5's in-flight file (untracked) — flagged, not touched**: at 32 px/m they read ¼-size in metres until the port lane restates them |
| Millennium Gate (landmarks.js) | baked px constants | converted (exact transform); sprite size ×4 — same real gate |
| Storefront cards (building-art.js) | baked px rects | converted; sizes ×4 — same real fronts |
| corners.json (zones poly, openStreets x/y, meta edges + anchor) | baked px | converted field-by-field per its schema; style px (pattern/edge) are paint and stay; meta.scale_px_per_m updated |
| merch-block.json vendorCycles[].laneY | baked px y | converted; the layouts/along values are fractions and street names — untouched |
| npc-routines.json entrance/stall points, offsets, spacing | baked px points + px offsets | points converted; offsets/spacings ×4 (they are distances, no translation) |
| street-life.json (WO-10, untracked, in flight) | baked px | **flagged, not touched** — WO-10 restates on the new frame |
| Car lane offsets (v1.js, in flight) | px lane offsets from centrelines | **flagged, not touched** — traffic lane restates; spawn stand-off is measured from the road EDGE in metres, so spawn safety does not depend on them |
| data/world.json + collision.bin (compile-world.rs) | its own V1 frame (SW-origin box 49.276…49.2845) | **not migrated**: no web-client consumer reads it (the Godot experiment's data); its frame is its own — flagged so nobody mistakes it for this world |
| dist/ bundle | built artifact | not rebuilt by this lane — bundles ship at wave integration |

## 6. Acceptance (what proves it)

- `node tools/boot_test.mjs` — BOOT OK.
- `node tools/world_scale_test.mjs` (new): the Main × Hastings
  anchor equals the projection of its lat/lon exactly; every
  spawn point body-fits on a sidewalk; Stanley Park's rect is
  inside the world and its ground is walkable; a BFS over the
  collision grid at 4 m sampling walks spawn → Stanley Park;
  the door is 2.1 m and the person 2.00 m at the shipped
  constants.
- map_render + spawn_traffic suites re-run (the map_render
  golden is re-captured — the frame change is an intentional
  pass change of exactly the kind RENDERER-SPEC §6 sanctions,
  named in the lane receipt).
- The DTES slice in real terms: every street crossing, park,
  place and dealt path sits at the same lat/lon as before the
  migration — proven by the anchor checks and the timetable
  suite's dealt-vs-published arrivals, which are frame-blind
  (they read the schedule, not the pixels).

## 6.1 Results, as run (2026-11-24, this lane)

- `tools/world_scale_test.mjs` — **13/13 PASS**: ppm = 32; the
  world rect is the exact projection of the full bounds
  (220,589 × 181,675 px); the Main × Hastings street crossing
  equals the corners anchor (162586, 137111) within 1 px; the
  person is 2.00 m; 2,105 dealt doors, every one 32 × 67.2 px
  (door/player = 1.05); all five spawn points dealt and
  body-fit; Stanley Park's rect is fully inside the world, its
  ground 225/225 samples open, and a BFS over the collision
  grid at 4 m sampling **walks spawn → Stanley Park**
  (327,713 cells visited). Before the port-water clip (see the
  receipt), the same test failed 0/225 park samples — that
  failure is the reproduction that proved the defect.
- `tools/boot_test.mjs` — **BOOT OK** (180 frames, no throw;
  the Merch 404 stderr is a pre-existing node-harness
  artifact). Boot wall time in the harness on this shared VM
  was ~53 s, dominated by the map build at the new frame —
  a measured load cost of the bigger world.
- `tools/map_render_test.mjs` — **18/18 PASS** against a
  golden re-captured at the new frame via the sanctioned
  `--capture` mechanism (RENDERER-SPEC §6). The pre-existing
  one-line dirty golden from another lane is preserved at
  `~/workspace/skidz-worldscale-scratch/golden-dirty-preexisting.json`.
- `tools/renderer_depth_test.mjs` — **18/18 PASS** (dealt
  height set re-derived from BUILDING_RENDER × ppm; cap clip
  and south-safety proofs hold).
- `tools/spawn_traffic_test.mjs` — **52/52 PASS twice
  standalone on this frame before commit 64633f5** (the
  TOPOGRAPHY lane) landed mid-flight; since that commit the
  suite crashes in the topography relief pass
  (`ctx.createImageData` returns undefined in its harness
  stubs; `img.data` throws) via the main.js frame pump. The
  topography lane owns the harness guard; the §D timetable
  arrivals are schedule-driven and held at the new frame in
  the pre-commit runs.
- Targeted suites re-run green after frame-literal fixes in
  this lane: corners, zone_derivation, zone_status (61),
  zone_ui (27), merch_zones, npc_routines, bus, bar_crowds
  (55), vendor_cycles (48), dialogue_loop (25).
- Known remainders, each flagged with an owner in the lane
  receipt (`receipts/WORLD-SCALE.md`): one derived corners
  zone merged at the new scale (74 → 73; same ground, same
  members, same classification); `transit_live_test` one
  check (a px dial in transit.js now reads ¼ the metres);
  `live_defects_test` and `respawn_body_test` exceed a 600 s
  budget on this shared VM at the new frame with no assertion
  failure observed (live_defects was all-PASS through §B when
  its budget expired); the WO-3/4 bespoke building portraits
  were rasterized at 2× the OLD draw rects and need
  regeneration at the new rect sizes (art lane / wave
  integration).
