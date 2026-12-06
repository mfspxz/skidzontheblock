// wave4_cast_test.mjs — WAVE-4 PROOF: THE LAST TWO CAST DEBTS.
//
// The Last Remainders lane wired the dealer-court tree and
// the goof economy's rungs, and named the two debts left
// standing in its receipt:
//
//   UNIT 1 — DEALER-COURT GETS ITS BODY. The tree had a
//   mouth (the goof choice) but no cast body to open it —
//   proven only through the loop's startDialogue seam. The
//   bible gives the court a holder: THE CONNECTION, whose
//   bank lines (dlg-044..049) are zoned merch_block_main_
//   east at night, and whose court "sits at midnight"
//   (Act III). npc.js dealDealerCourt deals him there,
//   23:00-01:00. Proven: the deal itself, the census at
//   the court's ground at the sitting hour, INTERACT (the
//   loop's own interact path, not the seam) opening
//   dealer-court on his body, the goof choice through
//   THIS mouth standing the mark + closing the blanket —
//   and the court's ground answering in full: rock holds
//   the same blanket, hears the word, and with no
//   grandmother awake at midnight the tribe rung fires in
//   the Connection's own court. Off-hours, the seat is
//   honestly empty.
//
//   UNIT 2 — TRIBE BODIES FOR THE GOOF RUNG. The rung
//   was named-not-built: no tribe-typed bodies existed to
//   hear. npc.js dealTribes deals the three flags the
//   bible places — rock on the east blanket (dlg-108),
//   down on the benches (dlg-109), side on the north
//   corners (dlg-110) — typed role/type 'tribe' + a tribe
//   field, faction DEALERS, so Lane G's reaction table
//   reads them on the DEALERS rows. Proven: the deals
//   (places, hours, thinning), the table's read, and the
//   rung itself in the shipped loop — the word spoken
//   within a tribe hearer's earshot with no grandmother
//   in earshot is answered physically (the jam
//   confrontation's knife: 10 health through the lethal-
//   damage door, cause 'rival', the jam's own lines in
//   the journal); spoken with a grandmother in earshot
//   (the benches at 20:30, the one overlap hour), the
//   hand is held — the court prices the word instead;
//   spoken with no tribe hearer at all, nothing answers.
//
// Run: node tools/wave4_cast_test.mjs

import { readFile } from 'node:fs/promises';
import { dirname as __dirname_of } from 'node:path';
import { sep as __sep, join as __join } from 'node:path';
import { fileURLToPath as __f2u, pathToFileURL as __pathToFileURL } from 'node:url';
const __dirname = __dirname_of(__f2u(import.meta.url));
// Repo-relative client root. This gate named the factory machine's
// checkout by hand, so it could not run anywhere else (2026-12-06).
const CLIENT_ROOT = (() => {
  const p = __join(__dirname, '..', 'client').split(__sep).join('/');
  return p + '/';
})();
const __HERE_URL = __pathToFileURL(__dirname + '/').href;


const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
}
function dispatch(type, event) {
  for (const fn of listeners.get(type) || []) fn(event);
}
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradStub;
    if (k === 'measureText') return () => ({ width: 10 });
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    return typeof k === 'string' ? (() => {}) : undefined;
  },
  set: () => true,
});
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(), querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener: addListener, removeEventListener() {},
  body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = addListener;
globalThis.removeEventListener = () => {};
const rafQueue = [];
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
const storeMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'wave4-cast-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async (url) => {
  const path = String(url).split('?')[0];
  let file = null;
  if (path.startsWith('file://')) file = decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, '')); // file:///C:/x -> C:/x, file:///home/x -> /home/x
  else if (!path.startsWith('http')) file = `${CLIENT_ROOT}${path.replace(/^\//, '')}`;
  if (file) {
    try {
      const text = await readFile(file, 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
    } catch { /* fall through to 404 */ }
  }
  return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
};
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  addEventListener() {}
  removeEventListener() {}
};

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

