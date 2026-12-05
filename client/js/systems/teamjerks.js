// teamjerks.js — WO-13 TEAMJERKS: the block's jerk crews
// as DEALT street actors, in the streetlife discipline.
//
// Each crew (client/data/teamjerks.json) holds a TERRITORY
// (a real corner), runs a ROUTINE (hour bands: lurking →
// gathering → holding → loud → drifting), and carries a
// HEAT that rises and falls ONLY from its recorded EVENT
// HISTORY — player provocations and kindnesses, friction
// with the corner's residents, the law bodied somebody.
// The dealt interaction a crew offers the player (or a
// resident) is a function of (day, slot, crew, heat level,
// goodwill) and nothing else.
//
// THE INVARIANT (RFC-004 corrective steering, governing):
// behaviour + event history drive mechanics. There is no
// identity parameter anywhere in this module. Resident
// descriptors are read for exactly one field — `role` —
// because the corner's economy is roles (dealer, hustler,
// buyer, resident), and names/appearance in the data are
// presentation only. Proven by the counterfactual cast in
// tools/teamjerks_test.mjs: swap every identity field on a
// cast and the dealing is byte-identical; change the
// history and it moves.
//
// DEALING DISCIPLINE (streetlife / density conventions):
// everything is dealt by hash of (day, slot, crew) — the
// schedule is input the player could in principle read,
// never a roll at runtime. Set-pieces stay set-pieces:
// each crew's setPiece members (its captain) are dealt at
// every hour. Derived members scale by the host-supplied
// density factor (systems/density.js densityFactorAt) and
// by the routine's presence; with no factor supplied the
// cast is unscaled, exactly as the density model leaves
// dateless syncs unscaled.
//
// NOT wired into the live tree yet (integration lane's
// job): data + pure functions, safe to import anywhere.
// The host feeds histories in and reads bodies/acts out,
// the same shape streetlife feeds the witness system.

import TEAMJERKS_DATA from '../../data/teamjerks.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';

export const TEAMJERKS_DIALS = Object.freeze({
  // One interaction slot per crew per this many
  // game-minutes (streetlife's slot discipline).
  slotMinutes: 3,
  // The v13 life-size frame — the world's one scale, read
  // from DTES_DATA.meta like density.js/jobs.js; no second
  // constant lives here. This is only the DEFAULT: a host
  // passing its own dials still overrides it.
  pixelsPerMeter: DTES_DATA.meta.pixelsPerMeter,
  // A dealt body never lands within this many px of a
  // player spawn point.
  spawnClearPx: 64,
  // Deterministic settle: this many hash-dealt candidate
  // positions are tried per member before the member is
  // left undealt (legality outranks presence).
  settleCandidates: 64,
});

export const TEAMJERK_CREWS = Object.freeze(TEAMJERKS_DATA.crews.map((c) => Object.freeze({
  ...c,
  territory: Object.freeze({ ...c.territory, anchor: Object.freeze({ ...c.territory.anchor }) }),
  members: Object.freeze(c.members.map((m) => Object.freeze({ ...m }))),
  routine: Object.freeze(c.routine.map((b) => Object.freeze({ ...b }))),
  size: Object.freeze([...c.size]),
  temperament: Object.freeze({ ...c.temperament }),
})));

export const ESCALATION = TEAMJERKS_DATA.escalation;
export const INTERACTIONS = TEAMJERKS_DATA.interactions;

export function crewById(id) {
  return TEAMJERK_CREWS.find((c) => c.id === id) || null;
}

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// The crew's routine band at an hour (bands tile 0–24 in
// the data; the last band catches any overflow).
export function routineFor(crew, hour) {
  const h = Math.min(23, Math.max(0, Math.floor(hour)));
  for (const band of crew.routine) {
    if (h >= band.from && h < band.to) return band;
  }
  return crew.routine[crew.routine.length - 1];
}

