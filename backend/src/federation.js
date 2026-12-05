// WO-402 — federation, server side (spec 8.2/8.3, dev
// plan WO-402). Three acts and a switch:
//
//   ATTEST  — a player asks their home block to state
//             what its books fold for them. The block
//             folds the governor chains + the entitlement
//             ledger from its own storage (claimed state
//             is never read), and its operator key signs
//             the statement as a travel attestation.
//   ARRIVE  — a foreign block honours the document: the
//             home operator's signature verifies against
//             the receiving block's peer registry, the
//             player's own signature on the arrival
//             envelope proves the key the attestation
//             names, the rep is weighted by the
//             RECEIVING block's trust dial, and the
//             locker lands as carried entitlements on
//             the receiving block's own ledger (travel:
//             refs naming the attestation — the visit is
//             re-verifiable from public reads alone).
//   STAND   — the arrival record: raw attested figures,
//             the weight applied, the weighted standing,
//             and the carried locker as it now stands.
//   DEFEDERATE — the operator's signed switch (spec
//             8.3): a local act, no centre. Config can
//             defederate too (peer enabled:false); either
//             suffices. With revokeCarried, every carried
//             grant the peer's players hold here is
//             revoked by appended entries — history is
//             never rewritten, defederation is a new fact.
//
// Reads happen only while answering a request (G2).

import {
  SQL, loadAccount, hydrateGovernor, getIdentity, registerIdentity,
} from './core.js';
import { verifyNoterIdentity } from './noter.js';
import {
  peerById, importOperatorPrivateKey, signAsBlock, operatorDocId,
} from './operator.js';
import {
  entitlementsFor, grantEntitlement, revokeEntitlement, storeDials,
} from './store.js';
import { ENTITLEMENT_GENESIS } from '../../client/js/systems/store-catalog.js';
import {
  FEDERATION_DIALS, ATTESTATION_KIND, weightedStanding, travelRefFor,
  verifyOperatorDocument,
} from '../../client/js/systems/federation.js';

function ttlS(env) {
  const n = Number.parseInt(env.FEDERATION_ATTESTATION_TTL_S ?? '', 10);
  return Number.isSafeInteger(n) && n > 0 ? n : FEDERATION_DIALS.attestationTtlS;
}

export async function isDefederated(db, cfg, blockId) {
  const peer = peerById(cfg, blockId);
  if (!peer) return { known: false, defederated: true };
  if (!peer.enabled) return { known: true, defederated: true, via: 'config' };
  const row = await db.prepare(SQL.defederationGet).bind(blockId).first();
  if (row) return { known: true, defederated: true, via: 'switch' };
  return { known: true, defederated: false };
}

