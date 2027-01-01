// WO-101 — skidz-governor: the governor, online (spec 6.3).
// WO-102 — Noter-envelope sync: identity-pinned accounts,
//          offline queues settling in order (spec 6.7).
// WO-103 — the haunting service: stains/ghosts per zone
//          (spec 4.1/4.2).
// WO-104 — the notes service: template-phrase notes per
//          zone, reader ratings, the rep trickle (spec 4.3).
// WO-105 — the press service: the paper registry + the
//          newspaper-box read view (spec 5.1/5.3).
// WO-106 — the walls service: signed stroke sets on
//          registered surfaces, covers + letters, the
//          dawn buff on the operator dial (spec 5.4).
// WO-107 — NPC cognition: ref-model-call -> the exchange
//          (exact-model bound, per-NPC token budget,
//          cognition receipts), scripted fallback when
//          the exchange is unreachable (spec 6.5).
// WO-201 — the store: the entitlement ledger (spec 7.4).
//          Grants/revokes are signed receipts on the
//          account's '<account>:store' stream; purchases
//          route through the payment swap point, which
//          refuses honestly until a provider is wired.
// WO-301 — zone realtime: one Durable Object per zone
//          (src/zone.js, class ZoneRoom), WebSocket with
//          the Hibernation API, 10 Hz state, resume
//          tokens across drains. Routes:
//          /v1/zones/<zone>/connect | /state.
// WO-401 — the operator kit's server surface: the block
//          introduces itself (identity, operator key,
//          its own peer view, its dials) at GET /v1/block.
// WO-402 — federation: travel attestations, arrivals
//          weighted by the receiving block's trust dial,
//          carried lockers, the defederation switch.
//          Routes: /v1/federation/attest | arrive |
//          defederate | peers | standing | stream.
// WO-403 — syndication: foreign papers republished under
//          the author's key with this block's operator
//          endorsement. Route: POST /v1/papers/carry;
//          carried papers stock in boxes labelled carried.
//
// Routes (reads/writes happen only while answering a request
// — G2, no polling anywhere):
//   GET  /health            liveness
//   POST /v1/propose        one signed envelope: a governor
//                           transition, or the control
//                           transition {type:'start-life'}
//                           (WO-101 raw path; sync below is
//                           the identity-bearing one)
//   POST /v1/register       pin an account's Ed25519 key
//   POST /v1/sync           a batch of Noter envelopes, each
//                           carrying one WO-101 envelope:
//                           identity -> version vector ->
//                           envelope chain -> governor
//   GET  /v1/totals?account=<id>
//                           totals folded server-side from
//                           the stored receipt chains, plus
//                           the envelope head + stream count
//                           a sync client chains from
//   GET  /v1/chains?account=<id>
//                           the full stored chains (account,
//                           life, archived lives) a diverged
//                           client rehydrates from (Wave 8)
//   POST /v1/stains         one Noter envelope, kind
//                           'stain-submit': a death, with
//                           its sealed replay log
//   POST /v1/stains/touch   one Noter envelope, kind
//                           'stain-touch': play a stain,
//                           incrementing its server-side
//                           view count
//   GET  /v1/stains?zone=<zone>
//                           the zone's stain index (zone
//                           entry is the player event)
//   GET  /v1/stains/replay?ref=<replayRef>
//                           the sealed replay log a stain
//                           names (touch/playback is the
//                           player event)
//   POST /v1/notes          one Noter envelope, kind
//                           'note-submit': a template-
//                           phrase note (grammar-validated)
//   POST /v1/notes/rate     kind 'note-rate': rate a note;
//                           a fresh rating under the cap
//                           mints a rep grant for its author
//   GET  /v1/notes?zone=<zone>
//   GET  /v1/notes/grants?account=<id>
//                           the author's unclaimed grants
//   POST /v1/notes/grants/claim
//                           kind 'note-grant-claim': claim
//                           grants exactly once, then the
//                           author's client proposes the
//                           rep through its governor chain
//   GET  /v1/identity?account=<id>
//                           the pinned public key (readers
//                           verify signed publications)
//   POST /v1/papers         one Noter envelope, kind
//                           'paper-publish': a signed paper
//                           manifest (spec 5.1); stocking
//                           is automatic on publish
//   GET  /v1/boxes?zone=<zone>
//                           the box row: latest issue of
//                           every paper stocked in the zone
//   GET  /v1/papers?paper=<id> | ?zone=<zone>
//                           one issue (the notebook take)
//                           or a zone's distributed issues
//   POST /v1/walls          one Noter envelope, kind
//                           'wall-submit': a signed stroke
//                           set on a registered surface
//   POST /v1/walls/buff     kind 'wall-buff': a crew buff
//                           event (dawn schedule enforced)
//   GET  /v1/walls?zone=<zone> | ?surface=<id>
//                           the zone's / surface's pieces
//   GET  /v1/letters?account=<id>
//                           the account's letters (the
//                           covered-author notices, 5.4)
//   GET  /v1/walls/grants?account=<id>
//   POST /v1/walls/grants/claim
//                           kind 'wall-grant-claim':
//                           claim longevity grants once,
//                           then propose the rep locally
//   POST /v1/cognition      one Noter envelope, kind
//                           'cognition-call': a named NPC
//                           thinks (ref-model-call); the
//                           server folds the caller's
//                           chain — claimed state is
//                           ignored — and the receipt
//                           binds the exact model
//   GET  /v1/store/catalog  the launch catalog (spec 7.1)
//   GET  /v1/store/entitlements?account=<id>
//                           the account's entitlement
//                           entries + folded owned view
//                           (public read: other worlds
//                           render your ghost dressed,
//                           spec 7.3)
//   POST /v1/store/grant    kind 'store-grant': a signed
//                           grant receipt (the promo /
//                           grant path) lands an entitlement
//   POST /v1/store/revoke   kind 'store-revoke': a refund
//                           revokes the named grant;
//                           the earned world is untouched
//   POST /v1/store/purchase kind 'store-purchase': a
//                           purchase attempt, routed to
//                           the payment swap point —
//                           refused 'payment-not-
//                           configured' until the
//                           principal wires a provider;
//                           a refusal grants/charges
//                           nothing and writes no entry

