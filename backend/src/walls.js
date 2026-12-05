// WO-106 — the walls registry, server side (spec 5.4,
// dev plan WO-106). The surface store: signed stroke sets
// on registered surfaces, served per zone; a piece lives
// until it is BUFFED (city-crew event, on the operator
// buff-rate dial's schedule) or COVERED (painted over).
//
// The piece shape is buff.js's registry shape — the
// module is imported, not re-implemented: BUFF_DIALS is
// the one dial set (the buff rate is an operator dial,
// spec 8.1), dripStrokes recomputes the rain-drip pass
// so a piece whose drips do not match its signed
// precipitation is a forgery, and pieceLongevityRep is
// the one longevity rule (5.4: longevity accrues author
// rep, dial-capped). Surfaces validate against the
// compiled world's registry (surface-registry.js,
// generated from data/world.json): painting on an
// unregistered surface is refused — there is no wall
// there.
//
// Cover (5.4): a new piece on an occupied surface
// requires covering strokes — its stroke bounding box
// must contain every live occupant's. A successful
// cover ends the covered pieces' lives: each covered
// author is notified via their letters (ref-notify;
// GET /v1/letters) and any longevity rep the piece
// earned mints into wall_grants, claimed exactly once
// and proposed through the author's own governor chain
// (the WO-104 pattern). Going over your own piece
// mints the grant but no letter — the block notices
// going over SOMEONE.
//
// Filing is FREE and ungated (RFC-001, the principal's
// ruling: spray publishing is free for everyone). No
// tier is read anywhere in this module. Distribution
// is the zone store itself: a piece is visible in its
// zone to every account, which is what "another
// account sees it" means.
//
// Reads happen only while answering a request (G2):
// zone fetch on zone entry, letters on the notebook.
// Nothing polls. Stroke blobs ride in D1 until the R2
// binding of spec 6.6 (ref-file-cas) — the same
// deferral as WO-103's replays and WO-105's bodies.

import { SQL, sealFor, canonical } from './core.js';
import { BUFF_DIALS, BUFF_CREW, dripStrokes, pieceLongevityRep } from '../../client/js/buff.js';
import { isRegisteredSurface } from './surface-registry.js';

export const WALL_DEFAULTS = {
  buffsPerDawn: BUFF_DIALS.buffsPerDawn,               // operator buff rate (8.1)
  longevityRepPerHour: BUFF_DIALS.longevityRepPerHour, // 5.4 longevity rule
  longevityRepCap: BUFF_DIALS.longevityRepCap,
  maxStrokes: 64,
  maxPointsPerStroke: 512,
  coverPadPx: 0,          // how far short of full containment a cover may fall
};

