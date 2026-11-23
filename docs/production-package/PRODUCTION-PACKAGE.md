# SKIDZ ON THE BLOCK — PRODUCTION PACKAGE (verified assembly)

150 production units: 30 work orders x 5 deliverables.
Owner-assembled 2026-11-23 from per-work-order generation
(waves 1,2,3,5,6 regenerated per WO after the first-pass chunks
came back uneven; wave 4 kept from the first pass). Verified
mechanically at assembly: U-001..U-150 each exactly once, 5 per
work order, system tags normalized. Content = model proposals
grounded on DIGEST.md + the real repo layout; ground truth is
DIGEST.md, spec is docs/DESIGN-SPEC-2026-11-22.md, press/engine
doctrine is RFC-001 + RFC-002. The factory works units in
dependency order; FACTORY-QUEUE.md is the live queue.

## Wave 1 — Playable real map

### WO-01 — World data pipeline

U-001 [GEOGRAPHY] World data pipeline + chunking - files: `client/js/dtes-geometry.js`, `data/world.json`, `data/collision.bin`, `tools/compile_world.py` - deps: none - test: *"Load `dtes-geometry.js` and verify `getChunkAt(x,y)` returns a valid 128x128px chunk with collision data for (1000,500) (Main St & Hastings intersection) via `console.log(chunk.collision[0][0])` (should show `0x00` for walkable, `0xFF` for solid)."*

U-002 [WORLD SIMULATION] Spatial chunk manager + lazy loading - files: `client/js/dtes-geometry.js`, `client/js/map.js` - deps: U-001 - test: *"Navigate viewport to (1500,300) (Native Block) and confirm no blackouts/artifacts; `map.update()` triggers chunk loading only for visible tiles (check `dtes-geometry.chunksLoaded` counter)."*

U-003 [PRESENTATION] Canvas chunk rendering system - files: `client/js/map.js`, `client/js/assets.js` - deps: U-001, U-002 - test: *"Render a 3x3 chunk grid (128px tiles) centered at (1200,400) (Carnegie SW corner) and verify buildings/alleys align with `world.json` geometry (compare against `data/world.json` bounding boxes)."*

U-004 [WORLD STATE] Collision grid validation - files: `client/js/dtes-geometry.js`, `data/collision.bin` - deps: U-001 - test: *"Walk from (1100,450) to (1150,450) (across Main St) and confirm collision prevents movement unless on alley (check `player.position` updates via `console.log`)."*

U-005 [RUNTIME] Chunk persistence + offline sync - files: `client/js/dtes-geometry.js`, `sw.js`, `data/` - deps: U-001 - test: *"Offline: Load game, navigate to (1300,350) (Hastings Main alley), save/close/reopen; verify chunk data persists in `IndexedDB` (check `sw.js` cache updates) and re-renders correctly."

### WO-02 — World rendering

U-006 [PRESENTATION] Rendering pipeline for 8px/m world - files: client/js/map.js, client/js/assets.js, client/js/ui.js, client/data/world.json, client/data/collision.bin - deps: U-001 - test: Load map at 960x540 viewport, verify 120m×67.5m chunk renders with collision grid (buildings solid, alleys walkable) and OSM attribution overlay.

U-007 [PRESENTATION] Spatial chunking system - files: client/js/map.js, client/js/dtes-geometry.js, client/data/world.json - deps: U-001, U-006 - test: Pan viewport to Main & Hastings corner (6 zones), confirm chunk boundaries load dynamically without full-map reload; verify collision.bin grid aligns with 1m precision.

U-008 [PRESENTATION] Camera controls with viewport constraints - files: client/js/map.js, client/js/input.js, client/js/ui.js - deps: U-006, U-007 - test: Drag-scroll to navigate 21,537×7,563px map, verify zoom (8px/m) and snapping to grid intersections; test edge-case chunk transitions.

U-009 [PRESENTATION] POI/landmark rendering - files: client/js/map.js, client/data/dtes-pois.json, client/data/dtes-landmarks.json, client/js/assets.js - deps: U-006, U-008 - test: Identify 1,489 POIs (e.g., Funky Winker Beans, Carnegie CC) and 4,647 registered surfaces; verify icons render at correct 8px/m scale with collision overlap checks.

U-010 [PRESENTATION] Weather/ambient overlay - files: client/js/map.js, client/js/assets.js, client/data/world.json - deps: U-006, U-009 - test: Load offline weather fallback, confirm ambient lighting (day/night) and static weather effects (e.g., rain blur) render without breaking collision or POI visibility.

### WO-03 — Player + collision

U-011 [GEOGRAPHY] Movement and Collision System - files: client/js/map.js, client/js/player.js, data/collision.bin - deps: U-001, U-002, U-004 - test: Player moves from Main & Hastings to Pender & Hastings without clipping through buildings or alleys

U-012 [WORLD SIMULATION] Real-time Clock Integration - files: client/js/main.js, systems/day.js - deps: U-004 - test: Game time matches Vancouver time when system clock changes

U-013 [GEOGRAPHY] Spatial Chunking Implementation - files: client/js/map.js, client/index.html - deps: U-001, U-002 - test: Viewport pans smoothly between chunks without loading artifacts

U-014 [WORLD STATE] Persistent Player Position - files: client/js/player.js, client/sw.js - deps: U-005 - test: Player respawns at last known position after page refresh

U-015 [GEOGRAPHY] Collision Response Physics - files: client/js/player.js, data/collision.bin - deps: U-011 - test: Player stops at building boundaries and walks through alleys normally

