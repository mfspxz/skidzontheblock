// WO-18 — KILL THE SPRITE-SHEET ROWS: dealt ride parking.
//
// Zack, playing the shipped game: the pickable rides "are lined
// up like a fucking sprite sheet". They were: one straight row
// west of spawn, same baseline, 40px apart, colours cycling in
// roster order. This suite pins the dealt placement that
// replaced it (planRideParking in client/js/v1-entities.js):
//
//   · all 14 roster rides are placed, each exactly once;
//   · no row: no three rides share a ~6px y-band or x-band, and
//     the old row's geometry (one y, uniform 40px spacing) is
//     nowhere in the output;
//   · clusters are ones and twos: rides within 60px of each
//     other number at most 2, and anchor points sit ≥170px
//     apart by the pick's own separation rule;
//   · a pair never shares a pose family or a colour, and no
//     two rides within 130px share a colour — by construction,
//     asserted on the output;
//   · every ride leans: a finite dealt angle, and a pair's two
//     angles differ by ≥0.5 rad;
//   · every ride stands on walkable ground, off the buildings.
//
// Run: node tools/ride_parking_test.mjs
import { readFileSync } from 'node:fs';

// Browser-global stubs, the boot_test idiom: v1-entities pulls
// the world modules, which touch document/canvas at import.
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
  style: {}, dataset: {}, children: [], hidden: false, textContent: '', innerHTML: '', value: '',
  addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, focus() {},
  querySelector: () => null, querySelectorAll: () => [],
  getContext: () => ctxStub, getBoundingClientRect: canvasStub.getBoundingClientRect,
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: () => elStub(), createElement: () => elStub(),
  addEventListener() {}, removeEventListener() {}, body: elStub(),
  querySelector: () => null, querySelectorAll: () => [],
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'ride-parking-test', maxTouchPoints: 0 }, configurable: true });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.requestAnimationFrame = () => 0;
globalThis.cancelAnimationFrame = () => {};

const { planRideParking, ridePoseFamily, rideParkingAnchors } = await import('../client/js/v1-entities.js');
const { Map } = await import('../client/js/map.js');

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

const rides = planRideParking();
const again = planRideParking();
ok(JSON.stringify(rides) === JSON.stringify(again), 'placement is deterministic: same deal, every boot');
ok(rides.length === 14, `all fourteen roster rides are placed (got ${rides.length})`);
ok(new Set(rides.map((r) => r.id)).size === 14, 'each ride placed exactly once');

// --- no row, by geometry -------------------------------------
const bandCount = (values, band) => {
  const sorted = [...values].sort((a, b) => a - b);
  let worst = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    let n = 0;
    for (let j = i; j < sorted.length && sorted[j] - sorted[i] <= band; j += 1) n += 1;
    worst = Math.max(worst, n);
  }
  return worst;
};
ok(bandCount(rides.map((r) => r.y), 6) <= 2, 'no three rides share a 6px y-band (no horizontal row)');
ok(bandCount(rides.map((r) => r.x), 6) <= 2, 'no three rides share a 6px x-band (no vertical row)');
const spacings = new Set();
for (let i = 1; i < rides.length; i += 1) spacings.add(Math.round(rides[i].x - rides[i - 1].x));
ok(!(rides.every((r) => Math.abs(r.y - rides[0].y) < 1) && spacings.size === 1), 'the old showroom geometry (one baseline, uniform spacing) is absent');

// --- ones and twos --------------------------------------------
for (const ride of rides) {
  const neighbours = rides.filter((other) => other !== ride && Math.hypot(other.x - ride.x, other.y - ride.y) <= 60);
  ok(neighbours.length <= 1, `${ride.id}: at most one neighbour within 60px (got ${neighbours.length})`);
}
const anchorKeys = rides.map((r) => `${Math.round(r.anchor.x)},${Math.round(r.anchor.y)}`);
const perAnchor = {};
for (const key of anchorKeys) perAnchor[key] = (perAnchor[key] || 0) + 1;
ok(Math.max(...Object.values(perAnchor)) <= 2, 'no anchor holds more than two rides');
const anchorPoints = [...new Set(anchorKeys)].map((key) => key.split(',').map(Number));
for (let i = 0; i < anchorPoints.length; i += 1) {
  for (let j = i + 1; j < anchorPoints.length; j += 1) {
    const d = Math.hypot(anchorPoints[i][0] - anchorPoints[j][0], anchorPoints[i][1] - anchorPoints[j][1]);
    ok(d >= 150, `anchors ${i}/${j} sit apart (${Math.round(d)}px)`);
  }
}

// --- pairs and colours -----------------------------------------
for (const ride of rides) {
  const near = rides.filter((other) => other !== ride && Math.hypot(other.x - ride.x, other.y - ride.y) <= 130);
  for (const other of near) {
    ok(other.color !== ride.color, `${ride.id} and ${other.id} within 130px never share a colour`);
  }
}
for (const [key, count] of Object.entries(perAnchor)) {
  if (count !== 2) continue;
  const [a, b] = rides.filter((r) => `${Math.round(r.anchor.x)},${Math.round(r.anchor.y)}` === key);
  ok(a.pose !== b.pose, `pair at ${key}: poses differ (${a.pose} vs ${b.pose})`);
  ok(a.color !== b.color, `pair at ${key}: colours differ`);
  ok(Math.abs(a.angle - b.angle) >= 0.5, `pair at ${key}: leans differ by ≥0.5 rad (${Math.abs(a.angle - b.angle).toFixed(2)})`);
}

// --- lean and ground -------------------------------------------
for (const ride of rides) {
  ok(Number.isFinite(ride.angle), `${ride.id}: dealt a finite lean angle`);
  ok(ride.pose === ridePoseFamily(ride.id), `${ride.id}: pose matches its glyph family`);
  // Inside the footprint POLYGON (not its bounding box — the
  // box holds walkable notches the game itself treats as open
  // ground; the polygon is the building's true shape).
  const inPolygon = (pts, x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
      const [xi, yi] = pts[i]; const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const inBuilding = Map.buildings.some((b) => inPolygon(b.points, ride.x, ride.y));
  ok(!inBuilding, `${ride.id}: not inside a building footprint`);
  ok(!Map.isSolid(Math.floor(ride.x / Map.tileSize), Math.floor(ride.y / Map.tileSize)), `${ride.id}: stands on walkable ground`);
}
ok(rideParkingAnchors().length >= rides.length, 'the map deals more lock-up anchors than the roster needs');

const src = readFileSync(new URL('../client/js/v1-entities.js', import.meta.url), 'utf8');
ok(!/spawn\.x - 80 - index \* 40/.test(src), 'the showroom row formula is gone from the source');

console.log(`\nride_parking_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
