// WO-106 — the walls client (spec 5.4, dev plan WO-106).
// The local half of the surface store:
//
//   - filePiece: a piece is buff.js's signed stroke set
//     (strokes + the rain drips computed from the
//     precipitation at signing — the streaked version is
//     what's signed). Filing wraps it in a Noter envelope
//     on the author's '<account>:walls' stream and queues
//     offline like every other service. Filing is FREE
//     and ungated (RFC-001: spray publishing is free for
//     everyone) — no tier is consulted anywhere here.
//   - the cover rule is the server's (a new piece on an
//     occupied surface needs covering strokes); a
//     refusal comes back REPORTED with its code, never
//     silently dropped, never head-blocking the queue.
//   - fetchZone / fetchSurface: the registry's pieces,
//     VERIFIED before display (the stored envelope's
//     hash + Ed25519 signature against the author's
//     pinned key + record<->envelope consistency) and
//     merged with this device's own pieces, every entry
//     flagged by origin. A piece that fails verification
//     is withheld and counted, never shown.
//   - buff: the dawn crew event, published so every
//     world agrees the piece is gone; the server
//     enforces the operator buff-rate dial's schedule.
//   - letters: the covered-author notices (5.4) — when
//     your piece is painted over, a letter is waiting.
//   - collectRep: longevity grants (5.4) claimed exactly
//     once server-side, then proposed through the
//     caller's propose() so the rep lands on the
//     author's own governor chain (the WO-104 pattern).
//
// RFC-001 C3 governs throughout: every method degrades
// to the local-only path and LABELS it. The game never
// requires the network.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner, contentHash } from './sync.js';
import { BUFF_DIALS, dripStrokes } from '../buff.js';

const WALLS_STATE_KEY = 'skidz.walls-state.v1';

