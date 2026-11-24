# CONSOLIDATION-60 — SkidZ full regression pass

**Lane:** consolidation regression (read-only verification; nothing fixed,
nothing repaired — reds are reported, not touched), 2026-11-24.
**Scope:** every suite in `tools/` — all `*_test.mjs`, all `*_live_smoke.mjs`,
plus `integration_acceptance.mjs` and `replay_regression.mjs` — run
sequentially with `node`, one process per suite, 600 s per-suite cap
(`replay_regression` re-run at a 2400 s cap after hitting the 600 s cap on
its first attempt; it completed in 1345 s). **155 suites.**
**Result: 144 GREEN / 11 RED.** Verification boundary: **TEST-VERIFIED
in-tree at the commits below; nothing deployed by this lane.** Live still
serves bundle v13; everything the MAX push produced remains in-tree.

## Git state

- HEAD at run start: `8cd1f932fae3eca630254cbf694ba9d5b5cdd009`
- HEAD at receipt time: `3051f93ffb6a50881a3ded1dc63e3b47ded7a0aa`
- Commits since the v13 integration commit (`99127c8`, the second of the
  two integration commits named in receipts/V13-INTEGRATION.md):
  **49 at run start, 55 at receipt time.**
- The tree was LIVE during the pass: sibling lanes committed on top while
  suites ran (RFC-004 045 `2fa6dee`, ART-024 `20a6889`, RFC-004 046
  `3051f93` landed mid-pass). Counts below are as-run, in run order,
  against the tree as it stood when each suite started.
- Working tree: no modified tracked files. Untracked paths only:
  - `tools/playtest/runs/skidz-bundle-v13-2644e596ab25/` — P0/playtest lane (v13 baseline run output)
  - `tools/playtest/runs/skidz-bundle-v13.1-bdc2e00476f9/` — P0/playtest lane (v13.1 candidate run output)
  - `tools/playtest/traffic-probe.mjs` — P0/playtest lane (probe script)
  - `operator-kit/__pycache__/` — owner not identifiable from the path (Python bytecode cache; flagged unknown)

## Headline numbers

- **boot_test: BOOT OK** — "main.js imported, game loop pumped 180 frames
  without throwing" (the Merch data HTTP 404 stderr line is the known
  pre-existing one, also recorded by ART-021).
- **dial_sheet_test: 203/203, 65 registries** — "door has 65 static
  entries + systems — 65 static"; "DIAL SHEET OK: 203/203 checks pass".
- Suites green include every MAX-push surface: park_survey, parks_gap,
  city_records, washrooms (247 checks, 0 failures), waterline_correction,
  shore, aggro_fallback, census determinism (wave4_census_determinism),
  wave3/wave4 cast, rfc004_art021, rfc004_art022, wo34_art.

## The 11 reds, verbatim

### 1. bundle_test — exit 1, 61/63 checks
```
FAIL  bundle corners.json carries the full zone record (6 set pieces + 74 derived + 184 open streets, each with its reason) — 6 set + 73 derived + 184 open
FAIL  bundle corners runtime loads the derived layer (74 zones: 20 bar, 17 retail, 15 anchored, 9 bench, 8 service, 5 doorway) — derived=73, all=79
BUNDLE FAILED: 61/63 checks pass
```
The suite still expects 74 derived zones; the tree carries 73 — the
derived-zone merge the V13 integration receipt documents (dialogue_test
was restated 74 → 73 there; this expectation was not).

### 2. credits_test — exit 1, 91 checks, FAILURES, then crash
```
FAIL: every organelle hash on the wall verifies against the manifest
FAIL: sleep: wall hash == the file on disk
FAIL: jobs: wall hash == latest manifest hash for client/js/jobs.js
FAIL: jobs: wall hash == the file on disk
```
then the process died at the start-screen surface:
```
file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:124
        root.classList.add('art-missing');
                       ^
TypeError: Cannot read properties of undefined (reading 'add')
    at file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:124:24
```
(The wall-hash FAILs mean the credits wall's recorded hashes for
sleep.js/jobs.js no longer match the manifest/disk — the files moved
after the wall was written. Reported, not adjudicated.)

