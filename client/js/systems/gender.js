// Gender — presentation as player data + the harassment system (WO-12).
//
// Two halves, one rule running through both (RFC-004 corrective
// steering, GOVERNING — docs/RFC-004.md addendum "portray the block
// specifically"): behaviour and event history drive mechanics;
// identity informs presentation and context, and never determines
// hostility, worth, or what the street deals you.
//
// PRESENTATION is the player's own chosen data about their own
// character. It is picked, never derived — not from the Percyphon
// vector, not from appearance layers, not from anything. It flows
// into the generated resident as an attached field, and it is what
// pronouns and dialogue address read. Attaching or changing it
// re-rolls NOTHING: the resident underneath is byte-identical
// (proven in tools/gender_test.mjs against residentKey()).
//
// HARASSMENT is dealt to a SCENE, not to a person. dealHarassment
// takes (context, dials) — place, hour, density, day, slot — and
// has no target parameter at all: there is nothing in its inputs
// whose identity could move the answer. Who is standing in the
// scene when an event fires is the loop's business; whether the
// event fires is the context's. WO-12's "women get harassed
// constantly" lands here as the block's authored street weather:
// at a busy DTES corner in the evening the rate is high for
// whoever walks it — the constancy is a property of the corner,
// not of the target. (WO-12's other authored asymmetries —
// drug/weapon/money offer mixes — belong to the dealing and
// economy systems, not to this module; named, not smuggled.)
//
// The harasser behaviour loop is pigs.js's machine, consumed not
// rebuilt: CHAUVINIST_PIGS, pigsInDomain, harasserStep. This
// module adds the scene dealing, the encounter wrapper, bystander
// intervention, and the consequence receipts — in the witness.js
// shape, so a landed LAW report is the same object the loop
// already feeds Factions.adjust(governor, 'LAW', -delta, source).
//
// NOT wired into the live tree yet (integration lane's job): data
// + pure functions + one small stateful system object, safe to
// import anywhere.

import { CHAUVINIST_PIGS, pigById, pigsInDomain, harasserStep } from './pigs.js';
import { generateResident } from './charactergen.js';

// ---------------------------------------------------------------- dials
// Every number below is an authored dial (WO-12: "all of it
// dials"). baseRate is the chance a dealt slot at full density in
// daytime carries a harassment event, per domain class.
export const GENDER_DIALS = Object.freeze({
  baseRate: Object.freeze({
    bar: 0.40, stadium: 0.40,
    streets: 0.34, dtes: 0.34, alley: 0.34,
    'construction-site': 0.28, skytrain: 0.28,
    downtown: 0.26, sidewalk: 0.26,
    lounge: 0.22, office: 0.22,
    park: 0.18, bench: 0.18, cafe: 0.18,
    default: 0.15,
  }),
  // The street does not sleep on the same curve as the offices.
  hourFactor: Object.freeze([
    // [fromHour, toHour, factor] — first match wins.
    Object.freeze([22, 24, 1.35]), Object.freeze([0, 4, 1.35]),
    Object.freeze([18, 22, 1.15]),
    Object.freeze([4, 7, 0.70]),
    Object.freeze([7, 18, 1.00]),
  ]),
  densityFloor: 0.35,   // rate scales densityFloor + (1-floor) * densityFactor
  maxRate: 0.95,
  // Pedicab attention (WO-12: hearts + catcalls for drivers) —
  // dealt by the same scene machinery, positive flavour, no LAW.
  pedicabRate: 0.45,
  pedicabDomains: Object.freeze(['streets', 'dtes', 'downtown', 'sidewalk', 'stadium']),
  // Consequence weight of one landed LAW report — the same delta
  // witness.js deals (WITNESS_DIALS.reportLawDelta), so the two
  // systems' reports are interchangeable at the governor.
  reportLawDelta: 10,
  // Bystander intervention table (data): first matching row wins.
  // role rows, then faction rows, then the default. Actions:
  // 'confront' / 'step-in' step the harasser with 'witnessed'
  // (pigs.js: BACK_OFF); 'report' receipts to LAW and writes
  // 'warned-by-authority' into the pair history (pigs.js: that
  // record collapses any later ESCALATE to BACK_OFF); 'watch'
  // receipts the witnessing and changes nothing — a phone from
  // across the street is evidence, not rescue.
  interventions: Object.freeze([
    Object.freeze({ role: 'grandmother', action: 'confront' }),
    Object.freeze({ role: 'law', action: 'report' }),
    Object.freeze({ faction: 'LAW', action: 'report' }),
    Object.freeze({ faction: 'SECURITY', action: 'confront' }),
    Object.freeze({ faction: 'OUTREACH', action: 'step-in' }),
    Object.freeze({ faction: 'CIVILIAN', action: 'watch' }),
  ]),
  defaultIntervention: 'watch',
});

