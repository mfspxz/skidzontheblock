// integration_closure_test.mjs — S6a INTEGRATION PROOF.
//
// A scripted life in the SHIPPED loop (client/js/main.js
// booted headless, the promotion_loop_test harness shape):
// the closure wave-1 systems, exercised through the loop's
// own seams — never by calling the lane modules directly.
//
//   earn T2 (Lane A's propose path)
//   → buy product from a dealer, bag checked first
//     (loopDealerInspect before loopDealerCommit)
//   → serve a buyer at the stall (loopServe)
//   → governor fold moved + purse exact (three-way:
//     book cash, governor cash-handled, dealing ledger)
//   → the pool bridge carries jam-inventory product into
//     the book at the serve boundary, receipted
//   → a witnessed deal raises LAW via a landed report
//   → answer the fairy phone (battery drains on use)
//   → eat a meal (hunger — the fullness value — rises)
//   → die by a named cause → the stain carries it
//
// Run: node tools/integration_closure_test.mjs

import { readFile } from 'node:fs/promises';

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'integration-closure-test', maxTouchPoints: 0 }, configurable: true });
// The loop's own data files serve from disk (the shipped
// game reads them over HTTP; the harness reads the same
// bytes from the repo). Anything else 404s, as offline.
globalThis.fetch = async (url) => {
  const path = String(url).split('?')[0];
  let file = null;
  if (path.startsWith('file://')) file = path.slice(7);
  else if (!path.startsWith('http')) file = `/home/hatch/workspace/skidzontheblock/client/${path.replace(/^\//, '')}`;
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
const { Player } = await import(`${root}player.js`);
const { V1 } = await import(`${root}v1.js`);
const { Map: GameMap } = await import(`${root}map.js`);
const { Entities } = await import(`${root}v1-entities.js`);
const { Economy: Book } = await import(`${root}v1-economy.js`);
const { Economy: JamEconomy } = await import(`${root}systems/economy.js`);
const corners = await import(`${root}v1-corners.js`);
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
    if (hit) return { body: hit, zone };
  }
  return null;
}

await pump(30);

// ---- the closure is IN the loop -------------------------------
check('the loop carries the closure systems (dealing, witnesses, quests, food line, waves)',
  Boolean(game.dealing && game.witnesses && game.quests && game.foodLine && game.waves
    && typeof game.loopServe === 'function' && typeof game.loopDealerInspect === 'function'
    && typeof game.loopEat === 'function' && typeof game.loopDamage === 'function'),
  `dealing=${!!game.dealing} witnesses=${!!game.witnesses}`);

// ---- 1. earn T2, Lane A's path --------------------------------
check('the ladder starts at T0', game.governor.totals().tier === 'T0', game.governor.totals().tier);
game.propose({ type: 'rep-grant', amount: 200, source: 'closure-test' });
game.propose({ type: 'cash-handled', amount: 120000, source: 'closure-test' });
// T2's third need is a standing: some faction's meter at
// 25+ — proposed in the governor's own vocabulary (the
// shape Factions.adjust writes), the loop's earn door.
game.propose({ type: 'faction-adjust', faction: 'DEALERS', delta: 30, source: 'closure-test' });
// The proposals ride the sync door (applied locally, queued
// for the wire) and tryPromote climbs one tier per settled
// check — give the loop its frames.
for (let i = 0; i < 40 && game.governor.totals().tier !== 'T2'; i += 1) await pump(6);
check('propose + the per-step check promote the ladder to T2 (dealing gate open)',
  game.governor.totals().tier === 'T2', game.governor.totals().tier);

// ---- 2. buy from a dealer, bag checked first -------------------
const found = await findBody((b) => b.askItem);
check('a dealer stands on the block with an ask', Boolean(found), 'no askItem body in any zone');
const dealer = found.body;
const offer = game.loopDealerInspect(dealer);
check('step 1 — the bag is CHECKED before any money moves (inspect deals the bag behind the ask)',
  offer.ok && Number.isFinite(offer.check?.trueGrams) && typeof offer.check?.purityRead === 'string',
  JSON.stringify(offer).slice(0, 160));
const purse0 = Book.cash;
const commit = game.loopDealerCommit(dealer);
check('step 2 — trust commits: the checked bag lands in holdings',
  commit.ok && game.dealing.getHoldings().bags.length >= 1, JSON.stringify(commit).slice(0, 160));
check('the purse paid exactly the ask', Book.cash === purse0 - offer.price,
  `purse ${purse0} → ${Book.cash}, ask $${offer.price}`);

