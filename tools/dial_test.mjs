// dial_test.mjs — WO-19 THE DIAL (receipts/WO19-DIAL.md).
//
// The dial is the RFC-004 addendum's documented exception:
// a simulation of how INSTITUTIONS treat the character,
// documented as such — not a trait of the character. Proven
// here:
//   A. the data is well-formed and the neutral level is
//      exactly neutral (every multiplier 1.0, every
//      addition 0), with institutional pressure monotonic
//      across the levels;
//   B. dial = neutral reproduces the baseline exactly —
//      the response equals the base-rate formulas restated
//      independently below, and an omitted dial is the
//      neutral dial, byte for byte;
//   C. the counterfactual: behaviour and event-history
//      inputs held constant (deep-frozen, and proven
//      unmutated) while only the dial moves — institutional
//      response changes, and fixed rolls flip outcomes;
//   D. determinism, roll resolution, caps under maximum
//      pressure, and loud failure on undefined dials;
//   E. the source scan: no identity field name appears
//      anywhere in the response module or its data — the
//      function cannot read what is not there.
//
// Run: node tools/dial_test.mjs

import { readFileSync } from 'node:fs';

const {
  institutionalResponse, dialLevel, listDialLevels,
  NEUTRAL_DIAL_ID, DIAL_FRAMING, DIAL_DOCUMENTATION, DIAL_DIALS,
} = await import('../client/js/systems/dial.js');
const DIAL_DATA = JSON.parse(readFileSync(new URL('../client/data/dial.json', import.meta.url), 'utf8'));