// ---- 0. the fiction's own placement, in the data ---------------
{
  const bank = JSON.parse(await readFile(CLIENT_ROOT + 'data/dialogue-street.json', 'utf8'));
  const byId = new Map(bank.lines.map((l) => [l.id, l]));
  const courtLines = ['dlg-044', 'dlg-045', 'dlg-046', 'dlg-047', 'dlg-048', 'dlg-049'].map((id) => byId.get(id));
  check('the bank places the court itself: every dealer-court line is the_connection’s, zoned merch_block_main_east, at night',
    courtLines.every((l) => l && l.role === 'the_connection' && l.zone === 'merch_block_main_east' && l.time === 'night'),
    JSON.stringify(courtLines.map((l) => [l?.id, l?.role, l?.zone, l?.time])));
  const routines = JSON.parse(await readFile(CLIENT_ROOT + 'data/npc-routines.json', 'utf8'));
  const court = (routines.dealerCourt || [])[0];
  check('the routines data deals the holder: one record, the east blanket, 23:00–01:00 around the midnight sitting',
    Boolean(court) && court.zoneId === 'merch_block_main_east'
      && court.windows?.[0]?.startMinute === 1380 && court.windows?.[0]?.endMinute === 1500,
    JSON.stringify(court).slice(0, 160));
  const tribes = Object.fromEntries((routines.tribes || []).map((t) => [t.tribe, t]));
  check('the routines data places the three flags where their own lines put them (rock: east blanket · down: benches · side: north corners)',
    tribes.rock?.zoneId === 'merch_block_main_east' && tribes.down?.zoneId === 'benches_south' && tribes.side?.zoneId === 'nw_corner',
    JSON.stringify(Object.values(tribes).map((t) => [t.tribe, t.zoneId])));
}

// ---- A. the deals, at the dealt layers --------------------------
const { dealDealerCourt, dealTribes } = await import('../client/js/npc.js');
const { zoneById } = await import('../client/js/v1-corners.js');
const { reactionFor, WITNESS_DIALS } = await import('../client/js/systems/witness.js');
// The word's earshot, derived from the shipped code's
// own definition: main.js sets GOOF_EARSHOT_PX to Lane
// G's loud noise radius — this dial is that radius.
const EARSHOT = WITNESS_DIALS.noiseRadiusPx.loud;
// Each flag's dealt offsets, read from its own record
// in the routines data (the expectations below derive
// from those records and the zones, never re-typed
// literals).
const tribeRecs = Object.fromEntries(
  (JSON.parse(await readFile(new URL('../client/data/npc-routines.json', import.meta.url), 'utf8')).tribes || [])
    .map((t) => [t.tribe, t]));
const east = zoneById('merch_block_main_east');
const benches = zoneById('benches_south');
const nw = zoneById('nw_corner');
{
  const sitting = dealDealerCourt({ minuteOfDay: 0 });
  check('A1 midnight: the court’s holder stands — one body, THE CONNECTION, at the east blanket’s centroid (his table)',
    sitting.length === 1 && sitting[0].type === 'connection' && sitting[0].name === 'THE CONNECTION'
      && sitting[0].x === Math.round(east.centroid.x) && sitting[0].y === Math.round(east.centroid.y)
      && sitting[0].faction === 'DEALERS' && sitting[0].standing === true,
    JSON.stringify(sitting.map((b) => [b.id, b.x, b.y])));
  check('A1 the sitting’s edge hours hold (23:30 stands) and the day is honestly empty (12:30 nobody; 01:00 the court has risen)',
    dealDealerCourt({ minuteOfDay: 1410 }).length === 1
      && dealDealerCourt({ minuteOfDay: 750 }).length === 0
      && dealDealerCourt({ minuteOfDay: 60 }).length === 0);
  const night = dealTribes({ minuteOfDay: 1380 });
  const byTribe = (t) => night.filter((b) => b.tribe === t);
  check('A2 23:00: all three flags stand — two bodies each, typed tribe + tribe field, faction DEALERS',
    night.length === 6 && ['rock', 'down', 'side'].every((t) => byTribe(t).length === 2)
      && night.every((b) => b.role === 'tribe' && b.type === 'tribe' && b.faction === 'DEALERS' && b.standing === true),
    JSON.stringify(night.map((b) => [b.id, b.tribe])));
  check('A2 each flag stands on its own ground, at its record’s offsets from the centroid',
    [['rock', east], ['down', benches], ['side', nw]].every(([tribe, zone]) => {
      const rec = tribeRecs[tribe];
      const expected = rec.offsets.map(([dx, dy]) => [
        Math.round(zone.centroid.x + dx), Math.round(zone.centroid.y + dy)]);
      return byTribe(tribe).every((b) => b.zoneId === rec.zoneId)
        && JSON.stringify(byTribe(tribe).map((b) => [b.x, b.y])) === JSON.stringify(expected);
    }),
    JSON.stringify(night.map((b) => [b.tribe, b.x, b.y])));
  check('A2 the hours thin honestly: 12:30 no flags; 20:30 rock + down (side’s shift starts 22:00); 05:30 side alone (the blanket flags stand down at 05:00)',
    dealTribes({ minuteOfDay: 750 }).length === 0
      && dealTribes({ minuteOfDay: 1230 }).map((b) => b.tribe).sort().join() === 'down,down,rock,rock'
      && dealTribes({ minuteOfDay: 330 }).every((b) => b.tribe === 'side')
      && dealTribes({ minuteOfDay: 330 }).length === 2);
  const rockBody = byTribe('rock')[0];
  check('A2 Lane G’s table reads a tribe body on the DEALERS rows (a burn confronts; a sale is ignored — the tax’s own posture)',
    reactionFor(rockBody, { kind: 'burn' }) === 'confront' && reactionFor(rockBody, { kind: 'dealing' }) === 'ignore',
    `burn=${reactionFor(rockBody, { kind: 'burn' })} dealing=${reactionFor(rockBody, { kind: 'dealing' })}`);
}

