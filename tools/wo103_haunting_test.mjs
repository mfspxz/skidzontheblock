// Headless acceptance test — WO-103 HAUNTING SERVICE
// (Lane B, Wave 5, Unit 2). Harness: node driving the
// Worker's real fetch handler against FakeD1, with the REAL
// client modules — stain.js builds the deaths the real way
// (recorder -> sealed log -> applyDeath), and the haunting
// client (client/js/systems/haunting.js) publishes them.
//
// Proves:
//  - player A's death appears in player B's world on zone
//    fetch, flagged 'server', next to B's own 'local' stain
//    and a 'curated' bundle stain — origins never blur;
//  - the ghost sampler eats the merged pool through the
//    store-shaped adapter, server stains included;
//  - view counts live server-side: B touches A's stain and
//    the count increments for everyone; the replay B fetches
//    verifies by its seal and plays back;
//  - tampered submissions reject distinctly: post-signing
//    record edit (content hash), broken replay seal, a
//    stain naming a replay it does not hold, wrong identity;
//  - the 4.1 persistence rule holds server-side at a small
//    configured cap: oldest unviewed fade, viewed persist;
//  - offline, the client queues the death and the pool goes
//    local-only, LABELLED — the game never needs the link;
//  - a T4 death round-trips with its tier intact (the
//    golden stain of 4.2/WO-103 renders from that field).
// Run: node tools/wo103_haunting_test.mjs
import worker from '../backend/src/worker.js';
import { FakeD1 } from '../backend/test/fake-d1.mjs';
import { DEFAULT_ZONE_CAP } from '../backend/src/haunting.js';
import { createMemoryStorage, createRecorder, createReplayStore, verifyLog } from '../client/js/replay.js';
import {
  createAccount, createCharacter, createStainStore, applyDeath,
  sampleGhosts, ghostSkin, stainPlayback, STAIN_DIALS,
} from '../client/js/stain.js';
import { generateIdentity, createNoterSigner } from '../client/js/systems/sync.js';
import { createHauntingClient } from '../client/js/systems/haunting.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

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

// A death built the real way: record a life, seal the log,
// applyDeath writes the stain (stain.js's own shapes).
function makeDeath({ seed, charName, zone, x, y, at, cause, tier = 'T0' }) {
  const storage = createMemoryStorage();
  const account = createAccount(at);
  const character = createCharacter(charName);
  character.tier = tier;
  character.cash = 500;
  const rec = createRecorder({ seed, charId: charName });
  for (let i = 0; i < 5 * 60; i += 1) {
    rec.record({ mx: 1, my: 0, x: x - 100 + i / 3, y, f: 'right', ev: i === 5 * 60 - 1 ? 'death' : '' });
  }
  const replayLog = rec.lastSeconds(5, { startedAt: at });
  const stain = applyDeath({
    account, character,
    stainStore: createStainStore(storage),
    replayStore: createReplayStore(storage),
    replayLog, zone, x, y, at, cause,
  });
  return { stain, replayLog };
}

const env = makeEnv();
const identityA = (await generateIdentity()).identity;
const identityB = (await generateIdentity()).identity;
await register(env, identityA);
await register(env, identityB);
const hauntingA = createHauntingClient({ identity: identityA, transport: transportFor(env), storage: createMemoryStorage() });
const hauntingB = createHauntingClient({ identity: identityB, transport: transportFor(env), storage: createMemoryStorage() });

// ----------------------------------------------------------------
console.log("A's death appears in B's world");
const ZONE = 'main-hastings';
const deathA = makeDeath({ seed: 777, charName: 'hero', zone: ZONE, x: 1500, y: 300, at: 9000, cause: 'bus', tier: 'T2' });
{
  const sub = await hauntingA.submitDeath(deathA.stain, deathA.replayLog);
  ok(sub.ok && sub.submitted === 1 && sub.pending === 0, 'A submits the death to the registry');
}
const deathB = makeDeath({ seed: 555, charName: 'bee', zone: ZONE, x: 900, y: 320, at: 9500, cause: 'dug' });
const curated = {
  id: 's_curated1', zone: ZONE, x: 100, y: 100, at: 1000,
  cause: 'cold', tier: 'T1', charName: 'old-timer', replayRef: 'r_curated', views: 3,
};
{
  const fetched = await hauntingB.fetchZone(ZONE, { localStains: [deathB.stain], curatedStains: [curated] });
  ok(fetched.ok && fetched.source === 'server', 'B fetches the zone from the registry');
  const byId = Object.fromEntries(fetched.pool.map(s => [s.id, s]));
  ok(byId[deathA.stain.id] && byId[deathA.stain.id].origin === 'server', "A's stain is in B's pool, flagged server");
  ok(byId[deathB.stain.id] && byId[deathB.stain.id].origin === 'local', "B's own stain is flagged local");
  ok(byId[curated.id] && byId[curated.id].origin === 'curated', 'the bundle stain is flagged curated');
  const ghosts = sampleGhosts({
    stainStore: hauntingB.samplerStore(ZONE, { localStains: [deathB.stain], curatedStains: [curated] }),
    zone: ZONE, rng: lcg(42), max: 6,
  });
  ok(ghosts.some(g => g.stainId === deathA.stain.id), 'the ghost sampler draws the server stain');
  ok(ghostSkin(byId[deathA.stain.id].cause, byId[deathA.stain.id].tier).style === 'flat',
    'the bus death renders with its skin (flat)');
}

