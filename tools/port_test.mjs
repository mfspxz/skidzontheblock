// port_test.mjs — WO-5 PROOF: THE PORT OF VANCOUVER.
//
// The set piece north of the block, proven at three depths:
//
//   A. THE MODULE (client/js/systems/port.js, pure):
//      - the pile catalogue carries Zack's four kinds plus
//        the lane's twenty-plus more;
//      - geography follows the real shore: water north, Crab
//        Park west of the dock, the dock at the foot of Main
//        between the park and the yard, the yard north of
//        Powell's kerb;
//      - the field is DEALT by date: two dates deal different
//        fields, the same date replays byte-identical, and
//        blocked slots (real warehouse ground) are never
//        dealt a pile;
//      - a crane cycle relocates a pile: the pile's slot
//        changes and the relocation is receipted in events;
//      - the sleep hazard is dealt from its public bag: over
//        2,000 dealt nights the death cards land at the bag's
//        rate, every death cause is in stain.js's closed
//        vocabulary, and ui.js has an epitaph for each.
//
//   B. THE MAP (client/js/map.js grid): the yard spot, the
//      park, and the dock stand on walkable ground; the water
//      is solid; a body-wide corridor up Main Street from
//      Powell reaches the shore.
//
//   C. THE SHIPPED LOOP (main.js booted headless, the
//      integration_closure harness): the port state and the
//      yard sleep spot are live in the loop; standing at the
//      spot marks it; a collapse there deals the port card
//      onto the night report — a quiet card leaves the body
//      alive, a death card kills it and the stain carries
//      the port's own cause. The night's seed is dealt
//      face-up by this suite (a wall-clock the loop reads,
//      chosen because its dealt card is the one under test —
//      the doctrine's own move, never a rigged roll).
//
// Run: node tools/port_test.mjs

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'port-test', maxTouchPoints: 0 }, configurable: true });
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

const root = '../client/js/';
const Port = await import(`${root}systems/port.js`);
const { normalizeCause, DEATH_CAUSES, ghostSkin } = await import(`${root}stain.js`);
const { deathCauseLine } = await import(`${root}ui.js`);
const { CONFIG } = await import(`${root}config.js`);
const { Map: GameMap } = await import(`${root}map.js`);

// ================= A. THE MODULE =====================================

// --- the catalogue -----------------------------------------------------
check('the pile catalogue carries at least 24 kinds', Port.PILE_KINDS.length >= 24, `${Port.PILE_KINDS.length}`);
for (const id of ['literal-pills', 'coke-lego', 'breaking-bad-ads', 'mattress-king']) {
  check(`Zack's kind stands in the catalogue: ${id}`, Boolean(Port.pileKind(id)));
}
check('the Mattress King board says the words', Port.pileKind('mattress-king').mark === 'HUMAN! TRAFFI-KING!', Port.pileKind('mattress-king').mark);
check('pile kind ids are unique', new Set(Port.PILE_KINDS.map((k) => k.id)).size === Port.PILE_KINDS.length);

// --- geography -----------------------------------------------------------
const g = Port.PORT_GEO;
check('the yard stands north of Powell\u2019s kerb', g.yard.y + g.yard.height < g.powellNorthY, `yard bottom ${g.yard.y + g.yard.height} vs kerb ${g.powellNorthY}`);
check('Crab Park is west of the dock', g.crabPark.x + g.crabPark.width <= g.dock.x + 20, `park east ${g.crabPark.x + g.crabPark.width} dock west ${g.dock.x}`);
check('the dock stands between the park and the yard', g.dock.x + g.dock.width <= g.yard.x + 20, `dock east ${g.dock.x + g.dock.width} yard west ${g.yard.x}`);
check('the dock stands on the Main Street line', Math.abs((g.dock.x + g.dock.width / 2) - g.mainX) <= 2, `dock centre ${g.dock.x + g.dock.width / 2} main ${g.mainX}`);
check('the water is north of the park and the yard', g.water.y + g.water.height <= g.crabPark.y && g.water.y + g.water.height <= g.yard.y);
check('the dock juts into the water', g.dock.y < g.water.y + g.water.height && g.dock.y + g.dock.height > g.water.y + g.water.height);
check('region lookup names the ground', Port.portRegionAt(g.crabPark.x + 40, g.crabPark.y + 40) === 'crab-park'
  && Port.portRegionAt(g.dock.x + g.dock.width / 2, 60) === 'dock'
  && Port.portRegionAt(g.yard.x + 400, g.yard.y + 100) === 'port-yard'
  && Port.portRegionAt(g.mainX + 3000, 60) === 'water');

