// Headless acceptance test — THE PIGS (WO-9 powers + WO-12 harassers).
//
// Proves, against the REAL module (client/js/systems/pigs.js):
//   1. ROSTER COMPLETENESS: every pig named in docs/ENEMY-ROSTER.md
//      is present with its authored role — the 8 Pig Powers, the 2
//      WO-9 base ranks, the 6 Chauvinist Pigs — and the parked
//      hobo warmage is NOT here (not an enemy order).
//   2. JURISDICTION + POWERS: every authority pig carries both;
//      canAct honours them (a mall guard cannot raid; a bylaw pig
//      cannot work the port); escalation chains order by tier.
//   3. BEHAVIOUR STATES: the machines walk their legal paths,
//      refuse illegal ones, and EVENT HISTORY — never identity —
//      is what escalates (a third recorded infraction skips
//      OBSERVE; an authority consequence in a harasser's history
//      collapses ESCALATE to BACK_OFF).
//   4. THE INVARIANT: no identity-keyed data exists in the module,
//      and the step functions take (pig, state, event, history) —
//      there is no resident parameter whose identity could move
//      an outcome. Same inputs → same state, for any two callers.
// Run: node tools/pigs_test.mjs

import {
  PIGS, PIG_POWERS, BASE_PIGS, CHAUVINIST_PIGS, pigById,
  pigsInDomain, escalationChain, canAct,
  authorityStep, harasserStep,
  AUTHORITY_STATES, HARASSER_STATES,
  AUTHORITY_TRANSITIONS, HARASSER_TRANSITIONS, PIGS_DIALS,
} from '../client/js/systems/pigs.js';

