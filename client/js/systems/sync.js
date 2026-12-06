// WO-102 — Noter-envelope sync (spec 6.7, dev plan WO-102).
//
// Offline play is the full game (RFC-001 C3): value-bearing
// actions taken offline apply to the LOCAL governor at once
// (provisional — "the block settles its books" at sync) and
// queue as transitions in a persisted outbox. On reconnect
// the queue drains IN ORDER: each transition is wrapped in
// a WO-101 signed envelope chained onto the server's current
// head, and that envelope rides inside a Noter envelope
// (noter-federation/1) signed with the account's Ed25519
// identity key. The governor on the server disposes; its
// fold is canonical for totals (coordinator ruling GAP-4).
//
// Identity: a real Ed25519 keypair (WebCrypto). The private
// key never leaves this device — it persists only inside
// the local save envelope. The public key is pinned by the
// server at registration; a second device holding the same
// keypair IS the same identity and pulls the same totals.
// Losing the key = losing the account's sync identity
// (local play is unaffected). Export/import of the identity
// record is the device-move path.
//
// Conflict rule (stated per the WO-102 brief, tested in
// tools/wo102_sync_test.mjs): the server chain is canonical
// for totals; local archived lives are NEVER destroyed by a
// sync — sync touches only the outbox, the tracked server
// head/count, and the stored server totals. If the server
// governor rejects a queued transition at sync (the local
// chain had diverged — e.g. another device settled first),
// the transition moves to a persisted `rejected` list with
// the governor's code, the rest of the queue re-chains and
// continues, and sync() reports the divergence in the open:
// serverTotals are adopted as canonical, localTotals ride
// alongside, `diverged` says whether they differ.
//
// Resolution (Wave 8, the step WO-102 named for the
// integration layer): resolveDivergence() makes the local
// governor BE the canonical chain. It drains the queue
// first — a pending start-life in the outbox is how a
// local archived life reaches the server, so archives are
// pushed via the start-life path before they are compared
// — then pulls the server's full chains (GET /v1/chains),
// preserves any local archived life the canonical set does
// not hold verbatim in the sync state (never dropped,
// always reported), and rehydrates the local governor
// from the server's chains via governor.restoreChains().
// The rejected list is retained with its codes and named
// in the resolution record; the outbox re-chains from the
// server head. Calling it on an already-canonical client
// is a no-op.
//
// The seal/canonical primitives below are byte-identical
// copies of governor.js / backend core.js (the established
// pattern — core.js carries its own copy for the same
// reason); all of them swap together when ref-hash-seal
// lands (spec 6.2).

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';

export const SYNC_DIALS = {
  endpoint: 'https://skidz-governor.cutecity.workers.dev',
  batchMax: 50,        // envelopes per /v1/sync POST
  maxChainRetries: 3,  // re-pull + re-chain attempts per sync
};

const IDENTITY_KEY = 'skidz.identity.v1';
const SYNC_STATE_KEY = 'skidz.sync-state.v1';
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

export function envelopeSeal(accountId, transition, prevSeal) {
  return sealFor(`${prevSeal}|${canonical({ accountId, transition })}`);
}

export function contentHash(content) {
  return sealFor(canonical(content));
}

export function keyIdFor(publicKeyX) {
  return sealFor(canonical({ kty: 'OKP', crv: 'Ed25519', x: publicKeyX }));
}

// --- base64url ------------------------------------------------

function bytesToB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// --- identity ---------------------------------------------------
// An identity record: { accountId, keyId, publicKey (the JWK
// x value), publicJwk, privateJwk }. The JWKs are the
// WebCrypto export form; the private JWK is device-local
// state and is only ever written to the local save.

export async function generateIdentity(accountId = null) {
  let pair;
  try {
    pair = await globalThis.crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  } catch {
    return { ok: false, code: 'identity-crypto-unavailable' };
  }
  const publicJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.publicKey);
  const privateJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.privateKey);
  const keyId = keyIdFor(publicJwk.x);
  return {
    ok: true,
    identity: {
      accountId: accountId || `acct-${keyId}`,
      keyId,
      publicKey: publicJwk.x,
      publicJwk,
      privateJwk,
    },
  };
}

