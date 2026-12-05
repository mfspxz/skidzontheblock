// Buff — the dawn buff crew, the piece registry, template-note
// ratings, and the rain-drip stroke pass. Queue U-013
// (brainstorm #7 THE BUFF CREW HAS A UNION + #41 PAINT DRIPS IN
// REAL WEATHER; spec §5.4 THE WALLS, §9.2 the crew) + CHANCE
// DOCTRINE (docs/CHANCE-DOCTRINE.md, 2026-11-23): the old
// secretPaintChance roll is DELETED. Who works a dawn is DEALT
// input — the night's crew roster, drawn from a finite bag
// without replacement (dealDawnRoster) — and Mik the secret
// painter answers the best piece on his route when, and only
// when, he is rostered. A rule, not a roll.
//
// Built ALONGSIDE v1-spray.js, which is not edited: the baseline
// spray model is strokes grouped by wall id ({color, points}).
// This module is the registry layer over that shape — a piece is
// a signed stroke set on a surface (§5.4) with an author, a
// signing time, and the precipitation it was signed in. The
// streaked version is what's signed (#41): drips are computed
// at registration and stored as part of the piece.
//
// THE CREW (§9.2): they paint over the city at dawn — the
// saddest job in the game, and they know it. Named NPCs on a
// dawn route. Buff enough pieces and the foreman starts leaving
// template notes rating what they destroyed (#7). One of them
// secretly paints.
//
// Local/offline half: registry + crew state persist through the
// storage adapter; WO-106 serves the same shapes from the zone
// store. Dials live in BUFF_DIALS (G3; buff rate is an operator
// dial, §8.1).

import { defaultStorage } from './replay.js';

export const BUFF_DIALS = {
  buffsPerDawn: 3,          // operator buff rate (§8.1): pieces per dawn route
  grievanceThreshold: 3,    // buffs before the foreman starts leaving notes (#7)
  longevityRepPerHour: 0.25, // §5.4: piece longevity accrues author rep…
  longevityRepCap: 10,       // …dial-capped
  rosterDraws: 3,            // crew cards drawn per dawn (dealt roster)
  rosterBlankCards: 1,       // 'short-handed' cards in the crew bag
  dripPxPerMm: 1.2,          // drip length per mm of precipitation at signing
  dripMaxPx: 42,             // a storm can only streak so far
  dripEveryNthPoint: 3,      // drip sources along a stroke
  dripJitterBase: 0.7,       // per-point drip length = base × (jitterBase + jitterSpan × frac)
  dripJitterSpan: 0.6,       // frac is stable per-point geometry hash — deterministic, signable
  dripMinPx: 2,              // shortest drip that still reads on the wall
};

// --- the crew (§9.2, #7) -----------------------------------------------------

export const BUFF_CREW = [
  { id: 'crew-foreman', name: 'Doreen', role: 'foreman', leavesNotes: true },
  { id: 'crew-roller', name: 'Pete', role: 'roller', leavesNotes: false },
  { id: 'crew-bucket', name: 'Alba', role: 'bucket', leavesNotes: false },
  { id: 'crew-ladder', name: 'Mik', role: 'ladder', leavesNotes: false, secretPainter: true },
];

export const FOREMAN = BUFF_CREW.find((m) => m.leavesNotes);
export const SECRET_PAINTER = BUFF_CREW.find((m) => m.secretPainter);

// --- the dealt dawn roster (chance doctrine: input, not output) ----------------
// Who turns out at dawn is dealt before the route is worked:
// rosterDraws cards from a finite bag — one card per crew member
// plus blank 'short-handed' cards — drawn without replacement.
// The composition is public; the roster is scoutable. Seeded, so
// a dawn replays exactly.

function rosterRng(seed) {
  let a = (typeof seed === 'string'
    ? [...seed].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0), 0x811c9dc5)
    : (seed >>> 0)) || 0x9e3779b9;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dealDawnRoster(seed = 0, dials = BUFF_DIALS) {
  const rng = rosterRng(seed);
  const bag = [
    ...BUFF_CREW.map((m) => m.id),
    ...Array.from({ length: dials.rosterBlankCards }, () => null),
  ];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  const roster = [];
  for (let i = 0; i < dials.rosterDraws && bag.length; i += 1) {
    const card = bag.pop();
    if (card) roster.push(card);
  }
  return roster;
}

function resolveRoster(roster) {
  if (!roster) return BUFF_CREW.slice(); // no dealt roster supplied: the full crew turns out
  return roster
    .map((m) => (typeof m === 'string' ? BUFF_CREW.find((x) => x.id === m) : m))
    .filter(Boolean);
}

// --- template-note grammar (§4.3, #7) -----------------------------------------
// Notes are composed from fixed phrase parts — the grammar
// cannot carry what the format doesn't contain. The foreman's
// rating of a destroyed piece is three parts, nothing else.

