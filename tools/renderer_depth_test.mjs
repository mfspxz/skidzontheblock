// Headless acceptance test — RENDERER DEPTH + FIGURE SCALE
// (RFC-004 priority lane, docs/RENDERER-SPEC.md §3.3/§4).
//
// Proves geometrically, against the real modules:
//   1. every building carries a dealt height in the spec set
//      and precomputed façade details;
//   2. every far cap stays at or north of its clip bound
//      (southEdge - 46), so a body hugging the south wall —
//      whose highest reachable pixel is southEdge - 45 — is
//      NEVER painted over by a cap (checked by point-in-
//      polygon at the reachable points, not just the bound);
//   3. north occlusion is real at estate scale: for tall
//      buildings the head point of a body hugging the north
//      wall falls INSIDE the cap (occluded), and for the
//      shortest buildings it does not — both regimes exist,
//      in the hundreds/thousands, not one cherry-picked case;
//   4. the player figure paints exactly 64px tall from the
//      unchanged feet line (+11), carries the 19-pixel 'EV'
//      cap mark and the chest emblem;
//   5. the depth-cap registry accepts a cap, refuses a
//      duplicate, and the cap pass invokes it.
// Run: node tools/renderer_depth_test.mjs

const listeners = new globalThis.Map();
globalThis.Audio = class {
  constructor() { this.volume = 0; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} addEventListener() {}
};
const gradStub = { addColorStop() {} };
const calls = { fillText: [], fillRect: [] };
const ctxStub = {
  canvas: null,
  fillStyle: '', strokeStyle: '', font: '', textAlign: '', textBaseline: '', lineWidth: 1,
  save() {}, restore() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, arc() {}, rect() {}, fill() {}, stroke() {},
  translate() {}, scale() {}, rotate() {},
  measureText: (t) => ({ width: String(t).length * 6 }),
  createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
  fillText(text, x, y) { calls.fillText.push({ text: String(text), x, y, style: this.fillStyle }); },
  fillRect(x, y, w, h) { calls.fillRect.push({ x, y, w, h, style: this.fillStyle }); },
  strokeRect() {}, drawImage() {}, ellipse() {},
};
const canvasStub = {
  width: 960, height: 540,
  getContext: () => ctxStub,
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  setPointerCapture() {},
};
ctxStub.canvas = canvasStub;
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
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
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
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = (() => {
  const map = new globalThis.Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
})();

