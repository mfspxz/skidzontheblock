// Headless acceptance test — GENDER SYSTEMS + HARASSMENT (WO-12).
//
// Proves, against the REAL modules (client/js/systems/gender.js
// consuming client/js/systems/pigs.js + charactergen.js):
//   1. PRESENTATION IS PLAYER DATA: chosen presentations attach
//      to a charactergen resident, round-trip through JSON, and
//      leave the generated resident byte-identical (residentKey
//      unchanged — presentation is picked, never derived).
//      Pronouns + dialogue address read the choice.
//   2. DEALING IS CONTEXT, NOT IDENTITY: dealHarassment takes a
//      scene (place/time/density) and no target at all; rates
//      move with density and hour and vanish where no Chauvinist
//      Pig haunts; and the COUNTERFACTUAL CAST — two targets
//      differing ONLY in presentation, run through identical
//      encounter scripts — produces identical transcripts,
//      receipts and outcomes.
//   3. THE LOOP IS pigs.js's: the encounter walks the harasser
//      machine's legal paths, authored behaviours gate it
//      (Old Man cannot escalate), and pair HISTORY restrains it
//      (a warned harasser's later ESCALATE collapses to
//      BACK_OFF — end to end, through this module).
//   4. INTERVENTION + CONSEQUENCES: grandmother confronts,
//      outreach steps in, civilians watch, LAW reports — the
//      report receipt is the witness.js shape (faction LAW,
//      the shared delta, a source string), and an escalated
//      encounter reported by LAW ends in arrest.
//   5. PEDICAB ATTENTION deals by the same scene machinery.
// Run: node tools/gender_test.mjs

import {
  GENDER_DIALS, PRESENTATIONS, presentationById, createPresentation,
  presentationOf, withPresentation, generatePresentedResident,
  pronounsFor, addressFor, harassmentRate, dealHarassment,
  dealPedicabAttention, interventionFor, createHarassmentSystem,
} from '../client/js/systems/gender.js';
import { generateResident, residentKey } from '../client/js/systems/charactergen.js';
import { pigById } from '../client/js/systems/pigs.js';

