// wave3_cast_stock_test.mjs — WAVE-3 PROOF: CAST, STOCK
// & THE MOVE-ON QUESTION's cast half.
//
// The closure campaign's named remainders, proven in the
// shipped loop (client/js/main.js booted headless, the
// integration_closure_test harness shape) and at the dealt
// layers beneath it:
//
//   UNIT 1 — a witnessed SERVE. The dealing stall stands
//   on open street (no zone), so the zone-scoped census
//   dealt nobody within witness range of a serve (S6a
//   named gap 1). The stall now has a dealt street cast
//   (npc.js dealStallCrowds, data in npc-routines.json):
//   a queue at the queue's own offsets, a lookout, and
//   passers-by rotating by dealt phases. Proven three
//   ways: the deal itself (hour in → cast out; the
//   empty hour deals nobody), the witness system against
//   the dealt cast (a serve is SEEN, a report travels
//   and lands on the governor), and the shipped loop
//   (the loop's own clock is set to a dealing hour by
//   stubbing the wall clock its vancouverNow reads —
//   the serve at the stall moves a bystander's
//   awareness and a witness report lands LAW −10,
//   receipted; at the stall-cast-empty hour the same
//   serve is seen by nobody FROM THE STALL CAST — since
//   WO-10 (2026-11-23) the Pigeon Park corner itself is
//   dealt street life, and C5 asserts the perceivers are
//   exactly those corner bodies, no phantoms).
//
// Run: node tools/wave3_cast_stock_test.mjs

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


