// Headless swap proof — WO-007 depot loop × U-016 depot core.
//
// Lane C's WO-007 depot loop pays out through a placeholder
// (jobs.js `depotPayoutPlaceholder`): one pure split function,
// one call site, explicitly marked as the binding Lane D's
// U-016 core (client/js/depot.js) replaces. This test composes
// the loop's EXACT call pattern against the real core and
// proves the swap is behaviour-identical:
//
//   1. Identical payouts on the four locked vectors (and on
//      500 random grosses) — placeholder vs core, cent for cent.
//   2. A paid loop run and a review loop run, re-run through
//      the core's ledger on the receipt's own counted numbers:
//      same split, same status, same paid/held cents.
//   3. Identical governor-transition payload, proven through a
//      REAL systems/governor.js instance: the core's transition
//      and the loop receipt's transition payload fold to the
//      same cash-handled total in two fresh governors.
//   4. The review-hold boundary behaves the same on both
//      sides: exactly 20% rejects pays, anything over holds,
//      and held money emits NO governor transition either way.
//
// The one-call rebind this proof licenses is stated in
// receipts/DEPOT-SWAP-laneD.md. This file edits nothing.
// Run: node tools/depot_swap_test.mjs
import {
  createStreetGraph, createJobSystem, depotPayoutPlaceholder, JOBS_DIALS,
} from '../client/js/jobs.js';
import { depotPayout, countHaul, createDepotLedger, DEPOT_DIALS } from '../client/js/depot.js';
import { createGovernor } from '../client/js/systems/governor.js';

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
const sameSplit = (a, b) => a.customer === b.customer && a.driver === b.driver
  && a.house === b.house && a.is_simulated === true && b.is_simulated === true;

// Fixture twin: the same 3×3 corner grid jobs_test uses.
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
const mkChar = () => ({ name: 'swap-proof', cash: 0, tier: 'T0', respect: {} });
function pump(sys, job, dt = 0.25, max = 400000) {
  let steps = 0;
  while (job.state !== 'done' && steps < max) { sys.update(dt); steps += 1; }
  return steps < max;
}
function loopDepotReceipt(seed, rejectFrac, stops = ['n01', 'n11']) {
  const sys = createJobSystem({ graph, places, rng: lcg(seed) });
  const char = mkChar();
  const res = sys.startDepotRun(char, 'n00', stops, 'n22', { rejectFrac });
  if (!res.ok || !pump(sys, res.job)) return null;
  return { receipt: sys.receipts.find((x) => x.kind === 'depot'), char, sys };
}

// ---------- 1. the locked vectors: placeholder vs core ----------
console.log('depot swap: locked vectors, placeholder vs core');
const VECTORS = [
  [1000, 690, 210, 100], [333, 229, 69, 35], [600, 414, 126, 60], [10000, 6900, 2100, 1000],
];
for (const [gross, c, d, h] of VECTORS) {
  const p = depotPayoutPlaceholder(gross);
  const core = depotPayout(gross);
  ok(p.customer === c && p.driver === d && p.house === h, `placeholder ${gross}¢ → ${c}/${d}/${h}`);
  ok(sameSplit(p, core), `core identical on ${gross}¢ (${core.customer}/${core.driver}/${core.house})`);
}
{
  const rng = lcg(7007);
  let identical = true;
  for (let i = 0; i < 500; i += 1) {
    const gross = Math.floor(rng() * 100000);
    if (!sameSplit(depotPayoutPlaceholder(gross), depotPayout(gross))) identical = false;
  }
  ok(identical, 'placeholder and core agree on 500 random grosses');
}
ok(JOBS_DIALS.containerRateCents === DEPOT_DIALS.containerRateCents
  && JOBS_DIALS.rejectReviewFrac === DEPOT_DIALS.rejectReviewFrac
  && Math.round(JOBS_DIALS.splitCustomer * 10000) === DEPOT_DIALS.splitCustomerBp
  && Math.round(JOBS_DIALS.splitDriver * 10000) === DEPOT_DIALS.splitDriverBp,
  'dial parity: rate, review fraction, and split basis points match across the boundary');