// The serve answers the queue's FIRST waiting order (the
// engine deals it first), so the player needs a bag of
// exactly its product. Casts and dealt bags vary by hour —
// the search is inspect-first across every dealer standing
// (a bag is only committed once its dealt product is READ
// and matches), with the catalog as the deterministic
// fallback for 'side' (green_label always deals side).
async function scanZones(visit) {
  for (const zone of corners.ALL_ZONES) {
    if (!zone.centroid) continue;
    goto(zone.centroid.x, zone.centroid.y);
    await pump(6);
    const bodies = Entities.populationBodies();
    const hit = await visit(bodies, zone);
    if (hit) return hit;
  }
  return null;
}
async function ensureServableBag() {
  const waiting = game.dealing.queue().find((o) => o.state === 'waiting');
  if (!waiting) return null;
  if (game.dealing.getHoldings().bags.some((b) => b.product === waiting.product)) return waiting;
  const committed = await scanZones(async (bodies) => {
    for (const body of bodies) {
      if (!body.askItem) continue;
      const o = game.loopDealerInspect(body);
      if (o.ok && o.bag?.product === waiting.product) {
        const c = game.loopDealerCommit(body);
        if (c.ok) return waiting;
      }
    }
    return null;
  });
  if (committed) return committed;
  if (waiting.product === 'side') {
    const bought = Book.buy('green_label', 1, { reason: 'closure-test', source: 'till' });
    if (bought.ok) return waiting; // loopServe bags it at the boundary
  }
  return game.dealing.getHoldings().bags.some((b) => b.product === waiting.product) ? waiting : null;
}

// ---- 3. serve a buyer; fold + purse exact; the pool bridge -----
// The bridge's input, written the shipped way: the jam
// encounter surface lands bought product in the JAM
// inventory (v1-entities' surfaceEncounterResult writes
// state.inventory[item] += qty). One black_market unit
// stands there as that surface leaves it.
const jamState = V1.getDebugState().state;
jamState.inventory.black_market = (jamState.inventory.black_market || 0) + 1;
const waiting1 = await ensureServableBag();
check('a waiting buyer wants a product the player holds', Boolean(waiting1),
  `queue=${JSON.stringify(game.dealing.queue())} holdings=${JSON.stringify(game.dealing.getHoldings())}`);
// The bridge baseline is read AFTER the dealer buys (a
// commit also lands its item in the book — Lane B's shape)
// and before the stall's pumps: the serve's own delta is
// then exactly the bridged unit.
const bookProduct0 = Book.inventory.black_market || 0;
goto(JamEconomy.stall.x, JamEconomy.stall.y);
await pump(4);
const fold0 = game.governor.totals().cashHandled;
const purse1 = Book.cash;
const served = game.loopServe();
await pump(4);
const sales = game.dealing.getLedger().filter((e) => e.kind === 'sale');
const sale = sales[sales.length - 1];
const dollars = sale?.data?.dollars;
check('the serve settles in the loop (loopServe claims the press at the stall)', served === true && Boolean(sale),
  `served=${served} sales=${sales.length}`);
check('purse exact: the book gained exactly the ledgered sale dollars',
  sale && Book.cash === purse1 + dollars, `purse ${purse1} → ${Book.cash}, sale=${JSON.stringify(sale)}`);
check('governor fold moved by the same sale, in cents',
  sale && game.governor.totals().cashHandled === fold0 + dollars * 100,
  `fold ${fold0} → ${game.governor.totals().cashHandled}`);
check('POOL BRIDGE: jam-inventory product crossed into the book at the dealing boundary, receipted',
  (Book.inventory.black_market || 0) === bookProduct0 + 1
    && Book.verifyHistory().ok
    && Book.history.some((e) => e.reason === 'pool-bridge'),
  `book black_market ${bookProduct0} → ${Book.inventory.black_market}, bridge entries=${Book.history.filter((e) => e.reason === 'pool-bridge').length}`);

// ---- 4. witnesses in the loop -----------------------------------
// (a) THE DEAL, OBSERVED: a fresh dealer buy, committed
// where the census stands. The commit registers a dealing
// act at the dealer's position; the loop's per-step
// observe() runs it against the bodies present —
// somebody's awareness must move off 'unaware'.
// (The serve's own act registers at the stall, which stands
// on open street where the census never deals a body —
// the geometry gap is named in the S6a receipt; the report
// pipeline below is proven end-to-end in the same loop.)
const dealSpot = await scanZones(async (bodies) => {
  const d = bodies.find((b) => b.askItem);
  return d ? { dealerBody: d } : null;
});
let commit2 = { ok: false };
let awareness = [];
if (dealSpot) {
  // Stand ON the dealer's point: the census is zone-scoped,
  // and the dealer's own ground is their zone by
  // construction (an offset can cross a boundary and empty
  // the census entirely).
  goto(dealSpot.dealerBody.x, dealSpot.dealerBody.y);
  await pump(6);
  commit2 = game.loopDealerCommit(dealSpot.dealerBody);
  await pump(150);
  awareness = (game.npcBodies || []).map((b) => game.witnesses.awarenessOf(b));
}
check('the dealing act is OBSERVED in the loop (a bystander’s awareness moves)',
  commit2.ok && awareness.some((a) => a !== 'unaware'),
  `commit2.ok=${commit2.ok} awareness=${JSON.stringify(awareness)}`);