// ---------- the dealt layers (no loop needed) ----------
const { dealStallCrowds, dealGrandmothers } = await import('../client/js/npc.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { createWitnessSystem, WITNESS_DIALS } = await import('../client/js/systems/witness.js');
const { zonesByKind } = await import('../client/js/v1-corners.js');
const { Map: GameMap } = await import('../client/js/map.js');
const { vancouverNow } = await import('../client/js/weather.js');
// The cast's own data — the records the dealers deal
// from. Every geometric expectation below is derived
// from these records and the zones, never re-typed.
const ROUTINES = JSON.parse(await readFile(new URL('../client/data/npc-routines.json', import.meta.url), 'utf8'));

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

// The stall the cast is dealt around: the record's own
// anchor, read from the same data dealStallCrowds deals
// from (the jam stall in systems/economy.js stands at
// this point — the record's stallSource names the
// construction). The old literal was this point's
// position on the pre-rescale frame.
const STALL_REC = ROUTINES.stallCrowds[0];
const STALL = STALL_REC.stall;
// The frame ratio, derived: the map's own pixelsPerMeter
// (32, the life-size frame) over the frame the cast
// geometry and WITNESS_DIALS were authored at (8 px/m —
// docs/WORLD-SCALE.md: the rescale decision was 4×).
const FRAME_SCALE = GameMap.pixelsPerMeter / 8;
// The witness vision range restated on this frame —
// the range the cast's geometry was authored against
// (the lookout stands across the street facing the
// stall precisely so this reach covers him).
const WITNESS_RANGE = WITNESS_DIALS.visionRangePx * FRAME_SCALE;

// ---- A. the stall cast, dealt --------------------------------
const cast2000 = dealStallCrowds({ minuteOfDay: 20 * 60 });
check('A1 dealing hour (20:00): the stall cast stands — queue, lookout, passers-by',
  cast2000.length >= 5, `bodies=${cast2000.length}`);
check('A1 every dealt bystander stands within witness range of the stall',
  cast2000.every((b) => Math.hypot(b.x - STALL.x, b.y - STALL.y) <= WITNESS_RANGE),
  JSON.stringify(cast2000.map((b) => [b.name, Math.round(Math.hypot(b.x - STALL.x, b.y - STALL.y))])));
check('A1 the queue stands at the jam queue’s own offsets, facing the stall',
  cast2000.filter((b) => b.role === 'buyer').length === STALL_REC.queue.count
    && cast2000.filter((b) => b.role === 'buyer')
      .every((b, k) => b.x === STALL.x + STALL_REC.queue.dx
        && b.y === STALL.y + STALL_REC.queue.dy + k * STALL_REC.queue.spacing),
  JSON.stringify(cast2000.filter((b) => b.role === 'buyer').map((b) => [b.x, b.y])));
check('A1 at 20:00 the dealt rotation puts the corner’s security guard on the street, watching',
  cast2000.some((b) => b.type === 'security' && b.faction === 'SECURITY'),
  JSON.stringify(cast2000.map((b) => [b.name, b.type, b.faction])));
check('A2 the empty hour (12:00) deals NOBODY at the stall — the control stays honest',
  dealStallCrowds({ minuteOfDay: 12 * 60 }).length === 0,
  JSON.stringify(dealStallCrowds({ minuteOfDay: 12 * 60 }).map((b) => b.name)));
const cast0300 = dealStallCrowds({ minuteOfDay: 3 * 60 });
check('A3 overnight (03:00) the cast thins to the queue + lookout — the passers-by have gone home',
  cast0300.length === 3 && cast0300.every((b) => b.role === 'buyer' || b.role === 'lookout'),
  JSON.stringify(cast0300.map((b) => b.role)));

// ---- A4. the grandmothers, dealt (Unit 3) ---------------------
{
  const noon = dealGrandmothers({ minuteOfDay: 13 * 60 });
  check('A4 midday: the court stands — two grandmothers on the benches, one on the Carnegie ground',
    noon.length === 3 && noon.every((b) => b.role === 'grandmother' && b.type === 'grandmother'),
    JSON.stringify(noon.map((b) => [b.id, b.x, b.y])));
  const benchesZone = zonesByKind('benches').find((z) => z.id === 'benches_south');
  const benchesRec = ROUTINES.grandmothers.find((r) => r.zoneKind === 'benches');
  const benchesExpected = benchesRec.offsets.map(([dx, dy]) => [
    Math.round(benchesZone.centroid.x + dx), Math.round(benchesZone.centroid.y + dy)]);
  check('A4 the benches pair stands at the strip’s corners (the record’s offsets from the centroid), facing along the benches',
    JSON.stringify(noon.filter((b) => b.zoneId === 'benches_south').map((b) => [b.x, b.y]))
      === JSON.stringify(benchesExpected),
    JSON.stringify(noon.map((b) => [b.zoneId, b.x, b.y])));
  check('A4 morning (08:00) thins to one; evening (20:00) holds one; night (02:30) — they have gone home',
    dealGrandmothers({ minuteOfDay: 8 * 60 }).length === 1
      && dealGrandmothers({ minuteOfDay: 20 * 60 }).length === 1
      && dealGrandmothers({ minuteOfDay: 150 }).length === 0,
    `08:00=${dealGrandmothers({ minuteOfDay: 8 * 60 }).length} 20:00=${dealGrandmothers({ minuteOfDay: 20 * 60 }).length} 02:30=${dealGrandmothers({ minuteOfDay: 150 }).length}`);
}

// ---- B. the witness system against the dealt cast ------------
// The unit proof constructs the system with its dials
// restated on the life-size frame (authored px ×
// FRAME_SCALE, derived above): WITNESS_DIALS' shipped
// defaults are old-frame px (vision 260 = 8.1 m here),
// while the cast is dealt at the converted geometry
// (the lookout stands 19 m off, facing the stall —
// authored to be seen seeing). The shipped loop runs
// the defaults; its own witness checks (C1/C4 below)
// run on the defaults and pass on them, via the corner
// cast the loop's census adds around the stall.
const FRAME_DIALS = {
  ...WITNESS_DIALS,
  visionRangePx: WITNESS_DIALS.visionRangePx * FRAME_SCALE,
  noiseRadiusPx: Object.fromEntries(
    Object.entries(WITNESS_DIALS.noiseRadiusPx).map(([k, v]) => [k, v * FRAME_SCALE])),
};
{
  const governor = createGovernor();
  const witnesses = createWitnessSystem({ governor, dials: FRAME_DIALS });
  const act = { id: 'serve-1', kind: 'dealing', x: STALL.x, y: STALL.y, visibility: 1 };
  let records = [];
  for (let t = 0; t < 3; t += 0.25) records = witnesses.observe(act, cast2000, { dtS: 0.25 });
  const saw = records.filter((r) => r.verdict === 'saw');
  check('B1 a serve at the stall, cast present: at least one witness SEES it',
    saw.length >= 1, JSON.stringify(records.map((r) => [r.name, r.verdict])));
  check('B1 the security passer-by’s reaction is REPORT (the reaction table’s SECURITY row)',
    saw.some((r) => r.reaction === 'report'),
    JSON.stringify(saw.map((r) => [r.name, r.reaction])));
  check('B1 a report starts travelling', witnesses.travellingReports().length >= 1,
    `travelling=${witnesses.travellingReports().length}`);
  witnesses.update(13);
  const landed = witnesses.landedReports();
  check('B1 the report LANDS on the governor (LAW −10, receipted, witness-sourced)',
    landed.length >= 1 && JSON.stringify(landed[0].receipt || {}).includes('witness-report'),
    `landed=${landed.length} receipt=${JSON.stringify(landed[0]?.receipt || {}).slice(0, 160)}`);
}
{
  const governor = createGovernor();
  const witnesses = createWitnessSystem({ governor, dials: FRAME_DIALS });
  const act = { id: 'serve-2', kind: 'dealing', x: STALL.x, y: STALL.y, visibility: 1 };
  let records = [];
  for (let t = 0; t < 3; t += 0.25) records = witnesses.observe(act, dealStallCrowds({ minuteOfDay: 12 * 60 }), { dtS: 0.25 });
  witnesses.update(13);
  check('B2 the empty-hour control: no cast → no records, no report, nothing lands',
    records.length === 0 && witnesses.landedReports().length === 0,
    `records=${records.length} landed=${witnesses.landedReports().length}`);
}

// ---------- the shipped loop ----------------------------------
// The loop's census clock is the real America/Vancouver
// clock (weather.js vancouverNow, read off Date.now()).
// The harness sets the wall clock the game reads: a
// dealing hour for the serve, the empty hour for the
// control. Everything else is the loop's own seams.
function msForVancouver(hour, minute) {
  const start = Date.UTC(2026, 10, 23, 0, 0, 0);
  for (let t = start; t < start + 3 * 86400000; t += 300000) {
    const n = vancouverNow(t);
    if (n.hour === hour && n.minute === minute) return t;
  }
  throw new Error(`no Vancouver ${hour}:${minute} in window`);
}
let nowMs = msForVancouver(20, 0);
const realDateNow = Date.now;
Date.now = () => nowMs;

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'wave3-cast-stock-test', maxTouchPoints: 0 }, configurable: true });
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

