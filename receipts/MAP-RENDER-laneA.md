# MAP RENDER OPTIMIZATION (Lane A, Wave 15, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The cut the last three perf baselines named (PERF v1–v3:
map.draw is 87–99% of measured system cost), taken with a
pixel-identical bar: viewport culling of the road layer +
load-time alley bounds. Equivalence is proven, not argued —
see the harness below.

## Measurement first (pre-change code, this receipt's brief)

Method: a recording ctx counting every canvas op Map.draw
emits for an explicit view, plus a no-op-ctx timing
decomposition. Scene: Main & Hastings, view
(6503, 2393, 960×540). World as the shipped module builds
it: 21,494 × 13,804 px (Map.width × Map.height; the
21,537×7,563 figure in the wave brief is the U-003
compiler's frame, not this module's).

What one frame at Main & Hastings actually did:

| section | ops | note |
|---|---|---|
| centre dashes | **5,160** | 2,352 horizontal + 2,808 vertical fillRects |
| road shoulders + bodies | 42 | 20 roads × 2, + 2 world backgrounds |
| buildings | 14 drawn | of **2,117** iterated (bounds-culled already) |
| places | 6 drawn | of **895** iterated (bounds-culled already) |
| alleys | 3 drawn | of **1,794** iterated, bounds recomputed per frame |
| labels + transit/sky overlays | ~90 | remainder of 5,622 total ops |

- Dashes were **92% of all ops** (5,160 / 5,622) and
  98.7% of fillRects. drawRoad had NO viewport culling:
  every avenue looped its dashes across the full 21,494px
  world width (7 × 336 = 2,352) and every cross street
  down the full 13,804px height (13 × 216 = 2,808),
  whatever the camera showed.
- Timing decomposition (no-op ctx, load ~17.5): draw at
  Main & Hastings 7.291 ms/call; the same draw with a
  1×1 view — every cullable section already culled by the
  pre-change code — still cost **5.909 ms (81%)**. The
  road layer's cost was view-independent: it was the
  frame.
- Alleys: draw() rebuilt every alley's bounds each frame
  via `points.map` + `Math.min(...spread)` — 1,794
  allocations sets per frame for 3 visible alleys.

## The cut (client/js/map.js only)

1. **drawRoad culls per rect.** Each op (shoulder, body,
   dash) is emitted iff its own rect is not *strictly
   disjoint* from the view expanded by
   `MAP_RENDER_DIALS.cullMarginPx` (shipped 0) — the exact
   predicate the equivalence harness uses, so a dropped
   op is provably off-screen. Dash loops start at the
   first 64px grid position whose dash can touch the
   view and stop at its far edge: dash phase is the
   world's, not the camera's. No style set is ever
   emitted without a surviving rect under it.
2. **Alley bounds precomputed at load** (`alleyBoundsList`,
   aligned with DTES_ALLEYS). Same values, computed once.
3. **New dial registry** `MAP_RENDER_DIALS`
   ({ cullMarginPx: 0 }) — sheeted in DIAL-SHEET
   Addendum v3 + snapshot, checker updated same commit.

**Considered and not taken: a cached static layer**
(offscreen canvas for ground/buildings). Culling alone
removes 93% of the op stream; what survives is dominated
by iteration checks and genuinely dynamic content. A
cache would replace the surviving static ops with a
drawImage — a different op-stream character the headless
harness cannot raster-compare — for a remainder the
baselines have not indicted. It stays the named next
cut if a real-browser profile ever pushes the frame
over; this wave does not reach for it.

## The bar, and how it was proven

