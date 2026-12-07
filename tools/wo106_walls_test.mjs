// Headless acceptance test — WO-106 THE WALLS
// (Lane B, Wave 7, Unit 1). Harness: node driving the
// Worker's real fetch handler against FakeD1, with the
// REAL client modules — the walls client, buff.js (the
// piece registry the wire shape comes from), the
// governor + WO-102 sync client (for the longevity
// settle).
//
// Proves (dev plan WO-106 acceptance + spec 5.4):
//  - paint a full building face: A files a signed stroke
//    set on a registered surface; another account sees
//    it, verified, in the zone + on the surface;
//  - the surface registry is the compiled world's:
//    the committed backend module has not drifted from
//    data/world.json, and an unregistered surface is
//    refused;
//  - the streaked version is what's signed: a piece
//    whose drips do not match its precipitation is a
//    forgery and is rejected; a post-signing edit fails
//    the content hash;
//  - cover: painting on an occupied surface without
//    covering strokes is refused; covering strokes end
//    the covered piece's life, fire the covered-author
//    letter, and mint its longevity grant;
//  - buff removes on the dial's schedule: the per-dawn
//    cap is enforced server-side, the next dawn opens
//    again, longevity on a buff mints too;
//  - longevity rep lands on the author's governor
//    chain through claim-then-propose + sync;
//  - filing is free for everyone: a T0 account files
//    with no tier read anywhere;
//  - offline: filing queues labelled and settles on
//    reconnect; a lying server's retouched piece is
//    withheld from the reader's pool.
// Run: node tools/wo106_walls_test.mjs
import { readFileSync } from 'node:fs';
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { WALL_DEFAULTS, wallDials } from '../backend/src/walls.js';
import { SURFACE_IDS, isRegisteredSurface } from '../backend/src/surface-registry.js';
import { buildSurfaceRegistrySource } from './surface_registry_gen.mjs';
import { createMemoryStorage } from '../client/js/replay.js';
import { BUFF_DIALS } from '../client/js/buff.js';
import { createGovernor } from '../client/js/systems/governor.js';
import {
  generateIdentity, createSyncClient, createNoterSigner,
} from '../client/js/systems/sync.js';
import {
  WALL_DIALS, buildPiece, createWallsClient,
} from '../client/js/systems/walls.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const T0 = 1700000000000;
const HOUR = 3600000;

function makeEnv(extra = {}) {
  return { DB: new FakeD1(), RATE_LIMIT_MAX: '1000', RATE_LIMIT_WINDOW_S: '60', ...extra };
}
function transportFor(env, link = { up: true }) {
  return async (path, { method = 'GET', body } = {}) => {
    if (!link.up) throw new Error('link down');
    const init = { method, headers: { 'content-type': 'application/json' } };
    if (body !== undefined) init.body = JSON.stringify(body);
    const res = await worker.fetch(new Request(`https://gov.test${path}`, init), env);
    return { status: res.status, body: await res.json() };
  };
}
async function register(env, identity) {
  const t = transportFor(env);
  return t('/v1/register', {
    method: 'POST',
    body: { accountId: identity.accountId, keyId: identity.keyId, publicKey: identity.publicKey },
  });
}
async function makeAccount(env, link) {
  const made = await generateIdentity();
  const identity = made.identity;
  await register(env, identity);
  const storage = createMemoryStorage();
  const transport = transportFor(env, link);
  const governor = createGovernor();
  const sync = createSyncClient({ identity, governor, transport, storage, now: () => T0 });
  const walls = createWallsClient({ identity, transport, storage, now: () => T0 });
  return { identity, storage, transport, governor, sync, walls };
}

console.log('WO-106 dials + registry:');
ok(WALL_DIALS.buffsPerDawn === WALL_DEFAULTS.buffsPerDawn
  && WALL_DEFAULTS.buffsPerDawn === BUFF_DIALS.buffsPerDawn,
  'buff-rate dial agrees client/server and IS the buff.js operator dial');
ok(WALL_DIALS.maxStrokes === WALL_DEFAULTS.maxStrokes
  && WALL_DIALS.maxPointsPerStroke === WALL_DEFAULTS.maxPointsPerStroke
  && WALL_DIALS.coverPadPx === WALL_DEFAULTS.coverPadPx, 'client/server piece-cap dials agree');
