// Headless acceptance test — WO-403 SYNDICATION
// (Lane B, Wave 12, Unit 3; spec 5.6, dev plan WO-403).
// Two real Worker instances bridged by a fetch router:
// a paper born on GASTOWN (a foreign block) is carried
// to the FLAGSHIP and stocks in the flagship's boxes,
// labelled carried — republication under the AUTHOR's
// key, with the flagship operator's endorsement recorded
// and verified by the flagship's own papers client.
//
//  - before the flagship operator enables carry for the
//    peer, the carry refuses ('carry-not-enabled'): the
//    dial is the operator's act, not a default;
//  - after enabling: the flagship server fetches the
//    paper + the author's key pin from gastown's own
//    reads, verifies the envelope end to end, endorses
//    with its operator key, and stocks the paper in the
//    carry zone labelled carried;
//  - the flagship papers client verifies BOTH signatures
//    (author's, against the source pin; operator's,
//    against the flagship's published key) before the
//    paper displays; a forged endorsement is withheld;
//  - a source record tampered after publication refuses
//    at carry time on its content hash; a paper the
//    source does not hold refuses 'source-unreachable';
//  - re-carrying is idempotent.
// Run: node tools/wo403_syndication_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { keyIdFor } from '../backend/src/noter.js';
import { operatorConfig, signAsBlock } from '../backend/src/operator.js';
import { createMemoryStorage } from '../client/js/replay.js';
import { generateIdentity } from '../client/js/systems/sync.js';
import {
  createPapersClient, verifyCarriedRecord, buildManifest,
} from '../client/js/systems/papers.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const clone = (v) => JSON.parse(JSON.stringify(v));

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

const flagPeers = (carry) => [{
  blockId: 'gastown', name: 'Gastown', baseUrl: GAST,
  operatorKeyId: gastOp.keyId, operatorPublicKey: gastOp.publicKey,
  trustWeight: 1, enabled: true, carry,
}];
function blockEnv(db, op, peers, extra = {}) {
  return {
    DB: db,
    BLOCK_ID: op.blockId, BLOCK_NAME: op.blockId,
    OPERATOR_KEY_ID: op.keyId, OPERATOR_PUBLIC_KEY: op.publicKey,
    OPERATOR_PRIVATE_KEY_JWK: JSON.stringify(op.privateJwk),
    FEDERATION_PEERS: JSON.stringify(peers),
    ...extra,
  };
}
const gastDb = new FakeD1();
const flagDb = new FakeD1();
const gastEnv = blockEnv(gastDb, gastOp, [], { PRESS_FLAGSHIP_ZONES: 'steam-clock' });
const flagEnv = blockEnv(flagDb, flagOp, flagPeers(false));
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
// The server-side fetch bridge: when the flagship worker
// fetches the source block, route it to the gastown
// worker instance (production uses the real network).
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const text = String(url);
  for (const base of [FLAG, GAST]) {
    if (text.startsWith(base)) {
      const req = new Request(text, { method: init.method || 'GET', headers: init.headers });
      return worker.fetch(req, envFor(base));
    }
  }
  return realFetch(url, init);
};

// --- a paper is born on gastown --------------------------------
const { identity: author } = await generateIdentity();
await transportFor(GAST)('/v1/register', {
  method: 'POST',
  body: { accountId: author.accountId, keyId: author.keyId, publicKey: author.publicKey },
});
const gastownPapers = createPapersClient({
  identity: author, transport: transportFor(GAST), storage: createMemoryStorage(),
});
const payHook = () => {};
const manifest1 = buildManifest(author, {
  masthead: 'GASTOWN GAZETTE', issueNo: 1,
  pages: [{ heading: 'STEAM CLOCK STILL STEAMS', body: 'Witnesses confirm the clock steamed again at noon. The block remains unbothered.' }],
  zoneDistribution: ['steam-clock'], publishedAt: '2026-11-23T12:00:00.000Z',
});
const filed = await gastownPapers.publish(manifest1, { homeZone: 'steam-clock', pay: payHook });
ok(filed.ok && filed.published, 'setup: the issue publishes on gastown');
const paperId = filed.paper.id;
ok(typeof paperId === 'string' && paperId.startsWith('p_'), `setup: paper id ${paperId}`);