### WO-04 — Clock + weather

U-016 [WORLD STATE] Persistent Clock - files: systems/day.js client/js/main.js client/js/config.js - deps: none - test: Verify system clock syncs to Vancouver time on load and never compresses day cycle during gameplay

U-017 [WORLD STATE] Live Weather Integration - files: systems/day.js client/js/config.js - deps: U-016 - test: Confirm Open-Meteo API fetches current Vancouver weather and falls back to cached data when offline

U-018 [WORLD STATE] Weather Data Cache - files: client/sw.js client/js/config.js - deps: U-017 - test: Validate weather cache persists across sessions and serves stale data during network outages

U-019 [WORLD STATE] Time-Weather Synchronization - files: systems/day.js client/js/main.js - deps: U-016, U-017 - test: Ensure weather updates align with real Vancouver time progression and display correctly in UI

U-020 [WORLD STATE] Offline Weather Fallback - files: client/sw.js systems/day.js - deps: U-018, U-019 - test: Simulate network failure and verify last-known weather persists without polling

### WO-05 — Event bus + saves

U-021 [WORLD STATE] Event Bus Core - files: client/js/main.js client/js/config.js - deps: none - test: Verify all game events (movement, collision, time tick) emit through centralized bus with subscriber registration

U-022 [WORLD STATE] Save Contract Schema - files: client/js/player.js client/js/config.js - deps: U-021 - test: Confirm player state (position, inventory, status) serializes to Ed25519-signable JSON with offline persistence

U-023 [WORLD STATE] Persistent Clock Integration - files: client/js/main.js client/js/config.js systems/day.js - deps: U-021 - test: Validate real Vancouver time advances continuously across sessions without compression

U-024 [WORLD STATE] Weather Cache Layer - files: client/js/config.js systems/day.js - deps: U-021 - test: Ensure Open-Meteo data caches locally and serves fallback weather when offline

U-025 [WORLD STATE] Offline Fallback Chain - files: client/sw.js client/js/config.js - deps: U-021 U-022 U-023 U-024 - test: Simulate complete network loss and verify game continues with cached world state and local saves

## Wave 2 — The corner

### WO-06 — Corner zones

U-026 [GEOGRAPHY] Corner Zones Runtime - files: client/js/v1-native-block.js, client/js/v1-corners.js, client/data/corners.json - deps: none - test: Load game at Main & Hastings, verify zone boundaries render correctly with distinct visual styles for merch blanket, Native Block, and bench areas

U-027 [WORLD STATE] Zone Status Tracking - files: client/js/v1-corners.js, client/js/main.js - deps: U-026 - test: Enter each corner zone and verify status indicators update in UI showing current faction presence levels

U-028 [POPULATION] Zone-Specific NPC Spawning - files: client/js/npc.js, client/js/v1-native-block.js - deps: U-026 - test: Spawn NPCs in each zone and verify appropriate character types appear (vendors in merch, outreach workers in Native Block, dealers on benches)

U-029 [ECONOMY] Zone-Based Merch Logic - files: client/js/v1-merch.js, client/js/v1-corners.js - deps: U-027 - test: Attempt transactions in each zone and verify merch rules apply differently based on zone status and faction control

U-030 [INTERACTION] Zone Transition Events - files: client/js/input.js, client/js/v1-corners.js - deps: U-026, U-027 - test: Walk across zone boundaries and verify transition triggers fire correctly with appropriate audio/visual feedback

### WO-07 — NPCs + routines

U-031 [POPULATION] NPC identities + core routines - files: `client/js/npc.js`, `data/native-block.json`, `data/merch-block.json` - deps: WO-01, WO-06 - test: *Spawn a dealer NPC at 12:00 AM on Hastings Main and verify they rotate between "selling" (merch-block.json) and "loitering" (native-block.json) every 30 minutes, with unique dialogue tags tied to their `id` and `role` (e.g., `id: "dusty_2023"`, `role: "dealer"`, `dialogue: "native-block.json#dusty"`).

U-032 [POPULATION] SRO rotating casts + routines - files: `client/js/npc.js`, `data/sros.json`, `client/js/v1-sros.js` - deps: WO-01, WO-15 - test: *Enter the Metropole SRO at 3:00 AM and confirm 3 unique NPCs (e.g., `id: "marlene_1987"`, `role: "outreach"`, `routine: "night-shift"` + `id: "big_john_2005"`, `role: "security"`, `routine: "patrol"`) appear with distinct schedules (e.g., Marlene sleeps 10:00–6:00 AM, Big John patrols alleys 1:00–5:00 AM).

U-033 [POPULATION] Uni kids + bar crowds - files: `client/js/npc.js`, `data/dialogue-street.json`, `client/js/v1-entities.js` - deps: WO-06, WO-09 - test: *At 11:00 PM on a Friday, spawn a bar (e.g., Lamplighter) and verify 2 "uni-kid" NPCs (`role: "student"`, `routine: "bar-hop"`) with overlapping dialogue (`dialogue-street.json#uni-group`) and shared movement patterns (lingering near entrances, leaving by 1:00 AM).

U-034 [POPULATION] Vendor routines + merch cycles - files: `client/js/npc.js`, `data/merch-block.json`, `client/js/v1-economy.js` - deps: WO-08, WO-06 - test: *Place a vendor (`id: "tina_2010"`, `role: "vendor"`, `merch: "syringes"`) on Hastings Main at 9:00 AM; confirm they cycle between "selling" (hold item), "restocking" (walk to alley), and "idle" (sit on bench) every 15 minutes, with inventory tracked in `v1-economy.js`.