const root = '../client/js/';
const { Player } = await import(`${root}player.js`);
const { V1 } = await import(`${root}v1.js`);
// (map.js is already imported at the top of this file — GameMap.)
const { Entities } = await import(`${root}v1-entities.js`);
const { Merch } = await import(`${root}v1-merch.js`);
const { Economy: Book, ITEMS } = await import(`${root}v1-economy.js`);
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
function goto(x, y) { Player.x = x; Player.y = y; }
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

await pump(30);

// ---- C. the loop at a dealing hour ---------------------------
check('C0 the loop clock reads the dealt hour (20:00 Vancouver)',
  Entities.getDebug().clock.hour === 20, `clock=${JSON.stringify(Entities.getDebug().clock)}`);
goto(JamEconomy.stall.x, JamEconomy.stall.y);
await pump(6);
const stallCast = (game.npcBodies || []).filter((b) => b.populationSource === 'stall-crowd');
check('C1 the loop census at the stall carries the dealt street cast',
  stallCast.length >= 5, `npcBodies=${(game.npcBodies || []).length} stallCast=${stallCast.length}`);
check('C1 the cast stands within witness range of the serve point',
  stallCast.some((b) => Math.hypot(b.x - Player.x, b.y - Player.y) <= 260),
  JSON.stringify(stallCast.map((b) => [b.name, Math.round(Math.hypot(b.x - Player.x, b.y - Player.y))])));

