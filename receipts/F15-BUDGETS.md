# F15-BUDGETS — Playtest harness step budgets restated to the 32 px/m frame

**Lane:** SkidZ F-15 fix, 2026-11-24.
**Source defect:** F-15 in receipts/PLAYTEST-V13.md and
docs/playtest/BASELINE-V13.md — "session step budgets were
never restated to the life-size frame" (harness defect, the
single largest cause of FAIL rows in the v13.1 battery).
**Result: FIXED in the harness, TEST-VERIFIED. NOT deployed**
(the harness ships nothing; dist/ untouched, no game code
changed).

## The defect

runJob's 420 s and its sibling budgets were tuned at 8 px/m.
At the shipped 32 px/m the same legs take ~4x longer, and
errands completed after the budgets expired (proven in the
battery: +699c landed ~5 min late, v13.0 S1 seed 2). The
conviction arithmetic, recomputed from shipped geometry by
tools/playtest/budget_test.mjs:

- The longest node-to-node job leg (Hastings at Cambie ->
  Main Street–Science World, from Map.spawnPoints) is
  49,247 px = 1,539 m. Pure traverse at the foot baseline
  (180 px/s) is 274 s — the old per-leg goto cap was 90 s
  (16,200 px of pure travel). Two such legs of pure travel
  alone (547 s) exceed the old 420 s whole-job budget,
  before stuck recovery, dwell, or frame lag.

## The second clock (found by this lane's first cut, falsified, corrected)

A job does not complete on the pilot's feet. dist/js/jobs.js
update(dt) rides the active job's marker along each phase
route at dials.walkPxPerSec (111 px/s) and the pay lands
when the last phase finishes, wherever the pilot stands.
One longest-leg phase is a 444 s pure ride at that speed —
over the old 420 s whole-job budget on its own.

This lane's first derivation keyed runJob's deadline to the
pilot's distance to the target node. S8's first re-run
falsified it in 95 s: the pilot was standing ON the target
node (dist ~0, allowance ~90 s) while the job's marker
still had its phase route to ride, and the deadline killed
a live job. The shipped derivation therefore keys runJob's
deadline to the job's phases (routes at the job's leg
speed), with the pilot-leg derivation as fallback when the
tap carries no phase data. The first cut is recorded here,
not smoothed over.

## What was built

- **tools/playtest/budget.mjs** (new) — the single derivation
  point. Scale READ from the shipped data:
  PPM = DTES_DATA.meta.pixelsPerMeter (32, dist/js/
  dtes-places.js) — no second constant. Foot baseline
  5.625 m/s (the game's own 180 px/s at 32 px/m, dist/js/
  v1.js PLAYER.speed; sprint 255 is never credited, slowed
  85 is inside the margin). JOB_LEG_SPEED_PX_S = 111
  (dist/js/jobs.js dials.walkPxPerSec, cited).
  budget = distance / speed x MARGIN, floored:
  MARGIN = 3 (stated: stuck-recovery sidesteps, 160 ms
  steering cadence + tap latency, a fully-slowed leg at
  2.12x, and the frame clamp below), FLOOR_MS = 30,000,
  DWELL_MS = 60,000 (at-node ladder + receipt settle),
  REPLANS = 3 (travel()'s re-plan count). Exports
  legBudgetMs, jobLegBudgetMs, phaseBudgetMs.
- **pilot.mjs** — goto's flat 120 s default is gone: with no
  caller timeout it derives from the actual distance at
  entry. A passed timeoutMs is still honoured as a cap.
- **personas.mjs** — runJob: flat 420 s default replaced by
  a per-phase derived deadline (on each phase-index change,
  deadline = now + sum of the remaining phases'
  phaseBudgetMs, floored by the pilot-leg derivation); a
  passed timeoutMs is now a hard overall cap only. Its
  inner goto (was 90 s) derives. talkTo / eatSomewhere /
  sleepAtSpot gotos (were 120 s / 60 s / 150 s) derive.
- **sessions.mjs** — every runJob call site drops its flat
  budget (S1 420 s, S2 360 s, S3 300 s, S7 420 s, S8 300 s,
  S10 300 s); S6's roadway goto (180 s), S7's exact-stop
  goto (90 s) and grandmother talkTo (420 s — its walk now
  derives inside talkTo), X1's per-waypoint goto (100 s)
  derive. S11's travel(): the flat 600 s default and all
  eight call-site budgetMs values (720 s x5, 600 s, 480 s,
  300 s) replaced by legBudgetMs(distance) x REPLANS,
  computed from the pilot's actual position at entry; its
  inner goto (180 s) derives.
- **smoke.mjs** — the 400 px walk derives (the floor makes
  it the same 30 s, now derived, not typed); runJob's 240 s
  is annotated as smoke's own bounded-attempt hard cap
  under the new semantics.

## Reviewed and deliberately kept (not travel budgets)

talkTo's search windows (180 s default; S1 30 s, S3/S7
120 s) — census waits for a body to appear in the tap, not
distance. eatSomewhere's timeoutMs parameter — pre-existing
and inert (accepted, never read in the body); its gotos
were the real budgets and now derive. sleepAtSpot's
timeoutMs — the dawn wait, a game-clock wait. rideBusTo
(240 s / 300 s) and S7's bus waitFor (360 s) — real
TransLink schedule waits. S3's 900 s climb window — a
session-design window between jobs, not a step budget.
S5's night window and S11's waitHour caps (1,800 s /
4,500 s) — SIM-clock waits. S6's traffic-death waitFor
(720 s) — exposure to a game process. harness.mjs's 45 s
page-load waits — load, not frame. waitFor's 30 s default
and the 8 s / 20 s sleep-start waits — state waits.
arriveRadius values — absolute px tolerances, sane at
32 px/m (22 px ~ 0.7 m). targets.json funnel dials
(firstPayMaxSeconds 300, firstFoodMaxSeconds 480) — gate
targets, "changed only by a committed, signed edit" per
their own header; a product decision, not a harness
budget. S11's local PPM = 32 — a deliberate defensive copy
for zone projection (its comment says why), not a budget.