### 3–7. The start-screen dismiss crash — one defect, five suites
`integration_acceptance` (exit 1, 175 s), `integration_closure_test`
(exit 1, 82 s), `respawn_body_test` (exit 1, 64 s), `secret_loop_test`
(exit 1, 51 s), `unwired_world_loop_test` (exit 1, 16 s) all die at the
identical site after their earlier checks pass (integration_closure
passes 16/16 of its printed checks first; integration_acceptance's
sub-suites (a)–(e) and F-probe (f1) all PASS first):
```
file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:108
      root.setAttribute('aria-hidden', 'true');
           ^
TypeError: root.setAttribute is not a function
    at onDismiss (file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:108:12)
    at Object.dismiss (file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:74:22)
    at Object.dismissKey (file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:78:43)
    at onKey (file:///home/hatch/workspace/skidzontheblock/client/js/start-screen.js:112:38)
```
This is the start-screen surface already flagged as the P0 lane's
surface (with the credits_test :124 crash). One shared cause, five
suite deaths — the headless harness's dismiss path hands onDismiss a
root with no setAttribute.

### 8. last_remainders_test — exit 1, 39 checks, 4 failures
```
FAIL a real bus hit, landed by the loop’s own step, kills — and the stain carries it — no bus-kill stain across attempts
FAIL the stain’s cause is ‘bus’ — named by the hit event, not inferred — cause=undefined
FAIL the death screen speaks the bus epitaph for that stain (ui.deathCauseLine) — The block took you. It does not say why.
FAIL a car kill through the damage door still reads ‘traffic’ — cause=undefined
```
The bus/car death-cause chain into stain.js does not land: no bus-kill
stain is dealt, and the damage-door car kill carries cause=undefined.
(The refill queue's `crabs` death-cause wiring into stain.js
DEATH_CAUSES is gated on the P0 fix; this red is that surface.)

### 9. replay_regression — exit 1, 1345 s (after a 600 s timeout on attempt 1)
Its own summary line:
```
REPLAY REGRESSION DONE: 24/26 scenario checks, 112/120 suites (6642/6654 checks), FAILURES PRESENT
```
Verbatim FAIL lines:
```
FAIL: manifest guard: manifest == the tools/ test set (146 suites on disk) — UNLISTED: aggro_fallback_test.mjs, bathhouse_test.mjs, charactergen_test.mjs, city_records_test.mjs, dial_test.mjs, furniture_test.mjs, gender_test.mjs, helijet_test.mjs, lonsdale_test.mjs, manuals_wavec_test.mjs, park_survey_test.mjs, parks_gap_test.mjs, pigs_test.mjs, rfc004_art021_test.mjs, rfc004_art022_test.mjs, rfc004_art023_test.mjs, rfc004_art024_test.mjs, sewers_test.mjs, shore_test.mjs, spritegen_test.mjs, teamjerks_test.mjs, trainyards_test.mjs, washrooms_test.mjs, waterfront_test.mjs, waterline_correction_test.mjs, wave4_census_determinism_test.mjs
FAIL  bundle corners.json carries the full zone record (6 set pieces + 74 derived + 184 open streets, each with its reason) — 6 set + 73 derived + 184 open
FAIL  bundle corners runtime loads the derived layer (74 zones: 20 bar, 17 retail, 15 anchored, 9 bench, 8 service, 5 doorway) — derived=73, all=79
FAIL: every organelle hash on the wall verifies against the manifest
FAIL: sleep: wall hash == the file on disk
FAIL: jobs: wall hash == latest manifest hash for client/js/jobs.js
FAIL: jobs: wall hash == the file on disk
FAIL rider ends at stop B, a different stop than the origin
FAIL a real bus hit, landed by the loop’s own step, kills — and the stain carries it — no bus-kill stain across attempts
FAIL the stain’s cause is ‘bus’ — named by the hit event, not inferred — cause=undefined
FAIL the death screen speaks the bus epitaph for that stain (ui.deathCauseLine) — The block took you. It does not say why.
FAIL a car kill through the damage door still reads ‘traffic’ — cause=undefined
FAIL: suite manifest: 112/120 suites green
```
Its internal suite table also marks red: bundle_test 61/63,
credits_test 0/4, integration_closure_test 16/16 (crash after checks),
respawn_body_test 0/1, secret_loop_test 1/1, unwired_world_loop_test
7/7, last_remainders_test 35/39 — the same defects as above — plus
**transit_live_test FAIL 27/28 inside replay_regression, while the
direct run of transit_live_test in this same pass was GREEN (exit 0)**.
The "rider ends at stop B" line is that suite's failing check; it is
live-data/timing dependent and the two runs disagree. The manifest
guard failure is replay_regression's own manifest being 26 suites
stale against the current tools/ tree.