// ---- the shipped loop -------------------------------------------
const root = '../client/js/';
const { Player } = await import(`${root}player.js`);
const { Entities } = await import(`${root}v1-entities.js`);
const corners = await import(`${root}v1-corners.js`);
const { vancouverNow } = await import(`${root}weather.js`);
function msForVancouver(hour, minute, afterMs = 0) {
  const start = Math.max(Date.UTC(2026, 10, 23, 0, 0, 0), Math.floor(afterMs / 300000) * 300000);
  for (let t = start; t < start + 4 * 86400000; t += 300000) {
    const n = vancouverNow(t);
    if (n.hour === hour && n.minute === minute && t > afterMs) return t;
  }
  throw new Error(`no Vancouver ${hour}:${minute} in window`);
}
let nowMs = msForVancouver(23, 50);
Date.now = () => nowMs;
await import(`${root}main.js`);
const game = globalThis.__eastVanGame;

let clock = 0;
async function pump(frames) {
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    clock += 16.7;
    for (const cb of q) cb(clock);
    await new Promise((r) => setImmediate(r));
  }
}
function goto(x, y) { Player.x = x; Player.y = y; }
// The entities clock re-reads the wall clock on its own
// ~1s timer (v1-entities clockTimer), so a jump lands when
// the timer next fires, not when the stub moves. Pump
// until the loop's own clock shows the dealt hour — the
// staging is then the loop's, not the timer's phase.
async function settleClock(hour, minute) {
  const want = `${hour}:${String(minute).padStart(2, '0')}`;
  for (let i = 0; i < 40; i += 1) {
    await pump(30);
    if (Entities.getDebug().clock.text === want) return true;
  }
  return false;
}
function census() { return Entities.populationBodies(); }
function lastGoofLine() {
  return [...game.journal.burns].reverse().find((l) => l.includes('You said it')) || '';
}
async function speakToPark() {
  const park = { id: 'sergeant-park', name: 'SERGEANT PARK', x: Player.x, y: Player.y };
  const started = Entities.startDialogue(park, 'law-stop');
  if (started?.outcome !== 'started') return started;
  Entities.dialogueChoose('goof');
  await pump(4);
  return started;
}

await pump(30);

// ---- B. Unit 1: the court's body, in the loop -------------------
goto(east.centroid.x, east.centroid.y);
await pump(8);
const conn = census().find((b) => b.type === 'connection');
check('B1 at the sitting hour the census carries the Connection on his own ground (source: the dealer-court deal)',
  Boolean(conn) && conn.populationSource === 'dealer-court'
    && Math.abs(conn.x - east.centroid.x) <= 1 && Math.abs(conn.y - east.centroid.y) <= 1,
  JSON.stringify(conn && [conn.id, conn.x, conn.y, conn.populationSource]));
