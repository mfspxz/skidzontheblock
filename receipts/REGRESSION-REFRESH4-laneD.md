# Receipt — REGRESSION MANIFEST REFRESH 4 (Lane D, Wave 18, Unit 2)

Status: DONE — manifest brought to the committed tree
(74 suites), full gate run, standing result reported
honestly below: 72/74 suites green and the only two
reds are the red-by-design integration acceptances.
The manifest guard passes clean. Nothing was delisted
or weakened.

## The refresh

The manifest in tools/replay_regression.mjs listed 71
suites; the tree carries 74 *_test.mjs files, all
committed. The sweep (committed set vs manifest, both
directions) found exactly the three suites the
Wave 17 refresh named as pending:

- **locker_dug_test.mjs** (Lane C, Wave 16, Unit 3 —
  U-040 log-off/dug/safe-cash; committed c9826cb).
  Listed.
- **wo302_party_test.mjs** (Lane B, Wave 11, Unit 1 —
  WO-302 block party mode; committed d4d6ab0).
  Listed — the suite Refresh 3 deliberately held back
  while uncommitted, now listable per that refresh's
  own rule.
- **wo303_gift_test.mjs** (Lane B, Wave 11, Unit 2 —
  WO-303 gift; committed 61e5eda). Listed.

No manifest entry was missing on disk. The two
live-smoke files (wo302_live_smoke.mjs,
wo303_live_smoke.mjs) are not *_test.mjs suites and
stay out of the manifest, per the harness header's
standing rule. Diff: the three list lines + the
header refresh note. No test logic anywhere was
touched.

## The full gate — standing result

Run: `node tools/replay_regression.mjs`, against the
working tree at HEAD 632ccaf (this wave's Unit 1)
plus this refresh, load ~4.

- Manifest guard: PASS — manifest == the tools/
  test set, 74 suites on disk, no drift either way.
- Replay scenarios: 24/24 checks pass (scripted life
  frame-identical, tamper refusal, dug night with
  its named cause). The harness summary line reads
  25/26 scenario-side checks: the one non-green is
  the suite-manifest verdict itself. Exit code 1.
- Suites: **72/74 green, 3,783/3,788 suite checks**
  as the harness counts them. One counting note,
  stated plainly: locker_dug's own summary line
  ("24 passed, 0 failed") matches none of the
  harness's count patterns, so the gate table
  carries it as 1/1 on its exit-0 PASS; the suite's
  own count is 24/24, verified standalone in this
  run. The harness's parser is unchanged (this
  refresh is list + header only, per precedent).
- The three newly listed suites are green in the
  gate: locker_dug PASS (24/24 by its own count),
  wo302_party 42/42, wo303_gift 29/29.
- dial_sheet green again in the gate (122/122). The
  known transit_live load flake did NOT fire (28/28;
  the run's load was low, ~4).

## The reds, named

1. **entities_update_test.mjs — 10/12, RED BY
   DESIGN.** Its two failing checks label themselves
   EXPECTED RED: the shipped loop's entities clock
   frozen at init (09:08 vs vancouverNow 09:09) and
   its weather view frozen (OFFLINE MODEL). They
   flip only when the coordinator's integration pass
   wires Entities.update into V1.update.
2. **stale_traffic_test.mjs — 7/10, RED BY DESIGN.**
   Its three failing checks label themselves
   EXPECTED RED: STALE rain still scales traffic by
   the offline prior (factor 0.35 vs LIVE's 0.5)
   until the weatherView predicate in v1-entities.js
   widens to LIVE || STALE.

No other reds. The gate's exit 1 is exactly the two
designed acceptances — the integration pass's entry
conditions, unchanged since they were planted.

## Verification boundary

The gate was run once, in full, at load ~4, against
HEAD 632ccaf plus this refresh (no other lane's
uncommitted test work stood in the tree; the
coordinator's Rust tooling edits are not suites).
The two designed reds flip green only when the
integration pass lands its wiring.

## Files

- tools/replay_regression.mjs (manifest list +
  header comment only)
- receipts/REGRESSION-REFRESH4-laneD.md (this file)