### 10. wo104_wo105_live_smoke — exit 1 (live backend smoke)
```
FAIL: A leaves a note live (Beware digger at-night)
FAIL: A collects the trickle: exactly +1 rep proposed
FAIL: A's governor syncs the grant live
```
then:
```
file:///home/hatch/workspace/skidzontheblock/tools/wo104_wo105_live_smoke.mjs:69
ok(totals.body.totals.rep === 1 && totals.body.noteCount === 2,
                      ^
TypeError: Cannot read properties of undefined (reading 'rep')
```
Health, registration, cross-world note READ, rating, and grant mint all
passed; the note WRITE, the rep trickle, and the governor sync failed
against the live backend. Live-state result, recorded as observed.

### 11. wo107_cognition_test — exit 1, 23 checks, 1 failure
```
FAIL: the world does not stall: 60 degraded serves in 5907ms (frame budget)
```
A wall-clock budget check, run while this pass was executing suites
sequentially on a shared box with sibling lanes active. Reported
verbatim; load-dependence is plausible and NOT adjudicated here.

## Full per-suite table

Exit = process exit code; s = wall seconds; Checks = the suite's own
summary line where it prints one, else counted PASS/FAIL output lines.

| Suite | Exit | s | Checks | Verdict |
|---|---|---|---|---|
| aggro_fallback_test | 0 | 12 | aggro_fallback_test: 12 checks, 0 failures | GREEN |
| appearance_test | 0 | 4 | APPEARANCE TEST DONE: 30 checks, 0 failures | GREEN |
| bar_crowds_test | 0 | 2 | BAR CROWDS OK: 55 checks, 0 failures | GREEN |
| bathhouse_test | 0 | 29 | BATHHOUSE: 59 checks, 0 failures | GREEN |
| blanket_pricing_test | 0 | 14 | BLANKET PRICING OK: 37 checks, 0 failures | GREEN |
| books_test | 0 | 4 | BOOKS TEST DONE: 16 checks, ALL PASS | GREEN |
| boot_test | 0 | 20 | BOOT OK: main.js imported, game loop pumped 180 frames without throwing | GREEN |
| buff_test | 0 | 84 | 35 checks, ALL PASS | GREEN |
| bundle_test | 1 | 50 | BUNDLE FAILED: 61/63 checks pass | **RED** |
| bus_test | 0 | 1 | BUS OK: 40 checks, ALL PASS | GREEN |
| charactergen_test | 0 | 18 | 14 PASS-lines, 0 FAIL-lines | GREEN |
| city_records_test | 0 | 3 | city_records_test: 23 checks, ALL PASS | GREEN |
| clock_continuity_test | 0 | 10 | CLOCK CONTINUITY OK: 18 checks, ALL PASS | GREEN |
| corners_test | 0 | 4 | corners_test: 45 checks, ALL PASS | GREEN |
| credits_test | 1 | 32 | credits_test: 91 checks, FAILURES | **RED** |
| dawn_live_test | 0 | 14 | DAWN LIVE TEST DONE: 44 checks, ALL PASS | GREEN |
| dawn_test | 0 | 2 | DAWN TEST DONE: 15 checks, ALL PASS | GREEN |
| day_cycle_test | 0 | 16 | 17 PASS-lines, 0 FAIL-lines | GREEN |
| dealing_crime_test | 0 | 25 | dealing_crime_test: 31/31 checks passed | GREEN |
| dealing_supply_test | 0 | 38 | dealing_supply_test: 54/54 checks passed | GREEN |
| dealing_test | 0 | 22 | dealing_test: 55/55 checks passed | GREEN |
| death_causes_test | 0 | 39 | 21 PASS-lines, 0 FAIL-lines | GREEN |
| density_test | 0 | 6 | density_test: 18 checks, 0 failures | GREEN |
| depot_live_test | 0 | 15 | DEPOT LIVE TEST DONE: 56 checks, ALL PASS | GREEN |
| depot_swap_test | 0 | 7 | DEPOT SWAP TEST DONE: 36 checks, ALL PASS | GREEN |
| depot_test | 0 | 4 | DEPOT TEST DONE: 33 checks, ALL PASS | GREEN |
| dial_sheet_test | 0 | 23 | DIAL SHEET OK: 203/203 checks pass | GREEN |
| dial_test | 0 | 2 | DIAL: 50 checks, 0 failures | GREEN |
| dialogue_box_loop_test | 0 | 45 | dialogue_box_loop_test: 24 checks, ALL PASS | GREEN |
| dialogue_loop_test | 0 | 19 | dialogue_loop_test: 25 checks, ALL PASS | GREEN |
| dialogue_test | 0 | 6 | dialogue_test: 76 checks, ALL PASS | GREEN |
| dialogue_ui_test | 0 | 13 | DIALOGUE UI TEST DONE: 39 checks, 0 failures | GREEN |
| divergence_test | 0 | 11 | DIVERGENCE DONE: 35 checks | GREEN |
| economy_core_test | 0 | 17 | ECONOMY CORE OK: 71 checks, 0 failures | GREEN |
| entities_update_test | 0 | 67 | ENTITIES-UPDATE ACCEPTANCE: 12/12 pass, 0 expected-red (shipped wiring), 0 unexpected failures | GREEN |
| food_effects_test | 0 | 46 | 30 PASS-lines, 0 FAIL-lines | GREEN |
| full_life_live_test | 0 | 19 | FULL LIFE LIVE TEST DONE: 119 checks, ALL PASS | GREEN |
| full_life_test | 0 | 26 | FULL LIFE OK: 46 checks, ALL PASS | GREEN |
| furniture_test | 0 | 29 | furniture_test: 46 checks, 0 failures | GREEN |
| gap_fixes_test | 0 | 48 | GAP FIXES DONE: 27 checks | GREEN |
| gender_test | 0 | 51 | 34 PASS-lines, 0 FAIL-lines | GREEN |
| hauntings_curated_test | 0 | 2 | HAUNTINGS CURATED TEST DONE: 22 checks, ALL PASS | GREEN |
| helijet_test | 0 | 36 | HELIJET: 28 checks, ALL PASS | GREEN |
| hud_layout_test | 0 | 16 | hud_layout_test: 1269 checks, ALL PASS | GREEN |
| identity_recovery_test | 0 | 13 | IDENTITY RECOVERY TEST DONE: 32 checks, 0 failures | GREEN |
| integration_acceptance | 1 | 175 | PASS  (e)    boot_test — BOOT OK, 180 frames, exit 0 | **RED** |
| integration_closure_test | 1 | 82 | 16 PASS-lines, 0 FAIL-lines | **RED** |
| jobs2_test | 0 | 27 | JOBS2 TEST DONE: 26 checks, ALL PASS | GREEN |
| jobs_test | 0 | 2 | jobs_test: 47 checks, ALL PASS | GREEN |
| last_remainders_test | 1 | 146 | last_remainders_test: 39 checks, 4 failures | **RED** |
| lighting_test | 0 | 8 | LIGHTING TEST DONE: 22 checks, 0 failures | GREEN |
| live_defects_test | 0 | 9 | live_defects_test: 16 checks, 0 failures | GREEN |
| locker_dug_test | 0 | 18 | ok the dealt outcome is pinned, not rolled: Shovel's hour-0 dig takes $20 (fraction 0.4172 of the purse), $30 survives — the package's 70/30 is one roll outcome, not a rate | GREEN |
| lonsdale_test | 0 | 1 | LONSDALE (WO-7): 36 checks, ALL PASS | GREEN |
| manuals_test | 0 | 7 | MANUALS TEST DONE: 586 checks, ALL PASS | GREEN |
| manuals_wavec_test | 0 | 5 | MANUALS WAVE C: 486 checks, ALL PASS | GREEN |
| map_render_test | 0 | 17 | MAP RENDER OK: 18/18 checks pass | GREEN |
| merch_zones_test | 0 | 11 | MERCH ZONES OK: 48 checks, ALL PASS | GREEN |
| night_loop_space_test | 0 | 17 | NIGHT LOOP SPACE: 12 checks, ALL PASS | GREEN |
| npc_exchange_test | 0 | 2 | npc_exchange_test: 35 checks, ALL PASS | GREEN |
| npc_routines_test | 0 | 45 | NPC ROUTINES OK: 260 checks, 0 failures | GREEN |
| npc_spawn_test | 0 | 6 | ALL PASS | GREEN |
| offline_chain_test | 0 | 15 | OFFLINE CHAIN OK: 20 checks, ALL PASS | GREEN |
| park_survey_test | 0 | 7 | park_survey_test: 117 checks, ALL PASS | GREEN |
| parks_gap_test | 0 | 3 | 49/49 checks passed | GREEN |
| pigs_test | 0 | 4 | 29 PASS-lines, 0 FAIL-lines | GREEN |
| population_test | 0 | 15 | population_test: 34 checks, ALL PASS | GREEN |
| port_test | 0 | 118 | port_test: 52 checks, 0 failures | GREEN |
| promotion_loop_test | 0 | 54 | PROMOTION LOOP TEST DONE: 8 checks, ALL PASS | GREEN |
| promotion_test | 0 | 4 | PROMOTION TEST DONE: 19 checks, ALL PASS | GREEN |
| quests_test | 0 | 3 | QUESTS TEST DONE: 35 checks, ALL PASS | GREEN |
| renderer_depth_test | 0 | 9 | RENDERER DEPTH OK: 18/18 checks pass | GREEN |
| replay_regression | 1 | 1345 | REPLAY REGRESSION DONE: 24/26 scenario checks, 112/120 suites (6642/6654 checks), FAILURES PRESENT | **RED** |
| respawn_body_test | 1 | 64 | 4 PASS-lines, 0 FAIL-lines | **RED** |
| rfc004_art021_test | 0 | 54 | RFC004 ART-021 OK: 15/15 checks pass | GREEN |
| rfc004_art022_test | 0 | 4 | RFC004 ART-022 OK: 15/15 checks pass | GREEN |
| ride_parking_test | 0 | 118 | ride_parking_test: 149 checks, ALL PASS | GREEN |
| rides_physics_test | 0 | 6 | 12/12 rides physics checks passed | GREEN |
| rides_test | 0 | 30 | rides_test: 29 checks, ALL PASS | GREEN |
| save_schema_test | 0 | 23 | SAVE SCHEMA OK: 30 checks, ALL PASS | GREEN |
| secret_loop_test | 1 | 51 | 1 PASS-lines, 0 FAIL-lines | **RED** |
| sewers_test | 0 | 45 | SEWERS: 34 checks, ALL PASS | GREEN |
| shore_test | 0 | 35 | SHORE: 14 checks, ALL PASS | GREEN |
| sleep_test | 0 | 13 | 59 checks, ALL PASS | GREEN |
| spawn_traffic_test | 0 | 67 | spawn_traffic_test: 52 checks, 0 failures | GREEN |
| spend_test | 0 | 17 | SPEND DONE: 65 checks | GREEN |
| spritegen_test | 0 | 10 | 51 PASS-lines, 0 FAIL-lines | GREEN |
| sro_interior_test | 0 | 10 | 13/13 SRO interior checks passed | GREEN |
| stain_test | 0 | 2 | STAIN TEST DONE: 38 checks, ALL PASS | GREEN |
| stale_traffic_test | 0 | 16 | STALE-TRAFFIC ACCEPTANCE: 10/10 pass, 0 expected-red (STALE widening), 0 unexpected failures | GREEN |
| start_screen_test | 0 | 16 | start_screen: 24/24 checks pass | GREEN |
| street_tax_test | 0 | 3 | STREET TAX OK: 35 checks, 0 failures | GREEN |
| survival_test | 0 | 1 | 26 PASS-lines, 0 FAIL-lines | GREEN |
| sw_cache_test | 0 | 2 | 14 PASS-lines, 0 FAIL-lines | GREEN |
| teamjerks_test | 0 | 7 | teamjerks: 31/31 checks passed | GREEN |
| telemetry_test | 0 | 2 | TELEMETRY OK: 29 checks, ALL PASS | GREEN |
| tip_test | 0 | 1 | tip_test: 24 checks, ALL PASS | GREEN |
| topo_test | 0 | 1 | 18 PASS-lines, 0 FAIL-lines | GREEN |
| trainyards_test | 0 | 3 | TRAINYARDS: 34 checks, 0 failures | GREEN |
| transit_fare_test | 0 | 2 | 18/18 transit fare checks passed | GREEN |
| transit_integration_test | 0 | 14 | TRANSIT INTEGRATION OK: wait 145.75s → ride → alight at hastings-1 (851 steps) | GREEN |
| transit_live_test | 0 | 14 | TRANSIT LIVE OK: sim (key_not_configured) → LIVE flip → interpolation → board/alight on live vehicles, all through the wired client | GREEN |
| transit_test | 0 | 5 | 23 PASS-lines, 0 FAIL-lines | GREEN |
| u020_fallback_test | 0 | 2 | 19 PASS-lines, 0 FAIL-lines | GREEN |
| unwired_world_loop_test | 1 | 16 | 7 PASS-lines, 0 FAIL-lines | **RED** |
| vendor_cycles_test | 0 | 4 | VENDOR CYCLES OK: 48 checks, ALL PASS | GREEN |
| vendor_train_test | 0 | 6 | VENDOR TRAIN OK: 47/47 checks pass | GREEN |
| washrooms_test | 0 | 5 | WASHROOMS: 247 checks, 0 failures | GREEN |
| waterfront_test | 0 | 3 | WATERFRONT: 32 checks, ALL PASS | GREEN |
| waterline_correction_test | 0 | 2 | WATERLINE-CORRECTION: 29 checks, ALL PASS | GREEN |
| wave3_cast_stock_test | 0 | 74 | wave3_cast_stock_test: 40 checks, 0 failures | GREEN |
| wave4_cast_test | 0 | 21 | wave4_cast_test: 28 checks, 0 failures | GREEN |
| wave4_census_determinism_test | 0 | 52 | wave4_census_determinism_test: 6 checks, 0 failures | GREEN |
| wave8_live_smoke | 0 | 7 | WAVE8 LIVE SMOKE DONE: 12 checks | GREEN |
| weather_overrides_test | 0 | 3 | WEATHER OVERRIDES OK: 61 checks, 0 failures | GREEN |
| weather_test | 0 | 1 | 16 PASS-lines, 0 FAIL-lines | GREEN |
| weed_supply_test | 0 | 10 | weed_supply_test: 56/56 checks passed | GREEN |
| witness_test | 0 | 1 | WITNESS TEST DONE: 50 checks, 0 failures | GREEN |
| wo004_wiring_test | 0 | 17 | WO-004 WIRING OK: 9/9 checks pass | GREEN |
| wo005_status_test | 0 | 5 | 30 PASS-lines, 0 FAIL-lines | GREEN |
| wo006_factions_test | 0 | 3 | 31 PASS-lines, 0 FAIL-lines | GREEN |
| wo011_save_test | 0 | 2 | WO-011 SAVE OK: 9/9 checks pass | GREEN |
| wo101_governor_test | 0 | 3 | WO-101 DONE: 43 checks | GREEN |
| wo102_sync_test | 0 | 2 | WO-102 DONE: 50 checks | GREEN |
| wo103_haunting_test | 0 | 7 | WO-103 DONE: 31 checks | GREEN |
| wo104_notes_test | 0 | 7 | WO-104 DONE: 43 checks | GREEN |
| wo104_wo105_live_smoke | 1 | 7 | WO-104/105 live smoke: | **RED** |
| wo105_papers_test | 0 | 9 | WO-105 DONE: 36 checks | GREEN |
| wo106_walls_test | 0 | 7 | WO-106 DONE: 44 checks | GREEN |
| wo106_wo107_live_smoke | 0 | 14 | LIVE SMOKE DONE: 13 checks (accounts A=acct-3eceb730de2feffb B=acct-6605d76b6013054f; pieces p_09fddf11 covered by p_20a6841e, buffed) | GREEN |
| wo107_cognition_test | 1 | 15 | WO-107 DONE: 23 checks | **RED** |
| wo10_street_test | 0 | 29 | wo10_street_test: 48 checks, 0 failures | GREEN |
| wo201_store_test | 0 | 4 | WO-201 DONE: 50 checks | GREEN |
| wo201_wo202_live_smoke | 0 | 15 | WO-201/202 LIVE SMOKE DONE: 14 checks | GREEN |
| wo202_cosmetics_test | 0 | 5 | WO-202 DONE: 27 checks | GREEN |
| wo203_episodes_test | 0 | 6 | WO-203 DONE: 25 checks | GREEN |
| wo301_live_smoke | 0 | 9 | WO-301 LIVE SMOKE DONE: 6 checks | GREEN |
| wo301_zone_test | 0 | 17 | WO-301 DONE: 26 checks | GREEN |
| wo302_live_smoke | 0 | 6 | WO-302 LIVE SMOKE DONE: 9 checks | GREEN |
| wo302_party_test | 0 | 15 | WO-302 DONE: 42 checks | GREEN |
| wo303_gift_test | 0 | 3 | WO-303 DONE: 29 checks | GREEN |
| wo303_live_smoke | 0 | 4 | WO-303 LIVE SMOKE DONE: 7 checks | GREEN |
| wo34_art_test | 0 | 4 | WO34 ART OK: 53/53 checks pass | GREEN |
| wo401_operator_kit_test | 0 | 10 | WO-401 DONE: 21 checks | GREEN |
| wo402_federation_test | 0 | 4 | WO-402 DONE: 24 checks | GREEN |
| wo402_live_smoke | 0 | 10 | WO-402 LIVE SMOKE DONE: 10 checks; account acct-2fe6e6e3c8e1958f | GREEN |
| wo403_live_smoke | 0 | 9 | WO-403 LIVE SMOKE DONE: 6 checks; paper p_d7a739545527081b; carry car_d7a21b067c99b7c8 | GREEN |
| wo403_syndication_test | 0 | 5 | WO-403 DONE: 12 checks | GREEN |
| wo_x04_a11y_test | 0 | 15 | 56 PASS-lines, 0 FAIL-lines | GREEN |
| world_scale_test | 0 | 7 | PASS the park ground is walkable (>= 80% of samples open) — 225/225 open | GREEN |
| zone_derivation_test | 0 | 57 | zone_derivation_test: 42 checks, ALL PASS | GREEN |
| zone_encounters_test | 0 | 4 | ZONE ENCOUNTERS TEST DONE: 27 checks, ALL PASS | GREEN |
| zone_remotes_test | 0 | 16 | 8/8 zone remotes checks passed | GREEN |
| zone_status_test | 0 | 3 | ALL PASS | GREEN |
| zone_ui_test | 0 | 15 | ZONE UI OK: 27 checks, ALL PASS | GREEN |

## Method / scratch

Runner scripts, per-suite logs, and the counts extract are preserved at
`~/workspace/skidz-consolidation-scratch/` (run_all.sh, run_rest.sh,
logs/*.log, summary.tsv, counts.tsv). The first runner process was
killed by SIGTERM at ~54 min with 111 suites complete; the remainder
ran in a second process to completion — every one of the 155 suites
has exactly one recorded result. This lane modified no repo file other
than this receipt and its signature.