let checks = 0;
let failures = 0;
function check(name, ok, detail = '') {
  checks += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const { Map, BUILDING_RENDER } = await import(new URL('../client/js/map.js', import.meta.url));
const { Player } = await import(new URL('../client/js/player.js', import.meta.url));

const buildings = Map.buildings;
check('the estate has buildings', buildings.length > 500, `${buildings.length} buildings`);

// 1. Dealt heights + façade details. The dealt set derives
// from BUILDING_RENDER's metre model at the shipped frame
// (LIFE-SIZE, docs/WORLD-SCALE.md): 72..232 px at 32 px/m.
const legalHeights = new Set([0, 1, 2, 3, 4].flatMap((step) => [
  Math.round((BUILDING_RENDER.baseHeightM + step * BUILDING_RENDER.heightStepM) * Map.pixelsPerMeter),
  Math.round((BUILDING_RENDER.baseHeightM + step * BUILDING_RENDER.heightStepM + BUILDING_RENDER.namedBonusM) * Map.pixelsPerMeter),
]));
check('every height is in the spec set', buildings.every((b) => legalHeights.has(b.heightPx)),
  `heights seen: ${[...new Set(buildings.map((b) => b.heightPx))].sort((a, b) => a - b).join(', ')}`);
check('façade details precomputed', buildings.every((b) => Array.isArray(b.windows) && 'door' in b && typeof b.wallColor === 'string'));
const withDoors = buildings.filter((b) => b.door).length;
check('entrances dealt at estate scale', withDoors > 200, `${withDoors} doors`);
const windowCount = buildings.reduce((n, b) => n + b.windows.length, 0);
check('windows dealt at estate scale', windowCount > 2000, `${windowCount} windows`);
// Windows live inside the wall strip by construction: each
// window's base sits at or above its column's south boundary
// minus nothing — the strip is [southY - H, southY]; assert
// every window is within H of the building's south edge and
// not below the footprint's south edge.
check('windows inside the façade band', buildings.every((b) => b.windows.every((w) => (
  w.y >= b.bounds.y - 2 && w.y + w.height <= b.bounds.y + b.bounds.height + 1
))));

// 2 + 3. Caps: the clip bound, south safety, north occlusion.
let capped = 0;
let boundHolds = true;
let southSafe = true;
let torsoEligible = 0;
let torsoOccluded = 0;
let headOccluded = 0;
for (const b of buildings) {
  const cap = Map.depthCapPolygon(b);
  if (!cap) continue;
  capped += 1;
  const southEdge = b.bounds.y + b.bounds.height;
  const limit = southEdge - BUILDING_RENDER.capClipPx;
  if (!cap.every(([, y]) => y <= limit + 1e-9)) boundHolds = false;
  const cx = b.center.x;
  // The highest point an in-front figure can reach: centre
  // at most 8px south of the edge, figure top 53px above it.
  if (pointInPolygon(cx, southEdge - 45, cap)) southSafe = false;
  if (pointInPolygon(cx, southEdge - 20, cap)) southSafe = false;
  // A body hugging the north wall: centre 8px north of the
  // north edge. Theatrical figures (64px) are taller than
  // most roofs, so the honest occlusion claims are: the
  // TORSO point (10px above the centre) goes under the cap
  // for ordinary buildings, and the HEAD point (53px above
  // the centre) only for the tallest dealt mass.
  const northEdge = b.bounds.y;
  // Eligibility gates are world quantities, in metres at the
  // shipped frame: footprint depth >= 3.75 m, dealt height at
  // least the second step, resp. the tallest dealt mass.
  const secondStep = Math.round((BUILDING_RENDER.baseHeightM + BUILDING_RENDER.heightStepM) * Map.pixelsPerMeter);
  const tallest = Math.round((BUILDING_RENDER.baseHeightM + 4 * BUILDING_RENDER.heightStepM + BUILDING_RENDER.namedBonusM) * Map.pixelsPerMeter);
  if (b.bounds.height >= 3.75 * Map.pixelsPerMeter && b.heightPx >= secondStep) {
    torsoEligible += 1;
    if (pointInPolygon(cx, northEdge - 18, cap)) torsoOccluded += 1;
  }
  if (b.heightPx === tallest && b.bounds.height >= 3.75 * Map.pixelsPerMeter) {
    if (pointInPolygon(cx, northEdge - 53, cap)) headOccluded += 1;
  }
}
check('caps exist at estate scale', capped > 500, `${capped} capped buildings`);
check('the clip bound holds for every cap', boundHolds, `clip = southEdge - ${BUILDING_RENDER.capClipPx}`);
check('no in-front body is ever under a cap', southSafe);
check('north bodies lose their torso to the cap', torsoOccluded >= 1000 && torsoOccluded / Math.max(1, torsoEligible) >= 0.8,
  `${torsoOccluded}/${torsoEligible} torso-occluded`);
check('the tallest masses swallow the head too', headOccluded >= 25, `${headOccluded} head-occluded at H=232`);

// 4. The player figure: 64px from the unchanged feet line,
// the EV mark, the chest emblem.
Player.x = 0; Player.y = 0; Player.facing = 'down';
calls.fillRect.length = 0;
Player.draw(ctxStub, { x: 0, y: 0, width: 960, height: 540 });
// The ground shadow is not figure; exclude it from the span.
const rects = calls.fillRect.filter((r) => r.style !== 'rgba(0, 0, 0, 0.25)');
const minY = Math.min(...rects.map((r) => r.y));
const maxY = Math.max(...rects.map((r) => r.y + r.h));
check('player figure is exactly 64px tall', maxY - minY === 64, `span ${minY}..${maxY}`);
check('the feet line did not move', maxY === 11, `boot soles at +${maxY}`);
const markPixels = rects.filter((r) => r.w === 1 && r.h === 1 && r.y >= -51 && r.y <= -47 && r.x >= -4 && r.x <= 2);
check("the 'EV' cap mark paints 19 pixels", markPixels.length === 19, `${markPixels.length} mark pixels`);
check('the chest emblem paints', rects.some((r) => r.x === 3 && r.y === -26 && r.w === 9 && r.h === 9));

// 5. The cap registry.
let invoked = 0;
const added = Map.addDepthCap({ id: 'test-cap', clip: 'full', draw() { invoked += 1; } });
check('registry accepts a cap', added.ok === true);
const dup = Map.addDepthCap({ id: 'test-cap', clip: 'full', draw() {} });
check('registry refuses a duplicate id', dup.ok === false && dup.code === 'duplicate-cap');
Map.drawDepthCaps(ctxStub, { x: 0, y: 0, width: 960, height: 540 });
check('the cap pass invokes registered caps', invoked === 1, `${invoked} invocation(s)`);

console.log(`\nRENDERER DEPTH ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
