// last_remainders_test.mjs — LAST-REMAINDERS PROOF.
//
// The two named unwired items from S6a's receipt, exercised
// in the SHIPPED loop (client/js/main.js booted headless,
// the integration_closure_test harness shape):
//
//   UNIT 1 — THE SPOKEN GOOF. The waves data (goof-economy)
//   prices the word, but no surface could speak it. Now the
//   'goof' dialogue CHOICE stands in dealer-court + law-stop:
//     control — two full conversations that never pick it,
//       plus a dawn settlement dealt by the loop's own day
//       cycle (the wall clock the loop reads is jumped across
//       the 07:00 Vancouver rollover): the mark never stands.
//     dealer-court — pick the word: the mark stands
//       (receipted in the journal), a dealer heard it so the
//       blanket closes (dealer commit + vendor buy refuse),
//       and the summons stands named goof.
//     the court — loopCourt convenes grandmother-court; the
//       treaty verdict lands (the ENDED handler's choices
//       read, fixed in this lane) and the word is adjudicated:
//       blanket reopens, a dealer commit settles again.
//     law-stop — pick the word to Sergeant Park: the law
//       heard it, arrest-as-rescue confiscates every held
//       bag (arrest-confiscation), the summons stands again.
//
//   UNIT 2 — THE TRUE BUS CAUSE. map.js discarded
//   stepTransit's hit event and main.js inferred 'bus' from
//   health + a bus centre within 40px. The event is threaded
//   now (Map.update returns it; the host names the cause
//   from the event):
//     negative — overlapping a DWELLING bus through direct
//       Map.update calls returns no hit event and costs less
//       than one hit of health (proximity is not the signal).
//     the kill — the player stands in a slow moving bus's
//       rect at one hit of health; the loop's own step lands
//       the hit; the stain reads 'bus', and the death
//       screen's lookup (ui.deathCauseLine) speaks the bus
//       epitaph for it.
//     a car kill through the loop's damage door (the funnel
//       v1's vehicle clips route through, cause 'traffic')
//       still reads 'traffic'.
//
// Run: node tools/last_remainders_test.mjs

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'last-remainders-test', maxTouchPoints: 0 }, configurable: true });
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

// ---- 0. the data surface: the word stands in both trees --------
{
  const bank = JSON.parse(await readFile(CLIENT_ROOT + 'data/dialogue-street.json', 'utf8'));
  const dc = bank.trees['dealer-court'].nodes.summons.options.find((o) => o.id === 'goof');
  check('dealer-court offers the word as a choice (to the connection, in his court)',
    Boolean(dc) && dc.next === 'refused' && dc.effect?.verb === 'goof', JSON.stringify(dc));
  const ls = bank.trees['law-stop'].nodes.stop.options.find((o) => o.id === 'goof');
  const goofed = bank.trees['law-stop'].nodes.goofed;
  check('law-stop offers the word as a choice, answered by dlg-065 (Park’s own arrest line)',
    Boolean(ls) && ls.next === 'goofed' && goofed?.line === 'dlg-065' && goofed?.end === true,
    JSON.stringify({ ls, goofed }));
}

const root = '../client/js/';
const { Player } = await import(`${root}player.js`);
const { Map: GameMap } = await import(`${root}map.js`);
const { Entities } = await import(`${root}v1-entities.js`);
const { Economy: Book } = await import(`${root}v1-economy.js`);
const { deathCauseLine } = await import(`${root}ui.js`);
const corners = await import(`${root}v1-corners.js`);
// The wall clock the loop reads, set to a dealt hour before
// boot (the §4b staging): 20:00 Vancouver, the dealing hour.
const { vancouverNow } = await import(`${root}weather.js`);
function msForVancouver(hour, minute, afterMs = 0) {
  const start = Math.max(Date.UTC(2026, 10, 23, 0, 0, 0), Math.floor(afterMs / 300000) * 300000);
  for (let t = start; t < start + 4 * 86400000; t += 300000) {
    const n = vancouverNow(t);
    if (n.hour === hour && n.minute === minute && t > afterMs) return t;
  }
  throw new Error(`no Vancouver ${hour}:${minute} in window`);
}
let nowMs = msForVancouver(20, 0);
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
async function press(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(2);
}
function goto(x, y) { Player.x = x; Player.y = y; }
async function findBody(predicate) {
  for (const zone of corners.ALL_ZONES) {
    if (!zone.centroid) continue;
    goto(zone.centroid.x, zone.centroid.y);
    await pump(6);
    const hit = Entities.populationBodies().find(predicate);
    if (hit) return hit;
  }
  return null;
}
// The death walk (respawn_body_test's idiom): pump until a
// NEW stain lands, walking the death screen with ACTION
// whenever the loop parks on it.
async function dieAndGetStain(prevStainId, cap = 30000) {
  let frames = 0;
  const fresh = () => (game.lastStain && game.lastStain.id !== prevStainId) ? game.lastStain : null;
  while (frames < cap && !fresh()) {
    if (game.state === 'dead') {
      await press('Space', ' ');
      await pump(60);
      frames += 65;
    } else {
      await pump(100);
      frames += 100;
    }
  }
  return fresh();
}
async function backToPlay(cap = 40) {
  for (let i = 0; i < cap && game.state !== 'play'; i += 1) {
    await press('Space', ' ');
    await pump(30);
  }
}

