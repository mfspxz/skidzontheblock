// WO-X05 PERFORMANCE SLICE — frame-budget probe (Lane A).
// Measurement only, no optimization: boots the real client
// exactly like boot_test.mjs, times whole frames through the
// rAF queue, then times each system's update/draw surface
// directly (same module instances main.js runs) and reports
// per-system cost against the budget table in PERF_DIALS.
// Headless caveat: the ctx is a no-op stub, so draw numbers
// are JS-side cost only — no raster/GPU time. V1.update needs
// main.js's internal game object and cannot be called
// directly; it is reported as the residual (frame total minus
// the directly measured systems), labelled as such.
export const PERF_DIALS = {
  frameBudgetMs: 16.7,   // dial: 60 fps frame budget
  warmupFrames: 60,      // dial: frames pumped before timing
  frameSamples: 240,     // dial: frames in the whole-frame timing run
  systemIterations: 200, // dial: calls per system timing run
  budgetsMs: {           // dial: per-system per-frame budget, ms
    'map.update': 2.0,
    'map.draw': 6.0,
    'map.draw@main-hastings': 6.0,
    'player.update': 0.5,
    'player.draw': 1.0,
    'v1.draw': 3.0,
    'juice.update': 0.25,
    'juice.drawWorld': 0.5,
    'juice.drawScreen': 0.25,
    'ui.draw': 2.0,
  },
};

const rafQueue = [];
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
  style: {},
  dataset: {},
  children: [],
  textContent: '', innerHTML: '',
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'perf-probe', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const FIXED_DT = 1 / 60;
let simTime = 0;
function pumpFrames(n) {
  let pumped = 0;
  while (pumped < n) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    simTime += 16.7;
    for (const cb of q) cb(simTime);
    pumped++;
  }
  return pumped;
}

function timeCalls(fn, iterations) {
  // Warm up, then time the batch; report mean per call in ms.
  for (let i = 0; i < 20; i++) fn();
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < iterations; i++) fn();
  const t1 = process.hrtime.bigint();
  return Number(t1 - t0) / 1e6 / iterations;
}

await import(new URL('../client/js/main.js', import.meta.url));
const { Map } = await import(new URL('../client/js/map.js', import.meta.url));
const { Player } = await import(new URL('../client/js/player.js', import.meta.url));
const { UI } = await import(new URL('../client/js/ui.js', import.meta.url));
const { V1 } = await import(new URL('../client/js/v1.js', import.meta.url));
const { Juice } = await import(new URL('../client/js/juice.js', import.meta.url));

pumpFrames(PERF_DIALS.warmupFrames);

// Whole-frame cost through the real rAF loop (boot state:
// menu — draw path runs in full, play-only updates idle).
const frameMs = timeCalls(() => pumpFrames(1), PERF_DIALS.frameSamples);

const uiState = {
  player: { x: Player.x, y: Player.y, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 12, product: 3, day: 1, hour: 12, globalRep: 5,
  rep: { rock: 1, down: 2, side: 3 },
  journal: { legit: [], burns: [] },
};

// Play-adjacent scenario (Wave 15): the map layer at the game's
// centre of gravity — camera on Main & Hastings, full place set,
// the view the boot-state camera never sits on. Map layer only:
// the zone plate is ui.draw fed by integration wiring and is not
// expressible in this probe; the true play-state run remains the
// integration pass's debt (see receipts/PERF4-laneA.md).
const mainCross = Map.crossStreets.find((r) => r.name === 'Main Street');
const hastingsAve = Map.streets.find((r) => r.name === 'Hastings Street');
const mainHastingsView = {
  x: Math.round(mainCross.centerX - 480),
  y: Math.round(hastingsAve.centerY - 270),
  width: 960, height: 540,
};

const systems = {
  'map.update': () => Map.update(FIXED_DT, Player, 12),
  'map.draw': () => Map.draw(ctxStub, Map.camera),
  'map.draw@main-hastings': () => Map.draw(ctxStub, mainHastingsView),
  'player.update': () => Player.update(FIXED_DT),
  'player.draw': () => Player.draw(ctxStub, Map.camera),
  'v1.draw': () => V1.draw(ctxStub, Map.camera),
  'juice.update': () => Juice.update(FIXED_DT),
  'juice.drawWorld': () => Juice.drawWorld(ctxStub, Map.camera),
  'juice.drawScreen': () => Juice.drawScreen(ctxStub, 960, 540),
  'ui.draw': () => UI.draw(ctxStub, uiState),
};

const rows = [];
let measuredSum = 0;
for (const [name, fn] of Object.entries(systems)) {
  let ms = null;
  try {
    ms = timeCalls(fn, PERF_DIALS.systemIterations);
    measuredSum += ms;
  } catch (e) {
    ms = null;
    rows.push({ name, ms, budget: PERF_DIALS.budgetsMs[name], note: `unmeasured: ${e.message}` });
    continue;
  }
  rows.push({ name, ms, budget: PERF_DIALS.budgetsMs[name], note: '' });
}
const residual = frameMs - measuredSum;

console.log('PERF PROBE — SkidZ client frame budget (headless, JS-side cost only)');
console.log(`frame budget ${PERF_DIALS.frameBudgetMs.toFixed(2)} ms | whole frame (boot/menu state): ${frameMs.toFixed(3)} ms ${frameMs > PERF_DIALS.frameBudgetMs ? 'OVER FRAME BUDGET' : 'within frame budget'}`);
console.log('system             ms/call   budget   verdict');
for (const r of rows) {
  if (r.ms === null) {
    console.log(`${r.name.padEnd(18)} ${'—'.padStart(7)}   ${r.budget.toFixed(2).padStart(6)}   ${r.note}`);
  } else {
    console.log(`${r.name.padEnd(18)} ${r.ms.toFixed(3).padStart(7)}   ${r.budget.toFixed(2).padStart(6)}   ${r.ms > r.budget ? 'OVER BUDGET' : 'ok'}`);
  }
}
console.log(`measured systems sum: ${measuredSum.toFixed(3)} ms | residual (v1.update + main glue, by subtraction): ${residual.toFixed(3)} ms`);
const over = rows.filter((r) => r.ms !== null && r.ms > r.budget).map((r) => r.name);
console.log(over.length ? `OVER BUDGET: ${over.join(', ')}` : 'OVER BUDGET: none');
console.log('PERF PROBE DONE');
