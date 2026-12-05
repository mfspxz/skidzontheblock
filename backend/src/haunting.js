// WO-103 — the haunting registry, server side (spec 4.1/4.2,
// dev plan WO-103). Stains and ghosts served per zone from
// the D1 index; the replay blobs the stains reference ride
// in D1 until the Worker grows the R2 binding spec 6.6
// assigns them (WO-101 deferred R2 to its consumers; this
// consumer's blobs are compact input logs, and the receipt
// names the move). Reads happen only while answering a
// request (G2): zone fetch on zone entry, replay fetch on
// stain touch, view increments on touch. Nothing polls.
//
// The persistence rule is stain.js's own, mirrored exactly
// (4.1): per-zone cap; oldest UNVIEWED stains fade first;
// viewed stains persist. The cap is config (env
// HAUNT_ZONE_CAP), defaulting to the client's
// STAIN_DIALS.zoneStainCap — the acceptance suite asserts
// the two agree.
//
// A submission is only as good as its replay: the log must
// verify against its own seal (replay.js verifyLog — the
// same pure function the client runs), and the stain's
// replayRef must be that log's ref ('r_' + seal). A stain
// pointing at a log it does not name is rejected before it
// is stored; the Noter signature (checked by the caller)
// covers every other field.

import { SQL } from './core.js';
import { verifyLog } from '../../client/js/replay.js';

export const DEFAULT_ZONE_CAP = 50; // == STAIN_DIALS.zoneStainCap (asserted by the suite)

export function stainCap(env) {
  const cap = Number.parseInt(env.HAUNT_ZONE_CAP ?? '', 10);
  return Number.isSafeInteger(cap) && cap > 0 ? cap : DEFAULT_ZONE_CAP;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

// The stain record shape is stain.js's write() shape, plus
// the submitting account the server stamps on.
export function checkStainRecord(stain) {
  if (!isPlainObject(stain)) return { ok: false, code: 'invalid-stain' };
  if (typeof stain.id !== 'string' || !stain.id) return { ok: false, code: 'invalid-stain' };
  if (typeof stain.zone !== 'string' || !stain.zone) return { ok: false, code: 'invalid-stain' };
  if (!isFiniteNumber(stain.x) || !isFiniteNumber(stain.y)) return { ok: false, code: 'invalid-stain' };
  if (!isFiniteNumber(stain.at)) return { ok: false, code: 'invalid-stain' };
  if (typeof stain.cause !== 'string' || typeof stain.tier !== 'string' || typeof stain.charName !== 'string') {
    return { ok: false, code: 'invalid-stain' };
  }
  if (typeof stain.replayRef !== 'string' || !stain.replayRef) return { ok: false, code: 'invalid-stain' };
  return { ok: true };
}

function rowToStain(row) {
  return {
    id: row.stain_id,
    accountId: row.account_id,
    zone: row.zone,
    x: row.x,
    y: row.y,
    at: row.at,
    cause: row.cause,
    tier: row.tier,
    charName: row.char_name,
    replayRef: row.replay_ref,
    views: row.views,
  };
}

// Submit one death: validate, verify the replay by its seal,
// store blob + index row, then apply the zone's prune rule.
// content = { stain, replayLog } from the Noter envelope.
export async function submitStain(db, accountId, content, cap, nowS) {
  if (!isPlainObject(content)) return { ok: false, status: 400, code: 'invalid-stain' };
  const shape = checkStainRecord(content.stain);
  if (!shape.ok) return { ok: false, status: 400, code: shape.code };
  const stain = content.stain;
  const log = content.replayLog;
  if (!isPlainObject(log) || !verifyLog(log)) {
    return { ok: false, status: 422, code: 'replay-seal-mismatch' };
  }
  if (stain.replayRef !== `r_${log.seal}`) {
    return { ok: false, status: 422, code: 'replay-ref-mismatch' };
  }
  const existing = await db.prepare(SQL.stainGet).bind(stain.id).first();
  if (existing) {
    const row = rowToStain(existing);
    const identical = row.zone === stain.zone && row.x === stain.x && row.y === stain.y
      && row.at === stain.at && row.cause === stain.cause && row.tier === stain.tier
      && row.charName === stain.charName && row.replayRef === stain.replayRef
      && row.accountId === accountId;
    if (identical) return { ok: true, already: true, stain: row, pruned: [] };
    return { ok: false, status: 409, code: 'stain-id-conflict' };
  }
  await db.prepare(SQL.replayPut).bind(stain.replayRef, JSON.stringify(log), nowS).run();
  await db.prepare(SQL.stainInsert).bind(
    stain.id, accountId, stain.zone, stain.x, stain.y, stain.at,
    stain.cause, stain.tier, stain.charName, stain.replayRef, nowS,
  ).run();

  // The block forgets what it never watched (4.1): if the
  // zone is over its cap, the oldest unviewed stains fade.
  let pruned = [];
  const countRow = await db.prepare(SQL.stainCountZone).bind(stain.zone).first();
  const excess = (countRow ? countRow.n : 0) - cap;
  if (excess > 0) {
    const { results } = await db.prepare(SQL.stainFadeCandidates).bind(stain.zone, excess).all();
    pruned = (results || []).map(r => r.stain_id);
    if (pruned.length) await db.prepare(SQL.stainPrune).bind(stain.zone, excess).run();
  }
  const stored = await db.prepare(SQL.stainGet).bind(stain.id).first();
  return { ok: true, already: false, stain: rowToStain(stored), pruned };
}

export async function listStains(db, zone) {
  const { results } = await db.prepare(SQL.stainsByZone).bind(zone).all();
  return (results || []).map(rowToStain);
}

export async function getStain(db, stainId) {
  const row = await db.prepare(SQL.stainGet).bind(stainId).first();
  return row ? rowToStain(row) : null;
}

export async function getReplay(db, replayRef) {
  const row = await db.prepare(SQL.replayGet).bind(replayRef).first();
  if (!row) return null;
  try {
    return JSON.parse(row.log);
  } catch {
    return null;
  }
}

// Touching a stain plays it (4.1) and marks it viewed — the
// count lives server-side so every player's world agrees on
// what the block remembers.
export async function touchStain(db, stainId) {
  const before = await getStain(db, stainId);
  if (!before) return null;
  await db.prepare(SQL.stainTouch).bind(stainId).run();
  return getStain(db, stainId);
}
