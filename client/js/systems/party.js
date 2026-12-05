// WO-302 — BLOCK PARTY MODE, shared module (spec 4.4,
// dev plan WO-302). The party is a scheduled event night
// in one zone: while the night runs, the zone's players
// are FULLY co-present (the Block Party mode of spec
// 4.4 — bodies, not phantoms), and the night is scored
// most-cash-by-7am ON GOVERNOR RECEIPTS: every entrant's
// score is the governor fold of their life chain between
// two anchors the server records — the chain head at
// entry and the chain head at the close. The anchors are
// (seq, seal) pairs, so the winner is provable from the
// receipts alone: audit the chain, check the anchors,
// re-fold the window, compare. verifyPartyResult below
// is that third-party proof, and it runs identically
// here, in the backend, and in any stranger's client
// (the WO-101 pattern: one semantics, both sides).
//
// The window is a Vancouver night (RFC-001 D2: the
// world runs at real Vancouver time): doors at the
// startHour dial, scoring closes at the endHour dial —
// 7, the dawn hour (dawn.js DAWN_DIALS.settleHour; the
// acceptance suite asserts the two agree, the same
// mirror discipline as the store's locker base).
//
// Entry is the baseline: receipts BEFORE your entry
// anchor are last night's business and never count.
// Entry is idempotent — re-entering keeps the ORIGINAL
// anchor, so a bad night cannot be re-based away. The
// close is a single public event: the first read at or
// after 7am fixes every entrant's end anchor from the
// canonical chains in one pass, and the recorded result
// never moves afterwards, whatever anyone earns later.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner } from './sync.js';
import { auditChain } from './governor.js';

export const PARTY_DIALS = Object.freeze({
  tz: 'America/Vancouver',  // RFC-001 D2: real Vancouver time
  startHour: 21,            // doors: the night starts at 21:00
  endHour: 7,               // 7am: dawn, scoring closes (dawn.js mirror)
  entryEarlyMin: 0,         // doors open AT startHour; an operator
                            // may open them early — the anchor is
                            // taken at entry, so early entry only
                            // ever widens your own window backwards
  maxEntrants: 100,         // the zone design point (WO-301)
  listLimit: 20,            // parties listed per zone read
});

const GENESIS = 'GENESIS';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// --- Vancouver wall-clock math ------------------------------
// No tz library: Intl carries the zone. The offset of an
// instant is read by formatting it in the zone and
// comparing the wall reading to UTC; a wall time is
// converted by iterating that offset to a fixed point
// (two passes settle every non-transition instant, three
// are run for margin).

const partsFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: PARTY_DIALS.tz,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
  hourCycle: 'h23',
});

function tzParts(instantMs) {
  const parts = {};
  for (const part of partsFmt.formatToParts(new Date(instantMs))) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }
  return {
    y: parts.year, mo: parts.month, d: parts.day,
    h: parts.hour % 24, mi: parts.minute, s: parts.second,
  };
}

function tzOffsetMs(instantMs) {
  const p = tzParts(instantMs);
  const wallAsUtc = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s);
  return wallAsUtc - Math.floor(instantMs / 1000) * 1000;
}

function zonedToUtcMs(y, mo, d, hour) {
  const wall = Date.UTC(y, mo - 1, d, hour, 0, 0);
  let utc = wall;
  for (let i = 0; i < 3; i += 1) utc = wall - tzOffsetMs(utc);
  return utc;
}

