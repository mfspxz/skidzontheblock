// U-023 acceptance tests — PERSISTENT CLOCK INTEGRATION
// (production package U-023; files named: main.js, config.js,
// systems/day.js; test: real Vancouver time advances continuously
// across sessions without compression).
//
// Composes the real surfaces: systems/day.js (the day cycle) +
// player.js's U-022 save contract riding systems/save.js's
// envelope. A session state is saved at a scripted Vancouver
// instant; a later session loads it and resumes the day cycle
// from the envelope's savedAt. The reloaded cycle's day key,
// hour, and rollover accounting must reflect the FULL elapsed
// real time: a 07:00 break crossed inside the gap fires exactly
// its missed rollover(s) on the first update — one per break,
// in order — never compressed into one, never skipped.
//
// player.js pulls map.js/input.js, so the DOM surface is
// stubbed first (the save_schema_test.mjs pattern) and the
// modules are imported dynamically.
import { deepStrictEqual } from 'node:assert';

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
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'clock-continuity-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const { createDayCycle, dayKeyFor } = await import('../client/js/systems/day.js');
const { createWeatherClient, vancouverNow } = await import('../client/js/weather.js');
const {
  PLAYER_STATE_KEY, normalizePlayerState, savePlayerState, loadPlayerState,
} = await import('../client/js/player.js');

let failures = 0;
let checks = 0;
function check(name, cond) {
  checks += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}
function deepEq(a, b) {
  try { deepStrictEqual(a, b); return true; } catch { return false; }
}
function memStorage() {
  const map = new Map();
  return {
    get: (k) => (map.has(k) ? map.get(k) : null),
    set: (k, v) => { map.set(k, String(v)); },
    remove: (k) => { map.delete(k); },
    raw: (k) => map.get(k),
  };
}
// Land exactly on a scripted Vancouver wall time, whatever the
// host tz database says the offset is (derived, never hardcoded
// — the day_cycle_test.mjs method, plus a date correction: for
// late-evening targets the hour-only shift lands on the previous
// local date, so the reading's date is checked and corrected).
function vancouverMs(year, month, day, hourFloat) {
  const probe = Date.UTC(year, month - 1, day);
  let ms = probe + Math.round((hourFloat - vancouverNow(probe).hourFloat) * 3600000);
  const r = vancouverNow(ms);
  const dayDiff = (Date.UTC(year, month - 1, day) - Date.UTC(r.year, r.month - 1, r.day)) / 86400000;
  ms += dayDiff * 86400000;
  return ms;
}
// A day cycle whose weather never refetches: the walk tests the
// clock, not the network.
function pinnedCycle(options = {}) {
  return createDayCycle({ weatherClient: createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER }), ...options });
}

const state = {
  position: { x: 7180, y: 2811 },
  facing: 'left',
  status: { health: 76, sanity: 88, sleep: 41, battery: 63 },
  inventory: { cash: 488, items: [{ id: 'side', count: 3 }] },
};

// --- the scripted instants land where they claim ---------------------
const saveMs = vancouverMs(2026, 11, 23, 23 + 40 / 60);   // Nov 23, 23:40 Vancouver
const reloadMs = vancouverMs(2026, 11, 24, 8.25);          // Nov 24, 08:15 Vancouver
check('scripted instants land on the scripted Vancouver times',
  Math.abs(vancouverNow(saveMs).hourFloat - (23 + 40 / 60)) < 1e-9
  && vancouverNow(reloadMs).hourFloat === 8.25 && vancouverNow(reloadMs).text === '08:15');
check('the gap is the full 8h35m of real time', reloadMs - saveMs === (8 * 60 + 35) * 60000);

// --- session 1: play, then save at 23:40 ------------------------------
const storage = memStorage();
const session1 = pinnedCycle();
check('session 1 first update baselines (no invented rollover)', session1.update(saveMs).length === 0);
check('session 1 sits in the game day that started Nov 23', session1.dayKey() === '2026-11-23');
const envelope = savePlayerState(storage, state, { now: saveMs });
check('the U-022 save rides the save.js envelope stamped with the save instant',
  envelope.savedAt === saveMs && JSON.parse(storage.raw(PLAYER_STATE_KEY)).savedAt === saveMs);

// --- session 2: reload at 08:15 next morning ---------------------------
const loaded = loadPlayerState(storage);
check('the reloaded player state deep-equals the saved state',
  loaded && deepEq(loaded.state, normalizePlayerState(state)));

// The pre-U-023 gap, named: a FRESH cycle at the reload instant
// baselines silently — the crossed 07:00 break is swallowed.
const fresh = pinnedCycle();
check('a fresh (unresumed) cycle at reload swallows the crossed break — the gap U-023 closes',
  fresh.update(reloadMs).length === 0 && fresh.resumeDayKey() === null);

