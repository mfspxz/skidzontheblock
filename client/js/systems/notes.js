// WO-104 — the notes client (spec 4.3, dev plan WO-104).
// The soapstone layer's local half:
//
//   - leave notes anywhere: a note is a template-phrase
//     composition (notes-grammar.js — parts, never free
//     text), signed into a Noter envelope on the author's
//     '<account>:notes' stream and queued offline exactly
//     like the haunting outbox;
//   - on zone entry, the zone's server notes merge with
//     this device's own, every entry flagged by origin —
//     'local' (left from this device) or 'server' (the
//     registry);
//   - rate other players' notes: a rating is a signed
//     envelope too. Ratings feed the AUTHOR's rep as a
//     trickle (dial amount per rating, capped per note);
//   - collectRep(): the author's settle — fetch unclaimed
//     rating grants, claim them (exactly once, server
//     side), then propose one rep-grant per grant through
//     the caller's propose() (the WO-102 sync client's, in
//     the real game) so the rep lands on the author's own
//     governor chain with source 'note-rating:<noteId>'.
//
// RFC-001 C3 governs throughout: every method degrades to
// the local-only path and LABELS it ({ ok:false,
// code:'offline', source:'local-only' }). The game never
// requires the network.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner } from './sync.js';
import { validateParts, renderParts, NOTE_DIALS } from './notes-grammar.js';

const NOTES_STATE_KEY = 'skidz.notes-state.v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function idFrom(...parts) {
  // Stable local id: same FNV family as stain.js's.
  let h = 0x811c9dc5;
  const s = parts.join('|');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// Compose a note record from phrase parts. Composition is
// validated against the grammar before anything is stored
// or signed — an invalid composition never leaves the
// device because it can never be a note.
export function composeNote({ zone, x, y, at = 0, parts }) {
  const verdict = validateParts(parts);
  if (!verdict.ok) return { ok: false, code: verdict.code };
  return {
    ok: true,
    note: {
      id: `n_${idFrom(zone, x, y, at, parts.join(' '))}`,
      zone, x, y, at,
      parts: [...parts],
      text: renderParts(parts),
    },
  };
}

export function createNotesClient({
  identity,
  transport,
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:notes`;

  const freshState = () => ({ noteCount: 0, pending: [], local: [], zones: {} });
  let state = (() => {
    const loaded = loadSlot(storage, NOTES_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() {
    saveSlot(storage, NOTES_STATE_KEY, state);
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
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.noteCount)) {
      state.noteCount = res.body.noteCount;
      persist();
      return { ok: true, noteCount: state.noteCount };
    }
    if (res.status === 404) {
      state.noteCount = 0;
      persist();
      return { ok: true, noteCount: 0 };
    }
    return { ok: false, code: (res.body && res.body.code) || 'totals-failed', status: res.status };
  }

  // One signed stream envelope, sent now. Handles the
  // version-vector resync the haunting client taught us:
  // on a gap, re-pull the count and retry exactly once.
  async function send(kind, content) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind, streamKey, position: state.noteCount + 1, content, now: now(),
      });
      let res;
      try {
        res = await transport(
          kind === 'note-submit' ? '/v1/notes'
            : kind === 'note-rate' ? '/v1/notes/rate'
              : '/v1/notes/grants/claim',
          { method: 'POST', body: envelope },
        );
      } catch {
        return { ok: false, code: 'offline' };
      }
      if (res.status === 200 && res.body && res.body.ok) {
        if (Number.isSafeInteger(res.body.noteCount)) state.noteCount = res.body.noteCount;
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

  // Leave a note: it exists locally at once (this device's
  // world shows it), and publishes when the link allows.
  async function leaveNote(draft) {
    const composed = composeNote(draft);
    if (!composed.ok) return composed;
    const note = composed.note;
    if (!state.local.some(n => n.id === note.id)) {
      state.local.push(clone(note));
    }
    state.pending.push({ note: clone(note), queuedAt: now() });
    persist();
    const flushed = await flush();
    return { ok: true, note, published: flushed.ok, pending: state.pending.length };
  }

  async function flush() {
    let submitted = 0;
    while (state.pending.length) {
      const entry = state.pending[0];
      const res = await send('note-submit', { note: entry.note });
      if (!res.ok) {
        persist();
        return { ok: false, code: res.code, submitted, pending: state.pending.length };
      }
      state.pending.shift();
      submitted += 1;
      persist();
    }
    return { ok: true, submitted, pending: 0 };
  }

  // Merge origins for a zone: server notes cached from the
  // last fetch + this device's own. Same id = one note,
  // local flag wins (it is this device's own voice).
  function mergePool(zone, serverNotes) {
    const byId = new Map();
    for (const note of serverNotes || state.zones[zone] || []) {
      if (note && note.zone === zone) byId.set(note.id, { ...clone(note), origin: 'server' });
    }
    for (const note of state.local) {
      if (note.zone === zone) byId.set(note.id, { ...clone(note), origin: 'local' });
    }
    return [...byId.values()];
  }

  async function fetchZone(zone) {
    let res;
    try {
      res = await transport(`/v1/notes?zone=${encodeURIComponent(zone)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', source: 'local-only', pool: mergePool(zone) };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', pool: mergePool(zone),
      };
    }
    state.zones[zone] = res.body.notes;
    persist();
    return { ok: true, source: 'server', pool: mergePool(zone, res.body.notes) };
  }

  // Rate another player's note. The registry enforces the
  // rules (not your own, once per reader); the response
  // says whether a rep grant was minted for the author.
  async function rate(note) {
    if (!note || typeof note.id !== 'string') return { ok: false, code: 'invalid-note' };
    const res = await send('note-rate', { noteId: note.id });
    if (!res.ok) return res;
    return {
      ok: true, already: !!res.body.already,
      ratings: res.body.note ? res.body.note.ratings : undefined,
      grantMinted: !!res.body.grant,
    };
  }

  // The author's settle: claim every unclaimed rating
  // grant, then propose the rep through the caller's
  // governor door. propose is the sync client's (or the
  // governor's own) — this client never writes a governor
  // itself. Claimed-but-unproposed grants are the accepted
  // loss window named in the WO-104 receipt: the reverse
  // order could double-pay across devices.
  async function collectRep(propose) {
    let res;
    try {
      res = await transport(`/v1/notes/grants?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline', collected: 0 };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status, collected: 0 };
    }
    const grants = res.body.grants || [];
    if (!grants.length) return { ok: true, collected: 0, rep: 0, grants: [] };
    const claim = await send('note-grant-claim', { grantIds: grants.map(g => g.grantId) });
    if (!claim.ok) return { ok: false, code: claim.code, collected: 0 };
    const claimed = claim.body.claimed || [];
    let rep = 0;
    for (const grant of claimed) {
      const result = propose({
        type: 'rep-grant', amount: grant.amount, source: `note-rating:${grant.noteId}`,
      });
      if (result && result.ok) rep += grant.amount;
    }
    return { ok: true, collected: claimed.length, rep, grants: claimed };
  }

  function status() {
    return {
      accountId,
      noteCount: state.noteCount,
      pending: state.pending.length,
      localNotes: state.local.length,
      zonesCached: Object.keys(state.zones),
      dials: { ...NOTE_DIALS },
    };
  }

  return { leaveNote, flush, resyncCount, fetchZone, mergePool, rate, collectRep, status };
}

export default createNotesClient;