await pump(30);

// ---- 1. control: no word, no mark ------------------------------
check('the loop carries the waves (summons + goof account)',
  Boolean(game.waves && game.waves.summons && 'goof' in game.waves && typeof game.loopCourt === 'function'));
check('the mark is unset at boot', game.waves.goof === null && !game.waves.summons.goof,
  `goof=${JSON.stringify(game.waves.goof)}`);

const dealer0 = await findBody((b) => b.askItem);
check('a dealer stands on the block with an ask', Boolean(dealer0));
if (dealer0) {
  const started = Entities.startDialogue(dealer0, 'dealer-approach');
  check('control conversation opens (dealer-approach)', started?.outcome === 'started', JSON.stringify(started).slice(0, 120));
  Entities.dialogueChoose('good'); // the brush-off — a full conversation, no word in it
  await pump(4);
}
{
  const park = { id: 'sergeant-park', name: 'SERGEANT PARK', x: Player.x, y: Player.y };
  const started = Entities.startDialogue(park, 'law-stop');
  check('control conversation opens (law-stop)', started?.outcome === 'started', JSON.stringify(started).slice(0, 120));
  Entities.dialogueChoose('walk'); // "Am I free to go, Sergeant?" — released, no word
  await pump(4);
}
check('two full conversations without the word leave the mark unset',
  game.waves.goof === null && !game.waves.summons.goof, `goof=${JSON.stringify(game.waves.goof)}`);
// A full day: jump the wall clock across the 07:00 rollover —
// the loop's own day cycle settles the night (dealWaves runs:
// the summons triggers for burn/death evaluate, the waves deal).
nowMs = msForVancouver(7, 0, nowMs);
await pump(12);
check('across a full day (a dawn settlement dealt by the loop’s own day cycle) the mark never stands',
  game.waves.goof === null && !game.waves.summons.goof, `goof=${JSON.stringify(game.waves.goof)}`);
nowMs = msForVancouver(20, 0, nowMs); // the dealing hour again, for the cast below
await pump(10);

// ---- 2. earn + buy: the blanket starts OPEN --------------------
game.propose({ type: 'rep-grant', amount: 200, source: 'remainders-test' });
game.propose({ type: 'cash-handled', amount: 120000, source: 'remainders-test' });
game.propose({ type: 'faction-adjust', faction: 'DEALERS', delta: 30, source: 'remainders-test' });
for (let i = 0; i < 40 && game.governor.totals().tier !== 'T2'; i += 1) await pump(6);
check('the ladder stands at T2 (dealing gate open)', game.governor.totals().tier === 'T2', game.governor.totals().tier);
const dealer = await findBody((b) => b.askItem);
check('a dealer stands with an ask at the dealing hour', Boolean(dealer));
const offer = dealer ? game.loopDealerInspect(dealer) : null;
check('the blanket starts open: inspect deals the bag behind the ask', Boolean(offer?.ok), JSON.stringify(offer).slice(0, 140));
const commit0 = dealer ? game.loopDealerCommit(dealer) : null;
check('the blanket starts open: the commit settles and the bag lands in holdings',
  Boolean(commit0?.ok) && game.dealing.getHoldings().bags.length >= 1, JSON.stringify(commit0).slice(0, 140));

// ---- 3. the word, in the dealer's court -------------------------
const courtStart = dealer ? Entities.startDialogue(dealer, 'dealer-court') : null;
check('dealer-court opens on the dealer’s body', courtStart?.outcome === 'started', JSON.stringify(courtStart).slice(0, 140));
check('the summons node offers the word among its choices',
  Boolean(courtStart?.view?.options?.some((o) => o.id === 'goof')), JSON.stringify(courtStart?.view?.options));
Entities.dialogueChoose('goof');
await pump(4);
const goof1 = game.waves.goof;
check('the mark stands: spoken once, to a dealer, unadjudicated',
  Boolean(goof1) && goof1.speeches === 1 && goof1.heardBy.dealer === true && goof1.adjudicated === false,
  JSON.stringify(goof1));
