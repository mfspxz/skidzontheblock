# BUNDLE REFRESH v8 + §4b HARDENING + REGRESSION REFRESH 8 (Finish-2 Lane, Units 1–3)

Date: 2026-11-23 · Builder: Finish-2 Lane subagent · Status:
DONE (Units 1–3). Verification boundary: **TEST-VERIFIED**
(headless suites + the play-host byte proofs below; no
human playtest in this lane).

## Unit 1 — §4b HARDENING (tools/integration_closure_test.mjs)

**Defect (reproduced, named before this lane):**
integration_closure's §4b — the witnessed-act → travelling
report → LAW receipt check — failed intermittently
(`travelling=0`, suite 19/21) depending on the real hour's
dealt cast. Wave-3 proved it identical on the pre-Wave-3
tree (commit 946de37 comparison run), i.e. the suite's own
staging, not the product: §4b staged a violence swing
against whatever reporting civilian the REAL hour's census
happened to deal, and at some hours the block is empty of
witnesses (Session Two F2).

**Fix (commit 7934ec4, test-side only — no product code
touched):** §4b re-staged the Wave-3 way
(wave3_cast_stock_test.mjs's pattern):

- The wall clock the loop reads is stubbed BEFORE boot to
  a dealt hour — 20:00 America/Vancouver, when the stall
  crowd stands — via the same `msForVancouver` +
  `Date.now` override Wave-3 uses. The real run hour is
  no longer an input to the suite.
- The reporting witness is the dealt stall cast's SECURITY
  passer-by (reaction table: SECURITY + dealing → report),
  asserted present in the live census at the dealt hour.
- The act is the loop's own serve at the stall. The claim
  is unchanged in strength: a dealing act observed → a
  report travels → a LAW −10 governor receipt lands,
  sourced `witness-report` — now tracked by the act's own
  id from travelling to landed, against baselines, so
  §3's serve (same cast, same hour) cannot lend §4b its
  report.

**Staging lessons the re-stage exposed (diagnosed, not
papered over):** a stall serve is harder to stage than
the old swing, for three product-true reasons —
(1) `loopServe` bags catalog product at the boundary only
when the player's hands are EMPTY, so §3's catalog
fallback cannot stage a second serve; (2) the jam
engine's `serveNext` addresses the queue's FIRST waiting
order and a wrong-product serve registers no act at all;
(3) 'weed' has NO supply path into holdings (dealers deal
side/down/rock; the catalog converts green_label→side and
black_market→down/rock only) — a weed-headed queue cannot
be served, and the staging passes it by, named. The final
staging is Wave-3's own: the jam queue is dealt per seed,
so the search over `initJam` seeds is a search over dealt
queues for a head order the player can supply into
holdings (held bag, or a catalog conversion), served at
once. §4a (dealer commit observed) is unchanged.

**Proof:** integration_closure **21/21 on 3 consecutive
runs** (20:05:16 / 20:05:20 / 20:05:23 UTC) — the stub
makes the real hour a non-input, which is the
determinism mechanism — and the full gate's
integration_closure line green (below).

## Unit 2 — BUNDLE v8

- Assembly: `rm -rf dist && cp -a client/. dist/`, then
  `find dist -name '*.sig' -delete`, then the exclusion
  `rm -rf dist/.edge-v1-*` (a no-op — the profiles are
  gone from client/ itself; `find client -name
  '.edge-v1-*'` = 0, `find dist -name '*.sig'` = 0).
- **Build-Id: `skidz-bundle-v8-14c3c9b54b8b`**, assembled
  from HEAD **6ede58374ef602be2a0d1fae88f7430c870f8034**
  (client/ clean at assembly — the only working-tree
  modifications were tools/rust/* and an untracked
  operator-kit/__pycache__/, neither a bundle input).
  Inventory hash
  14c3c9b54b8b011f179ec8960c371d409f1635bfadc72e692a7b6222cf701e13
  (derivation stated byte-exact in dist/BUNDLE-MANIFEST.txt).
- **238 content files, 47,638,273 bytes** (+ manifest:
  239 files on disk). Inventory-verified byte-identical
  to client/ minus *.sig/profiles (CLIENT_MATCH true;
  inventory script kept at
  ~/workspace/skidz-bundle8-scratch/inventory.mjs).
- Grep proofs inside the bundle: `depotPayout(grossCents)`
  at dist/js/jobs.js (1 hit, the call);
  `Math.min(10, state.cash)` absent from dist/js/v1.js;
  `go and meet yourself` in dist/js/main.js;
  `setDialogueView` in dist/js/main.js (2 hits);
  `stallCrowds` in dist/data/npc-routines.json;
  `export const PRODUCT_STOCK` absent from
  dist/js/v1-merch.js (one comment still names the old
  table — the table itself is gone); sleep dial
  `sweepDetectionPerHour: 5.6` in dist/js/sleep.js.
- Gates against the bundle/tree: **BOOT OK**;
  **bundle_test 63/63**; **integration_acceptance 10/10**;
  **integration_closure 21/21** (§4b hardened);
  **wave3_cast_stock 40/40**.

### Play-host swap — play.cutecity.cc now serves v8

- Deploy: `python3 ~/workspace/skidz-play-host/deploy.py
  --payload ~/workspace/skidzontheblock/dist` →
  DEPLOY_DONE; custom domain play.cutecity.cc re-asserted
  (binding b6f6dc739593129a3d53af2264d3c59a5824da58,
  enabled).
- verify.py: **VERIFY_OK** — `/` and `/index.html`
  identical after stripping the zone's CF beacon;
  `/js/main.js`, `/data/corners.json`,
  `/data/manual-index.json` byte-identical (sha256);
  exclusion check `/.edge-v1-test/Local State` → 404.
- Cache-busted decider: live `/BUNDLE-MANIFEST.txt`
  serves **Build-Id skidz-bundle-v8-14c3c9b54b8b**; a
  cache-busted fetch of /js/main.js returns sha256
  bf3e073d4360354dec2c375a9ec9d62a52415c7ee8de303e2f8d41cc68737c73,
  byte-identical to dist/js/main.js on disk.
- Honest boundary: byte equality proves the served game
  IS bundle v8; the bundle's boot proof is bundle_test's
  63/63 above; no human playtest was done by this unit.

### Itch zip v8

- Path: ~/workspace/skidz-upload/skidz-current.zip
  (replaced the v7 zip).
- **27,522,922 bytes · sha256
  781defc6838500a5a3c657df6a62f9cc4da09fc20add611a7c5a901e05da1ed0**
- 239 entries (the v8 dist files), 47,642,700 bytes
  uncompressed, index.html at the zip root, zero *.sig
  entries, zero `.edge-v1-*` entries, CRC testzip clean,
  the zipped BUNDLE-MANIFEST.txt reads Build-Id
  skidz-bundle-v8-14c3c9b54b8b.
- Boundary: packaged and verified on disk only. Nothing
  was uploaded to itch.io; the upload remains the
  principal's Turnstile step, now carrying the v8 zip.

## Unit 3 — REGRESSION REFRESH 8

- Manifest (tools/replay_regression.mjs, commit 6ede583):
  `wave3_cast_stock_test.mjs` confirmed in the committed
  set — Wave-3 listed it as it landed (105 suites); the
  Refresh-8 header note records the confirmation and the
  §4b-hardened integration_closure listing. The manifest
  guard in the gate run itself verifies manifest == the
  tools/ test set (105 suites on disk).
- **Full gate (replay_regression), run once, exit 0:
  105/105 suites, 4852/4852 checks, ALL PASS** — up from
  Wave-3's 104/105 (4850/4852), the delta being exactly
  integration_closure's two §4b checks.
- Named lines, reported whole:
  - `integration_closure_test.mjs` **PASS 21/21** (in the
    gate, at the real hour — the §4b hardening holding
    outside its own runs).
  - `wave3_cast_stock_test.mjs` **PASS 40/40**.
  - `transit_live_test.mjs` **PASS 28/28, as-run.** This
    suite reads the live TransLink repeater; it has
    failed intermittently in past gates (one of Wave-3's
    three gate runs). It passed this run. That is a
    statement about this run, not a standing guarantee
    about the live feed.

## Commits

- `7934ec4` Unit 1 — §4b hardening (test-side)
- `6ede583` Unit 3 — Regression Refresh 8 manifest note
- This receipt's commit (Units 2+3 record; dist/ itself
  is gitignored, the zip lives in ~/workspace/skidz-upload/)

All deliverables Ed25519-signed via `pl wsign` (manifest:
~/workspace/proof-ledger/signatures/manifest.jsonl).

## Chance doctrine

No randomness touched. The clock stub and the dealt-queue
seed search are the codebase's own dealt, face-up inputs
(the Wave-3 pattern); the bundle is a byte copy under the
stated exclusions; the swap re-uploads changed hashes
only.
