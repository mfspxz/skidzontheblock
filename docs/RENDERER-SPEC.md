# RENDERER SPEC — the binding production contract (RFC-004 priority lane, 2026-11-23)

*Established by the renderer audit ordered in RFC-004 §6 (fix the
rendering and the character scale BEFORE more map). Every art and
engine lane producing for the playable build checks against this
document. Where this spec and an older receipt disagree about how
the game draws, this spec governs the drawing; the receipts remain
the record of what was true when they were written.*

## 1. The world-to-screen transformation (measured, not assumed)

| Fact | Value | Source |
| --- | --- | --- |
| Projection | Real lat/lon → world px, equirectangular with cos(lat) longitude scale | `map.js projectLon/projectLat` |
| World scale | **8 px per metre** | `DTES_DATA.meta.pixelsPerMeter` |
| World size | ≈ 20,300 × 12,900 px (Cambie→Clark, Powell→Terminal) | derived from the projection bounds |
| Screen transform | **1:1, no zoom.** `ctx.translate(-camera.x, -camera.y)` and nothing else | every draw entry |
| Canvas | 960 × 540 fixed | `client/index.html` |
| Camera | 960 × 540 world-px viewport, clamped to the world, exponential follow (rate 8/s), snaps on first frame | `map.js updateCamera` |
| Collision sampling | Bodies are AABBs sampled against an 8 px collision grid through 32 px tile addressing (`CONFIG.TILE`) | `map.js isSolid`, `player.js canOccupy` |

**Zoom was considered and rejected for this pass.** A camera zoom
re-prices every tuned radius in the estate (witness cones at
260 px, noise radii, interact distances, the playtest gate's pixel
baselines) and every HUD anchor. The scale defect was never the
camera — it was the figures (§4) and the flat buildings (§3). If a
future lane wants zoom, it re-derives those radii in the same
receipt or it does not land.

## 2. Draw order (the frame, as wired in `main.js draw()`)

1. **Ground pass** (`Map.drawGround`): base fill → alleys → roads
   (12 px sidewalk band, asphalt, centre dashes) → **buildings:
   shadow, façade, roof** (§3) → road labels → place markers →
   buses + SkyTrain (vehicles ride the ground plane; they do not
   occlude bodies — bodies draw over them, as shipped).
2. **Entity passes**, in shipped module order: V1 (puddles, digs,
   named NPCs, **population — now y-sorted among themselves**,
   rival, rides, SROs, zone remotes, dog, ball, merch stalls,
   the office) → jam stall + queue → wave overlays → stain ghosts
   → sleepers → **the player, last of the bodies** (protagonist
   readability is a deliberate choice, as shipped).
3. **Depth-cap pass** (`Map.drawDepthCaps`): the overhead parts of
   tall structures, redrawn over the bodies (§3.3). Buildings are
   the first consumer; the Millennium Gate and the port cranes
   register here (§5).
4. **Shell passes**: night lighting overlay → screen juice → HUD.
   The night is the world's; the frame is the shell's.

`Map.draw(ctx, view)` remains the back-compat composition
(ground + caps) for tests and headless hosts.

## 3. Buildings: from roof decals to 2.5D façades

### 3.1 What was wrong (audit, with evidence)

Buildings were drawn as their raw OSM footprint polygons filled
with one of eight muted colours, a small dark glyph at the centre,
and a name in 8 px type. Pure top-down roof decals: no height, no
façade, no shadow, no entrance. Standing next to front-facing
characters, the mixed projection is the "skid marks on concrete"
read Zack named. Screenshots: `~/workspace/skidz-renderer-scratch/
before/` (01–04) — flat polygons, glyph crosses, alley strokes
reading as tyre marks across the roofs. **That part was renderer,
not assets**: no asset file was ever consulted for a building;
the polygon fill *was* the renderer.

### 3.2 The façade model (now binding)

Each building carries a deterministic **height H** (px), derived
at load from its footprint hash and depth — never rolled per
frame: `H = 18 + (hash % 5) * 8`, +8 for named buildings
(landmarks stand taller), so H ∈ [18, 58]. A building draws as:

