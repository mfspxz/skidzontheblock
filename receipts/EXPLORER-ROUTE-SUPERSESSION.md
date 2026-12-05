# EXPLORER-ROUTE SUPERSESSION — the 277 pin was superseded by F-16's street carve, reconciled cell by cell

Test-expectation work only. No game code changed, dist/ untouched,
nothing deployed.

## The red

receipts/JOBS-DIALS-FRAME.md's full sweep found
tools/playtest/explorer_route_test.mjs at 12/14. Reproduced
2026-11-24 before any edit — exactly two reds, both the F-13
pin on the visit-reachable split:

- `277 dealt points can NEVER register a visit` — measured
  reachable=661, unreachable=145
- `plan routes exactly the visit-reachable set` — measured
  route=661, unreachable=145

## Where the pin came from, and what moved

F-13 (3cbf489) pinned 529 reachable / 277 unreachable, measured
on the map as dealt then. Between 3cbf489 and HEAD, exactly one
commit touches the map: `git log 3cbf489..HEAD -- dist/js/map.js
client/js/map.js` returns 21cce57 (F-16) and nothing else.
explorer.mjs and the suite itself are untouched in the range.

Old-tree reproduction (scratch mirror: the current dist tree
with ONLY dist/js/map.js swapped for `git show
21cce57^:client/js/map.js` — dist/js/map.js is byte-identical to
client/js/map.js at HEAD, verified by diff; dist is an assembled
copy, client is the tracked source): the explorer's own
measurement on the pre-carve map returns **529 reachable / 277
unreachable, plan 529 / 277** — the pin was true when written.
On the current tree the same measurement returns **661 / 145**.

## The delta, reconciled against the carve

Per-waypoint comparison of the two measurements (806 waypoints,
identical key sets):

- **132 flipped unreachable → reachable; 0 flipped back;
  145 unreachable in both trees.** 277 − 132 = 145. ✓

Cell-level test (the decisive one): for every flipped waypoint,
its NEW stand-point does not fit in the old tree, and **every
cell that blocked it in the old tree is a cell the F-16 carve
cleared** — the carve's cleared set recomputed from the shipped
map.js semantics (the 20 dealt road rects clipped at the
water's south edge, rasterized by clearGridRect's floor/ceil
cell rule, CELL = 32; 378,039 cells). **132/132 fully
explained by the carve; no other mechanism needed.**

Two geometric notes the naive test misses, recorded so the next
reader doesn't re-chase them: only 52/132 flipped stand-points
sit inside the geometric street rects and 83/132 body boxes
touch one — the rest stand within one cell of a rect, opened by
the carve's cell-granular clearing (a cleared cell is 32px of
ground, not the rect's exact edge). And 130/132 flipped
stand-points sit under dealt building-footprint polygons — the
swallowed ground itself, which is precisely what the carve
yields back. The remainder of the F-16 diff (clearGridRect's
relocation, the spawn offRoadway predicate) touches neither the
collision grid nor this measurement.

## The supersession

In tools/playtest/explorer_route_test.mjs, in place, with the
old values, the new values, and the reason recorded in the
suite's comments:

- Conviction 1: unreachable pin 277 → **145**
- Plan check: route/unreachable 529/277 → **661/145**

explorer.mjs's header still carries F-13's contemporary
percentages (46% / 34%) as the diagnosis's historical record;
they are narrative, not pins, and are left as written.

## Proof

- explorer_route_test: **14/14** (as-run shape visits 0, fixed
  shape visits 50 ≥ 30 in the same 12 sim-minutes — F-13's
  conviction intact, only the split moved)
- boot_test: **BOOT OK**
- budget_test (neighbour): **26/26**

## Verification boundary

TEST-VERIFIED in-tree. Nothing ships from this lane: the change
is two pinned expectations in a playtest harness suite, brought
back in line with the shipped map. The embodied X1 re-run
remains the playtest wave's, as the suite header states.

## Files

- tools/playtest/explorer_route_test.mjs (superseded, re-signed)
- receipts/EXPLORER-ROUTE-SUPERSESSION.md (this receipt)

Scratch (preserved): ~/workspace/skidz-explorer-route-scratch/
— measure.mjs, compare.mjs, compare2.mjs, old.json, new.json,
the pre-carve mirror tree under old/.
