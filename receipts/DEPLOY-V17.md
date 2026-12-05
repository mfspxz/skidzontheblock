# DEPLOY-V17 — THE EILEEN RUN (first proof of the factory)

- Deployed: 2026-12-04 (operator directive: "The strongest first proof is the Eileen run. Fix the blocked approach, deliver one bowl for one payout, refresh, and verify the save.")
- Build-Id: skidz-bundle-v17-8e27be0ae2
- Inventory-Sha256: 8e27be0ae20cd103b247471e4d133c36521155b998da4ced044b49721b79ffd3 (624 content files)
- Source: branch release-v16 — fix commit 809ee0cf, freeze commit a5fbae6c (on 55886185 EPIC4 showcase freeze, on 8d7cb250 Gonzo staging; live base was v16 @ 97f52fe4)
- Deploy route: the proven v16 hybrid route, unchanged — assets-upload-session + script PUT + domain bind via the Cloudflare connector execute (deploy.py's vault-surrogate credential is sandbox-blocked, proven 403 in v16); asset buckets uploaded locally under the session JWT (deploy.py upload_bucket_chunk, unmodified). Deploy state: release/deploy-state/cf-*-v17.json.

## What the fix is (809ee0cf, client/js/v1.js + client/js/config.js + gate)
All three defects were reproduced on the v16 build first — full evidence in release/eileen/REPRO-V16.txt:
1. **Blocked approach (player audit P0).** Eileen stood at (162302,137499), inside a solid building footprint whose face runs flush to the Hastings road edge; a walked repro stalled at the face with a closest approach of 228.7px against the 78px interact range. She now stands at pointOffset(hastings, -60, -4) = (162302,137523): occupiable corner ground at her building's face, 60px from the Main & Hastings corner point, reachable by the approach the game directs (east on Hastings, south at the corner).
2. **One payout (player audit P1).** The $20 paid per bowl carried (repro: two bowls collected 37 -> 57 -> 77). The bonus now keys to the deliver_soup objective's own transition (mission state gate); an extra bowl is repeat trade at Mira's $3 price with its own acknowledgement line, per the audit's prescription.
3. **The save holds.** The jam state (mission/cash/inventory) was never persisted — a refresh reset it to start/40/0 (repro: second-process boot on the post-delivery storage). It now rides the save.js envelope under a new additive key skidz.jam.v1, written from update() on a change signature (never mid-flow). SW_CACHE bumped 6 -> 7 so returning players receive the fix.

## Gates on the deployed source
boot_test BOOT OK; chromium83_boot_test CHROMIUM83 BOOT OK; sw_guard 937/937; sw_cache PASS; bundle_test 63/63 on the assembled dist; jobs 47 + jobs2 26; dialogue 76+25+24 + UI OK; save_schema 30; wo011_save 9/9; secret_loop 21/21; quests 35; npc_routines 260; merch_zones 48; survival OK. New permanent gate: tools/eileen_run_test.mjs.

## Phase 3 — the journey, walked on the fixed build (developer-side proof)
tools/eileen_run_test.mjs, 12/12 + refresh 3/3, no teleports — ordinary keys, greedy steering:
fresh jam (cash 40, mission start) -> Eileen stands on occupiable ground -> walked spawn->Mira -> mission bowl granted (deliver_soup, soup 1, cash 40) -> second bowl bought ($3; soup 2, cash 37) -> east along Hastings to Main -> south at the corner -> reached Eileen through the formerly blocked approach -> delivery: +$20 exactly (cash 57, soup 1, soup_done) -> extra bowl: +$3 repeat trade (cash 60, soup 0) -> empty hands: $0 -> REFRESH (fresh process, exact captured storage): mission soup_done, cash 60, soup 0. The save held the completion and the payout.

## Live verification
GET /BUNDLE-MANIFEST.txt serves the v17 manifest (Build-Id + inventory match the local assembly); live / byte-identical to dist/index.html (sha256 9e578c9452c08ab3...); live /sw.js byte-identical (be572b48c4c21ee7...); live /js/v1.js byte-identical to the fixed source's bundle copy (656213d63f62ea44...); live /js/config.js byte-identical (SW_CACHE version 7). (/index.html 307-redirects to / under auto-trailing-slash, as in v16.) Final deployment_id 0fa4d08e2f9b461993015731ce130f52.

## Incident during promotion (recorded plainly)
The first v17 script PUT (deployment dc0c5079, 2026-12-05T05:50:56Z) carried an assets manifest whose keys were double-slashed ("//js/v1.js"): the lane regenerated the upload-session manifest and prepended "/" to keys that deploy.py's collect_payload already returns slash-prefixed. Every asset 404'd (root 307 to //) for ~4 minutes, until the corrected session + PUT (deployment 0fa4d08e, 05:55:18Z) restored service as v17. Live verification caught it — the byte checks failed loudly, nothing was declared live on the broken deployment. The v16 deployment remained the rollback throughout and was not needed. Lesson pinned: reuse collect_payload's keys verbatim; never re-prefix.

## Intervention record (operator refinement, Dec 4 22:36 MST)
- Queue jump: the v17 fast lane changed PRIORITY ONLY. Revision pin, scripted run, independent replay and this receipt are all intact, none weakened or replaced.
- Manual carry across a broken Exchange handoff: NONE. No artifact crossed the Exchange during this run; EPIC2's stuck model jobs were not used, drained, or carried. The deploy used the established v16 hybrid route (connector execute + local bucket upload) — the proven surgical release path, not an improvised handoff.
- What this proves: the SURGICAL RELEASE PATH (reproduce -> fix -> gate -> walked journey -> promote -> live-verify, evidence tied to the revision). It does NOT prove convergence: convergence requires a different campaign later closing through the same machinery without Muse shepherding each handoff. That claim remains UNKNOWN.
- The independent repeat (Phase 5) is NOT performed by this lane. Protocol: release/eileen/EILEEN-RUN.md (blind: build ID + ordinary controls + the route only; patch and scripted results withheld).

## Overlaps and known remainders
- EPIC2's frozen packet also targets client/js/v1.js and planned the SW_CACHE 6 -> 7 bump. v17 took 7 first; EPIC2 integration rebases over 809ee0cf and bumps to 8 when it ships.
- Same-class placements found in Phase 1, deliberately NOT fixed here (one journey, one fix): Rita (162402,137499), Uncle Len, Jo also stand on non-occupiable points (stand points 11.3 / 67.9 / 28.3px away). They belong to EPIC2's NPC pass or a follow-up surgical run.
- Secret-layer favors (e.g. eileen-basement) remain session-scoped, as in v16; the persisted slice is the jam settlement state (mission, cash, inventory, IPO). Named, not hidden.

- Rollback: v16 bundle (Build-Id skidz-bundle-v16-0de2d93a99a6; redeploy via the same hybrid route against the v16 dist/manifest, or re-PUT with the v16 completion token in release/deploy-state/cf-completion.json); older fallback = v15 bundle at ~/workspace/skidz-upload/skidz-current.zip.
- Signed: Muse (Eileen run lane)