let failures = 0;
let total = 0;
function check(cond, label) {
  total += 1;
  if (cond) console.log(`  ok ${label}`);
  else { failures += 1; console.error(`  FAIL ${label}`); }
}
function eq(a, b, label) {
  check(JSON.stringify(a) === JSON.stringify(b), `${label} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);
}

console.log('A. data shape, neutral level, monotonic pressure');
const MULTIPLIERS = ['policeAttention', 'forceMultiplier', 'serviceWaitMultiplier', 'bylawEnforcement', 'shopScrutiny'];
const ADDITIONS = ['stopAdd', 'idCheckAdd', 'serviceDenialAdd', 'fineAdd', 'moveAlongAdd', 'shopRefusalAdd', 'shopSurveillanceAdd'];
{
  const levels = listDialLevels();
  check(levels.length === 5, `five dial levels (got ${levels.length})`);
  eq(levels.map((l) => l.index), [0, 1, 2, 3, 4], 'level indices are 0..4 in order');
  check(new Set(levels.map((l) => l.id)).size === levels.length, 'level ids unique');
  check(NEUTRAL_DIAL_ID === 'baseline' && levels[0].id === NEUTRAL_DIAL_ID, 'the neutral level is level 0, "baseline"');
  const neutral = levels[0];
  check(MULTIPLIERS.every((k) => neutral[k] === 1.0), 'neutral level: every multiplier is exactly 1.0');
  check(ADDITIONS.every((k) => neutral[k] === 0), 'neutral level: every addition is exactly 0');
  check([...MULTIPLIERS, ...ADDITIONS].every((k) => levels.every(
    (l, i) => i === 0 || l[k] >= levels[i - 1][k],
  )), 'institutional pressure is monotonic non-decreasing across levels on every channel');
  check(levels.every((l) => typeof l.institutionalBehaviour === 'string' && l.institutionalBehaviour.length > 0),
    'every level describes the INSTITUTIONS\u2019 behaviour');
  check(DIAL_FRAMING.manual.includes('not a stat of your character')
    && DIAL_FRAMING.manual.includes('how you are treated'),
  'the in-fiction framing names it as a simulation of institutional treatment, not a character stat');
  check(DIAL_DOCUMENTATION.exception.includes('not a trait of the character'),
    'the documented exception is carried in the data, in the addendum\u2019s own terms');
  eq(JSON.parse(JSON.stringify(DIAL_DATA.levels)), levels, 'module levels are the data file\u2019s levels, verbatim');
}

console.log('B. dial = neutral reproduces the baseline exactly');
// One fixed resident: standing on the block doing something
// minor, papers in order, two stops and a fine and a service
// strike already on the institutional record.
const BEHAVIOUR = { offenceLevel: 1, contrabandVisible: false, documentsPresented: true, compliant: true };
const HISTORY = { priorStops: 2, priorFines: 1, activeWarrants: 0, serviceStrikes: 1, shopIncidents: 0 };
{
  const atNeutral = institutionalResponse({ dial: 'baseline', behaviour: BEHAVIOUR, history: HISTORY });
  // The base-rate formulas, restated from client/data/
  // dial.json independently of the module under test.
  check(atNeutral.police.stopChance === 0.19, `baseline stopChance = 0.02+0.13+0.02*2 = 0.19 (got ${atNeutral.police.stopChance})`);
  check(atNeutral.police.idCheckChance === 0.48, `baseline idCheckChance = 0.30+0.12+0.03*2 = 0.48 (got ${atNeutral.police.idCheckChance})`);
  check(atNeutral.police.forceChance === 0.06, `baseline forceChance = 0.01+0.05 = 0.06 (got ${atNeutral.police.forceChance})`);
  check(atNeutral.service.denialChance === 0.05, `baseline denialChance = 0.01+0.04 = 0.05 (got ${atNeutral.service.denialChance})`);
  check(atNeutral.service.waitMinutes === 25, `baseline waitMinutes = 20+5 = 25 (got ${atNeutral.service.waitMinutes})`);
  check(atNeutral.bylaw.fineChance === 0.15, `baseline fineChance = 0.03+0.10+0.02 = 0.15 (got ${atNeutral.bylaw.fineChance})`);
  check(atNeutral.bylaw.moveAlongChance === 0.11, `baseline moveAlongChance = 0.02+0.08+0.01 = 0.11 (got ${atNeutral.bylaw.moveAlongChance})`);
  check(atNeutral.shop.refusalChance === 0.01, `baseline refusalChance = 0.01 (got ${atNeutral.shop.refusalChance})`);
  check(atNeutral.shop.surveillanceChance === 0.05, `baseline surveillanceChance = 0.05 (got ${atNeutral.shop.surveillanceChance})`);
  eq(institutionalResponse({ behaviour: BEHAVIOUR, history: HISTORY }), atNeutral,
    'an omitted dial IS the neutral dial, byte for byte');
  eq(institutionalResponse({ dial: 0, behaviour: BEHAVIOUR, history: HISTORY }), atNeutral,
    'dial by index 0 equals dial by id "baseline"');
  check(atNeutral.police.stopped === null && atNeutral.service.denied === null
    && atNeutral.bylaw.fined === null && atNeutral.shop.refused === null,
  'without rolls, outcomes are null and only chances are returned');
}

console.log('C. counterfactual — behaviour + history held constant, only the dial moves');
{
  const behaviour = Object.freeze({ ...BEHAVIOUR });
  const history = Object.freeze({ ...HISTORY });
  const behaviourBefore = JSON.stringify(behaviour);
  const historyBefore = JSON.stringify(history);
  const sweep = listDialLevels().map((l) => institutionalResponse({ dial: l.id, behaviour, history }));
  const stops = sweep.map((r) => r.police.stopChance);
  check(stops.every((v, i) => i === 0 || v > stops[i - 1]),
    `police stop chance rises at every dial step on identical behaviour+history (${stops.join(' → ')})`);
  check(sweep[4].service.denialChance > sweep[0].service.denialChance
    && sweep[4].service.waitMinutes > sweep[0].service.waitMinutes
    && sweep[4].bylaw.fineChance > sweep[0].bylaw.fineChance
    && sweep[4].shop.refusalChance > sweep[0].shop.refusalChance
    && sweep[4].police.forceChance > sweep[0].police.forceChance,
  'every institutional channel leans harder at the top of the dial than at baseline');
  // A roll of 0.30 walks past a baseline stop (0.19) and is
  // stopped dead at the top of the dial (0.97 cap): the
  // institutions changed; the resident did not.
  const rolls = { police: 0.30 };
  check(institutionalResponse({ dial: 'baseline', behaviour, history, rolls }).police.stopped === false,
    'roll 0.30: not stopped at baseline (chance 0.19)');
  check(institutionalResponse({ dial: 'hunted', behaviour, history, rolls }).police.stopped === true,
    'roll 0.30: stopped at the top of the dial — same resident, same behaviour, same roll');
  check(JSON.stringify(behaviour) === behaviourBefore && JSON.stringify(history) === historyBefore,
    'the response function does not mutate its behaviour or history inputs');
}

console.log('D. determinism, caps, loud failure');
{
  const a = institutionalResponse({ dial: 'flagged', behaviour: BEHAVIOUR, history: HISTORY, rolls: { police: 0.5, service: 0.5 } });
  const b = institutionalResponse({ dial: 'flagged', behaviour: BEHAVIOUR, history: HISTORY, rolls: { police: 0.5, service: 0.5 } });
  eq(a, b, 'same dial + behaviour + history + rolls → identical response');
  const maxed = institutionalResponse({
    dial: 'hunted',
    behaviour: { offenceLevel: 3, contrabandVisible: true, documentsPresented: false, compliant: false },
    history: { priorStops: 40, priorFines: 40, activeWarrants: 6, serviceStrikes: 30, shopIncidents: 30 },
  });
  check(maxed.police.stopChance <= 0.97 && maxed.police.idCheckChance <= 0.98
    && maxed.police.forceChance <= 0.90 && maxed.service.denialChance <= 0.95
    && maxed.bylaw.fineChance <= 0.97 && maxed.shop.refusalChance <= 0.95
    && maxed.shop.surveillanceChance <= 0.98,
  'every chance stays under its cap at maximum dial + maximum history');
  let threw = false;
  try { dialLevel('no-such-level'); } catch { threw = true; }
  check(threw, 'an undefined dial level fails loud instead of simulating something unnamed');
  threw = false;
  try { institutionalResponse({ dial: 'baseline', behaviour: { offenceLevel: 9 }, history: HISTORY }); } catch { threw = true; }
  check(threw, 'an out-of-range behaviour input fails loud');
}

console.log('E. source scan — the response function reads no identity field');
{
  // Field-shaped names for characteristics of a person. If
  // any of these ever appears in the module or its data,
  // the model has started reading the resident instead of
  // the institutions, and this suite goes red.
  const FORBIDDEN = [
    'skin', 'race', 'racial', 'ethnic', 'gender', 'ancestr',
    'nationalit', 'religion', 'appearance', 'disabilit',
    'identity', 'lineage', 'bloodline', 'caste',
  ];
  const moduleSource = readFileSync(new URL('../client/js/systems/dial.js', import.meta.url), 'utf8').toLowerCase();
  const dataSource = readFileSync(new URL('../client/data/dial.json', import.meta.url), 'utf8').toLowerCase();
  for (const token of FORBIDDEN) {
    check(!moduleSource.includes(token) && !dataSource.includes(token),
      `no "${token}" anywhere in dial.js or dial.json`);
  }
  // And positively: the only inputs the module destructures
  // are the dial, behaviour, history and rolls.
  check(moduleSource.includes('institutionalresponse({ dial, behaviour, history, rolls }'),
    'the response signature is exactly { dial, behaviour, history, rolls }');
}

console.log('F. the registry — DIAL_DIALS holds the loaded levels themselves');
{
  check(DIAL_DIALS.levels.length === DIAL_DATA.levels.length &&
    DIAL_DIALS.levels.every((level, i) => level === dialLevel(i)),
    'every registry level is the very record dialLevel resolves');
  check(DIAL_DIALS.neutralLevel === NEUTRAL_DIAL_ID &&
    dialLevel() === DIAL_DIALS.levels.find((level) => level.id === NEUTRAL_DIAL_ID),
    'the registry neutral id names the record an omitted dial resolves to');
  check(JSON.stringify(DIAL_DIALS.baseRates) === JSON.stringify(DIAL_DATA.baseRates),
    "the registry base rates are the data file's stated formulas");
}

console.log(`\nDIAL: ${total} checks, ${failures} failures`);
if (failures > 0) process.exitCode = 1;