export function saveIdentity(storage, identity) {
  saveSlot(storage, IDENTITY_KEY, identity);
  return identity;
}

export function loadIdentity(storage) {
  const loaded = loadSlot(storage, IDENTITY_KEY);
  return loaded ? loaded.data : null;
}

export async function loadOrCreateIdentity(storage, accountId = null) {
  const existing = loadIdentity(storage);
  if (existing) return { ok: true, identity: existing, created: false };
  const made = await generateIdentity(accountId);
  if (!made.ok) return made;
  saveIdentity(storage, made.identity);
  return { ok: true, identity: made.identity, created: true };
}

// The device-move path: the identity record as portable
// data. Whoever holds it holds the account — treat it like
// a password (in-fiction: it is the notebook's key page).
export function exportIdentity(identity) {
  return clone(identity);
}

export function importIdentity(storage, record) {
  if (!record || typeof record !== 'object'
    || typeof record.accountId !== 'string'
    || typeof record.publicKey !== 'string'
    || !record.privateJwk
    || keyIdFor(record.publicKey) !== record.keyId) {
    return { ok: false, code: 'invalid-identity-record' };
  }
  saveIdentity(storage, clone(record));
  return { ok: true, identity: clone(record) };
}

// --- recovery code (Closure Lane F, Unit 1) -------------------
// The device-move path gets a player-carryable form: the
// exportIdentity payload as ONE copyable code — versioned
// prefix + base64url(JSON). Whoever holds the code holds the
// account, exactly as the record itself does; the fiction is
// honest about it (it is the notebook's key page — copy it,
// keep it, lose it and the account stays on the server keyed
// to a key nobody holds). Decoding validates NOTHING itself:
// importIdentity is the judge (shape + key-id binding), so a
// code that decodes is still refused if the record inside is
// not a real identity.
export const RECOVERY_CODE_PREFIX = 'SKIDZ-KEY-1:';

export function encodeRecoveryCode(identity) {
  const payload = JSON.stringify(exportIdentity(identity));
  const bytes = new TextEncoder().encode(payload);
  return RECOVERY_CODE_PREFIX + bytesToB64url(bytes);
}

export function decodeRecoveryCode(text) {
  if (typeof text !== 'string') return { ok: false, code: 'not-a-code' };
  const compact = text.replace(/\s+/g, '');
  if (!compact.startsWith(RECOVERY_CODE_PREFIX)) {
    return { ok: false, code: 'not-a-code' };
  }
  const body = compact.slice(RECOVERY_CODE_PREFIX.length);
  if (!body || !/^[A-Za-z0-9_-]+$/.test(body)) {
    return { ok: false, code: 'not-a-code' };
  }
  try {
    const b64 = body.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const record = JSON.parse(new TextDecoder().decode(bytes));
    if (!record || typeof record !== 'object') {
      return { ok: false, code: 'not-a-code' };
    }
    return { ok: true, record };
  } catch {
    return { ok: false, code: 'not-a-code' };
  }
}

// --- Noter envelopes ----------------------------------------------
// The signer is shared: sync signs kind 'governor-sync' on
// the account stream; the haunting client (WO-103) signs
// its kinds on the '<accountId>:stains' stream.

export function createNoterSigner(identity) {
  let privateKeyPromise = null;
  function privateKey() {
    if (!privateKeyPromise) {
      privateKeyPromise = globalThis.crypto.subtle.importKey(
        'jwk', identity.privateJwk, { name: 'Ed25519' }, false, ['sign'],
      );
    }
    return privateKeyPromise;
  }
  return {
    identity,
    // position: the 1-based version-vector position of this
    // envelope on its stream (the count the server will have
    // accepted AFTER this one).
    async sign({ kind, streamKey, position, content, now = Date.now() }) {
      const envelope = {
        envelope: 'noter-federation/1',
        kind,
        author: identity.accountId,
        author_key_id: identity.keyId,
        version_vector: { [streamKey]: position },
        timestamp: new Date(now).toISOString(),
        content_hash_alg: 'cyrb53-chain',
        content_hash: contentHash(content),
        content: clone(content),
      };
      const payload = canonical(envelope);
      const sig = await globalThis.crypto.subtle.sign(
        'Ed25519', await privateKey(), new TextEncoder().encode(payload),
      );
      envelope.signature = bytesToB64url(new Uint8Array(sig));
      return envelope;
    },
  };
}