import {
  GENESIS, verifyEnvelope, loadAccount, loadAccountChains, hydrateGovernor,
  persistCommit, persistStartLife, rateConfig, checkRateLimit,
  getIdentity, registerIdentity, bumpEnvelopeCount, bumpStainCount,
  bumpNoteCount, bumpPaperCount, bumpWallCount, bumpCognitionCount,
  bumpStoreCount, bumpPartyCount, bumpTravelCount,
  getIdentityKey,
} from './core.js';
import {
  keyIdFor, checkNoterShape, verifyNoterIdentity, checkVersionVector,
} from './noter.js';
import {
  stainCap, submitStain, listStains, getReplay, touchStain,
} from './haunting.js';
import {
  noteDials, submitNote, listNotes, rateNote, grantsFor, claimGrants,
} from './notes.js';
import {
  pressDials, publishPaper, getPaper, listPapers, boxFor,
  carryPaper, getCarried,
} from './press.js';
import {
  wallDials, submitPiece, buffPiece, listPiecesByZone,
  listPiecesBySurface, lettersFor, wallGrantsFor, claimWallGrants,
} from './walls.js';
import { cognitionConfig, serveCognition } from './cognition.js';
import {
  storeDials, paymentProvider, grantEntitlement, revokeEntitlement,
  giftEntitlement, entitlementsFor, CATALOG_AUDIT,
} from './store.js';
import {
  createParty, enterParty, getParty, listPartiesForZone,
} from './party.js';
import { operatorConfig, blockView } from './operator.js';
import {
  issueAttestation, honourArrival, defederate, standingFor, peersView,
} from './federation.js';
import { catalogView, skuById } from '../../client/js/systems/store-catalog.js';
import { verifyLog } from '../../client/js/replay.js';
import { ZoneRoom } from './zone.js';

// WO-301: the zone Durable Object class must be a named
// export of the Worker's entry module.
export { ZoneRoom };

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
}

async function propose(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  if (!envelope || typeof envelope.accountId !== 'string' || !envelope.accountId) {
    return json(400, { ok: false, code: 'invalid-envelope' });
  }
  const accountId = envelope.accountId;
  const nowS = Math.floor(Date.now() / 1000);

  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) {
    return json(429, { ok: false, code: 'rate-limited', count: rate.count, windowStart: rate.windowStart });
  }

  const stored = await loadAccount(env.DB, accountId);
  const expectedHead = stored ? stored.envelopeHead : GENESIS;
  const verdict = verifyEnvelope(envelope, expectedHead);
  if (!verdict.ok) return json(401, { ok: false, code: verdict.code });

  const base = stored || { envelopeHead: GENESIS, accountReceipts: [], lifeReceipts: [], archivedLives: 0 };
  const gov = hydrateGovernor(base);
  const chainCheck = gov.verifyChain();
  if (!chainCheck.ok) {
    return json(500, { ok: false, code: 'stored-chain-broken', detail: chainCheck.code });
  }

  if (envelope.transition.type === 'start-life') {
    const { archivedLives } = await persistStartLife(env.DB, accountId, base, envelope, nowS);
    const fresh = hydrateGovernor({ accountReceipts: base.accountReceipts, lifeReceipts: [] });
    return json(200, {
      ok: true, control: 'start-life', archivedLives, totals: fresh.totals(),
    });
  }

  const before = {
    account: base.accountReceipts.length,
    life: base.lifeReceipts.length,
  };
  const result = gov.propose(envelope.transition);
  if (!result.ok) {
    return json(422, { ok: false, code: result.code, message: result.message });
  }
  await persistCommit(env.DB, accountId, gov, before, envelope, nowS);
  return json(200, {
    ok: true,
    receipts: result.receipts,
    totals: result.totals,
    archivedLives: base.archivedLives,
  });
}

async function totals(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const stored = await loadAccount(env.DB, accountId);
  if (!stored) return json(404, { ok: false, code: 'unknown-account' });
  const gov = hydrateGovernor(stored);
  const chainCheck = gov.verifyChain();
  if (!chainCheck.ok) {
    return json(500, { ok: false, code: 'stored-chain-broken', detail: chainCheck.code });
  }
  const identity = await getIdentity(env.DB, accountId);
  return json(200, {
    ok: true,
    accountId,
    totals: gov.totals(),
    archivedLives: stored.archivedLives,
    receipts: { account: stored.accountReceipts.length, life: stored.lifeReceipts.length },
    envelopeHead: stored.envelopeHead,
    envelopeCount: identity ? identity.envelopeCount : 0,
    stainCount: identity ? identity.stainCount : 0,
    noteCount: identity ? identity.noteCount : 0,
    paperCount: identity ? identity.paperCount : 0,
    wallCount: identity ? identity.wallCount : 0,
    cognitionCount: identity ? identity.cognitionCount : 0,
    storeCount: identity ? identity.storeCount : 0,
    partyCount: identity ? identity.partyCount : 0,
    travelCount: identity ? identity.travelCount : 0,
  });
}

// --- Wave 8: the chains read (divergence resolution) -----
// The full stored receipt chains — account, live life, and
// every archived life — for the sync client's
// resolveDivergence(): the server chain is canonical, and
// this is the read that lets a diverged device rehydrate
// from it. The totals ride along, folded by the same
// hydrated governor, so the client compares folds against
// the very chains it is about to adopt.

