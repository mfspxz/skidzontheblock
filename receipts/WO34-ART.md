# WO-3 + WO-4 — Millennium Gate & Bespoke Building Art: Receipt

*Lane finished by the finisher pass, 2026-11-23: the original lane
produced the art and wiring but died before receipt/commit. This
receipt records what the finisher VERIFIED by re-running the
suites and reading the code — not what the lane claimed.*

## Verification boundary

**TEST-VERIFIED at the data level.** Placement, sizes, spans and
registry shape are proven by `tools/wo34_art_test.mjs` (37/37,
exit 0, re-run by the finisher) and the game boots with the art
wired (`node tools/boot_test.mjs` → BOOT OK, exit 0). NOT
operationally verified in a live play session by this receipt —
see "Not done" for the missing raster proof.

## WO-3 — Millennium Gate (Chinatown, Pender at Taylor)

- Asset: `client/assets/landmarks/millennium-gate.png` —
  264×300 RGBA, a real three-arch paifang sprite with guardian
  lions (visually inspected by the finisher).
- Geometry: `client/js/landmarks.js` — `MILLENNIUM_GATE` centred
  x 3497 on Pender, ground line y 3340 on the south sidewalk
  edge; the sprite spans the shipped Pender road band
  (y 3263..3327), proven by the test.
- 2.5D walk-under structure, two passes:
  - base pass — `drawGateBase` called from the map ground draw
    (map.js): only the bottom 34px feet/lions strip, so bodies
    walk over the feet line;
  - canopy pass — `gateDepthCap` (`clip: 'full'`, unclipped over
    bodies) registered in main.js via `Map.addDepthCap`, drawn
    after every body: behind / under / in front reads by
    position.
- No collision is registered for the gate anywhere in
  client/js — the player walks under and through it, per the
  work order.

## WO-4 — Bespoke building portraits (8 buildings, 9 assets)

Registry: `client/js/building-art.js` (`BUILDING_ART`, keyed by
OSM way id from the shipped `dtes-geometry.js`). The renderer
(map.js) draws each portrait into the building's silhouette rect
(footprint bounds raised by heightPx), clipped to footprint ∪
raised roof; until an image loads, the procedural façade stands
— no hole, no error. `client/js/assets.js` loads every portrait
plus the gate.

| Building (real address per registry) | OSM way id | Asset | Px (2× draw rect) |
| --- | --- | --- | --- |
| Carnegie Centre, 401 Main St (portico lot) | 299338917 | carnegie-portico.png | 130×674 |
| Carnegie Library polygon | 295874910 | carnegie-wide.png | 504×404 |
| Rickshaw Theatre, 254 E Hastings | 295882770 | rickshaw.png | 260×614 |
| Astoria Hotel, 769 E Hastings | 297638010 | astoria.png | 288×660 |
| Balmoral Hotel, 159 E Hastings (unnamed lot) | 299585388 | balmoral.png | 264×674 |
| Belmont Building | 297417369 | belmont.png | 132×658 |
| Save-On-Meats, 43 W Hastings (unnamed lot) | 620738803 | save-on-meats.png | 162×232 |

The test verifies every registry id exists in the shipped
geometry, the OSM names match for the four named polygons
(Carnegie Library, RIckshaw Theatre, Astoria Hotel, Belmont
Building), and every asset is exactly 2× its draw rect
(±2px rounding).

Two named buildings have **no footprint in the shipped
geometry**, so they stand as storefront cards on ground the test
proves clear of every footprint and road band:

| Building | Asset | Card rect |
| --- | --- | --- |
| Funky Winker Beans (place point stands on open ground) | funky-winker-beans.png (336×240) | x 3416, y 2308, 168×120 |
| The 44 (fictional-legacy in game canon, no real address) — **parenthetical withdrawn 2026-12-06**: The 44 is the Evelyne Saller Centre, 404 Alexander Street, node 12532262697 in `data/osm-dtes-core-raw.json`, $2 full-course meal daily 10:00–12:00. The card and this row's placement are the legacy part; the venue is real. See `receipts/LABEL-NORM-2026-12-06.md`. | the-44.png (336×240) | x 1776, y 2484, 168×120 |

Portraits are opaque RGB with the painted black surround the
generation prompts specified; the renderer's silhouette clip
keeps painted pixels inside the lot.

## Test results (finisher re-runs, 2026-11-23)

- `node tools/wo34_art_test.mjs` → **37/37 PASS, exit 0**.
- `node tools/boot_test.mjs` → **BOOT OK, exit 0** (180 frames
  pumped, no throw). One stderr line — `Merch data HTTP 404`
  from v1-merch.js fetching over HTTP inside the node harness —
  is pre-existing, in an unrelated module this lane never
  touched, and does not fail the boot.

## Not done / open

- **Raster draw-order proof not captured.** The test file's
  header promises a playtest-harness screenshot run (body
  behind → under → in front of the gate) recorded in this
  receipt; the lane died before running it and
  `receipts/wo34/proof.json` sits with an empty `stands` list.
  The two-pass structure is code-verified and the geometry is
  test-proven, but no screenshot evidence exists yet. Owed by
  the playtest pipeline / wave integration.
- **Wiring lives in shared files not committed here.** The
  integration edits sit in `client/js/map.js`, `assets.js` and
  `main.js`, which carry other lanes' work; they stay
  uncommitted for wave integration per factory rule. This
  commit lands the lane's own files only: the two asset
  directories, `building-art.js`, `landmarks.js`, the test,
  and this receipt. The game as committed at HEAD does not yet
  show the art until wave integration commits the shared files.
- Portraits are single static images — no night-lit variants;
  the U-088 lighting suite treats them as ordinary sprites.
