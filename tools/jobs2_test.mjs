// Headless acceptance test — CLOSURE LANE A, Unit 2: THE FULL
// JOB SYSTEM. Paper routes, commissions, and crew jobs join
// errands/depot/trike as real, playable loops: tier gates from
// the ladder, the crew job's faction gate read through
// Factions.checkGate against a real governor, pay derived from
// the dealt route (never rolled), commission receipts carrying
// their faction action for the host to propose.
// Run: node tools/jobs2_test.mjs
import { createGovernor } from '../client/js/systems/governor.js';
import { tryPromote } from '../client/js/systems/character.js';
import { createStreetGraph, findRoute, createJobSystem, JOBS_DIALS } from '../client/js/jobs.js';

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
  name: 'full-system', cash: 0,
  get tier() { return governor.totals().tier; },
};
const jobs = createJobSystem({ graph, rng: lcg(777), places, governor });
function pump(sys, maxSteps = 400000) {
  let steps = 0;
  while (sys.activeJobs().length && steps < maxSteps) { sys.update(0.25); steps += 1; }
}
function climbTo(tier) {
  // Climb through the governor's own doors + the promotion
  // wire (the promotion suite proves the jobs-earned path;
  // here the doors stand in for a life already lived).
  const needs = { T1: [25, 250], T2: [75, 1000], T3: [200, 3000] };
  while (governor.totals().tier !== tier) {
    const cur = governor.totals();
    const next = { T0: 'T1', T1: 'T2', T2: 'T3' }[cur.tier];
    const [rep, cash] = needs[next];
    if (cur.rep < rep) governor.propose({ type: 'rep-grant', amount: rep - cur.rep, source: 'jobs2-suite' });
    if (cur.cashHandled < cash) governor.propose({ type: 'cash-handled', amount: cash - cur.cashHandled, source: 'jobs2-suite' });
    const factionMin = { T1: null, T2: 25, T3: 50 }[next];
    let meterGuard = 0;
    while (factionMin !== null && Math.max(...Object.values(governor.totals().meters)) < factionMin && meterGuard < 12) {
      governor.propose({ type: 'faction-action', action: 'dealing' });
      meterGuard += 1;
    }
    if (!tryPromote(governor).promoted) throw new Error(`climb stuck at ${cur.tier}`);
  }
}

// ------------------------------------------------ tier refusals
ok(governor.totals().tier === 'T0', 'starts at T0');
let r = jobs.startPaperRoute(character, 'n00');
ok(!r.ok && r.code === 'tier-locked' && r.need === 'T1', 'paper route refuses at T0 (needs T1)');
r = jobs.startCommission(character, jobs.commissions[0].id, 'n00');
ok(!r.ok && r.code === 'tier-locked' && r.need === 'T2', 'commission refuses at T0 (needs T2)');
r = jobs.startCrewJob(character, 'n00');
ok(!r.ok && r.code === 'tier-locked' && r.need === 'T3', 'crew job refuses at T0 (needs T3)');

// ------------------------------------------------ paper route (T1)
climbTo('T1');
const cashBeforePaper = character.cash;
r = jobs.startPaperRoute(character, 'n00');
ok(r.ok && r.job.kind === 'paper-route', 'paper route starts at T1');
ok(r.job.data.stops.length === JOBS_DIALS.paperStopsPerRoute, 'the route is dealt face-up: 4 stops named at start');
pump(jobs);
const paperReceipt = jobs.receipts.find((x) => x.kind === 'paper-route');
const expectedPaper = JOBS_DIALS.paperStopsPerRoute * JOBS_DIALS.paperPayPerStopCents + JOBS_DIALS.paperRouteBonusCents;
ok(paperReceipt && paperReceipt.paidCents === expectedPaper,
  `paper route pays the derived sum: ${JOBS_DIALS.paperStopsPerRoute} stops × ${JOBS_DIALS.paperPayPerStopCents}¢ + ${JOBS_DIALS.paperRouteBonusCents}¢ bonus = ${expectedPaper}¢`);
ok(character.cash === cashBeforePaper + expectedPaper, 'the character purse is credited exactly the receipt');
ok(paperReceipt.governorTransition && paperReceipt.governorTransition.data.amount === expectedPaper,
  'the receipt carries its governor transition (the host proposes it verbatim)');

