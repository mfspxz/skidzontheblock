// WO-402 — FEDERATION, shared module (spec 8.2, dev plan
// WO-402). Travel is a document, not a session: the home
// block's operator signs an ATTESTATION — a Noter
// envelope authored by the block itself — stating what
// its own books fold for one player: identity (account +
// pinned key), reputation and tier as folded totals, the
// locker as (sku, ref) pairs under the entitlement
// chain's head seal, and the governor chain heads the
// folds were taken from. The player carries the document
// to a foreign block; the foreign block verifies the
// home operator's signature against its own peer
// registry, weights the rep by ITS trust dial (spec 8.2:
// reputation travels as signed attestations, weighted by
// the receiving block), and records the locker as
// carried entitlements on its own ledger — entries
// naming the attestation, so the visit is re-verifiable
// end-to-end by anyone holding the public reads.
//
// Nothing here moves value between chains: the home
// governor's receipts stay home. What travels is a
// signed claim ABOUT them, plus the heads a third party
// re-folds them from (verifyTravelProof — the exit
// scenario's proof, runnable by any stranger).
//
// Defederation (spec 8.3) is a local act: a block stops
// honouring a peer's documents — by config, or by its
// operator's signed switch — and may revoke the carried
// grants that peer's players hold. History is never
// rewritten; defederation is a new fact.

import { contentHash } from './sync.js';
import { createGovernor } from './governor.js';

// The canonical form + base64url helpers, byte-identical
// to the copies in sync.js / governor.js / noter.js (the
// client idiom: each module carries its own; the seals
// interlock because the algorithm is one).
function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function b64urlToBytes(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  let bin;
  try {
    bin = atob(padded);
  } catch {
    return null;
  }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
import {
  verifyEntitlementChain, foldEntitlements, ENTITLEMENT_GENESIS,
} from './store-catalog.js';

export const FEDERATION_DIALS = Object.freeze({
  // How long a home block's word stands abroad. The
  // issuing block's operator may override by env
  // (FEDERATION_ATTESTATION_TTL_S); the shape is here.
  attestationTtlS: 86400,
  carrySource: 'federation-carry',
  defederatedSource: 'federation-defederated',
});

export const ATTESTATION_KIND = 'travel-attestation';
export const ENDORSEMENT_KIND = 'paper-endorsement';
const GENESIS = 'GENESIS';

// The ref a carried locker item lives under on the
// receiving block's chain: it names the whole custody
// path (home block, attestation, the ref held at home),
// the WO-303 gift-ref discipline applied to travel.
export function travelRefFor(homeBlock, attestationId, homeRef) {
  return `travel:${homeBlock}:${attestationId}:${homeRef}`;
}

// The receiving block's trust dial applied to an
// attested standing. Rep is weighted (floored — a block
// never rounds a stranger's rep UP); tier and cash are
// facts and travel unscaled, labelled with the weight
// that produced the standing.
export function weightedStanding(totals, weight) {
  const w = Number.isFinite(weight) ? Math.min(Math.max(weight, 0), 1) : 0;
  return {
    rep: totals.rep,
    weightedRep: Math.floor(totals.rep * w),
    tier: totals.tier,
    cashHandled: totals.cashHandled,
    weight: w,
  };
}

async function verifyEnvelopeSignature(envelope, publicKeyX) {
  const sigBytes = b64urlToBytes(envelope.signature);
  if (!sigBytes || sigBytes.length !== 64) return false;
  let key;
  try {
    key = await globalThis.crypto.subtle.importKey(
      'jwk', { kty: 'OKP', crv: 'Ed25519', x: publicKeyX, ext: true },
      { name: 'Ed25519' }, false, ['verify'],
    );
  } catch {
    return false;
  }
  const { signature, ...unsigned } = envelope;
  void signature;
  try {
    return await globalThis.crypto.subtle.verify(
      'Ed25519', key, sigBytes, new TextEncoder().encode(canonical(unsigned)),
    );
  } catch {
    return false;
  }
}

// Verify an operator-signed document (attestation or
// endorsement) against a peer registry entry
// { blockId, operatorKeyId, operatorPublicKey } — or
// against the block's own published identity, for a
// defederation switch. Codes mirror the Noter layer's.
export async function verifyOperatorDocument(envelope, {
  blockId, operatorKeyId, operatorPublicKey, kind, nowMs = Date.now(),
}) {
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) {
    return { ok: false, code: 'invalid-noter-envelope' };
  }
  if (envelope.envelope !== 'noter-federation/1' || envelope.kind !== kind) {
    return { ok: false, code: 'invalid-noter-envelope' };
  }
  if (envelope.author !== blockId) return { ok: false, code: 'operator-mismatch' };
  if (envelope.author_key_id !== operatorKeyId) {
    return { ok: false, code: 'identity-key-mismatch' };
  }
  if (envelope.content_hash !== contentHash(envelope.content)) {
    return { ok: false, code: 'content-hash-mismatch' };
  }
  const valid = await verifyEnvelopeSignature(envelope, operatorPublicKey);
  if (!valid) return { ok: false, code: 'identity-signature-mismatch' };
  const content = envelope.content;
  if (kind === ATTESTATION_KIND) {
    if (!content || content.homeBlock !== blockId) {
      return { ok: false, code: 'attestation-home-mismatch' };
    }
    if (typeof content.expiresAt !== 'number' || content.expiresAt <= nowMs) {
      return { ok: false, code: 'attestation-expired' };
    }
  }
  return { ok: true, content };
}

