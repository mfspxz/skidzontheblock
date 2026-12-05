// Headless acceptance test — NIGHT DARKNESS, U-088
// (Closure Lane F, Unit 3). The audit's finding: the clock
// said 3 AM and the renderer said noon — no lighting model
// existed anywhere in the draw path.
//
// The proof samples DRAWN PIXELS: a tiny software rasterizer
// (240×135) composites every fill the real overlay makes —
// the darkness fill source-over, the lamp pools additive
// ('lighter') with true radial falloff — over a lit "day
// street" ground, and the suite reads luminance back at
// chosen points. 14:00 must leave the ground untouched;
// 03:00 must be dark, darker away from the lamps, pooled
// warm at a lamp, and lit inside a building. darknessAt is
// proven as a pure function too, and the lamp cap is proven
// against the REAL map (the perf dial is a hard cap, not a
// hope).
// Run: node tools/lighting_test.mjs

const listeners = new Map();
globalThis.Audio = class {
  constructor() { this.volume = 0; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} addEventListener() {}
};
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '', value: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {}, select() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
const bootCanvas = {
  width: 960, height: 540,
  getContext: () => { throw new Error('no boot ctx in this suite'); },
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
globalThis.document = {
  getElementById: (id) => (id === 'game' ? bootCanvas : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: () => elStub(),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = (type, fn) => {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 0;
globalThis.localStorage = (() => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
})();

// ---------- the rasterizer ----------
const W = 240;
const H = 135;
function parseRgba(text) {
  const m = /rgba?\(([^)]+)\)/.exec(String(text));
  if (!m) return null;
  const parts = m[1].split(',').map((s) => Number.parseFloat(s));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
}
function makeRaster() {
  const buf = new Float32Array(W * H * 3);
  const ops = { fillRect: 0, gradients: 0 };
  let fillStyle = '#000';
  let composite = 'source-over';
  const stack = [];
  const ctx = {
    canvas: { width: W, height: H },
    get fillStyle() { return fillStyle; },
    set fillStyle(v) { fillStyle = v; },
    get globalCompositeOperation() { return composite; },
    set globalCompositeOperation(v) { composite = v; },
    save() { stack.push({ fillStyle, composite }); },
    restore() { const s = stack.pop(); if (s) { fillStyle = s.fillStyle; composite = s.composite; } },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      ops.gradients += 1;
      const stops = [];
      return {
        isGradient: true, x: x1, y: y1, r: r1, stops,
        addColorStop(offset, color) { stops.push({ offset, color: parseRgba(color) }); },
      };
    },
    fillRect(x, y, w, h) {
      ops.fillRect += 1;
      const grad = fillStyle && fillStyle.isGradient ? fillStyle : null;
      const solid = grad ? null : parseRgba(fillStyle);
      if (!grad && !solid) return;
      const x0 = Math.max(0, Math.floor(x));
      const y0 = Math.max(0, Math.floor(y));
      const x1 = Math.min(W, Math.ceil(x + w));
      const y1 = Math.min(H, Math.ceil(y + h));
      for (let py = y0; py < y1; py += 1) {
        for (let px = x0; px < x1; px += 1) {
          let src = solid;
          if (grad) {
            const d = Math.hypot(px + 0.5 - grad.x, py + 0.5 - grad.y) / grad.r;
            if (d >= 1) continue;
            const [s0, s1] = grad.stops;
            const a = s0.color.a + (s1.color.a - s0.color.a) * d;
            src = { r: s0.color.r, g: s0.color.g, b: s0.color.b, a };
          }
          const i = (py * W + px) * 3;
          if (composite === 'lighter') {
            buf[i] += src.r * src.a;
            buf[i + 1] += src.g * src.a;
            buf[i + 2] += src.b * src.a;
          } else {
            buf[i] = src.r * src.a + buf[i] * (1 - src.a);
            buf[i + 1] = src.g * src.a + buf[i + 1] * (1 - src.a);
            buf[i + 2] = src.b * src.a + buf[i + 2] * (1 - src.a);
          }
        }
      }
    },
  };
  return {
    ctx, ops,
    ground(r, g, b) { for (let i = 0; i < buf.length; i += 3) { buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; } },
    lum(x, y) {
      const i = (y * W + x) * 3;
      return 0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2];
    },
    rgb(x, y) {
      const i = (y * W + x) * 3;
      return [buf[i], buf[i + 1], buf[i + 2]];
    },
  };
}

const UI = await import('../client/js/ui.js');
const { drawLightingOverlay, darknessAt, LIGHTING_DIALS } = UI;
const { Map: CityMap } = await import('../client/js/map.js');

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.log(`FAIL: ${label}`); }
  else console.log(`  ok ${label}`);
}

