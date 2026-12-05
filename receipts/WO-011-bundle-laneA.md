# WO-011 OFFLINE BUNDLE ASSEMBLY (Lane A, Wave 5, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The bundle build slice of WO-011, against the readiness
audit in receipts/WO-011-readiness-laneB.md. NOT published:
the itch page update is the principal's gate, per brief —
nothing was uploaded anywhere.

## Built — dist/ at repo root

- Assembly: `cp -a client/. dist/` then
  `find dist -name '*.sig' -delete` (signature sidecars are
  not playable content). Inventory verified by diff: dist/
  file list is IDENTICAL to client/ minus the .sig files —
  1,513 files, 112,903,881 bytes (~111 MB, mostly the
  baseline's audio/assets).
- Service worker: PRESENT. Lane D's U-018 already landed in
  the tree (commit 5f1f887 — config-stamped caches, stale
  weather served offline with true age labelled), so
  dist/sw.js is the U-018 worker, not the baseline shell.
  The brief's assemble-without-it fallback was not needed.
- dist/BUNDLE-MANIFEST.txt records the assembly command,
  timestamp, file count, and this provenance.
- dist/ is gitignored (repo .gitignore), so the bundle is an
  on-disk deliverable; this unit's commit carries the test
  and this receipt. The bundle snapshot is of the working
  tree as it stood at assembly — including Lane C's
  then-uncommitted corners files (client/data/corners.json,
  client/js/v1-corners.js), which are client content.

## Acceptance — tools/bundle_test.mjs, 15/15 PASS (two runs)

Harness: a node:http static server serves dist/ on
127.0.0.1; the client's fetch is gated — same-origin goes to
the local server, file: paths under dist/ read from disk,
and every external request is recorded and REJECTED at the
harness (the real network stack is never called with an
external URL). The real client boots from dist/js/main.js
under the boot_test DOM stubs.

Asserted behaviour, stated exactly: the two external
dependencies are ATTEMPTED by the client and FAIL at the
gate — attempted-and-failing-honestly is the path that
drives the labelled fallbacks, and it is what the test
proves. Results (both runs identical):

- BOOT OK from the bundle — 240 frames pumped, zero throws.
- Weather lands on the labelled fallback:
  Entities.getDebug().weather.mode === 'OFFLINE MODEL'.
- Transit lands on the labelled fallback:
  Map.transitLabel() === 'SIMULATED TRANSIT — repeater:
  unreachable' (the gate throws, so the reason string is
  'unreachable' rather than a 503 label — still statusLine()
  verbatim, never hardcoded).
- Attempt log: 3 fetches — 1 local-http (data/rag/
  issue-001.json served 200 by the bundle's own server),
  2 external-blocked (api.open-meteo.com ×1,
  translink-repeater.cutecity.workers.dev ×1). No other
  external host was attempted; the real network stack only
  ever saw 127.0.0.1; no file outside the bundle was read;
  the static server returned no 404s.
- Most game data never touches fetch at all (ES module
  imports read from the bundle on disk) — the fetch surface
  is exactly the audit's list.

Not emulated: a real browser's service-worker path. The
node harness has no SW runtime; the in-browser offline
behaviour of sw.js itself is U-018's own acceptance
(sw_cache_test 14/14, Lane D). What this test proves is
the page-level contract the SW falls back to.

## Remaining WO-011 scope (not this unit)

- The itch page refresh + upload — principal's gate.
- The curated-hauntings slot (dev plan: "empty-but-
  formatted at launch"): no hauntings slot file exists in
  the client tree and no client code reads one, so there
  was nothing to bundle; creating the slot is a separate
  unit for whoever owns the haunting surface.

## Verification

- `node tools/bundle_test.mjs` → BUNDLE OK: 15/15 (×2 runs).
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after assembly.

## Chance doctrine

No randomness touched. The bundle is a byte copy; the test
is deterministic gating and labelling checks.
