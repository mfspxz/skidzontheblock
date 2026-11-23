// WO-104 — the notes registry, server side (spec 4.3, dev
// plan WO-104). Template-phrase notes served per zone; the
// grammar is the client's own module (notes-grammar.js),
// imported — one grammar both sides, agreement by
// construction. The server validates PART IDS against the
// grammar; it never sees or stores a free-text field,
// because a note does not have one.
//
// Ratings (4.3): readers rate notes; a rating feeds the
// AUTHOR's rep as a trickle — exactly NOTE_DIALS.ratingRep
// per rating, capped per note at NOTE_DIALS.maxRepPerNote.
// The payment machinery is a grant ledger: a fresh rating
// under the cap mints one grant row; the author's client
// claims grants (exactly once) and proposes the rep-grants
// through its own governor chain via WO-102 sync, so the
// rep lands on the same sealed chain as everything else.
// Claim precedes proposal: a crash between them loses a
// trickle point; the reverse order could double-pay across
// devices, and rep integrity outranks a trickle.
//
// Reads happen only while answering a request (G2): zone
// fetch on zone entry, grants fetch on the author's own
// settle. Nothing polls.

import { SQL, sealFor, canonical } from './core.js';
import { validateParts, renderParts, NOTE_DIALS } from '../../client/js/systems/notes-grammar.js';

export const DEFAULT_RATING_REP = NOTE_DIALS.ratingRep;
export const DEFAULT_MAX_REP_PER_NOTE = NOTE_DIALS.maxRepPerNote;

