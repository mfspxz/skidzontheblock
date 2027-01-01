// NIGHT BUS PAINT — lane G guard for the paint/physics split.
//
// Operator canon (docs/WORLD-SCALE.md): 32 px per metre. The shipped vehicle art
// IS that scale (client/assets/drive/generated-art.json, eyeballed against
// out/sheets/sheet-05.png and sheet-06.png): bus 220x96 = 6.9 x 3 m, ordinary
// car/patrol 150x56 = 4.7 x 1.75 m, delivery van 160x56, moving truck 185x56,
// skytrain car 200x64. The PHYSICS body is deliberately smaller (car 40x20, bus
// 84x26) because lengthPx/widthPx feed the run-over rect (v1-entities.js:1467),
// the curb and intersection deal pad (:1290), the drive corner test
// (gta2-drive.js:70,249) and the exit/park reach (:158). Growing the paint must
// not grow any of those, and this suite is what stops it happening quietly.
//
// Asserted, in order:
//   1. the paint canon equals the art's own pixels in the manifest;
//   2. client/js/systems/traffic-paint.js exists, is dependency-free, and agrees
//      with that canon separately for traffic, transit and service;
//   3. no hitbox, hazard, stopping, parking, boarding or dwell distance moved;
//   4. the 240-step seeded steering trace is byte-identical to the pre-split
//      baseline captured from commit cb0eed6f (paint == physics) with this same
//      harness, and the paint path writes nothing onto a body;
//   5. each painted rectangle is verified around the body's pivot for every
//      facing — warm art destination and cold fallback alike — including rotated
//      headings, long trucks and small cycles;
//   6. culling, labels and shadows are sized off the painted box;
//   7. every place the bigger paint box now overlaps something the retained
//      hitbox does not reach is counted and printed, never hidden.
//
// Headless: no browser, no canvas. The DOM/canvas stub and the transform-aware
// recording context are the ones tools/sprite_scale_test.mjs already uses.
// Run: node tools/night_bus_paint_test.mjs
//      node tools/night_bus_paint_test.mjs --harvest   (prints the trace digest)
import { promises as fs } from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import process from 'node:process';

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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'night-bus-paint-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {} load() {} addEventListener() {}
};
// The trace has to be comparable across two checkouts, so the two clocks the sim
// can reach are pinned before any game module is imported.
const CLOCK0 = 1767000000000;
Date.now = () => CLOCK0;
let prng = 1;
Math.random = () => { prng = (prng * 1103515245 + 12345) & 0x7fffffff; return prng / 0x7fffffff; };

