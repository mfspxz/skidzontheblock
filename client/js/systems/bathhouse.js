// bathhouse.js — WO-13b: the TEAMJERKS bathhouse itself,
// companion to the crew system (teamjerks.js, WO-13).
//
// The venue is a place on real ground: 123 W Pender, on
// the estate grid (client/data/bathhouse.json carries the
// derivation), open 24/7 like its real model. Three
// authored systems live here:
//
//   THE DOOR. The venue's own rule, as data: the door
//   admits the presentations in doorPolicy
//   .admittedPresentations, and on the all-genders
//   windows (the real published Vancouver bathhouse
//   all-genders schedule, cited in the data) it admits
//   everyone. ONE function — doorFor — answers for every
//   character who knocks: it reads the character's chosen
//   presentation (gender.js: presentation is the player's
//   own data) and the calendar, and nothing else. There is
//   no second door, no per-character exception path, and
//   no other field of the character is ever read — the
//   counterfactual casts in tools/bathhouse_test.mjs swap
//   everything else and the door does not move.
//
//   THE HEAL. Services are data (price, minutes, effect
//   spec). applyVisit applies a spec to a stat record
//   bounded by the existing survival vocabulary — health,
//   hunger, exhaustion, wet, cold, sanity, each clamped
//   to [0, 100] (survival.js's own bounds; exhaustion is
//   spent-ness, so rest sets it toward 0). A spec cannot
//   name a stat outside the vocabulary: unknown keys are
//   refused, not applied. "Max heal" is health set to the
//   vocabulary's own maximum, never past it.
//
//   THE TURF. The bathhouse stands on TEAMJERKS ground,
//   so the door queue feels the crews — through
//   teamjerks.js's own machinery, consumed not forked:
//   heatAfter / escalationLevel / goodwillOf fold the
//   host-supplied crew history, interactionFor deals the
//   door interaction, and goodwill at the crew system's
//   own threshold earns the crew discount. This module
//   keeps no heat of its own.
//
// NOT wired into the live tree yet (integration lane's
// job): data + pure functions, safe to import anywhere.

import BATHHOUSE_DATA from '../../data/bathhouse.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import {
  ESCALATION, heatAfter, escalationLevel, goodwillOf, interactionFor,
} from './teamjerks.js';
import { presentationOf } from './gender.js';

export const BATHHOUSE_DIALS = Object.freeze({
  // The world's one scale, read from DTES_DATA.meta like
  // jobs.js/density.js; no second constant lives here.
  // Only the DEFAULT: a host passing its own dials still
  // overrides it.
  pixelsPerMeter: DTES_DATA.meta.pixelsPerMeter,
  // A dealt body (protester, doorman) never lands within
  // this many px of a player spawn point (teamjerks.js's
  // own dial, same figure).
  spawnClearPx: 64,
  settleCandidates: 64,
  // Goodwill at the crew threshold halves the door price.
  crewDiscount: 0.5,
});

// The survival stat vocabulary a visit may touch —
// survival.js's meters plus the health the coordinator
// applies damage to. Bounded [0, 100] by construction.
export const STAT_KEYS = Object.freeze(['health', 'hunger', 'exhaustion', 'wet', 'cold', 'sanity']);

export const VENUE = Object.freeze({
  ...BATHHOUSE_DATA.venue,
  anchor: Object.freeze({ ...BATHHOUSE_DATA.venue.anchor }),
  doorSeed: Object.freeze({ ...BATHHOUSE_DATA.venue.doorSeed }),
});
export const HOURS = Object.freeze({ ...BATHHOUSE_DATA.hours });
export const DOOR_POLICY = Object.freeze({
  ...BATHHOUSE_DATA.doorPolicy,
  admittedPresentations: Object.freeze([...BATHHOUSE_DATA.doorPolicy.admittedPresentations]),
  allGendersWindows: Object.freeze(BATHHOUSE_DATA.doorPolicy.allGendersWindows.map((w) => Object.freeze({ ...w }))),
  sources: Object.freeze([...BATHHOUSE_DATA.doorPolicy.sources]),
});
export const SERVICES = Object.freeze(BATHHOUSE_DATA.services.map((s) => Object.freeze({
  ...s, effects: Object.freeze({
    set: Object.freeze({ ...(s.effects.set || {}) }),
    add: Object.freeze({ ...(s.effects.add || {}) }),
    buff: s.effects.buff || null,
  }),
})));
export const PROTEST = Object.freeze({
  ...BATHHOUSE_DATA.protest,
  archetypes: Object.freeze([...BATHHOUSE_DATA.protest.archetypes]),
  signs: Object.freeze([...BATHHOUSE_DATA.protest.signs]),
});
export const STAFF = Object.freeze(BATHHOUSE_DATA.staff.map((s) => Object.freeze({ ...s })));

