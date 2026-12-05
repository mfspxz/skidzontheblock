# DEPLOY-V14 — phone playtest batch integration bundle, LIVE

**Build-Id: `skidz-bundle-v14-47d2eb7ac65d`**
Inventory-Sha256: `47d2eb7ac65d359a49ae58f8d42ac665950d651e24d042953697005dd73cea5e`
Assembled from HEAD **95a4fc3** (PLAYTEST-JOURNAL-FIX). Live at
https://play.cutecity.cc/ — supersedes v13.1 (`skidz-bundle-v13.1-bdc2e00476f9`).

## What shipped

Everything in-tree at HEAD: ART-027..061 bespoke building portraits
(registry 48 footprints), F-13 explorer fix, F-15 budget fix, F-16
Carter-Cotton wall fix, jobs dials fix (walkPxPerSec 44.44), F-02
traffic fix (vehicles deal/wrap on their own road's extent), the six
phone-playtest lanes from Zack's 2026-11-24 live report — NPC density
(`Entities.drawWorld` wired: traffic, pedicabs, PIGGY patrol cars and
202 legacy street people now draw; four census layers added to
drawPopulation), HUD readability (dead `#hud-bar` removed, display-fit
text boost, minimap 264×172, STAT_CODING), popups (dead DOM `#prompt`
removed, FIFO notice queue), mobile controls (labelled 3×3 touch
cluster incl. RUN sprint, canvas tap coordinate fix, chat numbers
pickable), journal (open path pinned by regression suite; touch PAUSE
door), camera/roads (view dial 960×540 → 1200×675) — stub-family
closure, and SOUNDTRACK REMOVAL: the bundle is silent on the music
channel (SFX + voice untouched; SW_CACHE.version 4 drops the v3 cache
and its precached music for returning players). The replacement track
waits on the Runway MCP connection; the deploy was not held for it.

## Gate (on HEAD 95a4fc3, clean git-archive tree)

- Boot: **BOOT OK** (180 frames).
- Full suite sweep: **187/187 green.** First pass 182 green + 5
  explained, every one re-run green: bundle_test 63/63 against this
  assembled dist; credits_test 91/91 (first-pass fail was the scratch
  tree's missing proof-ledger path); port_test 52/52 (first-pass fail
  was the sweep's 180 s timeout under contention); zone_derivation
  42/42 (first-pass fail was the scratch tree's missing build-corners
  binary, present in the repo); transit_live **OK on re-run** after
  one red on its live-feed rider check ("rider ends at stop B") —
  live-feed variance, the transit owner's, exactly the tolerated
  class; the re-run passed that same check.

## Assembly

`rm -rf dist && cp -a client/. dist/`, `*.sig` deleted, `.edge-v1-*`
excluded (0 present by construction) — 486 content files, 182 MB.
Assembled in a git-archive extraction of HEAD so no working-tree dirt
rides in; the tested dist was then installed at
`~/workspace/skidzontheblock/dist` and its inventory hash recomputed
there: identical. Markers verified in the bundle: `playMusic` count 0
in js/audio.js, `viewWidthPx: 1200` in js/map.js, STAT_CODING in
js/ui.js, f-morgan / wing-sang / chinese-benevolent-association /
europe-hotel-annex / carrall-station portrait assets present,
SW_CACHE.version 4. Full text: dist/BUNDLE-MANIFEST.txt.

## Deploy + live proof

- `deploy.py --payload ~/workspace/skidzontheblock/dist` →
  **DEPLOY_DONE** (script success=True, custom domain play.cutecity.cc
  bound, HTTP 200).
- `verify.py` → **VERIFY_OK**: /, /index.html identical after the
  zone's CF beacon strip; /js/main.js, /data/corners.json,
  /data/manual-index.json byte-identical; .edge exclusion 404.
- Decider (cache-busted fetch): live `/BUNDLE-MANIFEST.txt` serves
  **Build-Id skidz-bundle-v14-47d2eb7ac65d**; live `/js/audio.js`
  carries 0 `playMusic`; live CBA portrait asset answers HTTP 200.

## Itch zip

`~/workspace/skidz-upload/skidz-current.zip` refreshed from the new
dist (487 files, 164,506,081 bytes, v14 manifest inside). The v13.1
zip is preserved alongside as `skidz-v13.1.zip`. Upload NOT attempted
— it still waits on Zack's Turnstile click.

## Watch item (NPC lane, recorded not blocking)

perf_probe on this tree (headless, JS-side cost only, stub ctx,
boot/menu state): whole frame 14.548 ms vs the 16.70 ms budget;
v1.draw 0.960 ms vs 3.00 ms budget; residual (v1.update + main glue)
11.664 ms. No real-device raster timing was taken — phone-frame perf
of the added unculled draw passes remains a watch item for the next
embodied playtest wave.

## Verification boundary

**OPERATIONALLY-VERIFIED for the bundle as served** (deploy +
verify.py + cache-busted live manifest/audio/asset fetches, above).
The in-tree fixes carry their own TEST-VERIFIED boundaries from their
lanes; embodied re-probes of F-02/F-13 and the journal/controls fixes
against this live build belong to the next playtest wave. ART-062
(Walton Residence) was still in flight at assembly and is NOT in this
bundle; it ships with the next one.