// ------------------------------------------------ commissions (T2)
r = jobs.startCommission(character, jobs.commissions[0].id, 'n00');
ok(!r.ok && r.code === 'tier-locked', 'commission still refuses at T1');
climbTo('T2');
ok(jobs.commissions.length === JOBS_DIALS.commissionBoardSize, 'the commission board stands dealt at 3 offers');
const def = jobs.commissions[0];
const carryRoute = findRoute(graph, def.fromNode, def.toNode);
const expectedPay = JOBS_DIALS.commissionPayBaseCents
  + Math.round(JOBS_DIALS.commissionPayPerMeterCents * (carryRoute.distancePx / JOBS_DIALS.pixelsPerMeter));
ok(def.payCents === expectedPay, 'commission pay is derived from the carry distance at deal time (no roll)');
const cashBeforeCommission = character.cash;
r = jobs.startCommission(character, def.id, 'n00');
ok(r.ok, 'commission starts at T2');
pump(jobs);
const commissionReceipt = jobs.receipts.find((x) => x.kind === 'commission');
ok(commissionReceipt && commissionReceipt.paidCents === def.payCents
  && character.cash === cashBeforeCommission + def.payCents, 'commission pays its dealt price');
ok(['dealing', 'outreach-work', 'security-shift'].includes(commissionReceipt.factionAction)
  && commissionReceipt.giver === def.giver,
  `the receipt carries the giver's faction action for the host to propose (${def.giver}: ${commissionReceipt.factionAction})`);
ok(jobs.commissions.length === JOBS_DIALS.commissionBoardSize, 'the board refills after a commission is taken');
ok(!jobs.startCommission(character, 'commission-post-nope', 'n00').ok, 'a phantom commission refuses by name');

// ------------------------------------------------ crew jobs (T3 + gate)
// Climb to T3 on OUTREACH's meter so the DEALERS gate stands shut.
for (let i = 0; i < 5; i += 1) governor.propose({ type: 'faction-action', action: 'outreach-work' });
climbTo('T3');
ok(governor.totals().tier === 'T3', 'climbed to T3');
ok(governor.totals().meters.DEALERS < 30, `DEALERS stands at ${governor.totals().meters.DEALERS} — under the crew gate`);
r = jobs.startCrewJob(character, 'n00');
ok(!r.ok && r.code === 'gate-closed' && r.gate === 'job:crew-work',
  'the crew job refuses at the dials\' faction gate (job:crew-work), read through checkGate');
for (let i = 0; i < 8; i += 1) governor.propose({ type: 'faction-action', action: 'dealing' });
ok(governor.totals().meters.DEALERS >= 30, 'dealing actions carried DEALERS over the gate');
const cashBeforeCrew = character.cash;
r = jobs.startCrewJob(character, 'n00');
ok(r.ok && r.job.kind === 'crew-job' && r.job.data.crew.length === JOBS_DIALS.crewPickupStops,
  'crew job starts with the gate open: 2 crew to collect');
pump(jobs);
const crewReceipt = jobs.receipts.find((x) => x.kind === 'crew-job');
ok(crewReceipt && crewReceipt.paidCents >= JOBS_DIALS.crewPayBaseCents
  && character.cash === cashBeforeCrew + crewReceipt.paidCents,
  `crew job pays its derived wage (${crewReceipt ? crewReceipt.paidCents : '?'}¢) into the purse`);
ok(crewReceipt.siteName && crewReceipt.crew.length === 2, 'the receipt names the crew and the site');

// --------------------------------------- gate honesty + determinism
const bareJobs = createJobSystem({ graph, rng: lcg(777), places });
const bareChar = { name: 'no-governor', cash: 0, tier: 'T3' };
r = bareJobs.startCrewJob(bareChar, 'n00');
ok(!r.ok && r.code === 'gate-unverifiable', 'without a governor the crew gate refuses unverifiable — never assumed open');
const twinA = createJobSystem({ graph, rng: lcg(99), places, governor });
const twinB = createJobSystem({ graph, rng: lcg(99), places, governor });
ok(JSON.stringify(twinA.commissions) === JSON.stringify(twinB.commissions),
  'same seed, same dealt commission board — generation is dealt, not rolled');

console.log(`\nJOBS2 TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
