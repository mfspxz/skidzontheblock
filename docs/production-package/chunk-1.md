```
U-001 [WORLD SIMULATION] Chunked world data pipeline - files: data/world.json → data/chunks/{x}/{y}.json, data/collision.bin → data/chunks/{x}/{y}/collision.bin - deps: none - test: Load chunk 0,0 and verify 120x67.5m viewport renders collision grid without errors.

U-002 [GEOGRAPHY] Spatial chunking system - files: client/map.js → chunkManager.js, client/assets.js → chunkAssets.js - deps: U-001 - test: Pan viewport to (1000,500) and confirm adjacent chunks load asynchronously with no visual seams.

U-003 [PRESENTATION] Canvas chunk rendering - files: client/main.js → renderLoop(), client/map.js → drawChunk() - deps: U-001,U-002 - test: Zoom to 100% and verify all 2,157 buildings render with correct collision shapes in chunked tiles.

U-004 [WORLD STATE] Persistent real-time clock - files: client/systems/day.js → clockSystem(), client/config.js → timeOffset - deps: none - test: Simulate 12 hours and confirm UI displays Vancouver time with no drift (≤1s error).

U-005 [RUNTIME] Event bus + save contracts - files: client/player.js → saveState(), client/systems/eventBus.js → emit/on() - deps: none - test: Save game, exit/return, and verify clock state persists with ≤5s drift.

U-006 [GEOGRAPHY] Camera system with viewport constraints - files: client/input.js → cameraControls(), client/ui.js → viewportBounds() - deps: U-001 - test: Drag camera to (2000,3000) and confirm bounds prevent rendering outside 2,692x945m map.

U-007 [WORLD SIMULATION] Collision grid overlay - files: client/map.js → drawCollisionGrid(), client/assets.js → collisionLayer - deps: U-001,U-002 - test: Toggle collision debug mode and verify 1m grid aligns with building footprints.

U-008 [PRESENTATION] POI rendering - files: client/map.js → drawPOIs(), client/assets.js → poiSprites - deps: U-001,U-003 - test: Hover over Carnegie CC and confirm tooltip shows OSM attribution (ODbL).

U-009 [WORLD STATE] Weather system (offline fallback) - files: client/systems/day.js → weatherState(), client/assets.js → weatherLayers - deps: U-004 - test: Simulate rain and verify precipitation particles spawn at 8px/m resolution.

U-010 [RUNTIME] Chunked asset loading - files: client/assets.js → loadChunkAssets(), client/map.js → assetCache - deps: U-001,U-002,U-003 - test: Load chunk 5,3 and confirm all 1,489 POIs render with correct sprites (no 404s).
```