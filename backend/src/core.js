// WO-101 governor core: the wire-side machinery around the
// ONE governor implementation. The verify/fold semantics are
// NOT re-implemented here — this module hydrates the actual
// client governor (client/js/systems/governor.js) from the
// account's D1 receipt chains and lets it dispose (spec 6.3:
// the client proposes, the backend disposes). Same module,
// same dials, same seals — equivalence is by construction,
// and the acceptance suite still proves it seal-for-seal.
//
// What lives here: the signed-envelope seal (same cyrb53
// chain-hash primitives as the governor's receipt seals —
// both swap together when ref-hash-seal lands, spec 6.2),
// D1 storage for accounts/receipts/archives, and the
// per-account rate limit (bounds are config, from env).

import { createGovernor } from '../../client/js/systems/governor.js';

export const GENESIS = 'GENESIS';

// --- seal primitives (byte-identical to governor.js) -------

function sealFor(text) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// --- signed envelopes ---------------------------------------
// An envelope is { accountId, transition, prevSeal, seal }.
// seal = sealFor(prevSeal | canonical({accountId, transition}))
// where prevSeal is the seal of the account's last accepted
// envelope (GENESIS for the first). The envelope chain orders
// and integrity-seals submissions: any edit to the transition
// after sealing breaks the seal; replaying an old envelope
// breaks the head. The receipt chains inside remain the
// governor's own memory, verified by the governor itself.
// (Identity authentication of account keys is WO-102 sync
// territory; the envelope seal is integrity + ordering.)

export function envelopeSeal(accountId, transition, prevSeal) {
  return sealFor(`${prevSeal}|${canonical({ accountId, transition })}`);
}

export function verifyEnvelope(envelope, expectedHead) {
  if (!isPlainObject(envelope)) return { ok: false, code: 'invalid-envelope' };
  if (typeof envelope.accountId !== 'string' || !envelope.accountId) return { ok: false, code: 'invalid-envelope' };
  if (!isPlainObject(envelope.transition) || typeof envelope.transition.type !== 'string') {
    return { ok: false, code: 'invalid-envelope' };
  }
  if (typeof envelope.prevSeal !== 'string' || typeof envelope.seal !== 'string') {
    return { ok: false, code: 'invalid-envelope' };
  }
  if (envelope.prevSeal !== expectedHead) return { ok: false, code: 'envelope-stale-head' };
  if (envelope.seal !== envelopeSeal(envelope.accountId, envelope.transition, envelope.prevSeal)) {
    return { ok: false, code: 'envelope-seal-mismatch' };
  }
  return { ok: true };
}

// --- D1 storage ----------------------------------------------

const SQL = {
  accountHead: 'SELECT envelope_head FROM accounts WHERE account_id = ?',
  accountInsert: 'INSERT OR IGNORE INTO accounts (account_id, envelope_head, created_at, updated_at) VALUES (?, ?, ?, ?)',
  accountTouch: 'UPDATE accounts SET envelope_head = ?, updated_at = ? WHERE account_id = ?',
  receiptsAll: 'SELECT scope, seq, type, data, prev, seal FROM receipts WHERE account_id = ? ORDER BY scope ASC, seq ASC',
  receiptInsert: 'INSERT INTO receipts (account_id, scope, seq, type, data, prev, seal) VALUES (?, ?, ?, ?, ?, ?, ?)',
  archivedCount: 'SELECT COUNT(DISTINCT life_index) AS n FROM archived_lives WHERE account_id = ?',
  archiveInsert: 'INSERT INTO archived_lives (account_id, life_index, seq, type, data, prev, seal) VALUES (?, ?, ?, ?, ?, ?, ?)',
  lifeDelete: "DELETE FROM receipts WHERE account_id = ? AND scope = 'life'",
  rateUpsert: 'INSERT INTO rate_counters (account_id, window_start, count) VALUES (?, ?, 1) ON CONFLICT(account_id, window_start) DO UPDATE SET count = count + 1',
  rateRead: 'SELECT count FROM rate_counters WHERE account_id = ? AND window_start = ?',
};
export { SQL };