U-035 [POPULATION] Weather + routine overrides - files: `client/js/npc.js`, `client/js/systems/day.js`, `data/corners.json` - deps: WO-04, WO-07 - test: *Simulate rain at 2:00 PM; verify all outdoor NPCs (`role: "dealer"`, `"vendor"`, `"crowd"`) either seek cover (e.g., move to Carnegie CC) or adjust routines (e.g., dealers "huddle" near benches), with no NPCs appearing in alleys unless `corners.json` allows (e.g., Owl Drugs pharmacy remains open).

### WO-08 — Merch economy

U-036 [ECONOMY] Economy core + merch registry - files: `client/js/v1-economy.js`, `client/js/v1-merch.js`, `data/merch-block.json` - deps: U-036 (WO-08) - test: *"Buy a $5 bag of dope from a vendor on Hastings Main, verify cash balance drops by $5 and inventory gains 1x ‘Green Label’ (hash-sealed in `v1-economy.js`); resell for $7 to a dealer, confirm profit = $2 + 10% street tax (stored in `merch-block.json` zone tax rates)."*

U-037 [ECONOMY] Vendor AI + routines - files: `client/js/npc.js`, `client/js/v1-merch.js` - deps: U-036, U-037 (WO-07) - test: *"Wait 30 in-game minutes at a corner bench; a vendor spawns with 30% ‘hungry’ (visible as blinking stomach icon), then respawns with 80% ‘supplied’ after a SkyTrain arrival (GTFS-RT trigger). Verify their `merch-block.json` slot fills with 5x ‘Black Market’ (fixed price: $12) and 3x ‘Snacks’ ($3)."*

U-038 [ECONOMY] Merch blanket zones + dynamic pricing - files: `client/js/v1-merch.js`, `data/corners.json` - deps: U-036, U-038 (WO-06) - test: *"Stand on the south Hastings Main alley; prices for ‘Black Market’ drop to $9 (50% discount) due to zone `corners.json` ‘merch_blanket’ flag. Move to Pender Street east side: prices reset to $12. Verify dealer NPCs adjust their `ask_price` dynamically via `v1-merch.js` zone checks."*

U-039 [ECONOMY] Street tax + confiscation logic - files: `client/js/v1-economy.js`, `client/js/systems/trust.js` - deps: U-036, U-039 (WO-12) - test: *"Sell $20 worth of merch to a dealer; City white trucks appear after 10 minutes (triggered by `trust.js` ‘tax_owed’ > $15). Verify 20% ($4) is confiscated, remaining $16 goes to dealer (not player), and a ‘tax notice’ appears in the `v1-economy.js` ledger (viewable via `:e` command)."*

U-040 [ECONOMY] Locker system + permadeath cash loss - files: `client/js/player.js`, `client/js/v1-economy.js` - deps: U-036, U-039 (WO-17) - test: *"Log off after carrying $50 in cash; return to find 70% ($35) lost (randomized via `player.js` `sleepAndDug()`). Verify locker (if unlocked) contains only 30% ($15) as ‘safe cash’ (stored in `player.js` `locker` object), and bloodstains (if applicable) log the event in `v1-economy.js` `transactions` array (hash-sealed)."*

### WO-09 — Dialogue + writing

U-041 [INTERACTION] Dialogue Event Bus - files: client/js/systems/dialogue.js, client/js/main.js - deps: none - test: Player approaches NPC on Hastings sidewalk, press E to trigger "Hey, you need a fix?" dialogue tree with 3 response options

U-042 [INTERACTION] Street Writing Style Engine - files: client/js/systems/dialogue.js, client/data/dialogue-street.json - deps: U-041 - test: All NPC dialogue uses Vancouver DTES vernacular with T0-T4 status-appropriate language patterns

U-043 [WORLD STATE] Faction Reputation Dialogue Tags - files: client/js/systems/dialogue.js, client/js/v1-entities.js - deps: U-041 - test: Dealer NPC references player's DEALER faction standing with "Boss says you been solid lately" vs "Watch yourself, rookie"

U-044 [GEOGRAPHY] Zone-Based Dialogue Context - files: client/js/systems/dialogue.js, client/data/corners.json - deps: U-041 - test: Same NPC says different lines in Native Block vs Merch Blanket based on zone-specific dialogue contexts

U-045 [PRESENTATION] Dialogue UI with Offline Fallback - files: client/js/ui.js, client/js/input.js, client/data/dialogue-street.json - deps: U-041 - test: Dialogue box renders with spray-paint aesthetic, persists through offline mode, shows attribution for OSM-derived street names

### WO-10 — Rides

U-046 [TRANSPORT] Rides roster core definitions - files: client/js/v1-rides.js client/js/player.js - deps: none - test: Player can instantiate wheelchair and BMX from rides roster with correct speed/acceleration stats

U-047 [TRANSPORT] Ride physics and input handling - files: client/js/input.js client/js/v1-rides.js - deps: U-046 - test: Player moves wheelchair at 0.5 m/s and BMX at 12 m/s with proper acceleration curves

U-048 [TRANSPORT] Transit integration (bus/SkyTrain) - files: client/js/v1-transit.js systems/day.js - deps: U-046 - test: Player boards bus at Hastings stop and travels to Main Street station following GTFS schedule

U-049 [TRANSPORT] Service vehicle behaviors - files: client/js/v1-fleet.js client/js/v1-rides.js - deps: U-046 - test: Yellow cab navigates Main Street with distinct turning radius vs Cybertruck