let pass = 0, fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ok ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${detail}`); }
};

// ---- 1. presentation: chosen, attached, round-tripped
console.log('presentation (player-chosen data):');
check('three presentations on the table, exact ids',
  JSON.stringify(PRESENTATIONS.map((p) => p.id)) === JSON.stringify(['woman', 'man', 'nonbinary']));
check('createPresentation normalises ids and objects, refuses bogus choices',
  createPresentation('woman') === presentationById('woman') &&
  createPresentation({ id: 'man' }) === presentationById('man') &&
  createPresentation('bogus') === null && createPresentation(null) === null);
{
  const plain = generateResident('skidz', 'dtes', 7);
  const presented = generatePresentedResident('skidz', 'dtes', 7, 'woman');
  check('attach is a new object; the generated resident gains no presentation on its own',
    presented !== plain && presented.presentation === presentationById('woman') &&
    !('presentation' in plain));
  check('the resident underneath is byte-identical (residentKey unchanged by the choice)',
    residentKey(presented) === residentKey(plain));
  const revived = JSON.parse(JSON.stringify(presented));
  check('presentation round-trips through JSON (save/load shape)',
    JSON.stringify(presentationOf(revived)) === JSON.stringify(presentationById('woman')));
  check('a different choice on the same seed/index changes ONLY the presentation',
    residentKey(generatePresentedResident('skidz', 'dtes', 7, 'man')) === residentKey(plain) &&
    generatePresentedResident('skidz', 'dtes', 7, 'man').presentation.id === 'man');
  check('invalid choice attaches nothing',
    withPresentation(plain, 'bogus') === null);
}
check('pronouns + dialogue address read the choice',
  pronounsFor('woman').subject === 'she' && pronounsFor('man').object === 'him' &&
  addressFor('woman', 'call') === 'girl' && addressFor('man', 'honorific') === 'sir' &&
  addressFor(generatePresentedResident('skidz', 'dtes', 3, 'nonbinary'), 'subject') === 'they' &&
  addressFor('woman', 'bogus-form') === null);
check('unchosen presentation defaults address to they/them — never a guess at a body',
  pronounsFor(null).subject === 'they' && presentationOf({}) === null &&
  presentationOf(generateResident('skidz', 'dtes', 1)) === null);

// ---- 2. dealing: context, not identity
console.log('dealing (place / time / density — not identity):');
check('dealHarassment source names no target and no presentation',
  !/target|presentation/.test(dealHarassment.toString()),
  dealHarassment.toString().slice(0, 120));
{
  const ctx = { domain: 'bar', hour: 21, densityFactor: 1, day: 4, slot: 9 };
  const a = dealHarassment(ctx);
  const b = dealHarassment({ ...ctx });
  check('deterministic: same context, same event (or same null)',
    JSON.stringify(a) === JSON.stringify(b));
  check('bar events name only bar-haunting Chauvinist Pigs',
    (() => {
      const ids = new Set();
      for (let slot = 0; slot < 400; slot++) {
        const e = dealHarassment({ domain: 'bar', hour: 21, densityFactor: 1, day: 4, slot });
        if (e) ids.add(e.harasserId);
      }
      return ids.size > 0 && [...ids].every((id) => ['suit-guy', 'canucks-fan', 'lounge-lizard'].includes(id));
    })());
  check('no harassers haunt the port → no events, ever',
    (() => {
      for (let slot = 0; slot < 500; slot++) {
        if (dealHarassment({ domain: 'port', hour: 23, densityFactor: 1, day: 1, slot })) return false;
      }
      return true;
    })());
  const count = (densityFactor, hour) => {
    let n = 0;
    for (let slot = 0; slot < 2000; slot++) {
      if (dealHarassment({ domain: 'streets', hour, densityFactor, day: 2, slot })) n++;
    }
    return n;
  };
  const empty = count(0, 12), packed = count(1, 12), packedNight = count(1, 23);
  check('density moves the rate (empty street < packed street)',
    empty < packed, `${empty} vs ${packed}`);
  check('the night moves the rate (packed day < packed night)',
    packed < packedNight, `${packed} vs ${packedNight}`);
  check('harassmentRate agrees with the dealer (monotone in density and night)',
    harassmentRate({ domain: 'streets', hour: 12, densityFactor: 0 }) <
    harassmentRate({ domain: 'streets', hour: 12, densityFactor: 1 }) &&
    harassmentRate({ domain: 'streets', hour: 12, densityFactor: 1 }) <
    harassmentRate({ domain: 'streets', hour: 23, densityFactor: 1 }));
}

// ---- 3 + 4. the encounter loop, intervention, consequences
console.log('encounter loop (pigs.js machine, consumed):');
function dealtEvent(domain, harasserId) {
  // Find a real dealt slot for the wanted harasser, so the
  // encounter runs on a genuinely dealt event, not a fixture.
  for (let slot = 0; slot < 5000; slot++) {
    const e = dealHarassment({ domain, hour: 21, densityFactor: 1, day: 5, slot });
    if (e && e.harasserId === harasserId) return e;
  }
  return null;
}
{
  const sys = createHarassmentSystem();
  const ev = dealtEvent('stadium', 'canucks-fan');
  check('a canucks-fan event is genuinely dealt at the stadium', ev !== null);
  const enc = sys.beginEncounter(ev, 'target-a');
  const walk = ['spot-target', 'catcall', 'approach', 'escalate']
    .map((h) => sys.step(enc, h).state);
  check('legal walk: IDLE → NOTICE → CATCALL → APPROACH → ESCALATE',
    JSON.stringify(walk) === JSON.stringify(['NOTICE', 'CATCALL', 'APPROACH', 'ESCALATE']),
    walk.join(','));
  check('the walk receipts the catcall and the escalation',
    enc.receipts.some((r) => r.kind === 'harassment' && r.stage === 'catcall') &&
    enc.receipts.some((r) => r.kind === 'harassment-escalated'));
  check('illegal happenings change nothing (cool-down from ESCALATE)',
    sys.step(enc, 'cool-down').state === 'ESCALATE');
}
{
  const sys = createHarassmentSystem();
  const ev = dealtEvent('park', 'old-man');
  const enc = sys.beginEncounter(ev, 'target-a');
  sys.step(enc, 'spot-target');
  sys.step(enc, 'catcall');
  check("authored behaviours gate the machine: Old Man has no approach, no escalate",
    sys.step(enc, 'approach').state === 'CATCALL' &&
    sys.step(enc, 'escalate').state === 'CATCALL');
  check('beginEncounter refuses a non-harasser pig',
    sys.beginEncounter({ harasserId: 'street-cop', domain: 'park' }, 't') === null);
}
{
  // Intervention paths + the history restraint, end to end.
  const sys = createHarassmentSystem();
  const ev = dealtEvent('stadium', 'canucks-fan');
  const enc = sys.beginEncounter(ev, 'target-b');
  sys.step(enc, 'spot-target');
  sys.step(enc, 'catcall');
  const gm = sys.intervene(enc, { role: 'grandmother', name: 'Grandma Rose' });
  check('grandmother confronts → harasser backs off, receipt names her',
    gm.action === 'confront' && enc.state === 'BACK_OFF' &&
    gm.receipts.some((r) => r.kind === 'harassment-witnessed' && /Grandma Rose/.test(r.cause)));
  const enc2 = sys.beginEncounter(ev, 'target-c');
  sys.step(enc2, 'spot-target');
  sys.step(enc2, 'catcall');
  const civ = sys.intervene(enc2, { faction: 'CIVILIAN', name: 'a passerby' });
  check('a civilian watches — receipted, and the encounter is NOT rescued',
    civ.action === 'watch' && enc2.state === 'CATCALL');
  const enc3 = sys.beginEncounter(ev, 'target-d');
  sys.step(enc3, 'spot-target');
  sys.step(enc3, 'catcall');
  const law = sys.intervene(enc3, { faction: 'LAW', name: 'a constable' });
  const report = law.receipts.find((r) => r.kind === 'law-report');
  check('LAW reports: witness.js-shaped receipt (faction, shared delta, source)',
    law.action === 'report' && report && report.faction === 'LAW' &&
    report.delta === -GENDER_DIALS.reportLawDelta && report.delta === -10 &&
    report.source === 'harassment-report:canucks-fan');
  check("the warning lands in the pair history (pigs.js's restraint record)",
    sys.historyFor('canucks-fan', 'target-d').includes('warned-by-authority'));
  // Same harasser, same target, next night: the record, not
  // the person, refuses the escalation.
  const enc4 = sys.beginEncounter(ev, 'target-d');
  sys.step(enc4, 'spot-target');
  sys.step(enc4, 'catcall');
  sys.step(enc4, 'approach');
  const restrained = sys.step(enc4, 'escalate');
  check('HISTORY restrains: warned pair’s ESCALATE collapses to BACK_OFF',
    restrained.state === 'BACK_OFF' && enc4.outcome === 'restrained-by-record');
  // Escalation reported mid-act by LAW ends in arrest.
  const enc5 = sys.beginEncounter(ev, 'target-e');
  sys.step(enc5, 'spot-target');
  sys.step(enc5, 'catcall');
  sys.step(enc5, 'approach');
  sys.step(enc5, 'escalate');
  const arrest = sys.intervene(enc5, { role: 'law', name: 'a constable' });
  check('escalated + reported by LAW = arrested, history carries it',
    enc5.outcome === 'arrested' && enc5.state === 'BACK_OFF' &&
    sys.historyFor('canucks-fan', 'target-e').includes('arrested') &&
    arrest.receipts.some((r) => r.kind === 'law-report' && /arrested/.test(r.cause)));
  check('intervention table: outreach steps in, security confronts, strangers watch',
    interventionFor({ faction: 'OUTREACH' }) === 'step-in' &&
    interventionFor({ faction: 'SECURITY' }) === 'confront' &&
    interventionFor({}) === 'watch');
}

// ---- 2b. THE COUNTERFACTUAL CAST: presentation is the only difference
console.log('counterfactual casts (identity never moves an outcome):');
{
  const script = (sys, ev, target) => {
    const enc = sys.beginEncounter(ev, target.id);
    const states = ['spot-target', 'catcall', 'approach', 'escalate']
      .map((h) => sys.step(enc, h).state);
    const iv = sys.intervene(enc, { faction: 'LAW', name: 'a constable' });
    return JSON.stringify({
      states, outcome: enc.outcome, action: iv.action,
      receipts: [...enc.receipts, ...iv.receipts]
        .map((r) => ({ kind: r.kind, stage: r.stage ?? null, cause: r.cause.replaceAll(target.id, 'TARGET') })),
      history: sys.historyFor(ev.harasserId, target.id),
    });
  };
  const ev = dealtEvent('stadium', 'canucks-fan');
  const woman = { id: 'res-1', presentation: presentationById('woman') };
  const man = { id: 'res-1', presentation: presentationById('man') };
  const nobody = { id: 'res-1', presentation: null };
  const a = script(createHarassmentSystem(), ev, woman);
  const b = script(createHarassmentSystem(), ev, man);
  const c = script(createHarassmentSystem(), ev, nobody);
  check('woman target ≡ man target ≡ unpresented target: identical transcripts',
    a === b && b === c);
  check('…and the shared transcript is the full loop (escalate → arrest), not a null run',
    /ESCALATE/.test(a) && /arrested/.test(a));
}

// ---- 5. pedicab attention
console.log('pedicab attention:');
{
  let hearts = 0, calls = 0;
  for (let slot = 0; slot < 2000; slot++) {
    const e = dealPedicabAttention({ domain: 'streets', hour: 20, densityFactor: 1, day: 3, slot });
    if (e?.flavour === 'hearts') hearts++;
    if (e?.flavour === 'catcall-driver') calls++;
  }
  check('hearts and catcalls both deal on a packed street', hearts > 0 && calls > 0, `${hearts}/${calls}`);
  check('no pedicab attention off the pedicab domains',
    dealPedicabAttention({ domain: 'port', hour: 20, densityFactor: 1, day: 3, slot: 1 }) === null);
  check('deterministic: same pedicab context, same attention',
    JSON.stringify(dealPedicabAttention({ domain: 'dtes', hour: 20, densityFactor: 1, day: 3, slot: 42 })) ===
    JSON.stringify(dealPedicabAttention({ domain: 'dtes', hour: 20, densityFactor: 1, day: 3, slot: 42 })));
}

console.log(`\ngender: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
