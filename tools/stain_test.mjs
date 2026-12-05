// Headless acceptance test — WO-010 (death + locker + first
// hauntings) and U-014 (stain cinema). Plays the WO-010 loop end to
// end offline: live, get dug, die, new character, walk to your own
// stain, watch your own last 30 s. Run: node tools/stain_test.mjs
import {
  createRecorder, createReplayStore, createPlayer, verifyLog, createMemoryStorage, REPLAY_DIALS,
} from '../client/js/replay.js';
import {
  createAccount, createCharacter, loadAccount, saveAccount, lockerDeposit,
  digSleeper, applyDeath, createStainStore, stainPlayback, dreamStainPlayback,
  sampleGhosts, ghostSkin, buildProgramme, STAIN_DIALS,
} from '../client/js/stain.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
// Deterministic rng so the run is a receipt, not a dice roll.
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- setup: an account with a stocked locker ----------
console.log('WO-010 acceptance playthrough');
const storage = createMemoryStorage();
const replayStore = createReplayStore(storage);
const stainStore = createStainStore(storage);
const account = createAccount(1000);
account.rep = 200;
account.cosmetics.push('jacket-red');
lockerDeposit(account, { item: 'spare-key', qty: 1 });
lockerDeposit(account, { item: 'mums-photo', qty: 1 });
const lockerBefore = JSON.stringify(account.locker);
ok(account.locker.filter(Boolean).length === 2, 'locker holds 2 items in 4 slots');
ok(lockerDeposit(account, { item: 'a' }) >= 0 && lockerDeposit(account, { item: 'b' }) >= 0, 'locker fills to 4');
ok(lockerDeposit(account, { item: 'overflow' }) === -1, '5th item refused — locker is 4 slots');
account.locker[2] = null; account.locker[3] = null; // back to the 2-item fixture

// ---------- WO-009 slice: sleep and get dug ----------
const sleeper = createCharacter('sleeper');
sleeper.cash = 1000;
const dig = digSleeper(account, sleeper, { rng: lcg(42), diggerId: 'digger-1', at: 2000 });
ok(dig.stolen >= 100 && dig.stolen <= 900, `dig took 10–90% of cash on hand (took ${dig.stolen})`);
ok(sleeper.cash === 1000 - dig.stolen, 'sleeper keeps the rest of their cash');
ok(JSON.stringify(account.locker) === lockerBefore, 'LOCKER UNTOUCHED BY DIG (assert)');
ok(account.dreamStains.length === 1 && account.dreamStains[0].diggerId === 'digger-1', 'dream stain recorded on the owner');

// ---------- a life, recorded ----------
const hero = createCharacter('hero');
hero.cash = 640; hero.inventory = ['side-x3']; hero.respect.DEALERS = 40; hero.tier = 'T2';
const rec = createRecorder({ seed: 777, charId: 'hero' });
// 40 s at 60 Hz: walk east, then north, die at (1500, 300).
for (let i = 0; i < 40 * 60; i += 1) {
  const t = i / 60;
  const x = 300 + Math.min(t, 20) * 60;            // east for 20 s -> x 1500
  const y = t <= 20 ? 500 : 500 - (t - 20) * 10;   // then north -> y 300
  rec.record({ mx: t <= 20 ? 1 : 0, my: t <= 20 ? 0 : -1, x, y, f: t <= 20 ? 'right' : 'up', ev: i === 40 * 60 - 1 ? 'death' : '' });
}
ok(Math.abs(rec.durationSec - 40) < 0.001, 'recorder captured a 40 s life');
const lifeLog = rec.lastSeconds(40, { startedAt: 5000 });
ok(verifyLog(lifeLog), 'life log verifies against its seal');
const tampered = JSON.parse(JSON.stringify(lifeLog));
tampered.frames[10].x += 1;
ok(!verifyLog(tampered), 'tampered frame breaks the seal');
let refused = false;
try { replayStore.save(tampered); } catch { refused = true; }
ok(refused, 'replay store refuses an unsealed log');

// ---------- death ----------
const stain = applyDeath({
  account, character: hero, stainStore, replayStore,
  replayLog: lifeLog, zone: 'main-hastings', x: 1500, y: 300, at: 9000, cause: 'bus',
});
ok(hero.alive === false && hero.cash === 0 && hero.inventory.length === 0, 'permadeath: character, cash, inventory gone');
ok(account.rep === 180, `death tithe: rep 200 -> ${account.rep} (10% dial)`);
ok(account.deaths === 1, 'account records the death');
ok(JSON.stringify(account.locker) === lockerBefore, 'LOCKER UNTOUCHED BY DEATH (assert)');
ok(stain.replayRef && stain.zone === 'main-hastings', 'bloodstain written with replay_ref');

// ---------- persistence round-trip ----------
saveAccount(storage, account);
const reloaded = loadAccount(storage);
ok(reloaded && reloaded.rep === 180 && deepEq(reloaded.locker, account.locker), 'account persists (rep + locker) across reload');
const replayStore2 = createReplayStore(storage);
ok(!!replayStore2.load(stain.replayRef), 'replay persists across store instances');

