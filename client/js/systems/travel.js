// WO-402 — TRAVEL CLIENT (spec 8.2, dev plan WO-402).
// The player's side of federation: ask home for an
// attestation, carry it abroad, arrive. Store-shaped
// (the WO-202/302 pattern): signed Noter envelopes for
// the acts, plain reads for the views, NO queue — a
// travel document is a statement about a moment, and
// queueing one for later settlement would misdate the
// folds it carries. An act that cannot reach its block
// reports 'offline' and the player simply stays home.
//
// The client talks to two blocks (home for the
// attestation, the destination for the arrival), so
// transports are per-endpoint and the travel-stream
// counts are tracked per endpoint: each block keeps its
// own count of your travel acts with it.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner, fetchTransport } from './sync.js';
import { FEDERATION_DIALS } from './federation.js';

const TRAVEL_STATE_KEY = 'skidz.travel-state.v1';

export function createTravelClient({
  identity,
  transportFor = (baseUrl) => fetchTransport(baseUrl),
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:travel`;

  const freshState = () => ({ counts: {} });
  let state = (() => {
    const loaded = loadSlot(storage, TRAVEL_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  if (!state.counts || typeof state.counts !== 'object') state.counts = {};
  function persist() { saveSlot(storage, TRAVEL_STATE_KEY, state); }
  const countFor = (baseUrl) => state.counts[baseUrl] || 0;

  async function resyncCount(baseUrl) {
    let res;
    try {
      res = await transportFor(baseUrl)(
        `/v1/federation/stream?account=${encodeURIComponent(accountId)}`, { method: 'GET' },
      );
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.travelCount)) {
      state.counts[baseUrl] = res.body.travelCount;
      persist();
      return { ok: true, travelCount: state.counts[baseUrl] };
    }
    return { ok: false, code: (res.body && res.body.code) || 'resync-failed', status: res.status };
  }

  // Ask the home block to attest. The envelope rides the
  // travel stream on HOME (its count is home's to keep).
  async function attest(homeBaseUrl, destBlock = '*') {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind: 'travel-attest', streamKey,
        position: countFor(homeBaseUrl) + 1,
        content: { destBlock }, now: now(),
      });
      let res;
      try {
        res = await transportFor(homeBaseUrl)('/v1/federation/attest', {
          method: 'POST', body: envelope,
        });
      } catch {
        return { ok: false, code: 'offline' };
      }
      if (res.body && Number.isSafeInteger(res.body.travelCount)) {
        state.counts[homeBaseUrl] = res.body.travelCount;
        persist();
      }
      if (res.status === 200 && res.body && res.body.ok) {
        return { ok: true, attestation: res.body.attestation };
      }
      if (res.status === 409 && res.body && res.body.code === 'version-vector-gap' && attempt === 0) {
        const resynced = await resyncCount(homeBaseUrl);
        if (resynced.ok) continue;
      }
      return {
        ok: false, code: (res.body && res.body.code) || 'request-failed',
        status: res.status, body: res.body,
      };
    }
    return { ok: false, code: 'version-vector-gap' };
  }

  // Carry the attestation to its destination and arrive.
  // The arrival envelope is signed by the player (proof
  // of the key the attestation names); the pair travel
  // together in one body.
  async function arrive(destBaseUrl, attestation) {
    const arrival = await signer.sign({
      kind: 'travel-arrive', streamKey,
      position: countFor(destBaseUrl) + 1,
      content: { attestationId: attestation.content.attestationId },
      now: now(),
    });
    let res;
    try {
      res = await transportFor(destBaseUrl)('/v1/federation/arrive', {
        method: 'POST', body: { attestation, arrival },
      });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && res.body.ok) {
      state.counts[destBaseUrl] = countFor(destBaseUrl) + 1;
      persist();
      return {
        ok: true, already: !!res.body.already, arrival: res.body.arrival,
        standing: res.body.standing, carried: res.body.carried,
      };
    }
    return {
      ok: false, code: (res.body && res.body.code) || 'request-failed',
      status: res.status, body: res.body,
    };
  }

  async function standing(baseUrl, homeBlock) {
    const q = homeBlock ? `&home=${encodeURIComponent(homeBlock)}` : '';
    let res;
    try {
      res = await transportFor(baseUrl)(
        `/v1/federation/standing?account=${encodeURIComponent(accountId)}${q}`,
        { method: 'GET' },
      );
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, ...res.body };
  }

  async function peers(baseUrl) {
    let res;
    try {
      res = await transportFor(baseUrl)('/v1/federation/peers', { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, blockId: res.body.blockId, peers: res.body.peers };
  }

  async function block(baseUrl) {
    let res;
    try {
      res = await transportFor(baseUrl)('/v1/block', { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, ...res.body };
  }

  function status() {
    return {
      accountId,
      counts: { ...state.counts },
      pending: 0, // by construction: this client queues nothing
      dials: { ...FEDERATION_DIALS },
    };
  }

  return { attest, arrive, standing, peers, block, resyncCount, status };
}

export default createTravelClient;
