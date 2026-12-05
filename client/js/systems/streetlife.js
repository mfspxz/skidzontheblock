// streetlife.js — WO-10 AMBIENT LIFE: the street does
// things when nobody is watching the player.
//
// ODs, fights, arrests, and hustles happen in the world on
// a DEALT schedule (chance doctrine: the schedule is input
// the player could in principle read — day + slot + anchor
// hash — never a roll at runtime). Each anchor (a corner
// the block lives on) deals one event per slot from a
// finite weighted bag; an event runs its dealt duration
// and its bodies' states are a pure function of elapsed
// time: an OD body FALLS (the GTA 2 knock-down: falling,
// then down, then a responder kneels), a fight oscillates,
// an arrest is confronted, cuffed, and led off, a hustle
// is two bodies close and quiet.
//
// Every active event exposes a witness act (systems/
// witness.js vocabulary): hustle → 'dealing' (street
// noise), fight → 'violence' (loud), arrest → 'violence'
// (loud — a scuffle with the law is a scuffle), the OD's
// fall → 'overdose' at crash noise (WITNESS_DIALS names a
// fall as the crash class). The loop feeds these acts to
// the same witness system the player's acts use, so the
// census reacts to the street, not only to the player.
//
// RFC-004: events are dealt by PLACE and ROLE. The
// participants are roles (a user, a responder, a dealer, a
// buyer, the law) — no behaviour derives from an ethnicity
// trait, here or anywhere.

export const STREETLIFE_DIALS = Object.freeze({
  // One event slot per anchor per this many game-minutes.
  slotMinutes: 3,
  // The dealt bag per anchor density. 'dense' anchors (the
  // crossing, the park) always deal something — Main &
  // Hastings does not have quiet two-minutes; 'sparse'
  // anchors deal 'none' most slots.
  bags: Object.freeze({
    dense: Object.freeze(['od', 'hustle', 'fight', 'hustle', 'arrest', 'od', 'hustle', 'fight']),
    sparse: Object.freeze(['none', 'hustle', 'none', 'od', 'none', 'hustle', 'fight', 'none', 'arrest', 'none']),
  }),
  // Event durations (seconds of game time) dealt from the
  // slot hash within [min, max].
  durationsS: Object.freeze({
    od: Object.freeze([120, 175]),
    fight: Object.freeze([45, 90]),
    arrest: Object.freeze([90, 170]),
    hustle: Object.freeze([60, 170]),
  }),
  // The OD fall: this many seconds 'falling', then 'down'
  // until a responder (dealt with the event) arrives and
  // kneels; the body is 'recovering' in the last stretch.
  odFallS: 1.2,
  odResponderDelayS: 45,
  // A fight's scuffle oscillation (px, Hz-ish by elapsed).
  // (v13 integration: 7 px at the old frame = 0.875 m → 28.)
  fightSwingPx: 28,
  // An arrest's phases: confront, then led — the civilian
  // is walked this many px toward the anchor's exit side.
  // (90 px at the old frame = 11.25 m → 360.)
  arrestConfrontS: 25,
  arrestLedPx: 360,
});

// The anchors events deal from: real corners, world px.
// main-hastings sits on the crossing's south-east sidewalk
// ground; benches on the benches strip; pigeon at the
// park; oppenheimer at the park. hustles additionally deal
// at the hustle corners (npc.js streetCorners ground) —
// the anchor named carall-north sits on that record's
// street.
// (v13 integration: anchors converted to the life-size
// 32 px/m frame with the rescale affine — same real corners.)
export const STREETLIFE_ANCHORS = Object.freeze([
  Object.freeze({ id: 'main-hastings', x: 162895, y: 137440, density: 'dense', place: 'Main & Hastings' }),
  Object.freeze({ id: 'benches', x: 161628, y: 137400, density: 'dense', place: 'the benches' }),
  Object.freeze({ id: 'pigeon-park', x: 153462, y: 137620, density: 'dense', place: 'Pigeon Park' }),
  Object.freeze({ id: 'carall-north', x: 152902, y: 135980, density: 'sparse', place: 'Carrall, north of Hastings' }),
  Object.freeze({ id: 'oppenheimer', x: 186922, y: 132692, density: 'sparse', place: 'Oppenheimer Park' }),
]);

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// The event an anchor deals for a (day, slot): kind +
// duration + participant offsets, all from the slot hash.
// Pure and exported: the suite reads the same schedule the
// engine runs.
export function dealtSlot(day, slot, anchor, dials = STREETLIFE_DIALS) {
  const bag = dials.bags[anchor.density] || dials.bags.sparse;
  const h = hash(`streetlife:day-${day}:slot-${slot}:${anchor.id}`);
  const kind = bag[h % bag.length];
  if (kind === 'none') return { kind: 'none', slot, anchorId: anchor.id };
  const [minS, maxS] = dials.durationsS[kind];
  const durationS = minS + (hash(`dur:${day}:${slot}:${anchor.id}`) % (maxS - minS + 1));
  const j = (salt, range) => (hash(`${salt}:${day}:${slot}:${anchor.id}`) % (range * 2 + 1)) - range;
  return {
    kind,
    slot,
    anchorId: anchor.id,
    durationS,
    // (v13 integration: j ranges restated — ±60 px x / ±24 px
    // y at the old frame = ±7.5 m / ±3 m → ±240 / ±96.)
    offsets: {
      a: { dx: j('ax', 240), dy: j('ay', 96) },
      b: { dx: j('bx', 240), dy: j('by', 96) },
    },
  };
}