function rowToReceipt(row) {
  return {
    seq: row.seq, scope: row.scope, type: row.type,
    data: JSON.parse(row.data), prev: row.prev, seal: row.seal,
  };
}

export async function loadAccount(db, accountId) {
  const head = await db.prepare(SQL.accountHead).bind(accountId).first();
  if (!head) return null;
  const { results } = await db.prepare(SQL.receiptsAll).bind(accountId).all();
  const account = [];
  const life = [];
  for (const row of results || []) {
    (row.scope === 'account' ? account : life).push(rowToReceipt(row));
  }
  const archived = await db.prepare(SQL.archivedCount).bind(accountId).first();
  return {
    envelopeHead: head.envelope_head,
    accountReceipts: account,
    lifeReceipts: life,
    archivedLives: archived ? archived.n : 0,
  };
}

// Hydrate the real governor from stored chains. liveChain()
// is the governor's documented internal surface (tests use it
// the same way to prove tamper detection).
export function hydrateGovernor(stored) {
  const gov = createGovernor();
  gov.liveChain('account').push(...clone(stored.accountReceipts));
  gov.liveChain('life').push(...clone(stored.lifeReceipts));
  return gov;
}

function receiptStmt(db, accountId, receipt) {
  return db.prepare(SQL.receiptInsert).bind(
    accountId, receipt.scope, receipt.seq, receipt.type,
    JSON.stringify(receipt.data), receipt.prev, receipt.seal,
  );
}

// Persist everything an accepted envelope changed: the new
// receipts (both scopes), and the account row with the new
// envelope head. One batch where the binding supports it.
export async function persistCommit(db, accountId, gov, before, envelope, nowS) {
  const chains = gov.receipts();
  const fresh = [
    ...chains.account.slice(before.account),
    ...chains.life.slice(before.life),
  ];
  const stmts = [
    db.prepare(SQL.accountInsert).bind(accountId, GENESIS, nowS, nowS),
    ...fresh.map(r => receiptStmt(db, accountId, r)),
    db.prepare(SQL.accountTouch).bind(envelope.seal, nowS, accountId),
  ];
  if (typeof db.batch === 'function') await db.batch(stmts);
  else for (const stmt of stmts) await stmt.run();
  return fresh;
}

// startLife over the wire: the life chain moves whole into
// the archive at the next life_index (0-based, mirroring
// archivedLife(index) locally), the live life scope clears,
// the account chain is untouched. The envelope head still
// advances — start-life is a sealed submission like any other.
export async function persistStartLife(db, accountId, stored, envelope, nowS) {
  const lifeIndex = stored.archivedLives;
  const stmts = [
    db.prepare(SQL.accountInsert).bind(accountId, GENESIS, nowS, nowS),
    ...stored.lifeReceipts.map(r => db.prepare(SQL.archiveInsert).bind(
      accountId, lifeIndex, r.seq, r.type, JSON.stringify(r.data), r.prev, r.seal,
    )),
    db.prepare(SQL.lifeDelete).bind(accountId),
    db.prepare(SQL.accountTouch).bind(envelope.seal, nowS, accountId),
  ];
  if (typeof db.batch === 'function') await db.batch(stmts);
  else for (const stmt of stmts) await stmt.run();
  return { archivedLives: lifeIndex + 1 };
}

// --- rate limit (bounds are config, never constants) --------

export function rateConfig(env) {
  const max = Number.parseInt(env.RATE_LIMIT_MAX ?? '120', 10);
  const windowS = Number.parseInt(env.RATE_LIMIT_WINDOW_S ?? '60', 10);
  return {
    max: Number.isSafeInteger(max) && max > 0 ? max : 120,
    windowS: Number.isSafeInteger(windowS) && windowS > 0 ? windowS : 60,
  };
}

export async function checkRateLimit(db, accountId, cfg, nowS) {
  const windowStart = Math.floor(nowS / cfg.windowS) * cfg.windowS;
  await db.prepare(SQL.rateUpsert).bind(accountId, windowStart).run();
  const row = await db.prepare(SQL.rateRead).bind(accountId, windowStart).first();
  const count = row ? row.count : 0;
  return { limited: count > cfg.max, count, windowStart };
}
