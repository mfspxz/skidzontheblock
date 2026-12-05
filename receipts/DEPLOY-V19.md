# DEPLOY-V19 — DEFECT-FIX: MINIMAP TRACKING + SPRITE SCALE (operator report on v18)

- Deployed: 2026-12-05 (operator report in main chat ~09:26 MST: "Minimap of the dtes doesnt track. Pigs and people are stupid sizes...")
- Build-Id: skidz-bundle-v19-01fcb86907
- Inventory-Sha256: 01fcb8690763d2ca15ae69302421415935c60d464405d76bcde6db0abd04e0ca (624 content files; js/config.js hashed under the BUILD_ID normalization documented in the manifest)
- Source: branch defect-fix-minimap-scale — fix commit 0e9a9902, freeze commit c1bb68da (manifest), cut from the v18 freeze 3dbf7144. Base live build was v18 (skidz-bundle-v18-b49626235d).
- Deployment: aa490de4cc094f96b9c504bfa3a8f016 (script PUT 2026-12-05T17:35:23Z), via the proven v18 hybrid route unchanged — assets-upload-session + bucket upload under the session JWT (deploy.py collect_payload/upload_bucket_chunk, unmodified; manifest keys verbatim from collect_payload) + script PUT via the Cloudflare connector execute. Deploy state: release/deploy-state/cf-*-v19.json. 4 assets were new (js/ui.js, js/v1-entities.js, js/config.js, BUNDLE-MANIFEST.txt); the other 621 were already held by Cloudflare.
- Rollback: v18 bundle (Build-Id skidz-bundle-v18-b49626235d; redeploy via the same hybrid route against the v18 manifest/session state in release/deploy-state/cf-*-v18.json).
- SW_CACHE 8 → 9. NOTE for the EPIC2 chain: DEPLOY-V18 recorded EPIC2 taking SW 9 when it ships; v19 shipped first and took 9, so EPIC2's rebase over this line takes SW 10. This fix's diff is confined to client/js/ui.js (minimap), client/js/v1-entities.js (drawPerson/drawService paint only) and client/js/config.js (BUILD_ID placeholder + the SW bump), so it composes with EPIC2's packet.

## What was wrong (both reproduced/measured on the v18 build first — full evidence in release/DEFECT-FIX-MINIMAP-SCALE.md)

1. **The minimap could not track.** drawMinimap fitted the whole world frame (220,589 × 181,675 world px) into its 246×124 inner box — scale 0.000683. The DTES slice occupied ~59×38 px of it; the 12 px player dot spanned ~550 m of world; a scripted 100 m walk moved the dot 2.2 px, under its own radius (tools/minimap_scale_test.mjs on the v18 source). The coordinates were never stale — the projection was the defect.
2. **The entities layer's legacy figures were never restated at the LIFE-SIZE frame.** drawPerson stood 24 px tall (0.75 m at 32 px/m) beside the 64 px player and the 48 px standard body; pig-cops 26 px; drawService bodies (the PIGGY patrol cars, ambulance, fire, garbage, engineering, sweeper) were 54×20 px — 1.69 m cars beside a 96 px-wide bus on 256 px roads.

## The fix (0e9a9902)

1. **Minimap (client/js/ui.js).** The minimap now shows an 18,200 × 9,200 world-px window (569 × 288 m) of the DTES slice that follows the player — the same world transform the game renders with, window clamped to the dealt slice, dot edge-clamped when the player stands off-slice, content clipped to the ground rect. 100 m of walking now gains 43.1 minimap px on the street anchors, at every sample of a 25-point loop walk.
2. **People (client/js/v1-entities.js drawPerson).** Restated at the RENDERER-SPEC §4.2 standard body (48 px figure, feet at +10), legacy colours kept; the pig-cop keeps his gold cap and pink trousers. Decision, from the code: a pig-cop IS a person (a cop in the people array) → person scale.
3. **Pigs' cars (drawService).** Bodies now 150×56 px (4.7 × 1.75 m), details at the same proportions, the PIGGY face kept. Decision, from the code: PIGGY 6UP/7UP/SASHAY ARE patrol cars (service vehicles) → car scale. Paint only — every service interaction keys on fixed distance radii, never this box; traffic's collision-coupled vehicleSize is untouched (measured follow-up, see the report).

## Gates on the deployed source

minimap_scale_test 16/16 (NEW — the acceptance gate: tracking asserted numerically over a scripted walk + the sprite audit; 7 checks fail on the v18 source); hud_layout_test 1269/1269; bundle_test 63/63 on this dist; boot_test BOOT OK; chromium83_boot_test CHROMIUM83 BOOT OK; sw_guard 937/937; sw_cache PASS; save_schema 30/30; npc_routines 260/260; corners 45/45; dialogue 76/76; eileen_run_test PASS; eileen_findability_test PASS; world_scale_test OK; map_render_test 18/18; renderer_depth_test 18/18; live_defects_test 16/16; population_test 34/34; npc_spawn_test ALL PASS.

Blind replay (real Chromium, real keys, verdict from pixels): a 725 world-px southward walk shifted the v19 minimap's street pattern by 13.0 screenshot px (cross-correlation peak 0.89 vs 0.28 at zero shift) — exactly the tracking projection's prediction; the same walk on the v18 build produced no correlation peak (0.41 vs 0.36), the pattern static, as the whole-frame fit predicts (~0.7 px).

## Live verification

GET /BUNDLE-MANIFEST.txt, /js/config.js, /js/ui.js, /js/v1-entities.js on play.cutecity.cc are byte-identical to dist (sha256 3ec9371f…, 2ff9c01e…, c42f3e09…, b1ae07a9… respectively); the served /js/config.js carries the string skidz-bundle-v19-01fcb86907.

— Muse (DEFECT-FIX lane)