// --- ATTEST ---------------------------------------------------
// content (the player's request): { destBlock } — a block
// id, or '*' for any peer. The response is the signed
// attestation envelope itself.
export async function issueAttestation(db, env, cfg, accountId, identity, content, nowMs) {
  if (!cfg.operator) return { ok: false, status: 503, code: 'operator-not-configured' };
  const privateKey = await importOperatorPrivateKey(env);
  if (!privateKey) return { ok: false, status: 503, code: 'operator-not-configured' };
  const destBlock = content && typeof content.destBlock === 'string' && content.destBlock
    ? content.destBlock : '*';
  const stored = await loadAccount(db, accountId);
  if (!stored) return { ok: false, status: 404, code: 'unknown-account' };
  const gov = hydrateGovernor(stored);
  const chainCheck = gov.verifyChain();
  if (!chainCheck.ok) {
    return { ok: false, status: 500, code: 'stored-chain-broken', detail: chainCheck.code };
  }
  const totals = gov.totals();
  const view = await entitlementsFor(db, accountId);
  if (!view.ok) return view;
  const locker = view.owned.flatMap(o => o.refs.map(ref => ({ skuId: o.skuId, ref })));
  const entitlementHead = view.entries.length
    ? view.entries[view.entries.length - 1].seal : ENTITLEMENT_GENESIS;
  const headOf = (chain) => (chain.length ? chain[chain.length - 1].seal : 'GENESIS');
  const issuedAt = nowMs;
  const expiresAt = nowMs + ttlS(env) * 1000;
  const attestationId = operatorDocId('att', { accountId, issuedAt, destBlock });
  const attested = {
    attestationId,
    accountId,
    keyId: identity.keyId,
    publicKey: identity.publicKey,
    homeBlock: cfg.blockId,
    destBlock,
    totals: { rep: totals.rep, tier: totals.tier, cashHandled: totals.cashHandled },
    archivedLives: stored.archivedLives,
    locker,
    entitlementHead,
    governorHeads: {
      account: headOf(stored.accountReceipts),
      life: headOf(stored.lifeReceipts),
    },
    issuedAt,
    expiresAt,
  };
  const countRow = await db.prepare(SQL.attestationCount).first();
  const envelope = await signAsBlock(cfg, privateKey, {
    kind: ATTESTATION_KIND,
    position: (countRow ? countRow.n : 0) + 1,
    content: attested,
    nowMs,
  });
  await db.prepare(SQL.attestationInsert).bind(
    attestationId, accountId, destBlock, JSON.stringify(envelope),
    issuedAt, expiresAt, Math.floor(nowMs / 1000),
  ).run();
  return { ok: true, attestation: envelope };
}

