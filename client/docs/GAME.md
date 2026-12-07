---
product: skidzontheblock
node: game
status: +1
ninety_five: The world is dealt, not rolled: footprints come from a frozen OSM extract, the west lots are procedural but rule-driven, and every cast pick comes from a finite day-seeded bag. Chance is input, never output.
receipts: counted:node import of client/js/map.js, Map.buildings.length
owner: Cute City
updated: 2026-12-05
---

# SkidZ on the Block

The game. A top-down digital twin of the Downtown Eastside, playable in a
browser with no engine and no build step.

## WHAT IT IS

A canvas game in the GTA2 spirit, built on the real street grid and the real
building footprints of the DTES, with a dealt street cast, a lane-locked
traffic simulation, and a zoom range that runs from street level out to the
whole block. Served from the unified host at the root path.
api:http://127.0.0.1:8095/

The west edge of the map extends past the OSM extract to Granville and
Seymour so that a named storefront stands on dealt ground.
file:client/js/map-west.js

## HOW TO RUN

```
cd client
python serve_demo.py
```

Then open the root path. Controls:

```
WASD / arrows   move
E               talk
Space           act / interact
+ / -           zoom in / out
mouse wheel     zoom, out to the whole-block god view
```

## PROOF

### The numbers

- Buildings in the running world: 2,240.
  counted:node import of `client/js/map.js`, `Map.buildings.length`
- Of those, named buildings: 380.
  counted:node import of `client/js/map.js`, filter on `name !== 'DTES building'`
- OSM extract footprints feeding that world: 2,157.
  counted:parse of `DTES_BUILDINGS` in file:client/js/dtes-geometry.js
- Traffic vehicles simulated: 240, lane-locked.
  counted:`Array.from({ length: 240 })` at file:client/js/v1-entities.js
- Audio clips shipped: 83 WAV files — 79 voice, 4 soundtrack.
  counted:recursive file count under file:client/assets/audio
- Authored encounter waves: 5. counted:entries in file:client/data/encounters-waves.json
- Generated sprites wired into the runtime registry: 349.
  counted:entries in file:client/data/generated-art-registry.json
- Twin-overlay features drawn on the ODIN page: 2,186 — 1,374 roads,
  759 buildings, 17 parks, 36 landmarks.
  counted:feature properties in file:client/twin-overlay.json

### The world is dealt, not rolled

- The DTES footprints are a frozen OpenStreetMap extract, projected once.
  file:client/js/dtes-geometry.js
- The west lots are procedural but obey the same road bands, setbacks and
  metre rules as the extract. file:client/js/map-west.js
- Buildings outside the world rectangle are culled before the array is
  built, which is why the runtime count differs from the extract count.
  file:client/js/map.js
- Every cast pick is a permutation of a finite bag keyed by the day seed.
  No `Math.random` in the street wiring. file:client/js/systems/percyphon-wire.js

### Zoom and frame

- Zoom clamps to the range 0.05 to 2.6. file:client/js/map.js
- The canvas is 960 by 540 pixels. file:client/js/main.js
- The camera view is 1200 by 675 world pixels, mapped onto the canvas at one
  scale at the draw seam. file:client/js/map.js

### Code health

- Every shipped module parses: 103 files across `js/` and `js/systems/` pass
  `node --check` with zero failures. measured:node --check over the tree
- The client is an offline-first PWA: a service worker and a web manifest
  ship with it. file:client/sw.js
- The jam-era `dtes-places.js` truncation defect recorded at import is fixed:
  the module is now generated and parses clean. measured:node --check

## GAPS

- **The live NPC count is asserted in a source comment, not measured here.**
  The street wiring states 144 live NPCs; that figure was not independently
  counted for this page. file:client/js/systems/percyphon-wire.js
- **The west lots are procedural, not surveyed.** The real west extract is
  still an open work order; the lots obey the rules but are not real parcels.
  file:client/js/map-west.js
- **The OSM extract and the runtime world are different counts.** The extract
  carries 2,157 footprints; culling plus the procedural west lots produce
  2,240. Both numbers are true of different things and must not be swapped.
  counted:node import of `client/js/map.js`
- **No automated playtest is recorded in this repo.** Verification here is
  parse-level and count-level, not behavioural.

## RECEIPTS

- counted:node import of `client/js/map.js` — 2,240 buildings, 380 named.
- counted:parse of file:client/js/dtes-geometry.js — 2,157 extract footprints.
- counted:file:client/js/v1-entities.js — 240 vehicles.
- counted:recursive count under file:client/assets/audio — 83 WAV files.
- counted:file:client/data/encounters-waves.json — 5 authored waves.
- counted:file:client/data/generated-art-registry.json — 349 wired sprites.
- counted:file:client/twin-overlay.json — 2,186 overlay features.
- measured:`node --check` across 103 modules — zero parse failures.
- api:http://127.0.0.1:8095/ — the game is served and returns 200.