function keyOf(y, mo, d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${y}-${pad(mo)}-${pad(d)}`;
}

function shiftDate(y, mo, d, days) {
  const t = new Date(Date.UTC(y, mo - 1, d + days));
  return { y: t.getUTCFullYear(), mo: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

// A night key is the Vancouver date of the evening the
// night BEGINS ('2026-11-23' = the night of Nov 23→24).
export function parseNightKey(key) {
  if (typeof key !== 'string') return null;
  const m = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]); const mo = Number(m[2]); const d = Number(m[3]);
  const probe = new Date(Date.UTC(y, mo - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== mo - 1
    || probe.getUTCDate() !== d) return null;
  return { y, mo, d };
}

export function partyWindow(nightKey, dials = PARTY_DIALS) {
  const date = parseNightKey(nightKey);
  if (!date) return null;
  const startsAt = zonedToUtcMs(date.y, date.mo, date.d, dials.startHour);
  const next = shiftDate(date.y, date.mo, date.d, 1);
  const endsAt = zonedToUtcMs(next.y, next.mo, next.d, dials.endHour);
  return { startsAt, endsAt };
}

// The night key of the window containing an instant, or
// null in the day between nights.
export function nightKeyFor(instantMs, dials = PARTY_DIALS) {
  const p = tzParts(instantMs);
  if (p.h >= dials.startHour) return keyOf(p.y, p.mo, p.d);
  if (p.h < dials.endHour) {
    const prev = shiftDate(p.y, p.mo, p.d, -1);
    return keyOf(prev.y, prev.mo, prev.d);
  }
  return null;
}

// --- the score fold -------------------------------------------
// The governor's own cash fold (cash-handled in, spend
// out — governor.js totals()) restricted to the window
// between two chain anchors. Pure; the same fold runs
// server-side at the close and in verifyPartyResult.

export function foldPartyWindow(lifeChain, entrySeq, endSeq) {
  let cashIn = 0;
  let spent = 0;
  let receipts = 0;
  for (const receipt of lifeChain || []) {
    if (receipt.seq <= entrySeq || receipt.seq > endSeq) continue;
    receipts += 1;
    if (receipt.type === 'cash-handled') cashIn += receipt.data.amount;
    else if (receipt.type === 'spend') spent += receipt.data.amount;
  }
  return { score: cashIn - spent, cashIn, spent, receipts };
}

// --- the third-party proof --------------------------------------
// record: the party's published result record (from
// GET /v1/party?id=): { partyId, zone, nightKey,
// startsAt, endsAt, closedAt, standings: [{ accountId,
// entrySeq, entrySeal, endSeq, endSeal, score }],
// winner: [accountId], tie }.
// chainsByAccount: { accountId: { life: [receipts] } } —
// the /v1/chains shape. Every claim in the record is
// re-derived: chain seals audit, both anchors sit at
// their seqs with their seals, the window re-folds to
// the recorded score, and the winner is the argmax.

export function verifyPartyResult(record, chainsByAccount) {
  if (!record || !Array.isArray(record.standings)) {
    return { ok: false, code: 'invalid-record' };
  }
  const scores = new Map();
  for (const standing of record.standings) {
    const held = chainsByAccount ? chainsByAccount[standing.accountId] : null;
    if (!held || !Array.isArray(held.life)) {
      return { ok: false, code: 'chain-missing', accountId: standing.accountId };
    }
    const audit = auditChain(held.life);
    if (!audit.ok) {
      return { ok: false, code: 'chain-audit-failed', detail: audit.code, accountId: standing.accountId };
    }
    const sealAt = (seq) => (seq === 0 ? GENESIS : (held.life[seq - 1] ? held.life[seq - 1].seal : null));
    if (sealAt(standing.entrySeq) !== standing.entrySeal) {
      return { ok: false, code: 'entry-anchor-mismatch', accountId: standing.accountId };
    }
    if (standing.endSeq < standing.entrySeq || standing.endSeq > held.life.length) {
      return { ok: false, code: 'end-anchor-out-of-range', accountId: standing.accountId };
    }
    if (sealAt(standing.endSeq) !== standing.endSeal) {
      return { ok: false, code: 'end-anchor-mismatch', accountId: standing.accountId };
    }
    const folded = foldPartyWindow(held.life, standing.entrySeq, standing.endSeq);
    if (folded.score !== standing.score) {
      return { ok: false, code: 'score-mismatch', accountId: standing.accountId, expected: folded.score };
    }
    scores.set(standing.accountId, standing.score);
  }
  const best = scores.size ? Math.max(...scores.values()) : null;
  const expectedWinners = best === null ? []
    : [...scores.entries()].filter(([, s]) => s === best).map(([id]) => id).sort();
  const recordedWinners = [...(record.winner || [])].sort();
  if (JSON.stringify(expectedWinners) !== JSON.stringify(recordedWinners)) {
    return { ok: false, code: 'winner-mismatch', expected: expectedWinners };
  }
  if (Boolean(record.tie) !== (expectedWinners.length > 1)) {
    return { ok: false, code: 'tie-mismatch' };
  }
  return { ok: true, winners: expectedWinners, scores: Object.fromEntries(scores) };
}

// --- the client -------------------------------------------------
// Store-shaped (WO-202 pattern): signed Noter envelopes
// on the author's '<accountId>:party' stream for the two
// acts (create, enter); reads are plain GETs. No queue:
// an act that cannot reach the server is reported, never
// stored for later — a party entry signed at 9pm and
// settled at dawn would be a lie about when you entered.

const PARTY_STATE_KEY = 'skidz.party-state.v1';

const ROUTES = {
  'party-create': '/v1/party/create',
  'party-enter': '/v1/party/enter',
};

export function createPartyClient({
  identity,
  transport,
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:party`;

  const freshState = () => ({ partyCount: 0 });
  let state = (() => {
    const loaded = loadSlot(storage, PARTY_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() { saveSlot(storage, PARTY_STATE_KEY, state); }

  async function resyncCount() {
    let res;
    try {
      res = await transport(`/v1/party/stream?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.partyCount)) {
      state.partyCount = res.body.partyCount;
      persist();
      return { ok: true, partyCount: state.partyCount };
    }
    return { ok: false, code: (res.body && res.body.code) || 'resync-failed', status: res.status };
  }

  async function send(kind, content) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind, streamKey, position: state.partyCount + 1, content, now: now(),
      });
      let res;
      try {
        res = await transport(ROUTES[kind], { method: 'POST', body: envelope });
      } catch {
        return { ok: false, code: 'offline' };
      }
      if (res.body && Number.isSafeInteger(res.body.partyCount)) {
        state.partyCount = res.body.partyCount;
        persist();
      }
      if (res.status === 200 && res.body && res.body.ok) {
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

  async function create({ zone, night }) {
    const res = await send('party-create', { zone, night });
    if (!res.ok) return { ok: false, code: res.code, status: res.status, body: res.body };
    return {
      ok: true, already: !!res.body.already, party: res.body.party,
      zoneNotified: !!res.body.zoneNotified,
    };
  }

  async function enter(partyId) {
    const res = await send('party-enter', { partyId });
    if (!res.ok) return { ok: false, code: res.code, status: res.status, body: res.body };
    return {
      ok: true, already: !!res.body.already, entrant: res.body.entrant, party: res.body.party,
    };
  }

  async function get(partyId) {
    let res;
    try {
      res = await transport(`/v1/party?id=${encodeURIComponent(partyId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, ...clone(res.body) };
  }

  async function forZone(zone) {
    let res;
    try {
      res = await transport(`/v1/party?zone=${encodeURIComponent(zone)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, parties: res.body.parties };
  }

  function status() {
    return {
      accountId,
      partyCount: state.partyCount,
      pending: 0, // by construction: this client queues nothing
      dials: { ...PARTY_DIALS },
    };
  }

  return { create, enter, get, forZone, resyncCount, status };
}

export default createPartyClient;