U-050 [TRANSPORT] Weather-affected ride dynamics - files: client/js/v1-rides.js systems/day.js - deps: U-047 - test: Player's e-bike speed reduced 30% during rain simulation with proper traction physics

## Wave 3 — Street life

### WO-11 — Traffic

U-051 [TRANSPORT] Traffic Fleet Behavior System - files: client/js/v1-entities.js client/js/map.js systems/day.js - deps: none - test: Spawn 10 distinct vehicle types at random road intersections, verify each follows correct path logic (cabs circle blocks, trucks follow delivery routes, pedestrians weave through alleys)

U-052 [TRANSPORT] Rush Hour Traffic Density Controller - files: client/js/v1-entities.js systems/day.js - deps: U-051 - test: Simulate 8am weekday, verify 3x normal vehicle spawn rate on arterial roads with appropriate congestion delays

U-053 [TRANSPORT] Weather Impact on Vehicle Movement - files: client/js/v1-entities.js systems/day.js - deps: U-051 - test: Apply rain condition, verify all vehicles reduce speed by 25% and emergency vehicles gain priority lane access

U-054 [TRANSPORT] Service Vehicle Dispatch System - files: client/js/v1-entities.js systems/day.js - deps: U-051 - test: Trigger overdose event, verify ambulance spawns within 30s and reaches location via shortest legal route

U-055 [TRANSPORT] Vehicle Fleet Visual Distinction Renderer - files: client/js/map.js client/js/assets.js - deps: U-051 - test: Spawn each vehicle type in viewport, verify correct color scheme and sprite variant displays (yellow cabs vs black cabs vs white vans)

### WO-12 — Service vehicles

U-056 [WORLD SIMULATION] Service Vehicle Dispatcher - files: client/js/v1-entities.js client/js/main.js systems/day.js - deps: none - test: Dispatch cop pig unit to chase fleeing scooter rider at Main & Hastings, verify patrol path follows real street geometry

U-057 [WORLD SIMULATION] Ambulance OD Response System - files: client/js/v1-entities.js systems/economy.js data/world.json - deps: none - test: Spawn OD victim on Hastings sidewalk, ambulance routes to location and stops for interaction

U-058 [WORLD SIMULATION] Fire Truck Return-to-Base Logic - files: client/js/v1-entities.js systems/day.js - deps: none - test: Trigger fire incident, watch truck respond then automatically return to Carnegie CC station after 30 seconds

U-059 [WORLD SIMULATION] City Enforcement Vehicle - files: client/js/v1-entities.js systems/economy.js - deps: none - test: White city truck patrols merch block, confiscates unauthorized spray paint from unregistered surfaces

U-060 [WORLD SIMULATION] Service Vehicle Behavior Framework - files: client/js/v1-entities.js client/js/config.js - deps: none - test: All service vehicles exhibit distinct visual identities and route patterns matching real Vancouver fleet behaviors

### WO-13 — Transit

U-061 [TRANSPORT] GTFS Static Loader - files: client/js/main.js client/js/config.js data/world.json - deps: none - test: Load TransLink GTFS static and display SkyTrain stations on map at correct geographic positions

U-062 [TRANSPORT] GTFS-RT Live Feed Repeater Client - files: client/js/main.js client/js/systems/day.js data/world.json - deps: U-061 - test: Receive and display real-time bus positions from TransLink GTFS-RT endpoint with vehicle IDs matching schedule

U-063 [TRANSPORT] Transit Vehicle Spawning System - files: client/js/v1.js client/js/player.js data/corners.json - deps: U-061 U-062 - test: Spawn buses at correct depot locations and SkyTrain trains at stations with scheduled arrival times

U-064 [TRANSPORT] Transit Route Pathfinding & Scheduling - files: client/js/map.js client/js/systems/day.js data/world.json - deps: U-061 - test: Calculate optimal routes between stops using real GTFS shape data and display route lines matching OSM road geometry

U-065 [TRANSPORT] Transit Fare Integration & Player Boarding - files: client/js/player.js client/js/input.js client/js/ui.js - deps: U-063 - test: Player pays exact fare to board bus/SkyTrain and vehicle displays correct destination signage from GTFS route data

### WO-14 — Spray

U-066 [INTERACTION] Spray Surface Registry - files: client/js/v1-spray.js client/js/v1-data-registry.js - deps: none - test: Click spray can on registered surf-b123, verify stroke data written to localStorage with hash seal

U-067 [WORLD STATE] Surface Registration System - files: client/js/v1-data-registry.js data/world.json - deps: U-066 - test: Load world.json, verify 4647 registered surfaces parsed into surf-b/surf-r arrays

U-068 [GEOGRAPHY] Stroke Rendering Pipeline - files: client/js/map.js client/js/v1-spray.js - deps: U-067 - test: Render canvas chunk containing surf-b456, draw 3 strokes, verify pixel-perfect alignment to building footprint

U-069 [WORLD SIMULATION] Spray Persistence Contract - files: client/js/v1-spray.js client/sw.js - deps: U-066 - test: Apply 5 sprays offline, close tab, reopen, verify all strokes persist via service worker cache

U-070 [PRESENTATION] Spray Visual Feedback System - files: client/js/juice.js client/js/v1-spray.js - deps: U-068 - test: Spray on wet pavement during rain, verify dynamic drip animation with particle decay

### WO-15 — SROs + nightlife

U-071 [POPULATION] SRO Interior Generator - files: client/js/v1-sros.js client/dtes-buildings.json client/dtes-pois.json - deps: none - test: Enter any SRO building from verified OSM list (e.g., Metropole) and verify interior layout matches building footprint with walkable rooms and bed locations