- **Drop shadow**: the footprint translated (+10, +12),
  `rgba(0,0,0,0.30)` — grounds the mass on the street.
- **Façade body**: the footprint at its true position in the
  wall colour (the roof colour darkened ×0.55).
- **Windows**: precomputed at load — for each 14 px column of the
  south face, the wall strip between the raised roof's south edge
  and the base's south edge takes 5×4 lit windows in rows 8 px
  apart, lit pattern from the building hash. Windows exist only
  inside the strip by construction (see the column math in
  `map.js`).
- **Entrance**: a recessed door (near-black, lighter frame,
  awning strip) at the south face, sitting on the base's south
  edge — the "recessed entrances" of RFC-004's theatrical
  urbanism, at the one place a pedestrian actually arrives.
- **Roof**: the footprint translated (0, −H) in the roof colour,
  parapet stroke, the variant glyph and the name riding on the
  raised roof. The wall strip visible between roof and base on
  the south (and slanted) edges is the façade.

Collision is untouched: the footprint is the solid, the raised
roof is paint. Bodies still walk the sidewalks exactly as before.

### 3.3 Depth caps: how tall things occlude, provably

The raised roof overlaps the ground **north** of a building. A
body standing there is *behind* the building; a body standing
south is *in front of* the façade. The cap pass redraws, for each
building, its roof polygon **clipped to `y ≤ southEdge − 46`** —
the *far cap*. The bound is the safety proof: a body hugging the
south wall stands with its collision centre at most 8 px south
of the edge, and the tallest figure (§4) rises at most 53 px
above its centre, so its highest reachable pixel is 45 px north
of the edge — 1 px south of the clip bound. An in-front body is
therefore **never** painted over by a cap, at all. Occlusion on
the north side is graded, and measured (estate-wide, in
`tools/renderer_depth_test.mjs`): a body hugging the north wall
of a building of H ≥ 26 loses its **torso** to the cap in ~90%
of cases (1,572 of 1,737 deep-enough buildings), and only the
tallest dealt mass (H = 58, the named landmarks) swallows the
**head** too (45 cases) — theatrical 64 px figures are taller
than most rooflines, and heads over rooflines is the correct
2.5D read, not a bug.

### 3.4 What this does not fix (named, owned elsewhere)

- **Vehicles don't occlude and aren't occluded** (buses draw in
  the ground pass at 104×24 — a top-down vehicle against
  front-facing people is the shipped mixed projection; the
  vehicle-asset orders 081–100 own their redraw at RFC sizes).
- **The player draws after the crowd** (§2) — in a dense scrum
  the player reads on top. Deliberate; revisit only with a
  playtest finding, not taste.
- **Stalls and low furniture** are not caps — they're ground
  furniture; bodies in front read correctly, bodies behind a
  blanket read over it. The gate and cranes are the tall
  structures the cap pass exists for.

## 4. Character scale (the merch scale)

### 4.1 What was wrong (audit)

Three figure languages at three sizes shared the street: named
NPC sprites at 32×48, the player as 16×24 of procedural rects,
and the dealt population as 14×26 two-tone pill stacks. The
player — the one figure on screen at all times, the surface the
store sells for — was the smallest and crudest body present.
At 24 px tall there is no cap to put a logo on. Crop evidence:
`before/04-figure-crop.png` (a sprite NPC reads as a person in a
cap and jacket; the player beside him is a smudge; a dealer is a
pink pill).

### 4.2 The standard (now binding)

All character art is **authored at the RFC-004 §2 source
resolutions and displayed at exactly 0.5×**:

| Figure | Authored canvas | Display | Anchor |
| --- | --- | --- | --- |
| Standard body (population, NPC fallback, rival) | 64 × 96 | **32 × 48** | feet point (§4.3) |
| The player (detailed) | 96 × 128 | **48 × 64** | feet point |
| Named NPC sprites (existing PNGs) | — | 32 × 48 (as shipped) | feet point |
| Ghosts (the dead player) | — | the player's silhouette × 0.97, translucent | feet point |
| Sleepers | — | the standard body lying down (≈ 56 px long) | centre |

