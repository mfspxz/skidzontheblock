# Receipt — REPLAY REGRESSION MANIFEST REFRESH (Lane D, Wave 10, Unit 2)

Status: DONE — harness refreshed, full gate green,
committed, signed. The WO-X03 manifest ran 21 suites;
the tree carries 54. The gate now runs all of them,
and a guard makes the manifest unable to lag silently
again.

## What changed (tools/replay_regression.mjs only)

- **Manifest 21 → 54 suites**: every `*_test.mjs` under
  tools/, enumerated explicitly (boot first, the rest
  alphabetical). New since WO-X03 include bus,
  save_schema, day_cycle, u020_fallback,
  clock_continuity, offline_chain, manuals,
  depot_live, dawn_live, full_life_live,
  wo101–wo107, zone_ui, merch_zones, npc_routines,
  transit_live, bundle, corners, vendor_cycles,
  dial_sheet, gap_fixes, telemetry, full_life.
- **Manifest guard**: on every run the harness derives
  the on-disk test set (files matching `*_test.mjs`)
  and diffs it against the manifest. Any test file
  present but unlisted, or listed but missing, prints
  a `MANIFEST GUARD:` line naming each file and fails
  the gate. Non-suite .mjs files are excluded by the
  naming rule and named in the header: manual_snapshot
  .mjs (generator), perf_probe.mjs, measure-playable-
  frame.mjs, surface_registry_gen.mjs,
  wo104_wo105_live_smoke.mjs (a live-production smoke,
  run deliberately, never in a gate), and the harness
  itself.
- **Failure reporting**: a red suite's output tail (25
  lines) is printed in the gate log, so a failure is
  reported with its output, not just its name.
- Part A is untouched: the scripted life still replays
  frame-identical (2,700 frames), tampered logs still
  refuse at the seal, the store, and the player, and
  the dug night still replays byte-for-byte with its
  named cause.

## The full gate

- **Run 2 (the standing result): 54/54 suites green,
  2,795/2,795 checks, ALL PASS, exit 0** — Part A
  scenarios green, guard green (`manifest == the
  tools/ test set (54 suites on disk)`).
- **Guard proof**: a temporary `zz_guard_probe_test
  .mjs` was planted and the gate failed loudly —
  `MANIFEST GUARD: test file present but NOT in the
  manifest: tools/zz_guard_probe_test.mjs`, exit 1 —
  then the probe was deleted (verified absent). The
  guard works in the direction that matters: a new
  suite can no longer slip past the gate unlisted.

## Findings (reported, not fixed — none are in the harness)

1. **dial_sheet_test.mjs — Lane B Wave 7, in flight.**
   The suite and its subject (docs/DIAL-SHEET.md) are
   uncommitted working-tree state, being written while
   the gate ran: it reported 93/95 in gate run 1,
   98/98 green standalone minutes later, and 96/100 in
   the guard-probe run, its check count growing
   95 → 98 → 100 across the three observations and its
   "door gap" expectation naming 9 registries in one
   run and 10 in another. In gate run 2 it stood green
   inside the 54/54. This is a suite mid-authorship,
   not a committed-product failure; Lane B's wave owns
   its final state. The kept output tails showed every
   visible check passing — the failing lines scrolled
   above the 25-line tail in run 1, which is itself
   recorded here so the red is not mistaken for
   unexplained.
2. **transit_live_test.mjs — one load flake.** In the
   guard-probe run (159 s wall vs 71 s for run 2; load
   average ~9.7–10.8 with three other lanes active) it
   failed one check: "rider ends at stop B, a
   different stop than the origin" (27/28). It was
   green inside both full gate runs and green twice
   standalone immediately after. Same signature as the
   coordinator's earlier uncharacterized under-load
   failure in this suite. Named here; if it recurs at
   ordinary load it stops being a flake and becomes
   Lane A's finding.

## Provenance note

The manifest was derived from the directory as it
stood during this wave. Three of the 54 suites
(dial_sheet, wo106_walls, wo107_cognition) plus
surface_registry_gen.mjs are Lane B Wave 7's
untracked in-flight files; vendor_cycles_test.mjs is
Lane C's U-034, committed during this wave (e4de72b).
The guard derives from disk on every run, so lanes
landing suites from here on are caught by the gate
itself, not by the next refresh.

## Files

- tools/replay_regression.mjs (manifest + guard +
  failure tails; Part A untouched)
- receipts/REGRESSION-REFRESH-laneD.md (this file)