U-072 [WORLD SIMULATION] SRO Resident Rotation System - files: client/js/v1-sros.js systems/day.js - deps: U-071 - test: Log in at 8am to a resident's SRO room, log out at 10pm, verify different resident occupies room on next login with updated inventory state

U-073 [ECONOMY] Nightlife Venue Behavior Engine - files: client/js/v1-native-block.js client/dtes-pois.json systems/economy.js - deps: U-071 - test: Visit Funky Winker Beans at 11pm and observe rotating cast of uni students with distinct drink orders and conversation topics

U-074 [INTERACTION] SRO Social Network Mapper - files: client/js/v1-sros.js systems/dialogue.js client/dtes-pois.json - deps: U-072 - test: Talk to three different residents in the same SRO and trigger unique relationship memories that persist across logouts

U-075 [WORLD STATE] SRO Permadeath Integration - files: client/js/v1-sros.js systems/day.js - deps: U-073 - test: Die in SRO room, verify bloodstain hash is recorded, carried cash reduced by 10-90%, and corpse becomes NPC interaction point

## Wave 4 — Game loop

### WO-16 — Day loop

U-076 [WORLD SIMULATION] Status ladder core + XP thresholds - files: client/systems/trust.js, client/config.js - deps: U-036,U-037 - test: Player reaches 1,200 XP, UI shows T2 "Known", DEALERS respect +15, OUTREACH respect -5

U-077 [POPULATION] Faction respect tracks with opposed pairs - files: client/systems/trust.js, client/npc.js - deps: U-076 - test: Player sells to dealer (+10 DEALERS, -10 OUTREACH), then talks to outreach worker (-10 DEALERS, +15 OUTREACH), both reflect immediately

U-078 [ECONOMY] Faction-gated pricing and inventory - files: client/systems/economy.js, client/systems/trust.js - deps: U-077 - test: At T3 with DEALERS +50, "premium" stock appears at 20% discount; at LAW +50, police ignore open carry

U-079 [INTERACTION] NPC reaction modifiers from respect - files: client/npc.js, client/systems/dialogue.js - deps: U-077 - test: SECURITY -30 causes private guards to follow player; OUTREACH +40 unlocks "safe sleep" dialogue option at Carnegie

U-080 [WORLD STATE] Persist ladder + four respects in save - files: client/systems/trust.js, client/player.js - deps: U-076 - test: Save at T1 DEALERS +20, reload → ladder T1, DEALERS +20, other respects unchanged

### WO-17 — Respect/status

U-081 [WORLD STATE] Sleep-in-place logoff with cash loss RNG - files: client/player.js, client/systems/day.js - deps: U-020 - test: Player logs off on Hastings sidewalk with $500 cash, reloads → at same coords, cash $120 (76% loss), locker balance identical

U-082 [WORLD SIMULATION] Death tithe: 50% carried cash + XP penalty - files: client/player.js, client/systems/trust.js - deps: U-081 - test: Player dies with $300 cash at T2, respawns at Carnegie → cash $150, XP reduced to T1 threshold

U-083 [PRESENTATION] Bloodstain render + hash-sealed input replay - files: client/map.js, client/assets.js, client/main.js - deps: U-082 - test: Death at (1200,3400) creates bloodstain; clicking it replays last 30s inputs (movement, attacks) deterministically

U-084 [WORLD STATE] Bloodstain persistence + hash verification - files: client/player.js, client/systems/day.js - deps: U-083 - test: Bloodstain persists across reloads; tampered replay file fails hash check and shows "corrupted memory" notice

U-085 [INTERACTION] Locker immunity + safe-sleep locations - files: client/systems/economy.js, client/npc.js - deps: U-081 - test: Player stores $1000 in locker, sleeps in alley → loses only carried cash; sleeps at Carnegie with OUTREACH +40 → loses 0% cash

### WO-18 — Sleep + dig

U-086 [WORLD SIMULATION] Real-time night curve scheduler - files: client/systems/day.js, client/config.js - deps: U-004 - test: At 21:59 real time, danger level 0; at 22:01, level 1; at 02:00, level 3; at 05:01, level 0

U-087 [POPULATION] Night-only NPC spawns per zone - files: client/npc.js, client/systems/day.js - deps: U-086 - test: At 23:00, "night crew" dealers spawn on Hastings (zone 2); at 03:00, "predator" spawns in alleys (zone 4); none at 14:00

U-088 [PRESENTATION] Dynamic lighting + visibility radius - files: client/map.js, client/assets.js, client/main.js - deps: U-086 - test: At 00:00, player vision radius 40px; streetlights add 20px pools; alley interiors 10px; matches reference screenshot

U-089 [WORLD SIMULATION] Police posture shift: patrol→pack→chase - files: client/systems/stealth.js, client/npc.js - deps: U-086,U-012 - test: Danger level 1: solo patrols; level 2: 2-pig packs; level 3: chase-on-sight with paddy wagon spawn; verified via console log

U-090 [INTERACTION] Safe-zone exceptions (Carnegie, SRO lobbies) - files: client/npc.js, client/systems/day.js - deps: U-087 - test: At danger level 3, player inside Carnegie → no predator spawns, police ignore; step outside → immediate threat

### WO-19 — Locker + death

U-091 [INTERACTION] Spray system: stroke recording on registered surfaces - files: client/minigames.js, client/map.js, client/assets.js - deps: U-014 - test: Player equips spray, draws on surf-b102 → stroke vector saved; reload → tag renders identically at 8px/m

