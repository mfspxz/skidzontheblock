> SUPERSEDED 2026-11-23 by PRODUCTION-PACKAGE.md (verified 150-unit assembly). This draft (85 units, uneven waves) is provenance only.

# SKIDZ PRODUCTION PACKAGE — DRAFT (model-generated, UNVERIFIED)

Generated 2026-11-23 via the ai-router in 6 wave chunks, grounded on
DIGEST.md (owner-fixed wave structure + spec invariants + real repo
state). Provenance per wave (router failover record): waves 1, 2, 3,
5, 6 answered by ministral-8b-2512; wave 4 by
nvidia/nemotron-3-ultra-550b-a55b. This draft is a PROPOSAL under the
95/5 doctrine: it becomes canon only after the integration owner's
verification pass against docs/DESIGN-SPEC-2026-11-22.md (unit count,
numbering, deps, invariants). Thin waves get regenerated, not padded.


<!-- ===== WAVE 1 (units found: 10) ===== -->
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
<!-- ===== WAVE 2 (units found: 15) ===== -->
```
U-026 [WORLD SIMULATION] **Corner zone runtime system** - files: `client/systems/corners.js`, `data/corners.json` - deps: U-001, U-005 - test: *Place player at Main & Hastings, verify zone-specific crowd spawns (vendors, dealers) and merchant blanket boundaries enforce.*

U-027 [GEOGRAPHY] **Zone boundary collision layers** - files: `client/map.js`, `data/collision.bin` - deps: U-006, U-026 - test: *Drag player into alley from Hastings Main—verify collision blocks movement unless in "blanket" zone.*

U-028 [POPULATION] **NPC identity templates for corner zones** - files: `client/npc.js`, `data/npc-templates.json` - deps: U-026, U-027 - test: *Spawn 3 dealers at Carnegie SW corner—verify unique names, routines (e.g., "smoke vendor"), and no overlap with Native Block NPCs.*

U-029 [ECONOMY] **Merchandise blanket inventory system** - files: `client/systems/economy.js`, `data/merch.json` - deps: U-026, U-028 - test: *Buy a "dime bag" from Hastings Main vendor—verify inventory deductions, cash changes, and no cross-zone merch transfer.*

U-030 [INTERACTION] **Dialogue triggers for zone-specific NPCs** - files: `client/systems/dialogue.js`, `data/dialogue-corners.json` - deps: U-026, U-029 - test: *Talk to a dealer at Carnegie NW—verify unique dialogue options (e.g., "Trade", "Bargain") and no generic responses.*

---
U-031 [WORLD SIMULATION] **NPC routine scheduler for corner zones** - files: `client/npc.js`, `client/systems/day.js` - deps: U-005, U-028 - test: *Wait 12 in-game hours—verify vendors rotate shifts, dealers move between alleys, and Native Block NPCs avoid Main Street.*

U-032 [GEOGRAPHY] **Dynamic crowd density zones** - files: `client/map.js`, `data/corners.json` - deps: U-006, U-026 - test: *Stand at Hastings Main at 3 AM—verify crowd density drops to 0; at 2 PM, verify 5+ NPCs spawn in merchant blanket.*

U-033 [POPULATION] **Routine-based NPC movement paths** - files: `client/npc.js`, `data/paths-corners.json` - deps: U-028, U-031 - test: *Follow a dealer’s path from Carnegie SW to alley—verify waypoints, collision avoidance, and no teleportation.*

U-034 [ECONOMY] **Merchandise quality/price tiers per zone** - files: `client/systems/economy.js`, `data/merch.json` - deps: U-029, U-032 - test: *Buy from Native Block vendor—verify higher-tier merch (e.g., "medicine") costs 2x more than alley dimes.*

U-035 [INTERACTION] **Zone-exclusive dialogue flags** - files: `client/systems/dialogue.js`, `data/dialogue-corners.json` - deps: U-029, U-033 - test: *Talk to a bench dealer at Carnegie SW—verify "OWL Drugs" pharmacy reference unlocks in dialogue if player visits 26 m away.*

---
U-036 [TRANSPORT] **Ride availability per zone** - files: `client/systems/transport.js`, `data/rides.json` - deps: U-010, U-026 - test: *Request a scooter at Main & Hastings—verify only "alley-only" rides spawn; e-wheelchair unavailable in Native Block.*

U-037 [GEOGRAPHY] **Zone-restricted ride spawn points** - files: `client/map.js`, `data/ride-spots.json` - deps: U-006, U-036 - test: *Spawn a BMX at Carnegie NW—verify it only appears near alleys, not Main Street.*

U-038 [POPULATION] **NPC ride preferences by zone** - files: `client/npc.js`, `data/npc-templates.json` - deps: U-028, U-036 - test: *Vendor at Hastings Main uses scooter; Native Block NPCs avoid rides entirely.*

U-039 [ECONOMY] **Zone-specific ride pricing** - files: `client/systems/economy.js`, `data/rides.json` - deps: U-029, U-037 - test: *Rent a wheelchair at Carnegie SW—verify 30% discount vs. Main Street rates.*

U-040 [INTERACTION] **Ride theft/damage system for zones** - files: `client/systems/transport.js`, `data/ride-damage.json` - deps: U-036, U-038 - test: *Steal a scooter from alley—verify it respawns at 3 AM, but with "scratched" cosmetic damage.*
```
<!-- ===== WAVE 3 (units found: 5) ===== -->
```
U-051 [TRANSPORT] **Traffic fleet registry** - files: `data/vehicles/traffic.json`, `assets/vehicles/` - deps: U-001, U-045 - test: Spawn 5 distinct cab types (yellow/orange/black) at Main & Hastings and verify collision avoidance with pedestrians.

U-052 [TRANSPORT] **Vehicle behavior scripts** - files: `systems/vehicles/traffic.js`, `systems/vehicles/behaviors/` - deps: U-051, U-030 - test: Drive a Cybertruck from Hastings to Pender while avoiding parked scooters and pedestrians.

U-053 [TRANSPORT] **Service vehicle logic** - files: `systems/vehicles/service.js` - deps: U-051, U-030 - test: Dispatch a cop patrol (padiwagon) from Hastings to Carnegie SW and confirm chase behavior triggers on player evasion.

U-054 [TRANSPORT] **Transit integration stub** - files: `systems/transit/gtfs-rt.js`, `data/transit/` - deps: U-051, U-045 - test: Load GTFS-RT data and render a SkyTrain arrival at Main St station with real-time updates.

U-055 [TRANSPORT] **Spray-paint surface registry** - files: `data/surfaces/spray.json`, `systems/spray.js` - deps: U-001, U-045 - test: Draw a graffiti stroke on a registered alley surface and verify collision detection blocks invalid placements.
```
<!-- ===== WAVE 4 (units found: 25) ===== -->
WO-16: Implement status ladder T0–T4 with four opposed faction respect tracks (DEALERS/OUTREACH/SECURITY/LAW) that gate access, prices, and NPC reactions.
U-076 [WORLD SIMULATION] Status ladder core + XP thresholds - files: client/systems/trust.js, client/config.js - deps: U-036,U-037 - test: Player reaches 1,200 XP, UI shows T2 "Known", DEALERS respect +15, OUTREACH respect -5
U-077 [POPULATION] Faction respect tracks with opposed pairs - files: client/systems/trust.js, client/npc.js - deps: U-076 - test: Player sells to dealer (+10 DEALERS, -10 OUTREACH), then talks to outreach worker (-10 DEALERS, +15 OUTREACH), both reflect immediately
U-078 [ECONOMY] Faction-gated pricing and inventory - files: client/systems/economy.js, client/systems/trust.js - deps: U-077 - test: At T3 with DEALERS +50, "premium" stock appears at 20% discount; at LAW +50, police ignore open carry
U-079 [INTERACTION] NPC reaction modifiers from respect - files: client/npc.js, client/systems/dialogue.js - deps: U-077 - test: SECURITY -30 causes private guards to follow player; OUTREACH +40 unlocks "safe sleep" dialogue option at Carnegie
U-080 [WORLD STATE] Persist ladder + four respects in save - files: client/systems/trust.js, client/player.js - deps: U-076 - test: Save at T1 DEALERS +20, reload → ladder T1, DEALERS +20, other respects unchanged