// ---------- darknessAt: the clock is the model ----------
console.log('darknessAt');
ok(darknessAt(14) === 0, '14:00 is full day (alpha 0)');
ok(darknessAt(3) === LIGHTING_DIALS.nightAlpha, '03:00 is deep night');
ok(darknessAt(0) === LIGHTING_DIALS.nightAlpha, 'midnight is deep night');
ok(darknessAt(23.9) === LIGHTING_DIALS.nightAlpha, 'late night holds');
const dusk = darknessAt(18);
ok(dusk > 0 && dusk < LIGHTING_DIALS.nightAlpha, `18:00 is on the dusk ramp (${dusk.toFixed(2)})`);
const dawn = darknessAt(6.25);
ok(dawn > 0 && dawn < LIGHTING_DIALS.nightAlpha, `06:15 is on the dawn ramp (${dawn.toFixed(2)})`);
ok(darknessAt(12) === 0 && darknessAt(9) === 0, 'the day is flat-lit');
ok(darknessAt(-3) === darknessAt(21), 'hours wrap (-3 == 21:00)');

// ---------- the scene: one lit street, one building ----------
const scene = {
  camera: { x: 0, y: 0 }, width: W, height: H,
  streets: [{ x: 0, y: 60, width: 480, height: 16 }],
  crossStreets: [],
  buildings: [{ bounds: { x: 150, y: 20, width: 40, height: 30 } }],
  player: { x: 30, y: 110 },
};
const GROUND = 100; // a lit day street, uniform

console.log('14:00 — the overlay does nothing');
{
  const r = makeRaster();
  r.ground(GROUND, GROUND, GROUND);
  const before = r.lum(85, 68);
  const out = drawLightingOverlay(r.ctx, { ...scene, hour: 14 });
  ok(out.alpha === 0 && out.lamps === 0, 'day: no darkness, no lamps');
  ok(r.ops.fillRect === 0, 'day: the overlay paints NOTHING (zero fill ops)');
  ok(Math.abs(r.lum(85, 68) - before) < 0.01, 'day: sampled pixels are the ground itself');
}

console.log('03:00 — dark, pooled, lit inside');
{
  const r = makeRaster();
  r.ground(GROUND, GROUND, GROUND);
  const out = drawLightingOverlay(r.ctx, { ...scene, hour: 3 });
  ok(out.alpha === LIGHTING_DIALS.nightAlpha, 'night: the overlay reports full dark');
  ok(out.lamps >= 1, `night: lamps pooled along the street (${out.lamps})`);
  const darkCorner = r.lum(10, 10);
  ok(darkCorner < GROUND * 0.35, `open street at 03:00 is dark (lum ${darkCorner.toFixed(1)} vs day ${GROUND})`);
  const lamp = r.lum(85, 68); // first lamp: spacing/2 along the centreline
  ok(lamp > darkCorner + 25, `the lamp pools light (lum ${lamp.toFixed(1)} at the lamp vs ${darkCorner.toFixed(1)})`);
  const [lr, lg] = r.rgb(85, 68);
  ok(lr > lg, 'the pool is WARM (red over green), not white');
  const interior = r.lum(170, 35);
  ok(interior > darkCorner + 4, `interiors are lit (lum ${interior.toFixed(1)} inside vs ${darkCorner.toFixed(1)})`);
  const playerPool = r.lum(30, 110);
  ok(playerPool > darkCorner + 8, `the player carries a pool (lum ${playerPool.toFixed(1)})`);
}

console.log('the cap + the real map');
{
  const r = makeRaster();
  const firstStreet = CityMap.streets[0];
  const cam = { x: firstStreet.x, y: Math.max(0, firstStreet.y - 40) };
  const out = drawLightingOverlay(r.ctx, {
    hour: 3, camera: cam, width: W, height: H,
    streets: CityMap.streets, crossStreets: CityMap.crossStreets,
    buildings: CityMap.buildings, player: { x: cam.x + 30, y: cam.y + 60 },
  });
  ok(out.lamps <= LIGHTING_DIALS.maxLamps, `real map: lamps capped at the dial (${out.lamps} <= ${LIGHTING_DIALS.maxLamps})`);
  ok(out.lamps > 0, 'real map: the block has lit streets at 03:00');
  ok(typeof UI.UI.drawLighting === 'function', 'the host surface UI.drawLighting exists');
  ok(UI.UI.getLightingDials().nightAlpha === LIGHTING_DIALS.nightAlpha, 'the dials read back through the UI');
}

console.log(`\nLIGHTING TEST DONE: ${checks} checks, ${failures} failures`);
if (failures) process.exit(1);
console.log('LIGHTING OK');