U-092 [INTERACTION] Lockpicking: timing minigame for merch blankets - files: client/minigames.js, client/ui.js - deps: U-008 - test: Player approaches blanket at 03:00, minigame opens → 3 tumblers, 200ms windows; perfect = blanket access; miss = noise + SECURITY -5

U-093 [INTERACTION] Dialogue haggling: respect-modified price negotiation - files: client/minigames.js, client/systems/dialogue.js, client/systems/trust.js - deps: U-077 - test: Buying from dealer at DEALERS +30 → base $50, haggle minigame → $38; at DEALERS -30 → base $50, best $55

U-094 [TRANSPORT] Transit timing: GTFS-RT countdown catch game - files: client/minigames.js, client/systems/transit.js - deps: U-013 - test: Player at Main+Hastings stop, SkyTrain ETA 3min → minigame "tap when doors open" → success = free ride; fail = fare + LAW -2

U-095 [PRESENTATION] Minigame UI framework + mobile touch fallback - files: client/minigames.js, client/ui.js, client/input.js - deps: U-091 - test: All four minigames open/close via 'M' key; touch controls work on 320px width; no canvas resize glitches

### WO-20 — Haunting

U-096 [PRESENTATION] Web Audio context + spatial panner pool - files: client/js/audio.js, client/main.js - deps: U-002 - test: 32 concurrent panners; player at (1000,1000), siren at (1050,1000) → left ear -3dB, right ear +3dB; verified via analyser

U-097 [PRESENTATION] Dynamic music stems: 4 layers × 3 zones × day/night - files: client/js/audio.js, client/systems/day.js - deps: U-096 - test: Day in zone 1 (Hastings): stem A+B; night zone 1: stem B+C+D; crossfade 2s on zone boundary; no clipping

U-098 [POPULATION] VO bark system: 50+ lines per archetype, respect-gated - files: client/js/audio.js, client/npc.js, client/systems/trust.js - deps: U-077 - test: Dealer at DEALERS +40 → "my friend" bark; at -40 → "fuck off" bark; each archetype has 8 variants, no repeat <5s

U-099 [PRESENTATION] Offline asset bundle + lazy decode - files: client/js/audio.js, client/assets.js - deps: U-096 - test: Disconnect network → all SFX/music/VO play; first play decodes <200ms; total bundle <15MB; Service Worker caches on install

U-100 [RUNTIME] Audio settings + master/per-stem volume persist - files: client/js/audio.js, client/ui.js, client/player.js - deps: U-096 - test: Set music 0.3, SFX 0.8, VO 1.0 → save → reload → values restored; mute toggle stops all stems instantly

## Wave 5 — The press

### WO-21 — The press

U-101 [WORLD STATE] papers/boxes system - files: client/js/v1-data-registry.js client/js/v1-merch.js client/data/merch-block.json - deps: none - test: spawn at Main & Hastings, collect paper from box, verify it appears in inventory

U-102 [WORLD STATE] The Cute City RAG publisher - files: client/js/v1-data-registry.js client/data/rag/ - deps: U-101 - test: write article via Noter notebook, publish to box, verify appears in RAG distribution

U-103 [ECONOMY] paper currency and box economy - files: client/js/v1-economy.js client/js/v1-merch.js client/data/merch-block.json - deps: U-101 - test: buy cosmetic from vendor using paper money, transaction completes

U-104 [GEOGRAPHY] newspaper box placement on registered surfaces - files: client/js/v1-data-registry.js client/data/merch-block.json client/dtes-geometry.js - deps: U-101 - test: boxes only appear on surf-b<building> surfaces at verified merch locations

U-105 [WORLD SIMULATION] paper generation and distribution cycle - files: client/js/v1-data-registry.js client/js/v1-merch.js client/data/rag/ - deps: U-102 U-103 - test: simulate 24h cycle, verify new papers spawn and distribute to boxes automatically

### WO-22 — Organelle tie-ins

U-106 [WORLD STATE] Noter Notebook Integration - files: client/js/v1.js client/js/v1-entities.js client/js/v1-data-registry.js systems/dialogue.js - deps: none - test: Player finds Noter NPC near Hastings & Main, initiates dialogue chain, receives digital notebook item that logs discovered POIs and surfaces with persistent hash-sealed entries

U-107 [ECONOMY] VanCan Depot Job System - files: client/js/v1-economy.js client/js/v1-merch.js client/js/v1-spray.js data/merch-block.json - deps: U-106 - test: Player accepts VanCan delivery mission from depot NPC, transports marked box truck to specified Hastings merch location, spray-paints delivery confirmation tag on registered surface for payout

U-108 [GEOGRAPHY] Surface Registration for Organelle Interactions - files: client/js/v1-data-registry.js data/world.json data/corners.json - deps: U-106 U-107 - test: All Noter notebook discoveries and VanCan delivery tags register as valid surf-b/surf-r surfaces with unique identifiers, verifiable in offline bundle collision data

U-109 [WORLD SIMULATION] Persistent Digital Artifact Logging - files: client/js/v1.js client/js/v1-data-registry.js systems/trust.js - deps: U-106 U-107 - test: Player logs out and back in, finds Noter entries and VanCan delivery tags preserved with cryptographic signatures, cash deductions applied correctly from sleep-and-dig mechanics

U-110 [PRESENTATION] In-Game UI Feedback for Organelle Missions - files: client/js/ui.js client/js/v1-entities.js client/style.css - deps: U-106 U-107 - test: Player sees mission notification overlay for VanCan job, receives Noter notebook UI panel with discovered location markers, all visual feedback persists through viewport navigation

