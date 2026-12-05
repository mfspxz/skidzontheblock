// WO-401 — the OPERATOR surface (spec 8.1, dev plan
// WO-401). A block is run by an operator: a human with a
// zone server, their own twin data, and their own dials.
// This module is where the server side of that surface
// lives — the block's identity, its operator key, its
// federation peer registry, and the public view a
// stranger's client reads to learn whose block it is
// talking to (GET /v1/block).
//
// Doctrine (spec 8.1 + the sovereign-tenants ruling): the
// protocol ships NO presets. Every value here is supplied
// by the operator through config (Worker vars / secrets);
// the code carries shapes and refusal codes, never the
// flagship's choices. A block's peer list is its OWN view
// of the network — itself and its neighbours. Nothing
// here (or anywhere) assembles the whole network's shape;
// the only desk that sees that is the principal's, and it
// is not a wire surface.
//
// The operator key is an Ed25519 keypair the operator
// generates with the kit (tools/operator_keygen.mjs). The
// public half is plain config (OPERATOR_PUBLIC_KEY /
// OPERATOR_KEY_ID); the private half is a Worker SECRET
// (OPERATOR_PRIVATE_KEY_JWK — the full JWK, d included),
// set with the kit's set-secret step and never committed,
// never logged, never served. The block signs two kinds
// of documents with it: travel attestations (WO-402) and
// paper endorsements (WO-403), both as Noter envelopes
// authored by the block itself.

import { canonical, sealFor } from './core.js';
import {
  NOTER_ENVELOPE, CONTENT_HASH_ALG, contentHash, keyIdFor,
  b64urlToBytes, bytesToB64url,
} from './noter.js';
import { pressDials } from './press.js';
import { rateConfig } from './core.js';

export const OPERATOR_STREAM_SUFFIX = ':operator';

function parsePeers(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return { peers: [], error: null };
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { peers: [], error: 'federation-peers-invalid-json' };
  }
  if (!Array.isArray(parsed)) return { peers: [], error: 'federation-peers-invalid-json' };
  const peers = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object') continue;
    if (typeof entry.blockId !== 'string' || !entry.blockId) continue;
    if (typeof entry.operatorPublicKey !== 'string' || !entry.operatorPublicKey) continue;
    peers.push({
      blockId: entry.blockId,
      name: typeof entry.name === 'string' ? entry.name : entry.blockId,
      baseUrl: typeof entry.baseUrl === 'string' ? entry.baseUrl.replace(/\/+$/, '') : '',
      operatorKeyId: typeof entry.operatorKeyId === 'string'
        ? entry.operatorKeyId : keyIdFor(entry.operatorPublicKey),
      operatorPublicKey: entry.operatorPublicKey,
      // Trust is the RECEIVING block's dial (spec 8.2):
      // how much of a peer's attested rep stands here.
      // Supplied by the operator; absent means the peer
      // is known but not trusted at all (weight 0), never
      // silently trusted in full.
      trustWeight: Number.isFinite(entry.trustWeight)
        ? Math.min(Math.max(entry.trustWeight, 0), 1) : 0,
      enabled: entry.enabled !== false,
      carry: entry.carry === true,
    });
  }
  return { peers, error: null };
}

// The whole operator config, read from env once per
// request (Workers vars are request-scoped config).
export function operatorConfig(env) {
  const publicKey = typeof env.OPERATOR_PUBLIC_KEY === 'string' && env.OPERATOR_PUBLIC_KEY
    ? env.OPERATOR_PUBLIC_KEY : null;
  const keyId = publicKey
    ? (typeof env.OPERATOR_KEY_ID === 'string' && env.OPERATOR_KEY_ID
      ? env.OPERATOR_KEY_ID : keyIdFor(publicKey))
    : null;
  const { peers, error } = parsePeers(env.FEDERATION_PEERS);
  return {
    blockId: typeof env.BLOCK_ID === 'string' && env.BLOCK_ID ? env.BLOCK_ID : 'flagship',
    blockName: typeof env.BLOCK_NAME === 'string' && env.BLOCK_NAME
      ? env.BLOCK_NAME : 'SkidZ Flagship',
    operator: publicKey ? { keyId, publicKey } : null,
    peers,
    peersError: error,
    // The dials an operator sets for their own block
    // (spec 8.1): the server-enforced ones surface here;
    // the rest live in the client dial modules of the
    // operator's own build (the kit manual's dial table
    // maps every 8.1 dial to its home).
    dials: {
      flagshipZones: pressDials(env).flagshipZones,
      rateLimit: rateConfig(env),
    },
  };
}

export function peerById(cfg, blockId) {
  return cfg.peers.find(p => p.blockId === blockId) || null;
}

// The public face of the block (GET /v1/block): identity,
// the operator's public key, this block's own peer view
// (neighbours only — never a network map), and the dial
// summary a visitor's client needs. No secrets, no
// player data.
export function blockView(cfg) {
  return {
    ok: true,
    blockId: cfg.blockId,
    blockName: cfg.blockName,
    operator: cfg.operator,
    peers: cfg.peers.map(p => ({
      blockId: p.blockId,
      name: p.name,
      baseUrl: p.baseUrl,
      operatorKeyId: p.operatorKeyId,
      trustWeight: p.trustWeight,
      enabled: p.enabled,
      carry: p.carry,
    })),
    peersError: cfg.peersError,
    dials: cfg.dials,
  };
}

// --- operator signing --------------------------------------
// The private key rides in a secret as a full JWK. Import
// is per call (Workers cache nothing across requests for
// us; the import is cheap and statelessness is worth more
// than the microseconds).

export async function importOperatorPrivateKey(env) {
  const raw = typeof env.OPERATOR_PRIVATE_KEY_JWK === 'string'
    ? env.OPERATOR_PRIVATE_KEY_JWK : '';
  if (!raw) return null;
  let jwk;
  try {
    jwk = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!jwk || jwk.kty !== 'OKP' || jwk.crv !== 'Ed25519' || !jwk.x || !jwk.d) return null;
  try {
    return await globalThis.crypto.subtle.importKey(
      'jwk', { kty: 'OKP', crv: 'Ed25519', x: jwk.x, d: jwk.d, ext: true },
      { name: 'Ed25519' }, false, ['sign'],
    );
  } catch {
    return null;
  }
}

// Sign a document as the block: a Noter envelope authored
// by the block id, on the block's operator stream. The
// position is supplied by the caller from its own ledger
// (attestations / carries are counted in D1), so the
// envelope's version vector names a real position in a
// real sequence the block can show.
export async function signAsBlock(cfg, privateKey, { kind, position, content, nowMs }) {
  const envelope = {
    envelope: NOTER_ENVELOPE,
    kind,
    author: cfg.blockId,
    author_key_id: cfg.operator.keyId,
    version_vector: { [`${cfg.blockId}${OPERATOR_STREAM_SUFFIX}`]: position },
    timestamp: new Date(nowMs).toISOString(),
    content_hash_alg: CONTENT_HASH_ALG,
    content_hash: contentHash(content),
    content,
  };
  const sig = await globalThis.crypto.subtle.sign(
    'Ed25519', privateKey, new TextEncoder().encode(canonical(envelope)),
  );
  envelope.signature = bytesToB64url(new Uint8Array(sig));
  return envelope;
}

export function operatorDocId(prefix, parts) {
  return `${prefix}_${sealFor(canonical(parts))}`;
}

export { b64urlToBytes, bytesToB64url };