export function serviceById(id) {
  return SERVICES.find((s) => s.id === id) || null;
}
export function staffByRole(role) {
  return STAFF.filter((s) => s.role === role);
}

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const slug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ------------------------------------------------------------
// THE CALENDAR. Weekday convention 0 = Sunday … 6 =
// Saturday (density.js). A window opens on its day at
// fromHour and wraps past midnight to toHour the next
// day. Pure in (weekday, hour).
// ------------------------------------------------------------
export function isAllGendersWindow(weekday, hour, policy = DOOR_POLICY) {
  const wd = ((Math.floor(weekday) % 7) + 7) % 7;
  const h = ((hour % 24) + 24) % 24;
  for (const w of policy.allGendersWindows) {
    if (wd === w.day && h >= w.fromHour) return true;
    if (wd === ((w.day + 1) % 7) && h < w.toHour) return true;
  }
  return false;
}

export function isOpen(hour, hours = HOURS) {
  const h = ((hour % 24) + 24) % 24;
  return h >= hours.open && h < hours.close;
}

// ------------------------------------------------------------
// THE DOOR — one function for everyone who knocks.
// Input: { character } (anything carrying a chosen
// presentation, read through gender.js presentationOf —
// an id string or { id } also works), { weekday, hour }.
// The decision reads the presentation id and the
// calendar. Full stop.
// ------------------------------------------------------------
export function doorFor(input = {}, policy = DOOR_POLICY) {
  const { weekday, hour } = input;
  const presentation = presentationOf(input.character ?? null)
    || (typeof input.presentation === 'string' ? { id: input.presentation } : null);
  const presentationId = presentation ? presentation.id : null;
  const open = isOpen(hour);
  if (!open) return { admitted: false, reason: 'closed', presentationId };
  if (isAllGendersWindow(weekday, hour, policy)) {
    return { admitted: true, reason: 'all-genders-day', presentationId, allGenders: true };
  }
  if (presentationId && policy.admittedPresentations.includes(presentationId)) {
    return { admitted: true, reason: 'door-rule', presentationId, allGenders: false };
  }
  // The man pops out the door. Same line, same actor, for
  // every refusal the rule produces (WO-13's authored
  // scene for women; the rule's answer for anyone the
  // rule does not admit).
  const doorman = staffByRole(policy.refusalActorRole)[0] || null;
  return {
    admitted: false,
    reason: presentationId ? 'door-rule' : 'no-presentation',
    presentationId,
    allGenders: false,
    refusal: {
      actorRole: policy.refusalActorRole,
      actorName: doorman ? doorman.name : null,
      line: policy.refusalLine,
    },
  };
}

// Which service a knock is asking for: the odyssey is
// the all-genders day's package for women (WO-13);
// everyone else admitted picks from the standard menu.
export function serviceFor(input = {}, policy = DOOR_POLICY) {
  const door = doorFor(input, policy);
  if (!door.admitted) return { door, service: null };
  if (door.allGenders && door.presentationId === 'woman') {
    return { door, service: serviceById('odyssey') };
  }
  return { door, service: serviceById(input.serviceId || 'steam-locker') };
}

// ------------------------------------------------------------
// THE HEAL. applyVisit(stats, service, { goodwill }) —
// pure: the input record is never mutated; the result
// carries exactly the six vocabulary keys, each clamped
// to [0, 100]; a spec naming a stat outside the
// vocabulary makes the visit invalid (null), so a data
// typo can never mint a seventh stat. Cash is checked by
// the caller against priceFor; this function owns the
// body, not the till.
// ------------------------------------------------------------
const clamp100 = (v) => Math.min(100, Math.max(0, Math.round(v * 1000) / 1000));

export function priceFor(service, input = {}, dials = BATHHOUSE_DIALS) {
  if (!service) return null;
  const goodwill = input.goodwill ?? 0;
  const factor = goodwill >= ESCALATION.goodwillThreshold ? dials.crewDiscount : 1;
  return Math.round(service.price * factor);
}

export function applyVisit(stats = {}, service, dials = BATHHOUSE_DIALS) {
  if (!service) return null;
  const spec = service.effects;
  for (const key of [...Object.keys(spec.set), ...Object.keys(spec.add)]) {
    if (!STAT_KEYS.includes(key)) return null;
  }
  const next = {};
  for (const key of STAT_KEYS) next[key] = clamp100(Number.isFinite(stats[key]) ? stats[key] : 0);
  for (const [key, value] of Object.entries(spec.set)) next[key] = clamp100(value);
  for (const [key, value] of Object.entries(spec.add)) next[key] = clamp100(next[key] + value);
  return {
    stats: next,
    minutes: service.minutes,
    buff: spec.buff || null,
    serviceId: service.id,
    because: [`${service.name} at TEAMJERKS: time passes (${service.minutes} min), out healed — effects bounded by the survival vocabulary`],
  };
}

// ------------------------------------------------------------
// THE PROTEST. On the all-genders day the door draws its
// crowd: 4 to 69, dealt by hash of the day (the crowd is
// the day's, never a roll), archetypes and signs dealt
// per member, positions settled on the frontage against
// the host's ground in the teamjerks discipline.
// ------------------------------------------------------------
function positionLegal(x, y, ground, dials) {
  if (!ground) return true;
  if (typeof ground.solidAt === 'function' && ground.solidAt(x, y)) return false;
  if (Array.isArray(ground.spawnPoints)) {
    for (const s of ground.spawnPoints) {
      if (Math.hypot(x - s.x, y - s.y) <= dials.spawnClearPx) return false;
    }
  }
  return true;
}

