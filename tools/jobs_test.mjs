// Headless acceptance test — WO-007 JOBS v1 (trike + depot +
// errands). All three loops complete end-to-end on a fixture street
// graph; depot payouts match the dev plan's LOCKED test vectors.
// Run: node tools/jobs_test.mjs
import {
  createStreetGraph, findRoute, createJobSystem, depotPayoutPlaceholder, JOBS_DIALS,
} from '../client/js/jobs.js';
import { DTES_DATA } from '../client/js/dtes-places.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

// Fixture twin: a 3×3 corner grid read at the world's scale
// (DTES_DATA.meta.pixelsPerMeter = 32 px/m: 800 px = 25 m blocks).
const nodes = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
  nodes.push({ id: `n${r}${c}`, x: c * 800, y: r * 600 });
}
const edges = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
  if (c < 2) edges.push([`n${r}${c}`, `n${r}${c + 1}`]);
  if (r < 2) edges.push([`n${r}${c}`, `n${r + 1}${c}`]);
}
const graph = createStreetGraph(nodes, edges);
const places = [
  { node: 'n00', name: 'Main & Hastings' },
  { node: 'n02', name: 'Gore & Hastings' },
  { node: 'n11', name: 'Carnegie corner' },
  { node: 'n20', name: 'Pender & Carrall' },
  { node: 'n22', name: 'the depot corner' },
];
const mkChar = (tier) => ({ name: `char-${tier}`, cash: 0, tier, respect: {} });
function pump(sys, job, dt = 0.25, max = 400000) {
  let steps = 0;
  while (job.state !== 'done' && steps < max) { sys.update(dt); steps += 1; }
  return steps < max;
}

// ---------- routing ----------
console.log('street graph');
const route = findRoute(graph, 'n00', 'n22');
ok(route && route.nodeIds[0] === 'n00' && route.nodeIds.at(-1) === 'n22', 'route spans the grid');
ok(Math.abs(route.distancePx - (1600 + 1200)) < 1e-6, `shortest distance is the Manhattan path (${route.distancePx}px)`);
ok(findRoute(graph, 'n00', 'nope') === null, 'unknown node routes to null');

// ---------- the one world scale (receipts/JOBS-SCALE-FIX.md) ----------
console.log('world scale');
ok(JOBS_DIALS.pixelsPerMeter === DTES_DATA.meta.pixelsPerMeter && JOBS_DIALS.pixelsPerMeter === 32,
  'job distance/fare math reads the world\'s own scale (DTES_DATA.meta.pixelsPerMeter = 32) — no second scale lives in the dials');

// ---------- depot payout: the LOCKED vectors ----------
console.log('depot payout placeholder (U-016 binding)');
const vectors = [
  [1000, 690, 210, 100], [333, 229, 69, 35], [600, 414, 126, 60], [10000, 6900, 2100, 1000],
];
for (const [gross, c, d, h] of vectors) {
  const s = depotPayoutPlaceholder(gross);
  ok(s.customer === c && s.driver === d && s.house === h, `${gross}¢ → ${c}/${d}/${h} (got ${s.customer}/${s.driver}/${s.house})`);
  ok(s.is_simulated === true, `${gross}¢ payout is_simulated`);
}
{
  const r = lcg(7);
  let sums = true;
  for (let i = 0; i < 500; i += 1) {
    const g = Math.floor(r() * 50000);
    const s = depotPayoutPlaceholder(g);
    if (s.customer + s.driver + s.house !== g) sums = false;
  }
  ok(sums, 'split sums to the gross for 500 random grosses');
}

// ---------- errand loop (T0) ----------
console.log('errand loop');
{
  const sys = createJobSystem({ graph, places, rng: lcg(11) });
  const char = mkChar('T0');
  ok(sys.board.length === JOBS_DIALS.errandBoardSize, 'board posts its dial number of errands');
  const post = sys.board[0];
  const res = sys.startErrand(char, post.id, 'n00');
  ok(res.ok, 'T0 character takes an errand');
  ok(pump(sys, res.job), 'errand loop completes end-to-end');
  const receipt = sys.receipts.find((r) => r.kind === 'errand');
  ok(receipt && receipt.paidCents === post.payCents, 'errand pays the posted price');
  ok(char.cash === post.payCents, 'character cash holds the pay');
  ok(receipt.governorTransition
    && receipt.governorTransition.type === 'cash-handled'
    && receipt.governorTransition.data.amount === post.payCents
    && receipt.governorTransition.data.source === 'errand-pay',
  'receipt carries the governor cash-handled transition');
  ok(sys.cashHandledTotal() === post.payCents, 'cash-handled total folds the errand');
  ok(sys.startErrand(char, 'no-such-id', 'n00').ok === false, 'unknown posting refused');
}

