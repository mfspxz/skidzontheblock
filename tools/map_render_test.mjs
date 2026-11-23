// MAP RENDER EQUIVALENCE — Lane A, Wave 15 (map render optimization).
//
// The pixel-identical bar for the map.draw cut, stated as an op-stream
// equivalence. Method: a recording ctx captures the exact canvas op
// sequence Map.draw emits for a battery of fixed scenes (deterministic:
// static world data + an explicit view; buses reset so the transit
// overlay draws its empty state). The GOLDEN sequences were captured
// from the pre-optimization draw (tools/fixtures/map-render-golden.json,
// regenerate with `--capture` — only ever against the code whose output
// is the reference).
//
// Equivalence rule: the post-change sequence must equal the golden
// sequence with exactly the REMOVABLE ops deleted, in order, nothing
// else changed. A golden fillRect is removable iff its rect is STRICTLY
// disjoint from the scene view (zero shared pixels) and its active
// fillStyle is a road-layer style (shoulder, body, centre-dash — those
// styles occur only in drawRoad). A road-style `set fillStyle` op is
// removable iff the contiguous run of fillRects immediately following
// it is non-empty and every rect in the run is removable — a fully
// culled road segment drops its style set with its rects; a partially
// culled one keeps the set and its visible rects. (The run, not the
// span to the next style set: the last road's dashes are followed by
// the first building's path ops, which ride the same style state
// until the building sets its own.) Those are precisely the ops the
// culling cut may
// drop: off-view road bodies and off-view dashes. Every other op —
// background, alleys, buildings (incl. detail rects whose building is
// visible), places, labels, transit/sky overlays, all other state
// changes — must match element for element. Any future intentional
// difference must be added to this rule explicitly and named in the
// wave receipt, never silently absorbed.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixturePath = path.join(repoRoot, 'tools', 'fixtures', 'map-render-golden.json');
const CAPTURE = process.argv.includes('--capture');