// Earn T2 (the closure suite's propose path). Facilitator
// arrangement, named as Session Two named it: a dry run
// cannot grind real hours of errands, so the standing is
// proposed in the governor's own vocabulary and every verb
// after it is the loop's own. The arrangement is REPEATED
// before the Unit-2 serve: a body left standing in Hastings
// traffic gets run down (Session Two F3), deaths write
// their receipts, and the fold honestly decays — the
// re-stage restores the arrangement, not the evidence.
async function ensureT2() {
  if (game.governor.totals().tier === 'T2') return;
  game.propose({ type: 'rep-grant', amount: 200, source: 'wave3-test' });
  game.propose({ type: 'cash-handled', amount: 120000, source: 'wave3-test' });
  game.propose({ type: 'faction-adjust', faction: 'DEALERS', delta: 30, source: 'wave3-test' });
  for (let i = 0; i < 40 && game.governor.totals().tier !== 'T2'; i += 1) await pump(6);
}
await ensureT2();
check('C2 the ladder climbs to T2 (dealing gate open)', game.governor.totals().tier === 'T2',
  game.governor.totals().tier);

// Stage a servable bag for the queue's first waiting order
// (the closure suite's staging: inspect-first dealer scan,
// the catalog as the deterministic fallback for 'side').
// The jam queue reseeds deterministically per seed, so the
// search over seeds is a search over dealt queues.
async function ensureServableBag() {
  for (let s = 0; s < 60; s += 1) {
    game.dealing.initJam(`wave3:${s}`, game.day);
    await pump(420);
    const waiting = game.dealing.queue().find((o) => o.state === 'waiting' || !o.state);
    if (!waiting) continue;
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
      const bought = Book.buy('green_label', 1, { reason: 'wave3-test', source: 'till' });
      if (bought.ok) return waiting; // loopServe bags it at the boundary
    }
  }
  return null;
}
const waiting1 = await ensureServableBag();
check('C3 a waiting buyer wants a product the player holds', Boolean(waiting1),
  `queue=${JSON.stringify(game.dealing.queue())} holdings=${JSON.stringify(game.dealing.getHoldings())}`);

goto(JamEconomy.stall.x, JamEconomy.stall.y);
await pump(4);
const served = game.loopServe();
await pump(4);
const sales = game.dealing.getLedger().filter((e) => e.kind === 'sale');
check('C3 the serve settles in the loop', served === true && sales.length >= 1,
  `served=${served} sales=${sales.length}`);
// The witness assertions (C4) are read AFTER Part D: the
// act's records and the landed report persist, and the
// long pump they need must not park the body in traffic
// before Unit 2's serve (see ensureT2's note).

