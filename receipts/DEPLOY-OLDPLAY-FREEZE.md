# DEPLOY-OLDPLAY-FREEZE — v19 frozen to oldplay.cutecity.cc

- Frozen: 2026-12-05 (operator order in main chat ~13:04 MST: "FREEZE of current skidzontheblock make it oldplay.cutecity.cc right now").
- What is frozen: the current live build, v19 — Build-Id `skidz-bundle-v19-01fcb86907`, Inventory-Sha256 `01fcb8690763d2ca15ae69302421415935c60d464405d76bcde6db0abd04e0ca`.
- Source: branch `defect-fix-minimap-scale`, freeze commit `c1bb68da` (fix `0e9a9902`), the same source as DEPLOY-V19 (deployment `aa490de4cc094f96b9c504bfa3a8f016` on play.cutecity.cc).
- Exact-bits proof: `collect_payload` over this worktree's `dist/` reproduces the v19 session manifest exactly — 625 entries, every hash and size identical to `release/deploy-state/cf-args-session-v19.json`. The payload deployed to oldplay is that manifest, no file added, removed, or altered.

## Deployment

- New Worker script `skidz-oldplay` (play's `skidz-play` was not touched), deployment id `db37bd4ecc5a4cccbef04f01c7a08811`. Same worker code as skidz-play (minimal ASSETS host, `worker.js` verbatim), compatibility_date 2025-01-01, ASSETS binding, html_handling auto-trailing-slash.
- Route: the proven v19 hybrid route — assets-upload-session opened via the Cloudflare connector execute (`cf-args-session-oldplay.json` / `cf-session-out-oldplay.json`); 612 of 625 assets required upload (13 already held account-wide), uploaded in 9 buckets via `skidz-play-host/deploy.py`'s `upload_bucket_chunk` under the session JWT (all HTTP 202, final chunk 201, completion JWT in `cf-completion-oldplay.json`); script PUT via the connector execute (`cf-args-script-oldplay.json` / `cf-script-out-oldplay.json`); domain bind via the connector execute (`cf-args-domain-oldplay.json` / `cf-domain-out-oldplay.json`).
- Domain: `oldplay.cutecity.cc` → service `skidz-oldplay`, environment production, zone cutecity.cc (domain id `e9b6c5605cae65e0fab73b5dd4e76c4c88d3af67`, cert `de5eb05b-b1e9-4e9f-85af-7223668574aa`).
- Note: deploy.py's direct-API session path (vault surrogate credential) returns 401 — that credential is the known-rejected Cloudflare token; the connector route above is the working path, same as v19.
- play.cutecity.cc: NOT touched. No PUT to `skidz-play`, no domain change.

## Live verification (2026-12-05, minutes after deploy)

- `GET https://oldplay.cutecity.cc/` → HTTP 200.
- Byte-identity vs dist (sha256, served == local): `/BUNDLE-MANIFEST.txt` `3ec9371f…`, `/js/config.js` `2ff9c01e…`, `/js/ui.js` `c42f3e09…`, `/js/v1-entities.js` `b1ae07a9…` — all identical, and identical to the hashes recorded in DEPLOY-V19 for play.
- Served `/js/config.js` carries the string `skidz-bundle-v19-01fcb86907`.
- `/index.html` → HTTP 307 (auto-trailing-slash, same as play's config).
- play.cutecity.cc re-checked after the freeze: still serves `skidz-bundle-v19-01fcb86907`, unchanged.
- Headless boot check: NOT run against the live hostname — this VM's headless Chromium cannot tunnel the estate egress proxy without the local CONNECT relay used by the Odin/map rigs, so it is not cheap here. The served bytes are byte-identical to the dist that passed BOOT OK + CHROMIUM83 BOOT OK + the full v19 gate suite at freeze time (see DEPLOY-V19), so the boot verdict carries over by byte identity.

## Rollback / unfreeze

Delete the Workers domain `oldplay.cutecity.cc` and the script `skidz-oldplay`; play is unaffected by construction (separate script, separate asset namespace session).

— Muse (FREEZE lane)
