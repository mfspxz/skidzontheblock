# BUNDLE REFRESH (Lane A, Wave 7, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Refresh of the WO-011 offline bundle (Wave 5 assembly:
receipts/WO-011-bundle-laneA.md) against the current tree —
the art pass (WO-X06), the coordinator's map.js dwell fix,
and Lane C wave 7 (U-029 + curated hauntings) have landed
since. NOT published: the itch page update remains the
principal's gate; nothing was uploaded anywhere.

## Built — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/` then
  `find dist -name '*.sig' -delete`. Full rebuild rather
  than an overlay copy, so removals would land too (there
  were none — see delta).
- Inventory verified by sha256: the new dist/ file list and
  hashes are IDENTICAL to client/ minus .sig sidecars —
  1,515 content files, 112,964,240 bytes.
- dist/BUNDLE-MANIFEST.txt rewritten with the new
  provenance, counts, and delta pointer.
- dist/ is gitignored, so the bundle is an on-disk
  deliverable; this unit's commit carries the extended test
  and this receipt. The snapshot is of the working tree as
  it stood at assembly (see the sync/haunting note below).

## Inventory delta vs the Wave 5 bundle

Computed by sha256 over both trees before reassembly
(Wave 5 bundle: 1,512 content files + manifest,
112,903,881 content bytes → Wave 7: 1,515 + manifest,
112,964,240 bytes; +60,359 bytes).

ADDED (3):
- data/hauntings-curated.json — Lane C wave 7 (commit
  8ede7d5). The file this refresh was briefed to carry:
  the shipped haunt layer now rides in the bundle.
- js/systems/haunting.js, js/systems/sync.js — Lane B's
  WO-103 / WO-102 client surfaces. Present in the working
  tree at assembly time (uncommitted, Lane B in flight);
  the bundle snapshots the working tree, the same rule
  Wave 5 applied to Lane C's then-uncommitted corners
  files. Named here so the provenance is exact.

CHANGED (8):
- js/ui.js, js/juice.js — WO-X06 art pass (commit 38d8b65).
- js/map.js — the live-bus dwell fix (commit b9f4efc).
- js/stain.js, js/credits.js — curated haunt layer +
  credits wall re-cut (commit 8ede7d5).
- js/minigames.js, js/npc.js, js/v1-corners.js — U-026/
  U-028/U-029 zone encounters family (Lane C waves 6–7).

REMOVED (0).

## Acceptance — tools/bundle_test.mjs, 19/19 PASS (two runs)

Same harness and assertion contract as Wave 5 (local static
server over dist/, fetch gated: externals recorded and
rejected, labelled fallbacks asserted verbatim). All 15
Wave 5 checks still pass unchanged — BOOT OK from the
bundle (240 frames), weather 'OFFLINE MODEL', transit
'SIMULATED TRANSIT — repeater: unreachable', attempt log
exactly 3 fetches (1 local-http rag issue, 2 external-
blocked), no outside reads, no 404s.

Extended with 4 curated-hauntings checks, all PASS:
- dist/data/hauntings-curated.json exists in the bundle.
- The file parses; 6 stains, every one curated: true with
  a named source.
- The BUNDLE's stain.js loads the layer offline:
  curatedHauntings() returns the 6 records, isCurated()
  true for each — the JSON is an ES import, no fetch, so
  the network gate never sees it.
- The ghost sampler draws the shipped haunts from the
  bundle: sampleGhosts(includeCurated: true) against an
  empty store returns pigeon-park's 3 curated ghosts,
  each flagged curated with its source.

Not emulated (unchanged from Wave 5): a real browser's
service-worker runtime; sw.js's in-browser behaviour is
U-018's own acceptance (sw_cache_test 14/14, Lane D).

## Verification

- `node tools/bundle_test.mjs` → BUNDLE OK: 19/19 (×2 runs).
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after reassembly.

## Chance doctrine

No randomness touched. The bundle is a byte copy; the new
checks use a fixed rng (0.5) like the rest of the harness.