WO-17: Implement sleep-and-get-dug (log-off = sleep in place, lose 10–90% carried cash, locker untouched) and death tithe with hash-sealed bloodstain replays.
U-081 [WORLD STATE] Sleep-in-place logoff with cash loss RNG - files: client/player.js, client/systems/day.js - deps: U-020 - test: Player logs off on Hastings sidewalk with $500 cash, reloads → at same coords, cash $120 (76% loss), locker balance identical
U-082 [WORLD SIMULATION] Death tithe: 50% carried cash + XP penalty - files: client/player.js, client/systems/trust.js - deps: U-081 - test: Player dies with $300 cash at T2, respawns at Carnegie → cash $150, XP reduced to T1 threshold
U-083 [PRESENTATION] Bloodstain render + hash-sealed input replay - files: client/map.js, client/assets.js, client/main.js - deps: U-082 - test: Death at (1200,3400) creates bloodstain; clicking it replays last 30s inputs (movement, attacks) deterministically
U-084 [WORLD STATE] Bloodstain persistence + hash verification - files: client/player.js, client/systems/day.js - deps: U-083 - test: Bloodstain persists across reloads; tampered replay file fails hash check and shows "corrupted memory" notice
U-085 [INTERACTION] Locker immunity + safe-sleep locations - files: client/systems/economy.js, client/npc.js - deps: U-081 - test: Player stores $1000 in locker, sleeps in alley → loses only carried cash; sleeps at Carnegie with OUTREACH +40 → loses 0% cash

