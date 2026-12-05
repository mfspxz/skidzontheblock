// Headless acceptance test — GAP FIXES (Lane B, Wave 4, Unit 1).
// GAP-5: governor archived-lives accessor (count + bulk read).
// GAP-2: systems/adapter.js normalizes BOTH real emitter shapes
// (jobs.js nested, depot.js flat) to the flat shape
// governor.propose() consumes — proven against the real
// emitters, not fixtures of their shapes.
// Run: node tools/gap_fixes_test.mjs
import { createGovernor, auditChain } from '../client/js/systems/governor.js';
import { normalizeTransition, transitionFromReceipt } from '../client/js/systems/adapter.js';
import { createStreetGraph, createJobSystem } from '../client/js/jobs.js';
import { createDepotLedger } from '../client/js/depot.js';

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
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- GAP-5: archived-lives accessor ----------
console.log('GAP-5 archived lives');
{
  const gov = createGovernor();
  ok(gov.archivedLivesCount() === 0, 'fresh governor: archived count 0');
  ok(deepEq(gov.archivedLives(), []), 'fresh governor: archived read is empty');

  gov.propose({ type: 'rep-grant', amount: 30, source: 'test' });
  gov.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
  const lifeBefore = gov.receipts('life');
  const started = gov.startLife();
  ok(started.archivedLives === 1 && gov.archivedLivesCount() === 1,
    'after startLife: count accessor agrees with startLife return (1)');
  ok(deepEq(gov.archivedLives()[0], lifeBefore), 'bulk read returns the archived life whole');
  ok(deepEq(gov.archivedLife(0), lifeBefore), 'archivedLife(0) agrees with the bulk read');
  ok(auditChain(gov.archivedLives()[0]).ok, 'archived chain audits clean through the accessor');

  gov.propose({ type: 'cash-handled', amount: 100, source: 'errand-pay' });
  gov.startLife();
  ok(gov.archivedLivesCount() === 2 && gov.archivedLives().length === 2, 'second death: count 2');
  ok(gov.archivedLives()[1].length === 1 && gov.archivedLives()[1][0].data.amount === 100,
    'second archive holds the second life only');

  const copy = gov.archivedLives();
  copy[0].push({ seq: 99, type: 'forged' });
  copy.length = 0;
  ok(gov.archivedLivesCount() === 2 && gov.archivedLives()[0].length === lifeBefore.length,
    'accessor returns clones — caller mutation cannot reach the archive');
}

// ---------- GAP-2: the adapter against the REAL jobs emitter ----------
console.log('GAP-2 jobs.js (nested emitter)');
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
{
  const sys = createJobSystem({ graph, places, rng: lcg(11) });
  const char = { name: 'gap-kid', cash: 0, tier: 'T0', respect: {} };
  const post = sys.board[0];
  const res = sys.startErrand(char, post.id, 'n00');
  ok(res.ok, 'errand starts on the real jobs system');
  let steps = 0;
  while (res.job.state !== 'done' && steps < 400000) { sys.update(0.25); steps += 1; }
  ok(res.job.state === 'done', 'errand completes end-to-end');
  const receipt = sys.receipts.find((r) => r.kind === 'errand');
  const raw = receipt.governorTransition;
  ok(raw && raw.data && raw.amount === undefined, 'jobs emits the NESTED shape (amount under .data)');

  const govRaw = createGovernor();
  const rejected = govRaw.propose(raw);
  ok(!rejected.ok && rejected.code === 'invalid-amount',
    'the gap is real: the governor rejects the raw nested shape');

  const flat = transitionFromReceipt(receipt);
  ok(flat && flat.type === 'cash-handled' && flat.amount === post.payCents
    && flat.source === 'errand-pay' && flat.data === undefined,
  'adapter flattens the jobs receipt transition (amount/source at top, no .data)');
  const gov = createGovernor();
  const verdict = gov.propose(flat);
  ok(verdict.ok && gov.totals().cashHandled === post.payCents,
    'governor accepts the adapted jobs transition; totals fold the pay');
  ok(deepEq(normalizeTransition(flat), flat), 'normalize is idempotent on the jobs shape');
}

// ---------- GAP-2: the adapter against the REAL depot emitter ----------
console.log('GAP-2 depot.js (flat emitter)');
{
  const book = createDepotLedger();
  book.recordRun({ runId: 'run-1', containers: 100, rejects: 0, at: 10, characterId: 'kid' });
  const direct = book.governorTransitionFor('run-1');
  ok(direct && direct.amount === 210 && direct.data === undefined,
    'depot emits the FLAT shape from governorTransitionFor');
  ok(deepEq(normalizeTransition(direct), direct), 'adapter passes the flat shape through unchanged');

  const gov = createGovernor();
  ok(gov.propose(normalizeTransition(direct)).ok && gov.totals().cashHandled === 210,
    'governor accepts the adapted depot transition');

  // The review-release path carries its transition under
  // receipt.data — transitionFromReceipt must find it there.
  book.recordRun({ runId: 'run-2', containers: 100, rejects: 30, at: 20 });
  ok(book.governorTransitionFor('run-2') === null, 'held run emits no transition (null stays null)');
  ok(normalizeTransition(null) === null && transitionFromReceipt({ data: { governorTransition: null } }) === null,
    'explicit null transitions normalize to null');
  const rel = book.resolveReview('run-2', { outcome: 'released', at: 30 });
  const fromData = transitionFromReceipt(rel.receipt);
  ok(fromData && fromData.amount === 147 && fromData.source === 'depot-payout',
    'adapter finds the release transition under receipt.data');
  ok(gov.propose(fromData).ok && gov.totals().cashHandled === 357,
    'governor folds the release on top (210 + 147 = 357)');
}

// ---------- adapter refusals ----------
console.log('adapter refusals');
ok(normalizeTransition(undefined) === null && normalizeTransition('cash-handled') === null,
  'non-objects normalize to null');
ok(normalizeTransition({ data: { amount: 5 } }) === null, 'a transition with no type is refused');
ok(transitionFromReceipt({ kind: 'errand' }) === null, 'a receipt with no transition yields null');
ok(transitionFromReceipt(null) === null, 'a null receipt yields null');

console.log(`GAP FIXES DONE: ${checks} checks`);
if (process.exitCode) console.error('GAP FIXES: FAILURES PRESENT');