// --- recording harness (perf_probe stubs, recording ctx) ---------
const rafQueue = [];
const gradStub = { addColorStop() {} };
let ops = [];
const canvasStub = {
  width: 960, height: 540,
  getContext: () => recCtx,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
const recCtx = new Proxy({}, {
  get: (t, k) => {
    if (k === 'canvas') return canvasStub;
    if (k === 'measureText') return (s) => { ops.push(['measureText', String(s)]); return { width: 10 }; };
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return (...a) => { ops.push([k, ...a]); return gradStub; };
    if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
    if (typeof k === 'string') return (...a) => { ops.push([k, ...a]); };
    return undefined;
  },
  set: (t, k, v) => { ops.push(['set', k, v]); return true; },
});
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
  addEventListener() {}, body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'map-render-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

await import(new URL('../client/js/main.js', import.meta.url));
const { Map } = await import(new URL('../client/js/map.js', import.meta.url));

const cross = (name) => Map.crossStreets.find((r) => r.name === name);
const ave = (name) => Map.streets.find((r) => r.name === name);
const SCENES = {
  'main-hastings': { x: Math.round(cross('Main Street').centerX - 480), y: Math.round(ave('Hastings Street').centerY - 270), width: 960, height: 540 },
  'cambie-cordova': { x: Math.round(cross('Cambie Street').centerX - 480), y: Math.round(ave('Cordova Street').centerY - 270), width: 960, height: 540 },
  'clark-prior-se': { x: Map.width - 960, y: Map.height - 540, width: 960, height: 540 },
  'pigeon-park-close': { x: Math.round(cross('Carrall Street').centerX + 90 - 240), y: Math.round(ave('Hastings Street').centerY + 85 - 135), width: 480, height: 270 },
  'off-world-nw': { x: -200, y: -150, width: 960, height: 540 },
  'mid-block-empty': { x: 10000, y: 6000, width: 960, height: 540 },
};

function recordScene(view) {
  Map.resetBuses();
  ops = [];
  Map.draw(recCtx, { ...view });
  return ops;
}

if (CAPTURE) {
  const golden = { note: 'Golden op sequences for Map.draw, captured from the pre-optimization draw (Lane A Wave 15). See tools/map_render_test.mjs for the equivalence rule.', scenes: {} };
  for (const [name, view] of Object.entries(SCENES)) {
    golden.scenes[name] = { view, ops: recordScene(view) };
    console.log(`captured ${name}: ${golden.scenes[name].ops.length} ops`);
  }
  mkdirSync(path.dirname(fixturePath), { recursive: true });
  writeFileSync(fixturePath, JSON.stringify(golden));
  console.log(`golden written: ${fixturePath}`);
  process.exit(0);
}

// --- checks --------------------------------------------------------
let checks = 0;
let failures = 0;
function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const ROAD_STYLES = new Set(['#5a6062', '#20272c', 'rgba(224,205,139,0.48)']);
const DASH_STYLE = 'rgba(224,205,139,0.48)';
function strictlyDisjoint(x, y, w, h, view) {
  return x + w < view.x || x > view.x + view.width || y + h < view.y || y > view.y + view.height;
}
// Golden ops minus the removable ones, per the rule in the header.
function expectedFromGolden(goldenOps, view) {
  const out = [];
  let removed = 0;
  let i = 0;
  while (i < goldenOps.length) {
    const op = goldenOps[i];
    if (op[0] === 'set' && op[1] === 'fillStyle' && ROAD_STYLES.has(op[2])) {
      // The rects this set serves: the contiguous fillRect run
      // immediately following it.
      let j = i + 1;
      const run = [];
      while (j < goldenOps.length && goldenOps[j][0] === 'fillRect') {
        run.push(goldenOps[j]);
        j += 1;
      }
      if (run.length > 0 && run.every((r) => strictlyDisjoint(r[1], r[2], r[3], r[4], view))) {
        removed += 1 + run.length; // the set op + every rect in its run
      } else {
        out.push(op);
        for (const r of run) {
          if (strictlyDisjoint(r[1], r[2], r[3], r[4], view)) removed += 1;
          else out.push(r);
        }
      }
      i = j;
      continue;
    }
    out.push(op);
    i += 1;
  }
  return { expected: out, removed };
}
function countDashes(opList) {
  let style = null; let n = 0;
  for (const op of opList) {
    if (op[0] === 'set' && op[1] === 'fillStyle') style = op[2];
    if (op[0] === 'fillRect' && style === DASH_STYLE) n += 1;
  }
  return n;
}
function firstDiff(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return i;
  }
  return a.length === b.length ? -1 : n;
}

const golden = JSON.parse(readFileSync(fixturePath, 'utf8'));
check('golden fixture carries every scene', Object.keys(golden.scenes).length === Object.keys(SCENES).length,
  `${Object.keys(golden.scenes).length} scenes`);

for (const [name, view] of Object.entries(SCENES)) {
  const g = golden.scenes[name];
  check(`${name}: golden view matches scene view`, JSON.stringify(g.view) === JSON.stringify(view));
  const actual = recordScene(view);
  const { expected, removed } = expectedFromGolden(g.ops, view);
  const diff = firstDiff(expected, actual);
  check(`${name}: op sequence == golden minus removable off-view road ops`,
    diff === -1,
    diff === -1 ? `${actual.length} ops (golden ${g.ops.length}, removed ${removed})`
      : `first diff at op ${diff}: expected ${JSON.stringify(expected[diff])} got ${JSON.stringify(actual[diff])}`);
  if (view.width === 960 && view.height === 540) {
    check(`${name}: centre-dash ops culled to viewport scale`, countDashes(actual) <= 200,
      `${countDashes(actual)} dashes remain (golden ${countDashes(g.ops)})`);
  }
}

console.log(`\nMAP RENDER ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