async function chains(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const stored = await loadAccountChains(env.DB, accountId);
  if (!stored) return json(404, { ok: false, code: 'unknown-account' });
  const gov = hydrateGovernor(stored);
  const chainCheck = gov.verifyChain();
  if (!chainCheck.ok) {
    return json(500, { ok: false, code: 'stored-chain-broken', detail: chainCheck.code });
  }
  const identity = await getIdentity(env.DB, accountId);
  return json(200, {
    ok: true,
    accountId,
    totals: gov.totals(),
    archivedLives: stored.archivedLives.length,
    envelopeHead: stored.envelopeHead,
    envelopeCount: identity ? identity.envelopeCount : 0,
    chains: {
      account: stored.accountReceipts,
      life: stored.lifeReceipts,
      archived: stored.archivedLives,
    },
  });
}

// --- WO-102: identity registration ---------------------------

async function register(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  if (!body || typeof body.accountId !== 'string' || !body.accountId
    || typeof body.keyId !== 'string' || !body.keyId
    || typeof body.publicKey !== 'string' || !body.publicKey) {
    return json(400, { ok: false, code: 'invalid-registration' });
  }
  // The key id must name the key it claims to name.
  if (keyIdFor(body.publicKey) !== body.keyId) {
    return json(400, { ok: false, code: 'identity-key-id-mismatch' });
  }
  const nowS = Math.floor(Date.now() / 1000);
  const result = await registerIdentity(env.DB, body.accountId, body.keyId, body.publicKey, nowS);
  if (!result.ok) return json(409, { ok: false, code: result.code });
  return json(200, { ok: true, accountId: body.accountId, keyId: body.keyId, already: result.already });
}

// --- WO-102: the sync batch ------------------------------------
// Envelopes settle in order. The batch stops at the first
// failure: everything before it is sealed history and stays
// committed; the response carries per-envelope results plus
// the failing code, the current head, and the folded totals,
// so the client can re-chain the remainder and continue.

function syncFailure(status, code, results, view) {
  return json(status, {
    ok: false, code, results,
    totals: view.totals, head: view.head,
    envelopeCount: view.envelopeCount, archivedLives: view.archivedLives,
  });
}

async function syncBatch(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const maxBatch = Number.parseInt(env.SYNC_BATCH_MAX ?? '100', 10) || 100;
  if (!body || !Array.isArray(body.envelopes) || body.envelopes.length === 0 || body.envelopes.length > maxBatch) {
    return json(400, { ok: false, code: 'invalid-sync-batch' });
  }
  const envelopes = body.envelopes;
  const first = envelopes[0];
  const shape0 = checkNoterShape(first);
  if (!shape0.ok) return json(400, { ok: false, code: shape0.code, results: [] });
  const accountId = first.author;
  const nowS = Math.floor(Date.now() / 1000);

  const identity = await getIdentity(env.DB, accountId);
  if (!identity) return json(403, { ok: false, code: 'identity-unregistered', results: [] });

  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) {
    return json(429, { ok: false, code: 'rate-limited', count: rate.count, windowStart: rate.windowStart, results: [] });
  }

  const results = [];
  let accepted = 0;
  const view = async () => {
    const stored = await loadAccount(env.DB, accountId);
    const base = stored || { envelopeHead: GENESIS, accountReceipts: [], lifeReceipts: [], archivedLives: 0 };
    return {
      totals: hydrateGovernor(base).totals(),
      head: base.envelopeHead,
      envelopeCount: identity.envelopeCount + accepted,
      archivedLives: base.archivedLives,
    };
  };

  for (let i = 0; i < envelopes.length; i += 1) {
    const envelope = envelopes[i];
    const fail = async (status, code) => {
      results.push({ index: i, ok: false, code });
      return syncFailure(status, code, results, await view());
    };
    if (!envelope || envelope.author !== accountId || envelope.kind !== 'governor-sync') {
      return fail(400, 'invalid-noter-envelope');
    }
    const idCheck = await verifyNoterIdentity(envelope, identity);
    if (!idCheck.ok) return fail(idCheck.status, idCheck.code);
    const vv = checkVersionVector(envelope, accountId, identity.envelopeCount + accepted + 1);
    if (!vv.ok) return fail(vv.status, vv.code);

    const content = envelope.content;
    if (!content || content.accountId !== accountId) return fail(400, 'invalid-envelope');
    const stored = await loadAccount(env.DB, accountId);
    const expectedHead = stored ? stored.envelopeHead : GENESIS;
    const verdict = verifyEnvelope(content, expectedHead);
    if (!verdict.ok) return fail(401, verdict.code);

    const base = stored || { envelopeHead: GENESIS, accountReceipts: [], lifeReceipts: [], archivedLives: 0 };
    const gov = hydrateGovernor(base);
    const chainCheck = gov.verifyChain();
    if (!chainCheck.ok) return fail(500, 'stored-chain-broken');

    if (content.transition.type === 'start-life') {
      await persistStartLife(env.DB, accountId, base, content, nowS);
      await bumpEnvelopeCount(env.DB, accountId);
      accepted += 1;
      const fresh = hydrateGovernor({ accountReceipts: base.accountReceipts, lifeReceipts: [] });
      results.push({ index: i, ok: true, control: 'start-life', totals: fresh.totals() });
      continue;
    }
    const before = { account: base.accountReceipts.length, life: base.lifeReceipts.length };
    const result = gov.propose(content.transition);
    if (!result.ok) return fail(422, result.code);
    await persistCommit(env.DB, accountId, gov, before, content, nowS);
    await bumpEnvelopeCount(env.DB, accountId);
    accepted += 1;
    results.push({ index: i, ok: true, receipts: result.receipts, totals: result.totals });
  }

  const finalView = await view();
  return json(200, {
    ok: true, results,
    totals: finalView.totals, head: finalView.head,
    envelopeCount: finalView.envelopeCount, archivedLives: finalView.archivedLives,
  });
}

// --- WO-103: the haunting service --------------------------------
// Submissions and touches are Noter envelopes on the author's
// '<accountId>:stains' stream; fetches are plain reads on
// player events (zone entry, stain touch).