// ---------- tier gates (spec §3.2) ----------
console.log('tier gates');
{
  const sys = createJobSystem({ graph, places, rng: lcg(13) });
  const green = mkChar('T0');
  const trike = sys.startTrikeShift(green, 'n00');
  ok(!trike.ok && trike.code === 'tier-locked' && trike.need === 'T1', 'trike shifts locked at T0, unlock at T1');
  const depot = sys.startDepotRun(mkChar('T0'), 'n00', ['n11'], 'n22');
  ok(depot.ok, 'depot runs open at T0');
}

// ---------- trike shift (T1) ----------
console.log('trike shift loop');
{
  const sys = createJobSystem({ graph, places, rng: lcg(23) });
  const char = mkChar('T1');
  const res = sys.startTrikeShift(char, 'n00');
  ok(res.ok, 'T1 character starts a trike shift');
  ok(pump(sys, res.job), 'shift completes end-to-end');
  ok(res.job.data.faresDone === JOBS_DIALS.faresPerShift, `shift runs its dial of fares (${res.job.data.faresDone})`);
  const fares = sys.receipts.filter((r) => r.kind === 'trike');
  ok(fares.length === JOBS_DIALS.faresPerShift, 'one receipt per fare');
  ok(fares.every((f) => f.paidCents === f.fareCents + f.tipCents), 'every fare pays fare + tip');
  ok(fares.every((f) => f.fareCents >= JOBS_DIALS.fareBaseCents), 'every fare is at least the flag fall');
  ok(char.cash === fares.reduce((s, f) => s + f.paidCents, 0), 'character cash equals the fares taken');
  ok(sys.cashHandledTotal() === char.cash, 'cash-handled total equals the shift take');
  ok(res.job.distancePx > 0, 'the trike actually travelled the twin');
}

// ---------- depot loop: paid ----------
console.log('depot loop (paid)');
{
  const sys = createJobSystem({ graph, places, rng: lcg(31) });
  const char = mkChar('T0');
  const res = sys.startDepotRun(char, 'n00', ['n01', 'n11'], 'n22', { rejectFrac: 0.05 });
  ok(res.ok, 'depot run starts');
  ok(pump(sys, res.job), 'depot loop completes end-to-end');
  const r = sys.receipts.find((x) => x.kind === 'depot');
  ok(r && r.is_simulated === true, 'depot receipt is_simulated');
  ok(r.status === 'paid', 'typical reject share pays out');
  ok(r.grossCents === r.accepted * JOBS_DIALS.containerRateCents, 'gross is the depot count × the deposit rate');
  ok(r.split.customer + r.split.driver + r.split.house === r.grossCents, 'receipt split sums to gross');
  ok(r.paidCents === r.split.driver && char.cash === r.split.driver, 'character credited the driver share (placeholder side)');
  ok(r.containers === r.accepted + r.rejects && r.containers > 0, 'count reconciles: accepted + rejects = hauled');
}

// ---------- depot loop: review holds the payout ----------
console.log('depot loop (review)');
{
  const sys = createJobSystem({ graph, places, rng: lcg(37) });
  const char = mkChar('T0');
  const res = sys.startDepotRun(char, 'n00', ['n01'], 'n22', { rejectFrac: 0.30 });
  ok(pump(sys, res.job), 'review run completes');
  const r = sys.receipts.find((x) => x.kind === 'depot');
  ok(r.status === 'review', '>20% rejects triggers review (U-014 rule)');
  ok(r.paidCents === 0 && r.heldCents === r.split.driver, 'review holds the driver share');
  ok(char.cash === 0, 'nothing is paid while under review');
  ok(sys.cashHandledTotal() === 0, 'held money is not cash-handled');
}

// ---------- depot capacity ----------
console.log('depot capacity');
{
  const sys = createJobSystem({ graph, places, rng: lcg(41) });
  const res = sys.startDepotRun(mkChar('T0'), 'n00', ['n01', 'n02', 'n12', 'n11', 'n10', 'n20', 'n21'], 'n22');
  ok(pump(sys, res.job), 'long run completes');
  const r = sys.receipts.find((x) => x.kind === 'depot');
  ok(r.containers <= JOBS_DIALS.depotCapacity, `haul never exceeds capacity (${r.containers} ≤ ${JOBS_DIALS.depotCapacity})`);
}

console.log(`\njobs_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