## Noticed, out of scope, NOT fixed here (game-side)

dist/js/jobs.js still reads the 8 px/m frame in its own
dials: pixelsPerMeter: 8 (line 49), so errand pay is
computed on carryM = distancePx / 8 — 4x the real metres —
and walkPxPerSec: 111 carries the comment "§3.4 walk
5 km/h at 8 px/m" (at 32 px/m the marker rides at
111 px/s = 3.47 m/s of world speed). The harness budgets
against the game as shipped; restating the game's dials
is a game-balance change for the jobs/world lane, flagged
here for routing.

## Proof

- **tools/playtest/budget_test.mjs — 26/26 PASS** (node,
  no browser): scale read from DTES_DATA; derivation shape
  (floor, monotonic, pure x MARGIN); the conviction
  arithmetic above recomputed live from Map.spawnPoints;
  the job-clock checks (444 s pure ride > 420 s; phase
  budget covers ride x MARGIN; dwell phases budget from
  their dwell seconds; the S8 trap — phase allowance 871 s
  vs pilot-leg 90 s for a 30,000 px route with the pilot
  already at the node); source scans (no 420000 literal
  survives in personas/sessions/pilot; all three derive
  via budget.mjs).
- **Boot: BOOT OK** (tools/boot_test.mjs; the v1-merch
  404 stderr is the pre-existing one prior receipts
  record).
- **Harness smoke shape, real Chromium** (full binary —
  it launches today; the PLAYTEST_CHROME headless-shell
  override in harness.mjs is another lane's, untouched):
  boot + tap clean (missing: []), spawn (139499, 137335),
  derived goto ARRIVED (dist 20.6, 0 stucks). runJob under
  smoke's own 240 s hard cap expired uncompleted — the cap
  doing its stated job on this box (frame p50 200 ms).
- **Live probe** (stand still after KeyJ, SIM seed 1): the
  tap carries the phases the derivation consumes — routes
  [sp0,sp1,sp4] 31,643 px + [sp4,sp1] 8,779 px, post
  payCents 699 (the F-15 errand class itself). Pure ride
  364 game-s; in 360 wall-s at frame p50 617 ms the phase
  never flipped — the clamp below, measured.
- **Affected step re-run (S8-offline 'a-job-offline', the
  step that failed under the old 300 s flat budget):**
  run 1 (pilot-leg derivation) failed at 95 s at the node —
  the falsification above. Run 2 (phase derivation): the
  job stayed legitimately in progress for the full
  1,643 s the driver allowed — 14 derived goto re-plans,
  no budget false-kill — with the pilot walled at
  x ~ 142,361, i.e. the F-16 Carter-Cotton pinch
  (footprint solid from x ~ 142,490 at band centre),
  chasing a target at (153583, 137451). The step is NOT
  green: its remaining reds are F-16's wall and this
  machine, both separately owned. The F-15 failure mode —
  a budget expiring mid-leg or at the node — did not
  recur in either run after the correction.

## The machine factor, quantified (not a budget input)

dist/js/main.js runs a fixed-step loop: FIXED_DT 1/60,
accruing at most MAX_FRAME_DELTA 0.05 s of game time per
rendered frame. At a sustained 150 ms frame time, game
time runs at 1/3 wall speed — exactly MARGIN's coverage.
Slower (probe: p50 617 ms -> ~0.08x; S8 run 2's pilot
covered 2,862 px in its first ~3 min ~ 16 px/s wall), the
overrun is the machine's, and the derived budget is a
bound on game time, stated as such. Sessions that must
outlast the machine need the baseline's other offered
shape (budget-free completion waits) — a session-design
decision above this lane.

## Boundary

TEST-VERIFIED: unit proof 26/26, boot green, smoke shape
green in a real browser, derivation inputs proven live
from the tap. The S8 step's green is owed to F-16 +
frame rate, not to any remaining flat budget — every
travel-bearing budget in tools/playtest now derives from
distance / speed at the shipped scale. No dist/ rebuild,
no deploy, no game code touched. Files: tools/playtest/
budget.mjs (new), budget_test.mjs (new), pilot.mjs,
personas.mjs, sessions.mjs, smoke.mjs, this receipt.
Other lanes' tree state (harness.mjs PLAYTEST_CHROME edit,
ART-026 files, tools/rust edits, playtest runs) left
exactly as found.
