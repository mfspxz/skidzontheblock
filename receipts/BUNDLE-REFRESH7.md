# BUNDLE REFRESH v7 + PLAY-HOST SWAP + ITCH ZIP v7 (Finish Lane, Units 1–3)

Date: 2026-11-23 · Builder: Finish Lane subagent · Status:
DONE (Units 1–3). Seventh assembly of the WO-011 offline
bundle — the v6 integrated build plus the CLOSURE CAMPAIGN:
the gap audit's missing verbs wired into the shipped loop
(S6a, receipts/S6A-INTEGRATION.md) and Session One's two
findings fixed (S6b, receipts/S6B-FIXES.md). Unit 2 puts it
on the play host in this same lane; Unit 3 packages the
itch zip. NOT uploaded to itch: the upload remains the
principal's browser step (Turnstile gate).

## Unit 1 — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/`, then
  `find dist -name '*.sig' -delete`, then the exclusion
  `rm -rf dist/.edge-v1-*` (a no-op again — see below).
  Full rebuild, the established copy method under the v5
  exclusion rule, carried verbatim.
- **Build-Id: `skidz-bundle-v7-65f7235c6f9e`**. Derivation,
  stated in dist/BUNDLE-MANIFEST.txt byte-exact:
  `skidz-bundle-v7-` + the first 12 hex of the inventory
  hash, where the inventory hash is sha256 over one
  `<path> <sha256>` line per content file (path relative
  to dist/, '/' separators, lines sorted by path,
  LF-joined, single trailing LF; BUNDLE-MANIFEST.txt,
  *.sig, and the excluded profile paths are not content
  files). Full inventory hash:
  65f7235c6f9eb8f6c2e927fab4eb97538172f9933a2a93201adee22f841c027e.
- **238 content files, 47,621,682 bytes** (+ this manifest:
  239 files on disk). Inventory verified: dist/ is
  byte-identical (sha256) to client/ minus *.sig sidecars
  minus the excluded profile directories (CLIENT_MATCH
  true over the full per-file hash inventory; inventory
  script kept at ~/workspace/skidz-bundle7-scratch/
  inventory.mjs).

## Assembly hygiene (the brief's HEAD rule)

