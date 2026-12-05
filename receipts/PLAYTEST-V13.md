# Receipt — SkidZ Playtest Wave on v13 / v13.1 (2026-11-24)

Lane: playtest re-run. Baseline doc: `docs/playtest/BASELINE-V13.md`
(signed). This receipt carries the run inventory, the F-14 fix +
deploy evidence, the retry log, and the full regression table.

## Builds

- v13.0: `skidz-bundle-v13-2644e596ab25` (regression, S1 x2, S9 PASS 3/3).
- v13.1: `skidz-bundle-v13.1-bdc2e00476f9`, inventory sha256
  `bdc2e00476f9516bc10a0e86bba297cd10c01acfd71ce61c77d9555dee1d0569`
  (full battery). LIVE on https://play.cutecity.cc (deploy.py
  DEPLOY_DONE; verify.py VERIFY_OK, byte-identical; cache-busted
  manifest fetch returns the v13.1 Build-Id). Itch zip refreshed
  to v13.1 (`~/workspace/skidz-upload/skidz-current.zip`, 71,647,222 B);
  upload still waits on Zack's Turnstile click.

## Commits (selective, this lane only)

- `0efaf26` — F-14 fix: client/js/config.js (PLAYER_STATE_SCHEMA 1->2,
  SW_CACHE 2->3), client/js/player.js (PLAYER_STATE_MIGRATIONS[1]),
  tools/save_schema_test.mjs (version pins + 3 F-14 checks),
  tools/playtest/f14-repro.mjs.
- `1c49aa6` — playtest harness v13 extensions (start-screen handling,
  S11 session, live-frame derivations, S5 --night-window-minutes).