async function stainSubmit(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return json(400, { ok: false, code: shape.code });
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return json(idCheck.status, { ok: false, code: idCheck.code });
  if (envelope.kind !== 'stain-submit') return json(400, { ok: false, code: 'invalid-noter-envelope' });
  const streamKey = `${accountId}:stains`;
  const vv = checkVersionVector(envelope, streamKey, identity.stainCount + 1);
  if (!vv.ok) return json(vv.status, { ok: false, code: vv.code });
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await submitStain(env.DB, accountId, envelope.content, stainCap(env), nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpStainCount(env.DB, accountId);
  return json(200, {
    ok: true, stain: result.stain, pruned: result.pruned,
    already: result.already, stainCount: identity.stainCount + 1,
  });
}

async function stainTouch(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return json(400, { ok: false, code: shape.code });
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return json(idCheck.status, { ok: false, code: idCheck.code });
  if (envelope.kind !== 'stain-touch') return json(400, { ok: false, code: 'invalid-noter-envelope' });
  const streamKey = `${accountId}:stains`;
  const vv = checkVersionVector(envelope, streamKey, identity.stainCount + 1);
  if (!vv.ok) return json(vv.status, { ok: false, code: vv.code });
  const stainId = envelope.content && envelope.content.stainId;
  if (typeof stainId !== 'string' || !stainId) return json(400, { ok: false, code: 'invalid-stain' });
  const stain = await touchStain(env.DB, stainId);
  if (!stain) return json(404, { ok: false, code: 'unknown-stain' });
  await bumpStainCount(env.DB, accountId);
  return json(200, { ok: true, stain, stainCount: identity.stainCount + 1 });
}

// --- WO-104: the notes service ---------------------------------
// Submissions, ratings, and grant claims are Noter envelopes
// on the author's '<accountId>:notes' stream; fetches are
// plain reads on player events (zone entry, the author's own
// settle). The identity gate + version vector pipeline is
// the WO-102 one, shared by every signed stream.

async function notesStreamGate(request, env, expectedKind) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return { error: json(400, { ok: false, code: 'invalid-json' }) };
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return { error: json(400, { ok: false, code: shape.code }) };
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return { error: json(idCheck.status, { ok: false, code: idCheck.code }) };
  if (envelope.kind !== expectedKind) {
    return { error: json(400, { ok: false, code: 'invalid-noter-envelope' }) };
  }
  const streamKey = `${accountId}:notes`;
  const vv = checkVersionVector(envelope, streamKey, identity.noteCount + 1);
  if (!vv.ok) return { error: json(vv.status, { ok: false, code: vv.code }) };
  return { envelope, accountId, identity };
}

async function noteSubmit(request, env) {
  const gate = await notesStreamGate(request, env, 'note-submit');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await submitNote(env.DB, gate.accountId, gate.envelope.content, nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpNoteCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, note: result.note, already: result.already,
    noteCount: gate.identity.noteCount + 1,
  });
}

async function noteRate(request, env) {
  const gate = await notesStreamGate(request, env, 'note-rate');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const result = await rateNote(env.DB, gate.accountId, gate.envelope.content, noteDials(env), nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpNoteCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, note: result.note, already: result.already,
    grant: result.grant, noteCount: gate.identity.noteCount + 1,
  });
}

async function notesForZone(url, env) {
  const zone = url.searchParams.get('zone');
  if (!zone) return json(400, { ok: false, code: 'invalid-request' });
  const notes = await listNotes(env.DB, zone);
  return json(200, { ok: true, zone, notes });
}

async function noteGrants(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const grants = await grantsFor(env.DB, accountId);
  return json(200, { ok: true, accountId, grants });
}

async function noteGrantClaim(request, env) {
  const gate = await notesStreamGate(request, env, 'note-grant-claim');
  if (gate.error) return gate.error;
  const grantIds = gate.envelope.content && gate.envelope.content.grantIds;
  const nowS = Math.floor(Date.now() / 1000);
  const result = await claimGrants(env.DB, gate.accountId, grantIds, nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpNoteCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, claimed: result.claimed, noteCount: gate.identity.noteCount + 1,
  });
}

// --- WO-105: the press service ---------------------------------
// Publishing is a Noter envelope on the author's
// '<accountId>:papers' stream (kind 'paper-publish');
// boxes and paper fetches are plain reads on player
// events. Every paper record served carries its publisher's
// pinned public key, so the reader verifies the issue's
// signature before displaying it (spec 5.1).

async function withPublisherKeys(env, papers) {
  const keys = new Map();
  for (const paper of papers) {
    // WO-403: a carried paper's key pin is the SOURCE
    // block's (stored on the record as authorKey at carry
    // time); the local registry must not overwrite it.
    if (paper.carried) continue;
    if (!keys.has(paper.accountId)) {
      const key = await getIdentityKey(env.DB, paper.accountId);
      keys.set(paper.accountId, key ? key.publicKey : null);
    }
    paper.publisherKey = keys.get(paper.accountId);
  }
  return papers;
}