export const NOTE_GRAMMAR = {
  opener: ['SORRY', 'NOTHING PERSONAL', 'CITY SAYS', 'DAWN SHIFT'],
  verdict: ['IT WAS BEAUTIFUL', 'IT WAS LOUD', 'IT RAN GOOD', 'IT WAS IN THE WAY'],
  closer: ['GONE BY SEVEN', 'WALL IS A WALL', 'PAINT AGAIN', 'NO HARD FEELINGS'],
};

export function composeBuffNote(rng = Math.random) {
  const pick = (parts) => parts[Math.floor(rng() * parts.length)];
  const phrases = [
    pick(NOTE_GRAMMAR.opener), pick(NOTE_GRAMMAR.verdict), pick(NOTE_GRAMMAR.closer),
  ];
  return { phrases, text: phrases.join(' / ') };
}

// --- ids -----------------------------------------------------------------------

function idFrom(...parts) {
  // Stable local id: same FNV family as the replay seal.
  let h = 0x811c9dc5;
  const s = parts.join('|');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// --- rain-drip stroke pass (#41) -------------------------------------------------
// Paint laid in a storm streaks. The pass is deterministic in
// the stroke geometry: same fixture + same precipitation → same
// drips, so the signed (streaked) version is reproducible. Dry
// paint (0 mm) does not drip at all.

export function dripStrokes(strokes, precipMm = 0, dials = BUFF_DIALS) {
  if (!precipMm || precipMm <= 0) return [];
  const base = Math.min(dials.dripMaxPx, precipMm * dials.dripPxPerMm);
  const drips = [];
  for (const stroke of strokes) {
    for (let i = 0; i < stroke.points.length; i += dials.dripEveryNthPoint) {
      const [x, y] = stroke.points[i];
      // Stable per-point variation from the geometry itself.
      const frac = ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663)) >>> 0) / 4294967296;
      const len = Math.max(dials.dripMinPx, Math.round(base * (dials.dripJitterBase + dials.dripJitterSpan * frac)));
      drips.push({ color: stroke.color, drip: true, points: [[x, y], [x, y + len]] });
    }
  }
  return drips;
}

// --- piece registry ---------------------------------------------------------------
// A piece: { id, surfaceId, zone, strokes, drips, authorId, at,
// precipMm, buffed, buffedAt, buffedBy }. surfaceId is the
// baseline's wall/building id (v1-spray keys strokes by wall id);
// §5.4's surface registry adopts the same ids in WO-106.

const PIECE_KEY = 'skidz.pieces.v1';

