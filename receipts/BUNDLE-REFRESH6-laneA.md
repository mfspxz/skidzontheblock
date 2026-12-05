# BUNDLE REFRESH v6 + PLAY-HOST SWAP (Lane A, Wave 25, Units 1–2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE (both units).
Sixth assembly of the WO-011 offline bundle (Waves 5/7/11/13/17/23:
receipts/WO-011-bundle-laneA.md, BUNDLE-REFRESH, BUNDLE-REFRESH2,
BUNDLE-REFRESH3, BUNDLE-REFRESH4, BUNDLE-REFRESH5) — the v5
integrated build plus Integration micro-stream S5: the U-045
dialogue box is now driven by the host in the shipped loop.
This is tonight's playable build, and Unit 2 puts it on the
play host in this same wave. NOT uploaded to itch: the upload
remains the principal's browser step (Turnstile gate); Unit 3
packages the zip from this tree (receipts/ITCH-ZIP6-laneA.md).

## Unit 1 — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/`, then
  `find dist -name '*.sig' -delete`, then the exclusion
  `rm -rf dist/.edge-v1-*` (a no-op this wave — see below).
  Full rebuild, the established copy method under the v5
  exclusion rule, carried verbatim.
- **Build-Id: `skidz-bundle-v6-9c44c8ab9246`**. Derivation,
  stated in dist/BUNDLE-MANIFEST.txt byte-exact: `skidz-bundle-v6-`
  + the first 12 hex of the inventory hash, where the inventory
  hash is sha256 over one `<path> <sha256>` line per content
  file (path relative to dist/, '/' separators, lines sorted
  by path, LF-joined, single trailing LF; BUNDLE-MANIFEST.txt,
  *.sig, and the excluded profile paths are not content files).
  Full inventory hash:
  9c44c8ab9246e9613275ce10503d65a1d6e9b864860af0ada2237175d0a58c8f.
- **229 content files, 47,192,429 bytes** (+ this manifest:
  230 files on disk). Inventory verified: dist/ is
  byte-identical (sha256) to client/ minus *.sig sidecars
  minus the excluded profile directories (CLIENT_MATCH true
  over the full per-file hash inventory).

## Assembly hygiene (the brief's HEAD rule)

