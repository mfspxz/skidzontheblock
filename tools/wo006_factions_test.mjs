// WO-006 acceptance test: factions + respect.
//
// Proves, against the shipped dial values:
//   1. The spec 3.3 example actions move exactly the
//      specified meter pairs (dealing: DEALERS +, LAW -;
//      outreach work: OUTREACH +, DEALERS -), and the other
//      dial-table pairs move only their own two meters.
//   2. Meters clamp at the dial bounds (-100..+100).
//   3. Respect gates open/close exactly at dial thresholds
//      (faction gates and the tier gate on dealing).
//   4. Dealer price bands step at their dial boundaries.
//   5. LAW attention is a patrol-pressure band function of
//      the LAW meter: monotone, with exact band boundaries.

import { Dials } from '../client/js/systems/dials.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { Factions } from '../client/js/systems/factions.js';
import { requestPromotion } from '../client/js/systems/character.js';

let failures = 0;
function check(name, condition, detail = '') {
  if (condition) console.log(`  ok  ${name}`);
  else { failures += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`); }
}
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

Dials.reset();

// --- Opposed pairs, exactly as spec 3.3 specifies ----------
const g = createGovernor();
check('fresh meters are all zero', eq(Factions.meters(g), { DEALERS: 0, OUTREACH: 0, SECURITY: 0, LAW: 0 }));

let result = Factions.perform(g, 'dealing');
check('dealing commits', result.ok);
check('dealing: DEALERS +10, LAW -10, others untouched',
  eq(Factions.meters(g), { DEALERS: 10, OUTREACH: 0, SECURITY: 0, LAW: -10 }),
  JSON.stringify(Factions.meters(g)));

result = Factions.perform(g, 'outreach-work');
check('outreach-work commits', result.ok);
check('outreach-work: OUTREACH +10, DEALERS -10, others untouched',
  eq(Factions.meters(g), { DEALERS: 0, OUTREACH: 10, SECURITY: 0, LAW: -10 }),
  JSON.stringify(Factions.meters(g)));

Factions.perform(g, 'security-shift');
check('security-shift: SECURITY +10, DEALERS -10',
  eq(Factions.meters(g), { DEALERS: -10, OUTREACH: 10, SECURITY: 10, LAW: -10 }),
  JSON.stringify(Factions.meters(g)));

Factions.perform(g, 'inform');
check('inform: LAW +10, DEALERS -10',
  eq(Factions.meters(g), { DEALERS: -20, OUTREACH: 10, SECURITY: 10, LAW: 0 }),
  JSON.stringify(Factions.meters(g)));

const bad = Factions.perform(g, 'dance-party');
check('unknown action rejected, meters unchanged', !bad.ok && bad.code === 'unknown-action'
  && eq(Factions.meters(g), { DEALERS: -20, OUTREACH: 10, SECURITY: 10, LAW: 0 }));

// The receipt itself carries the resolved pair.
const dealingReceipt = g.receipts('life').find(r => r.type === 'faction-action' && r.data.action === 'dealing');
check('action receipt stores the concrete opposed pair',
  eq(dealingReceipt.data.effects, [{ faction: 'DEALERS', delta: 10 }, { faction: 'LAW', delta: -10 }]),
  JSON.stringify(dealingReceipt.data.effects));

// --- Clamping at dial bounds --------------------------------
const clampG = createGovernor();
for (let i = 0; i < 30; i += 1) Factions.perform(clampG, 'dealing');
check('meters clamp at +100 / -100',
  Factions.meters(clampG).DEALERS === 100 && Factions.meters(clampG).LAW === -100,
  JSON.stringify(Factions.meters(clampG)));

// --- Gates at dial thresholds --------------------------------
// Fine control: drop the dealing dial to 1/1 so the meter
// can be walked onto the gate boundary one point at a time.
Dials.set({ factions: { actions: { dealing: { plus: { amount: 1 }, minus: { amount: 1 } } } } });
const gateG = createGovernor();
for (let i = 0; i < 29; i += 1) Factions.perform(gateG, 'dealing');
let gate = Factions.checkGate(gateG, 'job:crew-work');
check('crew-work closed at DEALERS 29 (dial min 30)', !gate.open && gate.current === 29 && gate.required === 30, JSON.stringify(gate));
Factions.perform(gateG, 'dealing');
gate = Factions.checkGate(gateG, 'job:crew-work');
check('crew-work open at DEALERS 30', gate.open && gate.current === 30);
gate = Factions.checkGate(gateG, 'spot:squat');
check('squat spot open (dial min 10, meter 30)', gate.open);
gate = Factions.checkGate(gateG, 'audience:dealers');
check('dealer audience still closed (dial min 50)', !gate.open && gate.required === 50);
Dials.set({ factions: { gates: { 'job:crew-work': { min: 31 } } } });
check('raising the gate dial closes it again at 30', !Factions.checkGate(gateG, 'job:crew-work').open);
Dials.reset();

// Tier gate on the dealing job: same governor, promoted on
// receipts (rep + cash via proposals, faction min met).
for (let i = 0; i < 40; i += 1) {
  gateG.propose({ type: 'cash-handled', amount: 100 });
  gateG.propose({ type: 'rep-grant', amount: 5 });
}
check('dealing job closed at T0', !Factions.checkGate(gateG, 'job:dealing').open);
requestPromotion(gateG);
check('dealing job still closed at T1', !Factions.checkGate(gateG, 'job:dealing').open && gateG.totals().tier === 'T1');
requestPromotion(gateG);
gate = Factions.checkGate(gateG, 'job:dealing');
check('dealing job opens at T2', gate.open && gate.kind === 'tier' && gateG.totals().tier === 'T2', JSON.stringify(gate));
check('unknown gate reports closed with a code', Factions.checkGate(gateG, 'job:nope').open === false);

// --- Price bands ----------------------------------------------
const priceG = createGovernor();
check('price multiplier 1.1 at DEALERS 0 (band min -19)', Factions.priceMultiplier(priceG) === 1.1);
Factions.adjust(priceG, 'DEALERS', 20);
check('price multiplier 1.0 at DEALERS 20', Factions.priceMultiplier(priceG) === 1.0);
Factions.adjust(priceG, 'DEALERS', 30);
check('price multiplier 0.9 at DEALERS 50', Factions.priceMultiplier(priceG) === 0.9);
Factions.adjust(priceG, 'DEALERS', -80);
check('price multiplier 1.25 at DEALERS -30', Factions.priceMultiplier(priceG) === 1.25);

// --- LAW attention as patrol pressure --------------------------
const lawG = createGovernor();
let pressure = Factions.patrolPressure(lawG);
check('LAW 0 -> pressure level 1, suspicion floor 10', pressure.level === 1 && pressure.suspicionFloor === 10, JSON.stringify(pressure));
Factions.adjust(lawG, 'LAW', 19);
check('LAW 19 -> still level 1', Factions.patrolPressure(lawG).level === 1);
Factions.adjust(lawG, 'LAW', 1);
pressure = Factions.patrolPressure(lawG);
check('LAW 20 -> level 0, no floor, no aggro radius', pressure.level === 0 && pressure.suspicionFloor === 0 && pressure.aggroRadiusPx === 0);
Factions.adjust(lawG, 'LAW', -39);
check('LAW -19 -> level 1 (band boundary)', Factions.patrolPressure(lawG).level === 1);
Factions.adjust(lawG, 'LAW', -1);
pressure = Factions.patrolPressure(lawG);
check('LAW -20 -> level 2, suspicion floor 35', pressure.level === 2 && pressure.suspicionFloor === 35, JSON.stringify(pressure));
Factions.adjust(lawG, 'LAW', -29);
check('LAW -49 -> still level 2', Factions.patrolPressure(lawG).level === 2);
Factions.adjust(lawG, 'LAW', -1);
pressure = Factions.patrolPressure(lawG);
check('LAW -50 -> level 3, suspicion floor 60, fastest patrols',
  pressure.level === 3 && pressure.suspicionFloor === 60 && pressure.patrolSpeedScale > 1,
  JSON.stringify(pressure));

const levels = [20, 0, -20, -50, -100].map(law => {
  const probe = createGovernor();
  if (law) Factions.adjust(probe, 'LAW', law);
  return Factions.patrolPressure(probe).level;
});
check('pressure is monotone as LAW falls', eq(levels, [0, 1, 2, 3, 3]), JSON.stringify(levels));

console.log(failures === 0 ? '\nWO-006 TEST PASS' : `\nWO-006 TEST FAIL: ${failures} check(s) failed`);
process.exitCode = failures === 0 ? 0 : 1;
