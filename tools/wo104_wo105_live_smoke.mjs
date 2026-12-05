// Live smoke — WO-104 NOTES + WO-105 PAPERS (Lane B,
// Wave 6). Drives the REAL client modules against the
// deployed skidz-governor Worker. The smoke zone is a
// dedicated non-game zone ('smoke-test-zone') so no smoke
// note or paper ever stocks a real box; the smoke paper's
// masthead is 'SMOKE TEST PRESS'.
// Run: node tools/wo104_wo105_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { generateIdentity, createSyncClient } from '../client/js/systems/sync.js';
import { createNotesClient } from '../client/js/systems/notes.js';
import { buildManifest, createPapersClient } from '../client/js/systems/papers.js';

const BASE = 'https://skidz-governor.cutecity.workers.dev';
const ZONE = 'smoke-test-zone';
let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const transport = async (path, { method = 'GET', body } = {}) => {
  const init = { method, headers: { 'content-type': 'application/json' } };
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, init);
  return { status: res.status, body: await res.json() };
};

console.log('WO-104/105 live smoke:');
{
  const health = await transport('/health');
  ok(health.status === 200 && health.body.ok === true, 'health 200');
}

const a = (await generateIdentity()).identity;
const b = (await generateIdentity()).identity;
for (const id of [a, b]) {
  const res = await transport('/v1/register', {
    method: 'POST',
    body: { accountId: id.accountId, keyId: id.keyId, publicKey: id.publicKey },
  });
  ok(res.status === 200 && res.body.ok, `registered ${id.accountId.slice(0, 13)}…`);
}
console.log('  smoke accounts:', a.accountId, b.accountId);

// WO-104: leave, read across accounts, rate, collect.
const notesA = createNotesClient({ identity: a, transport, storage: createMemoryStorage() });
const notesB = createNotesClient({ identity: b, transport, storage: createMemoryStorage() });
const left = await notesA.leaveNote({
  zone: ZONE, x: 100, y: 100, at: 1000, parts: ['beware', 'digger', 'at-night'],
});
ok(left.ok && left.published, `A leaves a note live (${left.note && left.note.text})`);
const seen = await notesB.fetchZone(ZONE);
const live = seen.pool.find(n => n.id === left.note.id);
ok(live && live.origin === 'server' && live.text === 'Beware digger at-night',
  "B reads A's note in B's world, flagged server");
const rated = await notesB.rate(left.note);
ok(rated.ok && rated.grantMinted === true, 'B rates it live; a grant mints');
const govA = createGovernor();
const syncA = createSyncClient({
  identity: a, governor: govA, transport, storage: createMemoryStorage(),
});
const collected = await notesA.collectRep(t => syncA.propose(t));
ok(collected.ok && collected.rep === 1, 'A collects the trickle: exactly +1 rep proposed');
const settled = await syncA.sync();
ok(settled.ok && !settled.diverged, "A's governor syncs the grant live");
const totals = await transport(`/v1/totals?account=${a.accountId}`);
ok(totals.body.totals.rep === 1 && totals.body.noteCount === 2,
  `server fold agrees: rep ${totals.body.totals.rep}, noteCount ${totals.body.noteCount}`);

// WO-105: publish, box, take.
const papersA = createPapersClient({ identity: a, transport, storage: createMemoryStorage() });
const papersB = createPapersClient({ identity: b, transport, storage: createMemoryStorage() });
const manifest = buildManifest(a, {
  masthead: 'SMOKE TEST PRESS', issueNo: 1,
  pages: [{ heading: 'SMOKE', body: 'This paper exists to prove the press works. It stocks nowhere real.' }],
  zoneDistribution: [], publishedAt: new Date().toISOString(),
});
const filed = await papersA.publish(manifest, { homeZone: ZONE });
ok(filed.ok && filed.published && filed.printCost === 7,
  `A publishes SMOKE TEST PRESS live (print cost ${filed.printCost})`);
console.log('  smoke paper:', filed.paper.id);
const box = await papersB.openBox(ZONE);
ok(box.ok && box.row.some(p => p.id === filed.paper.id), "the smoke-zone box stocks it for B, verified");
const took = await papersB.takePaper(filed.paper.id);
ok(took.ok && took.paper.pages[0].heading === 'SMOKE', 'B takes it into the notebook');
const gastown = await papersB.openBox('gastown');
ok(gastown.ok && !gastown.row.some(p => p.masthead === 'SMOKE TEST PRESS'),
  'no leakage: a real zone box does not stock the smoke paper');
const totalsAfter = await transport(`/v1/totals?account=${a.accountId}`);
ok(totalsAfter.body.paperCount === 1, `server totals carry paperCount ${totalsAfter.body.paperCount}`);
console.log('  smoke note:', left.note.id);

console.log(`LIVE SMOKE DONE: ${checks} checks`);
if (process.exitCode) console.error('LIVE SMOKE FAILURES PRESENT');
