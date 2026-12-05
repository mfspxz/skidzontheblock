// washrooms.js — WO-15 POOP + PUBLIC WASHROOMS
// (docs/WORK-ORDER-WORLD-EXPANSION.md WO-15; RFC-004:
// Vancouver publishes public washroom coordinates, and Main &
// Hastings + Victory Square have underground public washrooms).
//
// THE SITES (client/data/washrooms.json): every washroom in
// frame at REAL coordinates. Each entry carries its anchor —
// copied from a named in-repo source (RFC-004 canon, the park
// register's bounds, the OSM place extract, the SRO register)
// — and its dealt point: the nearest open ground to the anchor
// on the shipped collision grid, so no washroom stands inside
// a building footprint or in the water (proven by
// tools/washrooms_test.mjs). Access is typed per site:
//   public     — anyone;
//   attendant  — anyone, a staff attendant on site;
//   customers  — patrons only (person.patronOf carries the id);
//   key        — residents + key holders (SRO shared floors).
//
// THE BODY (this module): a Tamagotchi need meter in the
// game's EXISTING stat vocabulary — no parallel stats are
// invented. Need accumulates per game hour (survival.js's
// per-hour discipline); relief at a facility pays out on
// health + sanity; relief in an alley costs health + sanity
// (the dignity hit rides the sanity meter, survival.js's own
// "sleeping rough costs" precedent) and, when witnessed,
// writes a LAW witness receipt in witness.js's shape
// (actKind + the reportLawDelta its WITNESS_DIALS deals).
//
// THE FACILITIES THEMSELVES (WO-15's texture): the few public
// washrooms are constantly going out of service, and they are
// hangouts — city orange-vest cleaning workers and passed-out
// junkies alike. Service state is DEALT, never rolled: a pure
// function of (site, day, hour) by the block's FNV-1a hash
// idiom (streetlife/npc convention), so the schedule is input
// the player could in principle read. By construction every
// site draws exactly one out-of-service window per day.
//
// NOT wired into the live tree yet (integration lane's job):
// data + pure functions, safe to import anywhere.

import WASHROOMS_DATA from '../../data/washrooms.json' with { type: 'json' };

export const WASHROOM_DIALS = Object.freeze({
  // Need: 0 just went → 100 accident. Fills in ~7 game hours
  // dry (survival.js hunger empties in ~20; a bladder is not
  // a stomach), faster after drinking.
  needFillPerGameHour: 14,
  needDrinkBoostPerGameHour: 7, // per hour while a drink is fresh
  // Urgency tiers on the meter.
  buildingAt: 50,
  urgentAt: 75,
  desperateAt: 90,
  // At desperate, each game hour carries this chance of the
  // body deciding for itself (dealt by hash, never rolled).
  accidentChancePerHour: 0.25,
  // How far a desperate body will travel for a door that
  // takes them, in metres. The frame's washrooms are FEW
  // (WO-15's whole point) — beyond this reach, the alley is
  // nearer than any facility, and the street gets a poop.
  desperateReachM: 250,
  // Relief outcomes, on the existing meters (0–100 clamps are
  // the host's, per survival.js clamp100 discipline).
  facilitySanityDelta: 3,   // relief + a door that locks: dignity back
  facilityHealthDelta: 1,   // washed hands, working plumbing
  alleySanityDelta: -6,     // the dignity cost of the alley
  alleyHealthDelta: -2,     // exposure + hygiene
  // The witnessed alley act, in witness.js's own numbers:
  // WITNESS_DIALS.reportLawDelta is the LAW meter cost of one
  // landed report (systems/witness.js).
  lawReportDelta: 10,
  // Service dealing: one out-of-service window per site per
  // day, this many game hours long (dealt start + length).
  outOfServiceMinHours: 1,
  outOfServiceMaxHours: 4,
  // Occupancy of an in-service washroom, dealt per hour: the
  // orange-vest cleaner is present (site still usable) under
  // this share; a passed-out occupant (site NOT usable) under
  // the next.
  cleanerShare: 0.18,
  passedOutShare: 0.12,
});

export const WASHROOMS = Object.freeze(WASHROOMS_DATA.washrooms.map((w) => Object.freeze({
  ...w,
  access: Object.freeze({ ...w.access }),
  anchor: Object.freeze({ ...w.anchor }),
  point: Object.freeze({ ...w.point }),
})));

const BY_ID = new Map(WASHROOMS.map((w) => [w.id, w]));
export function washroomById(id) {
  return BY_ID.get(id) ?? null;
}

// The world's own projection (map.js): origin 49.320 /
// −123.170, 32 px/m, longitude scaled by cos(origin lat).
const FRAME = WASHROOMS_DATA.frame;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(FRAME.originLat * Math.PI / 180);
export function projectPoint(lat, lon) {
  return {
    x: (lon - FRAME.originLon) * LON_SCALE * FRAME.pixelsPerMeter,
    y: (FRAME.originLat - lat) * METERS_PER_DEGREE * FRAME.pixelsPerMeter,
  };
}

