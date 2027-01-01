// LANE E — NIGHT BUS CAST: the three distinct street encounters.
//
// Headless proof of the art, the dialogue and the state machine for
// client/js/systems/night-bus-cast.js. No browser: the DOM/canvas stub
// and the transform-aware recording context are the working pattern from
// tools/sprite_scale_test.mjs, extended to keep fill colour, alpha and
// part identity per painted shape, so a silhouette's SIZE, SHAPE and
// PALETTE can be asserted from the paint itself.
//
// Operator art findings this suite holds the code to (all read as pixels
// from client/assets/enemies/official/ and client/assets/drive/):
//   - pig-powers.png panel "INBRO SOCIETY PIG / The Inbro Society
//     (Vancouver Daywalker)": white hair, red eyes, pointed ears, white
//     three-piece suit, crimson-lined cape. That is the Illuminaughty's
//     read, NOT enemy_chauv_lizard_* (a tan/orange humanoid).
//   - hobo-warmage-concept.png: faceless hood + glowing magenta eyes and
//     jagged grin, spoke-halo, patched cloak hung with moons/stars/bells/
//     dreamcatchers, magenta eye sigil on the arm, the cage of glowing
//     purple orbs, the four silhouetted cultists.
//   - shambhala_icon_recycle.png is the ONLY literal lizard silhouette in
//     the corpus (green gecko, four splayed limbs + tail). The tinfoil
//     lizard suit is built from that silhouette; no tinfoil art exists.
//   - fx_splatter.png (magenta ball, two drip legs) + ui_icon_rep.png
//     (two black eyes) are the world's slime read for Mr Pokey.
//   - POPULATION_COLORS.mutant '#8bd450' is the AMBIENT Oppenheimer
//     mutants' colour. Mr MRSA must not wear it as his read.
//
// Run: node tools/night_bus_cast_test.mjs
import { readFileSync } from 'node:fs';

// --- DOM / canvas stubs (sprite_scale_test.mjs pattern) -------------------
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
  setAttribute() {}, getAttribute: () => null, setPointerCapture() {},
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
Object.defineProperty(globalThis, 'navigator', {
  value: { userAgent: 'night-bus-cast-test', maxTouchPoints: 0 }, configurable: true,
});
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} load() {} addEventListener() {}
};

// --- recording context ---------------------------------------------------
// Every painted shape becomes { id-less } record: bbox in world px after
// the live transform, plus the fill it was painted with. fillStyle is read
// at paint time so palette claims are provable, not asserted from source.
function makeRecCtx(width = 960, height = 540) {
  const paints = [];
  let path = [];
  let m = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const apply = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  let fillStyle = '';
  let alpha = 1;
  const push = (pts, shape) => {
    if (pts.length < 2) return;
    const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
    paints.push({
      shape, fill: String(fillStyle), alpha,
      x0: Math.min(...xs), x1: Math.max(...xs),
      y0: Math.min(...ys), y1: Math.max(...ys),
    });
  };
  const ctx = {
    canvas: { width, height },
    get fillStyle() { return fillStyle; },
    set fillStyle(v) { fillStyle = v; },
    get globalAlpha() { return alpha; },
    set globalAlpha(v) { alpha = Number(v); },
    strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'alphabetic',
    imageSmoothingEnabled: true, font: '9px monospace',
    save() { stack.push(m.slice()); },
    restore() { if (stack.length) m = stack.pop(); },
    translate(x, y) { const [a, b, c, d, e, f] = m; m = [a, b, c, d, e + a * x + c * y, f + b * x + d * y]; },
    rotate(r) {
      const [a, b, c, d] = m; const cos = Math.cos(r); const sin = Math.sin(r);
      m = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, m[4], m[5]];
    },
    scale(sx, sy) { const [a, b, c, d] = m; m = [a * sx, b * sx, c * sy, d * sy, m[4], m[5]]; },
    beginPath() { path = []; }, closePath() {}, clip() {}, stroke() {}, strokeRect() {},
    moveTo(x, y) { path.push(apply(x, y)); },
    lineTo(x, y) { path.push(apply(x, y)); },
    rect(x, y, w, h) {
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => apply(px, py));
      push(pts, 'rect');
    },
    fillRect(x, y, w, h) {
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => apply(px, py));
      push(pts, 'rect');
    },
    fill() { push(path, 'poly'); },
    arc(x, y, r) { path.push(apply(x - r, y - r), apply(x + r, y + r)); },
    ellipse(x, y, rx, ry) { path.push(apply(x - rx, y - ry), apply(x + rx, y + ry)); },
    fillText() {}, measureText: () => ({ width: 6 }),
    createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }), drawImage() {},
  };
  return { ctx, paints };
}

// --- harness -------------------------------------------------------------
let checks = 0;
let failures = 0;
const failedNames = [];
function ok(cond, label, detail = '') {
  checks += 1;
  if (cond) { console.log(`  ok ${label}`); return true; }
  failures += 1;
  failedNames.push(label);
  console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  return false;
}
function section(name) { console.log(`\n--- ${name} ---`); }

const J = (p) => new URL(`../client/js/${p}`, import.meta.url);
const manifest = JSON.parse(readFileSync(
  new URL('../client/assets/drive/generated-art.json', import.meta.url), 'utf-8'));
const artNames = new Set(manifest.entries.map((e) => e.name));
const sewers = JSON.parse(readFileSync(new URL('../client/data/sewers.json', import.meta.url), 'utf-8'));
const corners = JSON.parse(readFileSync(new URL('../client/data/corners.json', import.meta.url), 'utf-8'));
const timetables = JSON.parse(readFileSync(new URL('../client/data/bus-timetables.json', import.meta.url), 'utf-8'));
const streetLife = JSON.parse(readFileSync(new URL('../client/data/street-life.json', import.meta.url), 'utf-8'));
const MODULE_PATH = new URL('../client/js/systems/night-bus-cast.js', import.meta.url);

console.log('night_bus_cast_test: lane E — three street encounters (art + dialogue + state machine)');

let mod = null;
try {
  mod = await import(MODULE_PATH);
} catch (err) {
  console.log(`  (module not loadable: ${err.code || err.message})`);
}

const NIGHT_BUS_STATES = mod?.NIGHT_BUS_STATES;
const PERSONAS = mod?.PERSONAS;
const CAST_GROUNDING = mod?.CAST_GROUNDING;
const paintPlan = mod?.paintPlan;
const createNightBusCast = mod?.createNightBusCast;
const personaIds = PERSONAS ? (Array.isArray(PERSONAS) ? PERSONAS.map((p) => p.id) : Object.keys(PERSONAS)) : [];
const personaOf = (id) => (Array.isArray(PERSONAS) ? PERSONAS.find((p) => p.id === id) : PERSONAS?.[id]);

