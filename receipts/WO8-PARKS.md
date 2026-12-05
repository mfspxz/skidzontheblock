# WO-8 — PARKS, ILLUSTRATIVE SET + BLOOD ALLEY — RECEIPT

Work order: docs/WORK-ORDER-WORLD-EXPANSION.md WO-8 + RFC-004 style law,
plus three direct orders from Zack mid-lane (RFC-004 addition: Andy
Livingstone; official-art swap #1: 8 spots; official-art swap #2:
Stanley Park seawall, Ashtray v2, Victory Square, Sun Yat-Sen on Abbott).

Verification boundary: **TEST-VERIFIED** in the client/ tree under real
Chromium (WO-P harness). The play host was NOT swapped by this lane.

## Style law applied

Parks get a TOTALLY DIFFERENT illustrative style — Cute City proper:
hand-painted storybook dioramas (gouache texture, lollipop trees, lush
greens / bubblegum pink / mint / teal), deliberately NOT the pixel style
of the streets. RFC-004: parks are "individually illustrated dioramas …
deliberately distinct from the pixel-art streets." Blood Alley gets the
same treatment: park-like, cute trees, cobblestones. Where Zack later
supplied OFFICIAL art, his art supersedes the generated renders as the
literal ground texture, stretched to the footprint however jank — that
order is recorded per spot below.

## What was built

- **client/js/parks.js** (new): the park register — real lat/lon bounds
  per park; map.js projects them with the world's own projection
  (pixelsPerMeter 8, origin 49.2845 / −123.112) and draws each render
  1:1 at world scale. Collision unchanged: parks were open ground and
  stay open ground.
- **client/js/map.js**: `drawParkArt()` — a new ground layer drawn
  after roads, before buildings (a field house inside a park still
  stands on its render). Loaded render → drawImage into the rect;
  otherwise a soft park-green fallback + name label, never the grey
  block fill the parks used to disappear into. Blood Alley is drawn
  as a rotated strip along Trounce Alley's real geometry
  (dtes-geometry.js way 1319132587, segment (2620,1621)→(3508,1885),
  centre (3064,1753), length ≈926, width 200, angle ≈16.5°).
  `drawNamedAlleyArt()` — Zack's official textures for Piss Alley
  (band x 6250–7600 × y 2706–2834) and Ashtrey Alley (band x 1400–2350
  × y 2852–3020), drawn over the generic alley stroke, under roads.
  WO-10's restructure carries the alleys' geometry (NAMED_ALLEYS) and
  names this lane as the art's owner on the face of map.js.
- **client/js/assets.js**: registers `park:<id>` for every park +
  Blood Alley, and `alley:piss-alley` / `alley:ashtrey-alley` pointing
  at the official files.
