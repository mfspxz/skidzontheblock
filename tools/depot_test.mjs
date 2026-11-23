// Headless acceptance test — U-016 DEPOT SIM (accounting core).
//
// Proves: the locked split vectors verbatim; the split sums to
// the gross on arbitrary inputs; the count (rejects off first,
// gross = accepted × rate); the review rule at its boundary;
// held money is not cash-handled until released; forfeits move
// the held share to the house; every figure folds from a
// hash-chained book that verifies under the governor's own
// auditChain; and the emitted governor transitions actually
// move a real governor's cash-handled total.
// Run: node tools/depot_test.mjs
import { depotPayout, countHaul, createDepotLedger, DEPOT_DIALS } from '../client/js/depot.js';
import { auditChain, createGovernor } from '../client/js/systems/governor.js';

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

// --- the locked vectors, verbatim (dev-plan WO-007) -------------------
const VECTORS = [
  [1000, 690, 210, 100],
  [333, 229, 69, 35],
  [600, 414, 126, 60],
  [10000, 6900, 2100, 1000],
];
for (const [gross, c, d, h] of VECTORS) {
  const s = depotPayout(gross);
  ok(s.customer === c && s.driver === d && s.house === h, `vector ${gross}¢ → ${c}/${d}/${h}`);
  ok(s.is_simulated === true, `vector ${gross}¢ is_simulated`);
}
const rng = lcg(16016);
let sumsHold = true;
for (let i = 0; i < 500; i += 1) {
  const gross = Math.floor(rng() * 100000);
  const s = depotPayout(gross);
  if (s.customer + s.driver + s.house !== gross) sumsHold = false;
}
ok(sumsHold, 'split sums to the gross for 500 random grosses');

// --- the count ---------------------------------------------------------
const c1 = countHaul({ containers: 100, rejects: 6 });
ok(c1.accepted === 94 && c1.grossCents === 940 && c1.review === false,
  'count: rejects off first, gross = accepted × 10¢ rate');
const c2 = countHaul({ containers: 100, rejects: 20 });
ok(c2.review === false, 'count: exactly 20% rejects is NOT review (rule is over, not at)');
const c3 = countHaul({ containers: 100, rejects: 21 });
ok(c3.review === true && c3.grossCents === 790, 'count: 21% rejects → review');
ok(DEPOT_DIALS.containerRateCents === 10 && DEPOT_DIALS.splitCustomerBp === 6900
  && DEPOT_DIALS.splitDriverBp === 2100, 'dials carry the locked split and rate (G3)');

// --- the book: paid run -------------------------------------------------
const book = createDepotLedger();
const run1 = book.recordRun({ runId: 'run-1', containers: 100, rejects: 0, at: 10, characterId: 'kid' });
ok(run1.ok && run1.receipt.data.status === 'paid', 'clean run records as paid');
ok(run1.receipt.data.grossCents === 1000 && run1.receipt.data.paidCents === 210
  && run1.receipt.data.heldCents === 0, 'clean 100-container run: gross 1000¢, driver paid 210¢');
ok(run1.receipt.scope === 'depot' && run1.receipt.is_simulated === undefined
  && run1.receipt.data.is_simulated === true, 'run receipt is governor-shaped and simulated');
const t1 = book.totals();
ok(t1.driverPaidCents === 210 && t1.customerCents === 690 && t1.houseCents === 100
  && t1.grossCents === 1000 && t1.is_simulated === true, 'totals fold from receipts');
const transition = book.governorTransitionFor('run-1');
ok(transition && transition.type === 'cash-handled' && transition.amount === 210
  && transition.source === 'depot-payout' && transition.jobId === 'run-1',
  'paid run emits its governor transition');

// --- the book: review run, held then released ----------------------------
const run2 = book.recordRun({ runId: 'run-2', containers: 100, rejects: 30, at: 20 });
ok(run2.ok && run2.receipt.data.status === 'review' && run2.receipt.data.paidCents === 0
  && run2.receipt.data.heldCents === 147, 'dirty run (30% rejects): held, driver share 147¢ of 700¢ gross');
ok(book.governorTransitionFor('run-2') === null, 'held money emits NO governor transition');
ok(book.totals().reviewsOpen === 1 && book.totals().driverHeldCents === 147, 'one review open, 147¢ held');
const rel = book.resolveReview('run-2', { outcome: 'released', at: 30 });
ok(rel.ok && rel.receipt.data.amountCents === 147
  && rel.receipt.data.governorTransition.amount === 147, 'release pays the held share with its transition');
ok(book.totals().driverHeldCents === 0 && book.totals().driverPaidCents === 357
  && book.totals().reviewsOpen === 0, 'after release: held 0, paid 357¢ total');
ok(book.resolveReview('run-2', { outcome: 'released' }).code === 'already-resolved',
  'a resolved run cannot resolve twice');
ok(book.resolveReview('run-1', { outcome: 'released' }).code === 'not-in-review',
  'a paid run has no review to resolve');

// --- the book: review run, forfeited --------------------------------------
const book2 = createDepotLedger();
book2.recordRun({ runId: 'run-x', containers: 50, rejects: 25, at: 1 });
const heldX = book2.totals().driverHeldCents;
const forfeit = book2.resolveReview('run-x', { outcome: 'forfeited', at: 2 });
ok(forfeit.ok && book2.totals().driverHeldCents === 0
  && book2.totals().houseCents === depotPayout(250).house + heldX,
  'forfeit moves the held share to the house');

// --- refusals --------------------------------------------------------------
ok(book.recordRun({ runId: 'run-1', containers: 1, rejects: 0 }).code === 'duplicate-run',
  'duplicate runId refused');
ok(book.recordRun({ runId: 'run-bad', containers: 10, rejects: 11 }).code === 'rejects-exceed-haul',
  'rejects over the haul refused');
ok(book.resolveReview('nope', { outcome: 'released' }).code === 'unknown-run',
  'resolving an unknown run refused');

// --- the chain verifies under the governor's own audit ----------------------
ok(book.verify().ok === true, 'depot book verifies (internal auditChain)');
ok(auditChain(book.receipts()).ok === true, 'depot book verifies under governor auditChain');
const tampered = book.receipts();
tampered[0].data.paidCents = 999999;
ok(auditChain(tampered).ok === false, 'a tampered copy fails its seal');

// --- the transitions move a real governor -----------------------------------
const governor = createGovernor();
const before = governor.totals().cashHandled;
const applied = governor.propose(book.governorTransitionFor('run-1'));
ok(applied.ok && governor.totals().cashHandled === before + 210,
  'governor folds the depot transition: cash-handled +210¢');

console.log(`DEPOT TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES PRESENT' : 'ALL PASS'}`);