// ---------------------------------------------------------------- presentation
// The player-chosen record. Pronouns + dialogue address live
// here and nowhere else; dialogue reads them through
// addressFor()/pronounsFor(), never off a resident's look.
export const PRESENTATIONS = Object.freeze([
  Object.freeze({
    id: 'woman', label: 'Woman',
    pronouns: Object.freeze({ subject: 'she', object: 'her', possessive: 'her', reflexive: 'herself' }),
    address: Object.freeze({ noun: 'woman', call: 'girl', honorific: 'miss' }),
  }),
  Object.freeze({
    id: 'man', label: 'Man',
    pronouns: Object.freeze({ subject: 'he', object: 'him', possessive: 'his', reflexive: 'himself' }),
    address: Object.freeze({ noun: 'man', call: 'man', honorific: 'sir' }),
  }),
  Object.freeze({
    id: 'nonbinary', label: 'Nonbinary',
    pronouns: Object.freeze({ subject: 'they', object: 'them', possessive: 'their', reflexive: 'themselves' }),
    address: Object.freeze({ noun: 'person', call: 'friend', honorific: 'friend' }),
  }),
]);
export const presentationById = (id) => PRESENTATIONS.find((p) => p.id === id) || null;

/// Normalise a player's choice (an id string, a { id } object,
/// or a presentation record) to the frozen record, or null when
/// the choice names nothing on the table. Choosing is the only
/// way a presentation comes to exist.
export function createPresentation(choice) {
  if (choice == null) return null;
  const id = typeof choice === 'string' ? choice : choice.id;
  return presentationById(id);
}

/// The presentation carried by a character/resident, or null
/// when none was chosen. Reads the attached field only.
export function presentationOf(character) {
  if (!character || character.presentation == null) return null;
  return createPresentation(character.presentation);
}

/// Attach a chosen presentation to a charactergen resident.
/// Returns a NEW object; the resident underneath is untouched
/// (its residentKey() is unchanged — presentation is not part of
/// the generated identity). Returns null on an invalid choice.
export function withPresentation(resident, choice) {
  const presentation = createPresentation(choice);
  if (!resident || !presentation) return null;
  return { ...resident, presentation };
}

/// generateResident + a chosen presentation, in one call — the
/// flow character creation actually runs.
export function generatePresentedResident(seedPhrase, env, index, choice) {
  return withPresentation(generateResident(seedPhrase, env, index), choice);
}

/// Pronouns for a presentation (record, id, or a character
/// carrying one). Unchosen → they/them, the address of last
/// resort, never a guess at a body.
export function pronounsFor(input) {
  const p = (input && typeof input === 'object' && 'presentation' in input)
    ? presentationOf(input) : createPresentation(input);
  return (p ?? presentationById('nonbinary')).pronouns;
}

/// One dialogue-address form: 'subject' | 'object' |
/// 'possessive' | 'reflexive' (the pronouns), or 'noun' |
/// 'call' | 'honorific' (how the street addresses the
/// character — the catcall lines read 'call'). Unknown form →
/// null.
export function addressFor(input, form) {
  const p = (input && typeof input === 'object' && 'presentation' in input)
    ? presentationOf(input) : createPresentation(input);
  const rec = p ?? presentationById('nonbinary');
  if (form in rec.pronouns) return rec.pronouns[form];
  if (form in rec.address) return rec.address[form];
  return null;
}

// ---------------------------------------------------------------- dealing
// streetlife.js's hash idiom (FNV-1a): the dealt scene is a pure
// function of its key — same day/slot/place, same street.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hourFactor(hour, dials) {
  for (const [from, to, f] of dials.hourFactor) {
    if (hour >= from && hour < to) return f;
  }
  return 1;
}

/// The harassment rate a context carries — exported so the
/// manual and the tests read the same number the dealer uses.
/// Context: { domain, hour, densityFactor }. Nothing else is
/// read. Nothing else exists to read.
export function harassmentRate(context, dials = GENDER_DIALS) {
  const base = dials.baseRate[context.domain] ?? dials.baseRate.default;
  const density = Math.max(0, context.densityFactor ?? 0);
  const scaled = base * (dials.densityFloor + (1 - dials.densityFloor) * density)
    * hourFactor(context.hour ?? 12, dials);
  return Math.min(dials.maxRate, scaled);
}