// --- the dealt field -------------------------------------------------------
const fieldA1 = Port.dealPortField('2026-11-23');
const fieldA2 = Port.dealPortField('2026-11-23');
const fieldB = Port.dealPortField('2026-11-24');
const grid = (f) => f.slots.map((s) => {
  const p = f.piles.find((x) => x.slot === s.index);
  return p ? p.kindId : '.';
}).join('|');
check('the same date replays the identical field', grid(fieldA1) === grid(fieldA2));
check('two different dates deal different pile fields', grid(fieldA1) !== grid(fieldB));
check('the field is populated (piles on most open slots)', fieldA1.piles.length >= 30, `${fieldA1.piles.length} piles`);
check('every dealt pile kind is in the catalogue', fieldA1.piles.every((p) => Boolean(Port.pileKind(p.kindId))));
check('no two piles share a slot', new Set(fieldA1.piles.map((p) => p.slot)).size === fieldA1.piles.length);
const blockedField = Port.dealPortField('2026-11-23', Port.PORT_DIALS, (slot) => slot.index < 5);
check('blocked slots are never dealt a pile', blockedField.piles.every((p) => p.slot >= 5)
  && JSON.stringify(blockedField.blockedSlots) === JSON.stringify([0, 1, 2, 3, 4]));

// --- cranes ------------------------------------------------------------------
{
  const state = Port.createPortState({ dateKey: '2026-11-23' });
  const before = new Map(state.field.piles.map((p) => [p.id, p.slot]));
  let steps = 0;
  while (!state.events.length && steps < 20000) { Port.updatePort(state, 0.5); steps += 1; }
  check('a crane cycle relocates a pile', state.events.length >= 1, `no relocation in ${steps} steps`);
  const ev = state.events[0];
  const pile = state.field.piles.find((p) => p.id === ev.pileId);
  check('the relocation is receipted (crane, pile, from, to)', ev.type === 'relocate' && Boolean(ev.craneId) && ev.from !== ev.to && before.get(ev.pileId) === ev.from, JSON.stringify(ev));
  check('the pile stands on its new slot', pile && pile.slot === ev.to && !pile.liftedBy);
  check('the pile count is conserved', state.field.piles.length === before.size);
  // Keep working it: more relocations accumulate, piles never duplicate slots.
  for (let i = 0; i < 4000; i += 1) Port.updatePort(state, 0.5);
  const slotsUsed = state.field.piles.filter((p) => !p.liftedBy).map((p) => p.slot);
  check('cranes keep working without ever stacking two piles on a slot', new Set(slotsUsed).size === slotsUsed.length && state.events.length >= 2, `${state.events.length} events`);
}

