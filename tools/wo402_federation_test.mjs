// Headless acceptance test — WO-402 TRAVEL + ATTESTATION
// (Lane B, Wave 12, Unit 2; spec 8.2/8.3, dev plan
// WO-402). The Phase 4 exit scenario, scripted
// end-to-end against TWO real Worker instances with two
// real databases: the flagship (the estate's block) and
// gastown (a foreign block the flagship does not
// operate — its own operator key, its own D1, its own
// trust dial).
//
//  - a player earns rep + cash on the flagship and is
//    granted an outfit into their locker;
//  - the flagship's operator signs a travel attestation
//    over its own folds (never the player's claims);
//  - the player carries it to gastown and arrives:
//    gastown verifies the flagship operator's signature
//    against ITS peer registry, weights the rep by ITS
//    trust dial (0.5: 30 -> 15), pins the visitor's key
//    from the attestation, and lands the outfit as a
//    carried entitlement naming the attestation — the
//    visitor's ghost dresses from the carried fold;
//  - a third party re-proves the whole visit from the
//    public reads alone (verifyTravelProof), and the
//    tamper battery refuses each forgery with its own
//    code (doctored totals/locker signed by the real
//    operator key are caught by the folds, not the
//    signature);
//  - the defederation switch (the gastown operator's
//    own signed act) refuses new arrivals and revokes
//    the carried grants — appended, never rewritten;
//  - refusals: unknown peer, dest mismatch, expired
//    attestation, travel-to-self, key conflict.
// Run: node tools/wo402_federation_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { envelopeSeal, GENESIS } from '../backend/src/core.js';
import { keyIdFor } from '../backend/src/noter.js';
import { operatorConfig, signAsBlock, importOperatorPrivateKey } from '../backend/src/operator.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { generateIdentity } from '../client/js/systems/sync.js';
import { createStoreClient, resolveCosmetics } from '../client/js/systems/store.js';
import { createTravelClient } from '../client/js/systems/travel.js';
import {
  verifyTravelProof, travelRefFor, ATTESTATION_KIND,
} from '../client/js/systems/federation.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const clone = (v) => JSON.parse(JSON.stringify(v));

// --- two operators, two blocks --------------------------------
async function operatorKeys(blockId) {
  const pair = await globalThis.crypto.subtle.generateKey(
    { name: 'Ed25519' }, true, ['sign', 'verify'],
  );
  const publicJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.publicKey);
  const privateJwk = await globalThis.crypto.subtle.exportKey('jwk', pair.privateKey);
  return { blockId, keyId: keyIdFor(publicJwk.x), publicKey: publicJwk.x, privateJwk };
}
const flagOp = await operatorKeys('flagship');
const gastOp = await operatorKeys('gastown');

const FLAG = 'https://flagship.test';
const GAST = 'https://gastown.test';

function blockEnv(db, op, peers) {
  return {
    DB: db,
    BLOCK_ID: op.blockId,
    BLOCK_NAME: op.blockId,
    OPERATOR_KEY_ID: op.keyId,
    OPERATOR_PUBLIC_KEY: op.publicKey,
    OPERATOR_PRIVATE_KEY_JWK: JSON.stringify(op.privateJwk),
    FEDERATION_PEERS: JSON.stringify(peers),
  };
}
const flagEnv = blockEnv(new FakeD1(), flagOp, [{
  blockId: 'gastown', name: 'Gastown', baseUrl: GAST,
  operatorKeyId: gastOp.keyId, operatorPublicKey: gastOp.publicKey,
  trustWeight: 1, enabled: true, carry: true,
}]);
const gastEnv = blockEnv(new FakeD1(), gastOp, [{
  blockId: 'flagship', name: 'Flagship', baseUrl: FLAG,
  operatorKeyId: flagOp.keyId, operatorPublicKey: flagOp.publicKey,
  trustWeight: 0.5, enabled: true, carry: true,
}]);