check('the mark is receipted in the journal (the block heard)',
  game.journal.burns.some((l) => l.includes('You said it')), game.journal.burns.slice(-2).join(' | '));
check('the summons stands, named goof', game.waves.summons.pending === true && game.waves.summons.goof === true,
  JSON.stringify(game.waves.summons));
check('rung 1: the blanket is closed', goof1?.blanketClosed === true, JSON.stringify(goof1));
const bagsBeforeGate = game.dealing.getHoldings().bags.length;
const gatedCommit = dealer ? game.loopDealerCommit(dealer) : null;
check('the closed blanket refuses a dealer commit (nothing settles)',
  gatedCommit?.ok === false && gatedCommit?.code === 'blanket-closed'
    && game.dealing.getHoldings().bags.length === bagsBeforeGate,
  JSON.stringify(gatedCommit));
const vendor = await findBody((b) => b.identityId === 'eli_2018' || b.identityId === 'tina_2010');
if (vendor) {
  const gatedVendor = game.loopVendorBuy(vendor, 'soup');
  check('the closed blanket refuses a vendor buy too (Eli/Tina sell off the same blanket)',
    gatedVendor?.ok === false && gatedVendor?.code === 'blanket-closed', JSON.stringify(gatedVendor));
} else {
  check('the closed blanket refuses a vendor buy too (Eli/Tina sell off the same blanket)', false, 'no Eli/Tina body dealt at 20:00');
}

// ---- 4. the court prices the word -------------------------------
const bench = corners.ALL_ZONES.find((z) => z.kind === 'benches' && z.centroid);
if (bench) goto(bench.centroid.x, bench.centroid.y);
await pump(6);
const convened = game.loopCourt();
check('the summons convenes the court where it stands (loopCourt)', convened === true);
Entities.dialogueChoose('business');
Entities.dialogueChoose('treaty');
await pump(4);
check('the court’s verdict lands: treaty granted', game.waves.treaty === true, `treaty=${game.waves.treaty}`);
check('the word is adjudicated by the hearing; the blanket reopens',
  game.waves.goof?.adjudicated === true && game.waves.goof?.blanketClosed === false,
  JSON.stringify(game.waves.goof));
game.propose({ type: 'cash-handled', amount: 120000, source: 'remainders-test' });
const dealer2 = await findBody((b) => b.askItem);
const offer2 = dealer2 ? game.loopDealerInspect(dealer2) : null;
const commit2 = dealer2 ? game.loopDealerCommit(dealer2) : null;
check('after the court, a dealer commit settles again',
  Boolean(offer2?.ok) && Boolean(commit2?.ok), JSON.stringify({ offer2, commit2 }).slice(0, 180));

// ---- 5. the word, to the law ------------------------------------
check('the player holds a bag for the law to confiscate', game.dealing.getHoldings().bags.length >= 1,
  JSON.stringify(game.dealing.getHoldings()));
{
  const park = { id: 'sergeant-park', name: 'SERGEANT PARK', x: Player.x, y: Player.y };
  const started = Entities.startDialogue(park, 'law-stop');
  check('law-stop opens (Sergeant Park)', started?.outcome === 'started', JSON.stringify(started).slice(0, 120));
  check('the stop offers the word among its choices',
    Boolean(started?.view?.options?.some((o) => o.id === 'goof')), JSON.stringify(started?.view?.options));
  Entities.dialogueChoose('goof');
  await pump(4);
}
const goof2 = game.waves.goof;
check('the mark records the second speech, and the law among its hearers',
  Boolean(goof2) && goof2.speeches === 2 && goof2.heardBy.law === true, JSON.stringify(goof2));
check('rung 4: arrest as rescue — every held bag confiscated, as usual',
  game.dealing.getHoldings().bags.length === 0
    && game.journal.burns.some((l) => l.includes('Sergeant Park took you in')),
  `bags=${game.dealing.getHoldings().bags.length} journal=${game.journal.burns.slice(-2).join(' | ')}`);
check('the second speech calls the court in again (a new debt, unpriced)',
  game.waves.summons.pending === true && game.waves.summons.goof === true && goof2?.adjudicated === false,
  JSON.stringify({ summons: game.waves.summons, goof: goof2 }));

