// DEFECT-FIX (2026-12-05, operator report on v18) — two proofs:
//
//   A. MINIMAP TRACKING. The shipped minimap fitted the whole
//      world frame (220,672 x 181,664 world px: Stanley Park to
//      Clark Drive) into its 246x124 inner box — scale 0.000683.
//      The DTES slice the game is played in occupied ~59x38 px
//      of it and the 12px player dot spanned ~550 m of world:
//      a 100 m walk moved the dot ~2 px, under its own radius.
//      It did not track in any sense a player can see. This
//      suite walks the player on a scripted path (spawn, then
//      100 m east, 100 m south, and a 33-sample continuous
//      loop) and asserts the marker's displacement numerically
//      at every sample — endpoints AND the path between them.
//
//   B. SPRITE SCALE AUDIT. Every body/vehicle the entities
//      layer draws is measured off a recording ctx (transform-
//      aware) and stated against the shipped canon
//      (docs/WORLD-SCALE.md: 32 px/m; the player figure is
//      64 px = 2.00 m; dealt doors are 32 x 67.2 px; the bus
//      is 96 px = 3 m across). Before the fix the legacy
//      street people stood 24 px (0.75 m) and the PIGGY
//      patrol cars were 54 px long (1.69 m); the standard
//      body every other layer draws is 48 px (1.50 m).
//
// Run: node tools/minimap_scale_test.mjs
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'minimap-scale-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  addEventListener() {}
};

// ---- recording ctx: affine-aware, captures rects/arcs/texts
function makeRecCtx(width = 960, height = 540) {
  const rec = { rects: [], arcs: [], texts: [] };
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
      const [a, b, c, d, e, f] = m; const cos = Math.cos(r); const sin = Math.sin(r);
      m = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, e, f];
    },
    scale(sx, sy) { const [a, b, c, d, e, f] = m; m = [a * sx, b * sx, c * sy, d * sy, e, f]; },
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {}, clip() {},
    rect(x, y, w, h) { ctx.fillRect(x, y, w, h); },
    fillRect(x, y, w, h) {
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => apply(px, py));
      const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
      rec.rects.push({
        x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys),
        style: ctx.fillStyle,
      });
    },
    strokeRect() {},
    arc(x, y, r) { const [cx, cy] = apply(x, y); rec.arcs.push({ x: cx, y: cy, r, style: ctx.fillStyle }); },
    ellipse(x, y, rx, ry) { const [cx, cy] = apply(x, y); rec.arcs.push({ x: cx, y: cy, r: Math.max(rx, ry), style: ctx.fillStyle }); },
    fillText(t, x, y) { const [tx, ty] = apply(x, y); rec.texts.push({ t: String(t), x: tx, y: ty }); },
    measureText(t) {
      const mm = /(\d+(?:\.\d+)?)px/.exec(ctx._font || '');
      const px = mm ? Number(mm[1]) : 10;
      return { width: String(t).length * px * 0.6 };
    },
    createLinearGradient: () => gradStub,
    createRadialGradient: () => gradStub,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    drawImage() {},
  };
  Object.defineProperty(ctx, 'font', {
    get() { return this._font || ''; },
    set(v) { this._font = v; },
  });
  return { ctx, rec };
}