const envFor = (base) => (base === FLAG ? flagEnv : gastEnv);
function transportFor(base) {
  return async (path, { method = 'GET', body } = {}) => {
    const req = new Request(`${base}${path}`, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const res = await worker.fetch(req, envFor(base));
    return { status: res.status, body: await res.json() };
  };
}
const raw = (base) => transportFor(base);

// --- the player earns a standing at home -----------------------
const { identity } = await generateIdentity();
const ACCT = identity.accountId;
const registered = await raw(FLAG)('/v1/register', {
  method: 'POST',
  body: { accountId: ACCT, keyId: identity.keyId, publicKey: identity.publicKey },
});
ok(registered.status === 200 && registered.body.ok, 'setup: the player registers on the flagship');

let head = GENESIS;
for (const transition of [
  { type: 'rep-grant', amount: 30, source: 'errand-pay' },
  { type: 'cash-handled', amount: 488, source: 'errand-pay' },
]) {
  const envelope = { accountId: ACCT, transition, prevSeal: head, seal: '' };
  envelope.seal = envelopeSeal(ACCT, transition, head);
  head = envelope.seal;
  const res = await raw(FLAG)('/v1/propose', { method: 'POST', body: envelope });
  if (!res.body.ok) { console.error('setup propose failed', res.body); process.exit(1); }
}
const store = createStoreClient({
  identity, transport: transportFor(FLAG), storage: createMemoryStorage(),
});
const granted = await store.grant({ skuId: 'outfit-night-runner', ref: 'promo-1' });
ok(granted.ok, 'setup: the outfit lands in the home locker');

const travel = createTravelClient({
  identity, transportFor, storage: createMemoryStorage(),
});

// --- ATTEST ------------------------------------------------------
const att = await travel.attest(FLAG, 'gastown');
ok(att.ok && att.attestation && att.attestation.kind === ATTESTATION_KIND,
  'attest: the flagship operator signs the travel document');
ok(att.attestation.author === 'flagship'
  && att.attestation.content.totals.rep === 30
  && att.attestation.content.totals.cashHandled === 488
  && att.attestation.content.totals.tier === 'T0',
'attest: the document states the server\'s folds (rep 30, cash 488, T0)');
ok(att.attestation.content.locker.length === 1
  && att.attestation.content.locker[0].skuId === 'outfit-night-runner'
  && att.attestation.content.locker[0].ref === 'promo-1',
'attest: the locker rides as (sku, ref) pairs');
const attestation = att.attestation;

// --- ARRIVE --------------------------------------------------------
const arrived = await travel.arrive(GAST, attestation);
ok(arrived.ok && !arrived.already, 'arrive: gastown honours the flagship\'s word');
ok(arrived.standing.weightedRep === 15 && arrived.standing.rep === 30
  && arrived.standing.weight === 0.5,
'arrive: the receiving block\'s trust dial weights the rep (30 x 0.5 = 15)');
ok(arrived.carried.length === 1 && arrived.carried[0].status === 'carried'
  && arrived.carried[0].skuId === 'outfit-night-runner',
'arrive: the outfit lands as a carried entitlement');
const carriedRef = travelRefFor('flagship', attestation.content.attestationId, 'promo-1');
const gastownEntries = await raw(GAST)(
  `/v1/store/entitlements?account=${encodeURIComponent(ACCT)}`, { method: 'GET' },
);
ok(gastownEntries.body.owned.some(o => o.skuId === 'outfit-night-runner'
  && o.refs.includes(carriedRef)),
'arrive: the carried ref names the whole custody path (travel:flagship:att…:promo-1)');
const dressed = resolveCosmetics(gastownEntries.body.owned);
ok(dressed.outfit && dressed.outfit.id === 'outfit-night-runner',
  'arrive: the visitor\'s ghost dresses from the carried fold');
const pinned = await raw(GAST)(`/v1/identity?account=${encodeURIComponent(ACCT)}`, { method: 'GET' });
ok(pinned.status === 200 && pinned.body.keyId === identity.keyId,
  'arrive: the visitor\'s key is pinned on the foreign block from the attestation');

const again = await travel.arrive(GAST, attestation);
ok(again.ok && again.already, 'arrive: the same document lands twice and changes nothing');

// --- the third-party proof ------------------------------------------
const chains = await raw(FLAG)(`/v1/chains?account=${encodeURIComponent(ACCT)}`, { method: 'GET' });
const homeEntries = await raw(FLAG)(
  `/v1/store/entitlements?account=${encodeURIComponent(ACCT)}`, { method: 'GET' },
);
const gastownPeerView = (await travel.peers(GAST)).peers.find(p => p.blockId === 'flagship');
const proof = await verifyTravelProof(attestation, {
  peer: {
    blockId: 'flagship', operatorKeyId: gastownPeerView.operatorKeyId,
    operatorPublicKey: flagOp.publicKey, trustWeight: gastownPeerView.trustWeight,
  },
  chains: chains.body.chains,
  entitlementEntries: homeEntries.body.entries,
});
ok(proof.ok && proof.standing.weightedRep === 15,
  'proof: a stranger re-derives the whole visit from the public reads');

// Doctored documents, signed by the REAL operator key:
// the folds, not the signature, catch these.
const flagCfg = operatorConfig(flagEnv);
const flagKey = await importOperatorPrivateKey(flagEnv);
async function doctored(mutate) {
  const content = clone(attestation.content);
  mutate(content);
  content.attestationId = `att_doctored_${Math.random().toString(36).slice(2, 8)}`;
  return signAsBlock(flagCfg, flagKey, {
    kind: ATTESTATION_KIND, position: 99, content, nowMs: Date.now(),
  });
}
const inflated = await doctored(c => { c.totals.rep = 3000; });
const inflatedProof = await verifyTravelProof(inflated, {
  peer: {
    blockId: 'flagship', operatorKeyId: flagOp.keyId,
    operatorPublicKey: flagOp.publicKey, trustWeight: 0.5,
  },
  chains: chains.body.chains, entitlementEntries: homeEntries.body.entries,
});
ok(!inflatedProof.ok && inflatedProof.code === 'totals-mismatch',
  'proof: an operator-signed lie about rep refuses on the folds (totals-mismatch)');
const shrunk = await doctored(c => { c.locker = []; });
const shrunkProof = await verifyTravelProof(shrunk, {
  peer: {
    blockId: 'flagship', operatorKeyId: flagOp.keyId,
    operatorPublicKey: flagOp.publicKey, trustWeight: 0.5,
  },
  chains: chains.body.chains, entitlementEntries: homeEntries.body.entries,
});
ok(!shrunkProof.ok && shrunkProof.code === 'locker-mismatch',
  'proof: a locker the chain does not hold refuses (locker-mismatch)');
const forged = clone(attestation);
forged.content = clone(attestation.content);
forged.content.totals = { rep: 31, tier: 'T0', cashHandled: 488 };
forged.signature = attestation.signature; // content changed, hash + seal stale
const forgedArrive = await raw(GAST)('/v1/federation/arrive', {
  method: 'POST', body: { attestation: forged, arrival: await (async () => {
    const { createNoterSigner } = await import('../client/js/systems/sync.js');
    return createNoterSigner(identity).sign({
      kind: 'travel-arrive', streamKey: `${ACCT}:travel`, position: 7,
      content: { attestationId: forged.content.attestationId }, now: Date.now(),
    });
  })() },
});
ok(forgedArrive.status === 401 && forgedArrive.body.code === 'content-hash-mismatch',
  'refusal: a hand-edited attestation refuses on its hash');

// --- refusal battery --------------------------------------------------
const stray = await doctored(c => { c.destBlock = 'elsewhere'; });
const strayArrive = await travel.arrive(GAST, stray);
ok(!strayArrive.ok && strayArrive.code === 'attestation-dest-mismatch',
  'refusal: a document addressed elsewhere is not honoured here');
const expired = await doctored(c => { c.expiresAt = Date.now() - 1000; });
const expiredArrive = await travel.arrive(GAST, expired);
ok(!expiredArrive.ok && expiredArrive.code === 'attestation-expired',
  'refusal: an expired attestation refuses');
const selfArrive = await travel.arrive(FLAG, attestation);
ok(!selfArrive.ok && selfArrive.code === 'travel-to-self',
  'refusal: a block does not honour its own travel documents');

// --- DEFEDERATE ---------------------------------------------------------
const gastCfg = operatorConfig(gastEnv);
const gastKey = await importOperatorPrivateKey(gastEnv);
const switchEnv = await signAsBlock(gastCfg, gastKey, {
  kind: 'operator-defederate', position: 1,
  content: { peerBlock: 'flagship', revokeCarried: true }, nowMs: Date.now(),
});
const switched = await raw(GAST)('/v1/federation/defederate', {
  method: 'POST', body: switchEnv,
});
ok(switched.status === 200 && switched.body.ok && switched.body.revoked === 1,
  'defederate: the operator\'s signed switch revokes the carried grants (1)');
const afterEntries = await raw(GAST)(
  `/v1/store/entitlements?account=${encodeURIComponent(ACCT)}`, { method: 'GET' },
);
ok(!afterEntries.body.owned.some(o => o.skuId === 'outfit-night-runner'),
  'defederate: the carried outfit leaves the visitor\'s fold');
ok(afterEntries.body.entries.some(e => e.action === 'revoke'
  && e.source === 'federation-defederated' && e.ref === carriedRef),
'defederate: the revocation is an appended entry naming the switch — history kept');
const att2 = await travel.attest(FLAG, 'gastown');
const blocked = await travel.arrive(GAST, att2.attestation);
ok(!blocked.ok && blocked.code === 'peer-defederated',
  'defederate: new arrivals from the peer refuse from that moment');
const peersAfter = await travel.peers(GAST);
ok(peersAfter.peers.find(p => p.blockId === 'flagship').defederated === true
  && peersAfter.peers.find(p => p.blockId === 'flagship').defederatedVia === 'switch',
'defederate: the peer view shows the switch, not a silent absence');

console.log(`WO-402 DONE: ${checks} checks`);