// --- the sleep hazard ---------------------------------------------------------
{
  const bagCards = Port.PORT_DIALS.sleepHazardBag.reduce((s, e) => s + e.count, 0);
  const bagDeaths = Port.PORT_DIALS.sleepHazardBag
    .filter((e) => Port.PORT_SLEEP_OUTCOMES[e.id].death)
    .reduce((s, e) => s + e.count, 0);
  check('the hazard bag is a dial with a public composition', bagCards === 20 && bagDeaths === 5, `${bagDeaths}/${bagCards} kill`);
  const N = 2000;
  let deaths = 0;
  let rousts = 0;
  let allCausesValid = true;
  let allCardsInBag = true;
  const bagIds = new Set(Port.PORT_DIALS.sleepHazardBag.map((e) => e.id));
  for (let i = 0; i < N; i += 1) {
    const card = Port.dealPortSleepCard(`night-${i}`);
    if (!bagIds.has(card.card)) allCardsInBag = false;
    if (card.death) {
      deaths += 1;
      if (!DEATH_CAUSES.includes(card.cause) || normalizeCause(card.cause) !== card.cause) allCausesValid = false;
    }
    if (card.movedOn) rousts += 1;
  }
  const rate = deaths / N;
  const dealtRate = bagDeaths / bagCards;
  check('the sleep roll fires at its dealt rate over 2,000 nights', Math.abs(rate - dealtRate) <= 0.03, `dealt ${dealtRate}, fired ${rate}`);
  check('the roust card fires too (the port pigs are in the bag)', rousts > 40, `${rousts} rousts`);
  check('every death outcome cause is in the closed vocabulary', allCausesValid);
  check('every dealt card is a bag card', allCardsInBag);
  check('the same seed replays the same card', Port.dealPortSleepCard('night-7').card === Port.dealPortSleepCard('night-7').card);
  check('the shipped epitaph speaks of the drug box', deathCauseLine('shipped').includes('drug box'), deathCauseLine('shipped'));
  check('the crushed epitaph is its own line', deathCauseLine('crushed') !== deathCauseLine('dead') && deathCauseLine('crushed').includes('crane'), deathCauseLine('crushed'));
  check('a crushed ghost lies flat', ghostSkin('crushed', 'T0').style === 'flat');
}

// ================= B. THE MAP ============================================
{
  const T = CONFIG.TILE;
  const solid = (x, y) => GameMap.isSolid(Math.floor(x / T), Math.floor(y / T));
  check('the port sleep spot stands on walkable ground', !solid(Port.PORT_SPOT.x, Port.PORT_SPOT.y));
  check('Crab Park stands on walkable ground', !solid(g.crabPark.x + 800, g.crabPark.y + 90));
  check('the dock stands on walkable ground', !solid(g.dock.x + g.dock.width / 2, g.water.height - 150));
  check('the water is solid (you do not walk to North Van)', solid(g.mainX + 3000, 60) && solid(g.crabPark.x + 300, 60));
  // A body-wide corridor up Main from Powell to the shore:
  // at every step north, some body-width lane on the roadway
  // is clear (bodies walk around a blocked centreline tile;
  // a walled street has no lane at all). Bounds restated on
  // the life-size frame (v13 integration): from just north of
  // Powell's kerb to the waterline, the lane scan ±3.25 m
  // around the centreline, the body probe ~1 m × 1.5 m.
  const bodyClear = (x, y) => !solid(x - 16, y - 24) && !solid(x + 16, y - 24) && !solid(x - 16, y + 24) && !solid(x + 16, y + 24);
  let corridorOk = true;
  for (let y = g.powellNorthY - 32; y >= g.water.height; y -= 64) {
    let lane = false;
    for (let x = g.mainX - 104; x <= g.mainX + 104 && !lane; x += 8) lane = bodyClear(x, y);
    if (!lane) { corridorOk = false; console.log(`  corridor blocked at y=${y}`); }
  }
  check('a body can walk Main Street from Powell to the shore', corridorOk);
}

// ================= C. THE SHIPPED LOOP =====================================
const { Player } = await import(`${root}player.js`);
const { vancouverNow } = await import(`${root}weather.js`);
function msForVancouver(hour, minute) {
  const start = Date.UTC(2026, 10, 23, 0, 0, 0);
  for (let t = start; t < start + 3 * 86400000; t += 300000) {
    const n = vancouverNow(t);
    if (n.hour === hour && n.minute === minute) return t;
  }
  throw new Error(`no Vancouver ${hour}:${minute} in window`);
}
const nowMs = msForVancouver(20, 0);
const realDateNow = Date.now;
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

