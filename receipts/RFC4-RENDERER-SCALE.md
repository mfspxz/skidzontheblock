# RFC4-RENDERER-SCALE — renderer + character scale (RFC-004 §6 priority lane)

*Lane dispatched 2026-11-23 ~19:03 CST; the original lane errored
on a runtime database timeout mid-work. This receipt was written
by the finisher lane on 2026-11-23 from the working tree the
original lane left, and every proof number below is the
finisher's own re-run, not the dead lane's claim. Verification
boundary: **TEST-VERIFIED** (headless suites + rendered frames;
no play-host swap — the bundle ships at wave integration).*

## The audit finding (what was actually wrong)

Two separate defects, one of each kind:

- **Buildings were a renderer defect, not an asset defect.** No
  asset file was ever consulted for a building: the renderer
  filled raw OSM footprint polygons with one of eight muted
  colours, a centre glyph, and an 8 px name — flat top-down roof
  decals standing next to front-facing characters. That mixed
  projection is the "skid marks on concrete" read. Before-frames:
  `~/workspace/skidz-renderer-scratch/before/` (01–04).
- **Figures were three languages at three sizes.** Named NPC
  sprites at 32×48, the player as 16×24 of procedural rects, the
  dealt population as 14×26 two-tone pill stacks. The player —
  the one figure on screen at all times, the surface the store
  sells for — was the smallest and crudest body present. At
  24 px tall there is no cap to put a logo on.

## What landed

- **`docs/RENDERER-SPEC.md`** — the binding production contract:
  the measured world-to-screen transformation (8 px/m, 1:1 no
  zoom, 960×540 canvas), the draw order as wired, the façade
  model, the depth-cap contract, the character scale standard,
  and consolidated production sizes for every art lane. Zoom was
  considered and rejected with the reason recorded (it re-prices
  every tuned radius and HUD anchor in the estate).
- **2.5D façades** (`client/js/map.js`): each building carries a
  deterministic height H ∈ [18, 58] from its footprint hash
  (+8 for named buildings) and draws as drop shadow → façade
  body (roof colour ×0.55) → precomputed lit windows on the
  south face → recessed entrance with awning → raised roof with
  parapet, glyph and name. Collision is untouched: the footprint
  is the solid, the raised roof is paint.
- **Depth-cap pass** (`Map.drawDepthCaps`, `Map.addDepthCap`):
  building roofs redraw clipped to `y ≤ southEdge − 46` — the
  far cap. The bound is proven safe in the spec: an in-front
  body's highest reachable pixel is 45 px north of the south
  edge, 1 px south of the clip, so a body in front of a façade
  is never painted over. Occlusion behind buildings is graded
  and measured estate-wide by the depth test. The registry is
  the contract the Millennium Gate (WO-3, `'full'` clip) and
  the port cranes (WO-5) register against — spec §5.
- **Population y-sort**: dealt bodies now draw in feet order
  among themselves (`client/js/v1-entities.js`). The player
  still draws last of the bodies — deliberate protagonist
  readability, as shipped.
- **Character scale — the merch scale** (authored at RFC-004 §2
  canvases, displayed at exactly 0.5×):
  - Player: authored 96×128, displayed **48×64** (`player.js`,
    redrawn figure: cap with the **'EV' mark in 3×5 pixel
    letters** on the front panel, chest emblem, outfit trim and
    companion re-seated at the new scale). At 64 px the
    protagonist is 12% of the 540 px frame — FFVI's proportion.
  - Standard body (population, NPC fallback, rival): 64×96
    authored, **32×48** displayed.
  - Sleepers: the standard body lying down, ≈56 px long
    (`sleep.js`). Ghosts: the player's silhouette ×0.97,
    translucent (`stain.js` drawGhost scale).
  - Anchors and collision semantics unchanged: (x, y) is still
    the collision-box centre, feet lines sit exactly where the
    old figures put them, figures grow upward from the feet.
  - Foot speed stays **180 px/s**, now with its derivation on
    record: 2.8 body-lengths/s at the new scale, inside the
    2.5–3.5 band top-down games read as a purposeful run; the
    estate's encounter radii are calibrated in px against 180.
- **Golden re-capture**: `tools/map_render_test.mjs`'s golden
  op-stream was re-captured against this renderer as its header
  sanctions; the difference is this lane's intentional façade
  pass, named here, not silently absorbed.

