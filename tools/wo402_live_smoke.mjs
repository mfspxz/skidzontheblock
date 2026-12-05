// Live smoke — WO-402 TRAVEL + ATTESTATION (Lane B,
// Wave 12, Unit 2) against PRODUCTION: the flagship
// (skidz-governor) and gastown (skidz-block-gastown), a
// block the estate operates only as a test peer. The
// Phase 4 exit scenario with real clients over real
// HTTPS: a fresh player earns rep 30 + cash 488 on the
// flagship, is granted an outfit, attests, travels, and
// arrives at gastown — weighted standing 15 (the
// gastown operator's 0.5 trust dial), the outfit carried
// into the gastown locker. A third-party proof
// (verifyTravelProof) re-derives the visit from the two
// blocks' public reads. The defederation switch is NOT
// flipped here — production keeps the peer link; the
// switch is proven in the harness.
// Run: node tools/wo402_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, createSyncClient, fetchTransport,
} from '../client/js/systems/sync.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { createStoreClient } from '../client/js/systems/store.js';
import { createTravelClient } from '../client/js/systems/travel.js';
import { verifyTravelProof } from '../client/js/systems/federation.js';

const FLAG = 'https://skidz-governor.cutecity.workers.dev';
const GAST = 'https://skidz-block-gastown.cutecity.workers.dev';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const transportFor = (base) => fetchTransport(base);

const blockFlag = await (await fetch(`${FLAG}/v1/block`)).json();
const blockGast = await (await fetch(`${GAST}/v1/block`)).json();
ok(blockFlag.blockId === 'flagship' && blockGast.blockId === 'gastown',
  'both production blocks introduce themselves');

const { identity } = await generateIdentity();
const ACCT = identity.accountId;
console.log('  smoke account:', ACCT);

const reg = await fetchTransport(FLAG)('/v1/register', {
  method: 'POST',
  body: { accountId: ACCT, keyId: identity.keyId, publicKey: identity.publicKey },
});
ok(reg.status === 200 && reg.body.ok, 'the player registers on production flagship');

const sync = createSyncClient({
  identity, governor: createGovernor(),
  transport: fetchTransport(FLAG), storage: createMemoryStorage(),
});
const earn1 = await sync.propose({ type: 'rep-grant', amount: 30, source: 'errand-pay' });
const earn2 = await sync.propose({ type: 'cash-handled', amount: 488, source: 'errand-pay' });
const settled = await sync.sync();
ok(earn1.ok && earn2.ok && settled.ok !== false,
  'the player earns rep 30 + cash 488 through the live sync path');
const homeTotals = await fetchTransport(FLAG)(
  `/v1/totals?account=${encodeURIComponent(ACCT)}`, { method: 'GET' },
);
ok(homeTotals.body.totals.rep === 30 && homeTotals.body.totals.cashHandled === 488,
  'the server fold carries the earnings before the attestation is cut');

const store = createStoreClient({
  identity, transport: fetchTransport(FLAG), storage: createMemoryStorage(),
});
const granted = await store.grant({ skuId: 'outfit-night-runner', ref: 'wo402-smoke-1' });
ok(granted.ok, 'the outfit is granted into the home locker');

const travel = createTravelClient({
  identity, transportFor, storage: createMemoryStorage(),
});
const att = await travel.attest(FLAG, 'gastown');
ok(att.ok && att.attestation.content.totals.rep === 30,
  'the production flagship operator signs the attestation (rep 30)');

const arrived = await travel.arrive(GAST, att.attestation);
ok(arrived.ok && arrived.standing.weightedRep === 15,
  'production gastown honours it at its 0.5 trust weight (weighted rep 15)');
ok(arrived.carried.length === 1 && arrived.carried[0].status === 'carried',
  'the outfit is carried into the gastown locker');

const standing = await travel.standing(GAST, 'flagship');
ok(standing.ok && standing.weightedRep === 15 && standing.carriedNow.length === 1,
  'the standing read shows the visit and the carried locker');

const chains = await fetchTransport(FLAG)(
  `/v1/chains?account=${encodeURIComponent(ACCT)}`, { method: 'GET' },
);
const entries = await fetchTransport(FLAG)(
  `/v1/store/entitlements?account=${encodeURIComponent(ACCT)}`, { method: 'GET' },
);
const proof = await verifyTravelProof(att.attestation, {
  peer: {
    blockId: 'flagship',
    operatorKeyId: blockFlag.operator.keyId,
    operatorPublicKey: blockFlag.operator.publicKey,
    trustWeight: 0.5,
  },
  chains: chains.body.chains,
  entitlementEntries: entries.body.entries,
});
ok(proof.ok, 'verifyTravelProof re-derives the production visit from public reads');

console.log(`WO-402 LIVE SMOKE DONE: ${checks} checks; account ${ACCT}`);