`git status` was checked before assembly. client/ carried NO
uncommitted changes — the only working-tree modifications were
FACTORY-QUEUE.md, tools/rust/* (Cargo.lock, Cargo.toml,
src/bin/fetch-sro.rs) and an untracked operator-kit/__pycache__/ ,
none of which are bundle inputs. The bundle was therefore
assembled normally from the tree, which equals committed HEAD
content for client/. Assembled from HEAD
**b0b1594fe4683747e0c6b7d267bf402ee259329e** ("Queue: S5 done;
A25 dispatched" — S5's three chunks and Lane D's manual v3.0
are in this tree).

## THE EXCLUSION — now holds by construction

The v5 exclusion rule stands verbatim (no *.sig, no
`.edge-v1-*` anywhere, no other browser-profile directories).
What changed since v5: the five Edge profiles are GONE from
client/ itself — quarantined out of the tree and gitignored
in commit d157d9c. `find client -name '.edge-v1-*'` returns 0;
the assembly's `rm -rf dist/.edge-v1-*` step removed nothing;
`find dist -name '.edge-v1-*'` returns 0. The clean count
(229 files / ~47.2 MB) is therefore the expected signature by
construction, not a filtered one — nowhere near the ~1,500-file
failure signature the brief names. A second copy of the same
five profiles exists under incoming/v1-extract/east-van-web/
(not a bundle input), unchanged.

## Grep proofs INSIDE the bundle (dist/)

- `depotPayout(grossCents)` present at the jobs call site:
  dist/js/jobs.js:452 — `const split = depotPayout(grossCents);`
- `depotPayoutPlaceholder(` absent at the call site: zero
  invocations anywhere in dist/js/; the only remaining
  occurrence is the export definition itself (jobs.js:134,
  retained per Stream 1's brief scope).
- `Math.min(10, state.cash)` ABSENT from dist/js/v1.js — the
  silent-$10 death skim (Session Zero F4) is not in this build.
- `go and meet yourself` present in dist/js/main.js (the F5
  stain pointer: "Your stain waits at (x, y) — go and meet
  yourself.").
- NEW IN v6: `setDialogueView` present in dist/js/main.js
  (2 hits) — S5's host glue drives the U-045 dialogue box
  from the shipped loop in this bundle.
- `find dist -name '.edge-v1-*'` → 0; `find dist -name '*.sig'`
  → 0.

## Acceptance (Unit 1)

- `node tools/bundle_test.mjs` → **BUNDLE OK: 63/63** — BOOT
  OK from the bundle, weather OFFLINE MODEL, transit SIMULATED
  label, the U-025 offline chain composed from bundle modules,
  population + derived-zone smokes from the bundle, store/
  episodes behaviour from the bundle. No bundle_test.mjs
  edits this wave (v5's two in-place supersessions stand).
- `node tools/integration_acceptance.mjs` against this tree →
  **INTEGRATION ACCEPTANCE: 10/10 items PASS** — (a)
  entities_update 12/12, (b) stale_traffic 10/10, (c)
  full_life 46/46, (d) full_life_live 119/119, (e) boot OK,
  (f1) night rollover + dawn settlement, (f2) HUD shown ==
  governor fold (360¢), (f3) death cash delta fully receipted,
  unexplained 0¢, (f4) stain pointer drawn ("go and meet
  yourself"), (g) perf_composed dry 1.358 ms vs the 16.70 ms
  frame budget (harness load 14.25; the PERF5 delta is load,
  reported by the pack itself).

## Unit 2 — PLAY-HOST SWAP: play.cutecity.cc now serves v6

- Deploy: `python3 ~/workspace/skidz-play-host/deploy.py
  --payload ~/workspace/skidzontheblock/dist` → payload
  manifest 230 files / 47,196,337 bytes; assets session
  HTTP 200; 2 changed assets uploaded (the session re-uploads
  only changed hashes — the S5-era main.js delta and the new
  manifest); worker script deployed; custom domain
  play.cutecity.cc re-asserted (binding
  b6f6dc739593129a3d53af2264d3c59a5824da58, enabled).
  DEPLOY_DONE.
- verify.py result (honestly labelled): **VERIFY_OK** — `/`
  and `/index.html` HTTP 200, identical to dist after
  stripping the zone's Cloudflare Web Analytics beacon (the
  documented v4/v5 behaviour); `/js/main.js`,
  `/data/corners.json`, `/data/manual-index.json` HTTP 200
  **byte-identical** (sha256 equal to the dist copies);
  exclusion check `/.edge-v1-test/Local State` → HTTP 404.
  The proxy-cache trap the brief warns about did NOT fire in
  verify.py this run — its main.js read already carried the
  new hash.
- Cache-busted decider (the brief's named decider, run
  regardless): `curl -s
  "https://play.cutecity.cc/js/main.js?cb=<random>"
  -H "Cache-Control: no-cache"` → sha256
  **4f05f466282c0a13b945075d8b5c3dc0f24d2612915de9bb534cc9d6ad698226**,
  byte-identical to dist/js/main.js on disk. Live
  `/BUNDLE-MANIFEST.txt` (cache-busted) serves
  **Build-Id: skidz-bundle-v6-9c44c8ab9246** — the host is on
  v6, proven at the manifest, not just the module.
- Honest boundary (the play-host lane's own, restated): byte
  equality proves the served game IS bundle v6; the bundle's
  boot proof is bundle_test's 63/63 above; no human playtest
  was done by this lane.

## G4 manual section (draft, for the docs/manual owner)

§BUNDLE (addendum). v6 is v5's integrated game with the
dialogue box wired into the host: conversations now render
in the spray-paint box the U-045 unit built, choices land on
the same handler the number keys use, and the offline state
is labelled on the box itself. The packing discipline is
unchanged — a hash-stamped copy of the client tree under two
exclusions — except the exclusions now hold by construction:
the browser profiles that v5 had to leave behind at the
packing step have been taken out of the source tree entirely
(quarantined, gitignored), so there is nothing left to
exclude. The same build was swapped onto the play host in
the same wave and proven live three ways: the verifier's
byte comparisons, a cache-busted fetch of the main module,
and the build id served from the live manifest. ELI25: same
suitcase, same packing list — but the filing cabinet isn't
in the closet anymore, and the case on the shelf downtown
has this trip's number stamped on it.

## Chance doctrine

No randomness touched. The bundle is a byte copy under the
stated exclusions; the swap re-uploads changed hashes only;
every smoke deals from fixed inputs.