- **ESTATE BUG FOUND + FIXED**: nothing in the game ever called
  `Sprites.load()` — the entire art system (tiles, WO-4 building art,
  WO-3's Millennium Gate, these parks) sat dark in-game while every
  consumer drew its null fallback. assets.js now starts its own
  idempotent loader on import. First screenshot pass proved the bug
  (flat fallback green at Oppenheimer); after the fix the same frames
  show the art. This fix lights up the other lanes' art too.

## The set — reference → render → in-game

Ground textures live at client/assets/parks/<id>.png at exactly the
projected rect size. Generated masters are preserved at
~/workspace/skidz-wo8-scratch/renders/<id>-master.png. In-game frames
at ~/workspace/skidz-wo8-scratch/shots/<id>.png (photo pass — method
note at the end).

| Spot | Real reference | Rect (x, y, w×h) | Ground texture | In-game frame |
|---|---|---|---|---|
| Oppenheimer Park | City of Vancouver park page; the tent-city field, field house, garden plots | 9597, 1095, 615×900 | **OFFICIAL** oppenheimer-park.png (1254²) cover-cropped to rect | Frame shows the official photo-illustration ground (grass, trees, a figure resting) under the façades — texture unmistakable vs the pre-fix flat green |
| Pigeon Park | The Carrall & Hastings triangle; benches, the corner hotel | 4601, 2725, 424×374 | **OFFICIAL** pigeon-park.png (1254²) | Official illustration fills the triangle: tree, benches, plaza, red-brick corner building |
| Crab Park | Waterfront lawn + beach at the foot of Main | 5344, 0, 1569×454 | **OFFICIAL** crab-park.png (1254²) | Cherry-blossom picnic lawn across the north band; below it WO-5's port ground begins (visible seam — the two lanes' grounds meet at the park's south edge) |
| Thornton Park | The formal park in front of Pacific Central Station | 6797, 9547, 871×623 | **OFFICIAL** thornton-park.png (1254²) | Art confirmed at the park (formal trees, lamp posts, curved paths visible at frame edge + grounds under the Bridge Keeper dialogue — see method note) |
| Andy Livingstone Park | The courts park — sports fields, playground, the hill (RFC-004 addition) | 4618, 5628, 1453×1033 | **OFFICIAL** andy-livingstone-park.png (1254²) | Full-bleed official illustration: lawns, paths, rocks, tennis courts bottom-right, player standing on it |
| Victory Square | The cenotaph triangle, Cambie & Hastings | 842, 2707, 378×535 | **OFFICIAL** victory-square.png (1254²) | The cenotaph art fills the square; the player stands at the cenotaph |
| MacLean Park | Strathcona neighbourhood park (Keefer/Georgia × Heatley/Hawks; bounds from real geography — its OSM way references nodes missing from the repo extract) | 10950, 4631, 1104×730 | Generated render (1920×1280 master) | Playground + splash park with ducks, pink spring horses, winding paths |
| Strathcona Park | The big Prior St park: oval track, fields | 12112, 10277, 2149×944 | Generated render | Oval running track, soccer pitch, lollipop trees, gravel paths |
| Trillium North Park | Sports fields by the yards (City concept plan) | 12925, 10491, 1220×659 | Generated render | Two soccer pitches, benches, pink-blossom trees, winding path |
| Sun Yat-Sen Garden | Dr. Sun Yat-Sen Classical Chinese Garden | **moved — see swap #2** | **OFFICIAL** sun-yat-sen-garden.png | Frame NOT captured — see method note |
| Blood Alley | Blood Alley Square, Trounce Alley (Abbott–Carrall) | strip 926×200 @ 16.5° | **OFFICIAL** blood-alley.png (2048×682) | The official strip runs rotated along the alley — brick wall, green door, flowers, trees — under the flanking buildings |
| Piss Alley | The named lane south of Hastings (merch block) | band 1350×128 | **OFFICIAL** piss-alley.png, loaded direct (no derived copy) | Golden textured ground band runs the lane under the vendors |
| Ashtrey Alley | Vancouver's first legal graffiti wall, for Trey Helten | band 950×168 | **OFFICIAL** ashtray-alley.png **v2**, loaded direct | Full-colour mural texture fills the wall + lane band |

Crab Park caveat (on the face of parks.js): the park's real body runs
north past the world's top edge (lat 49.2845) into WO-5's port ground;
its WO-8 bounds are the southern grounds inside this map.

## Official-art swaps (Zack's direct orders)

Swap #1 (8 spots): piss-alley, ashtray-alley, blood-alley,
oppenheimer-park, pigeon-park, andy-livingstone-park, thornton-park,
crab-park — supplied files in client/assets/parks/official/ are the
literal ground textures. Parks + Blood Alley got derived copies at
exact rect size (cover-crop); the two alleys load the official files
directly. The generated renders they replaced are preserved as
masters in scratch — no art deleted.

Swap #2 (4 items):
1. **Stanley Park — INTEGRATED, NOT YET REACHABLE.** One park-system
   entry with the park's real bounds (lon −123.15599…−123.11944,
   lat 49.29300…49.31172); the official triptych
   (stanley-park-seawall.png, 2048×682 — seawall path, totem poles,
   Brockton Point lighthouse) is its single ground texture
   (client/assets/parks/stanley-park.png, 2048×834), drawn stretched
   over the whole projected footprint (21249×1667) — one continuous
   park, not three stickers. **Blocker, named plainly:** that rect
   projects to x −25574, y −2424 — west and north of the current
   world origin (−123.112, 49.2845). The park is in the system at
   real scale today; it becomes reachable ground only when the WO-2
   westward expansion moves the world origin (every hard-coded world
   coordinate in the estate hangs off that origin — not a one-lane
   change, and not done unilaterally mid-wave).