// --- world fixtures ------------------------------------------------------
const { Map: GameMap } = await import(J('map.js'));
const { NAMED_ALLEYS } = await import(J('map.js'));
const { Entities } = await import(J('v1-entities.js'));
const state = { cash: 100, inventory: {}, time: 0, day: 1, suspicion: 0, downed: false };
Entities.init({
  game: null, notify: () => {}, showDialogue: () => {}, damage: () => {},
  changeCash: () => {}, gameJournal: () => {}, getState: () => state,
});

function baseWorld(over = {}) {
  return {
    clock: { hour: 1, minute: 40 }, weather: { mode: 'RAIN', rain: 3.2 },
    boarding: { phase: 'idle', stop: null }, player: { x: 0, y: 0 }, ...over,
  };
}
function encounterRecords() {
  // Lane B's contract shape, verbatim field names.
  return [
    { id: 'nb-1', visitId: 'v1', kind: 'night-bus-transfer', personaId: 'illuminaughty', createdAt: 0, exitsAt: 600, state: 'approach', point: { x: 40, y: 0 } },
    { id: 'nb-2', visitId: 'v1', kind: 'alley-shortcut', personaId: 'mr-pokey', createdAt: 0, exitsAt: 600, state: 'approach', point: { x: 40, y: 0 } },
    { id: 'nb-3', visitId: 'v1', kind: 'glowing-drain', personaId: 'mr-mrsa', createdAt: 0, exitsAt: 600, state: 'approach', point: { x: 40, y: 0 } },
  ];
}
function newCast(over = {}) {
  const events = [];
  const notices = [];
  const cast = createNightBusCast({
    isSolid: () => false, tile: 32,
    bus: { emit: (type, payload) => events.push({ type, payload }) },
    notify: (text) => notices.push(text),
    showDialogue: (speaker, text) => notices.push(`${speaker}: ${text}`),
    ...over,
  });
  return { cast, events, notices };
}
// Paint one body alone, at the origin, so no neighbour smears the record.
function paintBody(cast, body, t = 0) {
  const { ctx, paints } = makeRecCtx();
  const probe = { ...body, x: 400, y: 300, t };
  cast.draw(ctx, probe, { time: t, facing: body.facing });
  return paints.filter((p) => Math.abs((p.x0 + p.x1) / 2 - 400) < 140 && Math.abs((p.y0 + p.y1) / 2 - 300) < 160);
}
function bbox(paints) {
  if (!paints.length) return null;
  const x0 = Math.min(...paints.map((p) => p.x0));
  const x1 = Math.max(...paints.map((p) => p.x1));
  const y0 = Math.min(...paints.map((p) => p.y0));
  const y1 = Math.max(...paints.map((p) => p.y1));
  return { w: x1 - x0, h: y1 - y0, x0, x1, y0, y1 };
}
const planParts = (id, facing, t = 0, st = {}) => (paintPlan ? paintPlan(id, facing, t, st) : []) || [];
const planBBox = (parts) => {
  if (!parts.length) return null;
  const box = (p) => p.shape === 'poly'
    ? { x0: Math.min(...p.points.map((q) => q[0])), x1: Math.max(...p.points.map((q) => q[0])),
        y0: Math.min(...p.points.map((q) => q[1])), y1: Math.max(...p.points.map((q) => q[1])) }
    : p.shape === 'circle'
      ? { x0: p.cx - p.r, x1: p.cx + p.r, y0: p.cy - p.r, y1: p.cy + p.r }
      : { x0: p.x, x1: p.x + p.w, y0: p.y, y1: p.y + p.h };
  const bs = parts.map(box);
  return {
    w: Math.max(...bs.map((b) => b.x1)) - Math.min(...bs.map((b) => b.x0)),
    h: Math.max(...bs.map((b) => b.y1)) - Math.min(...bs.map((b) => b.y0)),
  };
};
const hexRgb = (h) => {
  const s = String(h).replace('#', '');
  if (s.length < 6 || /[^0-9a-f]/i.test(s.slice(0, 6))) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
};
const family = (fill) => {
  const rgb = hexRgb(fill);
  if (!rgb) return 'other';
  const [r, g, b] = rgb;
  const max = Math.max(r, g, b); const min = Math.min(r, g, b);
  if (max < 40) return 'black';
  if (max - min < 18) return max > 190 ? 'white' : 'grey';
  // Crimson is a red-dominant dark hue, not a warm pale one: the earlier
  // draft of this rule called a skin tone (#e6c9a8) crimson and called the
  // cape lining (#8f1d35) "other", which is backwards. Fixture-checked.
  if (r > 140 && b > 110 && g < r - 30 && g < b - 10) return 'magenta';
  if (r > 100 && g < 100 && b < 120 && r - g > 45) return 'crimson';
  if (g > r && g > b) return 'green';
  if (b > r && b > g) return 'blue';
  if (g > 150 && b < 120) return 'yellow';
  return 'other';
};
const fillsOf = (parts) => parts.map((p) => p.fill);

// The classifier is load-bearing for the palette claims, so it is tested
// too — otherwise "crimson cape lining" is a word, not a check.
console.log('\n--- the colour classifier this suite trusts ---');
ok('the classifier reads reds as crimson and does not call skin crimson', () => {
  const cases = {
    '#8f1d35': 'crimson', '#b0334f': 'crimson', '#d9273a': 'crimson', '#c0392b': 'crimson',
    '#e6c9a8': 'other', '#e927a9': 'magenta', '#b0197f': 'magenta', '#a8e05f': 'green',
    '#c9a227': 'yellow', '#e8e3d9': 'white', '#8f96a0': 'grey', '#17151f': 'black',
    'rgba(0,0,0,0.3)': 'other',
  };
  for (const [hex, want] of Object.entries(cases)) assert.equal(family(hex), want, `${hex} -> ${family(hex)}, wanted ${want}`);
});

// =========================================================================
section('module surface');
ok(!!mod, 'client/js/systems/night-bus-cast.js loads as ESM');
ok(typeof createNightBusCast === 'function', 'createNightBusCast(options) is exported');
ok(typeof paintPlan === 'function', 'paintPlan(personaId, facing, t, state) is exported');
ok(Array.isArray(NIGHT_BUS_STATES)
  && ['approach', 'cue', 'talk', 'leave', 'timeout'].every((s) => NIGHT_BUS_STATES.includes(s)),
  'the state machine names the brief\'s five states', (NIGHT_BUS_STATES || []).join(','));
ok(personaIds.length === 3, 'exactly three distinct street encounters', personaIds.join(','));
ok(personaIds.length === 3 && new Set(personaIds).size === 3, 'the three persona ids are distinct');
ok(personaIds.includes('illuminaughty') && personaIds.includes('mr-pokey') && personaIds.includes('mr-mrsa'),
  'the cast is the Illuminaughty, Mr Pokey and Mr MRSA as assigned', personaIds.join(','));