WO-18: Implement night danger curve — escalating threat 22:00–05:00 real time with zone-specific spawns, lighting, and police posture.
U-086 [WORLD SIMULATION] Real-time night curve scheduler - files: client/systems/day.js, client/config.js - deps: U-004 - test: At 21:59 real time, danger level 0; at 22:01, level 1; at 02:00, level 3; at 05:01, level 0
U-087 [POPULATION] Night-only NPC spawns per zone - files: client/npc.js, client/systems/day.js - deps: U-086 - test: At 23:00, "night crew" dealers spawn on Hastings (zone 2); at 03:00, "predator" spawns in alleys (zone 4); none at 14:00
U-088 [PRESENTATION] Dynamic lighting + visibility radius - files: client/map.js, client/assets.js, client/main.js - deps: U-086 - test: At 00:00, player vision radius 40px; streetlights add 20px pools; alley interiors 10px; matches reference screenshot
U-089 [WORLD SIMULATION] Police posture shift: patrol→pack→chase - files: client/systems/stealth.js, client/npc.js - deps: U-086,U-012 - test: Danger level 1: solo patrols; level 2: 2-pig packs; level 3: chase-on-sight with paddy wagon spawn; verified via console log
U-090 [INTERACTION] Safe-zone exceptions (Carnegie, SRO lobbies) - files: client/npc.js, client/systems/day.js - deps: U-087 - test: At danger level 3, player inside Carnegie → no predator spawns, police ignore; step outside → immediate threat

WO-19: Implement minigames — spray tagging (stroke data), lockpicking, dialogue haggling, and transit timing — all keyboard/touch, no RNG.
U-091 [INTERACTION] Spray system: stroke recording on registered surfaces - files: client/minigames.js, client/map.js, client/assets.js - deps: U-014 - test: Player equips spray, draws on surf-b102 → stroke vector saved; reload → tag renders identically at 8px/m
U-092 [INTERACTION] Lockpicking: timing minigame for merch blankets - files: client/minigames.js, client/ui.js - deps: U-008 - test: Player approaches blanket at 03:00, minigame opens → 3 tumblers, 200ms windows; perfect = blanket access; miss = noise + SECURITY -5
U-093 [INTERACTION] Dialogue haggling: respect-modified price negotiation - files: client/minigames.js, client/systems/dialogue.js, client/systems/trust.js - deps: U-077 - test: Buying from dealer at DEALERS +30 → base $50, haggle minigame → $38; at DEALERS -30 → base $50, best $55
U-094 [TRANSPORT] Transit timing: GTFS-RT countdown catch game - files: client/minigames.js, client/systems/transit.js - deps: U-013 - test: Player at Main+Hastings stop, SkyTrain ETA 3min → minigame "tap when doors open" → success = free ride; fail = fare + LAW -2
U-095 [PRESENTATION] Minigame UI framework + mobile touch fallback - files: client/minigames.js, client/ui.js, client/input.js - deps: U-091 - test: All four minigames open/close via 'M' key; touch controls work on 320px width; no canvas resize glitches