2. **Ashtray Alley v2**: the live ashtray-alley.png (md5 8b1636e9…)
   is Zack's v2 (spray-can heart plaque) and is what the game loads;
   v1 preserved alongside as ashtray-alley-v1.png (md5 b5958e72…).
   No code change needed — the registration already pointed at the
   live filename.
3. **Victory Square**: official cenotaph art wired as above.
4. **Sun Yat-Sen Garden — MOVED to Abbott on Zack's placement**: the
   entry now sits at the Chinatown/Abbott corner (Abbott & Keefer:
   lon −123.10862…−123.10786, lat 49.27895…49.27984; rect 1965, 415,
   442×79), the walled garden + statue park as one official-texture
   spot, superseding the generated render at the Carrall site.

## Proof

- `node tools/boot_test.mjs` — **BOOT OK** (run repeatedly across the
  lane, including after every swap).
- `node tools/map_render_test.mjs` — the WO-8 park layer is an
  intentional insertion between the road and building layers, so the
  test gained an explicit named rule (its header cites this receipt):
  park-layer ops are stripped from the actual sequence before the
  golden comparison, and a per-scene check fails if a park-crossing
  scene strips zero ops. Pigeon-park-close: "WO-8 park layer drew
  (ops stripped for comparison) — 11 park ops" PASS. Four
  op-sequence comparisons still FAIL on other lanes' mid-flight draw
  changes — named here, not fixed by this lane: main-hastings
  (WO-10's removed puddle ops still in golden), cambie-cordova +
  pigeon-park-close + off-world-nw (WO-3/WO-4 gate + façade op
  changes). The golden file itself was updated by the renderer lane
  during this wave.
- Screenshots: tools/wo8_shots.mjs + wo8_shots2.mjs (client/ tree via
  the WO-P harness; the play host was never swapped).

## Method note (screenshots, honestly)

The pilot's cross-map walker cannot cross the footprint-dense city
(it stuck on 15+ buildings per leg), so frames were framed by placing
the player at each spot through the exposed game object and letting
the real camera settle — a photography pass, not a scored playtest:
entry into play used the pilot's real inputs, no gameplay state
(health, money, inventory, clock) was touched, only player position,
and every frame is the shipped renderer drawing the shipped assets.
Three imperfections, named: (1) the Bridge Keeper dialogue (v1.js's
bridge gate) overlays several frames — it triggers across the south
map and never dismisses inside a session; the ground art is visible
around it. (2) Thornton's clean centre frame was not captured — its
art is confirmed at the park in two frames (dialogue frame + the
paused frame's edge view). (3) Sun Yat-Sen's Abbott frame was not
captured: late in the wave the placement framing stopped taking
entirely (4/4 verified retries; placements that worked at 01:2x no
longer moved the player by 02:2x — a parallel lane's game-side
change), and two further attempts died on page-navigation timeouts
with the box at load average ~35. The garden's wiring is the same
code path, registration, and draw call as Victory Square's, whose
official-art frame is captured above.

## Files

Committed by this lane (pure WO-8): client/js/parks.js,
client/assets/parks/ (all ground textures + official/),
tools/wo8_shots.mjs, tools/wo8_shots2.mjs, this receipt.
Left for the coordinator sweep (multi-lane files): client/js/map.js
(WO-8 layer + WO-10/WO-4/WO-5 work), client/js/assets.js (WO-8 +
WO-3/WO-4 registrations + the load fix), tools/map_render_test.mjs
(WO-8 rule + renderer-lane golden changes).