async function paperPublish(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return json(400, { ok: false, code: shape.code });
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return json(idCheck.status, { ok: false, code: idCheck.code });
  if (envelope.kind !== 'paper-publish') return json(400, { ok: false, code: 'invalid-noter-envelope' });
  const streamKey = `${accountId}:papers`;
  const vv = checkVersionVector(envelope, streamKey, identity.paperCount + 1);
  if (!vv.ok) return json(vv.status, { ok: false, code: vv.code });
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await publishPaper(env.DB, accountId, identity, envelope, pressDials(env), nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpPaperCount(env.DB, accountId);
  const [paper] = await withPublisherKeys(env, [result.paper]);
  return json(200, {
    ok: true, paper, already: result.already,
    tier: result.tier, effectiveZones: result.effectiveZones,
    printCost: result.printCost, paperCount: identity.paperCount + 1,
  });
}

// WO-403: carrying a foreign paper is a signed act on the
// carrier's '<accountId>:papers' stream (kind
// 'paper-carry', the WO-105 gate shape). The fetch to the
// source block happens server-side, once, at carry time —
// readers never fetch (G2). The carrier's own operator
// endorses; the author's envelope is never touched.
async function pressCarry(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return json(400, { ok: false, code: shape.code });
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return json(idCheck.status, { ok: false, code: idCheck.code });
  if (envelope.kind !== 'paper-carry') return json(400, { ok: false, code: 'invalid-noter-envelope' });
  const streamKey = `${accountId}:papers`;
  const vv = checkVersionVector(envelope, streamKey, identity.paperCount + 1);
  if (!vv.ok) return json(vv.status, { ok: false, code: vv.code });
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await carryPaper(
    env.DB, env, operatorConfig(env), accountId,
    envelope.content, fetch, Date.now(),
  );
  await bumpPaperCount(env.DB, accountId);
  if (!result.ok) {
    return json(result.status, {
      ok: false, code: result.code, paperCount: identity.paperCount + 1,
    });
  }
  return json(200, {
    ok: true, already: result.already, carry: result.carry,
    paperCount: identity.paperCount + 1,
  });
}

async function boxForZone(url, env) {
  const zone = url.searchParams.get('zone');
  if (!zone) return json(400, { ok: false, code: 'invalid-request' });
  const box = await boxFor(env.DB, zone, pressDials(env));
  const papers = await withPublisherKeys(env, box.papers);
  return json(200, { ok: true, zone: box.zone, flagship: box.flagship, papers });
}

async function papersRead(url, env) {
  const paperId = url.searchParams.get('paper');
  if (paperId) {
    // WO-403: a carry id reads the carried record — the
    // foreign paper under its author's key, endorsed by
    // this block's operator.
    if (paperId.startsWith('car_')) {
      const carried = await getCarried(env.DB, paperId);
      if (!carried) return json(404, { ok: false, code: 'unknown-paper' });
      return json(200, { ok: true, paper: carried });
    }
    const paper = await getPaper(env.DB, paperId);
    if (!paper) return json(404, { ok: false, code: 'unknown-paper' });
    const [withKey] = await withPublisherKeys(env, [paper]);
    return json(200, { ok: true, paper: withKey });
  }
  const zone = url.searchParams.get('zone');
  if (!zone) return json(400, { ok: false, code: 'invalid-request' });
  const all = await listPapers(env.DB);
  const papers = all.filter(p => p.effectiveZones.includes(zone));
  return json(200, { ok: true, zone, papers: await withPublisherKeys(env, papers) });
}

// --- WO-106: the walls service ---------------------------------
// Submissions, buffs, and grant claims are Noter envelopes
// on the author's '<accountId>:walls' stream; fetches and
// letters are plain reads on player events. Every piece
// record served carries its author's pinned public key,
// so readers verify the signed stroke set before
// displaying it (spec 5.4/5.1's rule).

async function wallsStreamGate(request, env, expectedKind) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return { error: json(400, { ok: false, code: 'invalid-json' }) };
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return { error: json(400, { ok: false, code: shape.code }) };
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return { error: json(idCheck.status, { ok: false, code: idCheck.code }) };
  if (envelope.kind !== expectedKind) {
    return { error: json(400, { ok: false, code: 'invalid-noter-envelope' }) };
  }
  const streamKey = `${accountId}:walls`;
  const vv = checkVersionVector(envelope, streamKey, identity.wallCount + 1);
  if (!vv.ok) return { error: json(vv.status, { ok: false, code: vv.code }) };
  return { envelope, accountId, identity };
}

async function withAuthorKeys(env, pieces) {
  const keys = new Map();
  for (const piece of pieces) {
    if (!keys.has(piece.accountId)) {
      const key = await getIdentityKey(env.DB, piece.accountId);
      keys.set(piece.accountId, key ? key.publicKey : null);
    }
    piece.authorKey = keys.get(piece.accountId);
  }
  return pieces;
}