// ---------- 2. a paid loop run, re-run through the core ----------
console.log('depot swap: paid run — loop receipt vs core ledger');
{
  const run = loopDepotReceipt(31, 0.05);
  ok(!!run, 'loop depot run completes (seed 31, typical rejects)');
  const r = run.receipt;
  ok(r.status === 'paid' && r.paidCents === r.split.driver && r.paidCents > 0,
    'loop pays the driver share on a clean count');
  const book = createDepotLedger();
  const rec = book.recordRun({
    runId: r.jobId, containers: r.containers, rejects: r.rejects, at: r.at, characterId: r.character,
  });
  ok(rec.ok, 'core accepts the loop run under the loop\'s own jobId');
  const d = rec.receipt.data;
  ok(d.accepted === r.accepted && d.grossCents === r.grossCents, 'core count matches the loop count');
  ok(sameSplit(d.split, r.split), 'core split identical to the loop receipt split');
  ok(d.status === r.status && d.paidCents === r.paidCents && d.heldCents === r.heldCents,
    'core status/paid/held identical to the loop receipt');
  ok(book.verify().ok, 'core book verifies under the governor\'s auditChain');

  // ---------- 3. governor-transition parity through a REAL governor ----------
  console.log('depot swap: governor transitions through a real governor');
  const t = book.governorTransitionFor(r.jobId);
  ok(!!t && !!r.governorTransition, 'both sides emit a governor transition on a paid run');
  ok(t.type === 'cash-handled' && r.governorTransition.type === 'cash-handled',
    'transition type identical: cash-handled');
  ok(t.amount === r.governorTransition.data.amount
    && t.source === r.governorTransition.data.source
    && t.jobId === r.governorTransition.data.jobId,
    'transition payload identical: amount, source (depot-payout), jobId');
  const gCore = createGovernor();
  const appliedCore = gCore.propose(t);
  ok(appliedCore.ok && gCore.totals().cashHandled === r.paidCents,
    'real governor folds the core transition to the loop\'s paid cents');
  const gLoop = createGovernor();
  const appliedLoop = gLoop.propose({ type: r.governorTransition.type, ...r.governorTransition.data });
  ok(appliedLoop.ok && gLoop.totals().cashHandled === gCore.totals().cashHandled,
    'real governor folds the loop payload to the identical total');
}

// ---------- 4a. a review loop run: held on both sides ----------
console.log('depot swap: review run — held on both sides, no transition');
{
  const run = loopDepotReceipt(37, 0.30, ['n01']);
  ok(!!run, 'loop depot run completes (seed 37, 30% rejects)');
  const r = run.receipt;
  ok(r.status === 'review' && r.paidCents === 0 && r.heldCents === r.split.driver && r.heldCents > 0,
    'loop holds the driver share under review');
  ok(r.governorTransition === undefined && run.sys.cashHandledTotal() === 0,
    'loop emits NO governor transition for held money');
  const book = createDepotLedger();
  const rec = book.recordRun({ runId: r.jobId, containers: r.containers, rejects: r.rejects });
  const d = rec.receipt.data;
  ok(d.status === 'review' && d.paidCents === 0 && d.heldCents === r.heldCents,
    'core holds the identical share on the identical count');
  ok(book.governorTransitionFor(r.jobId) === null,
    'core emits NO governor transition for held money');
  const rel = book.resolveReview(r.jobId, { outcome: 'released', at: 99 });
  ok(rel.ok && rel.receipt.data.amountCents === r.heldCents,
    'core release pays exactly the share the loop held');
  const g = createGovernor();
  const applied = g.propose(rel.receipt.data.governorTransition);
  ok(applied.ok && g.totals().cashHandled === r.heldCents,
    'released hold becomes cash-handled in a real governor, to the cent');
}

// ---------- 4b. the boundary itself: 20% pays, over holds ----------
console.log('depot swap: the review boundary, both sides');
{
  const at = countHaul({ containers: 100, rejects: 20 });
  const over = countHaul({ containers: 100, rejects: 21 });
  ok(at.review === false && over.review === true,
    'core count: exactly 20% rejects is NOT review; 21% is (rule is over, not at)');
  // Find loop runs whose counted share lands exactly on, and just
  // over, the boundary — the loop counts rejects as
  // round(containers × rejectFrac), so scan seeds at the dial's
  // own 0.20 until both cases appear in real loop receipts.
  let exact = null; let justOver = null;
  for (let seed = 1; seed <= 600 && !(exact && justOver); seed += 1) {
    const run = loopDepotReceipt(seed, JOBS_DIALS.rejectReviewFrac, ['n01']);
    if (!run || !run.receipt.containers) continue;
    const { containers, rejects } = run.receipt;
    if (rejects * 5 === containers && !exact) exact = run.receipt;
    if (rejects / containers > JOBS_DIALS.rejectReviewFrac && rejects * 5 !== containers && !justOver) justOver = run.receipt;
  }
  ok(!!exact, 'found a loop run counted at exactly 20% rejects');
  if (exact) {
    ok(exact.status === 'paid' && exact.paidCents === exact.split.driver,
      'loop pays at exactly 20%');
    const book = createDepotLedger();
    const rec = book.recordRun({ runId: exact.jobId, containers: exact.containers, rejects: exact.rejects });
    ok(rec.receipt.data.status === 'paid' && rec.receipt.data.paidCents === exact.paidCents,
      'core pays the identical cents at exactly 20%');
  }
  ok(!!justOver, 'found a loop run counted just over 20% rejects');
  if (justOver) {
    ok(justOver.status === 'review' && justOver.paidCents === 0,
      'loop holds just over 20%');
    const book = createDepotLedger();
    const rec = book.recordRun({ runId: justOver.jobId, containers: justOver.containers, rejects: justOver.rejects });
    ok(rec.receipt.data.status === 'review' && rec.receipt.data.heldCents === justOver.heldCents
      && book.governorTransitionFor(justOver.jobId) === null,
      'core holds the identical cents just over 20%, no transition');
  }
}

console.log(`\nDEPOT SWAP TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
