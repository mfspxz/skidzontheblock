# F01 — Real OSM World

> Comparative draft: ai-router call requested
> `nim/nvidia/nemotron-3-ultra-550b-a55b`; actually answered by
> **poolside/laguna-xs-2.1** (router failover substitution, recorded
> honestly per INDEX.md rules). Draft mined for usable points; its
> errors (e.g. "SimCity 2013 used OSM") corrected in synthesis.
> This dossier is the synthesis, not raw model output.

## What it is

The playable world is compiled from real OpenStreetMap vectors of
the Downtown Eastside — not a backdrop painted to look like it.
Ground truth (DIGEST.md, DESIGN-SPEC §2.2–2.3): 1:1 scale, 8 px per
metre, world 21,537×7,563 px (2,692×945 m), 2,157 buildings, 2,490
roads (100 alleys), 1,489 POIs, 4,647 registered surfaces,
`data/collision.bin` as a 1 m grid (buildings solid, alleys
walkable). V1 is the DTES core (Powell/Cordova/Hastings/Pender/
Keefer/Georgia, Cambie→Clark); the spec's full box (Stanley Park →
Commercial) is episode territory. Every publishable/playable
location is an entity in the typed-traits graph — GeoJSON
[lon, lat], height as a property, ternary epistemic state, no
invented coordinates, ever. ODbL attribution ships in-game.
Compiled offline by `tools/compile_world.py` into `data/world.json`
+ collision; the client never touches the OSM API. Cute: it is the
actual corner, Owl Drugs 26 m from Main & Hastings because it is.
Shitty: OSM's warts (missing footprints, stale tags) stay visible
and get labelled, not airbrushed. Working: the compile is
deterministic and the boot test runs on it today.

## Done right

- **Ingress / Pokémon GO (Niantic):** real civic data as the game
  board. Portals/stops are real places, so players navigate by
  their own mental map of their own streets — the world arrives
  pre-learned. Lesson taken: real POIs are gameplay anchors, not
  decoration; our 1,489 POIs and 62+ verified businesses work the
  same way at block scale.
- **Microsoft Flight Simulator (2020):** streamed real geography
  (Bing + photogrammetry) proved players will cross an ocean of
  data plumbing for *their own house*. Lesson: recognition is the
  reward. A DTES player who finds their actual SRO, their actual
  corner, gets a hit no fictional map can sell.
- **Escape Velocity Nova (golden standard):** the universe is
  data — systems, planets, ships, missions all resource files a
  plug-in can extend. The world stayed coherent for two decades of
  fan content because geography was *data with rules*, not code.
- **Hotline Miami (golden standard):** the opposite pole, also
  right — a handful of tiny floors, every tile earning its place
  in the loop. Real-data worlds die of sprawl; HM's discipline
  says density beats acreage.

## Done wrong

- **True Crime: Streets of LA (2003):** ~240 square miles of real
  LA street grid, 1:1 and famously empty — accurate roads, nothing
  to do on them. The canonical proof that real scale without
  authored density is a screensaver. Failure mode we refuse:
  **empty scale**.
- **MSFS photogrammetry at street level:** melted, uncanny
  buildings — believable-but-wrong detail reads worse than honest
  abstraction. Failure mode: **uncanny wrongness**. Our flat
  footprints + deterministic roof colours stay honest about what
  the data knows.
- **Every open world that fakes it:** hand-drawn "cities" where
  street names, distances, and businesses are invented — locals
  feel the lie instantly. And the jam-era failure mode closer to
  home: a procedural street grid wearing the DTES's name.
  Failure mode: **the map is a costume**.
- **Data bloat as content:** shipping raw geometry with no
  validation — overlapping footprints, broken topology, POIs in
  the harbour. Real data fails in real ways; an unvalidated
  compile ships OSM's bugs as our bugs.

## The golden standard

- **EV Nova — geography is data, data is the game.** World
  entities live in compiled data files with stable IDs, loaded in
  chunks, extended without code changes. Our version: world.json +
  typed-traits entities, stable sha256-derived IDs, deterministic
  per-building colour/details from ID (never runtime hash), and a
  compiler that fails loudly on bad topology before a player ever
  sees it.
- **EV Nova — the map teaches the systems.** Nova's map shows
  routes, hazards, and economies at a glance. Ours: street names,
  business types, and zone identities readable at 8 px/m; the
  corner's real layout (merch alley 56 m east of Main) is itself
  the tutorial.
- **Hotline Miami — every metre serves the loop.** If a footprint
  can't host an encounter, a blanket, a spray surface, or a
  shortcut, it still earns its place as collision and sightline —
  or the zone around it gets authored until it does. Six
  hand-built corner zones (data/corners.json) sit on top of the
  real geometry precisely so density is authored where life is.
- **Hotline Miami — instant legibility.** You read an HM room in
  a frame. Our render budget goes to the same end: footprints,
  alleys, and POIs readable at a glance at 120×67.5 m viewport,
  never one giant canvas.

## Suite it proves (or breaks)

**The estate's data-pipeline discipline — the typed-traits graph
+ world compiler (and the proof-ledger signing over its
outputs).** This feature is the graph doctrine's public exam: if
`tools/compile_world.py` can't turn messy real-world OSM into a
deterministic, signed, byte-identical-on-rerun world (it does
today — sha256-verified twice), the exocortex's "every claim has
a provenance chain, no invented coordinates" claim is marketing.
It also stresses the capability registry's honesty: the registry
says the world compiler is *proven*; F01 is where that state is
re-earned every release. Break mode: one invented coordinate or
one non-deterministic rerun and the suite's core promise is void.

## Implementation plan

Units: **U-001** (world data pipeline + chunking), **U-002**
(spatial chunk manager + lazy loading), **U-003** (canvas chunk
rendering), **U-004** (collision grid validation), **U-005**
(chunk persistence + offline sync); rendering support **U-006..
U-010** (WO-02).

1. Keep the compiler the single source of truth:
   `tools/compile_world.py` → `data/world.json` +
   `data/collision.bin`; rerun = byte-identical or the build
   stops (provenance in `data/PROVENANCE.md`, ODbL attribution
   in-client).
2. Client geometry layer `client/js/dtes-geometry.js`:
   `getChunkAt(x,y)` over 128 px chunks; chunks load/dispose
   around the 960×540 viewport only (U-001/U-002).
3. `client/js/map.js` renders chunks from world.json (never the
   legacy procedural grid when V1 data is present); collision
   sampled from the 1 m grid, alleys walkable, buildings solid
   (U-003/U-004).
4. Location entities resolve through `client/js/dtes-places.js`
   (907 regenerated real places, counted 2026-12-06) so POIs, businesses, and zone
   anchors share one coordinate authority.
5. Offline: chunks + world data in the service-worker cache /
   IndexedDB path (U-005); the offline bundle is the print run.
6. Zone authoring stays data-side in `data/corners.json` (six
   zones, real offsets), consumed by F05 — no zone logic
   hard-coded in renderers.

Acceptance test: `node tools/boot_test.mjs` green (main.js
imports, 180 frames, zero throws) AND the U-001 test — load
`dtes-geometry.js`, `getChunkAt(1000,500)` returns a valid chunk
whose collision cell at Main & Hastings matches `collision.bin`
(walkable on street, solid inside a footprint); plus a compiler
rerun whose sha256 matches the committed world.json exactly.