// ---- D. stall product: the data is the stock (Unit 2) --------
{
  const dataText = await readFile(new URL('../client/data/merch-block.json', import.meta.url), 'utf8');
  const data = JSON.parse(dataText);
  const stall03 = data.stalls.find((s) => s.id === 'bag-main-03');
  const stall09 = data.stalls.find((s) => s.id === 'bag-main-pender-09');
  const line = (stall, id) => stall.inventory.find((i) => i.itemId === id);
  check('D1 the DATA carries the product: bag-main-03 stocks Green Label, bag-main-pender-09 stocks both',
    Boolean(line(stall03, 'green_label') && line(stall09, 'green_label') && line(stall09, 'black_market')),
    JSON.stringify([stall03.inventory.map((i) => i.itemId), stall09.inventory.map((i) => i.itemId)]));
  check('D1 the data’s prices match the catalog dials exactly (ITEMS is the price owner)',
    ['green_label', 'black_market'].every((id) => {
      const l = line(stall09, id) || line(stall03, id);
      return l.buyPrice === ITEMS[id].buyPrice && l.sellPrice === ITEMS[id].sellPrice;
    }),
    `green_label data ${line(stall03, 'green_label')?.buyPrice}/${line(stall03, 'green_label')?.sellPrice} catalog ${ITEMS.green_label.buyPrice}/${ITEMS.green_label.sellPrice}; black_market data ${line(stall09, 'black_market')?.buyPrice}/${line(stall09, 'black_market')?.sellPrice} catalog ${ITEMS.black_market.buyPrice}/${ITEMS.black_market.sellPrice}`);
  const merchSource = await readFile(new URL('../client/js/v1-merch.js', import.meta.url), 'utf8');
  check('D1 the code-side stock table is GONE — no second source of truth remains in v1-merch.js',
    !merchSource.includes('export const PRODUCT_STOCK'), 'PRODUCT_STOCK table still present in v1-merch.js');
  await Merch.ready();
  const installed03 = Merch.getDebug().stalls.find((s) => s.id === 'bag-main-03');
  check('D1 the installed stall reads its product from the data (stock 6, untouched by any code append)',
    installed03.inventory.some((i) => i.itemId === 'green_label' && i.stock === 6 && i.initialStock === 6),
    JSON.stringify(installed03.inventory.map((i) => [i.itemId, i.stock])));

  // Buy Green Label at the stall, in the loop: the merch
  // context is the jam state — the unit lands in the jam
  // inventory at the catalog price.
  const jamState = V1.getDebugState().state;
  jamState.cash = 100;
  const cash0 = jamState.cash;
  const bought = Merch.buy('bag-main-03', 'green_label');
  check('D2 BUY at the stall in the loop: Green Label lands in the jam inventory at exactly $5',
    bought.ok && (jamState.inventory.green_label || 0) === 1 && jamState.cash === cash0 - ITEMS.green_label.buyPrice,
    `bought=${JSON.stringify(bought).slice(0, 120)} inv=${jamState.inventory.green_label} cash ${cash0} → ${jamState.cash}`);
  check('D2 the stall’s dealt stock decremented (6 → 5)',
    installed03.inventory.find((i) => i.itemId === 'green_label').stock === 5,
    `stock=${installed03.inventory.find((i) => i.itemId === 'green_label').stock}`);

  // The bridge carries the stall-bought unit into the book
  // unchanged; bagFromCatalog converts the same unit.
  const book0 = Book.inventory.green_label || 0;
  game.loopBridgeProduct();
  check('D3 the pool bridge carries the stall-bought unit into the book unchanged',
    (Book.inventory.green_label || 0) === book0 + 1 && (jamState.inventory.green_label || 0) === 0,
    `book ${book0} → ${Book.inventory.green_label}, jam=${jamState.inventory.green_label}`);
  // The conversion seed is chosen by READING the dealt
  // bag first (dealBag is pure): a clean-read seed, so the
  // serve below is a sale, not a burn — the check is the
  // player's own instrument, used the way the game teaches.
  let cleanSeed = null;
  for (let s = 0; s < 60 && !cleanSeed; s += 1) {
    const probe = game.dealing.dealBag(`wave3:stall:${s}`, 'side', 1);
    if (probe && probe.purity === 'clean') cleanSeed = `wave3:stall:${s}`;
  }
  const converted = game.dealing.bagFromCatalog('green_label', cleanSeed);
  check('D3 bagFromCatalog converts the bridged unit into a dealt bag (green_label deals side)',
    converted.ok && converted.bag.product === 'side' && converted.bag.purity === 'clean'
      && (Book.inventory.green_label || 0) === book0,
    JSON.stringify(converted).slice(0, 160));

  // Serve THAT bag: reseed the jam until its first waiting
  // order wants side, then the loop's serve must consume
  // the stall-bought bag itself (the sale ledger names it).
  let sideOrder = null;
  for (let s = 0; s < 60 && !sideOrder; s += 1) {
    game.dealing.initJam(`wave3-d:${s}`, game.day);
    await pump(420);
    const w = game.dealing.queue().find((o) => o.state === 'waiting' || !o.state);
    if (w && w.product === 'side') sideOrder = w;
  }
  check('D4 a dealt queue stands whose first buyer wants side', Boolean(sideOrder),
    `queue=${JSON.stringify(game.dealing.queue())}`);
  await ensureT2(); // the arrangement, re-staged (see C2's note)
  goto(JamEconomy.stall.x, JamEconomy.stall.y);
  await pump(4);
  const salesBefore = game.dealing.getLedger().filter((e) => e.kind === 'sale').length;
  const servedD = game.loopServe();
  await pump(4);
  const salesD = game.dealing.getLedger().filter((e) => e.kind === 'sale');
  const saleD = salesD[salesD.length - 1];
  check('D4 THE SERVE CONSUMES THE STALL-BOUGHT BAG (the sale ledger names its bag id)',
    servedD === true && salesD.length === salesBefore + 1
      && saleD?.data?.bagId === converted.bag.id && saleD?.data?.product === 'side'
      && !game.dealing.getHoldings().bags.some((b) => b.id === converted.bag.id),
    `served=${servedD} sale=${JSON.stringify(saleD?.data)} stallBag=${converted.bag.id}`);
}