// --- transport ------------------------------------------------------
// Injected so tests (and the offline toggle) can substitute
// the link. Default: real fetch against SYNC_DIALS.endpoint.
// A transport returns { status, body }; a THROWN transport
// means the link is down — sync treats that as 'offline',
// never as a rejection.

export function fetchTransport(endpoint = SYNC_DIALS.endpoint) {
  // The governor Worker answers OPTIONS with its own 404 page:
  // it sends Access-Control-Allow-Origin but no Allow-Methods or
  // Allow-Headers, so every preflighted call dies before it
  // reaches a route. Measured against production on 2026-12-06:
  // `GET /v1/stains?zone=core` returns 200 + ACAO as a simple
  // request, while its preflight returns 404; a JSON body posted
  // as text/plain reaches the handler (400 invalid-noter-envelope,
  // not a parse error). So the client stays inside the simple
  // request set — no content-type on a bodyless call, JSON posted
  // as text/plain. The real fix is an OPTIONS handler on the
  // Worker; until that ships this is what keeps the ledger live
  // instead of permanently local-only.
  return async (path, { method = 'GET', body } = {}) => {
    const init = { method };
    if (body !== undefined) {
      init.headers = { 'content-type': 'text/plain;charset=UTF-8' };
      init.body = JSON.stringify(body);
    }
    const res = await fetch(`${endpoint}${path}`, init);
    let parsed = null;
    try { parsed = await res.json(); } catch { parsed = null; }
    return { status: res.status, body: parsed };
  };
}

// --- the sync client --------------------------------------------------