async function wallSubmit(request, env) {
  const gate = await wallsStreamGate(request, env, 'wall-submit');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await submitPiece(env.DB, gate.accountId, gate.envelope, wallDials(env), nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpWallCount(env.DB, gate.accountId);
  const [piece] = await withAuthorKeys(env, [result.piece]);
  return json(200, {
    ok: true, piece, already: result.already,
    covered: result.covered, grants: result.grants, letters: result.letters,
    wallCount: gate.identity.wallCount + 1,
  });
}

async function wallBuff(request, env) {
  const gate = await wallsStreamGate(request, env, 'wall-buff');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const result = await buffPiece(env.DB, gate.accountId, gate.envelope.content, wallDials(env), nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpWallCount(env.DB, gate.accountId);
  const [piece] = await withAuthorKeys(env, [result.piece]);
  return json(200, {
    ok: true, piece, already: result.already, grant: result.grant,
    wallCount: gate.identity.wallCount + 1,
  });
}

async function wallsRead(url, env) {
  const surface = url.searchParams.get('surface');
  if (surface) {
    const pieces = await listPiecesBySurface(env.DB, surface);
    return json(200, { ok: true, surface, pieces: await withAuthorKeys(env, pieces) });
  }
  const zone = url.searchParams.get('zone');
  if (!zone) return json(400, { ok: false, code: 'invalid-request' });
  const pieces = await listPiecesByZone(env.DB, zone);
  return json(200, { ok: true, zone, pieces: await withAuthorKeys(env, pieces) });
}

async function lettersRead(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const letters = await lettersFor(env.DB, accountId);
  return json(200, { ok: true, accountId, letters });
}

async function wallGrantsRead(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const grants = await wallGrantsFor(env.DB, accountId);
  return json(200, { ok: true, accountId, grants });
}

async function wallGrantClaim(request, env) {
  const gate = await wallsStreamGate(request, env, 'wall-grant-claim');
  if (gate.error) return gate.error;
  const grantIds = gate.envelope.content && gate.envelope.content.grantIds;
  const nowS = Math.floor(Date.now() / 1000);
  const result = await claimWallGrants(env.DB, gate.accountId, grantIds, nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpWallCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, claimed: result.claimed, wallCount: gate.identity.wallCount + 1,
  });
}

// --- WO-107: NPC cognition --------------------------------------
// A cognition call is a Noter envelope on the author's
// '<accountId>:cognition' stream (kind 'cognition-call').
// The service folds the caller's chain itself; claimed
// state in the envelope is ignored. An exchange outage
// is a 503 with NOTHING settled — no receipt row, no
// stream position consumed — so the client degrades to
// scripted behaviour and can retry the same position
// when the exchange returns.

async function cognitionCall(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return json(400, { ok: false, code: shape.code });
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return json(idCheck.status, { ok: false, code: idCheck.code });
  if (envelope.kind !== 'cognition-call') {
    return json(400, { ok: false, code: 'invalid-noter-envelope' });
  }
  const streamKey = `${accountId}:cognition`;
  const vv = checkVersionVector(envelope, streamKey, identity.cognitionCount + 1);
  if (!vv.ok) return json(vv.status, { ok: false, code: vv.code });
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await serveCognition(
    env.DB, accountId, envelope.content, cognitionConfig(env), nowS, identity.cognitionCount + 1,
  );
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpCognitionCount(env.DB, accountId);
  const { settled, ...served } = result;
  void settled;
  return json(200, { ok: true, ...served, cognitionCount: identity.cognitionCount + 1 });
}

// --- WO-201: the store ---------------------------------------
// Grants, revokes, and purchase attempts are Noter
// envelopes on the author's '<accountId>:store' stream;
// catalog + entitlement reads are plain reads on player
// events. A purchase attempt is a settled stream act even
// when the swap point refuses it (the attempt is
// receipted by the stream position it consumed) — but a
// refusal writes NO ledger entry and touches NO governor
// state: nothing granted, nothing charged.

async function storeStreamGate(request, env, expectedKind) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return { error: json(400, { ok: false, code: 'invalid-json' }) };
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return { error: json(400, { ok: false, code: shape.code }) };
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return { error: json(idCheck.status, { ok: false, code: idCheck.code }) };
  if (envelope.kind !== expectedKind) {
    return { error: json(400, { ok: false, code: 'invalid-noter-envelope' }) };
  }
  const streamKey = `${accountId}:store`;
  const vv = checkVersionVector(envelope, streamKey, identity.storeCount + 1);
  if (!vv.ok) return { error: json(vv.status, { ok: false, code: vv.code }) };
  return { envelope, accountId, identity };
}

async function storeCatalog(url, env) {
  if (!CATALOG_AUDIT.ok) {
    return json(500, { ok: false, code: 'catalog-audit-failed', failures: CATALOG_AUDIT.failures });
  }
  const dials = storeDials(env);
  return json(200, { ok: true, ...catalogView(dials) });
}

async function storeEntitlements(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const view = await entitlementsFor(env.DB, accountId);
  if (!view.ok) return json(view.status, { ok: false, code: view.code, detail: view.detail });
  const identity = await getIdentity(env.DB, accountId);
  return json(200, {
    ok: true, accountId, entries: view.entries, owned: view.owned, bonuses: view.bonuses,
    storeCount: identity ? identity.storeCount : 0,
  });
}

async function storeGrant(request, env) {
  const gate = await storeStreamGate(request, env, 'store-grant');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await grantEntitlement(
    env.DB, gate.accountId, gate.envelope.content, storeDials(env), nowS,
  );
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpStoreCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, already: result.already, entry: result.entry,
    owned: result.owned, bonuses: result.bonuses,
    storeCount: gate.identity.storeCount + 1,
  });
}

async function storeRevoke(request, env) {
  const gate = await storeStreamGate(request, env, 'store-revoke');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const result = await revokeEntitlement(env.DB, gate.accountId, gate.envelope.content, nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpStoreCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, already: result.already, entry: result.entry,
    owned: result.owned, bonuses: result.bonuses,
    storeCount: gate.identity.storeCount + 1,
  });
}

async function storePurchase(request, env) {
  const gate = await storeStreamGate(request, env, 'store-purchase');
  if (gate.error) return gate.error;
  const content = gate.envelope.content;
  const skuId = content && typeof content === 'object' ? content.skuId : null;
  if (!skuById(skuId)) return json(404, { ok: false, code: 'unknown-sku' });
  const provider = paymentProvider(env);
  const verdict = await provider.verifyPurchase({
    accountId: gate.accountId,
    skuId,
    providerRef: content.providerRef ?? null,
  });
  await bumpStoreCount(env.DB, gate.accountId);
  if (!verdict.ok) {
    // The honest refusal: no entry, no charge, no grant.
    return json(503, {
      ok: false, code: verdict.code, provider: provider.name, skuId,
      storeCount: gate.identity.storeCount + 1,
    });
  }
  // A wired provider verified the sale (spec 7.4): the
  // entitlement lands through the same grant path, with
  // the provider's name as source and its purchase id as
  // the ref. Unreachable until a provider exists.
  const nowS = Math.floor(Date.now() / 1000);
  const result = await grantEntitlement(env.DB, gate.accountId, {
    skuId, source: provider.name, ref: verdict.ref,
  }, storeDials(env), nowS);
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  return json(200, {
    ok: true, provider: provider.name, entry: result.entry,
    owned: result.owned, bonuses: result.bonuses,
    storeCount: gate.identity.storeCount + 1,
  });
}

// --- WO-302: block parties -----------------------------------
// Create and enter are Noter envelopes on the author's
// '<accountId>:party' stream; reads are plain reads on
// player events (G2). A successful create also tells the
// zone's Durable Object its schedule — the worker's own
// stub fetch to the internal __party path, best-effort:
// the party stands on the D1 record either way, and the
// read reports whether the badge landed (zoneNotified).