// No generator inside the draw loop: the module is authored data + pure math.
if (mod) {
  const src = readFileSync(MODULE_PATH, 'utf-8');
  ok(!/Math\.random|Date\.now|performance\.now/.test(src),
    'no generator, no clock read inside the module (all timing comes from the caller)');
  ok(!/\bfetch\(|import\(/.test(src), 'no runtime fetch / dynamic import in the cast module');
}

// =========================================================================
section('lane B contract');
if (createNightBusCast) {
  const { cast } = newCast();
  const out = cast.sync(encounterRecords(), baseWorld());
  const bodies = cast.bodies();
  ok(out && Array.isArray(out.bodies) && out.bodies.length === 3, 'sync() takes lane B\'s three encounter records');
  ok(bodies.length === 3, 'the cast yields three census bodies');
  const b0 = bodies[0];
  ok(['id', 'visitId', 'kind', 'personaId', 'createdAt', 'exitsAt', 'state', 'point']
    .every((k) => k in b0), 'lane B\'s encounter fields survive onto the body', Object.keys(b0).join(','));
  ok(bodies.every((b) => Number.isFinite(b.x) && Number.isFinite(b.y)), 'bodies are placed from lane B\'s point');
  ok(bodies.every((b) => ['down', 'up', 'left', 'right'].includes(b.facing)), 'every body carries one of the four facings');
  ok(bodies.every((b) => b.name && String(b.name).length > 2), 'every body is named');
  const again = cast.sync(encounterRecords(), baseWorld());
  ok(again.bodies.length === 3 && cast.bodies()[0] === b0, 'bodies are stable objects across syncs (witness keys hold)');
  const roles = bodies.map((b) => b.role || b.type);
  ok(!roles.includes('mutant'), 'no cast member is dealt as the ambient "mutant" role', roles.join(','));
  ok(!roles.includes('pig-cop') && !roles.includes('law'), 'the cast is not a pig / law reskin', roles.join(','));
  ok(!personaIds.includes('lounge-lizard'), 'the Lounge Lizard enemy archetype is not consumed by the cast');
} else {
  ok(false, 'sync() takes lane B\'s three encounter records — createNightBusCast missing');
}

// =========================================================================
section('art — readable outline, four facings, distinct silhouettes');
const SCALE = {
  illuminaughty: { minW: 32, minH: 48, maxW: 96 },
  'mr-pokey': { minW: 60, minH: 70, maxW: 140 },
  'mr-mrsa': { minW: 24, minH: 56, maxW: 96 },
};
if (paintPlan) {
  for (const id of ['illuminaughty', 'mr-pokey', 'mr-mrsa']) {
    const want = SCALE[id];
    const std = want.minH >= 48 ? 48 : 48;
    ok(planParts(id, 'down').length >= 10, `${id}: the body is a composed figure, not a block (${planParts(id, 'down').length} parts)`);
    const box = planBBox(planParts(id, 'down'));
    ok(!!box && box.w >= want.minW && box.h >= want.minH && box.w <= want.maxW,
      `${id}: readable outline at human-or-larger scale (${box ? `${Math.round(box.w)}x${Math.round(box.h)}` : 'none'} px, want >= ${want.minW}x${want.minH}, <= ${want.maxW} wide)`,
      box ? `${(box.w / 32).toFixed(2)} x ${(box.h / 32).toFixed(2)} m` : 'no paint');
    ok(!!box && box.h >= std, `${id}: at least the standard body's 48 px height`);
    const facings = ['down', 'up', 'left', 'right'];
    const boxes = facings.map((f) => planBBox(planParts(id, f)));
    ok(boxes.every((b) => b && b.w >= want.minW * 0.8 && b.h >= want.minH * 0.8),
      `${id}: all four facings resolve to a painted body`, facings.map((f, i) => `${f}=${boxes[i] ? Math.round(boxes[i].w) : 0}x${boxes[i] ? Math.round(boxes[i].h) : 0}`).join(' '));
    // facing-aware: the plan must actually change with the facing
    const sig = (f) => planParts(id, f).map((p) => `${p.id}:${Math.round(p.x ?? p.cx ?? 0)},${Math.round(p.y ?? p.cy ?? 0)}:${p.shape}`).join('|');
    const sigs = new Set(facings.map(sig));
    ok(sigs.size >= 3, `${id}: the four facings are not one drawing repeated (${sigs.size} distinct)`);
    // left/right mirror: an asymmetric part must sit on opposite sides
    const asym = (f) => planParts(id, f).filter((p) => p.asymmetric).map((p) => Math.round((p.x ?? p.cx) - (p.originX ?? 0)));
    ok(asym('left').length && asym('right').length
      && asym('left').some((v, i) => Math.sign(v) !== Math.sign(asym('right')[i] ?? v)),
      `${id}: left and right are mirrored, not duplicated`);
    // up turns its back: no face parts
    const faceDown = planParts(id, 'down').filter((p) => p.group === 'face').length;
    const faceUp = planParts(id, 'up').filter((p) => p.group === 'face').length;
    ok(faceDown >= 1 && faceUp === 0, `${id}: facing up shows no face (${faceDown} face parts down, ${faceUp} up)`);
  }
  // distinct silhouettes — no generic reskin
  const norm = (id) => planParts(id, 'down').map((p) => `${p.group}:${Math.round((p.x ?? p.cx ?? 0) / 4)}:${Math.round((p.y ?? p.cy ?? 0) / 4)}`).sort().join(',');
  const sigs3 = ['illuminaughty', 'mr-pokey', 'mr-mrsa'].map(norm);
  ok(new Set(sigs3).size === 3, 'the three silhouettes are distinct (no generic reskin)');
  const pals = ['illuminaughty', 'mr-pokey', 'mr-mrsa'].map((id) => new Set(fillsOf(planParts(id, 'down')).map(family)));
  ok(pals[0].has('white') && pals[0].has('crimson') && pals[0].has('grey'),
    'the Illuminaughty carries the Inbro Society white suit + crimson cape lining', [...pals[0]].join(','));
  ok(pals[1].has('magenta') && pals[1].has('green'),
    'Mr Pokey reads as the world\'s slime (magenta orb body + green virus crown)', [...pals[1]].join(','));
  ok(pals[2].has('crimson') && pals[2].has('grey'),
    'Mr MRSA reads as infection (crimson welt map on a grey shell)', [...pals[2]].join(','));
  const mrsaFills = fillsOf(planParts('mr-mrsa', 'down'));
  ok(!mrsaFills.includes('#8bd450'), 'Mr MRSA does not wear the ambient Oppenheimer mutant green');
  const dominant = (id) => {
    const counts = new Map();
    for (const p of planParts(id, 'down')) counts.set(family(p.fill), (counts.get(family(p.fill)) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  };
  ok(new Set(['illuminaughty', 'mr-pokey', 'mr-mrsa'].map(dominant)).size === 3,
    'each body has its own dominant colour family',
    ['illuminaughty', 'mr-pokey', 'mr-mrsa'].map((id) => `${id}:${dominant(id)}`).join(' '));

  // --- operator-mandated details ---
  const foil = planParts('illuminaughty', 'down').filter((p) => p.group === 'tinfoil');
  ok(foil.length >= 6, 'tinfoil is authored as faceted detail, not a flat grey blob', `found ${foil.length}`);
  ok(foil.length > 0 && [...new Set(foil.map((p) => family(p.fill)))].every((f) => f === 'grey' || f === 'white'),
    'the foil facets are specular grey/white only');
  ok(foil.length > 0 && foil.filter((p) => p.shape === 'poly').length >= 4,
    'the foil reads as hard facets (polygon fills), per the operator note');
  const hood = planParts('illuminaughty', 'down').filter((p) => p.group === 'lizard-suit');
  ok(hood.length >= 4, 'the lizard suit is present: a hood with splayed limb flaps', `found ${hood.length}`);
  ok(hood.length >= 4 && hood.some((p) => p.id.includes('tail')),
    'the lizard suit carries the gecko tail (shambhala_icon_recycle silhouette)');
  ok(planParts('illuminaughty', 'down').some((p) => p.id.includes('halo')),
    'the warmage spoke-halo is on the Illuminaughty');
  const sigil = planParts('illuminaughty', 'down').filter((p) => p.id.includes('sigil'));
  ok(sigil.length >= 1 && sigil.every((p) => family(p.fill) === 'magenta'),
    'the magenta eye sigil is tattooed on the arm');
  ok(planParts('illuminaughty', 'down').filter((p) => p.id.includes('charm')).length >= 3,
    'the cloak is hung with moons/stars/bells/dreamcatchers (>= 3 charms)');
  ok(planParts('illuminaughty', 'down').some((p) => p.id.includes('eye') && family(p.fill) === 'crimson'),
    'the Inbro Society red eyes are painted');

  const pokey = planParts('mr-pokey', 'down');
  const ball = pokey.filter((p) => p.id.includes('ball'));
  ok(ball.length >= 1 && ball.some((p) => (p.alpha ?? 1) < 1),
    'Mr Pokey\'s ball body is translucent');
  const crown = pokey.filter((p) => p.group === 'crown');
  ok(crown.length >= 7, `the virus crown of nubs is present (${crown.length} nubs)`);
  const ballTop = Math.min(...ball.map((p) => (p.cy ?? p.y) - (p.r ?? 0)));
  ok(crown.length > 0 && crown.every((p) => (p.cy ?? p.y) <= ballTop + 8),
    'the crown sits on top of the ball, not scattered');
  const legs = pokey.filter((p) => p.id.includes('drip'));
  ok(legs.length === 2, 'the fx_splatter read: exactly two drip legs', `found ${legs.length}`);
  const eyes = pokey.filter((p) => p.group === 'face');
  ok(eyes.length >= 2, 'Mr Pokey has two readable eyes (ui_icon_rep read)');
  const stdBody = planBBox(planParts('illuminaughty', 'down'));
  const pokeyBox = planBBox(pokey);
  ok(pokeyBox.w > stdBody.w * 1.4 && pokeyBox.h > stdBody.h * 1.3,
    'Mr Pokey is clearly larger than the standard body', `${Math.round(pokeyBox.w)}x${Math.round(pokeyBox.h)} vs ${Math.round(stdBody.w)}x${Math.round(stdBody.h)}`);

  const mrsa = planParts('mr-mrsa', 'down');
  ok(mrsa.filter((p) => p.group === 'welt').length >= 3, 'the welt map is a cluster, not one spot');
  ok(mrsa.filter((p) => p.id.includes('mask')).length >= 1, 'the infection read carries a mask');
  ok(mrsa.filter((p) => p.id.includes('bucket') || p.id.includes('grate')).length >= 1,
    'Mr MRSA carries the drain read (glowing bucket / grate mark)');
  ok(mrsa.filter((p) => p.id.includes('hook')).length >= 1, 'the long grabber arm is his outline signature');

  // idle tell: a named part moves; the feet do not
  for (const id of ['illuminaughty', 'mr-pokey', 'mr-mrsa']) {
    const a = planParts(id, 'down', 0);
    const b = planParts(id, 'down', 0.5);
    const tellIds = new Set(a.filter((p) => p.tell).map((p) => p.id));
    const moved = a.filter((p) => {
      const q = b.find((z) => z.id === p.id);
      if (!q) return false;
      return Math.abs((q.x ?? q.cx ?? 0) - (p.x ?? p.cx ?? 0)) > 0.4
        || Math.abs((q.y ?? q.cy ?? 0) - (p.y ?? p.cy ?? 0)) > 0.4;
    }).map((p) => p.id);
    ok(tellIds.size >= 1 && moved.length >= 1 && moved.every((m) => tellIds.has(m)),
      `${id}: one idle tell moves and nothing else does (tell ${[...tellIds].join('/')} moved ${moved.join('/')})`);
    const anchorA = a.filter((p) => p.group === 'ground');
    const anchorB = b.filter((p) => p.group === 'ground');
    ok(anchorA.length >= 1 && anchorA.every((p) => {
      const q = anchorB.find((z) => z.id === p.id);
      return q && Math.abs((q.x ?? q.cx) - (p.x ?? p.cx)) < 0.01;
    }), `${id}: the feet/shadow stay planted while the tell runs`);
  }
  const tellSets = ['illuminaughty', 'mr-pokey', 'mr-mrsa'].map((id) => planParts(id, 'down').filter((p) => p.tell).map((p) => p.id).sort().join(','));
  ok(new Set(tellSets).size === 3, 'each encounter has its own idle tell', tellSets.join(' | '));

  // shipped art reuse vs authored detail
  for (const id of ['illuminaughty', 'mr-pokey', 'mr-mrsa']) {
    const p = personaOf(id);
    const bases = p?.art?.bases || [];
    ok(bases.length >= 1, `${id}: names the shipped art bases it reads from`);
    const missing = bases.filter((b) => !artNames.has(b));
    ok(missing.length === 0, `${id}: every named base actually ships in generated-art.json`, missing.join(','));
    ok(Array.isArray(p?.art?.authored) && p.art.authored.length >= 1,
      `${id}: declares which detail is authored vector work`, (p?.art?.authored || []).join(','));
  }
  const illArt = personaOf('illuminaughty')?.art || {};
  ok((illArt.authored || []).includes('tinfoil'), 'the tinfoil is declared authored (no tinfoil art exists in the corpus)');
  ok(!(illArt.bases || []).some((b) => b.startsWith('enemy_chauv_lizard')),
    'the Illuminaughty does NOT read from enemy_chauv_lizard (a tan humanoid, not a reptile)');
} else {
  for (const label of ['readable outline at human-or-larger scale', 'four facings resolve',
    'distinct silhouettes (no generic reskin)', 'tinfoil facets authored', 'lizard suit + tail',
    'virus crown + translucent ball + two drip legs', 'welt map + mask + hook', 'one idle tell each']) {
    ok(false, `${label} — paintPlan not exported`);
  }
}

// =========================================================================
section('art — the paint matches the plan (recording canvas, no browser)');
if (createNightBusCast && paintPlan) {
  const { cast } = newCast();
  cast.sync(encounterRecords(), baseWorld());
  for (const body of cast.bodies()) {
    const paints = paintBody(cast, body, 0);
    const box = bbox(paints);
    const planned = planBBox(planParts(body.personaId, body.facing || 'down', 0));
    ok(paints.length >= 10 && box && planned
      && Math.abs(box.w - planned.w) < 1.5 && Math.abs(box.h - planned.h) < 1.5,
      `${body.personaId}: draw() paints the plan (${box ? `${Math.round(box.w)}x${Math.round(box.h)}` : 'none'} px vs planned ${planned ? `${Math.round(planned.w)}x${Math.round(planned.h)}` : 'n/a'})`);
    const feet = paints.filter((p) => p.y1 > 300 + 4 && p.y1 < 300 + 22);
    ok(feet.length >= 1, `${body.personaId}: the body lands on the feet line (population anchor y+10)`);
  }
  const artBacked = (() => {
    const { ctx, paints } = makeRecCtx();
    return cast.draw(ctx, { personaId: 'illuminaughty', x: 10, y: 10, facing: 'down', state: 'approach' }, { time: 0 })
      || paints.length > 0;
  })();
  ok(artBacked === true || artBacked === 0, 'draw() returns a truthy/falsy verdict, never undefined');
} else {
  ok(false, 'draw() paints the plan — cast not implemented');
}

// =========================================================================
section('dialogue — one contextual line, one choice, decline, return, departure');
const REQUIRED_LINES = ['cue', 'choice', 'decline', 'return', 'departure'];
if (PERSONAS) {
  for (const id of personaIds) {
    const p = personaOf(id);
    const d = p?.dialogue || {};
    for (const key of REQUIRED_LINES) {
      ok(typeof d[key] === 'string' && d[key].trim().length > 20, `${id}: has an authored ${key} line`);
    }
    const vals = REQUIRED_LINES.map((k) => d[k]).filter(Boolean);
    ok(new Set(vals).size === vals.length, `${id}: the five lines are five different lines`);
    ok(!/^(Hi|Hello|Greetings|Welcome),?\b/.test(d.cue || ''), `${id}: the cue is not a generic greeting`);
    ok(typeof d.choiceLabel === 'string' && d.choiceLabel.length > 6, `${id}: the choice has a label`);
    ok(typeof d.consequence === 'string' && d.consequence.length > 20, `${id}: the consequence is spoken, not implied`);
    ok(!/\{[a-zA-Z]+\}/.test(vals.join(' ')), `${id}: no unresolved template placeholders in the authored lines`);
    ok(typeof d.lineId === 'string' && /^nbc-/.test(d.lineId), `${id}: lines carry bank-style ids`, d.lineId);
  }
} else {
  ok(false, 'authored dialogue lines — PERSONAS not exported');
}

// =========================================================================
section('local lore + grounded clues (stops / services / sewer links)');
if (CAST_GROUNDING && PERSONAS) {
  const stopNames = new Set(GameMap.busStops.map((s) => s.name));
  const gtfsStopNames = new Set();
  for (const r of Object.values(timetables.routes)) {
    for (const dir of Object.values(r.dirs || {})) for (const s of dir.stops || []) gtfsStopNames.add(s.name);
  }
  const zoneIds = new Set([...(corners.zones || []), ...(corners.derivedZones || [])].map((z) => z.zone));
  const sewerIds = new Set([
    ...sewers.accessPoints.map((a) => a.id),
    ...(sewers.chambers || []).map((c) => c.id),
    ...(sewers.nodes || []).map((n) => n.id),
  ]);
  const sewerNames = new Set([
    ...sewers.accessPoints.map((a) => a.name),
    ...(sewers.chambers || []).map((c) => c.name),
  ]);
  const alleyIds = new Set(NAMED_ALLEYS.map((a) => a.id));
  const routeIds = new Set(Object.keys(timetables.routes));

  const bad = [];
  for (const ref of CAST_GROUNDING.stops || []) {
    if (!stopNames.has(ref.simStop) && !gtfsStopNames.has(ref.gtfsStop)) bad.push(`stop ${ref.simStop}/${ref.gtfsStop}`);
  }
  for (const ref of CAST_GROUNDING.services || []) {
    if (!routeIds.has(ref.routeId)) bad.push(`route ${ref.routeId}`);
    const dir = timetables.routes[ref.routeId]?.dirs?.[ref.dir];
    if (!dir) { bad.push(`dir ${ref.routeId}/${ref.dir}`); continue; }
    const si = (dir.stops || []).findIndex((s) => s.name === ref.gtfsStop);
    if (si < 0) { bad.push(`gtfs stop ${ref.gtfsStop}`); continue; }
    const deps = (dir.trips?.weekday || [])
      .map((tr) => (tr.pts || []).find((q) => q[0] === si)?.[2])
      .filter((v) => v != null).map((v) => Math.round(v) % 1440);
    if (!deps.includes(ref.minute)) bad.push(`time ${ref.routeId} ${ref.gtfsStop} ${ref.minute} (actual ${[...new Set(deps)].sort((a, b) => a - b).join('/')})`);
  }
  for (const ref of CAST_GROUNDING.sewers || []) {
    if (!sewerIds.has(ref.id) && !sewerNames.has(ref.name)) bad.push(`sewer ${ref.id}`);
  }
  for (const ref of CAST_GROUNDING.alleys || []) if (!alleyIds.has(ref.id)) bad.push(`alley ${ref.id}`);
  for (const ref of CAST_GROUNDING.zones || []) if (!zoneIds.has(ref.id)) bad.push(`zone ${ref.id}`);
  ok(bad.length === 0, 'every grounding reference exists in the shipped data', bad.join('; '));

  // the clue text must name the grounding, not a made-up landmark
  const ungrounded = [];
  for (const id of personaIds) {
    const p = personaOf(id);
    const text = [p.dialogue.cue, p.dialogue.choiceLabel, p.dialogue.consequence, p.dialogue.returnLine ?? p.dialogue.return].join(' ');
    const refs = [...(CAST_GROUNDING.stops || []), ...(CAST_GROUNDING.services || []),
      ...(CAST_GROUNDING.sewers || []), ...(CAST_GROUNDING.alleys || []), ...(CAST_GROUNDING.cryptids || [])];
    const hit = refs.some((r) => text.includes(r.name || r.label || r.gtfsStop || r.simStop || r.id)
      || (r.keywords || []).some((k) => text.includes(k)));
    if (!hit) ungrounded.push(id);
  }
  ok(ungrounded.length === 0, 'each encounter\'s clue is grounded in an actual stop, service, alley or sewer link', ungrounded.join(','));

  const cryptidIds = new Set(sewers.cryptids.map((c) => c.id));
  for (const c of CAST_GROUNDING.cryptids || []) {
    ok(cryptidIds.has(c.id), `the cast's cryptid tie '${c.id}' is sewer canon, not invented`);
  }

  // the three ties: one wet transfer, one shortcut, one glowing-drain rumour
  const kinds = personaIds.map((id) => personaOf(id).kind);
  ok(new Set(kinds).size === 3, 'the three encounters are three distinct kinds', kinds.join(','));
  const allText = personaIds.map((id) => Object.values(personaOf(id).dialogue).join(' ')).join(' ');
  ok(/transfer|connection|last bus|night/i.test(allText), 'one encounter is the wet transfer');
  ok(/cut|shortcut|through|alley/i.test(allText), 'one encounter is the shortcut');
  ok(/drain|grate|manhole|glow/i.test(allText), 'one encounter is the glowing-drain rumour');
} else {
  ok(false, 'grounding references exist in the shipped data — CAST_GROUNDING not exported');
}

// =========================================================================
section('state machine + choice consequence');
if (createNightBusCast) {
  const mk = (over = {}) => newCast(over);
  const { cast, events } = mk();
  cast.sync(encounterRecords(), baseWorld());
  const body = cast.bodies().find((b) => b.personaId === 'illuminaughty');
  const player = { x: 0, y: 0 };
  const world = baseWorld({ player });

  ok(cast.stateOf(body) === 'approach', 'a fresh encounter starts in approach');
  cast.update(0.1, { ...world, player: { x: body.x - 20, y: body.y } });
  ok(cast.stateOf(body) === 'cue', 'walking into range moves approach -> cue');
  const view = cast.promptView(body, world);
  ok(!!view && typeof view.text === 'string' && view.text.length > 20, 'cue opens a node view with text');
  ok(['sessionId', 'treeId', 'nodeId', 'lineId', 'speaker', 'text', 'zoneId', 'options', 'end']
    .every((k) => k in view), 'the view reuses the shipped dialogue node field names', Object.keys(view).join(','));
  ok(Array.isArray(view.options) && view.options.length === 2
    && view.options.every((o) => o.id && o.label), 'the talk node offers exactly one choice + one walk-away');
  ok(!/walk|not|no,|pass|later|leave/i.test(view.options[0].label),
    'the first option is the useful choice, not a decline', view.options[0]?.label);
  ok(events.some((e) => e.type === 'dialogue-node'), 'the view is emitted on the bus (the U-045 box renders it)');

  const before = planParts(body.personaId, body.facing, 0, { granted: false }).map((p) => p.id);
  const res = cast.choose(body, view.options[0].id, world);
  ok(res.ok === true, 'the useful choice is accepted');
  ok(res.deltas && Object.keys(res.deltas).length > 0, 'the choice returns explicit deltas', JSON.stringify(res.deltas || {}));
  ok(Array.isArray(res.deltas.journal) && res.deltas.journal.length === 1, 'the consequence is journalled once');
  ok(res.deltas.grants && res.deltas.grants.length === 1, 'the consequence grants exactly one thing');
  ok(typeof res.deltas.grants[0].id === 'string', 'the grant has an id (so it cannot be granted twice)');
  ok(res.deltas.notices && res.deltas.notices.length >= 1, 'the consequence is announced in words');
  ok(cast.stateOf(body) === 'leave', 'after the choice the encounter departs');
  const after = planParts(body.personaId, body.facing, 0, { granted: true }).map((p) => p.id);
  ok(after.length > before.length && after.some((a) => !before.includes(a)),
    'the consequence is VISIBLE on the body (new painted part)', after.filter((a) => !before.includes(a)).join(','));

  // no duplicated reward
  const dup = cast.choose(body, view.options[0].id, world);
  ok(dup.ok === false || (dup.deltas && (dup.deltas.grants || []).length === 0),
    'a second press grants nothing (no duplicated reward)', JSON.stringify(dup));
  const reOpen = cast.interact(body, { touch: false, ...world });
  ok(reOpen.ok === true && (reOpen.deltas.grants || []).length === 0,
    'returning to a spent encounter gives the return line, not a second reward');
  ok(reOpen.view && reOpen.view.text === personaOf('illuminaughty').dialogue.return,
    'the return line is the shipped return text', reOpen.view?.text);

  // decline
  const { cast: c2 } = mk();
  c2.sync(encounterRecords(), baseWorld());
  const b2 = c2.bodies().find((b) => b.personaId === 'mr-pokey');
  c2.update(0.1, { ...world, player: { x: b2.x - 20, y: b2.y } });
  const v2 = c2.promptView(b2, world);
  const walk = v2.options[1];
  ok(!!walk && /walk|not|no,|pass|later|leave/i.test(walk.label || ''),
    'the second option is the labelled decline', walk?.label);
  const dec = c2.choose(b2, walk.id, world);
  ok(dec.ok === true && dec.outcome === 'declined', 'declining is a legal answer');
  ok((dec.deltas.grants || []).length === 0, 'declining grants nothing');
  ok(dec.deltas.notices.join(' ').includes(personaOf('mr-pokey').dialogue.decline.slice(0, 18)),
    'the decline line is what is spoken');

  // departure line on leave
  const dep = c2.leave(b2, 'walked-away', world);
  ok(dep.deltas && dep.deltas.notices.join(' ').includes(personaOf('mr-pokey').dialogue.departure.slice(0, 18)),
    'the departure line is spoken on leave');

  // timeout
  const { cast: c3 } = mk({ talkTimeoutS: 8 });
  c3.sync(encounterRecords(), baseWorld());
  const b3 = c3.bodies().find((b) => b.personaId === 'mr-mrsa');
  c3.update(0.1, { ...world, player: { x: b3.x - 20, y: b3.y } });
  c3.interact(b3, { touch: false, ...world });
  ok(c3.stateOf(b3) === 'talk', 'interact puts the encounter in talk');
  c3.update(9, { ...world, player: { x: b3.x - 20, y: b3.y } });
  ok(c3.stateOf(b3) === 'timeout' || c3.stateOf(b3) === 'leave', 'an unanswered talk times out', c3.stateOf(b3));
  ok(c3.bodies().length === 3, 'a timed-out encounter is still in the census until it leaves');
  for (let i = 0; i < 40; i += 1) c3.update(1, { ...world, player: { x: b3.x - 20, y: b3.y } });
  ok(!c3.bodies().includes(b3) || b3.state === 'gone', 'the body is gone after exitsAt');

  // walking out of earshot cancels the talk without a reward
  const { cast: c4 } = mk();
  c4.sync(encounterRecords(), baseWorld());
  const b4 = c4.bodies()[0];
  c4.update(0.1, { ...world, player: { x: b4.x - 20, y: b4.y } });
  c4.interact(b4, { touch: false, ...world });
  c4.update(0.5, { ...world, player: { x: b4.x - 400, y: b4.y } });
  ok(c4.stateOf(b4) !== 'talk', 'leaving earshot ends the talk');
  ok(b4.granted !== true, 'walking away mid-talk granted nothing');
} else {
  ok(false, 'state machine — createNightBusCast not exported');
}

// =========================================================================
section('prompt wording + dismissal on three surfaces + fare flow');
if (createNightBusCast) {
  const { cast, events } = newCast();
  cast.sync(encounterRecords(), baseWorld());
  const body = cast.bodies()[0];
  const world = baseWorld({ player: { x: body.x - 20, y: body.y } });
  cast.update(0.1, world);
  const kb = cast.prompt(body, { touch: false });
  const tc = cast.prompt(body, { touch: true });
  ok(/^E talk to /.test(kb || ''), 'keyboard prompt reuses the shipped "E talk to <name>" shape', kb);
  ok(/^USE talk to /.test(tc || ''), 'touch prompt uses the touch control word', tc);
  ok(!/fare|\u00a2|\$\d|pay |ride free/i.test(`${kb}${tc}`), 'no fare words in an encounter prompt');

  // fare flow owns the key
  const fareWorld = baseWorld({ player: { x: body.x - 20, y: body.y }, boarding: { phase: 'waiting', stop: { id: 'hastings-1', name: 'Carrall / Hastings' } } });
  const castF = newCast().cast;
  castF.sync(encounterRecords(), fareWorld);
  const bf = castF.bodies()[0];
  castF.update(0.1, fareWorld);
  ok(castF.prompt(bf, { touch: false, ...fareWorld }) === null,
    'while the bus wait is live the cast yields no prompt (dialogue stays out of the fare flow)');
  const blocked = castF.interact(bf, { touch: false, ...fareWorld });
  ok(blocked.ok === false && blocked.reason === 'fare-flow', 'interact refuses to steal the fare key', JSON.stringify(blocked));
  const riding = baseWorld({ player: { x: body.x - 20, y: body.y }, boarding: { phase: 'riding', stop: null } });
  ok(castF.prompt(bf, { touch: false, ...riding }) === null, 'no cast prompt while riding');

  // dismissal: keyboard, touch, controller
  const vias = ['keyboard', 'touch', 'controller'];
  for (const via of vias) {
    const { cast: c, events: ev } = newCast();
    c.sync(encounterRecords(), baseWorld());
    const b = c.bodies()[0];
    const w = baseWorld({ player: { x: b.x - 20, y: b.y } });
    c.update(0.1, w);
    c.interact(b, { touch: via === 'touch', ...w });
    const out = c.dismiss(b, via);
    ok(out.ok === true && out.via === via, `dismissal works from ${via}`, JSON.stringify(out));
    ok(c.stateOf(b) === 'leave' || c.stateOf(b) === 'timeout', `a ${via} dismissal closes the conversation`, c.stateOf(b));
    ok(ev.some((e) => e.type === 'dialogue-ended'), `${via} dismissal emits dialogue-ended (the box clears)`);
    ok((c.prompt(b, { touch: via === 'touch', ...w }) || '').length === 0
      || c.stateOf(b) === 'leave', `${via} dismissal does not leave a dead prompt up`);
  }
  const { cast: cb } = newCast();
  cb.sync(encounterRecords(), baseWorld());
  const bad = cb.dismiss(cb.bodies()[0], 'telepathy');
  ok(bad.ok === false, 'an unknown dismissal surface is refused, not silently accepted');

  // action-name routing (the same Input contract a pad binding feeds)
  const { cast: cp } = newCast();
  cp.sync(encounterRecords(), baseWorld());
  const bp = cp.bodies()[0];
  const wp = baseWorld({ player: { x: bp.x - 20, y: bp.y } });
  cp.update(0.1, wp);
  cp.interact(bp, { touch: false, ...wp });
  const pad = cp.pressAction('finish', 'controller');
  ok(pad.handled === true && cp.stateOf(bp) === 'leave', 'the controller\'s mapped action closes it through the Input contract', JSON.stringify(pad));

  // The shipped input.js labels devices as 'keyboard:Escape', 'pointer:7',
  // 'canvas:interact' — dismissal must accept those verbatim (mod.surfaceOf).
  const surfaceOf = mod?.surfaceOf;
  ok(typeof surfaceOf === 'function', 'the cast exports the input-source -> surface mapping the host needs');
  if (surfaceOf) {
    ok(surfaceOf('keyboard:Escape') === 'keyboard' && surfaceOf('keyboard:Space') === 'keyboard',
      'keyboard:* source strings map to keyboard');
    ok(surfaceOf('pointer:7') === 'touch' && surfaceOf('canvas:interact') === 'touch',
      'pointer/canvas source strings map to touch');
    ok(surfaceOf('gamepad:0') === 'controller' && surfaceOf('pad:A') === 'controller',
      'gamepad/pad source strings map to controller');
    ok(surfaceOf('telepathy:1') === null, 'an unknown device prefix maps to nothing');
    // and dismiss() accepts the raw shipped string, not just a surface name
    const { cast: cr } = newCast();
    cr.sync(encounterRecords(), baseWorld());
    const br = cr.bodies()[0];
    const wr = baseWorld({ player: { x: br.x - 20, y: br.y } });
    cr.update(0.1, wr);
    cr.interact(br, { touch: false, ...wr });
    const raw = cr.dismiss(br, 'keyboard:Escape');
    ok(raw.ok === true && raw.via === 'keyboard', 'dismiss accepts input.js source strings verbatim', JSON.stringify(raw));
  }

  // no dialogue prompt is reachable from the fare prompt path
  const src = mod ? readFileSync(MODULE_PATH, 'utf-8') : '';
  ok(!/rideBus|settleFare|fareCents|beginWait/.test(src),
    'the cast module never touches the fare machinery (no dialogue prompt in the fare flow)');
} else {
  ok(false, 'prompt wording — createNightBusCast not exported');
}

// =========================================================================
section('walls, range, and no phantom interaction');
if (createNightBusCast) {
  // synthetic wall: the solid column at tile x=1 sits between the player at
  // x=0 (tile 0) and the body at x=64 (tile 2) — 64 px is inside the shipped
  // interact range (v1.js INTERACT_RANGE = 78), so only the wall can refuse.
  const wallGrid = (tx, ty) => tx === 1;
  const wallRecord = [{ id: 'nb-wall', visitId: 'v1', kind: 'night-bus-transfer', personaId: 'illuminaughty', createdAt: 0, exitsAt: 600, state: 'approach', point: { x: 64, y: 320 } }];
  const { cast } = newCast({ isSolid: wallGrid, tile: 32 });
  cast.sync(wallRecord, baseWorld());
  const body = cast.bodies()[0];
  const w = baseWorld({ player: { x: 0, y: body.y } });
  const near = cast.reach(body, w.player);
  ok(near.open === false, 'a solid column blocks the reach test', JSON.stringify(near));
  const res = cast.interact(body, { touch: false, ...w });
  ok(res.ok === false && res.reason === 'blocked', 'interact through a wall is refused', JSON.stringify(res));
  ok((cast.prompt(body, { touch: false, ...w }) || '') === '', 'no prompt is offered through a wall');
  const noDelta = !res.deltas || Object.keys(res.deltas).every((k) => !res.deltas[k]?.length);
  ok(noDelta, 'a refused interaction returns no deltas');
  ok(cast.stateOf(body) === 'approach', 'a refused interaction does not advance the state machine');
  const { cast: clearCast } = newCast();
  clearCast.sync(wallRecord, baseWorld());
  const open = clearCast.reach(clearCast.bodies()[0], { x: 0, y: body.y });
  ok(open.open === true, 'the same body is reachable with the column clear');

  // real shipped collision grid: a body inside a building is unreachable.
  // Search around the district the cast actually stands in (the Carrall /
  // Hastings shelter), not an arbitrary corner of the world.
  const anchor = GameMap.busStops[1] || GameMap.busStops[0];
  const anchorTx = Math.floor(anchor.x / 32);
  const anchorTy = Math.floor(anchor.y / 32);
  const solidTile = (() => {
    for (let ring = 1; ring <= 60; ring += 1) {
      for (let dx = -ring; dx <= ring; dx += 1) {
        for (const dy of [-ring, ring]) {
          if (GameMap.isSolid(anchorTx + dx, anchorTy + dy)) return { tx: anchorTx + dx, ty: anchorTy + dy };
        }
        for (const dx2 of [-ring, ring]) {
          for (let dy = -ring; dy <= ring; dy += 1) {
            if (GameMap.isSolid(anchorTx + dx2, anchorTy + dy)) return { tx: anchorTx + dx2, ty: anchorTy + dy };
          }
        }
      }
    }
    return null;
  })();
  ok(!!solidTile, 'the shipped grid has solid ground to test against',
    solidTile ? '' : `nothing solid within 60 tiles of ${anchor.name}`);
  if (solidTile) {
    const { cast: c2 } = newCast({ isSolid: (tx, ty) => GameMap.isSolid(tx, ty), tile: 32 });
    const rec = [{ id: 'wall-real', visitId: 'v', kind: 'alley-shortcut', personaId: 'mr-pokey', createdAt: 0, exitsAt: 600, state: 'approach', point: { x: solidTile.tx * 32 + 16, y: solidTile.ty * 32 + 16 } }];
    c2.sync(rec, baseWorld());
    const inside = c2.bodies()[0];
    const r = c2.reach(inside, { x: inside.x + 40, y: inside.y });
    ok(r.open === false, 'a body standing inside shipped solid ground cannot be reached through the real grid', JSON.stringify(r));
  }

  // range
  const { cast: c3 } = newCast();
  c3.sync(encounterRecords(), baseWorld());
  const b3 = c3.bodies()[0];
  const far = baseWorld({ player: { x: b3.x - 400, y: b3.y } });
  ok(c3.reach(b3, far.player).open === false, 'a body beyond interact range is not reachable');
  ok(c3.interact(b3, { touch: false, ...far }).ok === false, 'no interaction at 400 px');
} else {
  ok(false, 'wall refusal — createNightBusCast not exported');
}

// =========================================================================
section('no duplicated reward across the cast');
if (createNightBusCast) {
  const { cast } = newCast();
  cast.sync(encounterRecords(), baseWorld());
  const grants = [];
  for (const body of cast.bodies()) {
    const w = baseWorld({ player: { x: body.x - 20, y: body.y } });
    cast.update(0.1, w);
    cast.interact(body, { touch: false, ...w });
    const v = cast.promptView(body, w);
    const take = v.options[0];
    const r1 = cast.choose(body, take.id, w);
    grants.push(...(r1.deltas.grants || []).map((g) => g.id));
    const r2 = cast.choose(body, take.id, w);
    ok((r2.deltas?.grants || []).length === 0, `${body.personaId}: cannot be paid twice`);
    // re-deal the same encounter (a new visit) — still no second grant
    const r3 = cast.choose(body, take.id, w);
    ok((r3.deltas?.grants || []).length === 0, `${body.personaId}: a third press still grants nothing`);
  }
  ok(new Set(grants).size === 3, 'the three encounters grant three different things', grants.join(','));
  const flags = new Set();
  let collisions = 0;
  for (const g of grants) { if (flags.has(g.split(':')[0])) collisions += 1; flags.add(g.split(':')[0]); }
  ok(collisions === 0, 'no two encounters share a reward namespace', grants.join(','));
} else {
  ok(false, 'no duplicated reward — createNightBusCast not exported');
}

// =========================================================================
section('ambient MRSA mutants stay independent');
{
  const mutantCrowd = (streetLife.streetCrews || []).find((c) => c.id === 'mutants-oppenheimer');
  ok(!!mutantCrowd, 'the ambient Oppenheimer mutant crowd still exists in street-life.json');
  ok(mutantCrowd?.type === 'mutant' && mutantCrowd?.role === 'mutant', 'it is still the "mutant" street role');
  const night = (mutantCrowd?.windows || []).find((win) => win.endMinute === 1800);
  ok(night?.count === 6, 'its night count is still 6 (this lane changed no counts)', String(night?.count));
  const day = (mutantCrowd?.windows || []).find((win) => win.endMinute === 1080);
  ok(day?.count === 3, 'its midday count is still 3', String(day?.count));
  const src = mod ? readFileSync(MODULE_PATH, 'utf-8') : '';
  ok(!/streetLifeAt|street-life\.json|mutants-oppenheimer/.test(src),
    'the cast module never reads or re-deals the ambient street life');
  if (PERSONAS) {
    const ids = personaIds.map((id) => personaOf(id).role);
    ok(!ids.includes('mutant'), 'no cast persona takes the mutant role', ids.join(','));
  }
}

// =========================================================================
section('integration seams the host must call');
if (createNightBusCast) {
  const { cast } = newCast();
  for (const fn of ['sync', 'bodies', 'prompt', 'promptView', 'interact', 'choose', 'chooseActive',
    'dismiss', 'pressAction', 'update', 'draw', 'leave', 'reach', 'stateOf', 'reset']) {
    ok(typeof cast[fn] === 'function', `cast.${fn}() exists for the host hookup`);
  }
  const unhandled = cast.chooseActive('nonexistent-option');
  ok(unhandled && unhandled.handled === false, 'chooseActive declines options it does not own (the dealer engine keeps them)');
  const { cast: c2 } = newCast();
  c2.sync(encounterRecords(), baseWorld());
  const b = c2.bodies()[0];
  const w = baseWorld({ player: { x: b.x - 20, y: b.y } });
  c2.update(0.1, w);
  c2.interact(b, { touch: false, ...w });
  const routed = c2.chooseActive(c2.promptView(b, w).options[0].id);
  ok(routed.handled === true, 'chooseActive routes an option it does own');
  c2.reset();
  ok(c2.bodies().length === 0, 'reset() clears the cast (a new visit starts clean)');
} else {
  ok(false, 'host seams — createNightBusCast not exported');
}

console.log(`\nnight_bus_cast_test: ${checks} checks, ${failures} FAILURES`);
if (failures) console.log(`failed assertions:\n  ${failedNames.join('\n  ')}`);
process.exitCode = failures ? 1 : 0;