// ------------------------------------------------------------
// HEAT: a pure fold over recorded history. Events are
// { type, atHour } with atHour absolute (day * 24 + hour
// float). Between events heat decays linearly toward 0;
// an event adds its authored weight (negative weights are
// the de-escalation path: tribute, backing down, helping,
// the law ending the party). Heat is floored at 0 and
// capped at the data's maxHeat. Same history + same
// reading hour ⇒ same heat, always.
// ------------------------------------------------------------
export function heatAfter(events = [], atHourAbs = 0, esc = ESCALATION) {
  const sorted = [...events]
    .filter((e) => e && Number.isFinite(e.atHour) && e.atHour <= atHourAbs)
    .sort((a, b) => a.atHour - b.atHour);
  let heat = 0;
  let last = sorted.length ? sorted[0].atHour : atHourAbs;
  for (const e of sorted) {
    heat = Math.max(0, heat - esc.decayPerHour * (e.atHour - last));
    const w = esc.eventWeights[e.type];
    if (Number.isFinite(w)) heat += w * (e.weight ?? 1);
    heat = Math.min(esc.maxHeat, Math.max(0, heat));
    last = e.atHour;
  }
  heat = Math.max(0, heat - esc.decayPerHour * (atHourAbs - last));
  return Math.round(heat * 1000) / 1000;
}

// Append one event to a history. Histories are values:
// the input array is never mutated.
export function applyEvent(history = [], event) {
  return [...history, event];
}

export function escalationLevel(heat, esc = ESCALATION) {
  let level = esc.levels[0];
  for (const l of esc.levels) if (heat >= l.at) level = l;
  return level;
}

// Goodwill: the recent de-escalation record — the total
// weight of negative (kind) events inside the data's
// window. At or over the threshold the crew deals the
// player the friendly table instead of the heat table.
export function goodwillOf(events = [], atHourAbs = 0, esc = ESCALATION) {
  let goodwill = 0;
  for (const e of events) {
    if (!e || !Number.isFinite(e.atHour)) continue;
    if (atHourAbs - e.atHour > esc.goodwillWindowHours) continue;
    const w = esc.eventWeights[e.type];
    if (Number.isFinite(w) && w < 0) goodwill += -w * (e.weight ?? 1);
  }
  return Math.round(goodwill * 1000) / 1000;
}

// ------------------------------------------------------------
// THE CAST. Set-piece members (the captains) are always
// dealt; derived members fill to a dealt size scaled by
// routine presence and the host's density factor (null ⇒
// unscaled). Positions are hash-dealt inside the territory
// radius and settled against the host's ground: a
// candidate is legal when the ground does not call it
// solid and it clears every spawn point. The ground's
// solidAt is a PIXEL-space question (the host adapts its
// own collision grid — Map.isSolid is tile-space, so the
// host divides by Map.tileSize; see the suite). With no
// ground supplied the first candidate stands (the dealing
// is still deterministic; legality is the ground's word).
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

function dealPosition(crew, day, member, dials, ground) {
  const { anchor } = crew.territory;
  const radiusPx = crew.territory.radiusM * dials.pixelsPerMeter;
  for (let k = 0; k < dials.settleCandidates; k += 1) {
    const h = hash(`tj-pos:${day}:${crew.id}:${member.name}:${k}`);
    const angle = (h % 6283) / 1000;
    const r = radiusPx * (0.2 + 0.8 * ((h >>> 7) % 1000) / 1000);
    const x = Math.round(anchor.x + Math.cos(angle) * r);
    const y = Math.round(anchor.y + Math.sin(angle) * r);
    if (positionLegal(x, y, ground, dials)) return { x, y };
    if (!ground) return { x, y };
  }
  return null;
}