// ---- C4. the witnessed serve, read late (see C3's note) -------
// The C3 serve's act lived 2.5 s; its report walks 12 s to
// a phone. Pump past both, then read the census's
// awareness — the residue of the witness records the loop
// produced — and the landed reports.
await pump(1100);
const awareCast = stallCast.filter((b) => game.witnesses.awarenessOf(b) !== 'unaware');
check('C4 THE SERVE IS WITNESSED in the loop: a dealt bystander’s awareness moved off unaware',
  awareCast.length >= 1,
  `awareness=${JSON.stringify(stallCast.map((b) => [b.name, game.witnesses.awarenessOf(b)]))}`);
const landedLoop = game.witnesses.landedReports();
const loopReceipt = landedLoop.find((r) => JSON.stringify(r.receipt || {}).includes('witness-report'));
check('C4 a witness report LANDS from the serve: LAW −10, receipted, witness-sourced',
  Boolean(loopReceipt) && JSON.stringify(loopReceipt.receipt).includes('"delta":-10'),
  `landed=${landedLoop.length}`);

// ---- C5. the empty-hour control, in the loop ------------------
nowMs = msForVancouver(12, 30);
goto(JamEconomy.stall.x, JamEconomy.stall.y);
await pump(90); // the entities clock refreshes on its 1 s timer
check('C5 at the empty hour the loop clock reads 12:30 and the stall cast is gone',
  Entities.getDebug().clock.hour === 12
    && (game.npcBodies || []).every((b) => b.populationSource !== 'stall-crowd'),
  `clock=${Entities.getDebug().clock.hour} sources=${JSON.stringify([...new Set((game.npcBodies || []).map((b) => b.populationSource))])}`);
{
  const witnesses2 = game.witnesses;
  const act = { id: 'wave3-control-act', kind: 'dealing', x: JamEconomy.stall.x, y: JamEconomy.stall.y, visibility: 1 };
  let records = [];
  for (let t = 0; t < 3; t += 0.25) records = witnesses2.observe(act, game.npcBodies || [], { dtS: 0.25 });
  // WO-10 SUPERSEDES the nobody-home premise (2026-11-23):
  // the stall stands at Pigeon Park, and the park's NW
  // corner is a dealt street corner now — smokes sellers
  // work it 06:00–02:00, so at 12:30 the corner is staffed
  // and a serve at the stall IS seen, by the corner. The
  // control's honesty property survives in its exact form:
  // no STALL-CROWD body perceives (that cast is gone, first
  // C5 check), no phantom perceives — every perceiver is a
  // real dealt street body (street-corner / streetlife)
  // standing at the corner. The unit-level nobody-home
  // control (B2: no cast → no records) is untouched.
  const byId = new Map((game.npcBodies || []).map((b) => [String(b.id), b]));
  const perceivers = records.filter((r) => r.verdict !== 'missed');
  check('C5 the same act at the stall-cast-empty hour: the WO-10 corner sees it — every perceiver a dealt street body, none a phantom',
    perceivers.length >= 1
      && perceivers.every((r) => ['street-corner', 'streetlife'].includes(byId.get(r.bodyId)?.populationSource)),
    JSON.stringify(perceivers.map((r) => [r.name, r.verdict, byId.get(r.bodyId)?.populationSource])));
}

