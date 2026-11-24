// F-15 — Step budgets derived from the shipped frame, never
// hand-tuned. Before this module, runJob's 420 s and its sibling
// budgets were tuned at 8 px/m; at the shipped 32 px/m the same
// legs take ~4x longer and errands completed AFTER the budgets
// expired (proven: +699c landed ~5 min late, v13.0 S1 seed 2 —
// receipts/PLAYTEST-V13.md, docs/playtest/BASELINE-V13.md F-15).
// The arithmetic, from shipped data: the longest node-to-node
// job leg (Hastings at Cambie -> Main Street–Science World) is
// 49,247 px = 1,539 m; pure traverse at the foot baseline is
// 273.6 s — the old per-leg goto cap (90 s) covered 16,200 px of
// it, and two such legs of pure travel alone (547 s) exceed the
// old 420 s whole-job budget before any stuck recovery, dwell,
// or frame lag. Every travel budget in the harness now derives
// here:
//
//   budget = distance / foot speed x MARGIN, floored.
//
// The scale is READ from the shipped data (DTES_DATA.meta.
// pixelsPerMeter) — no second constant. The foot baseline is
// the game's own: dist/js/v1.js sets PLAYER.speed 180 px/s at
// 32 px/m = 5.625 m/s (sprint 255, slowed 85). Budgets are
// computed at the WALK baseline whether or not the pilot
// sprints: sprint is found margin, never credited.
//
// There are TWO clocks in a job. The pilot's feet (above) bind
// every goto. But a job itself completes on the job machine's
// clock: dist/js/jobs.js update(dt) rides the active job's
// marker along each phase route at dials.walkPxPerSec, and the
// pay lands when the last phase finishes — wherever the pilot
// is standing. runJob's deadline therefore derives from the
// phase routes at the JOB's leg speed, not from the pilot's
// distance to the target node (a pilot standing on the final
// node has ~0 px to travel while the marker still has the
// whole carry route to ride).
import { DTES_DATA } from '../../dist/js/dtes-places.js';
import { JOBS_DIALS } from '../../dist/js/jobs.js';

export const PPM = DTES_DATA.meta.pixelsPerMeter;
export const FOOT_SPEED_M_S = 5.625;
export const WALK_PX_S = FOOT_SPEED_M_S * PPM; // 180 px/s at 32 px/m
// MARGIN = 3, stated: covers the pilot's stuck-recovery
// sidesteps, the 160 ms steering cadence + tap latency, a leg
// walked entirely at the game's slowed speed (85 px/s =
// 2.12x the walk time), and this box's frame clamp — the game
// accrues at most MAX_FRAME_DELTA (0.05 s, dist/js/main.js)
// of game time per rendered frame, so at a sustained 150 ms
// frame time game time runs at 1/3 wall speed and the margin
// is exactly consumed. Slower frames than that are the
// machine's overrun, not the budget's: the derived number is
// a bound on game time, stated as such.
export const MARGIN = 3;
// No derived leg budget falls below 30 s: on short hops the
// interact/dwell ladders and poll cadence dominate, not travel.
export const FLOOR_MS = 30000;
// At-node allowance added per job leg on top of travel: the
// dwell/interact ladder in runJob waits up to 24 s before
// trying its last verb; 60 s covers the ladder twice over.
export const DWELL_MS = 60000;
// travel() re-plans: its budget is this many full derived leg
// budgets (one goto gives up after 15 stuck-recoveries against
// a wall; the re-issue is the baseline's own pattern).
export const REPLANS = 3;

export function legBudgetMs(distPx) {
  const pureMs = (Math.max(0, distPx) / WALK_PX_S) * 1000;
  return Math.max(FLOOR_MS, Math.ceil(pureMs * MARGIN));
}

// One job leg: derived travel + the at-node dwell allowance.
export function jobLegBudgetMs(distPx) {
  return legBudgetMs(distPx) + DWELL_MS;
}

// The job machine's leg speed: READ from the jobs module of
// the tree under test — dist/js/jobs.js JOBS_DIALS.
// walkPxPerSec — the same derivation point as the scale
// above (DTES_DATA.meta out of dist's data module), no
// second constant. The harness tests the shipped bundle in
// dist/, so dist's dial is the truth it budgets against:
// 111 px/s in the bundle as shipped today. When dist is
// next assembled from client — whose dial is 44.44, §3.4's
// 5 km/h expressed in the shipped 32 px/m frame
// (receipts/JOBS-DIALS-FRAME.md) — this derivation follows
// the assembly on its own; nothing here is restated by hand
// (receipts/BUDGET-DIAL-READ.md).
export const JOB_LEG_SPEED_PX_S = JOBS_DIALS.walkPxPerSec;

// One job phase: its route ridden at the job's leg speed (or
// its dwell seconds, for a dwell phase), x MARGIN, floored,
// + DWELL_MS for the receipt to land and the tap to see it.
export function phaseBudgetMs(routePx, dwellSec = 0) {
  const rideMs = (Math.max(0, routePx) / JOB_LEG_SPEED_PX_S) * 1000;
  const dwellMs = Math.max(0, dwellSec) * 1000;
  return Math.max(FLOOR_MS, Math.ceil((rideMs + dwellMs) * MARGIN)) + DWELL_MS;
}