function readJSON(storage, key, fallback) {
  try {
    const raw = storage.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function writeJSON(storage, key, value) {
  storage.set(key, JSON.stringify(value));
}

export function createPieceStore(storage = defaultStorage(), key = PIECE_KEY) {
  function all() { return readJSON(storage, key, []); }
  function persist(list) { writeJSON(storage, key, list); }
  return {
    register({ surfaceId, zone = 'core', strokes, authorId, at = 0, precipMm = 0, dials = BUFF_DIALS }) {
      const piece = {
        id: 'p_' + idFrom(surfaceId, authorId, at, JSON.stringify(strokes).length),
        surfaceId, zone,
        strokes,
        drips: dripStrokes(strokes, precipMm, dials), // the streaked version is what's signed (#41)
        authorId, at, precipMm,
        buffed: false, buffedAt: null, buffedBy: null,
      };
      const list = all();
      list.push(piece);
      persist(list);
      return piece;
    },
    get(id) { return all().find((p) => p.id === id) || null; },
    list({ zone, liveOnly = false } = {}) {
      let list = all();
      if (zone) list = list.filter((p) => p.zone === zone);
      if (liveOnly) list = list.filter((p) => !p.buffed);
      return list;
    },
    markBuffed(id, at, by) {
      const list = all();
      const piece = list.find((p) => p.id === id);
      if (!piece || piece.buffed) return null;
      piece.buffed = true;
      piece.buffedAt = at;
      piece.buffedBy = by;
      persist(list);
      return piece;
    },
  };
}

// §5.4: piece longevity accrues author rep, dial-capped.
export function pieceLongevityRep(piece, at, dials = BUFF_DIALS) {
  const hours = Math.max(0, (at - piece.at) / 3600000);
  return Math.min(dials.longevityRepCap, Math.floor(hours * dials.longevityRepPerHour));
}

// --- crew state ---------------------------------------------------------------------

const CREW_KEY = 'skidz.buffcrew.v1';

export function createBuffCrewStore(storage = defaultStorage(), key = CREW_KEY) {
  function load() {
    return readJSON(storage, key, { buffsTotal: 0, notesStarted: false, buffsByMember: {} });
  }
  return {
    state: load,
    recordBuff(memberId) {
      const s = load();
      s.buffsTotal += 1;
      s.buffsByMember[memberId] = (s.buffsByMember[memberId] || 0) + 1;
      if (s.buffsTotal >= BUFF_DIALS.grievanceThreshold) s.notesStarted = true;
      writeJSON(storage, key, s);
      return s;
    },
  };
}

// --- notes ---------------------------------------------------------------------------------
// A buffed piece leaves the crew's note in the author's notebook
// (§5.5 letters). Delivery is a push onto the account record;
// older saves without a notes array grow one, never lose one.

export function deliverNote(account, note) {
  if (!account) return null;
  if (!Array.isArray(account.notes)) account.notes = [];
  account.notes.push(note);
  return note;
}

// --- the dawn route ----------------------------------------------------------------------------
// The crew works the block in order at dawn: zone by zone,
// oldest piece first — the route is a list, not a dice roll.

export function dawnRoute(pieces) {
  return pieces
    .filter((p) => !p.buffed)
    .slice()
    .sort((a, b) => (a.zone < b.zone ? -1 : a.zone > b.zone ? 1 : a.at - b.at));
}

function accountFor(accountsById, id) {
  if (!accountsById) return null;
  if (typeof accountsById.get === 'function') return accountsById.get(id) || null;
  return accountsById[id] || null;
}

// One dawn pass, worked by the DEALT roster (full crew when no
// roster is supplied). Buffs up to the operator's rate, pays
// longevity rep to authors, and — once the grievance threshold
// is crossed — the foreman, when rostered, rates every destroyed
// piece with a template note in the author's notebook. Mik the
// secret painter, when rostered, answers the best piece on his
// route with a tiny piece of his own (#7) — deterministically:
// the buffed piece with the highest longevity rep, route order
// breaking ties. Not rostered, no answer. No roll anywhere.

export function runDawnBuff({
  pieceStore, crewStore, accountsById = null, at = 0, rng = Math.random, dials = BUFF_DIALS,
  roster = null,
}) {
  const crew = resolveRoster(roster);
  const route = dawnRoute(pieceStore.list());
  const selected = route.slice(0, dials.buffsPerDawn);
  const result = {
    route: route.map((p) => p.id),
    roster: crew.map((m) => m.id),
    buffed: [], notes: [], secretPiece: null,
  };
  const foremanOn = crew.some((m) => m.id === FOREMAN.id);

  selected.forEach((piece, i) => {
    const member = crew.length ? crew[(crewStore.state().buffsTotal + i) % crew.length] : FOREMAN;
    const buffed = pieceStore.markBuffed(piece.id, at, member.id);
    if (!buffed) return;
    const state = crewStore.recordBuff(member.id);
    const repAwarded = pieceLongevityRep(buffed, at, dials);
    const author = accountFor(accountsById, buffed.authorId);
    if (author && repAwarded > 0) author.rep = (author.rep || 0) + repAwarded;
    const entry = { pieceId: buffed.id, surfaceId: buffed.surfaceId, by: member.id, repAwarded };
    result.buffed.push(entry);
    if (state.notesStarted && author && foremanOn) {
      const composed = composeBuffNote(rng);
      const note = deliverNote(author, {
        id: 'n_' + idFrom(buffed.id, at, state.buffsTotal),
        kind: 'buff-note',
        pieceId: buffed.id,
        surfaceId: buffed.surfaceId,
        authorId: buffed.authorId,
        from: FOREMAN.id,
        phrases: composed.phrases,
        text: composed.text,
        at,
      });
      if (note) result.notes.push(note);
    }
  });

  // The secret painter answers the best piece on his route (#7):
  // rostered or not — a rule, not a roll. Best = the buffed piece
  // that paid the most longevity rep; route order breaks ties.
  const mikOn = crew.some((m) => m.id === SECRET_PAINTER.id);
  if (mikOn && result.buffed.length) {
    const best = result.buffed.reduce((a, b) => (b.repAwarded > a.repAwarded ? b : a));
    const target = pieceStore.get(best.pieceId);
    const anchor = target && target.strokes[0] && target.strokes[0].points[0];
    if (anchor) {
      const [ax, ay] = anchor;
      result.secretPiece = pieceStore.register({
        surfaceId: target.surfaceId,
        zone: target.zone,
        strokes: [{
          color: '#f5e84a',
          points: [[ax + 4, ay + 10], [ax + 10, ay + 4], [ax + 16, ay + 10]],
        }],
        authorId: SECRET_PAINTER.id,
        at,
        precipMm: 0,
        dials,
      });
    }
  }
  return result;
}

// --- rendering --------------------------------------------------------------------------------
// Draws a registered piece: its strokes, then its signed drips.
// Same path style as v1-spray's world draw (round joins, width
// 4); drips draw thinner. Plain canvas calls only.

export function drawPiece(ctx, piece, camera = { x: 0, y: 0 }) {
  if (!piece || piece.buffed) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const drawStrokeSet = (set, width) => {
    for (const stroke of set) {
      if (!stroke.points.length) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0][0], stroke.points[0][1]);
      for (let i = 1; i < stroke.points.length; i += 1) ctx.lineTo(stroke.points[i][0], stroke.points[i][1]);
      if (stroke.points.length === 1) ctx.lineTo(stroke.points[0][0] + 0.1, stroke.points[0][1] + 0.1);
      ctx.stroke();
    }
  };
  drawStrokeSet(piece.strokes, 4);
  drawStrokeSet(piece.drips || [], 2);
  ctx.restore();
}
