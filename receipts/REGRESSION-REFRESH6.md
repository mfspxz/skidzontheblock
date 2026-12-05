# REGRESSION REFRESH 6 — receipt (S6b, 2026-11-23)

S6b Unit 7: list every committed suite in
tools/replay_regression.mjs (the three Refresh 5 named
unlisted — appearance, lighting, sro_interior — are
committed now), run the full gate, and report its
honest standing.

## The delta, verified on disk

On-disk *_test.mjs at refresh time: 103 committed +
1 uncommitted. Listed before this refresh: 99.
Delta: 4 files, all committed, listed now:

| Suite | Owner | Gate (run 2) |
|---|---|---|
| appearance_test.mjs (30) | Closure F (character creation) | PASS 30/30 |
| lighting_test.mjs (22) | Closure F, U-088 night lighting | PASS 22/22 |
| night_loop_space_test.mjs (12) | S6b U1 (the F1 seam proof) | PASS 12/12 |
| respawn_body_test.mjs (32) | S6b U2 (the F2 reset proof) | PASS 32/32 |

sro_interior_test.mjs, the third suite Refresh 5 named,
was already listed by Lane D's wave-end maintenance
(8cdcf06) before this refresh ran; it passes 13/13.

One suite stands on disk UNcommitted:
integration_closure_test.mjs — another lane's in-flight
work (it appeared mid-run, during run 2 below). Per the
manifest's standing rule (Refresh 3's: the manifest
tracks COMMITTED suites) it is deliberately NOT
listed; the guard naming it in this tree is the guard
working as designed, and this receipt names it so the
next refresh lists it the day it commits.

The manifest now lists **103 suites** (boot first, the
rest ASCII-alphabetical); the header comment carries
the Refresh 6 entry per convention.

## The full gate, as it stands

The gate ran twice in full (output kept at
/tmp/gate6-output.txt and /tmp/gate6b-output.txt in
the lane's scratch). The tree is a live working tree —
it carries another lane's uncommitted wiring (S6a) —
and both runs are reported, not picked between.

**Run 1** (the tree as the manifest commit found it):
**101/103 suites green — 4,750/4,753 checks; the
gate's own scenario checks 25/26; exit 1.** Two reds:

1. **respawn_body_test** — this lane's own suite: the
   loop-level assertion `lastHarmCause === null` raced
   the live loop (a post-respawn ambient hit writes a
   fresh cause before the assert reads it). The proof
   was re-cut, not the claim weakened: a deterministic
   module-level block now proves resetSurvival field by
   field, and the loop assertion checks the claim it
   actually makes (the old body's killer — the wreck's
   OD — does not survive the reset). 32/32 standalone,
   twice, before run 2.
2. **transit_live_test — 27/28**: the boarding half's
   last check ("rider ends at stop B, a different stop
   than the origin"). Refresh 5 measured this suite at
   21/28 deterministic; on the current tree it stands
   at the edge — see run 2.

The two bookkeeping reds of Refresh 5 are closed by
this wave and green in both runs: credits_test 73/73
(wall reposted, S6b U4) and dial_sheet_test 146/146
(DIALS8, S6b U3).

**Run 2** (after the respawn_body fix, commit d36ef0e):
**103/103 suites green — 4,783/4,783 checks**;
transit_live passed 28/28 in this run. The gate still
exits 1, on exactly one item: **the manifest guard**,
naming integration_closure_test.mjs (above) — a suite
that landed on disk uncommitted while the gate ran.
The gate's scenario checks read 25/26 for the same
reason: the failing check is the manifest aggregate
itself. No suite is red in run 2.

## The boundary

The manifest is bookkeeping and it is now exact for
the committed tree (103 == 103, missing none). The
gate's exit is red on the guard alone, by design, in a
tree carrying another lane's uncommitted suite; the
day that suite commits, the next refresh lists it and
the guard stands silent. transit_live's boarding check
has now been seen at 21/28 (Refresh 5), 27/28 and
28/28 on successive trees — reported as the runs left
it, not smoothed. TEST-VERIFIED, with the guard's
designed failure present and owned above.