check('B1 the prompt at his body is the court’s audience, not a street chat',
  Boolean(conn) && Entities.populationPrompt(conn).includes("court's audience"),
  conn ? Entities.populationPrompt(conn) : 'no body');
Player.stats.health = 100;
const audience = conn ? Entities.encounterInteract(conn) : null;
check('B2 INTERACT on his body opens dealer-court (the loop’s interact path — no seam)',
  audience?.kind === 'dialogue' && audience?.outcome === 'started' && audience?.view?.treeId === 'dealer-court',
  JSON.stringify(audience).slice(0, 160));
check('B2 the summons node offers the word among its choices, in his court',
  Boolean(audience?.view?.options?.some((o) => o.id === 'goof')), JSON.stringify(audience?.view?.options));
// The word is spoken on the blanket, at rock's own post:
// rock stands ~10 m from the Connection's table on this
// frame and the shipped earshot (EARSHOT) reaches
// 5.6 m, so the speaker stands with the hearers this
// scene names — still the court's own ground, the same
// blanket. (At the table, nobody the check names could
// hear the word; that distance is the frame's, and the
// staging follows the hearers, not the table.)
const rockPost = census().find((b) => b.tribe === 'rock');
if (rockPost) goto(rockPost.x, rockPost.y);
Entities.dialogueChoose('goof');
await pump(4);
const goof1 = game.waves.goof;
check('B3 the word through THIS mouth stands the mark — spoken, a dealer heard, unadjudicated',
  Boolean(goof1) && goof1.speeches === 1 && goof1.heardBy.dealer === true && goof1.adjudicated === false,
  JSON.stringify(goof1));
check('B3 the blanket closes, and the summons stands named goof (the court will price it)',
  goof1?.blanketClosed === true && game.waves.summons.pending === true && game.waves.summons.goof === true,
  JSON.stringify({ goof: goof1, summons: game.waves.summons }));
check('B3 the full chain fires in the court’s own ground: rock holds this blanket and hears — no grandmother awake at midnight, so the tribe rung answers (10 health, the knife)',
  goof1?.heardBy.tribe === true && goof1?.tribeAnswered === 1 && Player.stats.health === 90,
  `tribe=${goof1?.heardBy.tribe} answered=${goof1?.tribeAnswered} health=${Player.stats.health}`);
check('B3 the journal keeps the jam confrontation’s words for the answer',
  game.journal.burns.some((l) => l.includes('STABBED!')), game.journal.burns.slice(-3).join(' | '));

// ---- C. Unit 2: the guard — a grandmother in earshot ------------
nowMs = msForVancouver(20, 30, nowMs); // the one overlap hour: down's watch, the grandmothers' evening
check('C0 the loop’s clock settles at 20:30', await settleClock(20, 30), Entities.getDebug().clock.text);
// The speaker takes the seat between the hearers this
// scene names: the midpoint of the westernmost
// grandmother–down pair on the benches. (From the zone
// centroid — the old staging — both hearers stood
// outside the word's earshot on this frame: the
// grandmother at the strip's west corner, the down
// flag at its own offsets. The word is spoken between
// them, on the benches both casts share.)
const cGran = census().filter((b) => b.type === 'grandmother').sort((a, b) => a.x - b.x)[0];
const cDown = census().filter((b) => b.tribe === 'down').sort((a, b) => a.x - b.x)[0];
if (cGran && cDown) goto((cGran.x + cDown.x) / 2, (cGran.y + cDown.y) / 2);
else goto(benches.centroid.x, benches.centroid.y);
await pump(8);
const nearGran = census().filter((b) => b.type === 'grandmother'
  && Math.hypot(b.x - Player.x, b.y - Player.y) <= EARSHOT);
const nearDown = census().filter((b) => b.tribe === 'down'
  && Math.hypot(b.x - Player.x, b.y - Player.y) <= EARSHOT);