async function partyStreamGate(request, env, expectedKind) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return { error: json(400, { ok: false, code: 'invalid-json' }) };
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return { error: json(400, { ok: false, code: shape.code }) };
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return { error: json(idCheck.status, { ok: false, code: idCheck.code }) };
  if (envelope.kind !== expectedKind) {
    return { error: json(400, { ok: false, code: 'invalid-noter-envelope' }) };
  }
  const streamKey = `${accountId}:party`;
  const vv = checkVersionVector(envelope, streamKey, identity.partyCount + 1);
  if (!vv.ok) return { error: json(vv.status, { ok: false, code: vv.code }) };
  return { envelope, accountId, identity };
}

async function partyCreate(request, env) {
  const gate = await partyStreamGate(request, env, 'party-create');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await createParty(env.DB, gate.accountId, gate.envelope.content, Date.now());
  await bumpPartyCount(env.DB, gate.accountId);
  if (!result.ok) {
    return json(result.status, {
      ok: false, code: result.code, conflict: result.conflict || null,
      partyCount: gate.identity.partyCount + 1,
    });
  }
  let zoneNotified = false;
  if (env.ZONE) {
    try {
      const stub = env.ZONE.get(env.ZONE.idFromName(result.party.zone));
      const res = await stub.fetch(new Request('https://zone.internal/__party', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          t: 'party-schedule',
          party: {
            id: result.party.partyId,
            startsAt: result.party.startsAt,
            endsAt: result.party.endsAt,
          },
        }),
      }));
      zoneNotified = res.ok;
    } catch {
      zoneNotified = false;
    }
  }
  return json(200, {
    ok: true, already: result.already, party: result.party, zoneNotified,
    partyCount: gate.identity.partyCount + 1,
  });
}

async function partyEnter(request, env) {
  const gate = await partyStreamGate(request, env, 'party-enter');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await enterParty(env.DB, gate.accountId, gate.envelope.content, Date.now());
  await bumpPartyCount(env.DB, gate.accountId);
  if (!result.ok) {
    return json(result.status, {
      ok: false, code: result.code,
      partyCount: gate.identity.partyCount + 1,
    });
  }
  return json(200, {
    ok: true, already: result.already, entrant: result.entrant, party: result.party,
    partyCount: gate.identity.partyCount + 1,
  });
}

async function partyRead(url, env) {
  const id = url.searchParams.get('id');
  const zone = url.searchParams.get('zone');
  if (id) {
    const view = await getParty(env.DB, id, Date.now());
    if (!view.ok) return json(view.status, { ok: false, code: view.code });
    return json(200, view);
  }
  if (zone) {
    const parties = await listPartiesForZone(env.DB, zone);
    return json(200, { ok: true, zone, parties });
  }
  return json(400, { ok: false, code: 'invalid-request' });
}

async function partyStream(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const identity = await getIdentity(env.DB, accountId);
  return json(200, {
    ok: true, accountId,
    partyCount: identity ? identity.partyCount : 0,
  });
}

// --- WO-402: federation --------------------------------------
// Travel documents and their landings (spec 8.2/8.3).
// Attest is a player act on the '<account>:travel'
// stream; arrive and defederate are document acts (the
// home operator's envelope + the player's arrival
// envelope; the operator's own signed switch) verified
// in federation.js; peers + standing are plain reads.

async function travelStreamGate(request, env, expectedKind) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return { error: json(400, { ok: false, code: 'invalid-json' }) };
  }
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return { error: json(400, { ok: false, code: shape.code }) };
  const accountId = envelope.author;
  const identity = await getIdentity(env.DB, accountId);
  const idCheck = await verifyNoterIdentity(envelope, identity);
  if (!idCheck.ok) return { error: json(idCheck.status, { ok: false, code: idCheck.code }) };
  if (envelope.kind !== expectedKind) {
    return { error: json(400, { ok: false, code: 'invalid-noter-envelope' }) };
  }
  const streamKey = `${accountId}:travel`;
  const vv = checkVersionVector(envelope, streamKey, identity.travelCount + 1);
  if (!vv.ok) return { error: json(vv.status, { ok: false, code: vv.code }) };
  return { envelope, accountId, identity };
}