### WO-23 — Shop

U-111 [WORLD STATE] shop UI rendering - files: client/js/ui.js client/style.css - deps: none - test: open shop at any corner, cycle through cosmetics with mouse, see price labels update in real-time

U-112 [ECONOMY] locker slot purchase system - files: client/js/systems/economy.js client/js/player.js - deps: U-111 - test: buy 3rd locker slot with earned cash, verify inventory persists after logout/login

U-113 [WORLD STATE] cosmetic item catalog data - files: client/data/merch-block.json client/js/v1-merch.js - deps: none - test: spawn with default outfit, shop shows 12 unique cosmetic items with correct pricing

U-114 [RUNTIME] offline-first shop persistence - files: client/js/config.js client/sw.js - deps: U-112 - test: purchase item offline, reconnect shows transaction completed with Ed25519 signature verification

U-115 [INTERACTION] shop transaction validation - files: client/js/input.js client/js/systems/economy.js - deps: U-113 - test: attempt to buy item with insufficient funds, receive "needs more papers" error message

### WO-24 — Fairy Phone

U-116 [INTERACTION] Fairy Phone Chain Trigger System - files: client/js/v1-secret.js, client/data/dialogue-street.json - deps: none - test: Player finds hidden Fairy Phone prop in NW corner alley, answers 3 chained calls with correct responses to unlock secret ending

U-117 [WORLD STATE] Secret Network Social Graph - files: client/js/v1-secret.js, client/js/systems/trust.js - deps: U-116 - test: Completing Fairy Phone chain reveals hidden connections between 5 NPCs in social overlay

U-118 [PRESENTATION] Fairy Phone UI Component - files: client/js/ui.js, client/style.css - deps: U-117 - test: Secret ending plays animated phone interface with glitch effects and hidden coordinates overlay

U-119 [WORLD SIMULATION] Bloodstain Hash Sealing for Secret Replay - files: client/js/v1-secret.js, client/js/main.js - deps: U-118 - test: Secret ending generates hash-sealed bloodstain log that replays correctly from save file

U-120 [GEOGRAPHY] Hidden Fairy Phone Spawn Zones - files: client/data/corners.json, client/js/v1-data-registry.js - deps: U-119 - test: Only NW corner (26m Owl Drugs) and Native Block bench locations can spawn Fairy Phone props

### WO-25 — Haunting infra

U-121 [WORLD STATE] Haunting Async Trace System - files: client/js/v1-secret.js client/js/main.js systems/day.js - deps: U-004 U-017 U-024 - test: Log out at Fairy Phone marker, log back in 5 mins later, verify ghostly trace appears on map showing previous position

U-122 [WORLD STATE] Persistent Death Tithe Hash Log - files: client/js/v1-secret.js client/js/v1-entities.js - deps: U-017 U-005 - test: Die in overdose, verify bloodstain hash appears in replay log with timestamp and location

U-123 [WORLD STATE] Offline Sync Cache for Ghost Traces - files: client/sw.js client/js/config.js - deps: U-005 U-029 - test: Go offline, perform actions, reconnect, verify traces sync to server with proper attribution

U-124 [WORLD STATE] Secret Ending Trigger Conditions - files: client/js/v1-secret.js client/js/main.js - deps: U-024 U-016 - test: Complete Fairy Phone chain with all 7 hidden contacts, verify secret ending unlocks on next login

U-125 [WORLD STATE] Async Trace Privacy Controls - files: client/js/v1-secret.js client/js/player.js - deps: U-003 U-021 - test: Toggle trace visibility off, verify no ghostly traces appear for other players in same zone

## Wave 6 — Ship

### WO-26 — Mobile/perf

U-126 [WORLD STATE] Persistent Clock & Weather Sync - files: client/js/main.js client/js/config.js systems/day.js - deps: none - test: Verify real Vancouver time displays correctly and Open-Meteo weather updates hourly with offline fallback

U-127 [GEOGRAPHY] Viewport Chunked Rendering - files: client/js/map.js client/js/main.js - deps: U-126 - test: Pan viewport across map boundaries and verify seamless chunk loading without visual artifacts

U-128 [PRESENTATION] Touch Input & Gesture System - files: client/js/input.js client/js/ui.js - deps: U-127 - test: Tap, drag, pinch zoom on mobile device and verify responsive interaction with game objects

U-129 [RUNTIME] Performance Budget & Memory Management - files: client/js/main.js client/js/config.js - deps: U-126 U-127 U-128 - test: Run game on low-end mobile device for 10 minutes and verify stable 30fps with <200MB memory usage

U-130 [WORLD SIMULATION] Service Vehicle Behavior Optimization - files: client/js/v1-entities.js systems/day.js - deps: U-129 - test: Spawn 50+ service vehicles simultaneously and verify no frame drops during chase sequences

### WO-27 — itch package

U-131 [PRESENTATION] itch.io HTML5 package - files: client/index.html, client/style.css, client/sw.js, client/js/v1.js, client/data/rag/, client/data/dialogue-street.json, client/data/merch-block.json, client/data/native-block.json, client/data/sros.json, client/dtes-*.json, data/world.json, data/collision.bin, data/corners.json - deps: WO-01, WO-02, WO-03, WO-04, WO-05, WO-16, WO-17, WO-18, WO-20, WO-21, WO-22, WO-23, WO-24, WO-25, WO-26 - test: Load package via itch.io preview, verify offline-first launch (no network), confirm all signed assets (Ed25519) and ODbL attribution visible in-game.