// ----------------------------------------------------------------
console.log('view counts live server-side; replay verifies by seal');
{
  const pool = hauntingB.mergePool(ZONE, {});
  const aStain = pool.find(s => s.id === deathA.stain.id);
  const t1 = await hauntingB.touch(aStain);
  ok(t1.ok && t1.server && t1.views === 1, 'B touches A\'s stain: server count 1');
  const t2 = await hauntingB.touch(t1.stain ? { ...t1.stain, origin: 'server' } : aStain);
  ok(t2.ok && t2.views === 2, 'second touch: server count 2');
  const raw = await transportFor(env)('/v1/stains?zone=' + ZONE, { method: 'GET' });
  ok(raw.body.stains.find(s => s.id === deathA.stain.id).views === 2, 'a fresh fetch agrees: views == 2 for everyone');
  const rep = await hauntingB.fetchReplay(deathA.stain.replayRef);
  ok(rep.ok && verifyLog(rep.replayLog), 'the fetched replay verifies against its seal');
  const store = createReplayStore(createMemoryStorage());
  const ref = store.save(rep.replayLog);
  ok(ref === deathA.stain.replayRef, 'the fetched log saves under the very ref the stain names');
  const player = stainPlayback(deathA.stain, store);
  ok(player !== null, 'the stain plays back from the fetched replay');
  const again = await hauntingA.submitDeath(deathA.stain, deathA.replayLog);
  ok(again.ok, 'A re-submitting the same death is accepted (idempotent)');
  const raw2 = await transportFor(env)('/v1/stains?zone=' + ZONE, { method: 'GET' });
  ok(raw2.body.stains.filter(s => s.id === deathA.stain.id).length === 1, 'still exactly one copy in the registry');
}

// ----------------------------------------------------------------
console.log('golden: a T4 death round-trips with its tier');
{
  const deathT4 = makeDeath({ seed: 999, charName: 'king', zone: 'pigeon-park', x: 700, y: 700, at: 12000, cause: 'dug', tier: 'T4' });
  const sub = await hauntingA.submitDeath(deathT4.stain, deathT4.replayLog);
  ok(sub.ok, 'T4 death submitted');
  const fetched = await hauntingB.fetchZone('pigeon-park', {});
  const rec = fetched.pool.find(s => s.id === deathT4.stain.id);
  ok(rec && rec.tier === 'T4' && ghostSkin(rec.cause, rec.tier).style === 'golden',
    'the fetched T4 stain renders golden');
}

// ----------------------------------------------------------------
console.log('tamper battery');
{
  const signerA = createNoterSigner(identityA);
  const death = makeDeath({ seed: 31337, charName: 'victim', zone: 'gastown', x: 10, y: 10, at: 20000, cause: 'wet' });
  const count = hauntingA.status().stainCount;
  const good = await signerA.sign({
    kind: 'stain-submit', streamKey: `${identityA.accountId}:stains`,
    position: count + 1, content: { stain: death.stain, replayLog: death.replayLog },
  });
  const edited = JSON.parse(JSON.stringify(good));
  edited.content.stain.cause = 'bus';
  const r1 = await transportFor(env)('/v1/stains', { method: 'POST', body: edited });
  ok(r1.status === 401 && r1.body.code === 'content-hash-mismatch', 'post-signing record edit -> content-hash-mismatch');

  const brokenLog = JSON.parse(JSON.stringify(death.replayLog));
  brokenLog.frames[3].x += 5;
  const badSeal = await signerA.sign({
    kind: 'stain-submit', streamKey: `${identityA.accountId}:stains`,
    position: count + 1, content: { stain: death.stain, replayLog: brokenLog },
  });
  const r2 = await transportFor(env)('/v1/stains', { method: 'POST', body: badSeal });
  ok(r2.status === 422 && r2.body.code === 'replay-seal-mismatch', 'a replay whose seal fails -> replay-seal-mismatch');

  const otherLog = makeDeath({ seed: 222, charName: 'other', zone: 'gastown', x: 1, y: 1, at: 1, cause: 'wet' }).replayLog;
  const wrongRef = await signerA.sign({
    kind: 'stain-submit', streamKey: `${identityA.accountId}:stains`,
    position: count + 1,
    content: { stain: { ...death.stain, replayRef: `r_${otherLog.seal}` }, replayLog: death.replayLog },
  });
  const r3 = await transportFor(env)('/v1/stains', { method: 'POST', body: wrongRef });
  ok(r3.status === 422 && r3.body.code === 'replay-ref-mismatch', 'a stain naming another log\'s ref -> replay-ref-mismatch');

  const signerB = createNoterSigner(identityB);
  const impersonated = await signerB.sign({
    kind: 'stain-submit', streamKey: `${identityA.accountId}:stains`,
    position: count + 1, content: { stain: death.stain, replayLog: death.replayLog },
  });
  impersonated.author = identityA.accountId;
  const r4 = await transportFor(env)('/v1/stains', { method: 'POST', body: impersonated });
  ok(r4.status === 401 && r4.body.code === 'identity-key-mismatch', 'B signing as A -> identity-key-mismatch');
  const raw = await transportFor(env)('/v1/stains?zone=gastown', { method: 'GET' });
  ok(raw.body.stains.length === 0, 'nothing from the battery reached the registry');
}

