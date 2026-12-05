# DEPLOY-V18 — EILEEN FINDABILITY (RUN-2026-002)

- Deployed: 2026-12-05 (main-chat dispatch: "Diagnose and repair why Eileen cannot be found in live SkidZ play", the REA way — RUN-2026-002)
- Build-Id: skidz-bundle-v18-b49626235d
- Inventory-Sha256: b49626235d505acd1184ed5c83fa2f123923fc441e15cb0719bc6787c1206842 (624 content files; js/config.js hashed under the v18 BUILD_ID normalization documented in the manifest)
- Source: branch eileen-findability-v18 — fix commit e0574e7c, freeze commit (manifest) on b449783a (the v17 freeze; live base was v17 @ 809ee0cf lineage)
- Deployment: a608b2d2cbaa4d92bdf665936d5534af (script PUT 2026-12-05T08:08:42Z), via the proven v17 hybrid route unchanged — assets-upload-session + bucket upload under the session JWT (deploy.py collect_payload/upload_bucket_chunk, unmodified; manifest keys verbatim from collect_payload) + script PUT via the Cloudflare connector execute. Deploy state: release/deploy-state/cf-*-v18.json. 5 assets were new (js/v1.js, js/v1-entities.js, js/main.js, js/config.js, BUNDLE-MANIFEST.txt); the other 620 were already held by Cloudflare.
- Rollback: v17 bundle (Build-Id skidz-bundle-v17-8e27be0ae2; redeploy via the same hybrid route against the v17 dist/manifest, or re-PUT with the v17 completion token in release/deploy-state/cf-completion-v17.json).

## What was wrong (all reproduced/measured on the v17 build first — full evidence in the run record, rea-lab RUN-2026-002)

1. **Eileen was reachable and unfindable.** The v17 fix seated her at pointOffset(Map.spawnPoints[1], -60, -4) = (162302, 137523), occupiable and deliverable — the developer gate and dogfood both pass on it, keyed on module coordinates. But spawnPoints[1] ("Hastings at Main") is itself sidewalkCorner's fallback: all four true corners are unfit, so its ring search landed at (162362, 137527), corner='band' — 252px south of the Hastings road's south edge, ~490px from the intersection centre, inside the bounds of the 1496×1230 building whose face she stood against. Prompt sweep over the directed paths: 0 of 161 occupiable samples on the Hastings south sidewalk within the 78px interact range; 0 on the road centreline; nearest Main St sidewalk point 100px. From the corner she was off-screen. The blind repeat (REPEAT FAIL) and the dogfood (PASS) are both true; they were measuring different things.
2. **The save did not survive the browser.** The jam slice (skidz.jam.v1) persists on change and round-trips exactly (differential probe: grant → persisted envelope → child-process restore, soup 1 exact). The player state (skidz.player-state.v1: position, facing, survival stats) was written only at dawn settlement and at death, so the blind run's unplanned reboot reverted position+stats to spawn defaults while cash and quest survived.
3. **The −$5 steps were the ambulance, billing silently.** v1-entities updateMedical completes treatment on a low-health/downed player (health → ≥70) and charges changeCash(−min(5, cash)) with a notify that never mentions money and no journal line. Probe on the v17 source: idle at health 30, cash $41 → $36 → $31, health 70 after each — the blind run's exact staircase, including the final min(5, cash) shape (…→$1→$0).
4. **The build ID was not in the bundle.** Through v17 it lived only in BUNDLE-MANIFEST.txt; a tester grepping the served JS (the blind repeat grepped all 53 modules) could not confirm the build.

## The fix (e0574e7c)

1. **Eileen re-seated under a fit test (client/js/v1.js).** Her seat is now resolved at placement by a ring search in map.js's own idiom (body halves 6×8 over TILE, Map.isSolid) around the corner pocket's Main Street edge — landed (162402, 137513): bodyFits=true, label below both depth-cap polygon edges at her x (uncapped), Main's roadway passing 23–60px east (inside interact range), her label entering the view from the corner itself. A mission NPC's seat is fit-tested at placement, never a bare offset again. Same-class seats (Rita, Uncle Len, Jo on non-occupiable points) remain EPIC2's NPC pass, as recorded in DEPLOY-V17.
2. **Player-state save cadence (client/js/main.js).** The existing player-state envelope — same key, same schema — is now also written every 5s of play and on visibilitychange→hidden / pagehide. Verified: during ordinary play the saved position matches the live position exactly.
3. **The ambulance fee names itself (client/js/v1-entities.js).** Completion notify reads "…medical complete. $5 fee. Back into traffic." and a journal line records it — the Piggy Patrol $15 precedent in the same file. The fee is unchanged.
4. **BUILD_ID in a served asset (client/js/config.js).** `export const BUILD_ID` carries the placeholder in source; the freeze stamps dist's copy. The inventory derivation normalizes the value before hashing (rule written in BUNDLE-MANIFEST.txt), keeping Build-Id suffix == Inventory-Sha256 prefix. SW_CACHE 7 → 8 — the rebase DEPLOY-V17 predicted (EPIC2 integration now rebases over e0574e7c and takes 9 when it ships).

## Gates on the deployed source

eileen_findability_test 10/10 (NEW, the acceptance gate — perception-only play: canvas-drawn prompts/labels + street landmarks, no module coordinates; perceived via label at the corner, prompt fired from Main's road, one bowl delivered +$20 exactly); eileen_run_test 12/12 + refresh 3/3; bundle_test 63/63 on this dist; boot_test BOOT OK; chromium83_boot_test CHROMIUM83 BOOT OK; sw_guard 937/937; sw_cache PASS; save_schema 30/30; npc_routines 260/260; corners 45/45; dialogue 76/76.

Two journey hazards the new gate surfaced and now designs around, both intended systems working as named: city trucks (STREET SWEEPER, WHITE CITY ENGINEERING) confiscate one carried item on contact (28px, noticed "Municipal convenience") — the centreline lane lost both bowls in one probe run; the south half of the road band is the lane both prior successful journeys used. The pocket's sidewalk band north of Eileen is walled by the building face at the road's south edge; the approach is the road — the blind player's own Hastings lesson. The game names the pocket the "Main St doorway" (its sleep spot).

## Live verification

GET /BUNDLE-MANIFEST.txt serves the v18 manifest (Build-Id + inventory match the local assembly); live / byte-identical to dist/index.html (sha256 9e578c9452c08ab3…); live /js/config.js byte-identical and carries the string skidz-bundle-v18-b49626235d; live /js/v1.js, /js/v1-entities.js, /js/main.js, /sw.js all byte-identical to dist. (/index.html 307-redirects to / under auto-trailing-slash, as in v16/v17; compared at /.)

## Intervention record

- Manual carry across a broken Exchange handoff: NONE. No artifact crossed the Exchange; the deploy used the established surgical release path (hybrid route), as in v16/v17.
- What this proves: the surgical release path again, plus one new thing — a perception-keyed acceptance gate (findability) now stands beside the coordinate-keyed developer gate, so "reachable" and "findable" are separate, both-tested claims from here on.
- The independent blind repeat on v18 has NOT been performed by this lane; it remains the parent's to dispatch (protocol in release/eileen/EILEEN-RUN.md, build ID updated to skidz-bundle-v18-b49626235d — now also greppable in /js/config.js).

— Muse (RUN-2026-002 lane)