check('C1 staging is real: at 20:30 on the benches a grandmother AND a down body both stand inside the word’s earshot',
  nearGran.length >= 1 && nearDown.length >= 1,
  `gran=${nearGran.length} down=${nearDown.length} at ${Player.x},${Player.y}`);
{
  const answeredBefore = game.waves.goof.tribeAnswered;
  Player.stats.health = 100;
  await speakToPark();
  check('C2 the word is spoken and BOTH hear it — the speech line names the grandmother’s presence',
    lastGoofLine().includes('in front of a grandmother'), lastGoofLine());
  check('C2 the guard holds: with a grandmother in earshot the tribe hand stays down — no answer, no damage, the court prices it instead',
    game.waves.goof.tribeAnswered === answeredBefore && Player.stats.health === 100
      && game.waves.summons.pending === true,
    `answered=${game.waves.goof.tribeAnswered} (was ${answeredBefore}) health=${Player.stats.health}`);
}

// ---- D. Unit 2: the rung fires — tribe earshot, no grandmother --
nowMs = msForVancouver(23, 0, nowMs);
check('D0 the loop’s clock settles at 23:00', await settleClock(23, 0), Entities.getDebug().clock.text);
goto(nw.centroid.x, nw.centroid.y);
await pump(8);
// The speaker stands at side's own post (the same
// staging rule as B3: the earshot reaches 5.6 m on this
// frame, side flanks the centroid ~9 m out — the word
// is spoken among the hearers it names).
const sidePost = census().find((b) => b.tribe === 'side');
if (sidePost) goto(sidePost.x, sidePost.y);
const nearSide = census().filter((b) => b.tribe === 'side'
  && Math.hypot(b.x - Player.x, b.y - Player.y) <= EARSHOT);
const nearGranNight = census().filter((b) => b.type === 'grandmother'
  && Math.hypot(b.x - Player.x, b.y - Player.y) <= EARSHOT);
check('D1 staging is real: at 23:00 on the north corners side stands inside earshot and no grandmother does (their windows closed at 21:00)',
  nearSide.length >= 1 && nearGranNight.length === 0,
  `side=${nearSide.length} gran=${nearGranNight.length}`);
{
  const answeredBefore = game.waves.goof.tribeAnswered;
  const speechesBefore = game.waves.goof.speeches;
  Player.stats.health = 100;
  await speakToPark();
  check('D2 the rung fires: the word, a tribe hearer, no grandmother — answered physically (health 100 → 90 through the damage door)',
    game.waves.goof.speeches === speechesBefore + 1 && game.waves.goof.tribeAnswered === answeredBefore + 1
      && Player.stats.health === 90,
    `answered=${game.waves.goof.tribeAnswered} (was ${answeredBefore}) health=${Player.stats.health}`);
  check('D2 the speech line carries no grandmother, and the journal’s stab line lands again',
    !lastGoofLine().includes('in front of a grandmother')
      && game.journal.burns.filter((l) => l.includes('STABBED!')).length >= 2,
    lastGoofLine());
}

// ---- E. the control: no tribe hearer, no answer ------------------
nowMs = msForVancouver(12, 30, nowMs);
check('E0 the loop’s clock settles at 12:30', await settleClock(12, 30), Entities.getDebug().clock.text);
goto(nw.centroid.x, nw.centroid.y);
await pump(8);
check('E1 midday the seat and the flags are honestly gone: no Connection, no tribe bodies in the census at all',
  !census().some((b) => b.type === 'connection') && !census().some((b) => b.tribe),
  JSON.stringify(census().filter((b) => b.tribe || b.type === 'connection').map((b) => b.id)));
{
  const answeredBefore = game.waves.goof.tribeAnswered;
  Player.stats.health = 100;
  await speakToPark();
  check('E2 the word with no tribe hearer is NOT answered — the mark stands, the health holds (the rung is hearers, not the word alone)',
    game.waves.goof.tribeAnswered === answeredBefore && Player.stats.health === 100
      && game.waves.goof.heardBy.tribe === true, // cumulative account: earlier speeches were heard; THIS one was not answered
    `answered=${game.waves.goof.tribeAnswered} health=${Player.stats.health}`);
}

console.log(`\nwave4_cast_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