export function protestSize(day, protest = PROTEST) {
  return protest.sizeMin + (hash(`bathhouse-protest:${day}`) % (protest.sizeMax - protest.sizeMin + 1));
}

export function dealProtest(input = {}, dials = BATHHOUSE_DIALS) {
  const day = input.day !== undefined ? input.day : 1;
  if (!isAllGendersWindow(input.weekday, input.hour)) return [];
  const size = protestSize(day);
  const bodies = [];
  const spanPx = VENUE.frontageM * dials.pixelsPerMeter;
  for (let i = 0; i < size; i += 1) {
    const archetype = PROTEST.archetypes[hash(`bathhouse-protest-arch:${day}:${i}`) % PROTEST.archetypes.length];
    const sign = PROTEST.signs[hash(`bathhouse-protest-sign:${day}:${i}`) % PROTEST.signs.length];
    let pos = null;
    for (let k = 0; k < dials.settleCandidates; k += 1) {
      const h = hash(`bathhouse-protest-pos:${day}:${i}:${k}`);
      const x = Math.round(VENUE.doorSeed.x - spanPx / 2 + (h % 1000) / 1000 * spanPx);
      const y = Math.round(VENUE.doorSeed.y + ((h >>> 10) % 5) * 14);
      if (positionLegal(x, y, input.ground || null, dials)) { pos = { x, y }; break; }
      if (!input.ground) { pos = { x, y }; break; }
    }
    if (!pos) continue;
    bodies.push({
      id: `bathhouse-protest:${day}:${i}`,
      source: 'bathhouse',
      type: 'protester',
      role: 'protester',
      archetype,
      sign,
      named: false,
      x: pos.x,
      y: pos.y,
      facing: Math.atan2(VENUE.doorSeed.y - pos.y, VENUE.doorSeed.x - pos.x),
      state: 'picketing',
      because: [`all-genders day at TEAMJERKS: ${archetype} on the picket with "${sign}" — dealt by the day (${size} strong)`],
    });
  }
  return bodies;
}

// ------------------------------------------------------------
// THE ODYSSEY RUNDOWN. Second person, dealt per (day,
// visitor): one beat from each authored shelf, in the
// visit's own order — arrival, middle, turn, feast,
// exit. Deterministic: the same day and visitor read
// the same odyssey back.
// ------------------------------------------------------------
export function odysseyRundown(input = {}) {
  const day = input.day !== undefined ? input.day : 1;
  const visitor = slug(input.visitorId || input.visitorName || 'visitor');
  const beats = BATHHOUSE_DATA.odysseyBeats;
  const pick = (shelf) => beats[shelf][hash(`bathhouse-odyssey:${day}:${visitor}:${shelf}`) % beats[shelf].length];
  return ['arrival', 'middle', 'turn', 'feast', 'exit'].map(pick).join(' ');
}

// ------------------------------------------------------------
// THE BATHHOUSE AT A MOMENT. Pure in (day, weekday,
// hour, crew history): the door's state, the picket if
// the day draws one, and the turf read — the host's
// crew (teamjerks.js) folded over its own history, its
// dealt door interaction, and the price the till
// charges with that goodwill on the books.
// ------------------------------------------------------------
export function bathhouseAt(input = {}, dials = BATHHOUSE_DIALS) {
  const day = input.day !== undefined ? input.day : 1;
  const { weekday, hour } = input;
  const allGenders = isAllGendersWindow(weekday, hour);
  const protest = dealProtest({ day, weekday, hour, ground: input.ground || null }, dials);
  let turf = null;
  if (input.crew) {
    const atHourAbs = day * 24 + (Number.isFinite(hour) ? hour : 12);
    const history = input.crewHistory || [];
    const heat = heatAfter(history, atHourAbs);
    const level = escalationLevel(heat);
    const goodwill = goodwillOf(history, atHourAbs);
    const doorInteraction = interactionFor({
      day, slot: Math.floor(((hour % 24) * 60) / 3), crew: input.crew, level, goodwill,
      counterpartyRole: 'player',
    });
    turf = {
      crewId: input.crew.id, heat, level: level.id, goodwill,
      doorInteraction,
      lockerPrice: priceFor(serviceById('steam-locker'), { goodwill }, dials),
    };
  }
  return {
    venueId: VENUE.id,
    open: isOpen(hour),
    allGenders,
    protest,
    staffOnDuty: STAFF.map((s) => ({ id: s.id, name: s.name, role: s.role })),
    turf,
  };
}

export const Bathhouse = {
  BATHHOUSE_DIALS, STAT_KEYS, VENUE, HOURS, DOOR_POLICY, SERVICES, PROTEST, STAFF,
  serviceById, staffByRole, isAllGendersWindow, isOpen, doorFor, serviceFor,
  priceFor, applyVisit, protestSize, dealProtest, odysseyRundown, bathhouseAt,
};
export default Bathhouse;
