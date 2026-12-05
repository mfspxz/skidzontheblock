// WO-302 — BLOCK PARTY MODE, server side (spec 4.4,
// dev plan WO-302). The schedule, the entry anchors,
// and the close live here; the window math, the score
// fold, and the third-party proof live in the shared
// module (client/js/systems/party.js) — one semantics,
// both sides of the wire (the WO-101 pattern).
//
// A party is created ahead of its night by a signed
// envelope on the host's '<account>:party' stream; the
// window is computed from the night key by the dials
// and frozen into the row. One party per zone per
// window: a second create over an overlapping window
// is a conflict, whoever hosts it. Entry is a signed
// envelope on the ENTRANT's party stream; the server
// anchors the entrant at their canonical life-chain
// head (seq + seal) in that moment — receipts before
// the anchor are not the party's business, and
// re-entry never moves the anchor.
//
// THE CLOSE is a single public event: the first read
// at or after the window's end fixes every entrant's
// end anchor from the canonical chains, folds each
// window with the governor's own cash semantics, and
// writes the result once. After that the result is
// history — later earnings land outside every recorded
// end anchor and move nothing. Reads happen only
// while answering a request (G2): no timers, no polls;
// the zone's Durable Object learns the schedule at
// creation (the worker tells it) and badges its frames
// from its own clock.

import { SQL, sealFor, loadAccountChains } from './core.js';
import {
  PARTY_DIALS, parseNightKey, partyWindow, foldPartyWindow,
} from '../../client/js/systems/party.js';

const GENESIS = 'GENESIS';
const ZONE_SHAPE = /^[a-z0-9_][a-z0-9_-]*$/;

export function partyIdFor(host, zone, nightKey) {
  return `pty_${sealFor(`${host}|${zone}|${nightKey}`)}`;
}

function rowToParty(row) {
  if (!row) return null;
  return {
    partyId: row.party_id,
    host: row.host,
    zone: row.zone,
    nightKey: row.night_key,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    createdAt: row.created_at,
    closedAt: row.closed_at,
    result: row.result ? JSON.parse(row.result) : null,
  };
}

function rowToEntrant(row) {
  if (!row) return null;
  return {
    partyId: row.party_id,
    accountId: row.account_id,
    entrySeq: row.entry_seq,
    entrySeal: row.entry_seal,
    enteredAt: row.entered_at,
  };
}

export async function loadParty(db, partyId) {
  const row = await db.prepare(SQL.partyGet).bind(partyId).first();
  return rowToParty(row);
}

export async function loadEntrants(db, partyId) {
  const { results } = await db.prepare(SQL.entrantsForParty).bind(partyId).all();
  return (results || []).map(rowToEntrant);
}

async function lifeHead(db, accountId) {
  const stored = await loadAccountChains(db, accountId);
  const life = stored ? stored.lifeReceipts : [];
  return {
    seq: life.length,
    seal: life.length ? life[life.length - 1].seal : GENESIS,
    life,
  };
}

export function partyState(party, nowMs) {
  if (party.closedAt) return 'closed';
  if (nowMs >= party.endsAt) return 'ended';
  if (nowMs >= party.startsAt) return 'open';
  return 'scheduled';
}

// Create a party for one zone + night. Idempotent per
// (host, zone, night): the id is derived from the
// three, so re-creating your own party returns it.
// Overlap is checked across hosts — one party per zone
// per window, because the zone has one party mode.
export async function createParty(db, host, content, nowMs, dials = PARTY_DIALS) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return { ok: false, status: 400, code: 'invalid-party' };
  }
  const zone = content.zone;
  if (typeof zone !== 'string' || !ZONE_SHAPE.test(zone)) {
    return { ok: false, status: 400, code: 'invalid-zone' };
  }
  if (!parseNightKey(content.night)) {
    return { ok: false, status: 400, code: 'invalid-night' };
  }
  const window = partyWindow(content.night, dials);
  if (window.endsAt <= nowMs) {
    return { ok: false, status: 422, code: 'party-window-past' };
  }
  const partyId = partyIdFor(host, zone, content.night);
  const existing = await loadParty(db, partyId);
  if (existing) return { ok: true, already: true, party: existing };
  const { results } = await db.prepare(SQL.partiesByZone).bind(zone, dials.listLimit).all();
  for (const row of results || []) {
    const other = rowToParty(row);
    if (other.startsAt < window.endsAt && window.startsAt < other.endsAt) {
      return { ok: false, status: 409, code: 'party-already-scheduled', conflict: other.partyId };
    }
  }
  const nowS = Math.floor(nowMs / 1000);
  await db.prepare(SQL.partyInsert).bind(
    partyId, host, zone, content.night, window.startsAt, window.endsAt, nowS,
  ).run();
  return { ok: true, already: false, party: await loadParty(db, partyId) };
}

