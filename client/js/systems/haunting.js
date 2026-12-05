// WO-103 — the haunting client (spec 4.1/4.2, dev plan
// WO-103). The thin client half of the haunting service:
//
//   - at death, the local stain + its sealed replay log are
//     submitted to the registry inside a Noter envelope
//     signed by the account identity (the '<account>:stains'
//     stream), queued offline exactly like sync's outbox;
//   - on zone entry, the zone's server stains are fetched
//     and merged into the sampler's pool, every entry
//     flagged by origin — 'local' (this device's stain.js
//     store), 'server' (the registry), 'curated' (the
//     offline bundle's haunting edition, section 6.7);
//   - touching a server stain reports the view to the
//     registry, whose count is the one every world agrees
//     on (viewed stains persist, 4.1).
//
// RFC-001 C3 governs throughout: the network is never
// required. Every method degrades to the local-only path
// and LABELS it ({ ok:false, code:'offline', source:
// 'local-only' }) — the game plays identically, the pool is
// simply this device's own dead until the link returns.
//
// stain.js is not edited: this client consumes its record
// shapes and hands merged pools back in the shape its
// sampler eats (a store-like { list(zone) }).

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner } from './sync.js';

const HAUNT_STATE_KEY = 'skidz.haunting-state.v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createHauntingClient({
  identity,
  transport,
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:stains`;

  const freshState = () => ({ stainCount: 0, pending: [], zones: {} });
  let state = (() => {
    const loaded = loadSlot(storage, HAUNT_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() {
    saveSlot(storage, HAUNT_STATE_KEY, state);
  }

  // Queue a death for the registry and try to send it. The
  // local stain already exists (stain.js wrote it at death);
  // this is the publication step, and offline it simply
  // waits in the queue.
  async function submitDeath(stain, replayLog) {
    state.pending.push({ stain: clone(stain), replayLog: clone(replayLog), queuedAt: now() });
    persist();
    return flush();
  }

  async function flush() {
    let submitted = 0;
    while (state.pending.length) {
      const entry = state.pending[0];
      const envelope = await signer.sign({
        kind: 'stain-submit',
        streamKey,
        position: state.stainCount + 1,
        content: { stain: entry.stain, replayLog: entry.replayLog },
        now: now(),
      });
      let res;
      try {
        res = await transport('/v1/stains', { method: 'POST', body: envelope });
      } catch {
        persist();
        return { ok: false, code: 'offline', submitted, pending: state.pending.length };
      }
      if (res.status === 200 && res.body && res.body.ok) {
        state.pending.shift();
        submitted += 1;
        if (Number.isSafeInteger(res.body.stainCount)) state.stainCount = res.body.stainCount;
        persist();
        continue;
      }
      if (res.status === 409 && res.body && res.body.code === 'version-vector-gap') {
        const resynced = await resyncCount();
        if (resynced.ok) continue; // retry this entry at the true position
      }
      persist();
      return {
        ok: false, code: (res.body && res.body.code) || 'submit-failed',
        status: res.status, submitted, pending: state.pending.length,
      };
    }
    return { ok: true, submitted, pending: 0 };
  }

  // The stream position lives server-side; totals carries
  // it. Used at startup and after a version-vector gap.
  async function resyncCount() {
    let res;
    try {
      res = await transport(`/v1/totals?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.stainCount)) {
      state.stainCount = res.body.stainCount;
      persist();
      return { ok: true, stainCount: state.stainCount };
    }
    if (res.status === 404) {
      state.stainCount = 0;
      persist();
      return { ok: true, stainCount: 0 };
    }
    return { ok: false, code: (res.body && res.body.code) || 'totals-failed', status: res.status };
  }

  // Merge the three origins into one pool for a zone. The
  // same stain id in two origins is one stain: local wins
  // the flag (it is this device's own dead), then server,
  // then curated. Every entry carries its origin — the
  // renderer and the touch path both branch on it.
  function mergePool(zone, { localStains = [], curatedStains = [] } = {}) {
    const byId = new Map();
    const add = (stain, origin) => {
      if (!stain || typeof stain.id !== 'string') return;
      if (stain.zone !== zone) return;
      const existing = byId.get(stain.id);
      if (!existing) byId.set(stain.id, { ...clone(stain), origin });
    };
    for (const s of curatedStains) add(s, 'curated');
    for (const s of state.zones[zone] || []) add(s, 'server');
    for (const s of localStains) {
      byId.set(s.id, { ...clone(s), origin: 'local' });
    }
    return [...byId.values()];
  }

  // Zone entry: fetch the registry's stains for the zone,
  // cache them, and hand back the merged pool. Offline, the
  // pool is local + curated and says so.
  async function fetchZone(zone, { localStains = [], curatedStains = [] } = {}) {
    let res;
    try {
      res = await transport(`/v1/stains?zone=${encodeURIComponent(zone)}`, { method: 'GET' });
    } catch {
      return {
        ok: false, code: 'offline', source: 'local-only',
        pool: mergePool(zone, { localStains, curatedStains }),
      };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', pool: mergePool(zone, { localStains, curatedStains }),
      };
    }
    state.zones[zone] = res.body.stains;
    persist();
    return {
      ok: true, source: 'server',
      pool: mergePool(zone, { localStains, curatedStains }),
    };
  }

  // A store-shaped adapter over the merged pool, so
  // stain.js's sampleGhosts() eats it unchanged.
  function samplerStore(zone, sources = {}) {
    return {
      list: (z) => (z === zone ? mergePool(zone, sources) : []),
    };
  }

  // Play a stain: server stains report the view to the
  // registry (the count that decides persistence); the
  // updated record replaces the cached one. Local/curated
  // stains are the local store's business — this returns
  // not-server without touching the network.
  async function touch(stain) {
    if (!stain || stain.origin !== 'server') {
      return { ok: true, server: false, views: stain ? stain.views : undefined };
    }
    const envelope = await signer.sign({
      kind: 'stain-touch',
      streamKey,
      position: state.stainCount + 1,
      content: { stainId: stain.id },
      now: now(),
    });
    let res;
    try {
      res = await transport('/v1/stains/touch', { method: 'POST', body: envelope });
    } catch {
      return { ok: false, code: 'offline', server: true };
    }
    if (res.status === 200 && res.body && res.body.ok) {
      if (Number.isSafeInteger(res.body.stainCount)) state.stainCount = res.body.stainCount;
      const cached = state.zones[res.body.stain.zone] || [];
      const idx = cached.findIndex(s => s.id === res.body.stain.id);
      if (idx >= 0) cached[idx] = res.body.stain;
      persist();
      return { ok: true, server: true, stain: res.body.stain, views: res.body.stain.views };
    }
    if (res.status === 409 && res.body && res.body.code === 'version-vector-gap') {
      const resynced = await resyncCount();
      if (resynced.ok) return touch(stain);
    }
    return {
      ok: false, code: (res.body && res.body.code) || 'touch-failed',
      status: res.status, server: true,
    };
  }

  // The replay a server stain names, fetched for playback
  // (stainPlayback's store can be fed from this log).
  async function fetchReplay(replayRef) {
    let res;
    try {
      res = await transport(`/v1/stains/replay?ref=${encodeURIComponent(replayRef)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, replayLog: res.body.replayLog };
  }

  function status() {
    return {
      accountId,
      stainCount: state.stainCount,
      pending: state.pending.length,
      zonesCached: Object.keys(state.zones),
    };
  }

  return { submitDeath, flush, resyncCount, fetchZone, mergePool, samplerStore, touch, fetchReplay, status };
}

export default createHauntingClient;