// FNV-1a over a string — the block's dealt-hash (the same
// shape streetlife.js / npc.js use): a deal that is data,
// never a roll.
function streetHash(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
const hash01 = (text) => streetHash(text) / 4294967296;

// --- access ------------------------------------------------------------

// The access rule, pure: who may use this washroom at all.
// Returns { allowed, reason } — reasons are data the host can
// put on screen verbatim.
export function accessFor(person = {}, site, dials = WASHROOM_DIALS) {
  if (!site) return { allowed: false, reason: 'no-such-washroom' };
  switch (site.access?.type) {
    case 'public':
      return { allowed: true, reason: 'public' };
    case 'attendant':
      return { allowed: true, reason: 'attendant-on-site' };
    case 'customers': {
      const patronOf = person.patronOf ?? [];
      return patronOf.includes(site.id)
        ? { allowed: true, reason: 'patron' }
        : { allowed: false, reason: 'customers-only' };
    }
    case 'key': {
      if (person.residentOf === site.id) return { allowed: true, reason: 'resident' };
      const keys = person.keys ?? [];
      return keys.includes(site.id)
        ? { allowed: true, reason: 'key-holder' }
        : { allowed: false, reason: 'key-required' };
    }
    default:
      return { allowed: false, reason: 'unknown-access-type' };
  }
}

// --- service state -----------------------------------------------------

// The dealt state of one washroom at one hour of one day.
// { state, usable, occupant } — state is 'open',
// 'out-of-service', 'occupied-cleaner' (usable: the cleaner
// is a hangout, not a lockout) or 'occupied-passed-out'
// (not usable). Pure in (site, day, hour).
export function serviceStateAt(site, day = 1, hour = 12, dials = WASHROOM_DIALS) {
  if (!site) return { state: 'no-such-washroom', usable: false, occupant: null };
  const span = dials.outOfServiceMaxHours - dials.outOfServiceMinHours + 1;
  const start = streetHash(`oos-start:${site.id}:${day}`) % 20; // window opens 00–19
  const length = dials.outOfServiceMinHours + (streetHash(`oos-len:${site.id}:${day}`) % span);
  if (hour >= start && hour < start + length) {
    return { state: 'out-of-service', usable: false, occupant: null };
  }
  const occ = hash01(`occ:${site.id}:${day}:${hour}`);
  if (occ < dials.passedOutShare) {
    return { state: 'occupied-passed-out', usable: false, occupant: 'passed-out' };
  }
  if (occ < dials.passedOutShare + dials.cleanerShare) {
    return { state: 'occupied-cleaner', usable: true, occupant: 'city-cleaner' };
  }
  return { state: 'open', usable: true, occupant: null };
}

// May this person actually relieve themselves at this site,
// at this hour? Access AND service, one verdict.
export function canUseAt(person, site, day = 1, hour = 12, dials = WASHROOM_DIALS) {
  const access = accessFor(person, site, dials);
  if (!access.allowed) return { usable: false, reason: access.reason, access };
  const service = serviceStateAt(site, day, hour, dials);
  if (!service.usable) return { usable: false, reason: service.state, access, service };
  return { usable: true, reason: access.reason, access, service };
}

// --- the body ----------------------------------------------------------

// Advance the need meter. Pure: same (need, hours, ctx) in,
// same meter out. `drank` = a drink is still fresh (coffee,
// beer — the diuretic hours).
export function tickNeed(need = 0, hours = 1, { drank = false } = {}, dials = WASHROOM_DIALS) {
  const rate = dials.needFillPerGameHour + (drank ? dials.needDrinkBoostPerGameHour : 0);
  return Math.min(100, Math.max(0, need + rate * hours));
}

export function urgencyOf(need = 0, dials = WASHROOM_DIALS) {
  if (need >= 100) return 'accident';
  if (need >= dials.desperateAt) return 'desperate';
  if (need >= dials.urgentAt) return 'urgent';
  if (need >= dials.buildingAt) return 'building';
  return 'comfortable';
}

// Has the body decided for itself this hour? Dealt by hash of
// (who, day, hour) — a schedule, not a roll.
export function accidentAt(personId, need = 0, day = 1, hour = 0, dials = WASHROOM_DIALS) {
  if (need >= 100) return true;
  if (need < dials.desperateAt) return false;
  return hash01(`accident:${personId}:${day}:${hour}`) < dials.accidentChancePerHour;
}

// Resolve one relief. The host passes the site the person is
// at (or null for the alley / behind the dumpster / wherever),
// the witnesses standing in sight, and gets back the meter
// reset + the stat deltas + any receipts. A facility that
// refuses (access or service) relieves NOTHING — the result
// says why, and the host decides what the body does next.
export function resolveRelief(person = {}, site = null, {
  day = 1, hour = 12, witnesses = 0,
} = {}, dials = WASHROOM_DIALS) {
  if (site) {
    const verdict = canUseAt(person, site, day, hour, dials);
    if (!verdict.usable) {
      return {
        relieved: false, where: 'facility', siteId: site.id,
        reason: verdict.reason, needAfter: person.need ?? 0,
        deltas: { health: 0, sanity: 0 }, receipts: [],
      };
    }
    return {
      relieved: true, where: 'facility', siteId: site.id,
      reason: verdict.reason, needAfter: 0,
      deltas: { health: dials.facilityHealthDelta, sanity: dials.facilitySanityDelta },
      receipts: [],
      occupant: verdict.service.occupant,
    };
  }
  // The alley: it always works. It always costs. And when
  // somebody sees it, the seeing is receipted to LAW in
  // witness.js's shape — one landed report, its dealt delta.
  const receipts = witnesses > 0 ? [{
    type: 'witness-report',
    actKind: 'public-relief',
    faction: 'LAW',
    lawDelta: -dials.lawReportDelta,
    witnesses,
    siteId: null,
  }] : [];
  return {
    relieved: true, where: 'alley', siteId: null,
    reason: witnesses > 0 ? 'witnessed' : 'unseen', needAfter: 0,
    deltas: { health: dials.alleyHealthDelta, sanity: dials.alleySanityDelta },
    receipts,
  };
}

// --- the street's bodies (WO-15's soak surface) -------------------------

// The dealt need of one cast member at an absolute hour —
// Tamagotchi bookkeeping as a pure function, so a soak can
// ask "who needs to go, right now" for any cast at any hour
// and always get the same answer.
export function npcNeedAt(memberId, absHour = 0, dials = WASHROOM_DIALS) {
  const phase = hash01(`need-phase:${memberId}`) * 100;
  const filled = phase + absHour * dials.needFillPerGameHour;
  return filled % 100;
}

// Where a cast member stands for relief purposes: their own
// x/y when the host deals positions, else a dealt stand on
// the DTES core around the Main & Hastings crossing (hash of
// the member id — a place that is data, not a roll).
const CROSSING = projectPoint(49.28151, -123.09998);
function standFor(person, dials = WASHROOM_DIALS) {
  if (Number.isFinite(person?.x) && Number.isFinite(person?.y)) return { x: person.x, y: person.y };
  const id = person?.id ?? 'unknown';
  const spreadPx = 600 * FRAME.pixelsPerMeter; // ±600 m of the crossing
  return {
    x: CROSSING.x + (hash01(`stand-x:${id}`) - 0.5) * 2 * spreadPx,
    y: CROSSING.y + (hash01(`stand-y:${id}`) - 0.5) * 2 * spreadPx,
  };
}

// The washroom that takes this person, nearest first, inside
// the desperate reach. null when nothing in reach will take
// them — the alley's opening condition.
export function nearestUsableWashroom(person = {}, day = 1, hour = 12, dials = WASHROOM_DIALS) {
  const stand = standFor(person, dials);
  let best = null;
  let bestDist = Infinity;
  for (const w of WASHROOMS) {
    const d = Math.hypot(w.point.x - stand.x, w.point.y - stand.y) / FRAME.pixelsPerMeter;
    if (d > dials.desperateReachM || d >= bestDist) continue;
    if (!canUseAt(person, w, day, hour, dials).usable) continue;
    best = w;
    bestDist = d;
  }
  return best;
}

// One hour of the street's bladders, dealt: every cast member
// whose meter crosses desperate this hour acts — at the
// nearest washroom in reach that will take them (access +
// service), or in public when none will. Events are the
// soak's log lines: { type: 'facility-use' | 'public-poop',
// actor, siteId, witnessed, receipts }. Pure in (cast, day,
// hour): the same hour deals the same events forever.
export function reliefEventsFor(cast = [], day = 1, hour = 12, dials = WASHROOM_DIALS) {
  const absHour = (day - 1) * 24 + hour;
  const events = [];
  for (const member of cast) {
    const id = typeof member === 'string' ? member : member?.id;
    if (!id) continue;
    const person = typeof member === 'string' ? { id } : member;
    const need = npcNeedAt(id, absHour, dials);
    if (need < dials.desperateAt) continue;
    // Desperate but holding is a dealt outcome too: the body
    // acts when the hour's dealt accident fires — otherwise
    // it holds (and suffers on, until the meter wraps).
    if (!accidentAt(id, need, day, hour, dials)) continue;
    const site = nearestUsableWashroom(person, day, hour, dials);
    const witnesses = site ? 0 : (streetHash(`poop-wit:${id}:${day}:${hour}`) % 3);
    const res = resolveRelief({ ...person, need: 100 }, site, { day, hour, witnesses }, dials);
    events.push({
      type: site ? 'facility-use' : 'public-poop',
      actor: id,
      siteId: res.siteId,
      witnessed: witnesses > 0,
      receipts: res.receipts,
    });
  }
  return events;
}

export const Washrooms = {
  WASHROOM_DIALS, WASHROOMS, washroomById, projectPoint,
  accessFor, serviceStateAt, canUseAt, nearestUsableWashroom,
  tickNeed, urgencyOf, accidentAt, resolveRelief,
  npcNeedAt, reliefEventsFor,
};
