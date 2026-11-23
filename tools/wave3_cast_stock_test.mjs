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
//   receipted; at the empty hour the same serve is
//   seen by nobody).
//
// Run: node tools/wave3_cast_stock_test.mjs

import { readFile } from 'node:fs/promises';

// ---------- the dealt layers (no loop needed) ----------
const { dealStallCrowds } = await import('../client/js/npc.js');
const { createGovernor } = await import('../client/js/systems/governor.js');
const { createWitnessSystem } = await import('../client/js/systems/witness.js');
const { vancouverNow } = await import('../client/js/weather.js');

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const STALL = { x: 4694, y: 2714 };

// ---- A. the stall cast, dealt --------------------------------
const cast2000 = dealStallCrowds({ minuteOfDay: 20 * 60 });
check('A1 dealing hour (20:00): the stall cast stands — queue, lookout, passers-by',
  cast2000.length >= 5, `bodies=${cast2000.length}`);
check('A1 every dealt bystander stands within witness range of the stall',
  cast2000.every((b) => Math.hypot(b.x - STALL.x, b.y - STALL.y) <= 260),
  JSON.stringify(cast2000.map((b) => [b.name, Math.round(Math.hypot(b.x - STALL.x, b.y - STALL.y))])));
check('A1 the queue stands at the jam queue’s own offsets, facing the stall',
  cast2000.filter((b) => b.role === 'buyer').length === 2
    && cast2000.filter((b) => b.role === 'buyer')
      .every((b) => b.x === STALL.x - 32 && (b.y === STALL.y + 44 || b.y === STALL.y + 69)),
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

// ---- B. the witness system against the dealt cast ------------
{
  const governor = createGovernor();
  const witnesses = createWitnessSystem({ governor });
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
  const witnesses = createWitnessSystem({ governor });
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

const root = '../client/js/';
const { Player } = await import(`${root}player.js`);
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

// Earn T2 (the closure suite's propose path).
game.propose({ type: 'rep-grant', amount: 200, source: 'wave3-test' });
game.propose({ type: 'cash-handled', amount: 120000, source: 'wave3-test' });
game.propose({ type: 'faction-adjust', faction: 'DEALERS', delta: 30, source: 'wave3-test' });
for (let i = 0; i < 40 && game.governor.totals().tier !== 'T2'; i += 1) await pump(6);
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
// The act lives 2.5 s; the report walks 12 s to a phone.
// Pump past both, then read the census's awareness: the
// residue of the witness records the loop produced.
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
  check('C5 the same act at the empty hour: every body in the census MISSES it (nobody home)',
    records.every((r) => r.verdict === 'missed'),
    JSON.stringify(records.filter((r) => r.verdict !== 'missed').map((r) => [r.name, r.verdict])));
}

console.log(`\nwave3_cast_stock_test: ${total} checks, ${failures} failures`);
Date.now = realDateNow;
process.exit(failures ? 1 : 0);
