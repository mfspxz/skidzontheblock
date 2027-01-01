// SPRITE SCALE GUARD — branch 6c673c9c+ (follow-up to the minimap fix, same branch).
//
// Operator report on v18/v19: "pigs and people are stupid sizes". Measured on
// this branch before the fix (tools/sprite-live.mjs, real Edge, warm art cache):
//   service cars      54 x 20 px = 1.69 x 0.63 m   (source PNG is 150 x 56)
//   punk/sex-worker/shopkeeper/pharmacist  10 x 24 px = 0.31 x 0.75 m
//   seated neighbour  10 x 16 px = 0.31 x 0.50 m
// The people roles had no entry in FIGURES, so no art resolved and drawPerson
// painted its legacy block; drawService squeezed 150 x 56 art into a 54 x 20 box.
//
// This suite asserts the geometry that ships in the vector fallback (the art
// destination rects are the same boxes, verified live). The canon is
// docs/WORLD-SCALE.md (32 px/m) and docs/RENDERER-SPEC.md 4.2 (standard body
// 32 x 48, player 48 x 64). Run: node tools/sprite_scale_test.mjs
const gradStub = { addColorStop() {} };
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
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
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'sprite-scale-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {} load() {} addEventListener() {}
};

function makeRecCtx(width = 960, height = 540) {
  const rec = { rects: [] };
  const path = [];
  let m = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const apply = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const ctx = {
    canvas: { width, height },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'alphabetic',
    imageSmoothingEnabled: true,
    save() { stack.push(m.slice()); },
    restore() { if (stack.length) m = stack.pop(); },
    translate(x, y) { const [a, b, c, d, e, f] = m; m = [a, b, c, d, e + a * x + c * y, f + b * x + d * y]; },
    rotate(r) {
      const [a, b, c, d] = m; const cos = Math.cos(r); const sin = Math.sin(r);
      m = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, m[4], m[5]];
    },
    scale(sx, sy) { const [a, b, c, d] = m; m = [a * sx, b * sx, c * sy, d * sy, m[4], m[5]]; },
    // Path fills paint real pixels too (the cybertruck fallback is a polygon),
    // so accumulate their transformed points and emit a box on fill().
    beginPath() { path.length = 0; }, closePath() {}, clip() {},
    moveTo(x, y) { path.push(apply(x, y)); },
    lineTo(x, y) { path.push(apply(x, y)); },
    stroke() {},
    fill() {
      if (path.length < 2) return;
      const xs = path.map((q) => q[0]); const ys = path.map((q) => q[1]);
      rec.rects.push({ x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
    },
    arc(x, y, r) { path.push(apply(x - r, y - r), apply(x + r, y + r)); },
    rect(x, y, w, h) { ctx.fillRect(x, y, w, h); },
    fillRect(x, y, w, h) {
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => apply(px, py));
      const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
      rec.rects.push({ x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
    },
    strokeRect() {}, arc() {}, ellipse() {}, fillText() {}, measureText: () => ({ width: 6 }),
    createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }), drawImage() {},
  };
  return { ctx, rec };
}