ok(wallDials({}).buffsPerDawn === BUFF_DIALS.buffsPerDawn, 'server dial default is the operator dial');
const worldText = readFileSync(new URL('../data/world.json', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
// Compared at the repository's LF bytes: the generator emits LF, and a host
// that checks text out with core.autocrlf=true would otherwise read this
// byte-comparison as drift through line endings alone (class E, receipts/
// SUITE-INTEGRITY-2026-12-06.md). A real content difference still fails.
const committed = readFileSync(new URL('../backend/src/surface-registry.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
ok(buildSurfaceRegistrySource(worldText) === committed,
  'the committed surface registry has not drifted from data/world.json');
ok(SURFACE_IDS.size === 4647, 'the registry carries the compiled world\'s 4,647 surfaces');

const buildings = [...SURFACE_IDS].filter(id => id.startsWith('surf-b')).slice(0, 6);
const [FACE, S2, S3, S4, S5, S6] = buildings;
ok(buildings.length === 6 && buildings.every(id => isRegisteredSurface(id)), 'test surfaces are registered buildings');

console.log('WO-106 paint a full building face:');
const env = makeEnv();
const linkA = { up: true };
const linkB = { up: true };
const A = await makeAccount(env, linkA);
const B = await makeAccount(env, linkB);

// A is nobody yet — tier T0, no rep. Filing must not care.
const faceStrokes = [
  { color: '#e927a9', points: [[100, 100], [300, 100], [300, 300], [100, 300], [100, 100]] },
  { color: '#28d6dc', points: [[140, 260], [180, 140], [220, 260]] },
  { color: '#f5e84a', points: [[120, 280], [280, 280]] },
];
const facePiece = buildPiece({
  surfaceId: FACE, zone: 'main-hastings', strokes: faceStrokes,
  authorId: A.identity.accountId, at: T0, precipMm: 8, witnessed: true,
});
ok(facePiece.drips.length > 0, 'paint laid in rain carries its drips (the streaked version is signed)');
const filed = await A.walls.filePiece(facePiece);
ok(filed.ok && filed.filed && !filed.already, 'a T0 account paints a full building face — filing is free, no tier read');
ok(filed.piece.status === 'live' && filed.piece.accountId === A.identity.accountId,
  'the registry holds the piece, live, under its author');

const seenByB = await B.walls.fetchZone('main-hastings');
ok(seenByB.ok && seenByB.source === 'server' && seenByB.withheld === 0,
  'a second account fetches the zone from the registry');
const seen = seenByB.pool.find(p => p.id === facePiece.id);
ok(!!seen && seen.origin === 'server' && seen.surfaceId === FACE,
  'another account sees the piece, verified, flagged server');
ok(JSON.stringify(seen.strokes) === JSON.stringify(faceStrokes)
  && JSON.stringify(seen.drips) === JSON.stringify(facePiece.drips),
  'the strokes and their signed drips read back whole');
const onSurface = await B.walls.fetchSurface(FACE);
ok(onSurface.pool.some(p => p.id === facePiece.id), 'the piece is on its surface\'s wall too');
const emptyWall = await B.walls.fetchSurface(S6);
ok(emptyWall.ok && emptyWall.pool.length === 0, 'an untouched surface answers empty honestly');
const emptyZone = await B.walls.fetchZone('nowhere-real');
ok(emptyZone.ok && emptyZone.pool.length === 0, 'an empty zone answers empty honestly');

console.log('WO-106 forgery fails closed:');
const signerA = createNoterSigner(A.identity);
// (a) drips that do not match the signed precipitation.
const badDrips = buildPiece({
  surfaceId: S2, zone: 'main-hastings', strokes: faceStrokes,
  authorId: A.identity.accountId, at: T0 + 1, precipMm: 0,
});
badDrips.drips = [{ color: '#fff', drip: true, points: [[1, 1], [1, 9]] }];
const envBadDrips = await signerA.sign({
  kind: 'wall-submit', streamKey: `${A.identity.accountId}:walls`,
  position: 99, content: { piece: badDrips }, now: T0,
});
// position 99 would gap — sign at the true next position instead:
const envBadDrips2 = await signerA.sign({
  kind: 'wall-submit', streamKey: `${A.identity.accountId}:walls`,
  position: A.walls.status().wallCount + 1, content: { piece: badDrips }, now: T0,
});
void envBadDrips;
const resBadDrips = await A.transport('/v1/walls', { method: 'POST', body: envBadDrips2 });
ok(resBadDrips.status === 422 && resBadDrips.body.code === 'wall-drips-mismatch',
  'a piece claiming drips its weather never made is rejected');
// (b) a post-signing edit fails the content hash.
const goodEnv = await signerA.sign({
  kind: 'wall-submit', streamKey: `${A.identity.accountId}:walls`,
  position: A.walls.status().wallCount + 1,
  content: { piece: buildPiece({
    surfaceId: S2, zone: 'main-hastings', strokes: faceStrokes,
    authorId: A.identity.accountId, at: T0 + 2, precipMm: 0,
  }) },
  now: T0,
});
goodEnv.content.piece.strokes = [{ color: '#000000', points: [[0, 0], [9, 9]] }];
const resEdited = await A.transport('/v1/walls', { method: 'POST', body: goodEnv });
ok(resEdited.status === 401 && resEdited.body.code === 'content-hash-mismatch',
  'a post-signing edit fails the content hash');
// (c) an unregistered surface, through the client: terminal, reported.
const ghost = buildPiece({
  surfaceId: 'surf-b999999999', zone: 'main-hastings', strokes: faceStrokes,
  authorId: A.identity.accountId, at: T0 + 3, precipMm: 0,
});
const ghostFiled = await A.walls.filePiece(ghost);
ok(!ghostFiled.ok && ghostFiled.code === 'unknown-surface',
  'painting on an unregistered surface is refused — there is no wall there');
ok(A.walls.status().rejected.some(r => r.code === 'unknown-surface'),
  'the refusal left the queue REPORTED, not silently dropped');

console.log('WO-106 the cover (5.4):');
const smallStrokes = [{ color: '#171426', points: [[150, 150], [200, 200]] }];
const smallPiece = buildPiece({
  surfaceId: FACE, zone: 'main-hastings', strokes: smallStrokes,
  authorId: B.identity.accountId, at: T0 + 1000, precipMm: 0,
});
const smallFiled = await B.walls.filePiece(smallPiece);
ok(!smallFiled.ok && smallFiled.code === 'wall-cover-required',
  'a piece on an occupied surface without covering strokes is refused');

const coverStrokes = [
  { color: '#f1f0d8', points: [[50, 50], [350, 50], [350, 350], [50, 350], [50, 50]] },
  { color: '#171426', points: [[60, 330], [340, 330]] },
];
const coverPiece = buildPiece({
  surfaceId: FACE, zone: 'main-hastings', strokes: coverStrokes,
  authorId: B.identity.accountId, at: T0 + 48 * HOUR, precipMm: 0,
});
const coverFiled = await B.walls.filePiece(coverPiece);
ok(coverFiled.ok && coverFiled.covered.length === 1 && coverFiled.covered[0] === facePiece.id,
  'covering strokes file, and the covered piece is named');
const afterCover = await B.walls.fetchSurface(FACE);
const coveredRecord = afterCover.pool.find(p => p.id === facePiece.id);
ok(coveredRecord && coveredRecord.status === 'covered' && coveredRecord.coveredBy === coverPiece.id,
  'the covered piece\'s life is over, on the record');
const letters = await A.walls.letters();
ok(letters.ok && letters.letters.length === 1
  && letters.letters[0].kind === 'piece-covered'
  && letters.letters[0].pieceId === facePiece.id
  && letters.letters[0].byAccount === B.identity.accountId
  && letters.letters[0].surfaceId === FACE,
  'the covered-author letter fires: A is notified via their letters');

console.log('WO-106 the buff (dial schedule) + longevity:');
// A's second piece, buffed after 40 hours up.
const p2 = buildPiece({
  surfaceId: S2, zone: 'main-hastings',
  strokes: [{ color: '#ff941f', points: [[10, 10], [90, 10], [90, 90]] }],
  authorId: A.identity.accountId, at: T0, precipMm: 0,
});
ok((await A.walls.filePiece(p2)).ok, 'A files a second piece');
// Three more live pieces from B for the dawn route.
const dawnPieces = [];
for (const [i, surface] of [S3, S4, S5].entries()) {
  const p = buildPiece({
    surfaceId: surface, zone: 'main-hastings',
    strokes: [{ color: '#28d6dc', points: [[5, 5], [60, 5], [60, 60]] }],
    authorId: B.identity.accountId, at: T0 + 10 + i, precipMm: 0,
  });
  dawnPieces.push(p);
  ok((await B.walls.filePiece(p)).ok, `B files dawn piece ${i + 1}`);
}
const buff1 = await B.walls.buff({
  pieceId: p2.id, dawnKey: '2026-11-24', by: 'crew-roller', buffedAt: T0 + 40 * HOUR,
});
ok(buff1.ok && buff1.piece.status === 'buffed' && buff1.piece.buffedBy === 'crew-roller',
  'the buff removes the piece, by the named crew member');
ok(buff1.grant && buff1.grant.amount === 10 && buff1.grant.accountId === A.identity.accountId,
  'longevity on the buff mints the dial-capped grant (40h x 0.25, cap 10)');
const buff2 = await B.walls.buff({
  pieceId: dawnPieces[0].id, dawnKey: '2026-11-24', by: 'crew-foreman', buffedAt: T0 + HOUR,
});
const buff3 = await B.walls.buff({
  pieceId: dawnPieces[1].id, dawnKey: '2026-11-24', by: 'crew-bucket', buffedAt: T0 + HOUR,
});
ok(buff2.ok && buff3.ok, 'the dawn route works up to the operator rate');
const buff4 = await B.walls.buff({
  pieceId: dawnPieces[2].id, dawnKey: '2026-11-24', by: 'crew-ladder', buffedAt: T0 + HOUR,
});
ok(!buff4.ok && buff4.code === 'wall-buff-schedule',
  `the ${BUFF_DIALS.buffsPerDawn + 1}th buff in one dawn is refused — the dial's schedule is the server's too`);
const buffNext = await B.walls.buff({
  pieceId: dawnPieces[2].id, dawnKey: '2026-11-25', by: 'crew-ladder', buffedAt: T0 + 25 * HOUR,
});
ok(buffNext.ok && buffNext.piece.status === 'buffed', 'the next dawn opens the schedule again');
const buffAgain = await B.walls.buff({
  pieceId: p2.id, dawnKey: '2026-11-25', by: 'crew-roller', buffedAt: T0 + 41 * HOUR,
});
ok(buffAgain.ok && buffAgain.already, 're-buffing a buffed piece is idempotent');
const buffCovered = await B.walls.buff({
  pieceId: facePiece.id, dawnKey: '2026-11-25', by: 'crew-roller', buffedAt: T0 + 49 * HOUR,
});
ok(!buffCovered.ok && buffCovered.code === 'wall-piece-covered',
  'a covered piece cannot be buffed — its life already ended');

console.log('WO-106 longevity settles on the author\'s chain:');
const grantsRes = await A.transport(`/v1/walls/grants?account=${encodeURIComponent(A.identity.accountId)}`, { method: 'GET' });
ok(grantsRes.body.grants.length === 2
  && grantsRes.body.grants.every(g => g.amount === 10),
  'A holds two longevity grants: one from the cover (48h, capped), one from the buff (40h, capped)');
const collected = await A.walls.collectRep(A.sync.propose);
ok(collected.ok && collected.collected === 2 && collected.rep === 20,
  'claim-then-propose collects both grants, exactly once');
const settled = await A.sync.sync();
ok(settled.ok && settled.totals.rep === 20, 'the rep lands on A\'s governor chain at sync (server fold agrees)');
const collectedAgain = await A.walls.collectRep(A.sync.propose);
ok(collectedAgain.ok && collectedAgain.collected === 0, 'a second settle collects nothing — claimed is claimed');

console.log('WO-106 offline + the lying server:');
const linkC = { up: false };
const C = await makeAccount(env, linkC);
const offlinePiece = buildPiece({
  surfaceId: S6, zone: 'gastown',
  strokes: [{ color: '#f5e84a', points: [[1, 1], [40, 1], [40, 40]] }],
  authorId: C.identity.accountId, at: T0 + 5, precipMm: 0,
});
const offlineFiled = await C.walls.filePiece(offlinePiece);
ok(!offlineFiled.ok && offlineFiled.code === 'offline' && C.walls.status().pending === 1,
  'offline filing queues, labelled');
const localView = await C.walls.fetchZone('gastown');
ok(!localView.ok && localView.source === 'local-only'
  && localView.pool.some(p => p.id === offlinePiece.id && p.origin === 'local'),
  'offline, the zone is this device\'s own pieces, labelled local-only');
linkC.up = true;
const flushed = await C.walls.flush();
ok(flushed.ok && C.walls.status().pending === 0, 'reconnect drains the wall queue in order');
const seenOffline = await B.walls.fetchZone('gastown');
ok(seenOffline.pool.some(p => p.id === offlinePiece.id && p.origin === 'server'),
  'the queued piece reaches every other world on reconnect');

// A server that retouches a served body: the reader's
// verification withholds it.
const tamperTransport = async (path, opts = {}) => {
  const res = await B.transport(path, opts);
  if (path.startsWith('/v1/walls?zone=') && res.body && res.body.pieces) {
    res.body.pieces = res.body.pieces.map(p => (p.id === coverPiece.id
      ? { ...p, strokes: [{ color: '#000000', points: [[0, 0], [1, 1]] }] }
      : p));
  }
  return res;
};
const wallsTampered = createWallsClient({
  identity: B.identity, transport: tamperTransport, storage: createMemoryStorage(), now: () => T0,
});
const tamperedView = await wallsTampered.fetchZone('main-hastings');
ok(tamperedView.withheld === 1 && !tamperedView.pool.some(p => p.id === coverPiece.id),
  'a retouched served piece is withheld from the reader\'s pool, counted, never shown');
ok(tamperedView.pool.some(p => p.id === facePiece.id),
  'the honest pieces still serve');

console.log(`WO-106 DONE: ${checks} checks`);