// --- the third-party proof ---------------------------------
// Given the attestation and the HOME block's public
// reads (the /v1/chains shape + the entitlement entries
// shape), re-derive every claim: the operator signature,
// the governor folds (rep from the account chain; tier +
// cashHandled from the life chain — the governor itself
// does the folding, hydrated from the served chains),
// both chain heads, and the entitlement chain (seals
// audit; the attested locker is exactly the folded owned
// set; the head seal matches). A claim that does not
// re-derive refuses with its own code.

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export async function verifyTravelProof(attestation, {
  peer, chains, entitlementEntries, nowMs = Date.now(),
}) {
  const doc = await verifyOperatorDocument(attestation, {
    blockId: peer.blockId,
    operatorKeyId: peer.operatorKeyId,
    operatorPublicKey: peer.operatorPublicKey,
    kind: ATTESTATION_KIND,
    nowMs,
  });
  if (!doc.ok) return doc;
  const content = doc.content;
  if (!chains || !Array.isArray(chains.account) || !Array.isArray(chains.life)) {
    return { ok: false, code: 'chain-missing' };
  }
  const gov = createGovernor();
  gov.liveChain('account').push(...clone(chains.account));
  gov.liveChain('life').push(...clone(chains.life));
  const audit = gov.verifyChain();
  if (!audit.ok) return { ok: false, code: 'chain-audit-failed', detail: audit.code };
  const totals = gov.totals();
  if (totals.rep !== content.totals.rep
    || totals.tier !== content.totals.tier
    || totals.cashHandled !== content.totals.cashHandled) {
    return {
      ok: false, code: 'totals-mismatch',
      expected: { rep: totals.rep, tier: totals.tier, cashHandled: totals.cashHandled },
    };
  }
  const headOf = (chain) => (chain.length ? chain[chain.length - 1].seal : GENESIS);
  if (headOf(chains.account) !== content.governorHeads.account
    || headOf(chains.life) !== content.governorHeads.life) {
    return { ok: false, code: 'chain-head-mismatch' };
  }
  const entries = entitlementEntries || [];
  const chainCheck = verifyEntitlementChain(entries);
  if (!chainCheck.ok) {
    return { ok: false, code: 'entitlement-chain-broken', detail: chainCheck.code };
  }
  const head = entries.length ? entries[entries.length - 1].seal : ENTITLEMENT_GENESIS;
  if (head !== content.entitlementHead) {
    return { ok: false, code: 'entitlement-head-mismatch' };
  }
  const owned = foldEntitlements(entries);
  const ownedPairs = owned
    .flatMap(o => o.refs.map(ref => `${o.skuId}|${ref}`))
    .sort();
  const attestedPairs = (content.locker || [])
    .map(item => `${item.skuId}|${item.ref}`)
    .sort();
  if (JSON.stringify(ownedPairs) !== JSON.stringify(attestedPairs)) {
    return { ok: false, code: 'locker-mismatch', expected: ownedPairs };
  }
  return {
    ok: true,
    standing: weightedStanding(content.totals, peer.trustWeight),
    totals: content.totals,
  };
}

export default FEDERATION_DIALS;