// --- ARRIVE -----------------------------------------------------
// body: { attestation, arrival } — the home operator's
// document + the player's own signed arrival envelope
// (kind 'travel-arrive', content { attestationId }).
export async function honourArrival(db, env, cfg, body, nowMs) {
  if (!body || typeof body !== 'object' || !body.attestation || !body.arrival) {
    return { ok: false, status: 400, code: 'invalid-arrival' };
  }
  const { attestation, arrival } = body;
  const homeBlock = attestation && attestation.content
    ? attestation.content.homeBlock : null;
  if (typeof homeBlock !== 'string' || !homeBlock) {
    return { ok: false, status: 400, code: 'invalid-noter-envelope' };
  }
  if (homeBlock === cfg.blockId) {
    return { ok: false, status: 422, code: 'travel-to-self' };
  }
  const peer = peerById(cfg, homeBlock);
  if (!peer) return { ok: false, status: 403, code: 'peer-unknown' };
  const fed = await isDefederated(db, cfg, homeBlock);
  if (fed.defederated) {
    return { ok: false, status: 403, code: 'peer-defederated', via: fed.via || 'config' };
  }
  const doc = await verifyOperatorDocument(attestation, {
    blockId: peer.blockId,
    operatorKeyId: peer.operatorKeyId,
    operatorPublicKey: peer.operatorPublicKey,
    kind: ATTESTATION_KIND,
    nowMs,
  });
  if (!doc.ok) {
    const status = doc.code === 'attestation-expired' ? 422 : 401;
    return { ok: false, status, code: doc.code };
  }
  const content = doc.content;
  if (content.destBlock !== '*' && content.destBlock !== cfg.blockId) {
    return { ok: false, status: 403, code: 'attestation-dest-mismatch' };
  }
  // The player proves the key the attestation names by
  // signing the arrival with it. The identity the
  // receiving block pins comes FROM the attestation —
  // first-seen pinning backed by the home operator's
  // countersignature, which is the attestation's job.
  const claimed = {
    accountId: content.accountId, keyId: content.keyId, publicKey: content.publicKey,
  };
  const idCheck = await verifyNoterIdentity(arrival, claimed);
  if (!idCheck.ok) return { ok: false, status: idCheck.status, code: idCheck.code };
  if (arrival.kind !== 'travel-arrive'
    || !arrival.content || arrival.content.attestationId !== content.attestationId) {
    return { ok: false, status: 400, code: 'invalid-noter-envelope' };
  }
  const nowS = Math.floor(nowMs / 1000);
  const existing = await db.prepare(SQL.arrivalByAttestation)
    .bind(content.attestationId).first();
  if (existing) {
    const view = await entitlementsFor(db, content.accountId);
    return {
      ok: true, already: true,
      arrival: rowToArrival(existing),
      standing: standingOf(existing),
      carried: view.ok ? carriedOf(view, content) : [],
    };
  }
  // Pin the visitor's identity locally (or honour the
  // pin that stands — a different key for the same
  // account is a conflict, never an overwrite).
  let identity = await getIdentity(db, content.accountId);
  if (!identity) {
    const reg = await registerIdentity(
      db, content.accountId, content.keyId, content.publicKey, nowS,
    );
    if (!reg.ok) return { ok: false, status: 409, code: reg.code };
    identity = reg.identity;
  } else if (identity.keyId !== content.keyId) {
    return { ok: false, status: 409, code: 'identity-key-conflict' };
  }
  // The locker lands as carried entitlements on THIS
  // block's ledger, one grant per attested item, under
  // travel: refs. SKUs this block does not carry are
  // skipped and named (SKU participation is the
  // receiving operator's dial, spec 8.1).
  const dials = storeDials(env);
  const carried = [];
  for (const item of content.locker || []) {
    const ref = travelRefFor(homeBlock, content.attestationId, item.ref);
    const granted = await grantEntitlement(db, content.accountId, {
      skuId: item.skuId, source: FEDERATION_DIALS.carrySource, ref,
    }, dials, nowS);
    if (!granted.ok && granted.code === 'unknown-sku') {
      carried.push({ skuId: item.skuId, ref, status: 'skipped-unknown-sku' });
    } else if (!granted.ok) {
      carried.push({ skuId: item.skuId, ref, status: `refused:${granted.code}` });
    } else {
      carried.push({
        skuId: item.skuId, ref, status: granted.already ? 'already' : 'carried',
      });
    }
  }
  const standing = weightedStanding(content.totals, peer.trustWeight);
  const arrivalId = operatorDocId('arr', { attestationId: content.attestationId });
  const lockerJson = JSON.stringify(carried);
  await db.prepare(SQL.arrivalInsert).bind(
    arrivalId, content.attestationId, content.accountId, homeBlock,
    content.totals.rep, standing.weightedRep, standing.weight,
    lockerJson, nowMs, nowS,
  ).run();
  const row = await db.prepare(SQL.arrivalByAttestation).bind(content.attestationId).first();
  return { ok: true, already: false, arrival: rowToArrival(row), standing, carried };
}

function rowToArrival(row) {
  return {
    arrivalId: row.arrival_id,
    attestationId: row.attestation_id,
    accountId: row.account_id,
    homeBlock: row.home_block,
    rawRep: row.raw_rep,
    weightedRep: row.weighted_rep,
    weight: row.weight,
    locker: JSON.parse(row.locker),
    arrivedAt: row.arrived_at,
  };
}

function standingOf(row) {
  return {
    rep: row.raw_rep, weightedRep: row.weighted_rep, weight: row.weight,
  };
}

function carriedOf(view, content) {
  return (content.locker || []).map(item => ({
    skuId: item.skuId,
    ref: travelRefFor(content.homeBlock, content.attestationId, item.ref),
    status: view.owned.some(o => o.skuId === item.skuId
      && o.refs.includes(travelRefFor(content.homeBlock, content.attestationId, item.ref)))
      ? 'carried' : 'not-held',
  }));
}