export function dealCast(input = {}, dials = TEAMJERKS_DIALS) {
  const crew = input.crew;
  if (!crew) return [];
  const day = input.day !== undefined ? input.day : 1;
  const hour = input.hour !== undefined ? input.hour : 12;
  const band = routineFor(crew, hour);
  const [lo, hi] = crew.size;
  const dealtSize = lo + (hash(`tj-size:${day}:${crew.id}`) % (hi - lo + 1));
  const factor = input.densityFactor === undefined || input.densityFactor === null ? 1 : input.densityFactor;
  const scaled = Math.round(dealtSize * band.presence * factor);
  const setPieces = crew.members.filter((m) => m.setPiece);
  const count = Math.max(setPieces.length, Math.min(crew.members.length, scaled));
  // Fill order: set-pieces first (by roster order), then
  // the rest in a hash-dealt order stable for the day.
  const rest = crew.members
    .filter((m) => !m.setPiece)
    .sort((a, b) => hash(`tj-fill:${day}:${crew.id}:${a.name}`) - hash(`tj-fill:${day}:${crew.id}:${b.name}`));
  const chosen = [...setPieces, ...rest].slice(0, count);
  const bodies = [];
  for (const member of chosen) {
    const pos = dealPosition(crew, day, member, dials, input.ground || null);
    if (!pos) continue;
    bodies.push({
      id: `teamjerks:${day}:${crew.id}:${slug(member.name)}`,
      crowdId: `teamjerks-${crew.id}`,
      source: 'teamjerks',
      crewId: crew.id,
      role: member.role,
      type: 'teamjerk',
      name: member.name,
      named: true,
      faction: 'TEAMJERKS',
      setPiece: Boolean(member.setPiece),
      x: pos.x,
      y: pos.y,
      facing: Math.atan2(crew.territory.anchor.y - pos.y, crew.territory.anchor.x - pos.x),
      state: 'standing',
      because: [`${crew.name} hold ${crew.territory.place}: ${member.name} (${member.role}) on the ${band.activity} routine — dealt by the day, heated only by history`],
    });
  }
  return bodies;
}

// ------------------------------------------------------------
// INTERACTIONS. The dealt kind is a pure function of
// (day, slot, crew, level, goodwill, counterparty ROLE).
// A resident descriptor is read for its role and NOTHING
// else — there is deliberately no other field access in
// this section, which is what the counterfactual cast in
// the suite proves.
// ------------------------------------------------------------
export function interactionFor(input = {}) {
  const { crew, level } = input;
  if (!crew || !level) return null;
  const day = input.day !== undefined ? input.day : 1;
  const slot = input.slot !== undefined ? input.slot : 0;
  const role = input.counterpartyRole || 'player';
  let table;
  let friendly = false;
  if (role === 'player') {
    if ((input.goodwill ?? 0) >= ESCALATION.goodwillThreshold) {
      table = INTERACTIONS.playerFriendly;
      friendly = true;
    } else {
      table = INTERACTIONS.playerByLevel[level.id] || INTERACTIONS.playerByLevel.cold;
    }
  } else {
    table = INTERACTIONS.residentByLevel[level.id] || INTERACTIONS.residentByLevel.cold;
  }
  const kind = table[hash(`tj-act:${day}:${slot}:${crew.id}:${role}`) % table.length];
  return { kind, crewId: crew.id, counterpartyRole: role, level: level.id, friendly };
}

// The resident-facing door: takes the whole resident
// descriptor and reads ONLY its role. Whatever else the
// descriptor carries — name, look, any identity field a
// cast carries — cannot move the dealing, by
// construction.
export function dealResidentInteraction(input = {}) {
  const resident = input.resident || {};
  return interactionFor({ ...input, counterpartyRole: resident.role || 'resident' });
}

const ACT_FOR = Object.freeze({
  heckle: Object.freeze({ kind: 'heckling', noise: 'loud' }),
  'heckle-friendly': Object.freeze({ kind: 'heckling', noise: 'street' }),
  'block-path': Object.freeze({ kind: 'heckling', noise: 'street' }),
  'demand-tribute': Object.freeze({ kind: 'heckling', noise: 'street' }),
  shadow: Object.freeze({ kind: 'heckling', noise: 'quiet' }),
  'turf-words': Object.freeze({ kind: 'heckling', noise: 'street' }),
  shove: Object.freeze({ kind: 'violence', noise: 'loud' }),
  'brawl-threat': Object.freeze({ kind: 'violence', noise: 'loud' }),
  swarm: Object.freeze({ kind: 'violence', noise: 'loud' }),
  'chase-off': Object.freeze({ kind: 'violence', noise: 'street' }),
});

