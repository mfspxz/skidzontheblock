// WO-17 — HUD: UNFUCK THE STATUS BARS.
//
// Zack, playing the shipped game: "the status bars are very
// busy and overlapping each other visually." The old HUD was
// one long flow — five text items and seven bars shoulder to
// shoulder, widths from a character-count estimate, and three
// more surfaces (transit label, F2 status box, V1 objectives
// panel) painted at fixed y's guessed against a 66px HUD, so
// they landed on each other and text bled around panel edges.
//
// This suite pins the replacement geometry:
//   · the HUD is a measured GRID — band A (money/clock text),
//     band B (body bars in equal columns), band C (load bars
//     in the same columns + faction chips);
//   · every recorded HUD/plate item box is pairwise
//     NON-OVERLAPPING and inside the canvas, at every text
//     scale and across the state shapes the game actually
//     produces (survival on/off, purse on/off, long numbers);
//   · bars are wide enough to read at a glance (column width
//     ≥ 150px at the shipped scale) and share one column grid
//     across bands B and C;
//   · the under-HUD stack is exported (getTopStackHeight) and
//     equals HUD + plate, so the host's lines and the V1
//     panel stack below it instead of guessing;
//   · the fixed-y stack positions are gone from main.js/v1.js.
//
// Run: node tools/hud_layout_test.mjs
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
  addEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'hud-layout-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

import { readFileSync } from 'node:fs';
const { UI, setTextScale } = await import(new URL('../client/js/ui.js', import.meta.url));

// An HONEST ctx: measureText follows the set font's px size
// (monospace metrics, 0.6em per char, bold a touch wider) —
// the geometry the real canvas will produce, so boxes laid
// out from it are the boxes on the glass.
function makeCtx() {
  const rec = { texts: [] };
  const ctx = {
    canvas: { width: 960, height: 540 },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: '', textBaseline: '',
    save() {}, restore() {},
    fillRect() {}, strokeRect() {},
    fillText(t) { rec.texts.push(String(t)); },
    measureText(t) {
      const m = /(\d+(?:\.\d+)?)px/.exec(ctx._font || '');
      const px = m ? Number(m[1]) : 10;
      const bold = (ctx._font || '').includes('bold') ? 1.04 : 1;
      return { width: String(t).length * px * 0.6 * bold };
    },
    beginPath() {}, arc() {}, moveTo() {}, lineTo() {}, rect() {}, closePath() {}, fill() {},
  };
  Object.defineProperty(ctx, 'font', {
    get() { return this._font || ''; },
    set(v) { this._font = v; },
  });
  return { ctx, rec };
}

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const overlaps = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01
  && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

const CONTAINERS = new Set(['hud', 'zone-plate']);
const baseState = {
  player: { x: 1206, y: 2718, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 40, product: 10, day: 1, hour: 7, globalRep: 0,
  rep: { rock: 0, down: 0, side: 0 },
  character: { cash: 0 },
  survival: { hunger: 99, wet: 1, cold: 0 },
};
const shapes = {
  'full survival + purse': baseState,
  'no survival, no purse': {
    player: { x: 1206, y: 2718, stats: { health: 100, sanity: 100, sleep: 100, battery: 100 } },
    cash: 5, product: 0, day: 1, hour: 7, globalRep: 0, rep: { rock: 0, down: 0, side: 0 },
  },
  'long numbers': {
    ...baseState,
    cash: 12500, product: 100, day: 123, hour: 23.98, globalRep: 1000,
    rep: { rock: -125, down: 999, side: 42 },
    character: { cash: 124508 },
    player: { x: 1206, y: 2718, stats: { health: 100, sanity: 5, sleep: 0, battery: 33 } },
  },
};

for (const scale of [0.8, 1, 1.3, 1.6]) {
  setTextScale(scale);
  for (const [name, state] of Object.entries(shapes)) {
    const { ctx } = makeCtx();
    UI.showMenu(null);
    UI.draw(ctx, state);
    const boxes = UI.getLayoutBoxes();
    const items = boxes.filter((b) => !CONTAINERS.has(b.id) && b.id !== 'minimap' && b.id !== 'prompt');
    ok(items.length >= 11, `scale ${scale} / ${name}: HUD+plate items recorded (${items.length})`);
    for (const b of items) {
      ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= 960 && b.y + b.h <= 540 && b.w > 0 && b.h > 0,
        `scale ${scale} / ${name}: ${b.id} inside the canvas`);
    }
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        ok(!overlaps(items[i], items[j]),
          `scale ${scale} / ${name}: ${items[i].id} does not overlap ${items[j].id}`);
      }
    }
    // The top stack the rest of the shell stacks against:
    // exactly HUD + plate, and the minimap clears it.
    const hud = boxes.find((b) => b.id === 'hud');
    const plate = boxes.find((b) => b.id === 'zone-plate');
    const stack = UI.getTopStackHeight();
    ok(Math.abs(stack - (hud.h + (plate ? plate.h : 0))) < 0.01,
      `scale ${scale} / ${name}: getTopStackHeight == HUD + plate (${stack})`);
    const minimap = boxes.find((b) => b.id === 'minimap');
    if (minimap) ok(minimap.y >= stack, `scale ${scale} / ${name}: minimap clears the top stack`);
    if (scale === 1 && name === 'full survival + purse') {
      const bars = ['health', 'sanity', 'sleep', 'battery', 'hunger']
        .map((id) => boxes.find((b) => b.id === id));
      ok(bars.every(Boolean), 'band B carries all five body bars');
      ok(bars.every((b) => b.w >= 150), `body bars are glance-wide (narrowest ${Math.min(...bars.map((b) => b.w)).toFixed(0)}px)`);
      ok(bars.every((b) => Math.abs(b.y - bars[0].y) < 0.01), 'body bars share one row');
      const wet = boxes.find((b) => b.id === 'wet');
      ok(wet && Math.abs(wet.x - bars[0].x) < 0.01 && Math.abs(wet.w - bars[0].w) < 0.01,
        'band C load bars sit in the same columns as band B');
      const cash = boxes.find((b) => b.id === 'cash');
      ok(cash && bars[0].y > cash.y + cash.h, 'money band reads above the bars');
    }
  }
}
setTextScale(1);

// The fixed-y stack is gone from the host draws.
const mainSrc = readFileSync(new URL('../client/js/main.js', import.meta.url), 'utf8');
ok(!/fillRect\(6, 70,/.test(mainSrc) && !/fillRect\(6, 90,/.test(mainSrc),
  'main.js: transit/status no longer painted at fixed y=70/90');
ok(/getTopStackHeight\(\)/.test(mainSrc), 'main.js: the under-HUD lines stack off getTopStackHeight');
const v1Src = readFileSync(new URL('../client/js/v1.js', import.meta.url), 'utf8');
ok(!/panel\(ctx, 12, 76,/.test(v1Src), 'v1.js: the objectives panel no longer sits at fixed y=76');
ok(/getTopStackHeight\(\)/.test(v1Src), 'v1.js: the objectives panel stacks off getTopStackHeight');

console.log(`\nhud_layout_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
