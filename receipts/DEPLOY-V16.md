# DEPLOY-V16 — release closure (passes 140-146 + A52/Chromium 83 fix)
- Deployed: 2026-12-04 (operator order "Push it to play.cutecity.cc so I can test it")
- Build-Id: skidz-bundle-v16-0de2d93a99a6
- Inventory-Sha256: 0de2d93a99a6d4b21e946af00bac0cef182d82477b3d1acf93380c14ccd72f1e (624 content files)
- Source: branch release-v16 @ 97f52fe4 (base 746085b = v15 source; merged main through 28bbf03; A52 fix 75f2175; freeze 97f52fe4)
- Deploy route: deploy.py's flow, hybrid — assets-upload-session + script PUT + domain bind via the Cloudflare connector execute (deploy.py's vault-surrogate credential is sandbox-blocked, proven 403); asset buckets uploaded locally under the session JWT (deploy.py upload_bucket_chunk, unmodified). All 625 assets uploaded (final chunk HTTP 201); script PUT success; domain bind success.
- Live verification: GET /BUNDLE-MANIFEST.txt serves the v16 manifest (Build-Id + inventory match local assembly); live / byte-identical to dist/index.html (sha256 9e578c9452c08ab3...); live /sw.js byte-identical to dist/sw.js (be572b48c4c21ee7...); live /js/config.js SW_CACHE version: 6. NOTE: skidz-play-host/verify.py compares against its default payload (the old v15 dist) and therefore reports MISMATCH vs v15 — expected post-upgrade; the byte checks above were run against the v16 dist directly.
- Gates on the deployed source: boot_test BOOT OK; chromium83_boot_test CHROMIUM83 BOOT OK (unpatched control BOOT FAIL v1-entities.js:1295); sw_guard 934/934; sw_cache PASS; bundle_test 63/63 on the assembled dist; jobs 47 + jobs2 26; dialogue 76+25+24 + UI OK; save_schema 30; wo011_save 9/9.
- Rollback: immediate = v15 bundle (Build-Id skidz-bundle-v15-de6b534b1306, preserved at ~/workspace/skidz-upload/skidz-current.zip; redeploy via deploy.py --payload <v15 bundle dir>); older fallback = v14 (~/workspace/skidz-upload/skidz-v14.zip).
- Signed: Muse (release-closure lane, main chat)
