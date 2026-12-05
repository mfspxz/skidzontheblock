// F-13 unit proof for explorer.mjs — no browser (Chromium is
// dead on this VM; the embodied re-run belongs to the next
// playtest wave). Asserts the conviction arithmetic from the
// shipped map, the plan's invariants, and — via a headless
// mirror of the pilot's steering over the game's own collision
// model — that the as-run X1 shape visits ~none and the fixed
// shape visits dozens in the same 12 minutes.
// Run: node tools/playtest/explorer_route_test.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Map } from '../../dist/js/map.js';
import { legBudgetMs } from './budget.mjs';
import { bodyFits, standPointFor, planExplorerRoute } from './explorer.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };

function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The X1 waypoint set, built exactly as sessions.mjs builds it
// (places in the Hastings band + spawn nodes). The live `spots`
// component comes from the state tap and cannot exist headless;
// it is small (single digits) and goes through the same planner.
const hast = Map.streets.find(s => /hastings/i.test(s.name || ''));
const bandC = hast.centerY ?? (hast.y + hast.height / 2);
const waypoints = [
  ...Map.places.filter(pl => Number.isFinite(pl.x) && Math.abs(pl.y - bandC) < 12000).map(pl => ({ name: pl.name, kind: pl.kind, x: pl.x, y: pl.y })),
  ...Map.spawnPoints.map(sp => ({ name: 'node:' + sp.name, kind: 'node', x: sp.x, y: sp.y })),
];
check('waypoint set is the shipped 806 (801 band places + 5 nodes)', waypoints.length === 806, `n=${waypoints.length}`);

// Conviction 1 — the dealt points vs walkable ground.
// Superseded in place (receipts/EXPLORER-ROUTE-SUPERSESSION.md):
// F-13 pinned this split at 529 reachable / 277 unreachable
// (3cbf489), true on the map as dealt then. F-16's street carve
// (21cce57) gave the dealt streets their ground back under the
// translated building layer, and the split moved to 661 / 145 —
// 132 waypoints flipped reachable, 0 flipped back, and every
// flipped stand-point's old blocking cells are cells the carve
// cleared (cell-level reconciliation in the receipt). The pin
// follows the map.
let nVisit = 0, nGotoOnly = 0;
for (const wp of waypoints) {
  const sp = standPointFor(wp.x, wp.y);
  if (sp && sp.d < 160) nVisit++;
  else if (sp && sp.d <= 480) nGotoOnly++;
}
check('145 dealt points can NEVER register a visit (>=160px from walkable)', waypoints.length - nVisit === 145, `reachable=${nVisit}, unreachable=${waypoints.length - nVisit}`);

// Conviction 2 — shuffled leg geometry vs the as-run 100s budget
// (first 40 legs pooled over 10 pilot-rng shuffles).
{
  const legs = [];
  for (let seed = 1; seed <= 10; seed++) {
    const rngS = mulberry(seed * 7919 + 13);
    const order = [...waypoints].sort(() => rngS() - 0.5);
    let cur = Map.spawnPoints[0];
    for (const wp of order.slice(0, 40)) { legs.push(Math.hypot(wp.x - cur.x, wp.y - cur.y)); cur = wp; }
  }
  legs.sort((a, b) => a - b);
  const med = legs[Math.floor(legs.length / 2)];
  check('median shuffled leg (17,417px) eats 68s of the 100s budget before obstacles', med > 15000 && med < 20000, `median=${Math.round(med)}px = ${(med / 255).toFixed(0)}s at sprint 255`);
}

// The plan for a body standing at spawn.
const plan = planExplorerRoute(waypoints, Map.spawnPoints[0]);
// (The 529/277 split this asserted was superseded by the F-16
// carve — see the Conviction 1 note above.)
check('plan routes exactly the visit-reachable set', plan.route.length === 661 && plan.unreachable.length === 145, `route=${plan.route.length}, unreachable=${plan.unreachable.length}`);
check('every routed stand-point is ground the body can occupy', plan.route.every(w => bodyFits(w.stand.x, w.stand.y)));
check('every routed stand-point is inside the visit radius of its dealt point', plan.route.every(w => w.stand.d < 160));
check('every unrouted waypoint is genuinely unvisitable (no stand, or stand >=160px out)', plan.unreachable.every(w => !w.stand || w.stand.d >= 160));
{
  // Greedy NN property: each next stand is the nearest remaining
  // stand from the previous one.
  let nnOk = true;
  for (let i = 0; i + 1 < plan.route.length && nnOk; i++) {
    const from = plan.route[i].stand;
    const chosen = Math.hypot(plan.route[i + 1].stand.x - from.x, plan.route[i + 1].stand.y - from.y);
    for (let j = i + 2; j < plan.route.length; j++) {
      if (Math.hypot(plan.route[j].stand.x - from.x, plan.route[j].stand.y - from.y) < chosen - 1e-9) { nnOk = false; break; }
    }
  }
  check('route is greedy nearest-neighbour over stand-points', nnOk);
}