// (b) THE REPORT PIPELINE: a civilian reports violence
// (the reaction table's own row). The swing is the loop's
// real verb — v1.js emits it on the bus, main.js registers
// the act, the witness system carries the report home.
let civilian = (game.npcBodies || []).find((b) => game.witnesses.reactionFor(b, { kind: 'violence' }) === 'report');
if (!civilian) {
  const spot = await scanZones(async (bodies) => {
    const c = bodies.find((b) => game.witnesses.reactionFor(b, { kind: 'violence' }) === 'report');
    return c ? { civilianBody: c } : null;
  });
  civilian = spot?.civilianBody || null;
}
check('a reporting civilian stands in the census', Boolean(civilian),
  `reactions=${JSON.stringify((game.npcBodies || []).map((b) => game.witnesses.reactionFor(b, { kind: 'violence' })))}`);
if (civilian) {
  // Stand inside the witness's own cone: the offset runs
  // along facingOf's radian (the witness system's own
  // reader — cast facings are not all cardinals). The
  // census is zone-scoped, so verify the witness is still
  // in the LIVE census after stepping in — standing too
  // far out can cross into a neighbouring zone and swap
  // the whole cast; step closer until they stand in it.
  const { facingOf } = await import(`${root}systems/witness.js`);
  const theta = facingOf(civilian);
  for (let d = 55; d >= 20; d -= 12) {
    goto(civilian.x + Math.cos(theta) * d, civilian.y + Math.sin(theta) * d);
    await pump(4);
    if ((game.npcBodies || []).some((b) => b.id === civilian.id)) break;
  }
}
await press('Space', ' ');
let travelling = 0;
for (let i = 0; i < 150 && travelling === 0; i += 1) {
  await pump(4);
  travelling = game.witnesses.travellingReports().length;
}
check('the witness clocks the act and a report starts travelling', travelling >= 1,
  `travelling=${travelling} awareness=${civilian ? game.witnesses.awarenessOf(civilian) : 'none'}`);
await pump(60 * 16);
// Attribution in a living loop is the receipt, not the
// meter diff (the zone feed and the job pump also propose
// faction adjustments while the report travels). The
// landed report carries its governor receipt: a LAW −10
// faction-adjust whose source names the witness report.
const landed = game.witnesses.landedReports();
const reportReceipt = landed.find((r) => JSON.stringify(r.receipt || {}).includes('witness-report'));
check('the report LANDS on the governor: LAW −10, receipted, sourced from the witness report',
  Boolean(reportReceipt) && JSON.stringify(reportReceipt.receipt).includes('"delta":-10'),
  `landed=${landed.length} receipts=${JSON.stringify(landed.map((r) => r.receipt)).slice(0, 240)}`);

// ---- 5. the fairy phone answers; battery drains on use ---------
const spawn0 = GameMap.spawnPoints[0];
goto(spawn0.x - 70, spawn0.y + 55);
const battery0 = Player.stats.battery;
await press('KeyE', 'e');
check('the fairy phone starts its mission from the data (first press)',
  game.missions.active().some((m) => m.id === 'fairy_phone'),
  `active=${JSON.stringify(game.missions.active().map((m) => m.id))}`);
check('battery drains on USE — exactly one call’s worth',
  Player.stats.battery === battery0 - 4, `battery ${battery0} → ${Player.stats.battery}`);
await press('KeyE', 'e');
check('the second call advances the mission and drains again',
  Player.stats.battery === battery0 - 8
    && (game.missions.current('fairy_phone')?.objective?.id === 'return_the_call'
      || game.missions.completions().some((c) => c.id === 'fairy_phone')),
  `battery=${Player.stats.battery} current=${JSON.stringify(game.missions.current('fairy_phone')?.objective?.id)}`);

// ---- 6. eat a meal: hunger (fullness) rises ---------------------
game.survival.hunger = 40; // a hungry body (state arranged; the verb is the loop's)
const bought = Book.buy('meal', 1, { reason: 'closure-test', source: 'till' });
const ate = game.loopEat('meal');
check('the eat verb consumes the meal and fullness rises',
  bought.ok && (ate === true || ate?.ok) && game.survival.hunger > 40 && (Book.inventory.meal || 0) === 0,
  `bought.ok=${bought.ok} ate=${JSON.stringify(ate)} hunger=${game.survival.hunger}`);

// ---- 7. die by a named cause; the stain carries it -------------
game.loopDamage(1000, 'bus');
await pump(12);
check('death by bus: the stain carries the cause, not “dead”',
  game.lastStain?.cause === 'bus',
  `lastStain=${JSON.stringify(game.lastStain && { cause: game.lastStain.cause })}`);

console.log(`\nintegration_closure_test: ${total} checks, ${failures} failures`);
// The booted loop holds timers (weather, sync) that would
// keep the process alive past the verdict; the suite's
// word is final.
process.exit(failures ? 1 : 0);
