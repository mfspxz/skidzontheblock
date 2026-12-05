// Live smoke — WO-403 SYNDICATION (Lane B, Wave 12,
// Unit 3) against PRODUCTION: a test identity publishes
// an issue of the SMOKE GAZETTE on gastown
// (skidz-block-gastown), a second identity carries it to
// the flagship (skidz-governor), and the flagship's box
// for main-hastings serves it labelled carried — verified
// end to end by the flagship's own papers client (author
// signature against the gastown pin + the flagship
// operator's endorsement). The paper is a smoke artifact
// and stays on both blocks' books as one.
// Run: node tools/wo403_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import {
  generateIdentity, fetchTransport,
} from '../client/js/systems/sync.js';
import {
  createPapersClient, buildManifest,
} from '../client/js/systems/papers.js';

const FLAG = 'https://skidz-governor.cutecity.workers.dev';
const GAST = 'https://skidz-block-gastown.cutecity.workers.dev';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const { identity: author } = await generateIdentity();
console.log('  smoke author (gastown):', author.accountId);
const regA = await fetchTransport(GAST)('/v1/register', {
  method: 'POST',
  body: { accountId: author.accountId, keyId: author.keyId, publicKey: author.publicKey },
});
ok(regA.status === 200 && regA.body.ok, 'the author registers on production gastown');

const gastownPapers = createPapersClient({
  identity: author, transport: fetchTransport(GAST), storage: createMemoryStorage(),
});
const manifest = buildManifest(author, {
  masthead: 'SMOKE GAZETTE', issueNo: 1,
  pages: [{ heading: 'SYNDICATION SMOKE', body: 'This issue was born on the gastown block and carried to the flagship under its author\'s key. If you are reading it in a flagship box, federation works.' }],
  zoneDistribution: ['steam-clock'], publishedAt: new Date().toISOString(),
});
const filed = await gastownPapers.publish(manifest, { homeZone: 'steam-clock', pay: () => {} });
ok(filed.ok && filed.published, 'the issue publishes on production gastown');
const paperId = filed.paper.id;
console.log('  smoke paper:', paperId);

const { identity: carrier } = await generateIdentity();
console.log('  smoke carrier (flagship):', carrier.accountId);
const regC = await fetchTransport(FLAG)('/v1/register', {
  method: 'POST',
  body: { accountId: carrier.accountId, keyId: carrier.keyId, publicKey: carrier.publicKey },
});
ok(regC.status === 200 && regC.body.ok, 'the carrier registers on production flagship');

const flagshipPapers = createPapersClient({
  identity: carrier, transport: fetchTransport(FLAG), storage: createMemoryStorage(),
});
const carried = await flagshipPapers.carry({
  sourceBlock: 'gastown', paperId, zone: 'main-hastings',
});
ok(carried.ok && carried.carry.endorsement.author === 'flagship',
  'the flagship operator endorses the carry');

const box = await fetchTransport(FLAG)('/v1/boxes?zone=main-hastings', { method: 'GET' });
const entry = (box.body.papers || []).find(p => p.carried && p.sourcePaperId === paperId);
ok(!!entry && entry.carried.fromBlock === 'gastown',
  'the flagship box for main-hastings lists it labelled carried from gastown');

const opened = await flagshipPapers.openBox('main-hastings');
ok(opened.ok && opened.row.some(p => p.id === entry.id),
  'the flagship papers client verifies (author key + endorsement) and displays it');

console.log(`WO-403 LIVE SMOKE DONE: ${checks} checks; paper ${paperId}; carry ${entry.id}`);
