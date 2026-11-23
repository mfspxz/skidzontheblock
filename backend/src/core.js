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

export function sealFor(text) {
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

export function canonical(value) {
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
  archivedAll: 'SELECT life_index, seq, type, data, prev, seal FROM archived_lives WHERE account_id = ? ORDER BY life_index ASC, seq ASC',
  archiveInsert: 'INSERT INTO archived_lives (account_id, life_index, seq, type, data, prev, seal) VALUES (?, ?, ?, ?, ?, ?, ?)',
  lifeDelete: "DELETE FROM receipts WHERE account_id = ? AND scope = 'life'",
  rateUpsert: 'INSERT INTO rate_counters (account_id, window_start, count) VALUES (?, ?, 1) ON CONFLICT(account_id, window_start) DO UPDATE SET count = count + 1',
  rateRead: 'SELECT count FROM rate_counters WHERE account_id = ? AND window_start = ?',
  // WO-102: identity pins + per-author stream counters. The
  // envelope_count is the governor-sync stream's version
  // vector position; stain_count is the haunting stream's
  // (WO-103). Both live on the identity row: an author who
  // syncs is by definition a registered identity.
  identityGet: 'SELECT account_id, key_id, public_key, envelope_count, stain_count, note_count, paper_count, wall_count, cognition_count, store_count, party_count, travel_count, created_at FROM identities WHERE account_id = ?',
  identityInsert: 'INSERT INTO identities (account_id, key_id, public_key, envelope_count, stain_count, created_at) VALUES (?, ?, ?, 0, 0, ?)',
  identityBumpEnvelope: 'UPDATE identities SET envelope_count = envelope_count + 1 WHERE account_id = ?',
  identityBumpStain: 'UPDATE identities SET stain_count = stain_count + 1 WHERE account_id = ?',
  identityBumpNote: 'UPDATE identities SET note_count = note_count + 1 WHERE account_id = ?',
  identityBumpPaper: 'UPDATE identities SET paper_count = paper_count + 1 WHERE account_id = ?',
  identityBumpWall: 'UPDATE identities SET wall_count = wall_count + 1 WHERE account_id = ?',
  identityBumpCognition: 'UPDATE identities SET cognition_count = cognition_count + 1 WHERE account_id = ?',
  identityBumpStore: 'UPDATE identities SET store_count = store_count + 1 WHERE account_id = ?',
  identityBumpParty: 'UPDATE identities SET party_count = party_count + 1 WHERE account_id = ?',
  identityBumpTravel: 'UPDATE identities SET travel_count = travel_count + 1 WHERE account_id = ?',
  // WO-402: federation — attestations issued by this
  // block, arrivals honoured from peers, and the
  // operator's defederation switch. Rows store the
  // signed envelopes whole: the document is the truth,
  // the row is its filing.
  attestationInsert: 'INSERT INTO federation_attestations (attestation_id, account_id, dest_block, envelope, issued_at, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  attestationGet: 'SELECT attestation_id, account_id, dest_block, envelope, issued_at, expires_at FROM federation_attestations WHERE attestation_id = ?',
  attestationCount: 'SELECT COUNT(*) AS n FROM federation_attestations',
  arrivalInsert: 'INSERT INTO federation_arrivals (arrival_id, attestation_id, account_id, home_block, raw_rep, weighted_rep, weight, locker, arrived_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  arrivalByAttestation: 'SELECT arrival_id, attestation_id, account_id, home_block, raw_rep, weighted_rep, weight, locker, arrived_at FROM federation_arrivals WHERE attestation_id = ?',
  arrivalsForAccount: 'SELECT arrival_id, attestation_id, account_id, home_block, raw_rep, weighted_rep, weight, locker, arrived_at FROM federation_arrivals WHERE account_id = ? ORDER BY arrived_at DESC',
  arrivalsAll: 'SELECT arrival_id, attestation_id, account_id, home_block, raw_rep, weighted_rep, weight, locker, arrived_at FROM federation_arrivals ORDER BY arrived_at ASC',
  defederationInsert: 'INSERT OR REPLACE INTO federation_defederations (peer_block, revoke_carried, envelope, created_at) VALUES (?, ?, ?, ?)',
  defederationGet: 'SELECT peer_block, revoke_carried, envelope FROM federation_defederations WHERE peer_block = ?',
  defederationsAll: 'SELECT peer_block, revoke_carried, envelope FROM federation_defederations',
  // WO-403: syndication — carried papers (the foreign
  // record republished + this block's endorsement).
  carryInsert: 'INSERT INTO press_carries (carry_id, source_block, paper_id, author, zone, carried_by, record, endorsement) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  carryGet: 'SELECT carry_id, source_block, paper_id, author, zone, carried_by, record, endorsement, created_at FROM press_carries WHERE carry_id = ?',
  carryByPaper: 'SELECT carry_id, source_block, paper_id, author, zone, carried_by, record, endorsement, created_at FROM press_carries WHERE source_block = ? AND paper_id = ?',
  carriesByZone: 'SELECT carry_id, source_block, paper_id, author, zone, carried_by, record, endorsement, created_at FROM press_carries WHERE zone = ? ORDER BY created_at DESC',
  carriesAll: 'SELECT carry_id, source_block, paper_id, author, zone, carried_by, record, endorsement, created_at FROM press_carries',
  carryCount: 'SELECT COUNT(*) AS n FROM press_carries',
  // WO-302: block parties (spec 4.4) — the schedule and
  // the entry anchors. A party row fixes the night's
  // window at creation; an entrant row fixes the
  // entrant's life-chain head (seq + seal) at entry.
  // The close writes closed_at + the folded result once;
  // the result is a claim the receipts alone can re-prove
  // (party.js verifyPartyResult), never a mutable score.
  partyInsert: 'INSERT INTO parties (party_id, host, zone, night_key, starts_at, ends_at, created_at, closed_at, result) VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL)',
  partyGet: 'SELECT party_id, host, zone, night_key, starts_at, ends_at, created_at, closed_at, result FROM parties WHERE party_id = ?',
  partiesByZone: 'SELECT party_id, host, zone, night_key, starts_at, ends_at, created_at, closed_at, result FROM parties WHERE zone = ? ORDER BY starts_at DESC LIMIT ?',
  entrantInsert: 'INSERT INTO party_entrants (party_id, account_id, entry_seq, entry_seal, entered_at) VALUES (?, ?, ?, ?, ?)',
  entrantGet: 'SELECT party_id, account_id, entry_seq, entry_seal, entered_at FROM party_entrants WHERE party_id = ? AND account_id = ?',
  entrantsForParty: 'SELECT party_id, account_id, entry_seq, entry_seal, entered_at FROM party_entrants WHERE party_id = ? ORDER BY entered_at ASC',
  partyClose: 'UPDATE parties SET closed_at = ?, result = ? WHERE party_id = ? AND closed_at IS NULL',
  // WO-201: the entitlement ledger (spec 7.4) — one row
  // per grant/revoke entry, hash-chained per account
  // (the chain columns mirror the receipt tables). The
  // owned view is folded from these rows on every read;
  // there is no mutable owned-flag anywhere.
  entitlementInsert: 'INSERT INTO entitlements (entry_id, account_id, seq, sku_id, action, source, ref, prev, seal, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  entitlementsForAccount: 'SELECT entry_id, account_id, seq, sku_id, action, source, ref, prev, seal FROM entitlements WHERE account_id = ? ORDER BY seq ASC',
  // WO-106: the walls registry (spec 5.4) — pieces on
  // registered surfaces, the cover letters (ref-notify),
  // the longevity rep-grant ledger (the WO-104 claim
  // pattern), and the dawn buff schedule ledger.
  pieceInsert: 'INSERT INTO wall_pieces (piece_id, account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed, status, covers_id, covered_by, buffed_at, buffed_by, envelope, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?)',
  pieceGet: 'SELECT piece_id, account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed, status, covers_id, covered_by, buffed_at, buffed_by, envelope FROM wall_pieces WHERE piece_id = ?',
  piecesByZone: 'SELECT piece_id, account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed, status, covers_id, covered_by, buffed_at, buffed_by, envelope FROM wall_pieces WHERE zone = ? ORDER BY at ASC',
  piecesBySurface: 'SELECT piece_id, account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed, status, covers_id, covered_by, buffed_at, buffed_by, envelope FROM wall_pieces WHERE surface_id = ? ORDER BY at ASC',
  pieceLiveOnSurface: "SELECT piece_id, account_id, surface_id, zone, strokes, drips, precip_mm, at, witnessed, status, covers_id, covered_by, buffed_at, buffed_by, envelope FROM wall_pieces WHERE surface_id = ? AND status = 'live' ORDER BY at ASC",
  pieceSetCovered: "UPDATE wall_pieces SET status = 'covered', covered_by = ? WHERE piece_id = ?",
  pieceSetCovers: 'UPDATE wall_pieces SET covers_id = ? WHERE piece_id = ?',
  pieceSetBuffed: "UPDATE wall_pieces SET status = 'buffed', buffed_at = ?, buffed_by = ? WHERE piece_id = ?",
  letterInsert: 'INSERT INTO wall_letters (letter_id, account_id, kind, piece_id, by_account, surface_id, at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  lettersForAccount: 'SELECT letter_id, account_id, kind, piece_id, by_account, surface_id, at FROM wall_letters WHERE account_id = ? ORDER BY created_at DESC LIMIT 100',
  wallGrantInsert: 'INSERT INTO wall_grants (grant_id, piece_id, account_id, amount, claimed_at, created_at) VALUES (?, ?, ?, ?, NULL, ?)',
  wallGrantsForAccount: 'SELECT grant_id, piece_id, account_id, amount FROM wall_grants WHERE account_id = ? AND claimed_at IS NULL ORDER BY created_at ASC',
  wallGrantClaim: 'UPDATE wall_grants SET claimed_at = ? WHERE grant_id = ? AND account_id = ? AND claimed_at IS NULL',
  buffCountForDawn: 'SELECT COUNT(*) AS n FROM wall_buffs WHERE dawn_key = ?',
  buffInsert: 'INSERT INTO wall_buffs (dawn_key, piece_id, by_member, account_id, created_at) VALUES (?, ?, ?, ?, ?)',
  // WO-107: the cognition receipt log (spec 6.5) — spend
  // is folded from the log, never stored as a counter.
  cognitionInsert: 'INSERT INTO cognition_calls (call_id, account_id, npc_id, kind, mode, model, provider, tokenizer, line_id, cost, seal, at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  cognitionSpent: 'SELECT COALESCE(SUM(cost), 0) AS spent FROM cognition_calls WHERE account_id = ? AND npc_id = ?',
  // WO-104: the notes registry (spec 4.3) — template-phrase
  // notes by zone, reader ratings, and the rep-grant ledger
  // the rating trickle pays from. A grant row is created
  // once per rating (dial amount, per-note cap) and claimed
  // exactly once by the author's client, which proposes the
  // rep-grant through its own governor chain (WO-102 sync).
  noteInsert: 'INSERT INTO notes (note_id, account_id, zone, x, y, at, parts, ratings, rep_issued, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?)',
  noteGet: 'SELECT note_id, account_id, zone, x, y, at, parts, ratings, rep_issued FROM notes WHERE note_id = ?',
  notesByZone: 'SELECT note_id, account_id, zone, x, y, at, parts, ratings, rep_issued FROM notes WHERE zone = ? ORDER BY at DESC',
  noteRateInsert: 'INSERT OR IGNORE INTO note_ratings (note_id, rater_id, created_at) VALUES (?, ?, ?)',
  noteRatingGet: 'SELECT note_id FROM note_ratings WHERE note_id = ? AND rater_id = ?',
  noteBumpRatings: 'UPDATE notes SET ratings = ratings + 1 WHERE note_id = ?',
  noteBumpRepIssued: 'UPDATE notes SET rep_issued = rep_issued + ? WHERE note_id = ?',
  grantInsert: 'INSERT INTO rep_grants (grant_id, note_id, account_id, amount, claimed_at, created_at) VALUES (?, ?, ?, ?, NULL, ?)',
  grantsForAccount: 'SELECT grant_id, note_id, account_id, amount FROM rep_grants WHERE account_id = ? AND claimed_at IS NULL ORDER BY created_at ASC',
  grantClaim: 'UPDATE rep_grants SET claimed_at = ? WHERE grant_id = ? AND account_id = ? AND claimed_at IS NULL',
  // WO-105: the press registry (spec 5.1/5.3) — the press
  // ledger. Issues are appended, never rewritten: one row
  // per (publisher, masthead, issue_no). The full signed
  // Noter envelope rides on the row so any client can
  // re-verify the issue before displaying it (spec 5.1:
  // signed before any client displays them). Bodies ride
  // in D1 until the R2 binding of spec 6.6 (same deferral
  // as WO-103's replays).
  paperInsert: 'INSERT INTO papers (paper_id, account_id, masthead, issue_no, published_at, pages, zone_distribution, home_zone, effective_zones, print_cost, envelope, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
  paperGet: 'SELECT paper_id, account_id, masthead, issue_no, published_at, pages, zone_distribution, home_zone, effective_zones, print_cost, envelope FROM papers WHERE paper_id = ?',
  paperByIssue: 'SELECT paper_id, account_id, masthead, issue_no, published_at, pages, zone_distribution, home_zone, effective_zones, print_cost, envelope FROM papers WHERE account_id = ? AND masthead = ? AND issue_no = ?',
  papersAll: 'SELECT paper_id, account_id, masthead, issue_no, published_at, pages, zone_distribution, home_zone, effective_zones, print_cost, envelope FROM papers ORDER BY created_at DESC',
  // WO-103: the haunting registry — stain index by zone plus
  // the replay blobs the stains reference (spec 4.1; R2 is
  // the 6.6 production placement, D1 carries the blobs until
  // the Worker grows an R2 binding — see the WO-103 receipt).
  stainInsert: 'INSERT INTO stains (stain_id, account_id, zone, x, y, at, cause, tier, char_name, replay_ref, views, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
  stainGet: 'SELECT stain_id, account_id, zone, x, y, at, cause, tier, char_name, replay_ref, views FROM stains WHERE stain_id = ?',
  stainsByZone: 'SELECT stain_id, account_id, zone, x, y, at, cause, tier, char_name, replay_ref, views FROM stains WHERE zone = ? ORDER BY at DESC',
  stainTouch: 'UPDATE stains SET views = views + 1 WHERE stain_id = ?',
  stainCountZone: 'SELECT COUNT(*) AS n FROM stains WHERE zone = ?',
  stainPrune: 'DELETE FROM stains WHERE stain_id IN (SELECT stain_id FROM stains WHERE zone = ? AND views = 0 ORDER BY at ASC LIMIT ?)',
  stainFadeCandidates: 'SELECT stain_id FROM stains WHERE zone = ? AND views = 0 ORDER BY at ASC LIMIT ?',
  replayPut: 'INSERT OR IGNORE INTO replays (replay_ref, log, created_at) VALUES (?, ?, ?)',
  replayGet: 'SELECT log FROM replays WHERE replay_ref = ?',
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

// The full stored state, archives included (Wave 8): the
// chains a diverged client rehydrates from. Archived lives
// come back as an array of receipt chains in life_index
// order — the same shape the local governor's
// archivedLives() returns.
export async function loadAccountChains(db, accountId) {
  const stored = await loadAccount(db, accountId);
  if (!stored) return null;
  const { results } = await db.prepare(SQL.archivedAll).bind(accountId).all();
  const archived = [];
  for (const row of results || []) {
    if (!archived[row.life_index]) archived[row.life_index] = [];
    // The archived_lives table carries no scope column:
    // an archived receipt is a life receipt by
    // construction (only life chains are ever archived),
    // so the scope the seal was computed over is restored
    // here rather than stored.
    archived[row.life_index].push({ ...rowToReceipt(row), scope: 'life' });
  }
  return {
    envelopeHead: stored.envelopeHead,
    accountReceipts: stored.accountReceipts,
    lifeReceipts: stored.lifeReceipts,
    archivedLives: archived.map(chain => chain || []),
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

// --- identities (WO-102) --------------------------------------
// One pinned Ed25519 public key per account. Registration is
// explicit and first-come: re-registering the SAME key is an
// idempotent no-op; a DIFFERENT key for an existing account
// is a conflict, never a silent re-pin (identity is the
// account's root of trust — rotation is an operator act,
// not a wire act).

export async function getIdentity(db, accountId) {
  const row = await db.prepare(SQL.identityGet).bind(accountId).first();
  if (!row) return null;
  return {
    accountId: row.account_id,
    keyId: row.key_id,
    publicKey: row.public_key,
    envelopeCount: row.envelope_count,
    stainCount: row.stain_count,
    noteCount: row.note_count || 0,
    paperCount: row.paper_count || 0,
    wallCount: row.wall_count || 0,
    cognitionCount: row.cognition_count || 0,
    storeCount: row.store_count || 0,
    partyCount: row.party_count || 0,
    travelCount: row.travel_count || 0,
    createdAt: row.created_at,
  };
}

export async function registerIdentity(db, accountId, keyId, publicKey, nowS) {
  const existing = await getIdentity(db, accountId);
  if (existing) {
    if (existing.keyId === keyId && existing.publicKey === publicKey) {
      return { ok: true, already: true, identity: existing };
    }
    return { ok: false, code: 'identity-key-conflict' };
  }
  await db.prepare(SQL.identityInsert).bind(accountId, keyId, publicKey, nowS).run();
  return { ok: true, already: false, identity: await getIdentity(db, accountId) };
}

export async function bumpEnvelopeCount(db, accountId) {
  await db.prepare(SQL.identityBumpEnvelope).bind(accountId).run();
}

export async function bumpStainCount(db, accountId) {
  await db.prepare(SQL.identityBumpStain).bind(accountId).run();
}

export async function bumpNoteCount(db, accountId) {
  await db.prepare(SQL.identityBumpNote).bind(accountId).run();
}

export async function bumpPaperCount(db, accountId) {
  await db.prepare(SQL.identityBumpPaper).bind(accountId).run();
}

export async function bumpWallCount(db, accountId) {
  await db.prepare(SQL.identityBumpWall).bind(accountId).run();
}

export async function bumpCognitionCount(db, accountId) {
  await db.prepare(SQL.identityBumpCognition).bind(accountId).run();
}

export async function bumpStoreCount(db, accountId) {
  await db.prepare(SQL.identityBumpStore).bind(accountId).run();
}

export async function bumpPartyCount(db, accountId) {
  await db.prepare(SQL.identityBumpParty).bind(accountId).run();
}

export async function bumpTravelCount(db, accountId) {
  await db.prepare(SQL.identityBumpTravel).bind(accountId).run();
}

// The pinned public key for an account, served so readers
// can verify signed publications (papers, spec 5.1) against
// the key the registry itself pinned at registration.
export async function getIdentityKey(db, accountId) {
  const identity = await getIdentity(db, accountId);
  if (!identity) return null;
  return { accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey };
}
