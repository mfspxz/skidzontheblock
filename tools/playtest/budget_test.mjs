// F-15 unit proof for budget.mjs — no browser. Asserts the
// derivation reads the shipped scale, reproduces the F-15
// conviction arithmetic from shipped geometry, and covers the
// observed failure (an errand that completed ~720 s after a
// 420 s flat budget expired). Run: node tools/playtest/budget_test.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DTES_DATA } from '../../dist/js/dtes-places.js';
import { JOBS_DIALS } from '../../dist/js/jobs.js';
import { Map } from '../../dist/js/map.js';
import { PPM, FOOT_SPEED_M_S, WALK_PX_S, MARGIN, FLOOR_MS, DWELL_MS, REPLANS, legBudgetMs, jobLegBudgetMs, JOB_LEG_SPEED_PX_S, phaseBudgetMs } from './budget.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };

// Scale is read from the shipped data, not re-typed.
check('PPM is DTES_DATA.meta.pixelsPerMeter', PPM === DTES_DATA.meta.pixelsPerMeter, `PPM=${PPM}`);
check('PPM is the shipped 32', PPM === 32);
check('walk baseline is 5.625 m/s = 180 px/s at 32 px/m', FOOT_SPEED_M_S === 5.625 && WALK_PX_S === 180, `WALK_PX_S=${WALK_PX_S}`);
check('stated dials', MARGIN === 3 && FLOOR_MS === 30000 && DWELL_MS === 60000 && REPLANS === 3);

// Derivation shape: floored, monotonic, pure-traverse x MARGIN.
check('zero distance floors', legBudgetMs(0) === FLOOR_MS);
let mono = true, prev = -1;
for (const d of [0, 100, 1000, 5800, 16200, 49247, 100000]) { const b = legBudgetMs(d); if (b < prev) mono = false; prev = b; }
check('legBudgetMs monotonic non-decreasing', mono);
check('legBudgetMs(18000) = pure 100 s x MARGIN', legBudgetMs(18000) === 100 * 1000 * MARGIN, `${legBudgetMs(18000)} ms`);

// The F-15 conviction, recomputed from shipped geometry: the
// longest node-to-node job leg's PURE traverse exceeds the old
// per-leg goto cap (90 s) and two legs exceed the old 420 s
// whole-job budget — before stuck recovery, dwell, or lag.
const sp = Map.spawnPoints;
let maxLeg = 0;
for (const a of sp) for (const b of sp) maxLeg = Math.max(maxLeg, Math.hypot(a.x - b.x, a.y - b.y));
const pureMaxLegMs = (maxLeg / WALK_PX_S) * 1000;
check('longest node leg pure traverse > old 90 s goto cap', pureMaxLegMs > 90000, `leg=${Math.round(maxLeg)} px, pure=${Math.round(pureMaxLegMs / 1000)} s`);
check('two longest legs pure > old 420 s runJob budget', 2 * pureMaxLegMs > 420000, `2 legs pure=${Math.round(2 * pureMaxLegMs / 1000)} s`);
check('derived single-leg budget > old 420 s budget', legBudgetMs(maxLeg) > 420000, `derived=${Math.round(legBudgetMs(maxLeg) / 1000)} s`);

// The observed failure: v13.0 S1 seed 2's errand completed
// ~5 min after the 420 s budget expired (~720 s total). A
// two-leg job at the longest leg now carries more than that.
check('derived two-leg job allowance covers the observed ~720 s completion', 2 * jobLegBudgetMs(maxLeg) > 720000, `allowance=${Math.round(2 * jobLegBudgetMs(maxLeg) / 1000)} s`);

// The job machine's own clock (F-15's second half): a job
// completes when its marker rides every phase route at the
// tested tree's jobs.js dial, JOBS_DIALS.walkPxPerSec —
// budget.mjs READS that dial from dist/js/jobs.js (111 px/s
// in the bundle as shipped today; 44.44 once dist is
// assembled from client — receipts/BUDGET-DIAL-READ.md).
// One longest-leg phase at the shipped speed takes 444 s of
// pure ride — over the old 420 s whole-job budget on its own.
check('job leg speed is read from the tested tree\'s jobs.js dial', JOB_LEG_SPEED_PX_S === JOBS_DIALS.walkPxPerSec, `${JOB_LEG_SPEED_PX_S} px/s === JOBS_DIALS.walkPxPerSec ${JOBS_DIALS.walkPxPerSec} px/s`);
const pureRideMaxLegMs = (maxLeg / JOB_LEG_SPEED_PX_S) * 1000;
check('longest phase pure ride > old 420 s budget', pureRideMaxLegMs > 420000, `ride=${Math.round(pureRideMaxLegMs / 1000)} s`);
check('derived phase budget covers the ride x MARGIN', phaseBudgetMs(maxLeg, 0) > pureRideMaxLegMs * MARGIN, `phase=${Math.round(phaseBudgetMs(maxLeg, 0) / 1000)} s`);
check('zero-route phase floors + settle allowance', phaseBudgetMs(0, 0) === FLOOR_MS + DWELL_MS, `${phaseBudgetMs(0, 0)} ms`);
check('dwell phase budgets from its dwell seconds', phaseBudgetMs(0, 120) === 120 * 1000 * MARGIN + DWELL_MS, `${Math.round(phaseBudgetMs(0, 120) / 1000)} s`);
// The S8 trap: pilot standing ON the target node (pilot-leg
// allowance ~90 s) while the marker still has a full carry
// route to ride. The phase derivation, not the pilot's feet,
// must carry the deadline.
check('phase allowance dwarfs the pilot-leg allowance when the pilot is already at the node', phaseBudgetMs(30000, 0) > jobLegBudgetMs(0) * 3, `phase=${Math.round(phaseBudgetMs(30000, 0) / 1000)} s vs pilot-leg=${Math.round(jobLegBudgetMs(0) / 1000)} s`);

// The grandmother walk (S7): ~5,800 px east of spawn. Old
// exact-stop goto cap was 90 s; the derived budget clears it.
check('grandmother leg (5,800 px) derived > old 90 s cap', legBudgetMs(5800) > 90000, `derived=${Math.round(legBudgetMs(5800) / 1000)} s, pure=${Math.round(5800 / WALK_PX_S)} s`);

// No flat frame-era budget survives in the travel path: the
// old literals are gone from the three budget-bearing files
// and each derives through budget.mjs.
for (const f of ['personas.mjs', 'sessions.mjs', 'pilot.mjs']) {
  const src = readFileSync(join(HERE, f), 'utf8');
  check(`${f}: no 420000 literal`, !src.includes('420000'));
  check(`${f}: derives via budget.mjs`, src.includes("from './budget.mjs'"));
}
const personas = readFileSync(join(HERE, 'personas.mjs'), 'utf8');
check('runJob default is derived (timeoutMs = null)', personas.includes('timeoutMs = null'));
check('sessions travel() default is derived (budgetMs = null)', readFileSync(join(HERE, 'sessions.mjs'), 'utf8').includes('budgetMs = null'));

console.log(`\nF15 BUDGETS ${fail ? 'FAIL' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
