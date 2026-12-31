// FRAME-HARDENING — the frame loop must survive a mid-play throw.
//
// Named remainder of the DEPLOY-V15 receipt: frame() scheduled
// the next requestAnimationFrame AFTER update/draw, so a single
// runtime throw anywhere in the frame body skipped the schedule
// call and the loop froze silently, forever — the v15 boot
// watchdog backstops boot only, never mid-play. On the pre-fix
// code this suite FAILS: the first faulted frame leaves the rAF
// queue empty and no frame ever runs again.
//
// The fix (client/js/main.js): frame() schedules the next frame
// FIRST — a callback registered from inside a running frame
// fires on the next frame either way, so happy-path cadence,
// update-then-draw order, and the rAF timestamp are unchanged —
// and the body runs under a catch that logs each distinct error
// message once and lets the next scheduled frame proceed.
//
// Method: the boot_test harness (DOM/canvas stubs, import
// main.js, pump the rAF queue by hand), plus two fault levers
// the test controls outright:
//   1. Juice.timeScale — a mutable method on the exported Juice
//      object, called by frame() on every frame before update.
//   2. The canvas 2d context — a Proxy stub whose methods throw
//      while armed; draw() calls them every frame.
// Each lever throws a distinct message; each must be logged
// exactly once no matter how many consecutive frames fault.
//
// Run: node tools/frame_hardening_test.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const realError = console.error;
let checks = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { realError('FAIL:', label); process.exitCode = 1; }
}

// --- Fault levers ---------------------------------------------------
const JUICE_MSG = 'injected juice fault (frame hardening test)';
const DRAW_MSG = 'injected draw fault (frame hardening test)';
let juiceArmed = false;
let drawArmed = false;

// --- Console capture (the fix's deduped log is part of the spec) ----
const errorLog = [];
console.error = (...args) => { errorLog.push(args); };
const logsOf = (msg) => errorLog.filter((args) =>
  args.some((a) => (a instanceof Error && a.message === msg)
    || (typeof a === 'string' && a.includes(msg)))).length;

// --- DOM/canvas stubs (the boot_test harness, draw lever added) -----
const rafQueue = [];
const gradStub = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (drawArmed && typeof k === 'string') {
      return () => { throw new Error(DRAW_MSG); };
    }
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
  style: {},
  dataset: {},
  children: [],
  textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'frame-hardening-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

// --- Static pin: schedule-first inside frame() ----------------------
const mainSrc = readFileSync(join(ROOT, 'client/js/main.js'), 'utf8');
const frameAt = mainSrc.indexOf('function frame(time)');
ok(frameAt !== -1, 'main.js defines frame(time)');
const frameSrc = frameAt !== -1 ? mainSrc.slice(frameAt, mainSrc.indexOf('\nfunction boot()', frameAt)) : '';
const schedAt = frameSrc.indexOf('requestAnimationFrame(frame)');
const drawAt = frameSrc.indexOf('draw(time);');
ok(schedAt !== -1 && drawAt !== -1 && schedAt < drawAt,
  'frame() schedules the next frame BEFORE draw() — a throw in the body cannot unschedule the future (the pre-fix order fails this)');

// --- Drive the real loop ---------------------------------------------
const { Juice } = await import(new URL('../client/js/juice.js', import.meta.url));
const realTimeScale = Juice.timeScale;
Juice.timeScale = () => {
  if (juiceArmed) throw new Error(JUICE_MSG);
  return realTimeScale();
};

await import(new URL('../client/js/main.js', import.meta.url));

let framesPumped = 0;
let escaped = [];
function pump(n) {
  // Returns false the moment the rAF queue runs dry: loop dead.
  for (let i = 0; i < n; i++) {
    const q = rafQueue.splice(0);
    if (!q.length) return false;
    for (const cb of q) {
      try { cb(performance.now() + framesPumped * 16.7); }
      catch (e) { escaped.push(e); }
    }
    framesPumped++;
  }
  return true;
}

// Phase A — happy path: 30 clean frames, loop alive, nothing logged.
ok(pump(30), 'happy path: 30 clean frames pumped, the loop kept scheduling');
ok(escaped.length === 0, 'happy path: no error escaped frame()');
// (Boot itself may log unrelated fetch failures against these
// stubs — the merch block does, by design. What the happy path
// must not produce is a FRAME-FAULT log.)
const frameFaultLogs = () => errorLog.filter((args) =>
  typeof args[0] === 'string' && args[0].startsWith('frame():')).length;
ok(frameFaultLogs() === 0, 'happy path: no frame fault was logged');

// Phase B — juice fault on 5 consecutive frames (throw before update).
juiceArmed = true;
const aliveB = pump(5);
juiceArmed = false;
ok(aliveB, 'juice fault: the loop survived 5 consecutive faulted frames (pre-fix it dies on the first)');
ok(escaped.length === 0, 'juice fault: no error escaped frame() — the catch held it');
ok(logsOf(JUICE_MSG) === 1,
  `juice fault: the distinct message was logged exactly once across 5 faulted frames (saw ${logsOf(JUICE_MSG)})`);

// Phase C — draw fault on 3 consecutive frames (throw inside draw()).
drawArmed = true;
const aliveC = pump(3);
drawArmed = false;
ok(aliveC, 'draw fault: the loop survived 3 consecutive faulted frames');
ok(escaped.length === 0, 'draw fault: no error escaped frame()');
ok(logsOf(DRAW_MSG) === 1,
  `draw fault: the distinct message was logged exactly once across 3 faulted frames (saw ${logsOf(DRAW_MSG)})`);

// Phase D — recovery: clean frames flow again after the faults clear.
ok(pump(30), 'recovery: 30 clean frames pumped after the faults cleared');
ok(escaped.length === 0, 'recovery: still no escaped errors');
ok(framesPumped === 68, `frame count is exact: ${framesPumped} frames pumped (30+5+3+30)`);

Juice.timeScale = realTimeScale;
console.error = realError;
console.log(`\nframe_hardening_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