const ACT_FOR = Object.freeze({
  od: Object.freeze({ kind: 'overdose', noise: 'crash' }),
  fight: Object.freeze({ kind: 'violence', noise: 'loud' }),
  arrest: Object.freeze({ kind: 'violence', noise: 'loud' }),
  hustle: Object.freeze({ kind: 'dealing', noise: 'street' }),
});

// The event participants are residents, not props
// (RFC-004 addendum: named, varied people). Names are
// authored content — a roster, like dialogue text — dealt
// per event by the event's own hash, so the same event
// always happens to the same person. The LAW body stays
// 'the law': it is the institution's hand, not a resident
// (named officers are WO-9's cast).
const STREET_NAMES = [
  'Deacon', 'Prudence', 'Little Mo', 'Carla', 'Yusuf', 'Bev', 'Stack', 'Odette',
  'Randy', 'Moon', 'Fats', 'Ingrid', 'Solly', 'Birdie', 'Hank', 'Vera',
];
function nameForEvent(ev, salt) {
  let hash = 2166136261;
  const text = `${ev.day}:${ev.slot}:${ev.anchorId}:${salt}`;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return STREET_NAMES[(hash >>> 0) % STREET_NAMES.length];
}

// Bodies for one active event at an elapsed time. States
// are the GTA 2 vocabulary the draw layer reads: 'falling'
// / 'down' / 'kneeling' / 'fighting' / 'arrested' /
// 'standing'.
function eventBodies(ev, anchor, elapsedS, dials) {
  const ax = anchor.x + ev.offsets.a.dx;
  const ay = anchor.y + ev.offsets.a.dy;
  const bx = anchor.x + ev.offsets.b.dx;
  const by = anchor.y + ev.offsets.b.dy;
  const base = { crowdId: `streetlife-${ev.anchorId}`, source: 'streetlife', place: anchor.place, standing: true };
  if (ev.kind === 'od') {
    const state = elapsedS < dials.odFallS ? 'falling' : (elapsedS > ev.durationS - 30 ? 'recovering' : 'down');
    const bodies = [{
      ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:od-body`,
      role: 'user', type: 'regular', name: nameForEvent(ev, 'od'), named: true, faction: null,
      x: ax, y: ay, facing: 'down', state,
      because: [`an overdose on ${anchor.place}: the fall is dealt, the body goes down like a GTA 2 knock-out and stays down`],
    }];
    if (elapsedS >= dials.odResponderDelayS) {
      bodies.push({
        ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:responder`,
        role: 'responder', type: 'outreach', name: nameForEvent(ev, 'responder'), named: true, faction: 'OUTREACH',
        x: ax + 88, y: ay + 24, facing: Math.atan2(ay - (ay + 24), ax - (ax + 88)), state: 'kneeling',
        because: [`a responder reaches the body on ${anchor.place} and kneels — naloxone out, the block's own ambulance`],
      });
    }
    return bodies;
  }
  if (ev.kind === 'fight') {
    const swing = Math.round(Math.sin(elapsedS * 5) * dials.fightSwingPx);
    const swing2 = Math.round(Math.cos(elapsedS * 4.3) * dials.fightSwingPx);
    return [0, 1].map((k) => ({
      ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:fighter-${k + 1}`,
      role: 'fighter', type: 'regular', name: nameForEvent(ev, `fighter-${k + 1}`), named: true, faction: null,
      x: (k === 0 ? ax : bx) + (k === 0 ? swing : swing2), y: k === 0 ? ay : by,
      facing: k === 0 ? 0 : Math.PI, state: 'fighting',
      because: [`a fight on ${anchor.place}: two bodies, loud, in front of whoever is standing there`],
    }));
  }
  if (ev.kind === 'arrest') {
    const led = elapsedS <= dials.arrestConfrontS ? 0 : Math.min(dials.arrestLedPx, (elapsedS - dials.arrestConfrontS) * 8);
    return [
      {
        ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:law`,
        role: 'law', type: 'law', name: 'the law', named: false, faction: 'LAW',
        x: ax, y: ay, facing: Math.atan2((by) - ay, (bx + led) - ax), state: 'standing',
        because: [`an arrest on ${anchor.place}: the law takes a body off the corner, in the open`],
      },
      {
        ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:arrested`,
        role: 'arrested', type: 'regular', name: nameForEvent(ev, 'arrested'), named: true, faction: null,
        x: bx + led, y: by, facing: 'down', state: 'arrested',
        because: [`arrested on ${anchor.place}: hands up, then led — the corner watches it happen`],
      },
    ];
  }
  // hustle: a dealer and a buyer, close and quiet.
  return [
    {
      ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:hustler`,
      role: 'hustler', type: 'dealer', name: nameForEvent(ev, 'hustler'), named: true, faction: 'DEALERS',
      x: ax, y: ay, facing: Math.atan2(by - ay, bx - ax), state: 'standing',
      because: [`a hustle on ${anchor.place}: product moves on the corner, street-noise quiet`],
    },
    {
      ...base, id: `streetlife:${ev.day}:${ev.slot}:${ev.anchorId}:buyer`,
      role: 'buyer', type: 'regular', name: nameForEvent(ev, 'buyer'), named: true, faction: null,
      x: bx, y: by, facing: Math.atan2(ay - by, ax - bx), state: 'standing',
      because: [`a hustle on ${anchor.place}: the buyer half of the corner's economy`],
    },
  ];
}

// The street at a moment: every anchor's active event,
// its bodies, and its witness act. Pure in (day,
// minuteFloat) — the loop and the suite read the same
// street. minuteFloat is minutes since midnight; an event
// is active while the moment sits inside its slot and
// inside its dealt duration.
export function streetLifeAt(input = {}, dials = STREETLIFE_DIALS, anchors = STREETLIFE_ANCHORS) {
  const day = input.day !== undefined ? input.day : 1;
  const minuteFloat = input.minuteFloat !== undefined ? input.minuteFloat : input.minuteOfDay;
  if (minuteFloat === undefined || !Number.isFinite(minuteFloat)) return { events: [], bodies: [], acts: [] };
  const slot = Math.floor(minuteFloat / dials.slotMinutes);
  const slotStartMinute = slot * dials.slotMinutes;
  const elapsedS = (minuteFloat - slotStartMinute) * 60;
  const events = [];
  const bodies = [];
  const acts = [];
  for (const anchor of anchors) {
    const dealt = dealtSlot(day, slot, anchor, dials);
    if (dealt.kind === 'none') continue;
    if (elapsedS > dealt.durationS) continue;
    const ev = { ...dealt, day, anchorId: anchor.id, place: anchor.place, elapsedS: Math.round(elapsedS * 10) / 10 };
    events.push(ev);
    bodies.push(...eventBodies(ev, anchor, elapsedS, dials));
    const actShape = ACT_FOR[dealt.kind];
    acts.push({
      id: `streetlife:${day}:${slot}:${anchor.id}:${dealt.kind}`,
      kind: actShape.kind,
      streetKind: dealt.kind,
      noise: actShape.noise,
      x: anchor.x + dealt.offsets.a.dx,
      y: anchor.y + dealt.offsets.a.dy,
      visibility: 1,
    });
  }
  return { events, bodies, acts };
}

export const StreetLife = { STREETLIFE_DIALS, STREETLIFE_ANCHORS, dealtSlot, streetLifeAt };
export default StreetLife;