await pump(30);
if (game.state !== 'play') { await press('Space', ' '); await pump(4); }
if (game.state !== 'play') { await press('Space', ' '); await pump(4); }
check('the loop is in play', game.state === 'play', `state=${game.state}`);
check('the loop carries the port state', Boolean(game.portState && game.portState.field && game.portState.cranes.length === 2));
check('the yard sleep spot stands in the loop\u2019s registry', Boolean(game.spotRegistry.get('spot-port-yard')));
check('the loop\u2019s port field is dealt for the loop\u2019s day', game.portState.dateKey === (game.dayCycle.dayKey() || 'day'), game.portState.dateKey);

// Cranes move in the loop.
{
  const x0 = game.portState.cranes[0].x;
  await pump(240);
  check('the cranes work in the loop (state advances, a crane has moved)', game.portState.elapsedSec > 0 && game.portState.cranes.some((c) => c.x !== x0 || c.phase !== 'seek'), `elapsed=${game.portState.elapsedSec}`);
}

// Sleep at the port, twice: a quiet card, then a death card.
// The night seed is `${dayKey}:${deaths}:${Date.now()}` — the
// suite picks the wall clock whose dealt card is under test.
function dealtCardFor(timestamp) {
  const seed = `${game.dayCycle.dayKey() || 'night'}:${game.account.deaths}:${timestamp}`;
  return Port.dealPortSleepCard(seed);
}
function findClockFor(wantDeath) {
  for (let t = nowMs; t < nowMs + 400000; t += 137) {
    const card = dealtCardFor(t);
    if (wantDeath ? card.death : card.card === 'quiet') return { t, card };
  }
  throw new Error('no suitable wall clock in window');
}
async function sleepAtPort() {
  Player.x = Port.PORT_SPOT.x;
  Player.y = Port.PORT_SPOT.y;
  await pump(6);
  game.survival.exhaustion = 100;
  await pump(30);
}

{
  const { t, card } = findClockFor(false);
  Date.now = () => t;
  const deathsBefore = game.account.deaths;
  await sleepAtPort();
  check('standing at the yard spot marks it as the chosen spot', game.character.sleepSpotId === 'spot-port-yard', game.character.sleepSpotId);
  check('the quiet card is receipted on the night report', game.lastNight && game.lastNight.portHazard && game.lastNight.portHazard.card === 'quiet', JSON.stringify(game.lastNight && game.lastNight.portHazard));
  check('the quiet card leaves the body alive', game.account.deaths === deathsBefore && Player.stats.health > 0, `deaths ${deathsBefore}->${game.account.deaths} hp=${Player.stats.health}`);
  // Wake fully before the second night: the sleeper store
  // emptying is the loop's own wake signal (endNightSleep
  // removes the body). Sleeping the whole restore out takes
  // as many frames as it takes.
  for (let i = 0; i < 400 && game.sleeperStore.list().length; i += 1) await pump(30);
  check('the body woke from the quiet night', game.sleeperStore.list().length === 0);
}
{
  const { t, card } = findClockFor(true);
  Date.now = () => t;
  const deathsBefore = game.account.deaths;
  await sleepAtPort();
  await pump(30);
  check('the death card is receipted on the night report', game.lastNight && game.lastNight.portHazard && game.lastNight.portHazard.card === card.card, JSON.stringify(game.lastNight && game.lastNight.portHazard));
  check('sleeping at the port killed the body', game.account.deaths === deathsBefore + 1, `deaths ${deathsBefore}->${game.account.deaths}`);
  check('the stain carries the port\u2019s own cause', Boolean(game.lastStain) && game.lastStain.cause === card.cause, `stain=${game.lastStain && game.lastStain.cause} card=${card.cause}`);
  check('the death screen epitaph for that cause is the port\u2019s', Boolean(game.lastStain) && deathCauseLine(game.lastStain.cause) === deathCauseLine(card.cause) && deathCauseLine(card.cause) !== deathCauseLine('dead'));
}
Date.now = realDateNow;

console.log(`\nport_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
