// Closure Lane G acceptance — systems/witness.js +
// systems/stealth.js (CRIME-SIM-SYSTEMS §A/§F/§G).
// Proven here, all geometry, no dice:
//   - a dealt deal in a crowd produces witnesses: the
//     facing see it (exposure × time × perception), the
//     turned hear it, the far/turned-away miss it;
//   - SECURITY witnesses report; reports travel and land
//     on the EXISTING law path (Factions.adjust on LAW,
//     folded by a real governor; patrolPressure rises);
//   - the same deal in an empty alley produces nothing;
//   - a grandmother confronts (role row, generic data);
//   - a report can be interrupted — the counterplay;
//   - stealth visibility is a pure derived function
//     (dark + still is worth exactly the dials' worth);
//   - determinism: the same scene replays identically;
//   - grep: no Math.random in either module.
import { readFileSync } from 'node:fs';
import { createGovernor } from '../client/js/systems/governor.js';
import { Factions } from '../client/js/systems/factions.js';
import { createEventBus } from '../client/js/systems/bus.js';
import { createWitnessSystem, WITNESS_DIALS, reactionFor } from '../client/js/systems/witness.js';
import { visibilityOf, STEALTH_DIALS } from '../client/js/systems/stealth.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log(`FAIL: ${label}`); }
}
function eq(a, b, label) { ok(a === b, `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

// ---------- stealth: the derived visibility ----------
console.log('stealth visibility');
{
  const dark = visibilityOf({ light: 0, speedPxS: 0 });
  eq(dark.visibility, 0.25 * 0.55, 'dark + still composes from the dial factors');
  eq(dark.band, 'hidden', 'dark + still reads hidden');
  const brazen = visibilityOf({ light: 1, speedPxS: 200, carryingOpenly: true });
  eq(brazen.visibility, 1, 'daylight + running + product in hand caps at 1');
  eq(brazen.band, 'exposed', 'brazen reads exposed');
  const dim = visibilityOf({ light: 0.5, speedPxS: 50 });
  eq(dim.band, 'dim', 'half-light walking reads dim');
  eq(dim.factors.motion, 1.0, 'walking speed is the neutral motion factor');
  const again = visibilityOf({ light: 0, speedPxS: 0 });
  eq(again.visibility, dark.visibility, 'visibility is a pure function (same inputs, same number)');
}

// ---------- scene 1: a deal in a crowd ----------
console.log('crowd deal');
const ACT = { id: 'deal-1', kind: 'dealing', x: 1000, y: 1000, visibility: 1 };
// DEAD-FRAME SWEEP (2026-11-24): scene offsets below were
// authored as px at the old 8 px/m frame (Marla 60 px =
// 7.5 m from the act; Dusty 100 px = 12.5 m, just past the
// 11.25 m street-noise radius). WITNESS_DIALS are now
// restated in metres × the world's one scale (32 px/m), so
// every offset here is ×4 — the same authored metres, the
// same verdicts. Facing angles are scale-invariant.
function crowd() {
  return [
    { name: 'Marla', type: 'regular', faction: null, x: 1240, y: 1000, facing: 'left' },
    { name: 'Doyle', type: 'security', faction: 'SECURITY', x: 800, y: 1160, facing: Math.atan2(-40, 50) },
    { name: 'Ana', type: 'outreach', faction: 'OUTREACH', x: 760, y: 840, facing: Math.atan2(40, 60) },
    { name: 'Dusty', type: 'dealer', faction: 'DEALERS', x: 600, y: 1000, facing: 'left' },
    { name: 'Pru', type: 'regular', faction: null, x: 1000, y: 1340, facing: 'down' },
  ];
}
{
  const g = createGovernor();
  const bus = createEventBus();
  const reported = [];
  bus.on('witness-reported', (r) => reported.push(r.payload ?? r));
  const w = createWitnessSystem({ governor: g, bus });
  const lawBefore = g.totals().meters.LAW;
  const pressureBefore = Factions.patrolPressure(g);

  const bodies = crowd();
  let records = [];
  for (let i = 0; i < 4; i += 1) records = w.observe(ACT, bodies, { dtS: 0.5 });
  const byName = Object.fromEntries(records.map((r) => [r.name, r]));

  eq(byName.Marla.verdict, 'saw', 'Marla, facing the deal at 240px (7.5 m), sees it');
  eq(byName.Marla.via, 'vision', 'Marla saw by vision');
  ok(byName.Marla.exposureS >= 1.5, 'Marla\'s exposure time accumulated across ticks');
  ok(/saw dealing/.test(byName.Marla.cause), 'Marla\'s record names who, what, how (cause)');
  eq(byName.Marla.reaction, 'watch', 'a civilian watching a deal: watch (table)');
  eq(byName.Doyle.verdict, 'saw', 'Doyle (security) sees it');
  eq(byName.Doyle.reaction, 'report', 'security reports a deal (table)');
  eq(byName.Ana.reaction, 'watch', 'outreach watches (table)');
  eq(byName.Dusty.verdict, 'missed', 'Dusty, back turned and past the noise radius, misses it');
  eq(byName.Pru.verdict, 'heard', 'Pru, back turned inside the noise radius, hears it');
  eq(byName.Pru.via, 'noise', 'Pru\'s sense is named: noise');
  eq(byName.Marla.awareness, 'alerted', 'a witness who saw is alerted (canon states)');

  // The report travels, then lands on the law path.
  eq(w.travellingReports().length, 1, 'exactly one report is travelling (Doyle)');
  eq(w.travellingReports()[0].target, 'phone', 'no LAW body present: the report walks to a phone');
  w.update(WITNESS_DIALS.reportToPhoneS - 1);
  eq(g.totals().meters.LAW, lawBefore, 'the LAW meter does not move before the report lands');
  const landed = w.update(1);
  eq(landed.length, 1, 'the report lands when its dealt delay runs out');
  eq(g.totals().meters.LAW, lawBefore - WITNESS_DIALS.reportLawDelta,
    'the landed report moves LAW through Factions.adjust (the existing path)');
  ok(/reached the phone/.test(landed[0].cause), 'the landed cause names the witness and the route');
  eq(reported.length, 1, 'the bus heard witness-reported exactly once');

  // A second reporting witness compounds pressure: the
  // band itself rises (suspicionFloor is the loop's read).
  const w2 = createWitnessSystem({ governor: g });
  const act2 = { ...ACT, id: 'deal-2' };
  const bodies2 = crowd();
  for (let i = 0; i < 4; i += 1) w2.observe(act2, bodies2, { dtS: 0.5 });
  w2.update(WITNESS_DIALS.reportToPhoneS);
  eq(g.totals().meters.LAW, lawBefore - 2 * WITNESS_DIALS.reportLawDelta, 'two landed reports fold twice');
  ok(Factions.patrolPressure(g).suspicionFloor > pressureBefore.suspicionFloor,
    'patrol pressure (factions.js) rises on the folded meter — no forked suspicion pool');
}

// ---------- scene 2: the same deal, empty alley ----------
console.log('empty alley');
{
  const g = createGovernor();
  const w = createWitnessSystem({ governor: g });
  const alley = [
    { name: 'Far', type: 'regular', faction: null, x: 3400, y: 1000, facing: 'left' },
    { name: 'Deaf', type: 'regular', faction: null, x: 1000, y: 2200, facing: 'down' },
  ];
  let records = [];
  for (let i = 0; i < 4; i += 1) records = w.observe(ACT, alley, { dtS: 0.5 });
  ok(records.every((r) => r.verdict === 'missed'), 'nobody in the alley perceives the deal');
  eq(w.travellingReports().length, 0, 'no witnesses, no reports');
  w.update(120);
  eq(g.totals().meters.LAW, 0, 'the LAW meter never moves');
  eq(w.landedReports().length, 0, 'nothing lands');
}

// ---------- scene 3: the grandmother confronts ----------
console.log('grandmother');
{
  const w = createWitnessSystem({});
  const gran = [{ name: 'Gran', type: 'grandmother', faction: null, x: 1200, y: 1000, facing: 'left' }];
  let records = [];
  for (let i = 0; i < 4; i += 1) records = w.observe(ACT, gran, { dtS: 0.5 });
  eq(records[0].verdict, 'saw', 'Gran sees the deal');
  eq(records[0].reaction, 'confront', 'the role row confronts — data, not a hardcoded line');
  eq(reactionFor({ type: 'grandmother', faction: null }, ACT), 'confront', 'the table lookup agrees');
  eq(reactionFor({ type: 'regular', faction: 'DEALERS' }, { kind: 'dealing' }), 'ignore',
    'a dealer watching a deal minds his business (faction row)');
  eq(reactionFor({ type: 'regular', faction: null }, { kind: 'violence' }), 'report',
    'a civilian who sees violence reports it');
}

// ---------- scene 4: interrupt the report ----------
console.log('interrupt');
{
  const g = createGovernor();
  const w = createWitnessSystem({ governor: g });
  const bodies = crowd();
  for (let i = 0; i < 4; i += 1) w.observe(ACT, bodies, { dtS: 0.5 });
  const [travelling] = w.travellingReports();
  ok(!!travelling, 'a report is travelling');
  eq(w.interrupt(travelling.witnessId), true, 'the player reaches the witness first: report stopped');
  eq(w.interrupt(travelling.witnessId), false, 'a stopped report cannot be stopped twice');
  w.update(120);
  eq(g.totals().meters.LAW, 0, 'an interrupted report never reaches the LAW meter');
}

// ---------- scene 5: darkness is worth its dial ----------
console.log('darkness');
{
  const w = createWitnessSystem({});
  const watcher = [{ name: 'Marla', type: 'regular', faction: null, x: 1240, y: 1000, facing: 'left' }];
  const darkAct = { id: 'deal-dark', kind: 'dealing', x: 1000, y: 1000, visibility: visibilityOf({ light: 0, speedPxS: 0 }).visibility };
  let records = [];
  for (let i = 0; i < 4; i += 1) records = w.observe(darkAct, watcher, { dtS: 0.5 });
  eq(records[0].verdict, 'heard', 'in the dark, 2s of exposure is not enough to see (noise still reaches her)');
  ok(records[0].attention < 1, 'attention accrues at the visibility-scaled rate');
  eq(records[0].awareness, 'suspicious', 'partial attention reads suspicious, not alerted');
}

// ---------- scene 6: a LAW witness radios it in ----------
console.log('law witness');
{
  const g = createGovernor();
  const w = createWitnessSystem({ governor: g });
  const beat = [
    { name: 'Park', type: 'law', faction: 'LAW', x: 1200, y: 1000, facing: 'left' },
    { name: 'Doyle', type: 'security', faction: 'SECURITY', x: 800, y: 1160, facing: Math.atan2(-40, 50) },
  ];
  for (let i = 0; i < 4; i += 1) w.observe(ACT, beat, { dtS: 0.5 });
  const targets = w.travellingReports().map((r) => r.target);
  ok(targets.every((t) => t === 'law'), 'with a LAW body present, reports route to the law');
  w.update(WITNESS_DIALS.reportToLawS);
  eq(w.landedReports().length, 2, 'both reports land on the radio-fast delay');
  eq(g.totals().meters.LAW, -2 * WITNESS_DIALS.reportLawDelta, 'both fold onto the LAW meter');
}

// ---------- determinism + discipline ----------
console.log('determinism');
{
  const run = () => {
    const w = createWitnessSystem({});
    const bodies = crowd();
    let records = [];
    for (let i = 0; i < 4; i += 1) records = w.observe(ACT, bodies, { dtS: 0.5 });
    return JSON.stringify(records.map((r) => [r.name, r.verdict, r.reaction, r.cause]));
  };
  eq(run(), run(), 'the same dealt scene produces byte-identical witness records');
  const wsrc = readFileSync(new URL('../client/js/systems/witness.js', import.meta.url), 'utf8');
  const ssrc = readFileSync(new URL('../client/js/systems/stealth.js', import.meta.url), 'utf8');
  ok(!/Math\.random/.test(wsrc) && !/Math\.random/.test(ssrc), 'no Math.random in witness.js or stealth.js');
  ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(wsrc), 'witness.js has no network surface');
}

console.log(`\nWITNESS TEST DONE: ${checks} checks, ${failures} failures`);
if (failures) process.exit(1);
console.log('WITNESS OK');