export function createSyncClient({
  identity,
  governor,
  transport,
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;

  const freshState = () => ({
    registered: false,
    head: GENESIS,
    envelopeCount: 0,
    serverTotals: null,
    outbox: [],
    rejected: [],
    preservedArchives: [],
    lastResolution: null,
  });
  let state = (() => {
    const loaded = loadSlot(storage, SYNC_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object' ? { ...freshState(), ...loaded.data } : freshState();
  })();
  function persist() {
    saveSlot(storage, SYNC_STATE_KEY, state);
  }

  // Propose locally (provisional) and queue for settlement.
  // A local rejection is final: nothing queues.
  function propose(transition) {
    const result = governor.propose(transition);
    if (!result.ok) return result;
    state.outbox.push({ kind: 'transition', transition: clone(transition), queuedAt: now() });
    persist();
    return { ...result, queued: true, pending: state.outbox.length };
  }

  // Death, over the wire: the local governor archives at
  // once; the control transition queues behind everything
  // the life produced, in order.
  function startLife() {
    const result = governor.startLife();
    state.outbox.push({ kind: 'start-life', transition: { type: 'start-life' }, queuedAt: now() });
    persist();
    return { ...result, queued: true, pending: state.outbox.length };
  }

  async function register() {
    let res;
    try {
      res = await transport('/v1/register', {
        method: 'POST',
        body: { accountId, keyId: identity.keyId, publicKey: identity.publicKey },
      });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && res.body.ok) {
      state.registered = true;
      persist();
      return { ok: true, already: !!res.body.already };
    }
    return { ok: false, code: (res.body && res.body.code) || 'register-failed', status: res.status };
  }

  async function pullTotals() {
    let res;
    try {
      res = await transport(`/v1/totals?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 404) {
      // No server state yet: the chain starts at GENESIS and
      // the stream position at the identity's count (0 for a
      // fresh registration).
      state.head = GENESIS;
      persist();
      return { ok: true, fresh: true, totals: null };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'totals-failed', status: res.status };
    }
    state.head = res.body.envelopeHead || GENESIS;
    if (Number.isSafeInteger(res.body.envelopeCount)) state.envelopeCount = res.body.envelopeCount;
    state.serverTotals = res.body.totals;
    persist();
    return { ok: true, totals: res.body.totals, archivedLives: res.body.archivedLives };
  }

  // Build the Noter envelopes for the whole outbox, chained
  // from the last known server head / stream position.
  async function buildBatch() {
    const batch = [];
    let head = state.head;
    let position = state.envelopeCount;
    for (const entry of state.outbox.slice(0, SYNC_DIALS.batchMax)) {
      const content = {
        accountId,
        transition: clone(entry.transition),
        prevSeal: head,
        seal: envelopeSeal(accountId, entry.transition, head),
      };
      position += 1;
      batch.push(await signer.sign({
        kind: 'governor-sync', streamKey: accountId, position, content, now: now(),
      }));
      head = content.seal;
    }
    return batch;
  }

  async function sync() {
    if (!state.registered) {
      const reg = await register();
      if (!reg.ok) return { ...reg, pending: state.outbox.length };
    }
    const pulled = await pullTotals();
    if (!pulled.ok) return { ...pulled, pending: state.outbox.length };

    let synced = 0;
    const rejectedNow = [];
    let retries = 0;
    while (state.outbox.length) {
      const batch = await buildBatch();
      let res;
      try {
        res = await transport('/v1/sync', { method: 'POST', body: { envelopes: batch } });
      } catch {
        persist();
        return { ok: false, code: 'offline', synced, pending: state.outbox.length };
      }
      const body = res.body || {};
      const results = Array.isArray(body.results) ? body.results : [];
      const accepted = results.filter(r => r.ok).length;
      if (accepted) {
        state.outbox.splice(0, accepted);
        synced += accepted;
      }
      if (Number.isSafeInteger(body.envelopeCount)) state.envelopeCount = body.envelopeCount;
      if (typeof body.head === 'string') state.head = body.head;
      if (body.totals) state.serverTotals = body.totals;
      persist();
      if (body.ok) break;

      const failed = results[accepted];
      const code = (failed && failed.code) || body.code || 'sync-failed';
      if (res.status === 422 && failed) {
        // The governor refused this transition at settlement:
        // it leaves the queue for the rejected list (with the
        // code), and the rest re-chains onto the head the
        // accepted prefix left behind.
        const [entry] = state.outbox.splice(0, 1);
        const record = { transition: entry.transition, code, at: now() };
        state.rejected.push(record);
        rejectedNow.push(record);
        persist();
        continue;
      }
      if ((res.status === 401 || res.status === 409) && retries < SYNC_DIALS.maxChainRetries) {
        // Chain drift (another device settled first, or our
        // head/count view was stale): re-pull and re-chain.
        retries += 1;
        const again = await pullTotals();
        if (!again.ok) return { ...again, synced, pending: state.outbox.length };
        continue;
      }
      persist();
      return {
        ok: false, code, status: res.status, synced,
        rejected: rejectedNow, pending: state.outbox.length,
      };
    }

    const localTotals = governor.totals();
    const serverTotals = state.serverTotals;
    return {
      ok: true,
      synced,
      rejected: rejectedNow,
      pending: 0,
      totals: serverTotals,
      localTotals,
      diverged: JSON.stringify(localTotals) !== JSON.stringify(serverTotals),
      head: state.head,
      envelopeCount: state.envelopeCount,
    };
  }

  async function pullChains() {
    let res;
    try {
      res = await transport(`/v1/chains?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 404) return { ok: false, code: 'unknown-account', status: 404 };
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'chains-failed', status: res.status };
    }
    return { ok: true, view: res.body };
  }

  // Make the local governor BE the canonical chain. See
  // the header for the rule; the steps are: drain, pull,
  // preserve, rehydrate, record. A failure at any step
  // leaves the local governor exactly as it was.
  async function resolveDivergence() {
    const drained = await sync();
    if (!drained.ok) {
      return { ok: false, code: drained.code || 'sync-failed', stage: 'sync', pending: state.outbox.length };
    }
    const pulled = await pullChains();
    if (!pulled.ok) {
      if (pulled.code === 'unknown-account') {
        // The server holds nothing for this account. That
        // is only a resolution if the local side is equally
        // empty — anything else would be destroying state
        // to match a void, and is refused in the open.
        const emptyLocal = governor.receipts('account').length === 0
          && governor.receipts('life').length === 0
          && governor.archivedLivesCount() === 0
          && state.rejected.length === 0;
        if (emptyLocal) return { ok: true, noop: true, empty: true, totals: governor.totals() };
      }
      return { ok: false, code: pulled.code, stage: 'pull' };
    }
    const server = pulled.view;
    const serverChains = server.chains;
    const localChains = {
      account: governor.receipts('account'),
      life: governor.receipts('life'),
      archived: governor.archivedLives(),
    };
    const identical = canonical(localChains.account) === canonical(serverChains.account)
      && canonical(localChains.life) === canonical(serverChains.life)
      && canonical(localChains.archived) === canonical(serverChains.archived);
    if (identical) {
      state.head = server.envelopeHead;
      if (Number.isSafeInteger(server.envelopeCount)) state.envelopeCount = server.envelopeCount;
      state.serverTotals = server.totals;
      persist();
      return {
        ok: true, noop: true, diverged: false,
        totals: clone(server.totals), localTotals: governor.totals(),
        rejected: clone(state.rejected),
        archivedLives: serverChains.archived.length,
        preservedArchives: state.preservedArchives.length,
      };
    }

    // Preserve, verbatim, any local archived life the
    // canonical set does not hold — before anything is
    // replaced. (Receipt seals are chain-relative, so a
    // solo archive that settled into a SHARED server
    // archive matches nothing seal-for-seal even where
    // its transitions landed; the preserved copy is the
    // device's own record of that life, and the rejected
    // list names the transitions the governor refused.)
    const localTotalsBefore = governor.totals();
    const preservedNow = [];
    for (const archive of localChains.archived) {
      if (serverChains.archived.some(sa => canonical(sa) === canonical(archive))) continue;
      const record = { chain: clone(archive), at: now(), receipts: archive.length };
      preservedNow.push(record);
      if (!state.preservedArchives.some(p => canonical(p.chain) === canonical(archive))) {
        state.preservedArchives.push(record);
      }
    }

    const restored = governor.restoreChains(serverChains);
    if (!restored.ok) {
      persist();
      return { ok: false, code: restored.code || 'server-chain-broken', stage: 'restore', scope: restored.scope };
    }
    state.head = server.envelopeHead;
    if (Number.isSafeInteger(server.envelopeCount)) state.envelopeCount = server.envelopeCount;
    state.serverTotals = server.totals;
    const record = {
      at: now(),
      localTotalsBefore,
      serverTotals: clone(server.totals),
      rejected: clone(state.rejected),
      archivesLocal: localChains.archived.length,
      archivesCanonical: serverChains.archived.length,
      preservedArchives: preservedNow.map(p => ({ receipts: p.receipts })),
      envelopes: state.envelopeCount,
      head: state.head,
    };
    state.lastResolution = record;
    persist();
    return {
      ok: true, noop: false, diverged: true,
      totals: clone(server.totals), localTotals: governor.totals(),
      rejected: clone(state.rejected),
      resolution: clone(record),
      archivedLives: serverChains.archived.length,
      preservedArchives: state.preservedArchives.length,
    };
  }

  function status() {
    return {
      accountId,
      keyId: identity.keyId,
      registered: state.registered,
      pending: state.outbox.length,
      rejected: clone(state.rejected),
      head: state.head,
      envelopeCount: state.envelopeCount,
      serverTotals: clone(state.serverTotals),
      preservedArchives: state.preservedArchives.length,
      lastResolution: clone(state.lastResolution),
    };
  }

  // The LOCAL governor's fold — the provisional truth the
  // player is playing against right now (spec 6.7). Other
  // surfaces (the papers desk, Wave 8) read affordability
  // through here so the check is the governor's own
  // arithmetic, never a second implementation of it.
  function localTotals() {
    return governor.totals();
  }

  // The device-local preserved archives: local lives the
  // canonical chain does not hold, kept verbatim by
  // resolveDivergence() (see the header rule).
  function preservedArchives() {
    return clone(state.preservedArchives);
  }

  return {
    propose, startLife, register, pullTotals, sync, status, signer,
    localTotals, resolveDivergence, preservedArchives,
  };
}

export default createSyncClient;