U-132 [PRESENTATION] ODbL attribution manifest - files: client/data/ODbL-attribution.json, client/js/assets.js - deps: WO-01, WO-27 - test: Run `python tools/validate_attribution.py` on compiled assets, confirm all OSM/ODbL sources listed with correct license links and hash seals.

U-133 [PRESENTATION] offline-first bundle integrity - files: client/sw.js, client/js/v1.js, client/data/*, data/collision.bin - deps: WO-05, WO-29 - test: Disable network, launch game, verify all systems (clock, NPCs, spray, economy) function without external API calls for 24h simulation.

U-134 [PRESENTATION] SupDox manual (PDF) - files: docs/SupDox.pdf, docs/credits.md - deps: WO-28, WO-29 - test: Open PDF, verify all 30 work orders cross-referenced with in-game mechanics, confirm secret ending (Fairy Phone) and bloodstain replay documentation.

U-135 [PRESENTATION] release artifacts - files: client/itch-build.zip, client/itch-build/itch.yml, client/itch-build/manifest.json - deps: WO-26, WO-27, WO-28 - test: Deploy to itch.io via `itch.io deploy --build client/itch-build`, verify package size <50MB, confirm no crypto on storefront (only Ed25519-signed assets in bundle).

### WO-28 — Tests/QA

U-136 [WORLD SIMULATION] Test Harness - files: `client/v1-test.js`, `client/js/main.js`, `data/world.json` - deps: WO-01, WO-05 - test: `v1-test.js` runs 1000 simulation ticks with collision checks, clock drift validation, and offline bundle integrity test (verify `data/` checksums match `sw.js` cached assets).

U-137 [GEOGRAPHY] Chunking Validation - files: `client/js/map.js`, `client/js/dtes-geometry.js`, `data/collision.bin` - deps: WO-01, WO-02 - test: `map.js` loads 3 non-overlapping chunks (e.g., Main→Hastings, Pender→Robson, alleyway) with collision grid verification via `collision.bin` 1m-grid checks.

U-138 [PRESENTATION] Offline Bundle Test - files: `client/index.html`, `client/sw.js`, `data/rag/`, `data/dialogue-street.json` - deps: WO-27, WO-29 - test: `sw.js` caches 90% of `data/` assets (verify via `swPrecache` events) and renders a static corner zone (Native Block) with no network calls.

U-139 [TRANSPORT] Transit GTFS-RT Auth Test - files: `client/js/v1-transit.js`, `client/js/systems/day.js`, `data/gtfs-rt-repeater.json` - deps: WO-13, WO-04 - test: `v1-transit.js` parses 3 live GTFS-RT feeds (SkyTrain + 2 bus routes) with cached fallback, validates timestamps against `systems/day.js` clock, and logs no API polling.

U-140 [WORLD STATE] Permadeath/Bloodstain Replay - files: `client/js/v1-sros.js`, `client/js/player.js`, `data/bloodstains.json` - deps: WO-17, WO-25 - test: `player.js` simulates 5 death events (T0→T4 status drops) and verifies `bloodstains.json` hash-sealed replays match input-log hashes (no external reads during replay).

### WO-29 — Federation

U-141 [WORLD STATE] federation envelope schema - files: client/js/v1-data-registry.js - deps: none - test: load signed world.json envelope and verify Ed25519 signature matches publisher key

U-142 [WORLD STATE] offline sync protocol - files: client/sw.js client/js/v1.js - deps: U-141 - test: simulate network loss during gameplay, modify local state, reconnect and verify sync preserves changes

U-143 [RUNTIME] envelope cache with timeout - files: client/js/config.js client/js/main.js - deps: U-141 - test: trigger external API call with 5s timeout, verify cache serves stale data when timeout expires

U-144 [WORLD STATE] player event federation - files: client/js/player.js client/js/input.js - deps: U-142 - test: perform spray paint action offline, verify event queued and synced on reconnect

U-145 [WORLD STATE] attribution-preserving sync - files: client/js/v1-data-registry.js client/sw.js - deps: U-143 - test: sync collision.bin and verify ODbL attribution remains intact in cached bundle

### WO-30 — Release

U-146 [WORLD SIMULATION] Final QA - files: client/js/main.js client/js/map.js client/js/config.js data/world.json data/collision.bin - deps: WO-01 WO-02 WO-03 WO-04 - test: Load game, pan viewport across all 6 zones, verify buildings render correctly with proper collision boundaries

U-147 [GEOGRAPHY] Chunked Rendering Pipeline - files: client/js/map.js client/js/v1.js data/world.json - deps: WO-01 WO-02 - test: Navigate viewport at 8px/m scale, verify only visible chunks render without memory spikes

U-148 [ECONOMY] Merch Vendor System - files: client/js/v1-economy.js client/js/v1-merch.js client/data/merch-block.json - deps: WO-08 - test: Interact with 3 different merch vendors, purchase items, verify inventory persists after reload

U-149 [POPULATION] NPC Identity & Routine System - files: client/js/npc.js client/js/v1-entities.js client/data/dialogue-street.json - deps: WO-07 - test: Spawn 10 NPCs, verify each has unique name/behavior, follow scheduled routines for 24h real time

U-150 [PRESENTATION] Itch.io HTML5 Package - files: client/index.html client/style.css client/sw.js client/data/rag/ - deps: WO-26 WO-27 - test: Deploy to itch.io, verify offline bundle loads, ODbL attribution displays, Ed25519 signature validates