## Proofs (finisher's re-runs, 2026-11-23)

| Suite | Result |
| --- | --- |
| `tools/boot_test.mjs` | BOOT OK, exit 0 (one pre-existing stderr line — Merch HTTP 404 in the node harness, unrelated module) |
| `tools/renderer_depth_test.mjs` | **18/18 checks pass**, exit 0 — façade geometry, the far-cap safety bound, emblem paint, cap registry (accept / duplicate-refusal / invocation) |
| `tools/spawn_traffic_test.mjs` | **52 checks, 0 failures**, exit 0 |
| `tools/map_render_test.mjs` | **19/19 checks pass**, exit 0 — golden matches the re-captured façade pass |
| `tools/appearance_test.mjs` | **30 checks, 0 failures**, exit 0 — cosmetics re-seated at the new figure scale |

Rendered-frame evidence: `~/workspace/skidz-renderer-scratch/
bundle-after/v1-spawn.png` — buildings read as raised,
window-gridded masses; named NPCs and the player read as full
figures at the new scale beside them.

The dead lane's own gate batch (`~/workspace/skidz-renderer-
scratch/gate-log.txt`) reached 60 suite lines, all rc=0, of the
114 suites in its list (`suites.txt`) before it died — a partial
run, cited as the lane's evidence only. The finisher did **not**
re-run the full gate; the five suites above are the proof set
for this receipt.

## Where the code lives (commit boundary, stated plainly)

Committed with this receipt: `docs/RENDERER-SPEC.md`,
`tools/renderer_depth_test.mjs`, this receipt.

The lane's code edits live in the working tree and are **not**
in this commit, because every one of those files also carries
other lanes' uncommitted work (WO-3/4, WO-5, WO-8, WO-10,
WO-17/18) and lands at wave integration, per the standing
selective-commit rule:

- `client/js/map.js` — façade model, depth-cap pass, cap
  registry (also carries WO-4/WO-8/WO-10 hunks)
- `client/js/main.js` — draw order incl. the cap pass (also
  WO-3/WO-5/WO-10/WO-17 hunks)
- `client/js/player.js` — the 48×64 detailed figure, EV mark
  (diff is entirely this lane's; held with the set so the
  scale lands as one change)
- `client/js/v1-entities.js` — population scale + y-sort (also
  WO-10 hunks)
- `client/js/v1.js` — figure call sites (also WO-17/WO-18 hunks)
- `client/js/sleep.js` — sleeper rescale (entirely this lane's
  hunk; held because `credits.js` pins its hash and the credits
  wall can only re-pin consistently when `stain.js` — shared
  with WO-5 — lands with it)
- `client/js/stain.js` — ghost scale hunk only (the
  'shipped'/'crushed' death-cause hunk in the same file is
  WO-5's)
- `tools/appearance_test.mjs` — the §4.2 cosmetic coordinates
- `tools/map_render_test.mjs` + `tools/fixtures/map-render-
  golden.json` — the golden re-capture (the test file also
  carries WO-8 hunks)
- `docs/DIAL-SHEET.md` — registry snapshot re-capture, shared
  with the WO-5/WO-10 registry additions

## Not done / not proven (named, not smoothed over)

- **No standalone figure-sheet image exists.** RENDERER-SPEC
  §4.2 points at "the figure sheet in the lane receipt" as the
  EV-mark legibility proof; the dead lane never produced one.
  What exists: the depth test's programmatic paint checks and
  the rendered after-frame. In that frame (night, rain, this
  zoom) the cap mark is **not** independently legible — the
  mark's legibility at street distance rests on the paint
  checks, not on a screenshot. A clean figure-sheet capture is
  owed, by the playtest pipeline or wave integration.
- **Vehicles still ride the ground plane** — buses draw at
  104×24 in the ground pass and neither occlude nor are
  occluded. Named in the spec as owned by the vehicle-asset
  orders 081–100, not fixed here.
- **The BMX inversion is now visible**: foot speed 180 px/s
  exceeds the BMX's top speed (96 px/s × weather) at the new
  scale. The tuning predates this lane; re-deriving it is the
  rides estate's, recorded in the spec, not silently fixed.
- **Full-gate status**: the five suites above are green; a
  complete 100+ suite gate over the integrated tree is wave
  integration's run, not this receipt's claim.