`git status` was checked before assembly. client/ carried
NO uncommitted changes — the only working-tree
modifications were tools/rust/* (Cargo.lock, Cargo.toml,
src/bin/fetch-sro.rs) and an untracked
operator-kit/__pycache__/, none of which are bundle
inputs. The bundle was therefore assembled normally from
the tree, which equals committed HEAD content for
client/. Assembled from HEAD
**27442ef4521397fc3fcb9bf8dbddc2527cac21b8** ("Queue: S6
landed; finish lane (v7 + Session Two) dispatched" — the
closure campaign's commits are in this tree; HEAD moved
one queue commit past S6a's receipt commit 9cd7d70 during
the lane's start, and the tree was re-checked clean for
client/ at assembly).

## THE EXCLUSION — holds by construction

The v5 exclusion rule stands verbatim (no *.sig, no
`.edge-v1-*` anywhere). The five Edge profiles remain
GONE from client/ itself (quarantined + gitignored in
d157d9c): `find client -name '.edge-v1-*'` returns 0;
the assembly's exclusion step removed nothing;
`find dist -name '.edge-v1-*'` returns 0;
`find dist -name '*.sig'` returns 0. The clean count
(238 files / ~47.6 MB) is the expected signature by
construction. A second copy of the same five profiles
exists under incoming/v1-extract/east-van-web/ (not a
bundle input), unchanged.

## Grep proofs INSIDE the bundle (dist/)

- `depotPayout(grossCents)` present at the jobs call site:
  dist/js/jobs.js (1 hit, the call).
- `Math.min(10, state.cash)` ABSENT from dist/js/v1.js
  (0 hits) — the silent-$10 death skim stays out.
- `go and meet yourself` present in dist/js/main.js
  (the F5 stain pointer).
- `setDialogueView` present in dist/js/main.js (2 hits) —
  S5's host glue, carried forward.
- The eat verb's modules ship: `applyEat`/`eatMeal`
  present in dist/js/systems/effects.js and
  dist/js/survival.js.

## Acceptance (Unit 1)

- `node tools/boot_test.mjs` → **BOOT OK** (main.js
  imported, 180 frames pumped; the Merch 404 line is the
  known offline label path).
- `node tools/bundle_test.mjs` → **BUNDLE OK: 63/63** —
  BOOT OK from the bundle, weather OFFLINE MODEL, transit
  SIMULATED label, the U-025 offline chain composed from
  bundle modules, population + derived-zone smokes from
  the bundle, store/episodes behaviour from the bundle.
- `node tools/integration_acceptance.mjs` against this
  tree → **INTEGRATION ACCEPTANCE: 10/10 items PASS** —
  including (f2) HUD shown == governor fold, (f3) death
  cash delta fully receipted, unexplained 0¢, (f4) stain
  pointer drawn, (g) perf_composed dry 1.187 ms vs the
  16.70 ms frame budget.
- `node tools/integration_closure_test.mjs` against this
  tree → **21 checks, 0 failures** — the closure proof:
  T2-path promotion, a checked dealer buy, a stall serve
  with fold+purse exact, the pool bridge receipted, a
  dealing act observed, a witness report landing as a
  LAW −10 receipt, the fairy phone + battery, the eat
  verb (fullness rises), and death by bus with the stain
  carrying cause 'bus'.

## Unit 2 — PLAY-HOST SWAP: play.cutecity.cc now serves v7

- Deploy: `python3 ~/workspace/skidz-play-host/deploy.py
  --payload ~/workspace/skidzontheblock/dist` → 37 files
  uploaded (the session re-uploads only changed hashes —
  the closure delta plus the new manifest); worker
  script deployed; custom domain play.cutecity.cc
  re-asserted (binding
  b6f6dc739593129a3d53af2264d3c59a5824da58, enabled).
  DEPLOY_DONE.
- verify.py result: **VERIFY_OK** — `/` and `/index.html`
  HTTP 200, identical to dist after stripping the zone's
  Cloudflare Web Analytics beacon (the documented
  behaviour); `/js/main.js`, `/data/corners.json`,
  `/data/manual-index.json` HTTP 200 **byte-identical**
  (sha256 equal to the dist copies); exclusion check
  `/.edge-v1-test/Local State` → HTTP 404.
- Cache-busted decider (the brief's named decider, run
  regardless): `curl -s
  "https://play.cutecity.cc/BUNDLE-MANIFEST.txt?cb=<random>"
  -H "Cache-Control: no-cache"` serves **Build-Id:
  skidz-bundle-v7-65f7235c6f9e**; a cache-busted fetch of
  /js/main.js returns sha256
  **b02ad5d51f7de06ef6500d176aecab82df4db328f236091d1f0c21502ea00a10**,
  byte-identical to dist/js/main.js on disk. The host is
  on v7, proven at the manifest, not just the module.
- Honest boundary (the play-host lane's own, restated):
  byte equality proves the served game IS bundle v7; the
  bundle's boot proof is bundle_test's 63/63 above; no
  human playtest was done by this unit (Session Two, this
  lane's Unit 4, is the headless session against v7).

## Unit 3 — ITCH ZIP v7

- Path: ~/workspace/skidz-upload/skidz-current.zip
- **27,528,835 bytes · sha256
  b47bb937c0531e93f2963092823ecb79243249e6cdda3774cdd7dc45cbfafcce**
- 255 entries (239 files + 16 directory entries),
  47,626,287 bytes uncompressed — the v7 dist tree as-is
  (238 content files + BUNDLE-MANIFEST.txt), index.html
  at the zip root.
- Source bundle: **Build-Id `skidz-bundle-v7-65f7235c6f9e`**
  (this receipt, Unit 1) — the closure build, assembled
  from HEAD 27442ef4521397fc3fcb9bf8dbddc2527cac21b8.
- Replaced: the v6 zip (27,355,808 bytes, Build-Id
  skidz-bundle-v6-9c44c8ab9246).

Verification (against the written zip, not the staging):

- Root listing: index.html at the top level, alongside
  BUNDLE-MANIFEST.txt, js/, data/, assets/.
- Zero *.sig entries; zero `.edge-v1-*` entries — the
  exclusion rule holds inside the zip.
- CRC: `testzip` over all 255 entries → no bad entry.
- The zipped BUNDLE-MANIFEST.txt reads Build-Id
  skidz-bundle-v7-65f7235c6f9e — the zip carries the v7
  stamp inside itself.
- Bundle gates behind this zip (Unit 1, same lane):
  bundle_test 63/63; integration acceptance 10/10;
  integration_closure 21/21.

Boundary: packaged and verified on disk only. Nothing
was uploaded, published, or changed on itch.io; the
upload fires when the principal makes the login
checkbox click and a fresh browser task takes this zip
up.

## Chance doctrine

No randomness touched. The bundle is a byte copy under
the stated exclusions; the swap re-uploads changed
hashes only; every smoke deals from fixed inputs.
