# REGRESSION REFRESH 7 — receipt (Finish Lane, 2026-11-23)

Finish Lane Unit 5: list integration_closure_test in
tools/replay_regression.mjs (it is committed now — the
suite Refresh 6's guard named as it landed mid-run),
run the full gate, and report transit_live's standing
as-run across three ordered runs.

## The delta, verified on disk

On-disk *_test.mjs at refresh time: 104, all committed.
Listed before this refresh: 103. Delta: exactly one
file, committed in S6a's landing (4175af3):

| Suite | Owner | Gate |
|---|---|---|
| integration_closure_test.mjs (21) | S6a (the closure proof) | PASS 21/21 |

The manifest now lists **104 suites** (boot first, the
rest ASCII-alphabetical); the header comment carries
the Refresh 7 entry per convention. The manifest guard
— which has failed the gate, by design, on every
refresh since it was built, each time naming another
lane's uncommitted or unlisted suite — reads
**manifest == the tools/ test set (104 suites on
disk)** and stands silent: the committed tree and the
manifest are the same set, in both directions.

## The full gate, as it stands

One full run on the settled closure tree (HEAD
6be94e8, this lane's Session Two commit; output kept
at ~/workspace/skidz-bundle7-scratch/gate7-output.txt):

**104/104 suites green — 4,804/4,804 checks; the
gate's own scenario checks 26/26; exit 0.** The first
fully green gate in the refresh series: Refresh 6's
run 2 was 103/103 suites with the guard red on the
then-uncommitted closure suite; that suite is listed
now, and nothing else drifted. Named suites inside
the run: integration_closure_test 21/21,
integration_acceptance is a pack not a suite (10/10
in Unit 1 of this lane), bundle gates as receipted
in BUNDLE-REFRESH7.

## transit_live — the standing, as-run

The brief ordered three runs and their distribution,
not a favourite. The three ordered standalone runs on
this tree:

| Run | Reading |
|---|---|
| 1 | **OK** — all checks pass (the suite's LIVE flip → interpolation → board/alight chain) |
| 2 | **OK** — all checks pass |
| 3 | **FAIL — 1 check failed** (the suite's own verdict line; the failing check's identity was not captured in the tail read for this receipt, and is reported as uncaptured rather than reconstructed) |

Inside the full gate above, the same suite read
**28/28 PASS**. Two further diagnostic runs taken
while preparing this receipt both read **28/28 OK**.

The distribution, whole: Refresh 5 measured this
suite at 21/28; Refresh 6 read 27/28 and 28/28 on
successive trees; Refresh 7 reads 28/28 (gate), OK,
OK, FAIL-1, 28/28, 28/28. The suite lives at the edge
its receipts have always reported — the boarding
half's last check is the known flake — and this
refresh's readings are consistent with that edge:
mostly green, occasionally one check short, never
red twice in a row in this series. Reported as-run,
not smoothed, per the standing rule.

## The boundary

The manifest is bookkeeping and it is now exact for
the committed tree (104 == 104, missing none, guard
silent, gate exit 0). TEST-VERIFIED: the gate proves
the suites pass as composed by the runner on this
tree; transit_live's flake is a measured property of
that suite, carried here at its measured rate.