let checks = 0;
let failures = 0;
function ok(cond, label, detail = '') {
  checks += 1;
  if (cond) console.log(`  ok ${label}`);
  else { failures += 1; console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`); }
}

const { Map: GameMap } = await import(new URL('../client/js/map.js', import.meta.url));
const { Player } = await import(new URL('../client/js/player.js', import.meta.url));
const { Entities } = await import(new URL('../client/js/v1-entities.js', import.meta.url));
const manifest = JSON.parse(await (await import('node:fs')).promises.readFile(
  new URL('../client/assets/drive/generated-art.json', import.meta.url), 'utf-8'));

const state = { cash: 100, inventory: {}, time: 0, day: 1, suspicion: 0, merchCooldown: 0, downed: false };
Entities.init({ game: null, notify: () => {}, showDialogue: () => {}, damage: () => {}, changeCash: () => {}, gameJournal: () => {}, getState: () => state });
Entities.update(0.5, state);
const dbg = Entities.getDebug();
const pools = [dbg.traffic, dbg.serviceVehicles, dbg.people];

// One body at a time: drawWorld rasterizes all three pools, and bodies stand
// 60 px apart, so a shared recording smears rects between neighbours.
function measure(poolIndex, body, radius = 300) {
  const lists = [dbg.traffic, dbg.serviceVehicles, dbg.people];
  const keeps = lists.map((l) => l.slice());
  for (const l of lists) l.length = 0;
  lists[poolIndex].push(body);
  try {
    Player.x = body.x; Player.y = body.y;
    GameMap.update(10, Player); // large dt => camera snaps onto the body
    const { ctx, rec } = makeRecCtx();
    Entities.drawWorld(ctx);
    const near = rec.rects.filter((r) => Math.abs((r.x0 + r.x1) / 2 - body.x) <= radius && Math.abs((r.y0 + r.y1) / 2 - body.y) <= radius);
    if (!near.length) return null;
    return {
      w: Math.max(...near.map((r) => r.x1)) - Math.min(...near.map((r) => r.x0)),
      h: Math.max(...near.map((r) => r.y1)) - Math.min(...near.map((r) => r.y0)),
    };
  } finally {
    for (let i = 0; i < lists.length; i += 1) { lists[i].length = 0; for (const k of keeps[i]) lists[i].push(k); }
  }
}

console.log('sprite_scale_test: fallback geometry at 32 px/m (canon: body 32x48, player 48x64)');
{
  Player.x = GameMap.spawnPoints[0].x; Player.y = GameMap.spawnPoints[0].y;
  const { ctx, rec } = makeRecCtx();
  Player.draw(ctx, { x: 0, y: 0 });
  const near = rec.rects.filter((r) => Math.abs((r.x0 + r.x1) / 2 - Player.x) <= 60 && Math.abs((r.y0 + r.y1) / 2 - Player.y) <= 60);
  const h = Math.max(...near.map((r) => r.y1)) - Math.min(...near.map((r) => r.y0));
  ok(h >= 60 && h <= 70, `player control still draws at the canon height (${h.toFixed(0)} px = ${(h / 32).toFixed(2)} m)`);
}

const svcBad = [];
for (const v of dbg.serviceVehicles) {
  const b = measure(1, v);
  const len = b ? b.w : 0;
  if (!b || len < 140 || b.h < 44) svcBad.push(`${v.name} ${b ? `${b.w}x${b.h}` : 'NOT DRAWN'}`);
}
ok(svcBad.length === 0, `every service vehicle draws at car scale (>= 140 px long = 4.4 m)`, svcBad.join(', '));

const roleBoxes = new Map();
for (const p of dbg.people) {
  if (roleBoxes.has(p.role)) continue;
  roleBoxes.set(p.role, measure(2, p));
}
const thin = [];
for (const [role, b] of roleBoxes) {
  const minH = role === 'neighbor' ? 30 : 40;
  const minW = 16;
  if (!b || b.h < minH || b.w < minW) thin.push(`${role} ${b ? `${b.w}x${b.h}` : 'NOT DRAWN'}`);
}
ok(thin.length === 0, 'every dealt role draws at human scale (standing >= 40 px, seated >= 30 px, >= 16 px wide)', thin.join(', '));

// The four roles this fix had to map into FIGURES: assert the art they now
// resolve to is actually shipped, in all four facings.
const names = new Set(manifest.entries.map((e) => e.name));
const missing = [];
for (const base of ['people_punk', 'people_sro_resident', 'people_chef', 'people_paramedic']) {
  for (const dir of ['down', 'up', 'left', 'right']) if (!names.has(`${base}_${dir}_0`)) missing.push(`${base}_${dir}_0`);
}
ok(missing.length === 0, 'the newly mapped figure art ships for all four facings', missing.join(', '));

// TRAFFIC: the paint box now follows the shipped art; the physics body must not move.
// Canon: docs/WORLD-SCALE.md 32 px/m, and the PNGs are 150x56 / 220x96 / 160x56.
const PHYS = { car: [40, 20], taxi: [40, 20], bus: [84, 26], transport: [68, 26], cybertruck: [46, 22] };
const physicsBad = [];
for (const [type, [len, wid]] of Object.entries(PHYS)) {
  const v = dbg.traffic.find((t) => t.type === type);
  if (!v) continue;
  if (v.lengthPx !== len || v.widthPx !== wid) physicsBad.push(`${type} ${v.lengthPx}x${v.widthPx}`);
}
ok(physicsBad.length === 0, 'traffic collision boxes unchanged (car 40x20, bus 84x26, long 68x26, cybertruck 46x22)', physicsBad.join(', '));

const paintBad = [];
for (const type of Object.keys(PHYS)) {
  const v = dbg.traffic.find((t) => t.type === type);
  if (!v) continue;
  const b = measure(0, v, 320);
  const longAxis = b ? Math.max(b.w, b.h) : 0;
  const want = type === 'bus' ? 200 : 140;
  if (longAxis < want) paintBad.push(`${type} ${b ? `${b.w}x${b.h}` : 'NOT DRAWN'}`);
}
ok(paintBad.length === 0, 'traffic paints at native art scale (cars >= 140 px = 4.4 m, bus >= 200 px = 6.3 m)', paintBad.join(', '));

console.log(`sprite_scale_test: ${checks} checks, ${failures} FAILURES`);
process.exitCode = failures ? 1 : 0;
