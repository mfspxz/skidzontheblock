# F13-EXPLORER — Explorer coverage (F-13): diagnosis + fix

**Lane:** F-13 diagnosis + fix, 2026-11-24.
**Source defect:** docs/playtest/BASELINE-V13.md §F-13 — X1 on
v13.1 visited **0 of 811 waypoints** while travelling 12,105 px
across 681 distinct positions in 4 game-hours (v12: 3/492).
"The v13 waypoint set (811) and the visit check do not meet
the paths the pilot walks. Mechanism unproven."
**Result: DIAGNOSED + FIXED, TEST-VERIFIED headless. NOT
embodied** — the browser re-run is owed (see Boundary).

## Method

No browser: Chromium refuses to launch on this VM (SIGTRAP,
per the playtest wave's own record). Everything below drives
the shipped world data (`dist/js/map.js`, the exact module
tools/playtest/pilot.mjs imports) and the game's own collision
model (client/js/player.js `canOccupy` over `Map.isSolid`)
in node. Steering is a faithful mirror of the as-run pilot:
HEAD pilot.mjs `goto` (160 ms polls, stuck after 3.5 s still,
450 ms diagonal sidestep from the pilot rng, abort >14 stucks),
X1's as-run `timeoutMs: 100000` (HEAD sessions.mjs), sprint
255 px/s (client/js/v1.js:166), axis-separated movement.
Slope factor held at 1.0 (elevation.js range 0.5–1.35 scales
speeds, not the structure); no traffic/hunger (the as-run X1
pilot did not die; the question is navigation). Scratch +
raw outputs preserved at ~/workspace/skidz-f13-scratch/
(measure.mjs, sim.mjs, variants.mjs, before-*.txt).

## Before-evidence (measured, not guessed)

The waypoint set is **not** stale: 806 headless-countable
waypoints (801 places in the Hastings band + 5 spawn nodes;
the remaining ~5 of the as-run 811 are live-state spots),
all in the current 32 px/m frame around spawn (139,499,
137,335). Four candidate layers were measured:

1. **The dealt points vs walkable ground — CONVICTED.**
   Each place point is a lat/lon centroid. Minimum distance
   from the dealt point to any position the body can occupy:
   432 within the goto arrival radius (60 px); 97 more within
   the visit radius (<160 px); **277 at ≥160 px — for these
   the shipped visit check (<160 px from the dealt point)
   can never fire, no matter the steering, order, or budget.**
   Worst: Steamworks [pub] 2,919 px, West Cordova Street
   2,715 px, Black Frog Eatery [pub] 1,607 px, #NFSGASTOWN
   1,517 px, Georgia & Main 1,290 px. The boundary case is
   exact: Khoe's nearest stand-point is 160.0 px out and the
   check is strict `< 160`. In total 374 of 806 (46%) sit
   beyond even the goto arrival radius, so those legs could
   only ever end in timeout/stuck, burning the session.
2. **Leg geometry under the shuffle — CONVICTED.** The old
   X1 toured a global rng shuffle across an 86,125 px-wide
   band. Pooled over 10 pilot-rng shuffles (first 40 legs
   each): median leg 17,417 px = **68 s of the 100 s leg
   budget at full sprint before any obstacle**; p90
   44,604 px (175 s); 25.5% of legs exceed the entire budget
   in free space. A 12-minute session attempts ~10 legs.
3. **The mirror reproduces the as-run.** As-run shape,
   seeds 1–3: **0, 0, 1 visits**, 10–11 legs per 12 sim-min
   (as-run: 0 visits). The mirror's odometer runs hot
   (37–58k px vs the as-run 12,105 — no snap latency, no
   slope, no traffic); the visit outcome is the reproduced
   quantity, and it matches.
4. **Steering is NOT the convicting layer.** Layer-isolation
   counterfactuals, same naive steering throughout:
   nearest-neighbour order alone → 11 visits; stand-point
   targets alone → 1; both, static tour → 27; both with
   per-leg dynamic re-pick + derived budgets (the shipped
   shape) → **35**. The pilot's straight-line steering
   wedges constantly — that is its documented design ("if
   the game cannot be crossed this way, that is a finding")
   — but it visits dozens once the session stops aiming it
   at unreachable centroids across the whole band in random
   order. There is no pathfinder/grid in the loop to be
   stale; the radii (60 / 160) are the metric's meaning and
   were not touched.

**Verdict:** the broken layer is the X1 session's own
targeting + ordering (tools/playtest/sessions.mjs) — the one
consumer that never learned the lesson the other personas
already carry in comments (eatSomewhere, sleepAtSpot: "the
centroid is unreachable (footprints) — try the verbs from
the edge"). Not the world data, not the game, not Wave B
wiring: nothing outside the playtest harness needed to move.

## The fix (smallest targeted, harness-only)

- **tools/playtest/explorer.mjs (new)** — `bodyFits` (the
  player.js body box over Map.isSolid), `standPointFor`
  (nearest body-fits position to a dealt point, expanding
  rings, ±16 px), `planExplorerRoute` (splits the set into
  the visit-reachable and the unreachable-in-principle;
  returns the greedy NN tour over stand-points).
- **tools/playtest/sessions.mjs (X1 only)** — legs now steer
  to `wp.stand` instead of the raw centroid; the reachable
  set is consumed nearest-first, re-picked after every leg
  from where the body actually ended it; the visit check
  (<160 px from the dealt point) and the coverage
  denominator (waypointsTotal) are **unchanged**, so ratios
  stay comparable with v12/v13. New metrics name what was
  previously silent: `waypointsReachable`,
  `waypointsUnreachable`, `unreachableSample`.
- The unreachable 277 are not routed: a leg to one could
  only ever produce another zero, at 100 s a throw.

## Proof

- **tools/playtest/explorer_route_test.mjs — 14/14 PASS.**
  Recomputes the conviction arithmetic from the shipped map
  (806 set; 277 unvisitable, Khoe boundary included; median
  shuffled leg 17,417 px), asserts the plan's invariants
  (every routed stand body-fits and is <160 px out; every
  unrouted waypoint genuinely unvisitable; greedy NN
  property), and runs the headless pilot mirror both ways:
  **as-run shape visits 0 (asserted ≤1); fixed shape visits
  35 (asserted ≥30)** in the same 12 sim-minutes.
- Neighbours green: boot **BOOT OK** (the v1-merch stderr
  line is the pre-existing one prior receipts record) ·
  dial_sheet **203/203** · density **18/18** · npc_spawn
  **674/674** · npc_routines **260/260** · the F-15 lane's
  budget_test **26/26** (its sessions.mjs source assertions
  survive this edit).

## Own defects found en route (disclosed, both fixed + re-measured)

1. First-draft `standPointFor` returned `y` instead of
   `y + dy` for ring-edge candidates — the shipped point
   could sit inside a wall while its distance read true.
   Caught by the test's bodyFits assertion before any
   number was trusted; every figure above was measured
   after the fix.
2. First-draft planner drew the tour's first waypoint from
   the rng (per-seed district starts): measured ~0 visits —
   the body spent the session travelling to a deep start.
   Replaced with from-the-body NN + dynamic re-pick.
   Per-seed rotational starts are a named remainder below,
   not built.

## Boundary + remainders

TEST-VERIFIED at the harness level (unit proof + headless
mirror over the game's own collision model). **NOT claimed:
the embodied X1 re-run** — it needs a working Chromium,
which this VM currently refuses to launch (SIGTRAP); it is
owed to the next playtest wave, which should expect a
scorecard in the dozens, not 811: with the shipped <160
visit check the set's structural ceiling is 529/806
headless-countable waypoints (65.6%). Raising that ceiling
— dealt entrance points for places, or a visit-radius
decision — is a world/data call, not this lane's; the
metrics now name the 277 on every run. Also owed, if the
campaign wants it: per-seed rotational tour starts (the
deterministic from-spawn tour covers the same opening
ground each session until then).

## Commit mechanics (disclosed)

sessions.mjs carries the F-15 lane's uncommitted edits in
the working tree. This lane's commit was built through a
temporary index holding HEAD + the F-13 hunks only (the
index copy is preserved at
~/workspace/skidz-f13-scratch/sessions-index.mjs); F-15's
changes remain uncommitted in the tree, untouched, except
that the X1 goto line my block replaces also drops HEAD's
`timeoutMs: 100000` — the same removal F-15 makes, riding
inside the rewritten line and consistent with its derived
budgets. Files in this commit: tools/playtest/explorer.mjs,
tools/playtest/explorer_route_test.mjs,
tools/playtest/sessions.mjs, this receipt. No dist/, no
deploy, no other lane's path staged.