let pass = 0, fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ok ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${detail}`); }
};

// ---- 1. roster completeness (docs/ENEMY-ROSTER.md, verbatim names)
console.log('roster completeness:');
const EXPECTED_POWERS = ['skypig', 'greenpig', 'mallpig', 'biipig', 'rcmpig', 'swatpig', 'undercoverpig', 'inbro'];
const EXPECTED_BASE = ['street-cop', 'train-pig'];
const EXPECTED_HARASSERS = ['skid', 'construction-worker', 'suit-guy', 'canucks-fan', 'lounge-lizard', 'old-man'];
check('8 Pig Powers, exact roster ids',
  JSON.stringify(PIG_POWERS.map((p) => p.id)) === JSON.stringify(EXPECTED_POWERS),
  PIG_POWERS.map((p) => p.id).join(','));
check('2 base ranks (street cop + train pig)',
  JSON.stringify(BASE_PIGS.map((p) => p.id)) === JSON.stringify(EXPECTED_BASE));
check('6 Chauvinist Pigs, exact roster ids',
  JSON.stringify(CHAUVINIST_PIGS.map((p) => p.id)) === JSON.stringify(EXPECTED_HARASSERS),
  CHAUVINIST_PIGS.map((p) => p.id).join(','));
check('16 pigs total, ids unique',
  PIGS.length === 16 && new Set(PIGS.map((p) => p.id)).size === 16);
check('hobo warmage absent (parked, not an enemy order)',
  !PIGS.some((p) => /warmage|hobo/i.test(p.id + p.name + p.title)));
check('roster titles land (skypig = Transit Overlord, greenpig = the escalation)',
  /Transit Overlord/.test(pigById('skypig').title) && /escalation/.test(pigById('greenpig').title));

// ---- 2. jurisdiction + powers
console.log('jurisdiction + powers:');
check('every authority pig has jurisdiction + powers',
  [...PIG_POWERS, ...BASE_PIGS].every((p) =>
    p.jurisdiction && p.jurisdiction.domains.length > 0 && p.powers.length > 0));
check('every harasser has haunts + behaviours',
  CHAUVINIST_PIGS.every((p) => p.haunts.length > 0 && p.behaviours.length > 0));
check('mallpig can evict in the mall, cannot raid anywhere',
  canAct(pigById('mallpig'), 'evict', 'mall') === true &&
  canAct(pigById('mallpig'), 'raid', 'mall') === false);
check('biipig cannot work the port; rcmpig can inspect cargo there',
  canAct(pigById('biipig'), 'fine', 'port') === false &&
  canAct(pigById('rcmpig'), 'inspect-cargo', 'port') === true);
check('skypig authority stops at the fare gate (no streets)',
  canAct(pigById('skypig'), 'fare-check', 'skytrain') === true &&
  canAct(pigById('skypig'), 'detain', 'streets') === false);
check('swatpig never ambient-spawns (on call only)',
  !pigsInDomain('streets').some((p) => p.id === 'swatpig') &&
  !pigsInDomain('dtes').some((p) => p.id === 'swatpig'));
check('pigsInDomain: the port belongs to rcmpig alone',
  JSON.stringify(pigsInDomain('port').map((p) => p.id)) === JSON.stringify(['rcmpig']));
check('escalation chain for the streets: beat before brass, SWAT last',
  (() => {
    const chain = escalationChain('streets').map((p) => p.id);
    return chain[0] === 'biipig' && chain.includes('greenpig') &&
      chain[chain.length - 1] === 'swatpig' &&
      chain.indexOf('street-cop') < chain.indexOf('greenpig');
  })(),
  escalationChain('streets').map((p) => p.id).join(','));

// ---- 3. behaviour states + event history
console.log('behaviour states:');
const cop = pigById('street-cop');
check('authority walk: PATROL → OBSERVE → CHALLENGE → DETAIN → DISENGAGE → PATROL',
  authorityStep(cop, 'PATROL', 'notice-infraction') === 'OBSERVE' &&
  authorityStep(cop, 'OBSERVE', 'infraction-confirmed') === 'CHALLENGE' &&
  authorityStep(cop, 'CHALLENGE', 'backup-arrives') === 'DETAIN' &&
  authorityStep(cop, 'DETAIN', 'processed') === 'DISENGAGE' &&
  authorityStep(cop, 'DISENGAGE', 'return-to-beat') === 'PATROL');
check('illegal authority events refused (PATROL cannot process a detainee)',
  authorityStep(cop, 'PATROL', 'processed') === null &&
  authorityStep(cop, 'DETAIN', 'notice-infraction') === null);
check('power gate: mallpig refuses a raid-order, greenpig takes it',
  authorityStep(pigById('mallpig'), 'PATROL', 'raid-order') === null &&
  authorityStep(pigById('greenpig'), 'PATROL', 'raid-order') === 'CHALLENGE');
check('HISTORY escalates: two recorded infractions → third notice skips OBSERVE',
  authorityStep(cop, 'PATROL', 'notice-infraction', ['infraction']) === 'OBSERVE' &&
  authorityStep(cop, 'PATROL', 'notice-infraction', ['infraction', 'infraction']) === 'CHALLENGE');
check('harassers cannot run the authority machine and vice versa',
  authorityStep(pigById('skid'), 'PATROL', 'notice-infraction') === null &&
  harasserStep(cop, 'IDLE', 'spot-target') === null);
const fan = pigById('canucks-fan');
check('harasser walk: IDLE → NOTICE → CATCALL → APPROACH → ESCALATE',
  harasserStep(fan, 'IDLE', 'spot-target') === 'NOTICE' &&
  harasserStep(fan, 'NOTICE', 'catcall') === 'CATCALL' &&
  harasserStep(fan, 'CATCALL', 'approach') === 'APPROACH' &&
  harasserStep(fan, 'APPROACH', 'escalate') === 'ESCALATE');
check('rebuff/witness/authority-near back a harasser off from any active state',
  ['CATCALL', 'APPROACH', 'ESCALATE'].every((s) =>
    harasserStep(fan, s, 'rebuffed') === 'BACK_OFF' &&
    harasserStep(fan, s, 'authority-near') === 'BACK_OFF'));
check("behaviour gate: old-man has no 'escalate' — refused",
  harasserStep(pigById('old-man'), 'APPROACH', 'escalate') === null);
check('HISTORY restrains: authority consequence in history collapses ESCALATE to BACK_OFF',
  harasserStep(fan, 'APPROACH', 'escalate', ['warned-by-authority']) === 'BACK_OFF' &&
  harasserStep(fan, 'APPROACH', 'escalate', ['small-talk']) === 'ESCALATE');
check('state vocabularies are closed sets',
  AUTHORITY_STATES.length === 6 && HARASSER_STATES.length === 6 &&
  authorityStep(cop, 'BOGUS', 'notice-infraction') === null &&
  harasserStep(fan, 'BOGUS', 'spot-target') === null);

// ---- 4. the invariant: behaviour + history, never identity
console.log('the invariant (identity never drives mechanics):');
const dataJson = JSON.stringify(PIGS);
check('no identity-keyed fields anywhere in the roster data',
  !/"(race|ethnicity|ethnic|gender|religion|nationality|sexuality)"\s*:/i.test(dataJson) &&
  !/hostility|threat-by/i.test(dataJson));
check('step functions take (pig, state, event, history) — no resident parameter exists',
  authorityStep.length <= 4 && harasserStep.length <= 4 &&
  // and a smuggled 5th "identity" argument changes nothing:
  authorityStep(cop, 'PATROL', 'notice-infraction', [], { identity: 'anyone' }) ===
    authorityStep(cop, 'PATROL', 'notice-infraction', []) &&
  harasserStep(fan, 'APPROACH', 'escalate', [], { identity: 'anyone' }) ===
    harasserStep(fan, 'APPROACH', 'escalate', []));
check('purity: identical inputs give identical states on repeat calls',
  authorityStep(cop, 'PATROL', 'notice-infraction', ['infraction', 'infraction']) ===
    authorityStep(cop, 'PATROL', 'notice-infraction', ['infraction', 'infraction']) &&
  harasserStep(fan, 'APPROACH', 'escalate', []) === harasserStep(fan, 'APPROACH', 'escalate', []));
check('escalation differences are role data only (same event, different powers → different answer)',
  authorityStep(pigById('biipig'), 'PATROL', 'detain-order') === null &&
  authorityStep(pigById('greenpig'), 'CHALLENGE', 'detain-order') === 'DETAIN');

// ---- 5. the registry: the sheet holds the module's own objects
console.log('the registry (PIGS_DIALS):');
check('PIGS_DIALS holds the roster and both machines by reference, not copies',
  PIGS_DIALS.roster === PIGS &&
  PIGS_DIALS.authorityStates === AUTHORITY_STATES &&
  PIGS_DIALS.authorityTransitions === AUTHORITY_TRANSITIONS &&
  PIGS_DIALS.harasserStates === HARASSER_STATES &&
  PIGS_DIALS.harasserTransitions === HARASSER_TRANSITIONS);

console.log(`\npigs: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