WO-20: Implement audio + voice — spatial SFX, dynamic music stems by zone/time, VO barks for NPCs, all offline-first with Web Audio API.
U-096 [PRESENTATION] Web Audio context + spatial panner pool - files: client/audio.js, client/main.js - deps: U-002 - test: 32 concurrent panners; player at (1000,1000), siren at (1050,1000) → left ear -3dB, right ear +3dB; verified via analyser
U-097 [PRESENTATION] Dynamic music stems: 4 layers × 3 zones × day/night - files: client/audio.js, client/systems/day.js - deps: U-096 - test: Day in zone 1 (Hastings): stem A+B; night zone 1: stem B+C+D; crossfade 2s on zone boundary; no clipping
U-098 [POPULATION] VO bark system: 50+ lines per archetype, respect-gated - files: client/audio.js, client/npc.js, client/systems/trust.js - deps: U-077 - test: Dealer at DEALERS +40 → "my friend" bark; at -40 → "fuck off" bark; each archetype has 8 variants, no repeat <5s
U-099 [PRESENTATION] Offline asset bundle + lazy decode - files: client/audio.js, client/assets.js - deps: U-096 - test: Disconnect network → all SFX/music/VO play; first play decodes <200ms; total bundle <15MB; Service Worker caches on install
U-100 [RUNTIME] Audio settings + master/per-stem volume persist - files: client/audio.js, client/ui.js, client/player.js - deps: U-096 - test: Set music 0.3, SFX 0.8, VO 1.0 → save → reload → values restored; mute toggle stops all stems instantly
<!-- ===== WAVE 5 (units found: 15) ===== -->
```
U-091 [PRESENTATION] Newspaper box UI - files: client/ui/newspaper-box.html, client/ui/newspaper-box.js, assets/newspaper-box.png - deps: U-086 - test: Insert a paper into a box, verify it appears in the box and is visible to passersby.

U-092 [WORLD STATE] Paper registry system - files: data/papers.json, systems/papers.js, systems/player.js - deps: U-086, U-091 - test: Create a paper via Noter, verify it’s listed in the registry and can be placed in a box.

U-093 [INTERACTION] Paper publishing workflow - files: client/minigames/publish.js, client/ui/noter.js, systems/papers.js - deps: U-091, U-092 - test: Write a headline in Noter, publish to a box, confirm it’s readable by others.

U-094 [ECONOMY] Paper distribution economy - files: systems/economy.js, systems/papers.js, assets/paper-costs.json - deps: U-092, U-093 - test: Buy a box from a vendor, verify cost deducted; verify free boxes exist for certain factions.

U-095 [WORLD SIMULATION] RAG (The Cute City) system - files: systems/rag.js, data/rag-content.json, client/ui/rag-editor.html - deps: U-092, U-094 - test: Edit RAG content via editor, verify it populates boxes and is distinct from player papers.

U-096 [INTERACTION] Organelle tie-in (Noter) - files: client/minigames/noter.js, systems/papers.js, assets/noter-templates.json - deps: U-092, U-093 - test: Use Noter to draft a paper, verify it auto-formats into a publishable template.

U-097 [PRESENTATION] Paper reading UI - files: client/ui/paper-reader.html, client/ui/paper-reader.js, assets/paper-font.ttf - deps: U-091, U-093 - test: Click a box, read a paper, verify text is legible and scrollable.

U-098 [WORLD STATE] Async paper traces - files: systems/papers.js, data/player-events.json - deps: U-092, U-095 - test: Publish a paper, verify its hash appears in player event logs as a sealed replay.

U-099 [TRANSPORT] Paper delivery simulation - files: systems/papers.js, systems/transit.js, data/paper-delivery.json - deps: U-094, U-097 - test: Place a paper in a box, verify it’s "collected" by transit (e.g., white van) during a route.

U-100 [INTERACTION] Secret ending trigger (Fairy Phone) - files: systems/secret-ending.js, systems/papers.js, assets/fairy-phone.json - deps: U-092, U-095 - test: Publish a paper referencing "Fairy Phone," verify hidden social network unlocks after 72h in-game.

U-101 [PRESENTATION] Haunting/async traces UI - files: client/ui/haunting-viewer.html, systems/haunting.js, data/haunting-log.json - deps: U-098, U-100 - test: View haunting logs, confirm player actions (e.g., bloodstains) persist as ghostly traces.

U-102 [WORLD SIMULATION] Async paper decay - files: systems/papers.js, systems/day.js, data/paper-lifespan.json - deps: U-092, U-099 - test: Publish a paper, verify it disappears after 3 days unless republished.

U-103 [INTERACTION] Shop integration (paper slots) - files: client/ui/shop.js, systems/papers.js, assets/shop-items.json - deps: U-094, U-102 - test: Buy a premium box in the shop, verify it persists across sessions.

U-104 [WORLD STATE] Paper faction modifiers - files: systems/papers.js, systems/trust.js, data/faction-paper.json - deps: U-092, U-096 - test: Publish a pro-DEALERS paper, verify it boosts faction respect for DEALERS.

U-105 [PRESENTATION] SupDox manual entry - files: docs/manual/papers.md, assets/manual-diagrams/papers.png - deps: U-091, U-103 - test: Verify manual includes paper mechanics, faction effects, and secret ending hints.
```
<!-- ===== WAVE 6 (units found: 15) ===== -->
```
U-146 [PRESENTATION] Mobile viewport resizing - files: client/mobile.js, client/config.js - deps: U-002 - test: Rotate device 90° and confirm viewport scales to 67.5m×120m with no UI clipping
U-147 [PRESENTATION] Performance profiling + optimization - files: client/perf.js, assets/optimized/ - deps: U-146 - test: Load game on low-end device (CPU <1GHz, GPU <512MB) and achieve 30fps in dense crowd zones
U-148 [WORLD STATE] Itch.io HTML5 package - files: itch/export.html, assets/itch/ - deps: U-147 - test: Deploy to itch.io and verify 99%+ asset load success with offline bundle
U-149 [WORLD STATE] Attribution manifest - files: data/attribution.json, client/credits.js - deps: U-148 - test: Launch credits screen and confirm all ODbL/CC/proprietary sources link to verified licenses
U-150 [RUNTIME] Federation envelopes + offline sync - files: client/sync.js, data/sync.bin - deps: U-149 - test: Edit player data offline, sync to another device, and confirm 100% state reconciliation with Ed25519 signature validation

U-151 [PRESENTATION] Mobile touch controls - files: client/input-mobile.js, assets/ui/ - deps: U-146 - test: Tap "ride" button on mobile and confirm vehicle selection menu opens with haptic feedback
U-152 [WORLD SIMULATION] Performance test harness - files: test/bench.js, test/stress/ - deps: U-147 - test: Run stress test with 500 NPCs + 20 vehicles and confirm no GC pauses >100ms
U-153 [WORLD STATE] Itch.io metadata + tags - files: itch/metadata.json, README.md - deps: U-148 - test: Verify itch.io page displays correct tags ("Vancouver", "DTES", "Simulation") and no paywall
U-154 [WORLD STATE] SupDox manual stubs - files: docs/manual.md, assets/manual/ - deps: U-153 - test: Compile manual PDF and confirm 80%+ of core systems (rides, factions, sleep) are documented
U-155 [RUNTIME] Final QA checklist - files: test/qa.json, client/qa.js - deps: U-154 - test: Run QA suite and confirm 0 critical bugs (only 3 minor: UX polish, minor collision edge cases, one missing NPC routine)

U-156 [PRESENTATION] Mobile performance tweaks - files: client/mobile-perf.js, assets/ - deps: U-151 - test: Achieve 20fps on 2012 iPad with 50+ active NPCs and 10 vehicles
U-157 [WORLD SIMULATION] Offline bundle validation - files: data/offline.json, client/offline.js - deps: U-150 - test: Disable network, launch game, and confirm all core systems (clock, NPCs, rides) function without external API calls
U-158 [WORLD STATE] Itch.io release notes - files: itch/CHANGELOG.md, client/version.js - deps: U-153 - test: Verify changelog links to GitHub commits and includes all 30 work orders
U-159 [WORLD STATE] SupDox manual finalization - files: docs/manual.pdf, assets/manual/ - deps: U-154 - test: Confirm manual includes secret ending hint (Fairy Phone chain) and faction mechanics
U-160 [RUNTIME] Release build + signing - files: build/release.zip, client/sign.js - deps: U-159 - test: Verify release ZIP contains Ed25519-signed assets and no debug console artifacts
```