let checks = 0;
let failures = 0;
function ok(cond, label, detail = '') {
  checks += 1;
  if (cond) console.log(`  ok ${label}`);
  else { failures += 1; console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`); }
}
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

const { UI } = await import(new URL('../client/js/ui.js', import.meta.url));
const { Map: GameMap } = await import(new URL('../client/js/map.js', import.meta.url));
const { Player } = await import(new URL('../client/js/player.js', import.meta.url));
const { Entities } = await import(new URL('../client/js/v1-entities.js', import.meta.url));

// ================= A. MINIMAP TRACKING =================
console.log('A. minimap tracking (scripted walk, marker asserted numerically):');
const spawn = GameMap.spawnPoints[0];
const baseState = (x, y) => ({
  player: { x, y, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 40, product: 10, day: 1, hour: 7, globalRep: 0,
  rep: { rock: 0, down: 0, side: 0 }, character: { cash: 0 },
  survival: { hunger: 99, wet: 1, cold: 0 },
});
// A tracking minimap holds the dot at the window's centre
// while the WORLD scrolls under it (and slides the dot when
// the window is clamped at the slice edge). Either way the
// invariant is exact: dot minus a fixed street's projection
// equals (player minus street) x scale. The anchors are the
// first avenue drawn (Powell Street) and the first cross
// street (Cambie Street) — streets draw in array order.
const ROAD = '#3f3a4d'; // COLORS.road in ui.js (rain-dark street neutral)
function dotAt(x, y) {
  const { ctx, rec } = makeRecCtx();
  UI.showMenu(null);
  UI.draw(ctx, baseState(x, y));
  const box = UI.getLayoutBoxes().find((b) => b.id === 'minimap');
  const dots = rec.arcs.filter((a) => a.r <= 7
    && a.x >= box.x && a.x <= box.x + box.w && a.y >= box.y && a.y <= box.y + box.h);
  const roads = rec.rects.filter((r) => r.style === ROAD
    && Math.abs((r.x0 + r.x1) / 2 - (box.x + box.w / 2)) < 1400
    && Math.abs((r.y0 + r.y1) / 2 - (box.y + box.h / 2)) < 1400);
  // Avenues are wide, cross streets are tall; the northernmost
  // avenue is Powell, the westernmost cross street is Cambie.
  // Ordering by projected position is stable across samples —
  // every street rides the same offset.
  const avenues = roads.filter((r) => (r.x1 - r.x0) > (r.y1 - r.y0)).sort((a, b) => a.y0 - b.y0);
  const crosses = roads.filter((r) => (r.y1 - r.y0) >= (r.x1 - r.x0)).sort((a, b) => a.x0 - b.x0);
  const powell = avenues[0] || null;
  const cambie = crosses[0] || null;
  return {
    box,
    dot: dots.length ? { x: dots[dots.length - 1].x, y: dots[dots.length - 1].y } : null,
    powell, cambie, texts: rec.texts,
  };
}

const p0 = dotAt(spawn.x, spawn.y);
ok(!!p0.dot, 'player dot is drawn on the minimap at spawn');
ok(!!p0.powell && !!p0.cambie, 'street anchors (Powell / Cambie) are drawn on the minimap');
const pE = dotAt(spawn.x + 3200, spawn.y); // 100 m east at 32 px/m
const pS = dotAt(spawn.x, spawn.y + 3200); // 100 m south
if (p0.dot && pE.dot && p0.cambie && pE.cambie) {
  const rel = (pE.dot.x - pE.cambie.x0) - (p0.dot.x - p0.cambie.x0);
  ok(rel >= 15, `100 m east: dot gains >= 15 minimap px on the Cambie anchor (got ${rel.toFixed(1)})`,
    'the whole-frame fit gains ~2px — sub-radius, reads as no tracking');
  const relY = (pE.dot.y - pE.powell.y0) - (p0.dot.y - p0.powell.y0);
  ok(Math.abs(relY) <= 1.5, `100 m east: no vertical gain on the Powell anchor (got ${relY.toFixed(1)})`);
}
if (p0.dot && pS.dot && p0.powell && pS.powell) {
  const rel = (pS.dot.y - pS.powell.y0) - (p0.dot.y - p0.powell.y0);
  ok(rel >= 15, `100 m south: dot gains >= 15 minimap px on the Powell anchor (got ${rel.toFixed(1)})`);
  const relX = (pS.dot.x - pS.cambie.x0) - (p0.dot.x - p0.cambie.x0);
  ok(Math.abs(relX) <= 1.5, `100 m south: no horizontal gain on the Cambie anchor (got ${relX.toFixed(1)})`);
}
// Continuous walk: 25 samples around a 200 m x 100 m loop —
// tracking must hold at EVERY sample, not just endpoints:
// per 25 m step the dot's gain on the anchors moves by the
// step x scale in the step's axis and ~0 in the other.
{
  const path = [];
  for (let i = 0; i <= 8; i++) path.push([spawn.x + i * 800, spawn.y]);
  for (let i = 1; i <= 4; i++) path.push([spawn.x + 6400, spawn.y + i * 800]);
  for (let i = 1; i <= 8; i++) path.push([spawn.x + 6400 - i * 800, spawn.y + 3200]);
  for (let i = 1; i <= 4; i++) path.push([spawn.x, spawn.y + 3200 - i * 800]);
  let prev = null; let inside = true; let worstAxis = Infinity; let worstCross = 0;
  for (const [wx, wy] of path) {
    const s = dotAt(wx, wy);
    if (!s.dot || !s.powell || !s.cambie) { inside = false; continue; }
    if (s.dot.x < s.box.x || s.dot.x > s.box.x + s.box.w || s.dot.y < s.box.y || s.dot.y > s.box.y + s.box.h) inside = false;
    const rel = { x: s.dot.x - s.cambie.x0, y: s.dot.y - s.powell.y0, wx, wy };
    if (prev) {
      const stepX = wx - prev.wx; const stepY = wy - prev.wy;
      const dRelX = rel.x - prev.x; const dRelY = rel.y - prev.y;
      // expected gain per axis: world step x minimap scale;
      // scale is read off the endpoint checks' geometry
      // (view 18,200 world px across 246 panel px, letterboxed
      // by height: 9,200 across 124) — bounded, not exact.
      const expect = (step) => Math.abs(step) * (124 / 9200);
      if (stepX !== 0) { worstAxis = Math.min(worstAxis, Math.abs(dRelX)); worstCross = Math.max(worstCross, Math.abs(dRelY)); }
      if (stepY !== 0) { worstAxis = Math.min(worstAxis, Math.abs(dRelY)); worstCross = Math.max(worstCross, Math.abs(dRelX)); }
      if (Math.abs(Math.abs(stepX ? dRelX : dRelY) - expect(stepX || stepY)) > 3) worstAxis = -1;
    }
    prev = rel;
  }
  ok(inside, 'dot stays inside the minimap panel at all 25 walk samples');
  ok(worstAxis >= 8, `every 25 m step of the walk tracks on the anchors (smallest on-axis gain ${worstAxis === Infinity ? 'n/a' : worstAxis.toFixed(1)} px, expected ~10.8)`);
  ok(worstCross <= 2, `no cross-axis drift along the walk (worst ${worstCross.toFixed(1)} px)`);
  const zoneTexts = p0.texts.filter((t) => t.x >= p0.box.x && t.x <= p0.box.x + p0.box.w
    && t.y > p0.box.y + p0.box.h - 24 && t.t.length > 0);
  ok(zoneTexts.length > 0, 'zone label still drawn under the minimap');
}

// ================= B. SPRITE SCALE AUDIT =================
console.log('B. sprite scale audit (recording ctx, world px at 32 px/m):');
const state = { cash: 100, inventory: {}, time: 0, day: 1, suspicion: 0, merchCooldown: 0, downed: false };
const context = {
  game: null, notify: () => {}, showDialogue: () => {}, damage: () => {},
  changeCash: () => {}, gameJournal: () => {}, getState: () => state,
};
Entities.init(context);
Player.x = spawn.x; Player.y = spawn.y; Player.facing = 'down';

function bboxFor(rec, cx, cy, radius) {
  const mine = rec.rects.filter((r) => {
    const rx = (r.x0 + r.x1) / 2; const ry = (r.y0 + r.y1) / 2;
    return Math.abs(rx - cx) <= radius && Math.abs(ry - cy) <= radius;
  });
  if (!mine.length) return null;
  return {
    w: Math.max(...mine.map((r) => r.x1)) - Math.min(...mine.map((r) => r.x0)),
    h: Math.max(...mine.map((r) => r.y1)) - Math.min(...mine.map((r) => r.y0)),
    top: cy - Math.min(...mine.map((r) => r.y0)),
    bottom: Math.max(...mine.map((r) => r.y1)) - cy,
  };
}
function nearestBboxes(rec, entities, radius) {
  // assign each rect to its nearest entity centre, then bbox per entity
  const mine = new Map(entities.map((e) => [e, []]));
  for (const r of rec.rects) {
    const rx = (r.x0 + r.x1) / 2; const ry = (r.y0 + r.y1) / 2;
    let best = null; let bestD = Infinity;
    for (const e of entities) {
      const d = Math.hypot(rx - e.x, ry - e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best && bestD <= radius) mine.get(best).push(r);
  }
  const out = new Map();
  for (const [e, rs] of mine) {
    if (!rs.length) continue;
    out.set(e, {
      w: Math.max(...rs.map((r) => r.x1)) - Math.min(...rs.map((r) => r.x0)),
      h: Math.max(...rs.map((r) => r.y1)) - Math.min(...rs.map((r) => r.y0)),
      top: e.y - Math.min(...rs.map((r) => r.y0)),
    });
  }
  return out;
}

{ // the player — the canon reference body (64 px figure, WORLD-SCALE.md)
  const { ctx, rec } = makeRecCtx();
  Player.draw(ctx, { x: 0, y: 0 });
  const b = bboxFor(rec, Player.x, Player.y, 60);
  console.log(`  audit player figure: ${b ? `${b.w.toFixed(0)}w x ${b.h.toFixed(0)}h (top ${b.top.toFixed(0)} above origin)` : 'NOT DRAWN'} — canon 48w x 64h figure (2.00 m)`);
  ok(b && b.h >= 60 && b.h <= 70, 'player figure measures at the canon height (~64 px, control)');
}
{ // population bodies — the standard body control (48 px, RENDERER-SPEC §4.2)
  Entities.update(0.5, state); // the census deals on update, not init
  const { ctx, rec } = makeRecCtx();
  Entities.drawPopulation(ctx);
  const bodies = Entities.populationBodies();
  const boxes = nearestBboxes(rec, bodies.slice(0, 400), 60);
  const hs = [...boxes.values()].map((b) => b.h).filter((h) => h > 20);
  console.log(`  audit population bodies: n=${hs.length}, median span ${hs.length ? median(hs).toFixed(0) : 'n/a'} px — standard body 48 px figure`);
  ok(hs.length > 0 && median(hs) >= 44, 'population bodies measure at the standard body (control)');
}
{ // the entities layer: legacy people, pig-cops, service vehicles, traffic
  const { ctx, rec } = makeRecCtx();
  Entities.drawWorld(ctx);
  const dbg = Entities.getDebug();
  const peopleBoxes = nearestBboxes(rec, dbg.people, 70);
  const standing = dbg.people.filter((p) => p.role !== 'neighbor' && peopleBoxes.has(p));
  const hs = standing.map((p) => peopleBoxes.get(p).h);
  const pigs = dbg.people.filter((p) => p.role === 'pig-cop' && peopleBoxes.has(p));
  const pigHs = pigs.map((p) => peopleBoxes.get(p).h);
  console.log(`  audit legacy people (standing): n=${hs.length}, median span ${hs.length ? median(hs).toFixed(1) : 'n/a'} px (${hs.length ? (median(hs) / 32).toFixed(2) : '?'} m) — canon person 48-64 px`);
  console.log(`  audit pig-cop people: n=${pigHs.length}, median span ${pigHs.length ? median(pigHs).toFixed(1) : 'n/a'} px`);
  ok(hs.length > 0 && median(hs) >= 44, `legacy street people stand at person scale (median span ${hs.length ? median(hs).toFixed(1) : 'n/a'} px, was 24)`);
  ok(pigHs.length > 0 && median(pigHs) >= 44, `pig-cop people stand at person scale (median span ${pigHs.length ? median(pigHs).toFixed(1) : 'n/a'} px, was ~26)`);

  const svcBoxes = nearestBboxes(rec, dbg.serviceVehicles, 130);
  for (const v of dbg.serviceVehicles) {
    const b = svcBoxes.get(v);
    console.log(`  audit service ${v.type} (${v.name}): ${b ? `${b.w.toFixed(0)} x ${b.h.toFixed(0)} px (${(b.w / 32).toFixed(2)} m long)` : 'NOT DRAWN'}`);
  }
  const police = dbg.serviceVehicles.filter((v) => v.type === 'police' && svcBoxes.has(v));
  const policeLs = police.map((v) => svcBoxes.get(v).w);
  ok(police.length > 0 && median(policeLs) >= 120 && median(policeLs) <= 190,
    `PIGGY patrol cars measure at car scale (median length ${policeLs.length ? median(policeLs).toFixed(0) : 'n/a'} px = ${policeLs.length ? (median(policeLs) / 32).toFixed(2) : '?'} m, was 54 px = 1.69 m)`);
  const svcAll = dbg.serviceVehicles.filter((v) => svcBoxes.has(v));
  ok(svcAll.every((v) => svcBoxes.get(v).w >= 120), 'every service vehicle measures at vehicle scale (>= 120 px long)');

  const trafficBoxes = nearestBboxes(rec, dbg.traffic.filter((v) => v.active), 70);
  const cars = dbg.traffic.filter((v) => v.active && v.type === 'car' && trafficBoxes.has(v));
  const carLs = cars.map((v) => trafficBoxes.get(v).w);
  console.log(`  audit traffic cars (report-only, collision-coupled via vehicleSize): n=${carLs.length}, median length ${carLs.length ? median(carLs).toFixed(0) : 'n/a'} px`);
}

console.log(`\nminimap_scale_test: ${checks} checks, ${failures} FAILURES`);
process.exitCode = failures ? 1 : 0;
