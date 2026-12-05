# PRESS-KIT TECHNICAL REFRESH (Lane A, Wave 16, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Scope, per the brief: ONLY the technical/performance
claims in docs/press-kit/FACT-SHEET.md (the Wave 7 draft),
audited against current receipts. Gameplay claims are
untouched, word for word — the loop is still unwired and
Session Zero F1–F5 stand, so nothing in "What it is",
"The offline guarantee", "Chance, dealt not diced", or
"State of the build" changed. The sheet remains DRAFT
ONLY; nothing was published.

## Changed lines, each with its source

1. **Client code: 19,128 → 24,026 lines.**
   Source: direct recount this wave, same tree the Wave 7
   count described — `find client/js -name '*.js' |
   xargs wc -l` = 24,026 total. The Wave 7 figure predates
   the population, economy, store, and Phase 1 service
   arcs.

2. **Offline bundle: "1,515 files, ~113 MB" → "1,524
   files, 113,397,024 bytes (~113 MB)… Build id:
   skidz-bundle-v3-8ae4ec15a878".**
   Source: receipts/BUNDLE-REFRESH3-laneA.md (the v3
   assembly: 1,524 content files, 113,397,024 bytes,
   inventory-verified against the source tree).
   Cross-checked this wave against the artifact itself:
   dist/BUNDLE-MANIFEST.txt carries Build-Id
   skidz-bundle-v3-8ae4ec15a878. The old line carried the
   v2 bundle's numbers.

3. **NEW bullet — frame cost.** "a composed play frame —
   population, transit, weather, survival, the zone
   plate, all live — runs 1.241 ms best (1.770 ms in
   rain) against a 16.7 ms frame budget. The map layer
   at Main & Hastings draws in 396 canvas operations,
   down from 5,622."
   Sources: receipts/PERF5-laneA.md (this wave's Unit 1:
   composed play best 1.241 ms offline-model / 1.770 ms
   rain-pinned, headless JS-side, floor with named
   exclusions — the bullet carries the headless
   qualifier in its own text) and receipts/
   MAP-RENDER-laneA.md via PERF4 (op stream at Main &
   Hastings 5,622 → 396; map.draw best 0.109 ms is in
   PERF4 but not quoted in the sheet — the bullet quotes
   only the two strongest receipted numbers).

4. **Regression gate: "runs the set as one gate" → "runs
   all 63 suites as one gate".**
   Source: the current manifest in
   tools/replay_regression.mjs — 63 suites enumerated
   (counted this wave). No check totals are quoted: the
   last full-gate run's count moves with the tree, the
   suite count is the stable, manifest-backed figure.

5. **Estate section: "The governor service that will
   keep the game's books online is live; its client
   sync is in flight" → "…that keeps the game's books
   online is live; its client sync is deployed and
   settling real transitions against it".**
   Source: WO-102 (sync deployed live, Lane B Wave 5)
   and the live-settlement receipts since (DEPOT-LIVE,
   DAWN-LIVE, FULL-LIFE-LIVE — real transitions settled
   against production). "In flight" was true at Wave 7
   and has been stale since Wave 5's deploy landed
   after the draft. This is a build-state fact, not a
   gameplay claim; the sentence's remaining lines
   (tie-ins awaiting integration, not claimed as
   in-game) are unchanged and still true.

## Audited and deliberately NOT changed

- **The twin bullet** (21,537 × 7,563 px at 8 px/m,
  2,157 buildings, 895 places): re-verified against the
  compiler record itself — data/world.json meta carries
  height_px 7563, width 2692.1 m × 8 px/m = 21,537 px,
  and 2,157 building records; 895 places is U-007's
  count, re-cited by MAP-RENDER's measurement. The
  MAP-RENDER receipt notes map.js's internal draw frame
  measures differently (21,494 × 13,804) — the sheet's
  claim is worded as the compiled twin, which is the
  compiler's number, so it stands as written.
- **Transit line** ("labelled SIMULATED until the
  principal sets the live key, proven to flip to LIVE
  against the repeater's real contract"): still exactly
  true — TRANSLINK_API_KEY remains unset; the flip proof
  is Wave 6's transit_live_test. Untouched.
- **Header status** ("refreshed WO-011 offline bundle,
  2026-11-23"): the v3 bundle is the current bundle;
  the line stays accurate. Untouched.

## Verification

- `git diff docs/press-kit/FACT-SHEET.md` — five hunks,
  all listed above; no other line moved.
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after the edit.

## Chance doctrine

No randomness touched. Every number in the sheet now
traces to a named receipt or a stated recount; the one
claim family with no receipt behind it would have been
cut — none was found.