// ------------------------------------------------------------
// THE BLOCK AT A MOMENT: every crew's cast, heat, level,
// dealt player interaction, dealt resident interaction
// (against a dealt corner role — the corner's ambient
// economy, not an invented person), and the witness acts
// those interactions raise. Pure in (day, minuteFloat,
// histories, density factors, ground) — the loop and the
// suite read the same streets.
//
// input.histories: { [crewId]: events[] } — fed in by the
// host, never stored here. input.densityFactorFor:
// (crew) => factor | null. input.ground: { solidAt(x, y)
// in pixel space, spawnPoints } — the host's Map,
// adapted, when it has one.
// ------------------------------------------------------------
export function teamjerksAt(input = {}, dials = TEAMJERKS_DIALS) {
  const day = input.day !== undefined ? input.day : 1;
  const minuteFloat = input.minuteFloat !== undefined ? input.minuteFloat : input.minuteOfDay;
  if (minuteFloat === undefined || !Number.isFinite(minuteFloat)) return { crews: [], bodies: [], acts: [], interactions: [] };
  const hour = Math.floor(minuteFloat / 60);
  const slot = Math.floor(minuteFloat / dials.slotMinutes);
  const atHourAbs = day * 24 + minuteFloat / 60;
  const histories = input.histories || {};
  const crews = [];
  const bodies = [];
  const acts = [];
  const interactions = [];
  for (const crew of TEAMJERK_CREWS) {
    const history = histories[crew.id] || [];
    const heat = heatAfter(history, atHourAbs);
    const level = escalationLevel(heat);
    const goodwill = goodwillOf(history, atHourAbs);
    const factor = typeof input.densityFactorFor === 'function' ? input.densityFactorFor(crew) : null;
    const cast = dealCast({ crew, day, hour, densityFactor: factor, ground: input.ground || null }, dials);
    const band = routineFor(crew, hour);
    crews.push({
      crewId: crew.id, name: crew.name, place: crew.territory.place,
      activity: band.activity, heat, level: level.id, goodwill, castSize: cast.length,
    });
    bodies.push(...cast);
    if (!cast.length) continue;
    const playerAct = interactionFor({ day, slot, crew, level, goodwill, counterpartyRole: 'player' });
    interactions.push({ ...playerAct, slot, atHour: Math.round(atHourAbs * 100) / 100 });
    const residentRole = INTERACTIONS.residentRoles[
      hash(`tj-res-role:${day}:${slot}:${crew.id}`) % INTERACTIONS.residentRoles.length
    ];
    const residentAct = dealResidentInteraction({ day, slot, crew, level, goodwill, resident: { role: residentRole } });
    interactions.push({ ...residentAct, slot, atHour: Math.round(atHourAbs * 100) / 100 });
    for (const dealt of [playerAct, residentAct]) {
      const shape = ACT_FOR[dealt.kind];
      if (!shape) continue;
      acts.push({
        id: `teamjerks:${day}:${slot}:${crew.id}:${dealt.counterpartyRole}:${dealt.kind}`,
        kind: shape.kind,
        streetKind: dealt.kind,
        noise: shape.noise,
        x: cast[0].x,
        y: cast[0].y,
        visibility: 1,
      });
    }
  }
  return { crews, bodies, acts, interactions };
}

export const TeamJerks = {
  TEAMJERKS_DIALS, TEAMJERK_CREWS, ESCALATION, INTERACTIONS,
  crewById, routineFor, heatAfter, applyEvent, escalationLevel,
  goodwillOf, dealCast, interactionFor, dealResidentInteraction, teamjerksAt,
};
export default TeamJerks;