export function noteDials(env) {
  const ratingRep = Number.parseInt(env.NOTE_RATING_REP ?? '', 10);
  const maxRepPerNote = Number.parseInt(env.NOTE_MAX_REP_PER_NOTE ?? '', 10);
  return {
    ratingRep: Number.isSafeInteger(ratingRep) && ratingRep > 0 ? ratingRep : DEFAULT_RATING_REP,
    maxRepPerNote: Number.isSafeInteger(maxRepPerNote) && maxRepPerNote > 0
      ? maxRepPerNote : DEFAULT_MAX_REP_PER_NOTE,
  };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

// The note record shape: identity + placement + the parts.
// The rendered string is derived (renderParts) and rides
// along for display convenience; the parts are the content.
export function checkNoteRecord(note) {
  if (!isPlainObject(note)) return { ok: false, code: 'invalid-note' };
  if (typeof note.id !== 'string' || !note.id) return { ok: false, code: 'invalid-note' };
  if (typeof note.zone !== 'string' || !note.zone) return { ok: false, code: 'invalid-note' };
  if (!isFiniteNumber(note.x) || !isFiniteNumber(note.y)) return { ok: false, code: 'invalid-note' };
  if (!isFiniteNumber(note.at)) return { ok: false, code: 'invalid-note' };
  const grammar = validateParts(note.parts);
  if (!grammar.ok) return { ok: false, code: grammar.code };
  return { ok: true };
}

function rowToNote(row) {
  const parts = JSON.parse(row.parts);
  return {
    id: row.note_id,
    accountId: row.account_id,
    zone: row.zone,
    x: row.x,
    y: row.y,
    at: row.at,
    parts,
    text: renderParts(parts),
    ratings: row.ratings,
    repIssued: row.rep_issued,
  };
}

// Leave a note: validate the grammar, then store. Same
// death, twice = idempotent; a different note under a taken
// id is a conflict (the stain rule, WO-103).
export async function submitNote(db, accountId, content, nowS) {
  if (!isPlainObject(content) || !isPlainObject(content.note)) {
    return { ok: false, status: 400, code: 'invalid-note' };
  }
  const shape = checkNoteRecord(content.note);
  if (!shape.ok) {
    return { ok: false, status: shape.code === 'note-grammar-invalid' ? 422 : 400, code: shape.code };
  }
  const note = content.note;
  const existing = await db.prepare(SQL.noteGet).bind(note.id).first();
  if (existing) {
    const row = rowToNote(existing);
    const identical = row.zone === note.zone && row.x === note.x && row.y === note.y
      && row.at === note.at && row.accountId === accountId
      && JSON.stringify(row.parts) === JSON.stringify(note.parts);
    if (identical) return { ok: true, already: true, note: row };
    return { ok: false, status: 409, code: 'note-id-conflict' };
  }
  await db.prepare(SQL.noteInsert).bind(
    note.id, accountId, note.zone, note.x, note.y, note.at,
    JSON.stringify(note.parts), nowS,
  ).run();
  const stored = await db.prepare(SQL.noteGet).bind(note.id).first();
  return { ok: true, already: false, note: rowToNote(stored) };
}

export async function listNotes(db, zone) {
  const { results } = await db.prepare(SQL.notesByZone).bind(zone).all();
  return (results || []).map(rowToNote);
}

export async function getNote(db, noteId) {
  const row = await db.prepare(SQL.noteGet).bind(noteId).first();
  return row ? rowToNote(row) : null;
}

// Rate a note. One rating per (note, rater) — the ratings
// table's primary key is the rule; a duplicate comes back
// already:true with no second grant. Authors cannot rate
// their own notes. A fresh rating under the per-note cap
// mints exactly one grant of exactly the dial amount —
// ratings move rep by dial amounts only (dev plan WO-104
// acceptance).
export async function rateNote(db, raterId, content, dials, nowS) {
  if (!isPlainObject(content) || typeof content.noteId !== 'string' || !content.noteId) {
    return { ok: false, status: 400, code: 'invalid-note' };
  }
  const note = await getNote(db, content.noteId);
  if (!note) return { ok: false, status: 404, code: 'unknown-note' };
  if (note.accountId === raterId) return { ok: false, status: 403, code: 'note-rate-own' };
  const existing = await db.prepare(SQL.noteRatingGet).bind(note.id, raterId).first();
  if (existing) return { ok: true, already: true, note, grant: null };
  await db.prepare(SQL.noteRateInsert).bind(note.id, raterId, nowS).run();
  await db.prepare(SQL.noteBumpRatings).bind(note.id).run();
  let grant = null;
  if (note.repIssued + dials.ratingRep <= dials.maxRepPerNote) {
    const grantId = `g_${sealFor(canonical({ noteId: note.id, raterId, at: nowS }))}`;
    grant = { grantId, noteId: note.id, accountId: note.accountId, amount: dials.ratingRep };
    await db.prepare(SQL.grantInsert).bind(grantId, note.id, note.accountId, dials.ratingRep, nowS).run();
    await db.prepare(SQL.noteBumpRepIssued).bind(dials.ratingRep, note.id).run();
  }
  const fresh = await getNote(db, note.id);
  return { ok: true, already: false, note: fresh, grant };
}

export async function grantsFor(db, accountId) {
  const { results } = await db.prepare(SQL.grantsForAccount).bind(accountId).all();
  return (results || []).map(row => ({
    grantId: row.grant_id, noteId: row.note_id, accountId: row.account_id, amount: row.amount,
  }));
}

// Claim grants: only the author's own, only unclaimed ones.
// Returns the grants actually claimed by this call — a
// grant another device claimed first is silently absent
// (its rep already landed through that device's chain).
export async function claimGrants(db, accountId, grantIds, nowS) {
  if (!Array.isArray(grantIds)) return { ok: false, status: 400, code: 'invalid-grants' };
  const mine = await grantsFor(db, accountId);
  const byId = new Map(mine.map(g => [g.grantId, g]));
  const claimed = [];
  for (const grantId of grantIds) {
    const grant = byId.get(grantId);
    if (!grant) continue;
    await db.prepare(SQL.grantClaim).bind(nowS, grantId, accountId).run();
    claimed.push(grant);
  }
  return { ok: true, claimed };
}