// ---- 6. the bus: proximity is not the signal ---------------------
await backToPlay();
goto(GameMap.spawnPoints[0].x, GameMap.spawnPoints[0].y);
Player.stats.health = 100;
let dwelling = null;
for (let i = 0; i < 1200 && !dwelling; i += 1) {
  GameMap.update(0.25, Player, 12);
  dwelling = GameMap.buses.find((b) => b.dwelling) || null;
}
check('a dwelling bus stands somewhere on the map', Boolean(dwelling));
if (dwelling) {
  goto(dwelling.x + dwelling.width / 2, dwelling.y + dwelling.height / 2);
  const health0 = Player.stats.health;
  let hitEvents = 0;
  for (let i = 0; i < 4; i += 1) {
    const events = GameMap.update(0.25, Player, 12) || [];
    hitEvents += events.filter((e) => e && e.type === 'hit').length;
  }
  check('overlapping a dwelling bus: Map.update returns NO hit event (the event, not proximity, is the signal)',
    hitEvents === 0, `hitEvents=${hitEvents}`);
  check('and it costs less than one hit of health', health0 - Player.stats.health < 24,
    `health ${health0} → ${Player.stats.health}`);
}

// ---- 7. the bus: a real hit names its own cause ------------------
Player.stats.health = 100;
await pump(3); // the loop's own rule clears any stale named cause above half health
// Sim buses cruise at ~200px/s: a standing player gets one
// ~35-step overlap window per pass, and the hit cooldown
// (1.25s) can outlast it. So the player stands ON the bus —
// re-placed at its centre every few frames, tracked by id —
// until the hazard's own step lands the hit. If the tracked
// bus dwells (hazard off) or an ambient death beats the bus
// to the kill, the attempt ends and the next bus is tried.
let busStain = null;
for (let attempt = 0; attempt < 8 && !busStain; attempt += 1) {
  let target = null;
  goto(GameMap.spawnPoints[0].x, GameMap.spawnPoints[0].y);
  for (let i = 0; i < 1200 && !target; i += 1) {
    Player.stats.health = 100;
    // Prospect on the LOOP's own clock (game.hour — the hour
    // main.js passes Map.update), never a private hour: the
    // GTFS sim anchors its schedule to the caller's hour and
    // re-anchors on >0.5h drift, re-dealing the whole fleet —
    // a bus found at another hour ceases to exist on the
    // loop's first step, before it can ever hit. (§6 above
    // prospects at 12 but asserts through direct calls only,
    // so its clock is its own; the kill here must land
    // through the loop, so its clock must be the loop's.)
    GameMap.update(0.25, Player, game.hour);
    target = GameMap.buses.find((b) => !b.dwelling && b.speed > 0) || null;
  }
  if (!target) break;
  Player.stats.health = 100;
  await pump(3);
  Player.stats.health = 24; // exactly one hit (BUS_TUNING.hitDamage)
  const prevStainId = game.lastStain?.id || null;
  for (let f = 0; f < 900 && !busStain; f += 5) {
    const b = GameMap.buses.find((bb) => bb.id === target.id);
    if (!b || b.dwelling) break;
    goto(b.x + b.width / 2, b.y + b.height / 2);
    await pump(5);
    if (game.state === 'dead') busStain = await dieAndGetStain(prevStainId, 3000);
    else if (game.lastStain && game.lastStain.id !== prevStainId) busStain = game.lastStain;
  }
  if (busStain && busStain.cause !== 'bus') { // an ambient death is not this proof — retry
    busStain = null;
    await backToPlay();
    Player.stats.health = 100;
    await pump(3);
  }
}
check('a real bus hit, landed by the loop’s own step, kills — and the stain carries it',
  Boolean(busStain), 'no bus-kill stain across attempts');
check('the stain’s cause is ‘bus’ — named by the hit event, not inferred',
  busStain?.cause === 'bus', `cause=${busStain?.cause}`);
check('the death screen speaks the bus epitaph for that stain (ui.deathCauseLine)',
  deathCauseLine(busStain?.cause) === 'The bus did not stop. It never stops.',
  deathCauseLine(busStain?.cause));
check('the epitaph table holds its other lines (traffic; the standing fallback)',
  deathCauseLine('traffic') === 'The street collects its tolls in person.'
    && deathCauseLine('no-such-cause') === 'The block took you. It does not say why.');

// ---- 8. a car kill still reads ‘traffic’ --------------------------
await backToPlay();
Player.stats.health = 100;
await pump(3);
{
  const prevStainId = game.lastStain?.id || null;
  game.loopDamage(1000, 'traffic'); // the funnel v1's vehicle clips route through
  // 'traffic' is a SURVIVABLE cause at the door (Lane C): the
  // first lethal clip downs the body at 1 HP and the ambulance
  // is already rolling — that downing is the pinned design
  // (death_causes_test), not a failed kill. The kill is the
  // second clip landing while the body is down: receiveDamage
  // names it dead with the cause, and the stain must read it.
  game.loopDamage(1000, 'traffic');
  const trafficStain = await dieAndGetStain(prevStainId, 6000);
  check('a car kill through the damage door still reads ‘traffic’',
    trafficStain?.cause === 'traffic', `cause=${trafficStain?.cause}`);
}
await backToPlay();

console.log(`\nlast_remainders_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