export async function standingFor(db, accountId, homeBlock) {
  const { results } = await db.prepare(SQL.arrivalsForAccount).bind(accountId).all();
  const rows = (results || []).filter(r => !homeBlock || r.home_block === homeBlock);
  if (!rows.length) return null;
  const latest = rowToArrival(rows[0]);
  const view = await entitlementsFor(db, accountId);
  return {
    ...latest,
    standing: standingOf(rows[0]),
    carriedNow: view.ok
      ? view.entries
        .filter(e => e.source === FEDERATION_DIALS.carrySource
          || e.source === FEDERATION_DIALS.defederatedSource)
        .map(e => ({
          skuId: e.skuId, action: e.action, source: e.source, ref: e.ref,
        }))
      : [],
    owned: view.ok ? view.owned : [],
  };
}

// --- DEFEDERATE -------------------------------------------------
// The envelope is signed by THIS block's operator key
// (author == this block, verified against this block's
// own published key): the switch is an operator act, not
// a player act and not a config file edit. content:
// { peerBlock, revokeCarried }.
export async function defederate(db, env, cfg, envelope, nowMs) {
  if (!cfg.operator) return { ok: false, status: 503, code: 'operator-not-configured' };
  const doc = await verifyOperatorDocument(envelope, {
    blockId: cfg.blockId,
    operatorKeyId: cfg.operator.keyId,
    operatorPublicKey: cfg.operator.publicKey,
    kind: 'operator-defederate',
    nowMs,
  });
  if (!doc.ok) return { ok: false, status: 401, code: doc.code };
  const { peerBlock, revokeCarried } = doc.content || {};
  if (typeof peerBlock !== 'string' || !peerBlock || peerBlock === cfg.blockId) {
    return { ok: false, status: 400, code: 'invalid-defederation' };
  }
  const nowS = Math.floor(nowMs / 1000);
  await db.prepare(SQL.defederationInsert).bind(
    peerBlock, revokeCarried ? 1 : 0, JSON.stringify(envelope), nowS,
  ).run();
  let revoked = 0;
  if (revokeCarried) {
    // Every carried grant this peer's players hold here
    // is revoked by an appended entry naming the switch.
    const arrivals = await allArrivalsFrom(db, peerBlock);
    for (const arrival of arrivals) {
      const view = await entitlementsFor(db, arrival.account_id);
      if (!view.ok) continue;
      for (const entry of view.entries) {
        if (entry.action !== 'grant' || entry.source !== FEDERATION_DIALS.carrySource) continue;
        if (!entry.ref.startsWith(`travel:${peerBlock}:`)) continue;
        const held = view.owned.some(o => o.skuId === entry.skuId && o.refs.includes(entry.ref));
        if (!held) continue;
        const res = await revokeEntitlement(db, arrival.account_id, {
          skuId: entry.skuId, source: FEDERATION_DIALS.defederatedSource, ref: entry.ref,
        }, nowS);
        if (res.ok && !res.already) revoked += 1;
      }
    }
  }
  return { ok: true, peerBlock, revokeCarried: !!revokeCarried, revoked };
}

async function allArrivalsFrom(db, homeBlock) {
  // arrivalsForAccount is per-account; the defederation
  // sweep needs every arrival from one home block. The
  // arrivals table is small (one row per honoured
  // attestation); read via the account index is not
  // available, so the sweep goes through the dedicated
  // statement the SQL map carries for it.
  const { results } = await db.prepare(SQL.arrivalsAll).all();
  return (results || []).filter(r => r.home_block === homeBlock);
}

export async function peersView(db, cfg) {
  const { results } = await db.prepare(SQL.defederationsAll).all();
  const switched = new Set((results || []).map(r => r.peer_block));
  return cfg.peers.map(p => ({
    blockId: p.blockId,
    name: p.name,
    baseUrl: p.baseUrl,
    operatorKeyId: p.operatorKeyId,
    trustWeight: p.trustWeight,
    enabled: p.enabled && !switched.has(p.blockId),
    defederated: !p.enabled || switched.has(p.blockId),
    defederatedVia: switched.has(p.blockId) ? 'switch' : (!p.enabled ? 'config' : null),
    carry: p.carry,
  }));
}