export const WALL_DIALS = {
  buffsPerDawn: BUFF_DIALS.buffsPerDawn,               // == server default, suite-asserted
  longevityRepPerHour: BUFF_DIALS.longevityRepPerHour,
  longevityRepCap: BUFF_DIALS.longevityRepCap,
  maxStrokes: 64,          // == server default, suite-asserted
  maxPointsPerStroke: 512,
  coverPadPx: 0,
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function b64urlToBytes(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  let bin;
  try { bin = atob(padded); } catch { return null; }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function idFrom(...parts) {
  // buff.js's own derivation, replicated exactly (the
  // FNV family the whole registry layer uses): a piece
  // built here gets the id buff.js would have minted.
  let h = 0x811c9dc5;
  const s = parts.join('|');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// Build a wire piece from raw strokes: the drips are
// computed NOW, from the precipitation at signing, and
// become part of the signed piece (buff.js #41).
export function buildPiece({ surfaceId, zone = 'core', strokes, authorId, at = 0, precipMm = 0, witnessed = false, dials = BUFF_DIALS }) {
  return {
    id: `p_${idFrom(surfaceId, authorId, at, JSON.stringify(strokes).length)}`,
    surfaceId, zone,
    strokes: clone(strokes),
    drips: dripStrokes(strokes, precipMm, dials),
    authorId, at, precipMm,
    witnessed: !!witnessed,
  };
}

// The wire shape of a buff.js registry piece (its local
// buff state is the registry's business, not the wire's).
export function pieceWireShape(piece) {
  return {
    id: piece.id, surfaceId: piece.surfaceId, zone: piece.zone,
    strokes: piece.strokes, drips: piece.drips || [],
    authorId: piece.authorId, at: piece.at, precipMm: piece.precipMm || 0,
    witnessed: !!piece.witnessed,
  };
}

// The desk check, mirrored from the registry: a piece
// that can never file is refused here with the server's
// own codes. (Surface REGISTRATION is the server's
// registry to judge — the desk checks the id's form;
// an unregistered surface comes back 'unknown-surface',
// reported, from the flush.)
export function checkPieceLocal(piece, dials = WALL_DIALS) {
  if (!piece || typeof piece !== 'object' || Array.isArray(piece)) {
    return { ok: false, code: 'invalid-piece' };
  }
  if (typeof piece.id !== 'string' || !piece.id.startsWith('p_')) {
    return { ok: false, code: 'invalid-piece' };
  }
  if (typeof piece.surfaceId !== 'string' || !/^surf-[br]\d+$/.test(piece.surfaceId)) {
    return { ok: false, code: 'invalid-piece' };
  }
  if (typeof piece.zone !== 'string' || !piece.zone) return { ok: false, code: 'invalid-piece' };
  if (!Array.isArray(piece.strokes) || piece.strokes.length < 1 || piece.strokes.length > dials.maxStrokes) {
    return { ok: false, code: 'invalid-piece' };
  }
  for (const stroke of piece.strokes) {
    if (!stroke || typeof stroke.color !== 'string'
      || !Array.isArray(stroke.points) || stroke.points.length < 1
      || stroke.points.length > dials.maxPointsPerStroke) {
      return { ok: false, code: 'invalid-piece' };
    }
  }
  const expected = dripStrokes(piece.strokes, piece.precipMm || 0, BUFF_DIALS);
  if (canonical(expected) !== canonical(piece.drips || [])) {
    return { ok: false, code: 'wall-drips-mismatch' };
  }
  return { ok: true };
}

// Verify a served piece record before display: the
// stored envelope's content hash must cover its
// content, the envelope's author must be the record's
// author, the record's fields must BE the signed piece,
// and the Ed25519 signature must verify against the
// author's pinned key (served on the record as
// authorKey). Anything else is withheld, never shown.
export async function verifyPieceRecord(piece) {
  if (!piece || typeof piece !== 'object' || !piece.envelope) {
    return { ok: false, code: 'wall-unverifiable' };
  }
  const envelope = piece.envelope;
  if (envelope.content_hash !== contentHash(envelope.content)) {
    return { ok: false, code: 'wall-hash-mismatch' };
  }
  const signed = envelope.content && envelope.content.piece;
  if (!signed || signed.authorId !== envelope.author || piece.accountId !== envelope.author) {
    return { ok: false, code: 'wall-author-mismatch' };
  }
  if (piece.id !== signed.id || piece.surfaceId !== signed.surfaceId || piece.zone !== signed.zone
    || piece.at !== signed.at || piece.precipMm !== signed.precipMm
    || canonical(piece.strokes) !== canonical(signed.strokes)
    || canonical(piece.drips) !== canonical(signed.drips)) {
    return { ok: false, code: 'wall-record-mismatch' };
  }
  if (typeof piece.authorKey !== 'string' || !piece.authorKey) {
    return { ok: false, code: 'wall-unverifiable' };
  }
  const sigBytes = b64urlToBytes(envelope.signature);
  if (!sigBytes || sigBytes.length !== 64) return { ok: false, code: 'wall-signature-mismatch' };
  let key;
  try {
    key = await globalThis.crypto.subtle.importKey(
      'jwk', { kty: 'OKP', crv: 'Ed25519', x: piece.authorKey, ext: true },
      { name: 'Ed25519' }, false, ['verify'],
    );
  } catch {
    return { ok: false, code: 'wall-unverifiable' };
  }
  const { signature, ...unsigned } = envelope;
  void signature;
  let valid = false;
  try {
    valid = await globalThis.crypto.subtle.verify(
      'Ed25519', key, sigBytes, new TextEncoder().encode(canonical(unsigned)),
    );
  } catch {
    return { ok: false, code: 'wall-signature-mismatch' };
  }
  return valid ? { ok: true } : { ok: false, code: 'wall-signature-mismatch' };
}

const ROUTES = {
  'wall-submit': '/v1/walls',
  'wall-buff': '/v1/walls/buff',
  'wall-grant-claim': '/v1/walls/grants/claim',
};

// A server verdict on identical signed content is
// final: re-sending can never change a shape refusal, a
// cover refusal, a schedule-full dawn, or a conflict.
// Those entries leave the queue REPORTED as rejected;
// transient failures hold the queue in order (WO-105).
const TERMINAL_CODES = new Set([
  'invalid-piece', 'unknown-surface', 'wall-drips-mismatch',
  'wall-author-mismatch', 'wall-piece-conflict', 'wall-cover-required',
  'invalid-buff', 'unknown-piece', 'wall-piece-covered', 'wall-buff-schedule',
  'content-hash-mismatch', 'invalid-noter-envelope',
]);

export function createWallsClient({
  identity,
  transport,
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:walls`;

  const freshState = () => ({ wallCount: 0, pending: [], rejected: [], local: [], zones: {}, surfaces: {} });
  let state = (() => {
    const loaded = loadSlot(storage, WALLS_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() {
    saveSlot(storage, WALLS_STATE_KEY, state);
  }

  async function resyncCount() {
    let res;
    try {
      res = await transport(`/v1/totals?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.wallCount)) {
      state.wallCount = res.body.wallCount;
      persist();
      return { ok: true, wallCount: state.wallCount };
    }
    if (res.status === 404) {
      state.wallCount = 0;
      persist();
      return { ok: true, wallCount: 0 };
    }
    return { ok: false, code: (res.body && res.body.code) || 'totals-failed', status: res.status };
  }

  // One signed stream envelope with the version-vector
  // resync the other stream clients use.
  async function send(kind, content) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind, streamKey, position: state.wallCount + 1, content, now: now(),
      });
      let res;
      try {
        res = await transport(ROUTES[kind], { method: 'POST', body: envelope });
      } catch {
        return { ok: false, code: 'offline' };
      }
      if (res.status === 200 && res.body && res.body.ok) {
        if (Number.isSafeInteger(res.body.wallCount)) state.wallCount = res.body.wallCount;
        persist();
        return { ok: true, body: res.body };
      }
      if (res.status === 409 && res.body && res.body.code === 'version-vector-gap' && attempt === 0) {
        const resynced = await resyncCount();
        if (resynced.ok) continue;
      }
      return {
        ok: false, code: (res.body && res.body.code) || 'request-failed',
        status: res.status, body: res.body,
      };
    }
    return { ok: false, code: 'version-vector-gap' };
  }

  // File a piece: it exists locally at once (this
  // device's world shows it), and publishes when the
  // link allows.
  async function filePiece(rawPiece) {
    const piece = pieceWireShape(rawPiece);
    const shape = checkPieceLocal(piece);
    if (!shape.ok) return { ok: false, filed: false, code: shape.code, pending: state.pending.length };
    if (!state.local.some(p => p.id === piece.id)) {
      state.local.push(clone(piece));
    }
    state.pending.push({ kind: 'piece', piece: clone(piece), queuedAt: now() });
    persist();
    const flushed = await flush();
    const mine = flushed.results.find(r => r.entry.kind === 'piece' && r.entry.piece.id === piece.id);
    if (mine) {
      return {
        ok: true, filed: true, piece: mine.body.piece, covered: mine.body.covered || [],
        already: !!mine.body.already, pending: state.pending.length,
      };
    }
    const rejected = flushed.rejected.find(r => r.entry.kind === 'piece' && r.entry.piece.id === piece.id);
    if (rejected) {
      return { ok: false, filed: false, code: rejected.code, pending: state.pending.length };
    }
    return { ok: false, filed: false, code: flushed.code || 'queued', pending: state.pending.length };
  }

  // Publish the dawn buff for one piece. The local crew
  // event already happened in this device's world; this
  // is how every other world learns it.
  async function buff(buffRequest) {
    const entry = { kind: 'buff', buff: clone(buffRequest), queuedAt: now() };
    state.pending.push(entry);
    persist();
    const flushed = await flush();
    const mine = flushed.results.find(r => r.entry === entry);
    if (mine) {
      return { ok: true, piece: mine.body.piece, already: !!mine.body.already, grant: mine.body.grant || null, pending: state.pending.length };
    }
    const rejected = flushed.rejected.find(r => r.entry === entry);
    if (rejected) return { ok: false, code: rejected.code, pending: state.pending.length };
    return { ok: false, code: flushed.code || 'queued', pending: state.pending.length };
  }

  async function flush() {
    const results = [];
    const rejected = [];
    while (state.pending.length) {
      const entry = state.pending[0];
      const kind = entry.kind === 'buff' ? 'wall-buff' : 'wall-submit';
      const content = entry.kind === 'buff' ? entry.buff : { piece: entry.piece };
      const res = await send(kind, content);
      if (!res.ok) {
        if (TERMINAL_CODES.has(res.code)) {
          state.pending.shift();
          const record = { entry, code: res.code, at: now() };
          state.rejected.push(record);
          rejected.push(record);
          persist();
          continue;
        }
        persist();
        return { ok: false, code: res.code, results, rejected, pending: state.pending.length };
      }
      state.pending.shift();
      results.push({ entry, body: res.body });
      persist();
    }
    return { ok: true, results, rejected, pending: 0 };
  }

  function mergePool(serverPieces, filter) {
    const byId = new Map();
    for (const piece of serverPieces || []) {
      if (piece && filter(piece)) byId.set(piece.id, { ...clone(piece), origin: 'server' });
    }
    for (const piece of state.local) {
      if (filter(piece)) {
        const existing = byId.get(piece.id);
        byId.set(piece.id, {
          ...clone(piece), origin: 'local',
          status: existing ? existing.status : 'live',
        });
      }
    }
    return [...byId.values()].sort((a, b) => a.at - b.at);
  }

  async function fetchZone(zone) {
    let res;
    try {
      res = await transport(`/v1/walls?zone=${encodeURIComponent(zone)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', source: 'local-only', pool: mergePool(null, p => p.zone === zone), withheld: 0 };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', pool: mergePool(null, p => p.zone === zone), withheld: 0,
      };
    }
    const verified = [];
    let withheld = 0;
    for (const piece of res.body.pieces || []) {
      const verdict = await verifyPieceRecord(piece);
      if (verdict.ok) verified.push(piece);
      else withheld += 1;
    }
    state.zones[zone] = verified;
    persist();
    return { ok: true, source: 'server', pool: mergePool(verified, p => p.zone === zone), withheld };
  }

  async function fetchSurface(surfaceId) {
    let res;
    try {
      res = await transport(`/v1/walls?surface=${encodeURIComponent(surfaceId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', source: 'local-only', pool: mergePool(null, p => p.surfaceId === surfaceId), withheld: 0 };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', pool: mergePool(null, p => p.surfaceId === surfaceId), withheld: 0,
      };
    }
    const verified = [];
    let withheld = 0;
    for (const piece of res.body.pieces || []) {
      const verdict = await verifyPieceRecord(piece);
      if (verdict.ok) verified.push(piece);
      else withheld += 1;
    }
    state.surfaces[surfaceId] = verified;
    persist();
    return { ok: true, source: 'server', pool: mergePool(verified, p => p.surfaceId === surfaceId), withheld };
  }

  // Your letters (5.4/5.5): the covered-author notices.
  async function letters() {
    let res;
    try {
      res = await transport(`/v1/letters?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', source: 'local-only', letters: [] };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', letters: [],
      };
    }
    return { ok: true, source: 'server', letters: res.body.letters || [] };
  }

  // The longevity settle (the WO-104 pattern): claim
  // every unclaimed grant exactly once server-side,
  // then propose one rep-grant per grant through the
  // caller's propose().
  async function collectRep(propose) {
    let res;
    try {
      res = await transport(`/v1/walls/grants?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', collected: 0 };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status, collected: 0 };
    }
    const grants = res.body.grants || [];
    if (!grants.length) return { ok: true, collected: 0, rep: 0, grants: [] };
    const claim = await send('wall-grant-claim', { grantIds: grants.map(g => g.grantId) });
    if (!claim.ok) return { ok: false, code: claim.code, collected: 0 };
    const claimed = claim.body.claimed || [];
    let rep = 0;
    for (const grant of claimed) {
      const result = propose({
        type: 'rep-grant', amount: grant.amount, source: `wall-longevity:${grant.pieceId}`,
      });
      if (result && result.ok) rep += grant.amount;
    }
    return { ok: true, collected: claimed.length, rep, grants: claimed };
  }

  function status() {
    return {
      accountId,
      wallCount: state.wallCount,
      pending: state.pending.length,
      rejected: clone(state.rejected),
      localPieces: state.local.length,
      zonesCached: Object.keys(state.zones),
      dials: { ...WALL_DIALS },
    };
  }

  return { filePiece, buff, flush, resyncCount, fetchZone, fetchSurface, letters, collectRep, status };
}

export default createWallsClient;