The protagonist at 64 px is 12% of the 540 px frame height —
FFVI's proportion (≈ 11%) — and one-third taller than the crowd,
which is how a protagonist reads. The detailed player figure
carries what the standard body doesn't: **a cap whose front panel
bears the 'EV' mark in 3×5 pixel letters, and a chest emblem on
the torso** — at 48 px wide the cap panel is 12 px and the mark
reads at street distance (proof: the figure sheet in the lane
receipt). Future PercyphonAI sprite production (orders 161–180)
authors at the canvases above; procedural figures draw to the
same display boxes until sprites replace them.

### 4.3 Anchors and collision (unchanged semantics)

- A body's **(x, y) is the centre of its collision box** (player:
  12 × 16, half 6 × 8). That contract is untouched — every tuned
  radius, spawn fit check and witness cone in the estate reads
  positions, not paint.
- The **feet line** (boot soles) sits at centre + 11 for the
  player, body + 10 for population bodies — exactly where the
  old figures put them. Figures grow **upward** from the feet.
- **Y-sort**: population bodies draw in feet order among
  themselves (new); the cap pass (§3.3) handles façades.

### 4.4 Speeds, re-derived

Foot speed stays **180 px/s** — and here is the derivation the
old number never had. In body-lengths: the old 24 px figure at
180 px/s scurried at 7.5 bodies/s (insect pace, part of why the
street read frantic); the 64 px figure at the same 180 px/s
moves at **2.8 bodies/s**, inside the 2.5–3.5 band top-down
games read as a purposeful run. The world did not shrink — it
is real geography at 8 px/m and every encounter radius in the
estate is calibrated in px against 180 — so the speed that
keeps the calibrated estate honest is the speed that stays.
**Named scale collision for the rides lane**: at the new scale
it is now *visible* that foot speed (180 px/s) exceeds the BMX's
top speed (96 px/s × weather). That tuning predates this lane
and is the rides estate's to re-derive, not silently fixed here.

## 5. The cap registry (contract for the Gate and crane lanes)

Overhead structures — the Millennium Gate's arch (WO-3), the
port cranes (WO-5) — draw in two parts:

- their **ground part** (posts, bases, shadows) in the ground
  pass or their module's normal draw;
- their **overhead part** registered as a depth cap:
  `Map.addDepthCap({ id, clip: 'far' | 'full', draw(ctx, view) })`.

`'far'` caps are clipped like building roofs (§3.3) — for masses
a body stands *behind*. `'full'` caps draw unclipped over every
body beneath them — for structures a body passes *under* (the
gate's arch: the walker is under the span, the span is over the
walker, from either side). Caps draw in registration order after
the player, before the lighting overlay. A lane that draws a
tall structure flat in its own pass — the old Millennium Gate
failure mode — is out of spec by this document.

## 6. Culling and the golden

The render culling contract is unchanged (ops strictly disjoint
from the view may be dropped; `MAP_RENDER_DIALS.cullMarginPx`).
The façade pass culls per building on its **raised silhouette**
(footprint ∪ roof ∪ shadow), never the bare footprint.
`tools/map_render_test.mjs`'s golden op-stream was re-captured
against this renderer as its header sanctions — the difference
is this lane's intentional façade pass, named in
`receipts/RFC4-RENDERER-SCALE.md`, never silently absorbed.

## 7. Production sizes (for every art lane, consolidated)

Author at RFC-004 §2 source resolutions. Display factors:
characters 0.5× (§4.2); buildings are **world-geometry** (real
footprints at 8 px/m — façade art production under orders
021–040 paints *onto* this extrusion model: wall colour, window
pattern and roof treatment per named building are data hooks on
the building record, `facade` / `roof` fields, defaulting to the
hash-derived treatment); parks are illustrated dioramas at their
own scale (orders 041–060); the gate and cranes follow §5.