// ----------------------------------------------------------------
console.log('the persistence rule at a small cap (4.1, mirrored)');
ok(DEFAULT_ZONE_CAP === STAIN_DIALS.zoneStainCap, 'server cap default == client STAIN_DIALS.zoneStainCap');
{
  const envP = makeEnv({ HAUNT_ZONE_CAP: '3' });
  const identityC = (await generateIdentity()).identity;
  await register(envP, identityC);
  const hauntingC = createHauntingClient({ identity: identityC, transport: transportFor(envP), storage: createMemoryStorage() });
  const PZONE = 'prune-zone';
  const deaths = [];
  for (let i = 1; i <= 4; i += 1) {
    const d = makeDeath({ seed: 100 + i, charName: `p${i}`, zone: PZONE, x: i * 10, y: 5, at: i * 1000, cause: 'cold' });
    deaths.push(d);
    await hauntingC.submitDeath(d.stain, d.replayLog);
  }
  let list = (await transportFor(envP)('/v1/stains?zone=' + PZONE, { method: 'GET' })).body.stains;
  ok(list.length === 3 && !list.some(s => s.id === deaths[0].stain.id),
    'the 4th stain fades the oldest unviewed (cap 3)');
  // View the oldest survivor, then push two more in: the
  // viewed stain must persist while unviewed ones fade.
  const fetched = await hauntingC.fetchZone(PZONE, {});
  const viewed = fetched.pool.find(s => s.id === deaths[1].stain.id);
  const touched = await hauntingC.touch(viewed);
  ok(touched.ok && touched.views === 1, 'the survivor is viewed once');
  for (let i = 5; i <= 6; i += 1) {
    const d = makeDeath({ seed: 100 + i, charName: `p${i}`, zone: PZONE, x: i * 10, y: 5, at: i * 1000, cause: 'cold' });
    deaths.push(d);
    await hauntingC.submitDeath(d.stain, d.replayLog);
  }
  list = (await transportFor(envP)('/v1/stains?zone=' + PZONE, { method: 'GET' })).body.stains;
  const ids = list.map(s => s.id);
  ok(ids.includes(deaths[1].stain.id) && list.find(s => s.id === deaths[1].stain.id).views === 1,
    'the viewed stain persists past the cap');
  ok(!ids.includes(deaths[2].stain.id) && ids.includes(deaths[5].stain.id) && list.length === 3,
    'unviewed stains keep fading, newest stay, cap holds');
}

// ----------------------------------------------------------------
console.log('offline: queued death, local-only pool, labelled');
{
  const identityD = (await generateIdentity()).identity;
  await register(env, identityD);
  const link = { up: true };
  const hauntingD = createHauntingClient({ identity: identityD, transport: transportFor(env, link), storage: createMemoryStorage() });
  const deathD = makeDeath({ seed: 4242, charName: 'offy', zone: 'chinatown', x: 50, y: 60, at: 30000, cause: 'bus' });
  link.up = false;
  const off = await hauntingD.submitDeath(deathD.stain, deathD.replayLog);
  ok(!off.ok && off.code === 'offline' && off.pending === 1, 'offline death queues, labelled offline');
  const localOnly = await hauntingD.fetchZone('chinatown', { localStains: [deathD.stain] });
  ok(!localOnly.ok && localOnly.source === 'local-only'
    && localOnly.pool.length === 1 && localOnly.pool[0].origin === 'local',
  'offline pool is local-only and says so');
  link.up = true;
  const flushed = await hauntingD.flush();
  ok(flushed.ok && flushed.submitted === 1 && hauntingD.status().pending === 0, 'reconnect flushes the queued death');
  const online = await hauntingD.fetchZone('chinatown', {});
  ok(online.ok && online.source === 'server'
    && online.pool.some(s => s.id === deathD.stain.id && s.origin === 'server'),
  'after the flush the stain is in the registry, flagged server');
}

console.log(`WO-103 DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-103: FAILURES PRESENT');
