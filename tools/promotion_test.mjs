// Headless acceptance test — CLOSURE LANE A, Unit 1: THE
// PROMOTION WIRE. The gap audit's keystone gap: requestPromotion
// had zero call sites and the ladder was frozen at T0. Here a
// scripted life climbs for real: job receipts flow through the
// adapter into the governor (the exact path main.js runs),
// rep lands through the governor's own doors, and tryPromote —
// the loop's door — fires the promotion the moment the fold
// meets the dials, and not one receipt sooner.
// Run: node tools/promotion_test.mjs
import { createGovernor } from '../client/js/systems/governor.js';
import { statusOf, requestPromotion, tryPromote } from '../client/js/systems/character.js';
import { transitionFromReceipt } from '../client/js/systems/adapter.js';
import { Dials } from '../client/js/systems/dials.js';
import { createStreetGraph, createJobSystem } from '../client/js/jobs.js';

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

// Fixture twin (the jobs_test grid).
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

const governor = createGovernor();
const character = {
  name: 'scripted-life', cash: 0,
  get tier() { return governor.totals().tier; },
};
const jobs = createJobSystem({ graph, rng: lcg(4242), places });

// The host's receipt path, verbatim in shape: every jobs
// receipt's transition is normalized by the adapter and
// proposed to the governor (main.js routes it through the
// sync client, which applies to this same governor).
let receiptsSeen = 0;
function collectReceipts() {
  while (receiptsSeen < jobs.receipts.length) {
    const receipt = jobs.receipts[receiptsSeen];
    receiptsSeen += 1;
    const transition = transitionFromReceipt(receipt);
    if (transition) {
      const r = governor.propose(transition);
      if (!r.ok) throw new Error(`governor refused a job transition: ${r.code}`);
    }
  }
}
function pump(maxSteps = 200000) {
  let steps = 0;
  while (jobs.activeJobs().length && steps < maxSteps) { jobs.update(0.25); steps += 1; }
  collectReceipts();
}
function runErrand() {
  const post = jobs.board[0];
  const started = jobs.startErrand(character, post.id, 'n00');
  if (!started.ok) throw new Error(`errand refused: ${started.code}`);
  pump();
}

// --- the frozen ladder, before any wire ---------------------
ok(governor.totals().tier === 'T0', 'the scripted life starts at T0');
const trikeEarly = jobs.startTrikeShift(character, 'n00');
ok(!trikeEarly.ok && trikeEarly.code === 'tier-locked' && trikeEarly.need === 'T1',
  'trike refuses at T0 with tier-locked / needs T1 (the audit\'s frozen ladder)');
const chainBefore = governor.receipts('life').length;
const earlyTry = tryPromote(governor);
ok(!earlyTry.promoted && earlyTry.code === 'threshold-not-met',
  'tryPromote declines while the fold is short — and says why');
ok(governor.receipts('life').length === chainBefore,
  'a declined tryPromote writes NO receipt (the governor is never spammed)');
const directRefusal = requestPromotion(governor);
ok(!directRefusal.ok && directRefusal.code === 'threshold-not-met',
  'requestPromotion itself still refuses on the governor\'s own re-check');

// --- earn toward T1: rep 25 + cashHandled 250 (the dials) ---
const t1 = Dials.get().status.tiers.T1;
ok(t1.rep === 25 && t1.cashHandled === 250, 'T1 dials read live: rep 25, cashHandled 250');
governor.propose({ type: 'rep-grant', amount: t1.rep, source: 'promotion-suite' });
let guard = 0;
while (governor.totals().cashHandled < t1.cashHandled && guard < 12) { runErrand(); guard += 1; }
ok(governor.totals().cashHandled >= t1.cashHandled,
  `job receipts carried cashHandled to ${governor.totals().cashHandled} through the adapter`);
const statusBefore = statusOf(governor);
ok(statusBefore.next && statusBefore.next.tier === 'T1'
  && statusBefore.next.needs.rep.met && statusBefore.next.needs.cashHandled.met,
  'statusOf reads the T1 conditions met, live from the fold');

// --- the wire fires ------------------------------------------
const promoted = tryPromote(governor);
ok(promoted.promoted && promoted.from === 'T0' && promoted.to === 'T1',
  'tryPromote promotes T0 → T1 the moment the dials are met');
ok(promoted.opened.includes('trike-shifts') && promoted.opened.includes('paper-routes'),
  `the promotion names what opened: ${promoted.opened.join(', ')}`);
ok(governor.totals().tier === 'T1', 'the governor fold itself now reads T1');
const trikeNow = jobs.startTrikeShift(character, 'n00');
ok(trikeNow.ok, 'trike shifts start the moment T1 lands (the unlock is real)');
pump();
ok(jobs.receipts.some((r) => r.kind === 'trike'), 'the unlocked trike shift completes and pays');
const again = tryPromote(governor);
ok(!again.promoted && again.status.tier === 'T1', 'no double promotion: the next step is T2, unmet');

// --- T2 conditions read live ---------------------------------
const t2 = Dials.get().status.tiers.T2;
const nextView = statusOf(governor).next;
ok(nextView.tier === 'T2'
  && nextView.needs.rep.need === t2.rep
  && nextView.needs.cashHandled.need === t2.cashHandled
  && nextView.needs.faction && nextView.needs.faction.need === t2.factionMin,
  'T2\'s three conditions (rep / cashHandled / factionMin) read live from the dials');
ok(nextView.needs.faction.have === Math.max(...Object.values(governor.totals().meters)),
  'the faction condition reads the best meter, as the governor folds it');

// --- climb to T2 through the real doors -----------------------
governor.propose({ type: 'rep-grant', amount: t2.rep - governor.totals().rep, source: 'promotion-suite' });
for (let i = 0; i < 3; i += 1) governor.propose({ type: 'faction-action', action: 'dealing' });
ok(Math.max(...Object.values(governor.totals().meters)) >= t2.factionMin,
  'faction-actions carried the best meter over the T2 factionMin');
guard = 0;
while (governor.totals().cashHandled < t2.cashHandled && guard < 20) { runErrand(); guard += 1; }
const promoted2 = tryPromote(governor);
ok(promoted2.promoted && promoted2.to === 'T2'
  && promoted2.opened.includes('dealing') && promoted2.opened.includes('commissions'),
  'T1 → T2 promotes through the same door; dealing + commissions open');
ok(governor.verifyChain().ok, 'both chains still verify after two promotions');

console.log(`\nPROMOTION TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