// Headless pilot mirror: physics from client/js/player.js
// (axis-separated canOccupy; sprint 255 per client/js/v1.js:166),
// steering from tools/playtest/pilot.mjs goto (160ms polls, stuck
// after 3.5s still, 450ms diagonal sidestep, abort >14 stucks).
// Slope factor held at 1.0 (elevation range 0.5..1.35 scales
// speeds, not the structure). No traffic/hunger: the as-run X1
// pilot did not die; the question is navigation.
const SPEED = 255, DT = 1 / 60, POLL = 0.16;
function gotoLeg(body, tx, ty, legRng, timeoutS, arriveRadius = 60) {
  let t = 0, lastPos = null, stillFor = 0, stucks = 0, pollAcc = 0;
  let keys = { x: 0, y: 0 }, sideUntil = -1, sideVec = { x: 0, y: 0 };
  while (t < timeoutS) {
    const vec = (t < sideUntil) ? sideVec : keys;
    if (vec.x !== 0 || vec.y !== 0) {
      const mag = Math.hypot(vec.x, vec.y); const vx = vec.x / mag * SPEED, vy = vec.y / mag * SPEED;
      const nx = body.x + vx * DT; if (bodyFits(nx, body.y)) body.x = nx;
      const ny = body.y + vy * DT; if (bodyFits(body.x, ny)) body.y = ny;
    }
    t += DT; pollAcc += DT;
    if (pollAcc >= POLL) {
      pollAcc = 0;
      const dx = tx - body.x, dy = ty - body.y, dist = Math.hypot(dx, dy);
      if (dist <= arriveRadius) return { arrived: true, simSec: t };
      const cur = { x: Math.round(body.x), y: Math.round(body.y) };
      if (lastPos && Math.abs(cur.x - lastPos.x) < 2 && Math.abs(cur.y - lastPos.y) < 2) {
        stillFor += POLL;
        if (stillFor > 3.5) {
          stucks++;
          const sy = legRng() < 0.5 ? -1 : 1, sx = legRng() < 0.5 ? -1 : 1;
          sideVec = { x: sx, y: sy }; sideUntil = t + 0.45; stillFor = 0;
          if (stucks > 14) return { arrived: false, simSec: t };
        }
      } else { lastPos = cur; stillFor = 0; }
      keys = { x: dx > 12 ? 1 : dx < -12 ? -1 : 0, y: dy > 12 ? 1 : dy < -12 ? -1 : 0 };
    }
  }
  return { arrived: false, simSec: t };
}
function simSession(legs, legTimeoutS, capS = 720) {
  const body = { x: Map.spawnPoints[0].x, y: Map.spawnPoints[0].y };
  const visited = new Set(); let t = 0;
  for (const leg of legs) {
    if (t >= capS) break;
    const budget = typeof legTimeoutS === 'function' ? legTimeoutS(Math.hypot(leg.tx - body.x, leg.ty - body.y)) : legTimeoutS;
    const r = gotoLeg(body, leg.tx, leg.ty, leg.rng, Math.min(budget, capS - t));
    t += r.simSec;
    if (Math.hypot(leg.wx - body.x, leg.wy - body.y) < 160) visited.add(leg.name);
  }
  return visited.size;
}

// The defect, pinned: as-run shape (rng shuffle, centroid
// targets, flat 100s legs — HEAD sessions.mjs) visits ~none.
{
  const rngA = mulberry(1 * 7919 + 13);
  const order = [...waypoints].sort(() => rngA() - 0.5);
  const legs = order.map(w => ({ name: w.name, tx: w.x, ty: w.y, wx: w.x, wy: w.y, rng: rngA }));
  const v = simSession(legs, 100);
  check('AS-RUN shape visits <=1 of 806 in 12 sim-minutes (the F-13 defect)', v <= 1, `visited=${v}`);
}
// The fix, mirrored as sessions.mjs now runs it: stand-point
// targets, nearest remaining re-picked after every leg from
// where the body ended it, derived leg budgets (budget.mjs, as
// the fixed session's goto derives). Sidestep draws come from
// the pilot rng stream (session seed 1).
{
  const rngF = mulberry(1 * 7919 + 13);
  const body = { x: Map.spawnPoints[0].x, y: Map.spawnPoints[0].y };
  const pool = [...plan.route]; const visited = new Set(); let t = 0;
  while (t < 720 && pool.length) {
    let bi = 0, bd = Infinity;
    pool.forEach((w, j) => { const d = Math.hypot(w.stand.x - body.x, w.stand.y - body.y); if (d < bd) { bd = d; bi = j; } });
    const wp = pool.splice(bi, 1)[0];
    const d0 = Math.hypot(wp.stand.x - body.x, wp.stand.y - body.y);
    const r = gotoLeg(body, wp.stand.x, wp.stand.y, rngF, Math.min(legBudgetMs(d0) / 1000, 720 - t));
    t += r.simSec;
    if (Math.hypot(wp.x - body.x, wp.y - body.y) < 160) visited.add(wp.name);
  }
  check('FIXED shape visits >=30 of 806 in the same 12 sim-minutes', visited.size >= 30, `visited=${visited.size}`);
}

// Wiring: X1 consumes the planner and keeps the shipped visit check.
const sessionsSrc = readFileSync(join(HERE, 'sessions.mjs'), 'utf8');
check('sessions.mjs X1 plans via explorer.mjs', sessionsSrc.includes("from './explorer.mjs'") && sessionsSrc.includes('planExplorerRoute(waypoints'));
check('sessions.mjs X1 steers to stand-points', sessionsSrc.includes('wp.stand.x'));
check('sessions.mjs X1 keeps the shipped <160 visit check', sessionsSrc.includes('Math.hypot(wp.x - s.x, wp.y - s.y) < 160'));
check('sessions.mjs X1 names the unreachable set in metrics', sessionsSrc.includes('waypointsUnreachable'));

console.log(`\nF13 EXPLORER ${fail ? 'FAIL' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