tools/map_render_test.mjs (new; added to the
replay_regression manifest — the guard requires the
entry, one line, Lane D's harness otherwise untouched):
a recording ctx captures Map.draw's exact op sequence
for 6 fixed scenes (Main & Hastings, Cambie & Cordova,
Clark & Prior SE corner, a 480×270 Pigeon Park close
view, a partially off-world NW view, a mid-block empty
view; buses reset, so the transit overlay draws its
deterministic empty state). Golden sequences were
captured from the PRE-change draw
(tools/fixtures/map-render-golden.json, `--capture`).

Equivalence rule: post-change sequence == golden with
exactly the removable ops deleted, in order. Removable =
a fillRect whose rect is strictly disjoint from the
view under a road-layer style (the three drawRoad
styles occur nowhere else), plus a road style set whose
contiguous fillRect run is entirely removable. Every
other op — background, alleys, buildings incl. detail
rects, places, labels, overlays, all state changes —
must match element for element. The harness failed
against the pre-change code (7/18, dashes 5,160/scene)
before the cut and passes after:

- **MAP RENDER OK: 18/18.** Main & Hastings: 5,622 →
  **396 ops** (−93.0%; 5,226 removed, all removable
  class); dashes 5,160 → **24**. Other scenes: 6,012 →
  787; 5,275 → 15; 5,515 → 278; 5,469 → 209; 5,535 → 289.
- One harness correction during the build, recorded
  honestly: the first filter defined a style "segment"
  as the span to the next style set; the last road's
  dashes are followed by the first building's path ops
  (which ride the dash style state until the building
  sets its own), so one set was kept with zero rects.
  The rule is the contiguous fillRect run after the
  set — the rects that set actually serves. The map
  code was never wrong on this point; the filter was.

Scope note: weather and zone overlays are not map.draw
inputs (they live in juice/v1/ui draw paths), so the
scene battery varies camera and view size; the transit
and SkyTrain overlays ARE in Map.draw's stream and are
covered in their reset state — their code is untouched
and their inputs (transit.js's bus view) are consumed
unchanged, per the wave's contract.

## Also landed in this commit (checker-driven)

- **STORE_DIALS folded into the sheet.** Lane B's WO-201
  registry (client/js/systems/store-catalog.js) landed
  in the tree during this wave; dial_sheet_test caught
  it (tree 34, door gap 13). Sheeted by live capture in
  Addendum v3 with meanings from its module; proposed
  door keys `mapRender` + `store` are a FINDING for the
  door's owner (Lane C), as before — credits.js not
  edited. DIAL SHEET OK: 110/110.
- tools/replay_regression.mjs manifest: +
  'map_render_test.mjs' (alphabetical slot; the
  manifest guard fails loudly without it).

## Verification

- `node tools/map_render_test.mjs` → MAP RENDER OK 18/18
- `node tools/dial_sheet_test.mjs` → DIAL SHEET OK 110/110
- `node tools/boot_test.mjs` → BOOT OK (180 frames)
- `node tools/transit_integration_test.mjs` → OK
- `node tools/bundle_test.mjs` → BUNDLE OK 51/51
- Perf before/after: receipts/PERF4-laneA.md (Unit 2).

## G4 manual draft — §MAP RENDER (for Lane D)

**How.** The map draws only what the camera can see.
Roads are drawn piece by piece — shoulder, body, centre
dashes — and each piece is emitted only if its own
rectangle touches the view (expanded by the
MAP_RENDER_DIALS cull margin, shipped zero). Dashes are
still laid on the world's 64-pixel grid, so they never
shift phase as the camera moves; the loop simply starts
at the first dash that can be seen and stops at the
last. Alley bounds, once recomputed from raw points on
every frame for all 1,794 alleys, are computed once when
the world loads.

**Why.** The road layer ignored the camera: at Main &
Hastings a frame emitted 5,622 canvas operations, 5,160
of them centre dashes for roads up to 21,494 pixels
long — 92% of the work drew pixels nobody could see,
and a 1×1 view still cost 81% of a full frame. After
the cut the same scene emits 396 operations, and a
recording harness proves the surviving stream is the
old stream minus exactly the off-screen road ops, in
order — pixel-identical by construction, not by eye.

**ELI25.** Imagine painting every street line in the
whole city before opening the window blinds. Now the
painter only paints the block outside your window —
and a checker with the old painting's full instruction
list verifies that everything left out was outside the
window, and everything inside is stroke-for-stroke the
same.