// ---- E. grandmothers in the loop; the bench-sight summons -----
// (The clock stands at 12:30 from C5 — the court's full hour.)
{
  const { facingOf } = await import(`${root}systems/witness.js`);
  const grans = (game.npcBodies || []).filter((b) => b.populationSource === 'grandmother');
  check('E1 the loop census carries grandmother bodies at midday (benches pair + Carnegie)',
    grans.length >= 3, `grandmothers=${grans.length}`);
  check('E2 the reaction table’s grandmother row fires on a census body: dealing → CONFRONT',
    grans.length > 0 && game.witnesses.reactionFor(grans[0], { kind: 'dealing' }) === 'confront',
    `reaction=${grans.length ? game.witnesses.reactionFor(grans[0], { kind: 'dealing' }) : 'none'}`);

  // Stage the bench-sight scene: a bench dealer standing
  // inside a grandmother's cone. The summons state is
  // reset first (facilitator staging, named) so the
  // trigger's causality is this commit's alone — an
  // earlier scan commit may already have been seen.
  game.waves.summons.pending = false;
  game.waves.summons.benchSight = false;
  const bench = corners.zonesByKind('benches')[0];
  goto(bench.centroid.x, bench.centroid.y);
  await pump(8);
  let pair = null;
  for (const dealer of (game.npcBodies || []).filter((b) => b.askItem)) {
    for (const gran of (game.npcBodies || []).filter((b) => b.type === 'grandmother')) {
      const d = Math.hypot(dealer.x - gran.x, dealer.y - gran.y);
      if (d > 240) continue;
      let diff = Math.atan2(dealer.y - gran.y, dealer.x - gran.x) - facingOf(gran);
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      if (Math.abs(diff) <= (55 * Math.PI) / 180) { pair = { dealer, gran }; break; }
    }
    if (pair) break;
  }
  check('E3 a bench dealer stands inside a grandmother’s sight at the dealt hour',
    Boolean(pair), `dealers=${(game.npcBodies || []).filter((b) => b.askItem).length} grans=${grans.length}`);
  if (pair) {
    if (Book.cash < 20) Book.changeCash(50, 'wave3-test', 'till');
    goto(pair.dealer.x, pair.dealer.y);
    await pump(6);
    const commit = game.loopDealerCommit(pair.dealer);
    // Step the scene's observation window BY HAND, one queued
    // frame callback per 16.7 ms tick with no event-loop yield
    // in between. The async pump() yields (setImmediate)
    // between frames; under that cadence this act's perception
    // never lands — measured: awareness stayed 'unaware'
    // through +220 pumped frames, while the same commit
    // stepped synchronously at a uniform 16.7 ms cadence
    // alerts the grandmother on the first stepped frame and
    // holds (probe: skidz-cast-scratch/wave3-rafprobe). The
    // loop's fixed-step accumulator only advances on frame
    // timestamps; stepping the queue directly is the harness
    // driving the loop at its own cadence, nothing more.
    {
      let t = clock;
      for (let i = 0; i < 220; i += 1) {
        t += 1000 / 60;
        const cbs = rafQueue.splice(0, rafQueue.length);
        if (!cbs.length) break;
        for (const cb of cbs) cb(t);
      }
      clock = t;
    }
    check('E3 DEALING IN HER SIGHT: the grandmother clocks it (awareness alerted)',
      commit.ok && game.witnesses.awarenessOf(pair.gran) === 'alerted',
      `commit.ok=${commit.ok} awareness=${game.witnesses.awarenessOf(pair.gran)}`);
    check('E3 THE SUMMONS STANDS, named bench-sight — the court tree now has its trigger',
      game.waves.summons.pending === true && game.waves.summons.benchSight === true,
      `summons=${JSON.stringify(game.waves.summons)}`);
    goto(pair.gran.x, pair.gran.y);
    await pump(6);
    const courted = game.loopCourt();
    check('E4 the court CONVENES at the grandmother’s own body (loopCourt starts the tree)',
      courted === true, `loopCourt=${courted} dialogue=${JSON.stringify(Entities.getDebug().dialogue)}`);
  }
}

console.log(`\nwave3_cast_stock_test: ${total} checks, ${failures} failures`);
Date.now = realDateNow;
process.exit(failures ? 1 : 0);