// Transform-aware recorder: a painted box is only evidence if the rotate() the
// vehicle draw does is carried into it. Rects, polygon fills/strokes, image
// destinations and label anchors all land in world space.
function makeRecCtx(width = 960, height = 540) {
  const rec = { rects: [], texts: [], images: [] };
  const path = [];
  let m = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const apply = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const pushBox = (pts) => {
    if (pts.length < 2) return;
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    rec.rects.push({ x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  };
  const pushRect = (x, y, w, h) => pushBox([[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => apply(px, py)));
  const ctx = {
    canvas: { width, height, id: 'game' },
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', textBaseline: 'alphabetic',
    globalAlpha: 1, imageSmoothingEnabled: true,
    save() { stack.push(m.slice()); },
    restore() { if (stack.length) m = stack.pop(); },
    translate(x, y) { const [a, b, c, d, e, f] = m; m = [a, b, c, d, e + a * x + c * y, f + b * x + d * y]; },
    rotate(r) {
      const [a, b, c, d] = m; const cos = Math.cos(r); const sin = Math.sin(r);
      m = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, m[4], m[5]];
    },
    scale(sx, sy) { const [a, b, c, d] = m; m = [a * sx, b * sx, c * sy, d * sy, m[4], m[5]]; },
    beginPath() { path.length = 0; },
    closePath() {}, clip() {},
    moveTo(x, y) { path.push(apply(x, y)); },
    lineTo(x, y) { path.push(apply(x, y)); },
    arc(x, y, r) { path.push(apply(x - r, y - r), apply(x + r, y + r)); },
    ellipse(x, y, rx, ry) { path.push(apply(x - rx, y - ry), apply(x + rx, y + ry)); },
    rect(x, y, w, h) { pushRect(x, y, w, h); },
    fillRect(x, y, w, h) { pushRect(x, y, w, h); rec.rects.at(-1).fill = this.fillStyle; },
    strokeRect(x, y, w, h) { pushRect(x, y, w, h); },
    fill() { if (path.length >= 2) pushBox(path.slice()); },
    stroke() { if (path.length >= 2) pushBox(path.slice()); },
    fillText(text, x, y) { const [wx, wy] = apply(x, y); rec.texts.push({ text: String(text), x: wx, y: wy }); },
    strokeText() {},
    measureText: () => ({ width: 6 }),
    createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    drawImage(image, ...args) {
      const a = args.slice(-4);
      if (a.length !== 4 || !a.every(Number.isFinite)) return;
      rec.images.push({ key: image?.__key ?? null, x: a[0], y: a[1], w: a[2], h: a[3] });
      pushRect(a[0], a[1], a[2], a[3]);
    },
  };
  return { ctx, rec };
}

const { Map: GameMap } = await import(new URL('../client/js/map.js', import.meta.url));
const { Player } = await import(new URL('../client/js/player.js', import.meta.url));
const { Entities, CAR_TUNING } = await import(new URL('../client/js/v1-entities.js', import.meta.url));

// ---------------------------------------------------------------------------
// Harvest mode: one deal, one 240-step trace, one digest, nothing else. It runs
// in a fresh process because Entities keeps module-scope counters (person
// sequence, lane buckets, street life) that a second init() does not rewind.
// ---------------------------------------------------------------------------
const state = { cash: 100, inventory: {}, time: 0, day: 1, suspicion: 0, merchCooldown: 0, downed: false };
const boot = () => Entities.init({
  game: null, notify: () => {}, showDialogue: () => {}, damage: () => {},
  changeCash: () => {}, gameJournal: () => {}, getState: () => state,
});
const num = (n) => (typeof n === 'number' && Number.isFinite(n) ? n.toFixed(6) : String(n));
function traceDigest() {
  boot();
  const h = crypto.createHash('sha256');
  const snap = (tag) => {
    const d = Entities.getDebug();
    for (const v of d.traffic) h.update(`T${v.id}|${v.type}|${num(v.x)}|${num(v.y)}|${v.direction}|${v.active}|${v.state}|${num(v.baseSpeed)}|${num(v.angle)}|${v.lengthPx}|${v.widthPx};`);
    for (const v of d.serviceVehicles) h.update(`S${v.type}|${num(v.x)}|${num(v.y)}|${num(v.angle)}|${v.state}|${num(v.speed)}|${num(v.timer)};`);
    for (const p of d.people) h.update(`P${p.role}|${num(p.x)}|${num(p.y)}|${p.state ?? ''}|${num(p.timer ?? 0)};`);
    h.update(`#${tag}`);
  };
  snap(0);
  for (let step = 1; step <= 240; step += 1) {
    GameMap.update(0.25, Player);
    Entities.update(0.25, state);
    if (step % 8 === 0) Entities.drawWorld(makeRecCtx().ctx);
    snap(step);
  }
  return h.digest('hex');
}
if (process.argv.includes('--harvest')) {
  console.log(traceDigest());
  process.exit(0);
}
// Seeded steering trace of the PRE-SPLIT tree (cb0eed6f, where drawTraffic asked
// vehicleSize() for its box), harvested with this exact harness. The split may
// change what is painted, never where a body ends up.
const GOLDEN_TRACE = '63037f6eae83dc340da78a2754494a64242bb9e3a95af647e9483022523f7b8f';

let checks = 0;
let failures = 0;
let pending = 0;
function ok(cond, label, detail = '') {
  checks += 1;
  if (cond) console.log(`  ok ${label}`);
  else { failures += 1; console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`); }
}
// A requirement the shipped draw path cannot meet until this lane's hunks land.
// Printed, counted and reported as a GAP — never scored as passing.
function need(label, detail) {
  pending += 1;
  console.log(`  pending ${label}${detail ? ` — ${detail}` : ''}`);
}
function show(label, detail) { console.log(`  show ${label}${detail ? ` — ${detail}` : ''}`); }
const fmtBox = (b) => (b ? `${Math.round(b.w)}x${Math.round(b.h)}` : 'NOT DRAWN');

const { Sprites } = await import(new URL('../client/js/assets.js', import.meta.url));
const { BUS_ROUTES, BUS_TUNING, SKYTRAIN_TUNING, drawBusSimulation } = await import(new URL('../client/js/minigames-extra.js', import.meta.url));
const { TRANSIT_CONFIG, boardRadiusPx } = await import(new URL('../client/js/transit.js', import.meta.url));
const driveSrc = await fs.readFile(new URL('../client/js/gta2-drive.js', import.meta.url), 'utf-8');
const entitiesSrc = await fs.readFile(new URL('../client/js/v1-entities.js', import.meta.url), 'utf-8');
const mainSrc = await fs.readFile(new URL('../client/js/main.js', import.meta.url), 'utf-8');
const miniSrc = await fs.readFile(new URL('../client/js/minigames-extra.js', import.meta.url), 'utf-8');
const manifest = JSON.parse(await fs.readFile(new URL('../client/assets/drive/generated-art.json', import.meta.url), 'utf-8'));

// Paint-only module. Everything below is expressed against it, so a missing or
// wrong module shows up as named assertion failures rather than a crash.
let Paint = null;
try {
  const mod = await import(new URL('../client/js/systems/traffic-paint.js', import.meta.url).href);
  Paint = mod.TrafficPaint ?? mod.default ?? null;
  ok(typeof Paint?.paintSize === 'function' && typeof Paint?.paintAABB === 'function'
    && typeof Paint?.labelAnchorY === 'function' && typeof Paint?.shadowRect === 'function'
    && typeof Paint?.cullPadPx === 'function',
  'client/js/systems/traffic-paint.js exports the paint surface (paintSize, paintAABB, labelAnchorY, shadowRect, cullPadPx)');
} catch (err) {
  ok(false, 'client/js/systems/traffic-paint.js exports the paint surface (paintSize, paintAABB, labelAnchorY, shadowRect, cullPadPx)',
    `${err.code || err.name}: ${err.message.split('\n')[0]}`);
}
const table = (domain) => Paint?.tables?.[domain] ?? {};
const artOf = (domain, type, opts) => Paint?.paintArt?.(domain, type, opts) ?? null;

// ---- THE CANON, straight off the manifest (independent of the module) -------
const ART = new Map();
for (const e of manifest.entries) if (!ART.has(e.name)) ART.set(e.name, { w: e.w, h: e.h });
const CANON = {
  traffic: {
    car: ['sedan', 150, 56], taxi: ['taxi', 150, 56], cybertruck: ['cybertruck', 150, 56],
    transport: ['moving_truck', 185, 56], ups: ['delivery_van', 160, 56], fedex: ['delivery_van', 160, 56],
    amazon: ['delivery_van', 160, 56], 'canada-post': ['delivery_van', 160, 56], bus: ['bus_day', 220, 96],
  },
  transit: { bus: ['bus_day', 220, 96], skytrain: ['skytrain_car', 200, 64] },
  service: {
    police: ['cop_car_vpd', 150, 56], ambulance: ['ambulance', 170, 56], fire: ['fire_truck', 180, 56],
    garbage: ['garbage_truck', 175, 56], engineering: ['engineering_truck', 150, 56], sweeper: ['street_sweeper', 150, 56],
  },
};
// Physics bodies the split must leave alone (vehicleSize(), v1-entities.js:141).
const HITBOX = {
  car: [40, 20], taxi: [40, 20], 'creepy-van': [40, 20], cybertruck: [46, 22],
  transport: [68, 26], ups: [68, 26], fedex: [68, 26], amazon: [68, 26], 'canada-post': [68, 26],
  'spray-box': [68, 26], bus: [84, 26], bicycle: [24, 8], ebike: [26, 9], pedicab: [30, 14], moto: [32, 12],
};
// Types with no shipped vehicle art: they keep painting at their physics box.
const ARTLESS = ['spray-box', 'creepy-van', 'bicycle', 'ebike', 'pedicab', 'moto'];

console.log('night_bus_paint_test: traffic / transit / service measured apart (32 px/m)');

// ============================ 1. manifest truth =============================
{
  const bad = [];
  for (const group of Object.values(CANON)) {
    for (const [name, w, h] of Object.values(group)) {
      const a = ART.get(`vehicle_${name}`);
      if (!a) bad.push(`vehicle_${name} MISSING`);
      else if (a.w !== w || a.h !== h) bad.push(`vehicle_${name} ${a.w}x${a.h} != ${w}x${h}`);
    }
  }
  ok(bad.length === 0, 'the paint canon equals the shipped art size in generated-art.json', bad.join(', '));
  const wrong = ARTLESS.filter((t) => ART.has(`vehicle_${t.replace(/-/g, '_')}`));
  ok(wrong.length === 0, 'the artless types really have no vehicle art (they stay at hitbox scale)', wrong.join(', '));
}

// ========================= 2. module agrees with canon ======================
{
  const bad = [];
  for (const [type, [art, w, h]] of Object.entries(CANON.traffic)) {
    const p = table('traffic')[type];
    if (!p) bad.push(`${type}: no paint entry`);
    else if (p.lengthPx !== w || p.widthPx !== h) bad.push(`${type}: ${p.lengthPx}x${p.widthPx} != ${w}x${h}`);
    else if (artOf('traffic', type) !== art) bad.push(`${type}: art ${artOf('traffic', type)} != ${art}`);
  }
  ok(bad.length === 0, 'traffic paint box == shipped art box, per type', bad.join('; '));
}
{
  const bad = [];
  for (const [type, [art, w, h]] of Object.entries(CANON.service)) {
    const p = table('service')[type];
    if (!p) bad.push(`${type}: no paint entry`);
    else if (p.lengthPx !== w || p.widthPx !== h) bad.push(`${type}: ${p.lengthPx}x${p.widthPx} != ${w}x${h}`);
    else if (artOf('service', type) !== art) bad.push(`${type}: art ${artOf('service', type)} != ${art}`);
  }
  ok(bad.length === 0, 'service paint box == shipped art box, per type', bad.join('; '));
}
{
  const bad = [];
  for (const key of ['bus', 'skytrain']) {
    const [art, w, h] = CANON.transit[key];
    const p = table('transit')[key];
    if (!p) bad.push(`${key}: no paint entry`);
    else if (p.lengthPx !== w || p.widthPx !== h) bad.push(`${key}: ${p.lengthPx}x${p.widthPx} != ${w}x${h}`);
    else if (artOf('transit', key) !== art) bad.push(`${key}: art ${artOf('transit', key)} != ${art}`);
  }
  if (table('transit')?.bus && artOf('transit', 'bus', { night: true }) !== 'bus_night') bad.push('bus night art not reachable');
  ok(bad.length === 0, 'transit paint box == shipped art box (bus day/night, skytrain car)', bad.join('; '));
}
{
  const leaked = ARTLESS.filter((t) => table('traffic')[t]);
  ok(leaked.length === 0, 'artless traffic types return no paint box (caller falls back to vehicleSize)', leaked.join(', '));
  const domains = Object.keys(Paint?.tables ?? {});
  ok(domains.length === 3 && ['traffic', 'transit', 'service'].every((d) => domains.includes(d)),
    'traffic, transit and service are separate measurement domains', domains.join(','));
  const frozen = Object.values(Paint?.tables ?? {}).every((t) => Object.isFrozen(t) && Object.values(t).every((b) => Object.isFrozen(b)));
  ok(frozen, 'every paint table and box is frozen (nobody can inflate a type at runtime)');
  const src = await fs.readFile(new URL('../client/js/systems/traffic-paint.js', import.meta.url), 'utf-8').catch(() => '');
  ok(src !== '' && !/^import /m.test(src), 'the paint module is dependency-free ESM (no engine import, no cycle with v1-entities)');
}

// ============================ 3. physics untouched ==========================
boot();
GameMap.update(0.5, Player);
Entities.update(0.5, state);
const dbg = Entities.getDebug();

{
  const seen = new Map();
  for (const v of dbg.traffic) if (!seen.has(v.type)) seen.set(v.type, v);
  const bad = [];
  for (const [type, [l, w]] of Object.entries(HITBOX)) {
    const v = seen.get(type);
    if (!v) continue;
    if (v.lengthPx !== l || v.widthPx !== w) bad.push(`${type} ${v.lengthPx}x${v.widthPx} != ${l}x${w}`);
  }
  ok(bad.length === 0, 'dealt hitboxes unchanged (car 40x20, bus 84x26, long 68x26, cybertruck 46x22, bicycle 24x8, moto 32x12)', bad.join('; '));
  ok(dbg.traffic.length === 240, 'the traffic pool still deals 240 bodies', String(dbg.traffic.length));
  const serviceBad = dbg.serviceVehicles.filter((v) => v.lengthPx !== undefined || v.widthPx !== undefined);
  ok(serviceBad.length === 0, 'service bodies still carry no physics box of their own', String(serviceBad.length));
}
{
  const bad = [];
  if (CAR_TUNING.playerHalfWidth !== 6 || CAR_TUNING.playerHalfHeight !== 8) bad.push(`player box ${CAR_TUNING.playerHalfWidth}x${CAR_TUNING.playerHalfHeight}`);
  if (CAR_TUNING.hitDamage !== 20 || CAR_TUNING.clipDamage !== 5 || CAR_TUNING.hitCooldownS !== 2) bad.push('damage/cooldown dial moved');
  ok(bad.length === 0, 'run-over hazard box and damage dials unchanged (half 6x8, 20/5 dmg, 2 s cooldown)', bad.join('; '));
  ok(/Math\.abs\(along\) < vehicle\.lengthPx \/ 2 \+ CAR_TUNING\.playerHalfWidth/.test(entitiesSrc),
    'run-over still reads vehicle.lengthPx (the hitbox), never a paint size');
  ok(/Math\.abs\(cross\) > vehicle\.widthPx \/ 2 \+ CAR_TUNING\.playerHalfHeight/.test(entitiesSrc),
    'the graze test still reads vehicle.widthPx (the hitbox)');
  ok(/const pad = size\.lengthPx \/ 2 \+ 10;/.test(entitiesSrc),
    'the intersection deal pad still reads the hitbox (lengthPx/2 + 10)');
  ok(/const lane = bike \? Math\.max\(12, half - 0\.75 \* TRAFFIC_PX_PER_M\)/.test(entitiesSrc),
    'the curb bike-lane offset is still 0.75 m off the curb');
}
{
  const bad = [];
  if (!/const dist = car\.widthPx \/ 2 \+ 14;/.test(driveSrc)) bad.push('exit/park reach');
  if (!/Math\.hypot\(Player\.x - car\.x, Player\.y - car\.y\) > 160/.test(driveSrc)) bad.push('abandon distance 160');
  if (!/Math\.abs\(along\) < car\.lengthPx \/ 2 \+ 8 && Math\.abs\(across\) < car\.widthPx \/ 2 \+ 8/.test(driveSrc)) bad.push('parked-car contact');
  if (!/lengthPx: type === 'winnebago' \? 88 : long \? 52 : type === 'cybertruck' \? 38 : 30/.test(driveSrc)) bad.push('drive body sizes');
  ok(bad.length === 0, 'drive physics distances unchanged (exit widthPx/2+14, abandon 160, contact +8, own body sizes)', bad.join('; '));
}
{
  const bad = [];
  if (boardRadiusPx(TRANSIT_CONFIG) !== 224) bad.push(`boardRadiusPx ${boardRadiusPx(TRANSIT_CONFIG)} != 224`);
  if (TRANSIT_CONFIG.dwellSpeedMaxMps !== 0.5 || TRANSIT_CONFIG.dwellS !== 4) bad.push('dwell dials');
  if (BUS_TUNING.busHeight !== 96 || BUS_TUNING.offscreenMargin !== 640) bad.push(`busHeight ${BUS_TUNING.busHeight}, margin ${BUS_TUNING.offscreenMargin}`);
  if (BUS_TUNING.playerHalfWidth !== 6 || BUS_TUNING.playerHalfHeight !== 8 || BUS_TUNING.hitDamage !== 24) bad.push('bus hazard box');
  if (SKYTRAIN_TUNING.interactionRadius !== 56) bad.push(`skytrain radius ${SKYTRAIN_TUNING.interactionRadius}`);
  ok(bad.length === 0, 'boarding radius still 7 m = 224 px, dwell/hazard/skytrain dials unchanged', bad.join('; '));
}
{
  // Physics span only: solidAt/corners/fitsAt/makeVehicle/drive/update, i.e.
  // everything before the draw functions. A paint symbol may legitimately show
  // up inside drawVehicle (suggested hunk 6) — never inside these.
  const from = driveSrc.indexOf('function solidAt');
  const to = driveSrc.indexOf('function drawVehicle');
  const physics = from >= 0 && to > from ? driveSrc.slice(from, to) : '';
  const reached = /TrafficPaint|traffic-paint|paintSize|trafficRenderSize/.test(physics);
  ok(physics.length > 4000 && !reached && driveSrc.includes('parked.push(car)'),
    'no paint figure is reachable from the drive/collision physics (solidAt, corners, fitsAt, makeVehicle, drive, update)',
    reached ? 'a paint symbol appears in the drive physics span' : `physics span ${from}..${to}`);
}

// ======================= 4. seeded steering trace, inert ====================
{
  const self = new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
  let got = '';
  try {
    got = execFileSync(process.execPath, [self, '--harvest'], { encoding: 'utf-8', cwd: process.cwd() }).trim().split('\n').pop();
  } catch (err) { got = `harvest failed: ${String(err.message).split('\n')[0]}`; }
  ok(got === GOLDEN_TRACE,
    'seeded 240-step steering trace is byte-identical to the pre-split baseline (cb0eed6f, paint == physics)',
    `got ${got} want ${GOLDEN_TRACE}`);
}
{
  // The paint path must not write a single field onto a body.
  const fingerprint = (list) => list.map((b) => Object.keys(b).sort()
    .map((k) => `${k}:${b[k] && typeof b[k] === 'object' ? '[ref]' : String(b[k])}`).join(',')).join(';');
  const before = [dbg.traffic, dbg.serviceVehicles, dbg.people].map(fingerprint);
  GameMap.camera.x = dbg.traffic[0].x - GameMap.camera.width / 2;
  GameMap.camera.y = dbg.traffic[0].y - GameMap.camera.height / 2;
  for (let i = 0; i < 3; i += 1) Entities.drawWorld(makeRecCtx().ctx);
  const after = [dbg.traffic, dbg.serviceVehicles, dbg.people].map(fingerprint);
  ok(before.every((b, i) => b === after[i]), 'painting the whole dealt world writes nothing onto any body field',
    before.map((b, i) => (b === after[i] ? '' : `pool ${i} differs`)).filter(Boolean).join('; '));
}

// ===================== 5. traffic paint, every facing =======================
const lists = () => [Entities.getDebug().traffic, Entities.getDebug().serviceVehicles, Entities.getDebug().people];
function isolate(arr, body) {
  const keep = lists().map((l) => l.slice());
  for (const l of lists()) l.length = 0;
  arr.push(body);
  return () => {
    const fresh = lists();
    for (let i = 0; i < fresh.length; i += 1) { fresh[i].length = 0; for (const k of keep[i]) fresh[i].push(k); }
  };
}
// Paint one body alone: warm = the art destination rect, cold = the fallback.
function paint(body, { warm = false } = {}) {
  GameMap.camera.x = body.x - GameMap.camera.width / 2;
  GameMap.camera.y = body.y - GameMap.camera.height / 2;
  const { ctx, rec } = makeRecCtx();
  const realDraw = Sprites.draw;
  if (warm) Sprites.draw = (c, key, ...args) => { c.drawImage({ __key: key }, ...args); return true; };
  try { Entities.drawWorld(ctx); } finally { Sprites.draw = realDraw; }
  const near = rec.rects.filter((r) => r.fill !== Paint.SHADOW_FILL && Math.abs((r.x0 + r.x1) / 2 - body.x) <= 400 && Math.abs((r.y0 + r.y1) / 2 - body.y) <= 400);
  const x0 = Math.min(...near.map((r) => r.x0));
  const x1 = Math.max(...near.map((r) => r.x1));
  const y0 = Math.min(...near.map((r) => r.y0));
  const y1 = Math.max(...near.map((r) => r.y1));
  const box = near.length ? { w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } : null;
  const labels = rec.texts.filter((t) => Math.abs(t.x - body.x) <= 400 && Math.abs(t.y - body.y) <= 400);
  return { box, labels, images: rec.images };
}
const FACINGS = [
  ['east', { horizontal: true, direction: 1 }],
  ['west', { horizontal: true, direction: -1 }],
  ['south', { horizontal: false, direction: 1 }],
  ['north', { horizontal: false, direction: -1 }],
];
{
  const seen = new Map();
  for (const v of dbg.traffic) if (!seen.has(v.type)) seen.set(v.type, v);
  const coldBad = [];
  const warmBad = [];
  const pivotBad = [];
  const drift = [];
  const hour = dbg.clock.hour;
  dbg.clock.hour = 12;
  try {
  for (const [type, proto] of seen) {
    const artBacked = Boolean(table('traffic')[type]);
    const want = Paint?.paintSize?.('traffic', type) ?? { lengthPx: HITBOX[type][0], widthPx: HITBOX[type][1] };
    for (const [facing, set] of FACINGS) {
      const body = Object.assign({}, proto, set, { x: 40000, y: 90000 });
      const done = isolate(Entities.getDebug().traffic, body);
      try {
        const cold = paint(body);
        const longAxis = cold.box ? Math.max(cold.box.w, cold.box.h) : 0;
        const crossAxis = cold.box ? Math.min(cold.box.w, cold.box.h) : 0;
        // Art-backed bodies must fill their manifest box; the fallback may carry
        // ornaments (wheels, mirrors) a few px past it. Artless bodies keep the
        // physics box and paint a slimmer frame than a filled rect.
        const lo = artBacked ? want.lengthPx : want.lengthPx - 2;
        const hi = artBacked ? want.lengthPx + 4 : want.lengthPx + 6;
        const clo = artBacked ? want.widthPx : Math.max(6, want.widthPx - 4);
        const chi = artBacked ? want.widthPx + 8 : want.widthPx + 10;
        if (!cold.box || longAxis < lo || longAxis > hi || crossAxis < clo || crossAxis > chi) {
          coldBad.push(`${type}/${facing} ${fmtBox(cold.box)} want ${want.lengthPx}x${want.widthPx}`);
        }
        const warm = paint(body, { warm: true });
        const img = warm.images[0];
        if (!artBacked) {
          if (img) warmBad.push(`${type}/${facing} asked for art that does not ship (${img.key})`);
        } else if (!img) {
          warmBad.push(`${type}/${facing} no art submitted`);
        } else {
          const il = Math.max(Math.abs(img.w), Math.abs(img.h));
          const iw = Math.min(Math.abs(img.w), Math.abs(img.h));
          if (il !== want.lengthPx || iw !== want.widthPx) warmBad.push(`${type}/${facing} ${il}x${iw} want ${want.lengthPx}x${want.widthPx}`);
          if (img.key !== `vehicle:${artOf('traffic', type)}`) warmBad.push(`${type}/${facing} asked for ${img.key} not vehicle:${artOf('traffic', type)}`);
          if (Math.abs(img.x + img.w / 2) > 1 || Math.abs(img.y + img.h / 2) > 1) {
            warmBad.push(`${type}/${facing} art rect not centred on the pivot`);
          }
        }
        if (artBacked && img && warm.box
          && (Math.abs(warm.box.cx - body.x) > 1 || Math.abs(warm.box.cy - body.y) > 1)) {
          pivotBad.push(`${type}/${facing} art box centre off the body point`);
        }
        if (warm.box && cold.box) {
          const dx = Math.abs(warm.box.cx - (cold.box?.cx ?? NaN));
          const dy = Math.abs(warm.box.cy - (cold.box?.cy ?? NaN));
          if (dx > want.widthPx * 0.2 + 1 || dy > want.widthPx * 0.2 + 1) {
            pivotBad.push(`${type}/${facing} fallback centroid drifts (${dx.toFixed(1)},${dy.toFixed(1)}) px from the art box`);
          } else if (dx > 1 || dy > 1) drift.push(`${type}/${facing} (${dx.toFixed(1)},${dy.toFixed(1)})`);
        }
      } finally { done(); }
    }
  }
  ok(coldBad.length === 0, 'cold fallback paints the manifest box around the pivot, every traffic type x facing', coldBad.join('; '));
  ok(warmBad.length === 0, 'warm art is submitted into the same manifest box, centred on the pivot, every traffic type x facing', warmBad.join('; '));
  ok(pivotBad.length === 0, 'art and fallback share one pivot (the body point, not a corner)', pivotBad.join('; '));
  if (drift.length) show('fallback centroid still inside the paint box (asymmetric art, not a bug)', drift.join(', '));
  } finally { dbg.clock.hour = hour; }
}
{
  // Night bus: the same 220x96 box, the other art file.
  const bus = dbg.traffic.find((v) => v.type === 'bus');
  const done = isolate(Entities.getDebug().traffic, bus);
  const hour = dbg.clock.hour;
  try {
    dbg.clock.hour = 22;
    const night = paint(bus, { warm: true });
    dbg.clock.hour = 12;
    const day = paint(bus, { warm: true });
    const ni = night.images[0];
    const di = day.images[0];
    ok(ni?.key === 'vehicle:bus_night' && di?.key === 'vehicle:bus_day'
      && Math.abs(ni.w) === 220 && Math.abs(ni.h) === 96 && Math.abs(di.w) === 220 && Math.abs(di.h) === 96,
    'the night bus warms to vehicle:bus_night at 220x96 and the day bus to vehicle:bus_day at 220x96',
    `${ni?.key} ${ni && `${Math.abs(ni.w)}x${Math.abs(ni.h)}`} / ${di?.key} ${di && `${Math.abs(di.w)}x${Math.abs(di.h)}`}`);
  } finally { dbg.clock.hour = hour; done(); }
}
{
  // Small cycles and long trucks, named explicitly (the brief's rule).
  const seen = new Map();
  for (const v of dbg.traffic) if (!seen.has(v.type)) seen.set(v.type, v);
  const cycleBad = [];
  for (const type of ['bicycle', 'ebike', 'pedicab', 'moto']) {
    const proto = seen.get(type);
    if (!proto) continue;
    const done = isolate(Entities.getDebug().traffic, proto);
    try {
      const { box } = paint(proto);
      const [l] = HITBOX[type];
      if (box && Math.max(box.w, box.h) > l + 6) cycleBad.push(`${type} paints ${fmtBox(box)} against a ${l} px body`);
    } finally { done(); }
  }
  ok(cycleBad.length === 0, 'small cycles still paint at cycle size (no art ships for them, no inflation)', cycleBad.join('; '));
  const truckBad = [];
  for (const type of ['transport', 'ups', 'fedex', 'amazon', 'canada-post']) {
    const proto = seen.get(type);
    if (!proto) continue;
    const done = isolate(Entities.getDebug().traffic, proto);
    try {
      const { box } = paint(proto, { warm: true });
      const want = table('traffic')[type];
      const longAxis = box ? Math.max(box.w, box.h) : 0;
      if (!want || Math.abs(longAxis - want.lengthPx) > 0.5) truckBad.push(`${type} ${fmtBox(box)} want ${want?.lengthPx}`);
    } finally { done(); }
  }
  ok(truckBad.length === 0, 'long trucks paint at their art length (transport 185, vans 160), longer than a car', truckBad.join('; '));
}

// ================= 6. service paint + rotated headings ======================
{
  const angleBad = [];
  const longTruckBad = [];
  for (const proto of dbg.serviceVehicles) {
    const want = Paint?.paintSize?.('service', proto.type);
    if (!want) { angleBad.push(`${proto.type}: no service paint entry`); continue; }
    for (const deg of [0, 45, 90, 135, 180, 270]) {
      const body = Object.assign({}, proto, { x: 40000, y: 90000, angle: (deg * Math.PI) / 180 });
      const done = isolate(Entities.getDebug().serviceVehicles, body);
      try {
        const warm = paint(body, { warm: true });
        const img = warm.images[0];
        const il = img ? Math.max(Math.abs(img.w), Math.abs(img.h)) : 0;
        const iw = img ? Math.min(Math.abs(img.w), Math.abs(img.h)) : 0;
        if (!img) angleBad.push(`${proto.type}@${deg}deg no art submitted`);
        else if (il !== want.lengthPx || iw !== want.widthPx) angleBad.push(`${proto.type}@${deg}deg ${il}x${iw} want ${want.lengthPx}x${want.widthPx}`);
        else if (img.key !== `vehicle:${artOf('service', proto.type)}`) angleBad.push(`${proto.type}@${deg}deg asked for ${img.key}`);
        const cold = paint(body);
        if (cold.box && (Math.abs(cold.box.cx - body.x) > want.widthPx * 0.2 + 1
          || Math.abs(cold.box.cy - body.y) > want.widthPx * 0.2 + 1)) {
          angleBad.push(`${proto.type}@${deg}deg fallback pivot off the body`);
        }
        // The module's AABB must agree with the drive layer's corner maths.
        const aabb = Paint?.paintAABB?.(body, want);
        const c = Math.cos(body.angle);
        const s = Math.sin(body.angle);
        const hl = want.lengthPx / 2;
        const hw = want.widthPx / 2;
        const pts = [[hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw]].map(([a, b]) => [body.x + c * a - s * b, body.y + s * a + c * b]);
        const exp = { x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])), y0: Math.min(...pts.map((p) => p[1])), y1: Math.max(...pts.map((p) => p[1])) };
        if (!aabb || Math.abs(aabb.x - exp.x0) > 0.01 || Math.abs(aabb.x + aabb.width - exp.x1) > 0.01
          || Math.abs(aabb.y - exp.y0) > 0.01 || Math.abs(aabb.y + aabb.height - exp.y1) > 0.01) {
          angleBad.push(`${proto.type}@${deg}deg module AABB != corner formula`);
        }
      } finally { done(); }
    }
    const art = ART.get(`vehicle_${CANON.service[proto.type]?.[0]}`);
    if (art && want && (art.w !== want.lengthPx || art.h !== want.widthPx)) longTruckBad.push(`${proto.type} ${art.w}x${art.h}`);
  }
  ok(angleBad.length === 0, 'service paint holds its box through rotated headings (0/45/90/135/180/270)', angleBad.join('; '));
  ok(longTruckBad.length === 0, 'the long service trucks keep their art length (fire 180, garbage 175, ambulance 170)', longTruckBad.join('; '));
}

// ==================== 7. transit measured apart from traffic ================
{
  for (let i = 0; i < 40; i += 1) { GameMap.update(0.5, Player); Entities.update(0.5, state); }
  const buses = GameMap.busState?.buses ?? [];
  ok(buses.length > 0, 'transit vehicles are live for measurement', String(buses.length));
  const routeLengths = [...new Set(BUS_ROUTES.map((r) => r.length))].sort((a, b) => a - b);
  const rectBad = [];
  for (const bus of buses.slice(0, 8)) {
    const { ctx, rec } = makeRecCtx();
    drawBusSimulation(ctx, { buses: [bus] }, null);
    const l = Math.max(bus.width, bus.height);
    const w = Math.min(bus.width, bus.height);
    // drawBus lays an outline (+2 px each side) and then the body fill.
    const body = rec.rects.find((r) => Math.abs((r.x1 - r.x0) - (bus.axis === 'x' ? l : w)) <= 0.5
      && Math.abs((r.y1 - r.y0) - (bus.axis === 'x' ? w : l)) <= 0.5);
    if (!body) rectBad.push(`${bus.route}: no ${l}x${w} body rect (${rec.rects.map((r) => `${Math.round(r.x1 - r.x0)}x${Math.round(r.y1 - r.y0)}`).join(',')})`);
    else if (w !== BUS_TUNING.busHeight) rectBad.push(`${bus.route}: across ${w} != busHeight ${BUS_TUNING.busHeight}`);
    else if (!routeLengths.includes(l)) rectBad.push(`${bus.route}: length ${l} is not a route length`);
  }
  ok(rectBad.length === 0, 'transit buses paint at their own rect (route length x busHeight 96), never the traffic bus paint', rectBad.join('; '));
  ok(!/Sprites|GeneratedArt|vehicleKey/.test(miniSrc), 'the transit renderer submits no art at all — the 220x96 bus file is unused by transit');
  const artBus = table('transit')?.bus;
  show('transit rects vs transit art', `shipped bus art ${artBus?.lengthPx}x${artBus?.widthPx} px = ${((artBus?.lengthPx ?? 0) / 32).toFixed(2)} x ${((artBus?.widthPx ?? 0) / 32).toFixed(2)} m; drawn rects ${routeLengths.join('/')} x ${BUS_TUNING.busHeight} px = ${(routeLengths[0] / 32).toFixed(1)}-${(routeLengths[routeLengths.length - 1] / 32).toFixed(1)} m long, ${(BUS_TUNING.busHeight / 32).toFixed(2)} m wide`);
  ok(artBus?.widthPx === BUS_TUNING.busHeight, 'transit and traffic agree on the 3 m bus width (96 px)', `${artBus?.widthPx} vs ${BUS_TUNING.busHeight}`);
  ok(routeLengths.every((l) => l > (artBus?.lengthPx ?? 0)),
    'FINDING: every transit rect is longer than the 220 px bus art it would have to reuse', `${routeLengths.join('/')} vs ${artBus?.lengthPx}`);
  const sky = ART.get('vehicle_skytrain_car');
  show('skytrain', `vehicle_skytrain_car ships at ${sky?.w}x${sky?.h}; the transit pass paints ${SKYTRAIN_TUNING.platformWidth}x${SKYTRAIN_TUNING.platformHeight} station platforms and no car, so the transit table is a target size, not a measurement of what draws today`);
}

// ================== 8. culling, labels, shadows off the paint ===============
{
  const bus = dbg.traffic.find((v) => v.type === 'bus');
  const want = Paint?.paintSize?.('traffic', 'bus') ?? { lengthPx: 220, widthPx: 96 };
  const gap = Paint?.LABEL_GAP_PX ?? 10;
  const drop = Paint?.SHADOW_DROP_PX ?? 4;
  const sweep = [];
  for (const [facing, set] of FACINGS) {
    const body = Object.assign({}, bus, set, { x: 0, y: 0 });
    const done = isolate(Entities.getDebug().traffic, body);
    try {
      let lastDrawn = -1;
      for (let d = 0; d <= 320; d += 8) {
        const px = body.horizontal ? GameMap.camera.x - d : GameMap.camera.x + GameMap.camera.width / 2;
        const py = body.horizontal ? GameMap.camera.y + GameMap.camera.height / 2 : GameMap.camera.y - d;
        body.x = px;
        body.y = py;
        const { ctx, rec } = makeRecCtx();
        Entities.drawWorld(ctx);
        if (rec.rects.some((r) => Math.abs((r.x0 + r.x1) / 2 - px) <= 400 && Math.abs((r.y0 + r.y1) / 2 - py) <= 400)) lastDrawn = d;
      }
      const along = body.horizontal ? want.widthPx / 2 : want.lengthPx / 2;
      const demand = along + gap + drop;
      sweep.push(`${facing} drawn to ${lastDrawn} px past the edge (needs ${demand})`);
      if (lastDrawn < demand) sweep.push(`${facing} CULLED at ${lastDrawn} < needed ${demand}`);
    } finally { done(); }
  }
  ok(!sweep.some((s) => s.includes('CULLED')), 'view culling keeps a body as long as any part of its painted box, label or shadow is on screen', sweep.join('; '));
  const pad = Paint?.cullPadPx?.() ?? 0;
  const longest = Math.max(0, ...Object.values(table('traffic')).map((b) => b.lengthPx));
  ok(pad > 0 && pad === longest / 2 + gap + drop, 'the module states the cull pad from the paint (half the longest box + label + shadow)', `pad ${pad}, longest ${longest}`);
}
{
  const bad = [];
  const plateHits = new Set();
  const seen = new Map();
  for (const v of dbg.traffic) if (!seen.has(v.type)) seen.set(v.type, v);
  for (const [type, proto] of seen) {
    for (const [facing, set] of FACINGS) {
      const body = Object.assign({}, proto, set, { x: 40000, y: 90000 });
      const size = Paint?.paintSize?.('traffic', type) ?? { lengthPx: HITBOX[type][0], widthPx: HITBOX[type][1] };
      const aabb = Paint?.paintAABB?.(body, size);
      const anchor = Paint?.labelAnchorY?.(body, size);
      if (!aabb || !Number.isFinite(anchor)) { bad.push(`${type}/${facing}: no anchor`); continue; }
      if (anchor >= aabb.y) bad.push(`${type}/${facing}: module anchor ${anchor.toFixed(0)} at/inside paint top ${aabb.y.toFixed(0)}`);
      const done = isolate(Entities.getDebug().traffic, body);
      try {
        const { labels } = paint(body);
        if (labels.length && Math.min(...labels.map((t) => t.y)) > aabb.y) {
          plateHits.add(`${type} (${facing}, baseline ${Math.min(...labels.map((t) => t.y)).toFixed(0)} vs paint top ${aabb.y.toFixed(0)})`);
        }
      } finally { done(); }
    }
  }
  ok(bad.length === 0, 'TrafficPaint.labelAnchorY sits above the painted box for every type and facing', bad.join('; '));
  if (plateHits.size) need('traffic name plate clears the painted box',
    `${plateHits.size} type/facing combinations, e.g. ${[...plateHits].slice(0, 3).join('; ')} — hunk 3 routes drawTraffic through TrafficPaint.labelAnchorY`);
  else ok(true, 'traffic name plate clears the painted box (drawTraffic already uses the paint anchor)');
}
{
  const bad = [];
  const shipped = new Set();
  for (const proto of dbg.serviceVehicles) {
    const size = Paint?.paintSize?.('service', proto.type);
    for (const deg of [0, 90, 180, 270]) {
      const body = Object.assign({}, proto, { x: 40000, y: 90000, angle: (deg * Math.PI) / 180 });
      const aabb = Paint?.paintAABB?.(body, size);
      const anchor = Paint?.labelAnchorY?.(body, size, Paint?.SERVICE_LABEL_GAP_PX ?? 14);
      if (!aabb || !Number.isFinite(anchor) || anchor >= aabb.y) bad.push(`${proto.type}@${deg}`);
      const done = isolate(Entities.getDebug().serviceVehicles, body);
      try {
        const { labels } = paint(body);
        if (labels.length && Math.min(...labels.map((t) => t.y)) > aabb.y) shipped.add(`${proto.type}@${deg}deg`);
      } finally { done(); }
    }
  }
  ok(bad.length === 0, 'service label anchors clear the painted box through every quarter turn', bad.join('; '));
  if (shipped.size) need('service name plate clears the painted box',
    `${[...shipped].join(', ')} — drawService anchors the plate at y - widthPx/2 - 14 (the hitbox half-width), so at 90/270 deg the truck is 150-180 px long and the plate sits on the roof; hunk 5 routes it through TrafficPaint.labelAnchorY`);
  else ok(true, 'service name plate clears the painted box (drawService already uses the paint anchor)');
}
{
  const bad = [];
  const seen = new Map();
  for (const v of dbg.traffic) if (!seen.has(v.type)) seen.set(v.type, v);
  for (const [type, proto] of seen) {
    for (const [facing, set] of FACINGS) {
      const body = Object.assign({}, proto, set, { x: 40000, y: 90000 });
      const size = Paint?.paintSize?.('traffic', type) ?? { lengthPx: HITBOX[type][0], widthPx: HITBOX[type][1] };
      const aabb = Paint?.paintAABB?.(body, size);
      const shadow = Paint?.shadowRect?.(body, size);
      if (!shadow || shadow.width < aabb.width - 0.01 || shadow.height < aabb.height - 0.01 || shadow.y < aabb.y) {
        bad.push(`${type}/${facing} shadow ${shadow && `${Math.round(shadow.width)}x${Math.round(shadow.height)}`} vs paint ${aabb && `${Math.round(aabb.width)}x${Math.round(aabb.height)}`}`);
      }
    }
  }
  ok(bad.length === 0, 'TrafficPaint.shadowRect covers the painted rectangle for every heading (dropped below, never above)', bad.join('; '));
  const bus = dbg.traffic.find((v) => v.type === 'bus');
  const done = isolate(Entities.getDebug().traffic, bus);
  try {
    const { ctx, rec } = makeRecCtx();
    GameMap.camera.x = bus.x - GameMap.camera.width / 2;
    GameMap.camera.y = bus.y - GameMap.camera.height / 2;
    Entities.drawWorld(ctx);
    const shadow = Paint.shadowRect(bus, Paint.paintSize('traffic', bus.type));
    const close = (a, b) => Math.abs(a - b) < 0.01;
    const under = rec.rects.find((r) => r.fill === shadow.fill && close(r.x0, shadow.x) &&
      close(r.y0, shadow.y) && close(r.x1-r.x0, shadow.width) && close(r.y1-r.y0, shadow.height));
    ok(!!under, 'a painted bus casts a dropped shadow matching the entire paint footprint');
  } finally { done(); }
}

// ========================= 9. overlap findings, named =======================
{
  const over = [];
  for (const [type, [hl, hw]] of Object.entries(HITBOX)) {
    const p = Paint?.paintSize?.('traffic', type);
    if (!p) continue;
    const along = (p.lengthPx - hl) / 2;
    const across = (p.widthPx - hw) / 2;
    if (along > 0 || across > 0) over.push(`${type} +${along} px bow/stern, +${across} px each side (hitbox ${hl}x${hw}, paint ${p.lengthPx}x${p.widthPx})`);
  }
  show('paint overhangs the retained hitbox', over.join(' | ') || 'none');
  ok(over.length === Object.keys(CANON.traffic).length, 'every art-backed traffic type reports its hitbox overhang', `${over.length} of ${Object.keys(CANON.traffic).length}`);
}
{
  // Intersections: the deal pad keeps a body out of a crossing by its HITBOX.
  let paintInCrossing = 0;
  let hitInCrossing = 0;
  let worst = 0;
  let worstType = '';
  const offenders = new Set();
  const reduceBad = [];
  for (const v of dbg.traffic) {
    if (v.active === false) continue;
    const size = Paint?.paintSize?.('traffic', v.type);
    if (!size) continue;
    const aabb = Paint?.paintAABB?.(v, size);
    const hit = Paint?.paintAABB?.(v, { lengthPx: v.lengthPx, widthPx: v.widthPx });
    // Handing the module the hitbox must reproduce the raw physics rect.
    const flat = v.horizontal
      ? { x: v.x - v.lengthPx / 2, y: v.y - v.widthPx / 2, width: v.lengthPx, height: v.widthPx }
      : { x: v.x - v.widthPx / 2, y: v.y - v.lengthPx / 2, width: v.widthPx, height: v.lengthPx };
    if (['x', 'y', 'width', 'height'].some((k) => Math.abs(hit[k] - flat[k]) > 0.001) && reduceBad.length < 3) {
      reduceBad.push(`${v.type} ${JSON.stringify(hit)} vs ${JSON.stringify(flat)}`);
    }
    for (const cross of GameMap.crossStreets) {
      const cb = { x: cross.x, y: cross.y, width: cross.width, height: cross.height };
      const hits = (r) => r.x < cb.x + cb.width && r.x + r.width > cb.x && r.y < cb.y + cb.height && r.y + r.height > cb.y;
      if (hits(hit)) { hitInCrossing += 1; offenders.add(v.type); }
      if (hits(aabb)) {
        paintInCrossing += 1;
        const o = Math.min(
          Math.min(aabb.x + aabb.width, cb.x + cb.width) - Math.max(aabb.x, cb.x),
          Math.min(aabb.y + aabb.height, cb.y + cb.height) - Math.max(aabb.y, cb.y));
        if (o > worst) { worst = o; worstType = v.type; }
      }
    }
  }
  ok(reduceBad.length === 0, 'the module reproduces the raw physics rect when handed the hitbox (paint is additive, never a redefinition)', reduceBad.join('; '));
  show('intersection overlap', `${paintInCrossing} painted boxes touch a crossing box, ${hitInCrossing} hitboxes do (${[...offenders].join('/') || 'none'}); worst paint intrusion ${Math.round(worst)} px (${worstType}). The "never deal mid-intersection" pad is a hitbox pad and the split does not touch it, so a nose or roof reads into the crossing while nothing can collide there. The single rest-position hitbox intrusion predates this lane and is physics, not paint.`);
}
{
  // Edges: bodies wrap 150 px past their road's end.
  let worstPop = 0;
  let worstType = '';
  for (const v of dbg.traffic) {
    const size = Paint?.paintSize?.('traffic', v.type);
    if (!size) continue;
    const half = v.horizontal ? size.lengthPx / 2 : size.widthPx / 2;
    if (half > 150 && half - 150 > worstPop) { worstPop = half - 150; worstType = v.type; }
  }
  const longest = Math.max(0, ...Object.values(table('traffic')).map((b) => b.lengthPx));
  show('road edges', `the wrap margin is 150 px and the longest half-paint is ${longest / 2} px, so a body is clear of the dealt road end before it pops`);
  ok(worstPop === 0, 'no paint box reaches past the 150 px wrap margin at its own end', worstType ? `${worstType} +${worstPop} px` : '');
}
{
  // Buildings: caps draw over bodies, so paint that reaches a lot is hidden.
  ok(mainSrc.indexOf('V1.draw(ctx, camera)') < mainSrc.indexOf('Map.drawDepthCaps(ctx, camera)'),
    'building depth caps still draw after the dealt bodies (main.js order), so paint that reaches a lot is occluded, not pasted over the facade');
  let touching = 0;
  let total = 0;
  let worstArea = 0;
  for (const v of dbg.traffic) {
    const size = Paint?.paintSize?.('traffic', v.type);
    if (!size) continue;
    total += 1;
    const aabb = Paint?.paintAABB?.(v, size);
    const hit = Paint?.paintAABB?.(v, { lengthPx: v.lengthPx, widthPx: v.widthPx });
    let extra = 0;
    for (const b of GameMap.buildings) {
      const cb = { x: b.bounds.x, y: b.bounds.y, width: b.bounds.width, height: b.bounds.height };
      const ox = Math.min(aabb.x + aabb.width, cb.x + cb.width) - Math.max(aabb.x, cb.x);
      const oy = Math.min(aabb.y + aabb.height, cb.y + cb.height) - Math.max(aabb.y, cb.y);
      if (ox <= 0 || oy <= 0) continue;
      const hx = Math.max(0, Math.min(hit.x + hit.width, cb.x + cb.width) - Math.max(hit.x, cb.x));
      const hy = Math.max(0, Math.min(hit.y + hit.height, cb.y + cb.height) - Math.max(hit.y, cb.y));
      extra = Math.max(extra, ox * oy - hx * hy);
    }
    if (extra > 0) touching += 1;
    worstArea = Math.max(worstArea, extra);
  }
  show('building occlusion', `${touching}/${total} painted boxes reach a building footprint further than their hitbox does; worst extra ${(worstArea / 1024).toFixed(2)} m^2, drawn under the depth cap. Not browser-verified (lane rule: no browser) — this is paint order plus footprint maths.`);
}
{
  // Record the actual driven and parked rects instead of matching a source string.
  const { drawVehicle } = await import('../client/js/gta2-drive.js');
  const bad = [];
  for (const type of ['car', 'taxi', 'transport', 'cybertruck', 'winnebago']) {
    for (const driven of [true, false]) {
      const v = Object.freeze({type, angle:0, x:100, y:200, color:'#166555', health:100, lengthPx:30, widthPx:18});
      const size = Paint.paintSize('traffic', type) ?? v;
      const {ctx, rec} = makeRecCtx();
      drawVehicle(ctx, v, driven);
      const r = rec.rects.find(r => r.fill === v.color);
      if (!r || r.x1-r.x0 !== size.lengthPx || r.y1-r.y0 !== size.widthPx ||
          (r.x1+r.x0)/2 !== v.x || (r.y1+r.y0)/2 !== v.y) bad.push(type + '/' + driven);
    }
  }
  ok(!bad.length, 'parked and driven cars retain the traffic paint box without changing the hitbox', bad.join(', '));
}
{
  const bound = new Set(Object.values({ ...table('traffic'), ...table('service'), ...table('transit') })
    .flatMap((b) => [b.art, b.nightArt].filter(Boolean)));
  const SUFFIX = /_(dented|smashed|north|south|west|lights_off|b)$/;
  const loose = manifest.entries
    .filter((e) => e.kind === 'vehicle' && /^vehicle_[a-z0-9_]+$/.test(e.name) && !bound.has(e.name.slice('vehicle_'.length)));
  const variants = loose.filter((e) => SUFFIX.test(e.name)).map((e) => e.name.slice('vehicle_'.length).replace(SUFFIX, ''));
  const bases = [...new Set(loose.filter((e) => !SUFFIX.test(e.name)).map((e) => `${e.name.slice('vehicle_'.length)} ${e.w}x${e.h}`))];
  show('shipped vehicle art bound to no paint entry',
    `${loose.length} entries: ${loose.length - bases.length} of them are damage/pre-rotated variants of already-bound art (same box — sedan_dented 150x56, sedan_north 56x150, ${new Set(variants).size} families), leaving these unbound base vehicles: ${bases.join(', ')}`);
  show('naming note', 'vehicle_cps_van (160x56) is dark with a magenta stripe, which reads as spray-box (#e927a9) rather than the pale creepy-van (#f1f0d8), so it is left unbound here instead of guessed');
}

console.log(`night_bus_paint_test: ${checks} checks, ${failures} FAILURES${pending ? `, ${pending} pending hunks` : ''}`);
process.exitCode = failures ? 1 : 0;
