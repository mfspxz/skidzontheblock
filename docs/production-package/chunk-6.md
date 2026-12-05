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