/// Deal one scene slot. Returns a harassment event descriptor
/// or null. THE SIGNATURE IS THE PROOF: (context, dials) — no
/// target, no resident, no identity. The harasser is chosen
/// from the Chauvinist Pigs whose haunts cover the domain
/// (pigs.js pigsInDomain), the behaviour from that pig's own
/// authored list. Deterministic in the context alone.
/// Context: { domain, hour, densityFactor, day, slot }.
export function dealHarassment(context, dials = GENDER_DIALS) {
  const harassers = pigsInDomain(context.domain).filter((p) => p.kind === 'harasser');
  if (harassers.length === 0) return null;
  const key = `gender:${context.day}:${context.slot}:${context.domain}`;
  const roll = hash(key) % 1000;
  if (roll >= harassmentRate(context, dials) * 1000) return null;
  const pig = harassers[hash(`pig:${key}`) % harassers.length];
  const opener = pig.behaviours.includes('catcall') ? 'catcall' : 'hit-on';
  return {
    kind: 'harassment',
    harasserId: pig.id,
    behaviour: opener,
    domain: context.domain,
    hour: context.hour ?? 12,
    day: context.day,
    slot: context.slot,
    cause: `${pig.name} works ${context.domain} at hour ${context.hour ?? 12} `
      + `(density ${context.densityFactor ?? 0}) — dealt by place, time and crowd`,
  };
}

/// Pedicab attention, same machinery, warmer weather: hearts
/// and catcalls dealt to a scene with a driver working it.
/// Context: { domain, hour, densityFactor, day, slot }.
export function dealPedicabAttention(context, dials = GENDER_DIALS) {
  if (!dials.pedicabDomains.includes(context.domain)) return null;
  const key = `pedicab:${context.day}:${context.slot}:${context.domain}`;
  if (hash(key) % 1000 >= dials.pedicabRate * 1000 * Math.max(0, context.densityFactor ?? 0)) return null;
  const kind = hash(`kind:${key}`) % 2 === 0 ? 'hearts' : 'catcall-driver';
  return {
    kind: 'pedicab-attention',
    flavour: kind,
    domain: context.domain,
    hour: context.hour ?? 12,
    day: context.day,
    slot: context.slot,
    cause: kind === 'hearts'
      ? '<3 <3 <3 at the pedicab — dealt by the corner, not the driver'
      : 'a catcall for the pedicab driver — dealt by the corner, not the driver',
  };
}

// ---------------------------------------------------------------- intervention
/// What a bystander does about a harassment event in front of
/// them — the GENDER_DIALS.interventions table as a pure lookup
/// (role rows, then faction rows, then the default), in the
/// witness.js reaction-table idiom. The witness's own role and
/// faction decide; the target's anything decides nothing.
export function interventionFor(witness, dials = GENDER_DIALS) {
  const role = witness?.role ?? witness?.type ?? null;
  const faction = witness?.faction ?? null;
  for (const row of dials.interventions) {
    if (row.role != null) {
      if (row.role === role) return row.action;
      continue;
    }
    if (row.faction != null) {
      if (row.faction === faction) return row.action;
      continue;
    }
    return row.action;
  }
  return dials.defaultIntervention;
}