async function federationAttest(request, env) {
  const gate = await travelStreamGate(request, env, 'travel-attest');
  if (gate.error) return gate.error;
  const nowMs = Date.now();
  const nowS = Math.floor(nowMs / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await issueAttestation(
    env.DB, env, operatorConfig(env), gate.accountId, gate.identity,
    gate.envelope.content, nowMs,
  );
  await bumpTravelCount(env.DB, gate.accountId);
  if (!result.ok) {
    return json(result.status, {
      ok: false, code: result.code, detail: result.detail || null,
      travelCount: gate.identity.travelCount + 1,
    });
  }
  return json(200, {
    ok: true, attestation: result.attestation,
    travelCount: gate.identity.travelCount + 1,
  });
}

async function federationArrive(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const result = await honourArrival(
    env.DB, env, operatorConfig(env), body, Date.now(),
  );
  if (!result.ok) return json(result.status, { ok: false, code: result.code, via: result.via || null });
  return json(200, {
    ok: true, already: result.already, arrival: result.arrival,
    standing: result.standing, carried: result.carried,
  });
}

async function federationDefederate(request, env) {
  let envelope;
  try {
    envelope = await request.json();
  } catch {
    return json(400, { ok: false, code: 'invalid-json' });
  }
  const result = await defederate(env.DB, env, operatorConfig(env), envelope, Date.now());
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  return json(200, {
    ok: true, peerBlock: result.peerBlock,
    revokeCarried: result.revokeCarried, revoked: result.revoked,
  });
}

async function federationPeers(url, env) {
  const peers = await peersView(env.DB, operatorConfig(env));
  return json(200, { ok: true, blockId: operatorConfig(env).blockId, peers });
}

async function federationStanding(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const home = url.searchParams.get('home');
  const standing = await standingFor(env.DB, accountId, home);
  if (!standing) return json(404, { ok: false, code: 'no-arrival' });
  return json(200, { ok: true, ...standing });
}

async function federationStream(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const identity = await getIdentity(env.DB, accountId);
  return json(200, {
    ok: true, accountId,
    travelCount: identity ? identity.travelCount : 0,
  });
}

// WO-303: a gift is a signed act on the GIVER's store
// stream (the receiver's ledger grows without their
// stream moving — entitlement entries are not
// vv-ordered, and the receiver's own next store act
// resyncs from the entitlements read as usual).
async function storeGift(request, env) {
  const gate = await storeStreamGate(request, env, 'store-gift');
  if (gate.error) return gate.error;
  const nowS = Math.floor(Date.now() / 1000);
  const rate = await checkRateLimit(env.DB, gate.accountId, rateConfig(env), nowS);
  if (rate.limited) return json(429, { ok: false, code: 'rate-limited' });
  const result = await giftEntitlement(
    env.DB, gate.accountId, gate.envelope.content, storeDials(env), nowS,
  );
  if (!result.ok) return json(result.status, { ok: false, code: result.code });
  await bumpStoreCount(env.DB, gate.accountId);
  return json(200, {
    ok: true, already: result.already, giftRef: result.giftRef,
    entry: result.entry, receiverEntry: result.receiverEntry,
    owned: result.owned, bonuses: result.bonuses, giverOwned: result.giverOwned,
    storeCount: gate.identity.storeCount + 1,
  });
}

async function identityKey(url, env) {
  const accountId = url.searchParams.get('account');
  if (!accountId) return json(400, { ok: false, code: 'invalid-request' });
  const key = await getIdentityKey(env.DB, accountId);
  if (!key) return json(404, { ok: false, code: 'identity-unregistered' });
  return json(200, { ok: true, ...key });
}

async function stainsForZone(url, env) {
  const zone = url.searchParams.get('zone');
  if (!zone) return json(400, { ok: false, code: 'invalid-request' });
  const stains = await listStains(env.DB, zone);
  return json(200, { ok: true, zone, stains, cap: stainCap(env) });
}

async function stainReplay(url, env) {
  const ref = url.searchParams.get('ref');
  if (!ref) return json(400, { ok: false, code: 'invalid-request' });
  const log = await getReplay(env.DB, ref);
  if (!log) return json(404, { ok: false, code: 'unknown-replay' });
  if (!verifyLog(log)) return json(500, { ok: false, code: 'stored-replay-broken' });
  return json(200, { ok: true, replayRef: ref, replayLog: log });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      // The client transport sends content-type on every call, so browsers
      // preflight even reads. Without a 2xx OPTIONS answer no request lands.
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'access-control-allow-origin': '*',
            'access-control-allow-headers': 'content-type',
            'access-control-allow-methods': 'GET,POST,OPTIONS',
            'access-control-max-age': '600',
          },
        });
      }
      if (request.method === 'GET' && url.pathname === '/health') {
        return json(200, { ok: true, service: 'skidz-governor' });
      }
      // WO-401: the block introduces itself — identity,
      // operator public key, its own peer view, dials.
      if (request.method === 'GET' && url.pathname === '/v1/block') {
        return json(200, blockView(operatorConfig(env)));
      }
      // WO-301: zone realtime — the connect (WebSocket
      // upgrade) and state (snapshot read) routes forward
      // to the zone's Durable Object. Reads happen only
      // while answering a request (G2). Without the ZONE
      // binding the routes refuse honestly.
      const zoneMatch = url.pathname.match(/^\/v1\/zones\/([a-z0-9_][a-z0-9_-]*)\/(connect|state)$/);
      if (zoneMatch && (request.method === 'GET')) {
        if (!env.ZONE) return json(503, { ok: false, code: 'zone-net-unavailable' });
        const stub = env.ZONE.get(env.ZONE.idFromName(zoneMatch[1]));
        return await stub.fetch(request);
      }
      if (request.method === 'POST' && url.pathname === '/v1/propose') {
        return await propose(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/register') {
        return await register(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/sync') {
        return await syncBatch(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/totals') {
        return await totals(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/chains') {
        return await chains(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/stains') {
        return await stainSubmit(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/stains/touch') {
        return await stainTouch(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/stains') {
        return await stainsForZone(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/stains/replay') {
        return await stainReplay(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/notes') {
        return await noteSubmit(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/notes/rate') {
        return await noteRate(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/notes') {
        return await notesForZone(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/notes/grants') {
        return await noteGrants(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/notes/grants/claim') {
        return await noteGrantClaim(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/identity') {
        return await identityKey(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/papers') {
        return await paperPublish(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/papers/carry') {
        return await pressCarry(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/boxes') {
        return await boxForZone(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/papers') {
        return await papersRead(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/walls') {
        return await wallSubmit(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/walls/buff') {
        return await wallBuff(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/walls') {
        return await wallsRead(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/letters') {
        return await lettersRead(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/walls/grants') {
        return await wallGrantsRead(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/walls/grants/claim') {
        return await wallGrantClaim(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/cognition') {
        return await cognitionCall(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/store/catalog') {
        return await storeCatalog(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/store/entitlements') {
        return await storeEntitlements(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/store/grant') {
        return await storeGrant(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/store/revoke') {
        return await storeRevoke(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/store/purchase') {
        return await storePurchase(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/store/gift') {
        return await storeGift(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/party/create') {
        return await partyCreate(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/party/enter') {
        return await partyEnter(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/party') {
        return await partyRead(url, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/federation/attest') {
        return await federationAttest(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/federation/arrive') {
        return await federationArrive(request, env);
      }
      if (request.method === 'POST' && url.pathname === '/v1/federation/defederate') {
        return await federationDefederate(request, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/federation/peers') {
        return await federationPeers(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/federation/standing') {
        return await federationStanding(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/federation/stream') {
        return await federationStream(url, env);
      }
      if (request.method === 'GET' && url.pathname === '/v1/party/stream') {
        return await partyStream(url, env);
      }
      return json(404, { ok: false, code: 'no-route' });
    } catch (err) {
      return json(500, { ok: false, code: 'internal', message: String(err && err.message || err) });
    }
  },
};