// --- the carry dial is the operator's act -----------------------
const { identity: carrier } = await generateIdentity();
await transportFor(FLAG)('/v1/register', {
  method: 'POST',
  body: { accountId: carrier.accountId, keyId: carrier.keyId, publicKey: carrier.publicKey },
});
const flagshipPapers = createPapersClient({
  identity: carrier, transport: transportFor(FLAG), storage: createMemoryStorage(),
});
const refused = await flagshipPapers.carry({
  sourceBlock: 'gastown', paperId, zone: 'main-hastings',
});
ok(!refused.ok && refused.code === 'carry-not-enabled',
  'the flagship refuses the carry until its operator enables it for the peer');

flagEnv.FEDERATION_PEERS = JSON.stringify(flagPeers(true));
const carriedRes = await flagshipPapers.carry({
  sourceBlock: 'gastown', paperId, zone: 'main-hastings',
});
ok(carriedRes.ok && !carriedRes.already, 'carry: the flagship endorses and stocks the foreign paper');
ok(carriedRes.carry.endorsement.kind === 'paper-endorsement'
  && carriedRes.carry.endorsement.author === 'flagship'
  && carriedRes.carry.endorsement.content.paperId === paperId,
'carry: the endorsement is the flagship operator\'s signed act naming the paper');

const box = await transportFor(FLAG)('/v1/boxes?zone=main-hastings', { method: 'GET' });
const entry = (box.body.papers || []).find(p => p.carried);
ok(!!entry && entry.carried.fromBlock === 'gastown'
  && entry.sourcePaperId === paperId && entry.id.startsWith('car_')
  && entry.authorKey && entry.authorKey.keyId === author.keyId,
'box: the paper stocks in the flagship box labelled carried, under the author\'s key');

const opened = await flagshipPapers.openBox('main-hastings');
ok(opened.ok && opened.row.some(p => p.id === entry.id) && opened.withheld === 0,
  'client: the flagship reader verifies author signature + operator endorsement and displays it');
const taken = await flagshipPapers.takePaper(entry.id);
ok(taken.ok && taken.paper.masthead === 'GASTOWN GAZETTE',
  'client: the carried paper takes into the notebook whole');

const again = await flagshipPapers.carry({
  sourceBlock: 'gastown', paperId, zone: 'main-hastings',
});
ok(again.ok && again.already, 'carry: re-carrying the same paper changes nothing');

// --- forgery battery ----------------------------------------------
const wrongOp = await operatorKeys('flagship');
const forgedEndorsement = await signAsBlock(
  operatorConfig({ ...flagEnv, OPERATOR_KEY_ID: wrongOp.keyId, OPERATOR_PUBLIC_KEY: wrongOp.publicKey }),
  await globalThis.crypto.subtle.importKey('jwk', wrongOp.privateJwk, { name: 'Ed25519' }, false, ['sign']),
  { kind: 'paper-endorsement', position: 1, content: clone(entry.carried.endorsement.content), nowMs: Date.now() },
);
const forgedEntry = clone(entry);
forgedEntry.carried = { ...entry.carried, endorsement: forgedEndorsement };
const blockInfo = await flagshipPapers.blockInfo();
const forgedVerdict = await verifyCarriedRecord(forgedEntry, blockInfo);
ok(!forgedVerdict.ok, 'client: an endorsement from a non-operator key is withheld');

const missing = await flagshipPapers.carry({
  sourceBlock: 'gastown', paperId: 'p_0000000000000000', zone: 'main-hastings',
});
ok(!missing.ok && missing.code === 'source-unreachable',
  'carry: a paper the source block does not hold refuses (source-unreachable)');

// Tamper with the source record after publication: the
// flagship must refuse the doctored body on its hash.
const manifest2 = buildManifest(author, {
  masthead: 'GASTOWN GAZETTE', issueNo: 2,
  pages: [{ heading: 'SECOND ISSUE', body: 'Nothing happened. It was great.' }],
  zoneDistribution: ['steam-clock'], publishedAt: '2026-11-23T13:00:00.000Z',
});
const filed2 = await gastownPapers.publish(manifest2, { homeZone: 'steam-clock', pay: payHook });
const paper2 = filed2.paper.id;
const row = gastDb.papers.get(paper2);
const tampered = JSON.parse(row.envelope);
tampered.content.manifest.pages[0].body = 'DOCTORED BODY';
row.envelope = JSON.stringify(tampered);
const tamperedCarry = await flagshipPapers.carry({
  sourceBlock: 'gastown', paperId: paper2, zone: 'main-hastings',
});
ok(!tamperedCarry.ok && tamperedCarry.code === 'content-hash-mismatch',
  'carry: a source record doctored after publication refuses on its content hash');

globalThis.fetch = realFetch;
console.log(`WO-403 DONE: ${checks} checks`);