// ---------------------------------------------------------------- encounters
/// The stateful wrapper the loop drives: pair histories (the
/// pigs.js history semantics — the record of what THIS harasser
/// has done and had done to him, keyed by an opaque target id
/// string) plus the encounter stepper. Receipts accumulate on
/// the encounter and in the system's log, in the witness.js
/// shape: every receipt names who, what, and the cause.
export function createHarassmentSystem({ dials = GENDER_DIALS } = {}) {
  const histories = new Map(); // "harasserId|targetId" -> string[]
  const log = [];

  const pairKey = (harasserId, targetId) => `${harasserId}|${targetId}`;
  function historyFor(harasserId, targetId) {
    return [...(histories.get(pairKey(harasserId, targetId)) ?? [])];
  }
  function record(harasserId, targetId, entry) {
    const k = pairKey(harasserId, targetId);
    const h = histories.get(k) ?? [];
    h.push(entry);
    histories.set(k, h);
  }

  /// Open an encounter from a dealt event against whoever is
  /// standing there. targetId is an opaque id — recorded so the
  /// pair history can accumulate, never inspected.
  function beginEncounter(event, targetId) {
    const pig = pigById(event.harasserId);
    if (!pig || pig.kind !== 'harasser') return null;
    return {
      event, pig, targetId: String(targetId),
      state: 'IDLE', outcome: null, receipts: [],
    };
  }

  function emit(enc, receipt) {
    enc.receipts.push(receipt);
    log.push(receipt);
    return receipt;
  }

  /// Drive the harasser machine one happening: 'spot-target',
  /// 'catcall', 'approach', 'escalate', 'rebuffed', 'witnessed',
  /// 'authority-near', 'lose-interest', 'cool-down' — pigs.js's
  /// vocabulary, gated by pigs.js (authored behaviours + pair
  /// history). Returns { state, receipts } for this step;
  /// illegal happenings change nothing and receipt nothing.
  function step(enc, happening) {
    const before = enc.state;
    const next = harasserStep(enc.pig, before, happening, historyFor(enc.pig.id, enc.targetId));
    if (next == null) return { state: before, receipts: [] };
    enc.state = next;
    const made = [];
    if (happening === 'rebuffed') record(enc.pig.id, enc.targetId, 'rebuffed');
    if (happening === 'witnessed') record(enc.pig.id, enc.targetId, 'witnessed');
    if (next === 'CATCALL') {
      made.push(emit(enc, {
        kind: 'harassment', stage: 'catcall', harasserId: enc.pig.id, targetId: enc.targetId,
        cause: `${enc.pig.name} catcalls in ${enc.event.domain} — ${enc.event.cause}`,
      }));
    } else if (next === 'ESCALATE') {
      made.push(emit(enc, {
        kind: 'harassment-escalated', harasserId: enc.pig.id, targetId: enc.targetId,
        cause: `${enc.pig.name} escalates in ${enc.event.domain} — no authority consequence on his record with this target`,
      }));
    } else if (next === 'BACK_OFF') {
      if (enc.outcome == null) enc.outcome = happening === 'escalate' ? 'restrained-by-record' : 'backed-off';
      made.push(emit(enc, {
        kind: 'harassment-backed-off', harasserId: enc.pig.id, targetId: enc.targetId,
        cause: `${enc.pig.name} backs off (${happening}) in ${enc.event.domain}`,
      }));
    }
    return { state: next, receipts: made };
  }

  /// A bystander acts. confront/step-in step the machine with
  /// 'witnessed'; report receipts to LAW in the witness.js
  /// shape (the loop feeds it to Factions.adjust exactly like
  /// a witness report) and writes the authority consequence
  /// into the pair history — after which pigs.js itself
  /// refuses this harasser any ESCALATE against this target.
  /// An escalated encounter reported by LAW ends in arrest.
  function intervene(enc, witness) {
    const action = interventionFor(witness, dials);
    const who = witness?.name ?? witness?.id ?? 'a bystander';
    const made = [];
    if (action === 'confront' || action === 'step-in') {
      made.push(emit(enc, {
        kind: 'harassment-witnessed', action, harasserId: enc.pig.id, targetId: enc.targetId,
        cause: `${who} ${action === 'confront' ? 'confronts' : 'steps in on'} ${enc.pig.name} in ${enc.event.domain}`,
      }));
      made.push(...step(enc, 'witnessed').receipts);
    } else if (action === 'report') {
      const arrested = enc.state === 'ESCALATE';
      record(enc.pig.id, enc.targetId, arrested ? 'arrested' : 'warned-by-authority');
      if (arrested) { enc.state = 'BACK_OFF'; enc.outcome = 'arrested'; }
      made.push(emit(enc, {
        kind: 'law-report', faction: 'LAW', delta: -dials.reportLawDelta,
        source: `harassment-report:${enc.pig.id}`,
        harasserId: enc.pig.id, targetId: enc.targetId,
        cause: `${who} reports ${enc.pig.name}'s harassment in ${enc.event.domain} to LAW`
          + (arrested ? ' — mid-escalation: arrested' : ' — warned by authority'),
      }));
    } else { // watch
      made.push(emit(enc, {
        kind: 'harassment-witnessed', action, harasserId: enc.pig.id, targetId: enc.targetId,
        cause: `${who} watches ${enc.pig.name} in ${enc.event.domain} — evidence, not rescue`,
      }));
    }
    return { action, receipts: made };
  }

  return {
    beginEncounter, step, intervene, historyFor,
    receipts: () => [...log],
    dials,
  };
}

export const Gender = {
  GENDER_DIALS, PRESENTATIONS, presentationById, createPresentation,
  presentationOf, withPresentation, generatePresentedResident,
  pronounsFor, addressFor, harassmentRate, dealHarassment,
  dealPedicabAttention, interventionFor, createHarassmentSystem,
  CHAUVINIST_PIGS,
};
export default Gender;