// The resumed cycle: baseline = the save instant's game day.
const resumed = pinnedCycle({ resumeFromMs: envelope.savedAt });
check('the resumed cycle baselines on the save instant’s game day', resumed.resumeDayKey() === '2026-11-23');
const events = resumed.update(reloadMs);
check('first update after reload fires exactly the one missed rollover',
  events.length === 1 && events[0].type === 'day-rollover'
  && events[0].previousDay === '2026-11-23' && events[0].day === '2026-11-24');
check('the reloaded snapshot shows the full elapsed time (08:15, new game day)',
  resumed.snapshot().hourFloat === 8.25 && resumed.snapshot().text === '08:15'
  && resumed.dayKey() === '2026-11-24' && resumed.snapshot().dayKey === dayKeyFor(vancouverNow(reloadMs)));
check('the missed rollover fires exactly once (second update is quiet)',
  resumed.update(reloadMs).length === 0 && resumed.update(reloadMs + 3600000).length === 0);

// --- a gap with no break inside it: no rollover, full hours ------------
{
  const s2 = memStorage();
  const at = vancouverMs(2026, 11, 24, 8.25);
  const later = vancouverMs(2026, 11, 24, 12);
  const env2 = savePlayerState(s2, state, { now: at });
  const cycle = pinnedCycle({ resumeFromMs: env2.savedAt });
  check('a same-day gap fires no rollover and advances the full 3.75h',
    cycle.update(later).length === 0 && cycle.snapshot().hourFloat === 12
    && later - at === 3.75 * 3600000);
}

// --- a three-day gap: three rollovers, none compressed ------------------
{
  const s3 = memStorage();
  const at = vancouverMs(2026, 11, 20, 23 + 40 / 60);
  const back = vancouverMs(2026, 11, 23, 8.25);
  const env3 = savePlayerState(s3, state, { now: at });
  const cycle = pinnedCycle({ resumeFromMs: env3.savedAt });
  const evs = cycle.update(back);
  check('a three-day gap fires three rollovers, one per missed break, in order',
    evs.length === 3
    && evs[0].previousDay === '2026-11-20' && evs[0].day === '2026-11-21'
    && evs[1].previousDay === '2026-11-21' && evs[1].day === '2026-11-22'
    && evs[2].previousDay === '2026-11-22' && evs[2].day === '2026-11-23');
  check('after the three-day gap the cycle sits on the true current game day',
    cycle.dayKey() === '2026-11-23' && back - at === (56 * 60 + 35) * 60000);
}

// --- the 07:00 edge itself ------------------------------------------------
{
  const before = vancouverMs(2026, 11, 24, 6 + 59 / 60);  // 06:59 → yesterday's game day
  const after = vancouverMs(2026, 11, 24, 7 + 1 / 60);    // 07:01 → the new game day
  const s4 = memStorage();
  const env4 = savePlayerState(s4, state, { now: before });
  const cycle = pinnedCycle({ resumeFromMs: env4.savedAt });
  check('a save at 06:59 resumes from yesterday’s game day and fires the break at 07:01',
    cycle.resumeDayKey() === '2026-11-23' && cycle.update(after).length === 1);
  const s5 = memStorage();
  const env5 = savePlayerState(s5, state, { now: vancouverMs(2026, 11, 24, 7) });
  const atBreak = pinnedCycle({ resumeFromMs: env5.savedAt });
  check('a save at exactly 07:00 already belongs to the new day (no phantom rollover)',
    atBreak.resumeDayKey() === '2026-11-24' && atBreak.update(vancouverMs(2026, 11, 24, 7.5)).length === 0);
}

// --- two saves at the same instant are interchangeable ---------------------
{
  const sa = memStorage();
  const sb = memStorage();
  const ea = savePlayerState(sa, state, { now: saveMs });
  const eb = savePlayerState(sb, state, { now: saveMs });
  check('two saves at the same instant are byte-identical on disk',
    sa.raw(PLAYER_STATE_KEY) === sb.raw(PLAYER_STATE_KEY) && ea.savedAt === eb.savedAt);
  const ca = pinnedCycle({ resumeFromMs: ea.savedAt });
  const cb = pinnedCycle({ resumeFromMs: eb.savedAt });
  const eva = ca.update(reloadMs);
  const evb = cb.update(reloadMs);
  check('interchangeable saves resume to identical rollovers and snapshots',
    deepEq(eva, evb) && ca.dayKey() === cb.dayKey() && ca.snapshot().text === cb.snapshot().text
    && deepEq(loadPlayerState(sa).state, loadPlayerState(sb).state));
}

console.log(failures === 0 ? `CLOCK CONTINUITY OK: ${checks} checks, ALL PASS` : `CLOCK CONTINUITY FAIL: ${failures}/${checks} failed`);
process.exitCode = failures === 0 ? 0 : 1;
