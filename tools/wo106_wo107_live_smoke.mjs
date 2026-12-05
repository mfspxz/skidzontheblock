// Live smoke — WO-106 THE WALLS + WO-107 NPC COGNITION
// (Lane B, Wave 7). NOT a harness test: drives the
// DEPLOYED Worker at skidz-governor.cutecity.workers.dev
// with the real client modules and real WebCrypto
// identities, the way the WO-102/103/104/105 smokes did.
// Two fresh accounts; A paints in the dedicated
// non-game zone 'smoke-test-zone' on a real registered
// surface; B sees it verified, covers it (A's letter
// fires live), buffs the cover; A's longevity rep
// settles through the sync path; then cognition serves
// state-appropriate lines through the live service and
// ignores a forged state claim.
// Run: node tools/wo106_wo107_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import { createGovernor } from '../client/js/systems/governor.js';
import { generateIdentity, createSyncClient } from '../client/js/systems/sync.js';
import { buildPiece, createWallsClient } from '../client/js/systems/walls.js';
import { createNpcExchange } from '../client/js/npc-exchange.js';
import { createCognitionClient } from '../client/js/systems/cognition.js';

const BASE = 'https://skidz-governor.cutecity.workers.dev';
const SURFACE = 'surf-b1006011153'; // a registered building surface (backend/src/surface-registry.js)
const ZONE = 'smoke-test-zone';
const now = Date.now();
const HOUR = 3600000;

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

async function transport(path, { method = 'GET', body } = {}) {
  const init = { method, headers: { 'content-type': 'application/json' } };
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, init);
  return { status: res.status, body: await res.json() };
}
async function makeAccount() {
  const made = await generateIdentity();
  const identity = made.identity;
  const reg = await transport('/v1/register', {
    method: 'POST',
    body: { accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey },
  });
  if (!reg.body.ok) throw new Error(`register failed: ${JSON.stringify(reg.body)}`);
  const storage = createMemoryStorage();
  const governor = createGovernor();
  const sync = createSyncClient({ identity, governor, transport, storage, now: () => now });
  const walls = createWallsClient({ identity, transport, storage, now: () => now });
  const cognition = createCognitionClient({
    identity, transport, exchange: createNpcExchange({ governor }),
    storage, now: () => now,
  });
  return { identity, storage, governor, sync, walls, cognition };
}

const health = await transport('/health');
ok(health.body.ok === true, 'live /health');

const A = await makeAccount();
const B = await makeAccount();
console.log(`smoke accounts: A=${A.identity.accountId} B=${B.identity.accountId}`);

console.log('WO-106 live:');
const piece = buildPiece({
  surfaceId: SURFACE, zone: ZONE,
  strokes: [
    { color: '#e927a9', points: [[100, 100], [300, 100], [300, 300], [100, 300], [100, 100]] },
    { color: '#f5e84a', points: [[120, 280], [280, 280]] },
  ],
  authorId: A.identity.accountId, at: now - 48 * HOUR, precipMm: 6, witnessed: true,
});
const filed = await A.walls.filePiece(piece);
ok(filed.ok && filed.filed, `A files a full face live (piece ${piece.id})`);
const seen = await B.walls.fetchZone(ZONE);
const seenPiece = seen.pool.find(p => p.id === piece.id);
ok(!!seenPiece && seenPiece.origin === 'server' && seen.withheld === 0,
  'B sees A\'s piece in the zone, verified against its author key');
const cover = buildPiece({
  surfaceId: SURFACE, zone: ZONE,
  strokes: [{ color: '#f1f0d8', points: [[50, 50], [350, 50], [350, 350], [50, 350], [50, 50]] }],
  authorId: B.identity.accountId, at: now, precipMm: 0,
});
const covered = await B.walls.filePiece(cover);
ok(covered.ok && covered.covered.includes(piece.id), 'B covers the face live');
const letters = await A.walls.letters();
ok(letters.ok && letters.letters.some(l => l.kind === 'piece-covered' && l.pieceId === piece.id),
  'the covered-author letter fires live');
const collected = await A.walls.collectRep(A.sync.propose);
ok(collected.ok && collected.rep === 10, 'A collects the capped longevity grant (48h)');
const settled = await A.sync.sync();
ok(settled.ok && settled.totals.rep === 10, 'the rep settles on A\'s live governor chain');
const buffed = await B.walls.buff({
  pieceId: cover.id, dawnKey: 'smoke-2026-11-23', by: 'crew-foreman', buffedAt: now,
});
ok(buffed.ok && buffed.piece.status === 'buffed', 'the buff crew takes the cover down live, on schedule');

console.log('WO-107 live:');
const vic = await A.cognition.serve('vic', { kind: 'offer', hour: 12 });
ok(vic && vic.servedBy === 'cognition' && vic.lineId === 'vic-standard',
  'Vic serves through the live cognition service');
ok(vic.receipt && vic.receipt.model === 'skidz-local-deterministic-1' && !!vic.receipt.seal,
  'the live cognition receipt binds the exact model');
ok(vic.state && vic.state.rep === 10, 'the served state is the server fold (rep 10 from the wall grant)');
const forged = await A.cognition.serve('vic', {
  kind: 'offer', hour: 12,
  claimedTotals: { rep: 99999, tier: 'T4', meters: { DEALERS: 100, OUTREACH: 0, SECURITY: 0, LAW: 0 } },
});
ok(forged.state.rep === 10 && forged.lineId === 'vic-standard',
  'a forged state claim buys nothing live — the fold rules');
const ana = await B.cognition.serve('ana', { kind: 'offer', hour: 12 });
ok(ana && ana.servedBy === 'cognition' && ana.cost > 0 && ana.budgetAfter < ana.budgetBefore,
  'a second account\'s NPC thinks and pays from its own budget');

console.log(`LIVE SMOKE DONE: ${checks} checks (accounts A=${A.identity.accountId} B=${B.identity.accountId}; pieces ${piece.id} covered by ${cover.id}, buffed)`);