// ---------- new character walks to the stain ----------
const next = createCharacter('next-life');
let px = 300; let py = 500;
while (px !== stain.x || py !== stain.y) { px += Math.sign(stain.x - px); py += Math.sign(stain.y - py); }
ok(px === stain.x && py === stain.y, 'new character walks to their own stain');
const touched = stainStore.touch(stain.id);
ok(touched.views === 1, 'touching the stain counts the view (viewed stains persist)');

// ---------- watch your own last 30 s ----------
const player = stainPlayback(stain, replayStore2);
ok(player && player.valid, 'stain playback opens a valid sealed player');
ok(Math.abs(player.durationSec - REPLAY_DIALS.windowSec) < 0.02, `playback is the last 30 s (got ${player.durationSec.toFixed(2)} s of a 40 s life)`);
const end = player.stateAt(player.durationSec);
ok(end.x === 1500 && end.y === 300, 'playback ends where the character died');
const start = player.stateAt(0);
ok(start.x === 900 && start.y === 500, 'playback starts 30 s before death, mid-walk');
let stepped = null;
while (!player.ended) stepped = player.step(0.25);
ok(stepped && stepped.x === 1500 && stepped.y === 300, 'stepping through reaches the death frame');

// ---------- ghosts from the local store ----------
const ghosts = sampleGhosts({ stainStore, zone: 'main-hastings', rng: lcg(7) });
ok(ghosts.length === 1 && ghosts[0].loop === true, 'ghost sampler serves the zone from the local store');
ok(ghosts[0].skin.style === 'flat', 'bus-death ghost is flat (U-014 skinning)');

// ---------- prune: viewed persist, unviewed fade ----------
for (let i = 0; i < 4; i += 1) {
  stainStore.write({ zone: 'prune-zone', x: i, y: 0, at: 100 + i, cause: 'unknown', replayRef: stain.replayRef });
}
const pz = stainStore.list('prune-zone');
stainStore.touch(pz[0].id); // oldest gets viewed
const faded = stainStore.prune('prune-zone', 2);
ok(faded.length === 2 && stainStore.list('prune-zone').length === 2, 'prune fades down to the zone cap');
ok(!!stainStore.get(pz[0].id), 'the viewed stain survives pruning even though it is oldest');

// ---------- U-014: stain cinema ----------
console.log('U-014 acceptance');
const cinemaStains = [
  { id: 'a', zone: 'z1', at: 100, views: 3, cause: 'unknown', tier: 'T0', replayRef: 'r_a' },
  { id: 'b', zone: 'z2', at: 200, views: 9, cause: 'bus', tier: 'T1', replayRef: 'r_b' },
  { id: 'c', zone: 'z3', at: 300, views: 9, cause: 'rain', tier: 'T2', replayRef: 'r_c' },
  { id: 'd', zone: 'z4', at: 50, views: 0, cause: 'dug', tier: 'T0', replayRef: 'r_d' },
  { id: 'old', zone: 'z5', at: 10, views: 99, cause: 'unknown', tier: 'T4', replayRef: 'r_old' },
];
const programme = buildProgramme(cinemaStains, { sinceMs: 40, limit: 3 });
ok(programme.map((p) => p.stainId).join(',') === 'c,b,a', 'view counts order the programme (ties: newest first; pre-window stain excluded)');
ok(programme.every((p) => p.venue === 'pigeon-park'), 'programme venue is Pigeon Park');
ok(programme[0].skin.style === 'drip' && programme[1].skin.style === 'flat', 'programme carries cause-of-death skins');
ok(ghostSkin('bus', 'T4').style === 'golden', 'T4 death renders golden regardless of cause');
ok(ghostSkin('dug', 'T0').style === 'clutch', 'dug ghost clutches its pockets');

// Fixture: a digger's full log — dig, victory lap, then the R5 gets them.
const digRec = createRecorder({ seed: 99, charId: 'digger-1', kind: 'dream' });
for (let i = 0; i < 45 * 60; i += 1) {
  const t = i / 60;
  digRec.record({
    mx: 1, my: 0, x: 100 + t * 40, y: 700, f: 'right',
    ev: i === 40 * 60 ? 'death' : '', // bus-death suffix, 40 s in
  });
}
const digLog = digRec.log({ startedAt: 3000 });
const digRef = replayStore.save(digLog);
account.dreamStains[0].replayRef = digRef;
const dream = dreamStainPlayback(account.dreamStains[0], replayStore);
ok(!!dream && dream.fullLog === true, 'dream stain playback opens');
ok(Math.abs(dream.player.durationSec - 45) < 0.02, `dream replay is the FULL log, untrimmed (${dream.player.durationSec.toFixed(1)} s, not the 30 s stain window)`);
ok(dream.diggerDeathAtSec === 40, "digger's own subsequent death is marked at 40 s");
let last = null;
while (!dream.player.ended) last = dream.player.step(0.1);
ok(dream.player.stateAt(40).ev === 'death' && last.frame === dream.player.frameCount - 1 && last.x === 1899,
  'fixture stain with bus-death suffix replays end-to-end');

console.log(`STAIN TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES ABOVE' : 'ALL PASS'}`);