export function wallDials(env) {
  const int = (value, fallback, min = 1) => {
    const n = Number.parseInt(value ?? '', 10);
    return Number.isSafeInteger(n) && n >= min ? n : fallback;
  };
  return {
    buffsPerDawn: int(env.WALL_BUFFS_PER_DAWN, WALL_DEFAULTS.buffsPerDawn),
    longevityRepPerHour: WALL_DEFAULTS.longevityRepPerHour,
    longevityRepCap: WALL_DEFAULTS.longevityRepCap,
    maxStrokes: int(env.WALL_MAX_STROKES, WALL_DEFAULTS.maxStrokes),
    maxPointsPerStroke: int(env.WALL_MAX_POINTS, WALL_DEFAULTS.maxPointsPerStroke),
    coverPadPx: int(env.WALL_COVER_PAD_PX, WALL_DEFAULTS.coverPadPx, 0),
  };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function checkStrokeSet(strokes, dials, { drips = false } = {}) {
  if (!Array.isArray(strokes) || strokes.length < 1 || strokes.length > dials.maxStrokes) {
    return { ok: false, code: 'invalid-piece' };
  }
  for (const stroke of strokes) {
    if (!isPlainObject(stroke)) return { ok: false, code: 'invalid-piece' };
    if (typeof stroke.color !== 'string' || !stroke.color || stroke.color.length > 32) {
      return { ok: false, code: 'invalid-piece' };
    }
    if (drips && stroke.drip !== true) return { ok: false, code: 'invalid-piece' };
    if (!Array.isArray(stroke.points) || stroke.points.length < 1
      || stroke.points.length > dials.maxPointsPerStroke) {
      return { ok: false, code: 'invalid-piece' };
    }
    for (const point of stroke.points) {
      if (!Array.isArray(point) || point.length !== 2
        || !isFiniteNumber(point[0]) || !isFiniteNumber(point[1])) {
        return { ok: false, code: 'invalid-piece' };
      }
    }
  }
  return { ok: true };
}

// The piece record as it rides the wire (buff.js's
// register shape, minus the local buff state the
// registry owns): { id, surfaceId, zone, strokes, drips,
// authorId, at, precipMm, witnessed? }.
export function checkPieceRecord(piece, dials) {
  if (!isPlainObject(piece)) return { ok: false, code: 'invalid-piece' };
  if (typeof piece.id !== 'string' || !piece.id.startsWith('p_')) {
    return { ok: false, code: 'invalid-piece' };
  }
  if (typeof piece.surfaceId !== 'string' || !piece.surfaceId) {
    return { ok: false, code: 'invalid-piece' };
  }
  if (!isRegisteredSurface(piece.surfaceId)) return { ok: false, code: 'unknown-surface' };
  if (typeof piece.zone !== 'string' || !piece.zone) return { ok: false, code: 'invalid-piece' };
  if (typeof piece.authorId !== 'string' || !piece.authorId) {
    return { ok: false, code: 'invalid-piece' };
  }
  if (!isFiniteNumber(piece.at)) return { ok: false, code: 'invalid-piece' };
  if (!isFiniteNumber(piece.precipMm) || piece.precipMm < 0) {
    return { ok: false, code: 'invalid-piece' };
  }
  const strokes = checkStrokeSet(piece.strokes, dials);
  if (!strokes.ok) return strokes;
  const drips = checkStrokeSet(piece.drips, dials, { drips: true });
  if (!drips.ok && !(Array.isArray(piece.drips) && piece.drips.length === 0)) return drips;
  // The streaked version is what's signed (buff.js #41):
  // the drips must BE the drip pass over the strokes at
  // the signed precipitation. Anything else is a piece
  // claiming weather it did not paint in.
  const expected = dripStrokes(piece.strokes, piece.precipMm, BUFF_DIALS);
  if (canonical(expected) !== canonical(piece.drips)) {
    return { ok: false, code: 'wall-drips-mismatch' };
  }
  return { ok: true };
}

export function strokeBox(strokes) {
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  for (const stroke of strokes) {
    for (const [x, y] of stroke.points) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  return { minX, minY, maxX, maxY };
}

// Covering strokes (5.4): the new piece's box must
// contain the occupant's box (the pad dial may forgive
// a shortfall, in px).
export function coversBox(outer, inner, padPx = 0) {
  return outer.minX <= inner.minX + padPx
    && outer.minY <= inner.minY + padPx
    && outer.maxX >= inner.maxX - padPx
    && outer.maxY >= inner.maxY - padPx;
}

function rowToPiece(row) {
  return {
    id: row.piece_id,
    accountId: row.account_id,
    surfaceId: row.surface_id,
    zone: row.zone,
    strokes: JSON.parse(row.strokes),
    drips: JSON.parse(row.drips),
    precipMm: row.precip_mm,
    at: row.at,
    witnessed: !!row.witnessed,
    status: row.status,
    coversId: row.covers_id,
    coveredBy: row.covered_by,
    buffedAt: row.buffed_at,
    buffedBy: row.buffed_by,
    envelope: JSON.parse(row.envelope),
  };
}

function wireShape(piece) {
  return {
    id: piece.id, surfaceId: piece.surfaceId, zone: piece.zone,
    strokes: piece.strokes, drips: piece.drips,
    authorId: piece.authorId, at: piece.at, precipMm: piece.precipMm,
    witnessed: !!piece.witnessed,
  };
}

async function mintLongevityGrant(db, piece, endedAt, via, nowS) {
  const amount = pieceLongevityRep(
    { at: piece.at }, endedAt,
    { longevityRepPerHour: WALL_DEFAULTS.longevityRepPerHour, longevityRepCap: WALL_DEFAULTS.longevityRepCap },
  );
  if (!amount || amount <= 0) return null;
  const grantId = `g_${sealFor(canonical({ pieceId: piece.id, via }))}`;
  const grant = { grantId, pieceId: piece.id, accountId: piece.accountId, amount };
  await db.prepare(SQL.wallGrantInsert).bind(grantId, piece.id, piece.accountId, amount, nowS).run();
  return grant;
}

// File one piece. content = { piece } from the Noter
// envelope; the envelope is stored whole so readers can
// re-verify the piece before displaying it.
export async function submitPiece(db, accountId, envelope, dials, nowS) {
  const content = envelope.content;
  if (!isPlainObject(content) || !isPlainObject(content.piece)) {
    return { ok: false, status: 400, code: 'invalid-piece' };
  }
  const piece = content.piece;
  const shape = checkPieceRecord(piece, dials);
  if (!shape.ok) {
    return { ok: false, status: shape.code === 'invalid-piece' ? 400 : 422, code: shape.code };
  }
  if (piece.authorId !== accountId) {
    return { ok: false, status: 401, code: 'wall-author-mismatch' };
  }

  const existing = await db.prepare(SQL.pieceGet).bind(piece.id).first();
  if (existing) {
    const row = rowToPiece(existing);
    const identical = row.accountId === accountId
      && canonical(wireShape(row)) === canonical(wireShape(piece));
    if (identical) return { ok: true, already: true, piece: row, covered: [] };
    return { ok: false, status: 409, code: 'wall-piece-conflict' };
  }

  // The cover rule (5.4): an occupied surface requires
  // covering strokes over EVERY live occupant.
  const { results: occupantRows } = await db.prepare(SQL.pieceLiveOnSurface)
    .bind(piece.surfaceId).all();
  const occupants = (occupantRows || []).map(rowToPiece);
  let covered = [];
  if (occupants.length) {
    const box = strokeBox(piece.strokes);
    const uncovered = occupants.filter(o => !coversBox(box, strokeBox(o.strokes), dials.coverPadPx));
    if (uncovered.length) {
      return { ok: false, status: 422, code: 'wall-cover-required' };
    }
    covered = occupants;
  }

  await db.prepare(SQL.pieceInsert).bind(
    piece.id, accountId, piece.surfaceId, piece.zone,
    JSON.stringify(piece.strokes), JSON.stringify(piece.drips),
    piece.precipMm, piece.at, piece.witnessed ? 1 : 0, 'live',
    covered.length ? covered[0].id : null, JSON.stringify(envelope), nowS,
  ).run();

  const grants = [];
  let letters = 0;
  for (const occupant of covered) {
    await db.prepare(SQL.pieceSetCovered).bind(piece.id, occupant.id).run();
    const grant = await mintLongevityGrant(db, occupant, piece.at, 'covered', nowS);
    if (grant) grants.push(grant);
    if (occupant.accountId !== accountId) {
      const letterId = `l_${sealFor(canonical({ pieceId: occupant.id, coveredBy: piece.id }))}`;
      await db.prepare(SQL.letterInsert).bind(
        letterId, occupant.accountId, 'piece-covered', occupant.id,
        accountId, occupant.surfaceId, piece.at, nowS,
      ).run();
      letters += 1;
    }
  }

  const stored = await db.prepare(SQL.pieceGet).bind(piece.id).first();
  return {
    ok: true, already: false, piece: rowToPiece(stored),
    covered: covered.map(p => p.id), grants, letters,
  };
}

export async function getPiece(db, pieceId) {
  const row = await db.prepare(SQL.pieceGet).bind(pieceId).first();
  return row ? rowToPiece(row) : null;
}

export async function listPiecesByZone(db, zone) {
  const { results } = await db.prepare(SQL.piecesByZone).bind(zone).all();
  return (results || []).map(rowToPiece);
}

export async function listPiecesBySurface(db, surfaceId) {
  const { results } = await db.prepare(SQL.piecesBySurface).bind(surfaceId).all();
  return (results || []).map(rowToPiece);
}

// The buff (5.4): a crew event removes a piece. The
// dawn's route is capped by the operator buff-rate dial
// — the schedule is enforced here, per dawn key, from
// the wall_buffs ledger. content = { pieceId, dawnKey,
// by, buffedAt } where by is a BUFF_CREW member id and
// buffedAt is game time (the longevity rule reads it).
export async function buffPiece(db, accountId, content, dials, nowS) {
  if (!isPlainObject(content) || typeof content.pieceId !== 'string' || !content.pieceId) {
    return { ok: false, status: 400, code: 'invalid-buff' };
  }
  if (typeof content.dawnKey !== 'string' || !content.dawnKey || content.dawnKey.length > 64) {
    return { ok: false, status: 400, code: 'invalid-buff' };
  }
  if (!BUFF_CREW.some(m => m.id === content.by)) {
    return { ok: false, status: 400, code: 'invalid-buff' };
  }
  if (!isFiniteNumber(content.buffedAt)) {
    return { ok: false, status: 400, code: 'invalid-buff' };
  }
  const piece = await getPiece(db, content.pieceId);
  if (!piece) return { ok: false, status: 404, code: 'unknown-piece' };
  if (piece.status === 'buffed') return { ok: true, already: true, piece, grant: null };
  if (piece.status === 'covered') {
    return { ok: false, status: 422, code: 'wall-piece-covered' };
  }
  const countRow = await db.prepare(SQL.buffCountForDawn).bind(content.dawnKey).first();
  const used = countRow ? countRow.n : 0;
  if (used >= dials.buffsPerDawn) {
    return { ok: false, status: 422, code: 'wall-buff-schedule' };
  }
  await db.prepare(SQL.buffInsert).bind(content.dawnKey, piece.id, content.by, accountId, nowS).run();
  await db.prepare(SQL.pieceSetBuffed).bind(content.buffedAt, content.by, piece.id).run();
  const grant = await mintLongevityGrant(db, piece, content.buffedAt, 'buffed', nowS);
  const fresh = await getPiece(db, piece.id);
  return { ok: true, already: false, piece: fresh, grant, dawnUsed: used + 1 };
}

// The covered-author letters (ref-notify; the
// notebook's letters, 5.5). Reads on player events.
export async function lettersFor(db, accountId) {
  const { results } = await db.prepare(SQL.lettersForAccount).bind(accountId).all();
  return (results || []).map(row => ({
    id: row.letter_id,
    kind: row.kind,
    pieceId: row.piece_id,
    byAccount: row.by_account,
    surfaceId: row.surface_id,
    at: row.at,
    text: `Your piece on ${row.surface_id} was painted over. The wall is a wall.`,
  }));
}

export async function wallGrantsFor(db, accountId) {
  const { results } = await db.prepare(SQL.wallGrantsForAccount).bind(accountId).all();
  return (results || []).map(row => ({
    grantId: row.grant_id, pieceId: row.piece_id, accountId: row.account_id, amount: row.amount,
  }));
}

// Claim longevity grants: only the author's own, only
// unclaimed ones (the WO-104 claim rule, verbatim
// semantics).
export async function claimWallGrants(db, accountId, grantIds, nowS) {
  if (!Array.isArray(grantIds)) return { ok: false, status: 400, code: 'invalid-grants' };
  const mine = await wallGrantsFor(db, accountId);
  const byId = new Map(mine.map(g => [g.grantId, g]));
  const claimed = [];
  for (const grantId of grantIds) {
    const grant = byId.get(grantId);
    if (!grant) continue;
    await db.prepare(SQL.wallGrantClaim).bind(nowS, grantId, accountId).run();
    claimed.push(grant);
  }
  return { ok: true, claimed };
}
