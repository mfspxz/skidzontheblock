# Receipt — REGRESSION MANIFEST REFRESH 2 (Lane D, Wave 15, Unit 1)

Status: DONE — manifest brought to the full tree (68
suites), full gate run, standing result reported
honestly below: the gate is RED, on three named
suites — two of them red by design, one of them real
cross-lane drift. Nothing was delisted or weakened to
make the number prettier.

## The refresh

The manifest in tools/replay_regression.mjs listed 64
suites; the tree carries 68 *_test.mjs files. The four
unlisted, now listed in the established order (boot
first, the rest alphabetical), with their owners —
listing is bookkeeping, not authorship:

- **entities_update_test.mjs** (Lane A, Wave 14) — the
  integration pass's failing-first acceptance for
  wiring Entities.update into the loop.
- **stale_traffic_test.mjs** (Lane A, Wave 14) — the
  failing-first acceptance for widening the
  weatherView predicate to LIVE || STALE.
- **zone_derivation_test.mjs** (Lane C, Wave 13,
  Unit 1) — the population pass's derivation suite.
- **population_test.mjs** (Lane C, Wave 13, Unit 2) —
  the population pass's casts suite.

No manifest entry was missing on disk. The manifest
header comment is updated to record this refresh. No
test logic anywhere was touched — the list and the
comment are the whole diff.

## The full gate — standing result

Run: `node tools/replay_regression.mjs`, against the
working tree at HEAD 533635a plus this refresh, with
Lane C's Wave 14 door work uncommitted in the tree
(its credits_test ran in that in-flight state and
passed 55/55).

- Manifest guard: PASS — manifest == the tools/ test
  set, 68 suites on disk.
- Replay scenarios: 24/24 checks pass (scripted life
  frame-identical, tamper refusal, dug night with its
  named cause).
- Suites: **65/68 green, 3,445/3,456 suite checks.**
  The gate's summary line reads 25/26 scenario-side
  checks — the one red check is the suite-manifest
  verdict itself. Exit code 1.
- The two newly listed population suites are green:
  zone_derivation 42/42, population 34/34. The known
  transit_live load flake did NOT fire this run
  (28/28 at load ~23).

## The three reds, named

1. **entities_update_test.mjs — 10/12, RED BY DESIGN.**
   Its two failing checks label themselves EXPECTED
   RED: the shipped loop's entities clock frozen at
   init (08:32 vs vancouverNow 08:33) and its weather
   view frozen (OFFLINE MODEL) — the integration
   pass's entry conditions, exactly as Lane A's
   receipt and the manual's GAPS record them. The
   suite exits 1 until Entities.update is wired into
   V1.update.
2. **stale_traffic_test.mjs — 7/10, RED BY DESIGN.**
   Its three failing checks label themselves EXPECTED
   RED: STALE rain still scales traffic by the
   offline prior (factor 0.35 vs LIVE's 0.5) until
   the weatherView predicate in v1-entities.js
   widens to LIVE || STALE.
3. **dial_sheet_test.mjs — 108/114, NOT by design.**
   The checker fails on the credits door's gap: it
   expects the gap to be exactly the 13 registries
   Addendum v3 names, and finds two more registries
   the sheet has not caught up with — EPISODE_DIALS
   (landed with Lane B's WO-203, after Addendum v3
   sheeted the gap at 13) and ZONE_DIALS. This is
   cross-lane drift of the class the guard exists to
   name: the dial sheet and the door lag two landed
   registries. The fixes belong to the lanes that own
   them — Lane A's sheet, Lane C's door (its Wave 14
   door fix is in flight in this very tree) — and are
   flagged to the coordinator here, not papered over:
   the checker was not edited, its assertions were
   not weakened, and no suite was delisted.

## Verification boundary

The gate was run once, in full, at load ~23, against
a tree with another lane's uncommitted work in it —
the standing result above is that run's, stated with
its weather. The two designed reds flip green only
when the coordinator's integration pass lands its
wiring; the dial_sheet red flips when the sheet and
door catch up with EPISODE_DIALS and ZONE_DIALS.

## Files

- tools/replay_regression.mjs (manifest list +
  header comment only)
- receipts/REGRESSION-REFRESH2-laneD.md (this file)
