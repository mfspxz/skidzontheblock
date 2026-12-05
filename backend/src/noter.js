// WO-102 — the Noter envelope layer, server side.
//
// The wire form of the estate's federation envelope
// (noter-federation/1, fixed by Noter and demonstrated in
// tools/estate-demo/sample-issue-envelope.json):
//
//   { envelope: 'noter-federation/1', kind, author,
//     author_key_id, version_vector, timestamp,
//     content_hash_alg, content_hash, content, signature }
//
// The demo envelope carried a detached wsign signature
// because it was a file artifact; on the wire the signature
// rides in-band. Identity is a real Ed25519 keypair
// (WebCrypto, available in Workers and in the client): the
// WO-101 envelope seal proved integrity + ordering; this
// layer proves WHOSE chain it is. Verification order is
// deliberate and the codes are distinct, so a forged
// envelope never masquerades as a merely stale one:
//
//   shape            -> invalid-noter-envelope   (400)
//   content hash     -> content-hash-mismatch    (401)
//   no pinned key    -> identity-unregistered    (403)
//   wrong key id     -> identity-key-mismatch    (401)
//   no signature     -> identity-signature-missing (401)
//   bad signature    -> identity-signature-mismatch (401)
//   version vector   -> version-vector-gap       (409)
//   (then the WO-101 envelope/governor codes apply)
//
// content_hash_alg names the hash actually used: the chain
// seal family the whole codebase runs on (cyrb53-chain —
// governor.js/core.js sealFor). It swaps together with the
// receipt seals when ref-hash-seal lands (spec 6.2).

import { canonical, sealFor } from './core.js';

export const NOTER_ENVELOPE = 'noter-federation/1';
export const CONTENT_HASH_ALG = 'cyrb53-chain';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function contentHash(content) {
  return sealFor(canonical(content));
}

// The key id is a fingerprint of the public key material
// itself, so a key_id can never be pointed at a key it does
// not name. Same 16-hex shape as the estate's wsign key ids.
export function keyIdFor(publicKeyX) {
  return sealFor(canonical({ kty: 'OKP', crv: 'Ed25519', x: publicKeyX }));
}

export function signingPayload(envelope) {
  const { signature, ...unsigned } = envelope;
  return canonical(unsigned);
}

// --- base64url (JWK 'x' and the signature encoding) ---------

export function b64urlToBytes(text) {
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

export function bytesToB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// --- verification --------------------------------------------

export function checkNoterShape(envelope) {
  if (!isPlainObject(envelope)) return { ok: false, code: 'invalid-noter-envelope' };
  if (envelope.envelope !== NOTER_ENVELOPE) return { ok: false, code: 'invalid-noter-envelope' };
  if (typeof envelope.kind !== 'string' || !envelope.kind) return { ok: false, code: 'invalid-noter-envelope' };
  if (typeof envelope.author !== 'string' || !envelope.author) return { ok: false, code: 'invalid-noter-envelope' };
  if (typeof envelope.author_key_id !== 'string' || !envelope.author_key_id) return { ok: false, code: 'invalid-noter-envelope' };
  if (!isPlainObject(envelope.version_vector)) return { ok: false, code: 'invalid-noter-envelope' };
  if (typeof envelope.timestamp !== 'string' || Number.isNaN(Date.parse(envelope.timestamp))) {
    return { ok: false, code: 'invalid-noter-envelope' };
  }
  if (envelope.content_hash_alg !== CONTENT_HASH_ALG) return { ok: false, code: 'invalid-noter-envelope' };
  if (typeof envelope.content_hash !== 'string') return { ok: false, code: 'invalid-noter-envelope' };
  if (!('content' in envelope)) return { ok: false, code: 'invalid-noter-envelope' };
  return { ok: true };
}

export async function verifyNoterSignature(envelope, publicKeyX) {
  if (typeof envelope.signature !== 'string' || !envelope.signature) {
    return { ok: false, code: 'identity-signature-missing' };
  }
  const sigBytes = b64urlToBytes(envelope.signature);
  if (!sigBytes || sigBytes.length !== 64) return { ok: false, code: 'identity-signature-mismatch' };
  let key;
  try {
    key = await globalThis.crypto.subtle.importKey(
      'jwk',
      { kty: 'OKP', crv: 'Ed25519', x: publicKeyX, ext: true },
      { name: 'Ed25519' },
      false,
      ['verify'],
    );
  } catch {
    return { ok: false, code: 'identity-key-unusable' };
  }
  let valid = false;
  try {
    valid = await globalThis.crypto.subtle.verify(
      'Ed25519', key, sigBytes, new TextEncoder().encode(signingPayload(envelope)),
    );
  } catch {
    return { ok: false, code: 'identity-signature-mismatch' };
  }
  return valid ? { ok: true } : { ok: false, code: 'identity-signature-mismatch' };
}

// Full identity gate for one envelope against the account's
// pinned identity (or null). Everything except the version
// vector, which is stream state the caller checks.
export async function verifyNoterIdentity(envelope, identity) {
  const shape = checkNoterShape(envelope);
  if (!shape.ok) return { ok: false, status: 400, code: shape.code };
  if (envelope.content_hash !== contentHash(envelope.content)) {
    return { ok: false, status: 401, code: 'content-hash-mismatch' };
  }
  if (!identity) return { ok: false, status: 403, code: 'identity-unregistered' };
  if (envelope.author !== identity.accountId) {
    return { ok: false, status: 401, code: 'identity-key-mismatch' };
  }
  if (envelope.author_key_id !== identity.keyId) {
    return { ok: false, status: 401, code: 'identity-key-mismatch' };
  }
  const sig = await verifyNoterSignature(envelope, identity.publicKey);
  if (!sig.ok) return { ok: false, status: 401, code: sig.code };
  return { ok: true };
}

// The version vector names the author's position on ONE
// stream: vv[streamKey] must be exactly the next expected
// position (streams are 1-based: the first envelope an
// author ever sends on a stream carries position 1).
export function checkVersionVector(envelope, streamKey, expectedPosition) {
  const position = envelope.version_vector[streamKey];
  if (!Number.isSafeInteger(position) || position !== expectedPosition) {
    return { ok: false, status: 409, code: 'version-vector-gap' };
  }
  return { ok: true };
}