- (this receipt's commit) — BASELINE-V13.md, PLAYTEST-V13.md,
  tools/playtest/traffic-probe.mjs, harness PLAYTEST_CHROME override,
  runs/skidz-bundle-v13.1-bdc2e00476f9/ scorecards.

## F-14 evidence chain

Repro: `tools/playtest/f14-repro.mjs` (seeded v12-shaped save).
Before (v13.0 dist): returning boot at (5000, 2662), empty relief
void — frames `~/workspace/skidz-playtest-scratch/v13/f14-before/`.
After (v13.1 dist): same save boots at (154672, 137108), Hastings
Street — frames `.../v13/f14-after/` and `.../v13/f14-dist131/`.
Suites post-fix: save_schema 30/30, boot OK, identity_recovery
32/32, wo011_save 9/9, sw_cache OK, dial_sheet 164/164,
bundle 61/63 (pre-existing corners pair, identical on v13.0).

## Battery inventory (v13.1, all as-run)

28 runs: S1 x3, S2 x3, S3 x3, S4 x3, S5 x3 + flagged 55-min
seed-1 rerun, S6 x3, S7 x3, S8 x1 (+1 launch-crash attempt),
S9 x1 scored (+2 further attempts: 2/3, 0/3), S10 x3, S11 x1,
X1 x1. Verdicts: 0 PASS, 28 FAIL (steps in BASELINE-V13.md).
Gate: `node tools/playtest/gate.mjs --build
skidz-bundle-v13.1-bdc2e00476f9` -> GATE: FAIL (19).
Scorecards: `tools/playtest/runs/skidz-bundle-v13.1-bdc2e00476f9/scorecards.md`
(8 UNPLAYED; 17 death records, all 'starved', record-level count).

## Retry / incident log (durable-workflow rule: failures visible)

- Driver A killed by a service restart mid-S7-seed-1 -> driver B
  resumed at S7 (S6 x3 already complete).
- Driver B died silently after the S3 batch -> driver C took the
  remainder (S10, S1, S5, tail).
- Driver C died during S9 (S8 recorded a launch-crash FAIL) ->
  driver D re-ran S9 + S8 + X1.
- Driver E: S9 retry (0/3 — panel never opened under load) + S11.
- Renderer/target crashes inside sessions: S1 seed 3, S5 seeds
  1-3 + flagged rerun (night watch, x4), S9 attempt 1 wipe step.
- From ~15:17Z Chromium refuses to launch on this VM (SIGTRAP,
  both binaries, foreground/detached/direct) — traffic probe
  (`tools/playtest/traffic-probe.mjs`) and a dedicated 03:00
  capture attempt are environment-blocked and remain owed.

## Full regression table (v13.0 tree, tools/replay_regression.mjs)

105/120 suites green; 6,396/6,444 checks; replay scenarios 25/26
per the harness count. Log:
`~/workspace/skidz-playtest-scratch/v13/regression.log`.
(FAIL rows' check counts are the harness's normalized view;
detail per failing suite in BASELINE-V13.md.)

| Suite | Result | Checks |
|---|---|---|
| boot_test.mjs | PASS | 1/1 |
| appearance_test.mjs | PASS | 30/30 |
| bar_crowds_test.mjs | PASS | 55/55 |
| blanket_pricing_test.mjs | FAIL | 0/2 |
| books_test.mjs | PASS | 16/16 |
| buff_test.mjs | PASS | 35/35 |
| bundle_test.mjs | FAIL | 61/63 |
| bus_test.mjs | PASS | 40/40 |
| clock_continuity_test.mjs | PASS | 18/18 |
| corners_test.mjs | PASS | 45/45 |
| credits_test.mjs | FAIL | 78/78 |
| dawn_live_test.mjs | PASS | 44/44 |
| dawn_test.mjs | PASS | 15/15 |
| day_cycle_test.mjs | PASS | 17/17 |
| dealing_crime_test.mjs | PASS | 31/31 |
| dealing_supply_test.mjs | PASS | 54/54 |
| dealing_test.mjs | PASS | 47/47 |
| death_causes_test.mjs | PASS | 21/21 |
| depot_live_test.mjs | PASS | 56/56 |
| depot_swap_test.mjs | PASS | 36/36 |
| depot_test.mjs | PASS | 33/33 |
| dial_sheet_test.mjs | PASS | 164/164 |
| dialogue_box_loop_test.mjs | PASS | 24/24 |
| dialogue_loop_test.mjs | PASS | 25/25 |
| dialogue_test.mjs | PASS | 76/76 |
| dialogue_ui_test.mjs | PASS | 39/39 |
| divergence_test.mjs | PASS | 35/35 |
| economy_core_test.mjs | PASS | 71/71 |
| entities_update_test.mjs | PASS | 12/12 |
| food_effects_test.mjs | PASS | 30/30 |
| full_life_live_test.mjs | PASS | 119/119 |
| full_life_test.mjs | PASS | 46/46 |
| gap_fixes_test.mjs | PASS | 27/27 |
| hauntings_curated_test.mjs | PASS | 22/22 |
| identity_recovery_test.mjs | PASS | 32/32 |
| integration_closure_test.mjs | FAIL | 14/16 |
| jobs2_test.mjs | PASS | 26/26 |
| jobs_test.mjs | PASS | 46/46 |
| lighting_test.mjs | PASS | 22/22 |
| locker_dug_test.mjs | PASS | 1/1 |
| manuals_test.mjs | PASS | 586/586 |
| map_render_test.mjs | PASS | 18/18 |
| merch_zones_test.mjs | PASS | 48/48 |
| night_loop_space_test.mjs | FAIL | 0/4 |
| npc_exchange_test.mjs | PASS | 35/35 |
| npc_routines_test.mjs | PASS | 260/260 |
| npc_spawn_test.mjs | PASS | 674/674 |
| offline_chain_test.mjs | PASS | 20/20 |
| population_test.mjs | PASS | 34/34 |
| promotion_loop_test.mjs | PASS | 8/8 |
| promotion_test.mjs | PASS | 19/19 |
| quests_test.mjs | PASS | 35/35 |
| renderer_depth_test.mjs | PASS | 18/18 |
| respawn_body_test.mjs | FAIL | 0/1 |
| rides_physics_test.mjs | FAIL | 3/12 |
| rides_test.mjs | FAIL | 0/3 |
| save_schema_test.mjs | PASS | 27/27 |
| secret_loop_test.mjs | FAIL | 1/1 |
| sleep_test.mjs | PASS | 59/59 |
| spend_test.mjs | PASS | 65/65 |
| sro_interior_test.mjs | PASS | 13/13 |
| stain_test.mjs | PASS | 38/38 |
| stale_traffic_test.mjs | PASS | 10/10 |
| street_tax_test.mjs | PASS | 35/35 |
| survival_test.mjs | PASS | 26/26 |
| sw_cache_test.mjs | PASS | 14/14 |
| telemetry_test.mjs | PASS | 29/29 |
| tip_test.mjs | PASS | 24/24 |
| transit_fare_test.mjs | PASS | 18/18 |
| transit_integration_test.mjs | PASS | 18/18 |
| transit_live_test.mjs | FAIL | 27/28 |
| transit_test.mjs | PASS | 23/23 |
| u020_fallback_test.mjs | PASS | 19/19 |
| unwired_world_loop_test.mjs | FAIL | 7/7 |
| vendor_cycles_test.mjs | PASS | 48/48 |
| vendor_train_test.mjs | PASS | 47/47 |
| weather_overrides_test.mjs | PASS | 61/61 |
| weather_test.mjs | PASS | 16/16 |
| witness_test.mjs | PASS | 50/50 |
| wave3_cast_stock_test.mjs | FAIL | 30/40 |
| weed_supply_test.mjs | PASS | 56/56 |
| last_remainders_test.mjs | FAIL | 35/39 |
| wave4_cast_test.mjs | FAIL | 19/28 |
| port_test.mjs | PASS | 52/52 |
| spawn_traffic_test.mjs | PASS | 52/52 |
| wo10_street_test.mjs | PASS | 48/48 |
| hud_layout_test.mjs | PASS | 1269/1269 |
| ride_parking_test.mjs | FAIL | 0/1 |
| wo004_wiring_test.mjs | PASS | 9/9 |
| wo005_status_test.mjs | PASS | 1/1 |
| wo006_factions_test.mjs | PASS | 1/1 |
| wo011_save_test.mjs | PASS | 9/9 |
| wo101_governor_test.mjs | PASS | 43/43 |
| wo102_sync_test.mjs | PASS | 50/50 |
| wo103_haunting_test.mjs | PASS | 31/31 |
| wo104_notes_test.mjs | PASS | 43/43 |
| wo105_papers_test.mjs | PASS | 36/36 |
| wo106_walls_test.mjs | PASS | 44/44 |
| wo107_cognition_test.mjs | PASS | 23/23 |
| wo201_store_test.mjs | PASS | 50/50 |
| wo202_cosmetics_test.mjs | PASS | 27/27 |
| wo203_episodes_test.mjs | PASS | 25/25 |
| wo301_zone_test.mjs | PASS | 26/26 |
| wo302_party_test.mjs | PASS | 42/42 |
| wo303_gift_test.mjs | PASS | 29/29 |
| wo401_operator_kit_test.mjs | PASS | 21/21 |
| wo402_federation_test.mjs | PASS | 24/24 |
| wo403_syndication_test.mjs | PASS | 12/12 |
| wo_x04_a11y_test.mjs | PASS | 1/1 |
| zone_derivation_test.mjs | PASS | 42/42 |
| zone_encounters_test.mjs | PASS | 27/27 |
| zone_remotes_test.mjs | PASS | 8/8 |
| zone_status_test.mjs | PASS | 61/61 |
| zone_ui_test.mjs | PASS | 27/27 |
| world_scale_test.mjs | PASS | 13/13 |
| topo_test.mjs | PASS | 18/18 |
| live_defects_test.mjs | PASS | 16/16 |
| wo34_art_test.mjs | PASS | 37/37 |
| start_screen_test.mjs | PASS | 24/24 |
| density_test.mjs | PASS | 18/18 |