// Enter a party: anchor the entrant at their canonical
// life head. Re-entry returns the original anchor —
// the baseline never moves.
export async function enterParty(db, accountId, content, nowMs, dials = PARTY_DIALS) {
  if (!content || typeof content !== 'object' || Array.isArray(content)
    || typeof content.partyId !== 'string' || !content.partyId) {
    return { ok: false, status: 400, code: 'invalid-party' };
  }
  const party = await loadParty(db, content.partyId);
  if (!party) return { ok: false, status: 404, code: 'unknown-party' };
  const existing = await db.prepare(SQL.entrantGet).bind(party.partyId, accountId).first();
  if (existing) {
    return { ok: true, already: true, party, entrant: rowToEntrant(existing) };
  }
  if (nowMs >= party.endsAt) {
    await closeParty(db, party, nowMs);
    return { ok: false, status: 422, code: 'party-ended' };
  }
  if (nowMs < party.startsAt - dials.entryEarlyMin * 60_000) {
    return { ok: false, status: 422, code: 'party-not-open' };
  }
  const entrants = await loadEntrants(db, party.partyId);
  if (entrants.length >= dials.maxEntrants) {
    return { ok: false, status: 422, code: 'party-full' };
  }
  const head = await lifeHead(db, accountId);
  await db.prepare(SQL.entrantInsert).bind(
    party.partyId, accountId, head.seq, head.seal, nowMs,
  ).run();
  const row = await db.prepare(SQL.entrantGet).bind(party.partyId, accountId).first();
  return { ok: true, already: false, party, entrant: rowToEntrant(row) };
}

// The close: fix every entrant's end anchor from the
// canonical chains, fold every window, write once.
// Returns the closed party (or the party untouched if
// it was already closed — the recorded result stands).
export async function closeParty(db, party, nowMs) {
  if (party.closedAt) return party;
  const entrants = await loadEntrants(db, party.partyId);
  const standings = [];
  for (const entrant of entrants) {
    const head = await lifeHead(db, entrant.accountId);
    const folded = foldPartyWindow(head.life, entrant.entrySeq, head.seq);
    standings.push({
      accountId: entrant.accountId,
      entrySeq: entrant.entrySeq,
      entrySeal: entrant.entrySeal,
      endSeq: head.seq,
      endSeal: head.seal,
      score: folded.score,
      cashIn: folded.cashIn,
      spent: folded.spent,
      receipts: folded.receipts,
    });
  }
  const best = standings.length ? Math.max(...standings.map(s => s.score)) : null;
  const winner = best === null ? []
    : standings.filter(s => s.score === best).map(s => s.accountId);
  const result = { standings, winner, tie: winner.length > 1 };
  await db.prepare(SQL.partyClose).bind(nowMs, JSON.stringify(result), party.partyId).run();
  return loadParty(db, party.partyId);
}

// The public read. Open parties report PROVISIONAL
// standings (folded entry -> current head, labelled);
// an ended-but-unclosed party closes inside this read
// — the close is a player event, never a poll (G2).
export async function getParty(db, partyId, nowMs) {
  let party = await loadParty(db, partyId);
  if (!party) return { ok: false, status: 404, code: 'unknown-party' };
  if (!party.closedAt && nowMs >= party.endsAt) {
    party = await closeParty(db, party, nowMs);
  }
  const entrants = await loadEntrants(db, partyId);
  const state = partyState(party, nowMs);
  let standings = null;
  let provisional = false;
  if (party.result) {
    standings = party.result.standings;
  } else {
    provisional = true;
    standings = [];
    for (const entrant of entrants) {
      const head = await lifeHead(db, entrant.accountId);
      const folded = foldPartyWindow(head.life, entrant.entrySeq, head.seq);
      standings.push({
        accountId: entrant.accountId,
        entrySeq: entrant.entrySeq,
        entrySeal: entrant.entrySeal,
        endSeq: head.seq,
        endSeal: head.seal,
        score: folded.score,
        cashIn: folded.cashIn,
        spent: folded.spent,
        receipts: folded.receipts,
      });
    }
  }
  // The verification record: everything a third party
  // needs besides the chains themselves (which
  // /v1/chains serves). Present only once closed —
  // a provisional standing is a claim about a moving
  // chain and is labelled, never dressed as a result.
  const verification = party.result ? {
    partyId: party.partyId,
    zone: party.zone,
    nightKey: party.nightKey,
    startsAt: party.startsAt,
    endsAt: party.endsAt,
    closedAt: party.closedAt,
    standings: party.result.standings.map(s => ({
      accountId: s.accountId, entrySeq: s.entrySeq, entrySeal: s.entrySeal,
      endSeq: s.endSeq, endSeal: s.endSeal, score: s.score,
    })),
    winner: party.result.winner,
    tie: party.result.tie,
  } : null;
  return {
    ok: true,
    party,
    state,
    entrants,
    standings,
    provisional,
    winner: party.result ? party.result.winner : null,
    tie: party.result ? party.result.tie : false,
    verification,
  };
}

export async function listPartiesForZone(db, zone, dials = PARTY_DIALS) {
  const { results } = await db.prepare(SQL.partiesByZone).bind(zone, dials.listLimit).all();
  return (results || []).map(rowToParty);
}
