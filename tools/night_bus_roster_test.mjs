// NIGHT BUS ROSTER GUARD — lane B of the NightBus build.
//
// What this pins down, in the words of the brief it was written from:
//   "Rotate Mr MRSA, Mr Pokey and the Illuminaughty on accepted visits. Use a
//    seeded bag without immediate repeats, with weather influencing order.
//    Guarantee every available kind a turn. No per-frame rolls. Default one
//    special per arrival, two active per visible block. Saturation must not
//    burn the next name. Place on a walkable pavement exit beside the actual
//    stop, outside collisions and boarding space. No viable exit means defer
//    then expire. Give approach, cue, talk, leave and timeout real states.
//    Persist minimal bounded state to prevent reload farming. Keep ambient
//    MRSA mutants at Oppenheimer/Piss Alley and sewer cultists independent.
//    No new combat rules."
//
// The roster is a pure reducer over bus arrivals, so the fixture feeds visits
// (the shared build-contract shape) instead of booting the world. The DOM and
// canvas stubs are the shape used by tools/sprite_scale_test.mjs — client/js/
// map.js touches document/localStorage at import time and this suite reads the
// real Map singleton for the placement checks.
//
// Canon: 32 px per metre (docs/WORLD-SCALE.md). Run: node tools/night_bus_roster_test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ------------------------------------------------- DOM / canvas stubs (shared)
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
Object.defineProperty(globalThis, 'navigator', {
  value: { userAgent: 'night-bus-roster-test', maxTouchPoints: 0 }, configurable: true,
});
let fetchCalls = 0;
globalThis.fetch = async () => { fetchCalls += 1; return { ok: false, status: 404, json: async () => ({}), text: async () => '' }; };
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

// --------------------------------------------------------------- module under test
let R = null;
let MODULE_ERR = null;
let CITY = null;
let MAP_ERR = null;
try {
  R = await import('../client/js/systems/night-bus-roster.js');
} catch (err) { MODULE_ERR = err; }
if (R) {
  try {
    CITY = (await import('../client/js/map.js')).Map;
  } catch (err) { MAP_ERR = err; }
}

let checks = 0;
let failures = 0;
function check(name, fn) {
  checks += 1;
  if (MODULE_ERR) {
    failures += 1;
    console.log(`FAIL ${name} — module under test unavailable: ${MODULE_ERR.code || MODULE_ERR.name} ${String(MODULE_ERR.message).split('\n')[0]}`);
    return;
  }
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failures += 1;
    console.log(`FAIL ${name} — ${String(err.message).split('\n').slice(0, 3).join(' | ')}`);
  }
}
function requireMap() {
  if (MAP_ERR || !CITY) throw new Error(`client/js/map.js unavailable: ${MAP_ERR ? MAP_ERR.code || MAP_ERR.name : 'no Map export'}`);
}

const SRC = (() => {
  try { return readFileSync(join(ROOT, 'client/js/systems/night-bus-roster.js'), 'utf8'); }
  catch { return null; }
})();

// -------------------------------------------------------------------- fixtures
const BASE_MS = Date.UTC(2026, 11, 30, 10, 0);   // 02:00 Vancouver — a night bus
const CLEAR = { condition: 'clear', raining: false };
const STORM = { effects: { condition: 'storm' }, weatherPhase: 'night' };
const OPEN = { maxActiveTotal: 99, maxActivePerBlock: 99, maxActiveInView: 99 };

const SYNTH_STOPS = [
  { id: 'probe-a', x: 150000, y: 137206 },
  { id: 'probe-b', x: 160000, y: 137206 },
  { id: 'probe-c', x: 170000, y: 137206 },
];

// Open pavement: everything walkable, one named block per stop, real scale.
function openGround(stops, opts = {}) {
  const names = stops.map((s, i) => (opts.sameBlock ? opts.sameBlock : s.block || ['Gasown', 'Yaletown', 'West End'][i % 3]));
  let probeCalls = 0;
  const radius = opts.blockRadius || 3_000;
  return {
    probeCalls: () => probeCalls,
    stops,
    pixelsPerMeter: opts.pixelsPerMeter || 32,
    stopById: (id) => stops.find((s) => s.id === id) || null,
    walkable: (x, y) => { probeCalls += 1; return Number.isFinite(x) && Number.isFinite(y); },
    blockOf: (x, y) => {
      for (let i = 0; i < stops.length; i += 1) {
        if (Math.hypot(x - stops[i].x, y - stops[i].y) <= radius) return names[i];
      }
      return null;
    },
    blockOfStop: (i) => names[i],
  };
}

// The shared build-contract visit, frozen so any write from inside the roster
// throws instead of quietly corrupting the host's record.
function visitAt(i, stop, atMs, shape = {}) {
  return Object.freeze({
    day: shape.day ?? 3,
    route: shape.route ?? 'night-bus',
    direction: shape.direction ?? (i % 2 === 0 ? 1 : -1),
    vehicle: shape.vehicle ?? 'bus-440',
    trip: shape.trip ?? `nb-${i}`,
    stop: stop.id,
    ordinal: shape.ordinal ?? (i % 4),
    atMs,
    point: Object.freeze({ x: stop.x, y: stop.y }),
  });
}
const visitIdOf = (v) => `${v.trip}|${v.stop}|${v.ordinal}`;

function mk(opts = {}) { return R.createNightBusRoster(opts); }
function synth(i) { return SYNTH_STOPS[i % SYNTH_STOPS.length]; }

// systems/save.js's storage adapter is replay.js's defaultStorage shape:
// { get(k) -> string|null, set(k, v), remove(k) }, string values.
function memStorage() {
  const store = new Map();
  return {
    store,
    get: (k) => (store.has(k) ? store.get(k) : null),
    set: (k, v) => { store.set(k, String(v)); },
    remove: (k) => { store.delete(k); },
  };
}

// A night of arrivals, each settled to the end of its own life so the run is
// about the queue and the caps, not about leftover actives.
function run(roster, opts = {}) {
  const {
    n = 20, stops = SYNTH_STOPS, weather = CLEAR, start = BASE_MS, ctx = {},
    stopOf = (i) => stops[i % stops.length], tripPrefix = 'nb', ordinalOf = (i) => i % 4, stepMs = 120_000,
  } = opts;
  const arrivals = [];
  const accepted = [];
  const refusals = [];
  const started = [];
  const ended = [];
  const expired = [];
  let t = start;
  for (let i = 0; i < n; i += 1) {
    const stop = stopOf(i);
    const at = start + i * stepMs;
    const v = visitAt(i, stop, at, { trip: `${tripPrefix}-${i}`, ordinal: ordinalOf(i) });
    const out = roster.accept(v, { nowMs: at, weather, ...ctx });
    arrivals.push({ visit: v, out });
    if (out.accepted) accepted.push(out); else refusals.push(out.refusal.code);
    const target = at + 60_000;
    const d = roster.step(target - t, { nowMs: target, ...ctx });
    t = target;
    started.push(...d.started);
    ended.push(...d.ended);
    expired.push(...d.expired);
  }
  return {
    arrivals, accepted, refusals, started, ended, expired,
    seq: accepted.map((a) => a.drew.kind),
    invariants: () => ({ draws: roster.stats().draws, active: roster.active().length }),
  };
}

// ------------------------------------------------------------------ the checks
check('kind ids are the three named specials', () => {
  assert.deepEqual([...R.NIGHT_BUS_KIND_IDS], ['mr-mrsa', 'mr-pokey', 'illuminaughty']);
  assert.ok(Object.isFrozen(R.NIGHT_BUS_KIND_IDS), 'the kind list is mutable');
  assert.ok(Object.isFrozen(R.NIGHT_BUS_KINDS), 'the kind table is mutable');
  assert.deepEqual(R.NIGHT_BUS_KINDS.map((k) => k.kind), [...R.NIGHT_BUS_KIND_IDS]);
  assert.deepEqual(
    R.NIGHT_BUS_KINDS.map((k) => k.name),
    ['Mr MRSA', 'Mr Pokey', 'Illuminaughty'],
    'the display names drifted from the brief',
  );
  for (const spec of R.NIGHT_BUS_KINDS) {
    assert.ok(Object.isFrozen(spec), `${spec.kind} record is mutable`);
    assert.ok(typeof spec.look === 'string' && spec.look.length > 40, `${spec.kind} has no look note`);
    assert.ok(Array.isArray(spec.vectorDetail) && spec.vectorDetail.length, `${spec.kind} has no vector detail`);
    assert.ok(Array.isArray(spec.because) && spec.because.length, `${spec.kind} has no because-lines`);
  }
  assert.deepEqual([...R.NIGHT_BUS_STATES], ['approach', 'cue', 'talk', 'leave', 'timeout']);
});

check('the kind table cites real shipped art and claims no tinfoil asset', () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, 'client/assets/drive/generated-art.json'), 'utf8'));
  const names = new Set((manifest.entries || []).map((e) => e.name));
  assert.ok(names.size > 100, 'the art manifest did not parse into entries');
  for (const spec of R.NIGHT_BUS_KINDS) {
    assert.ok(Array.isArray(spec.artRefs) && spec.artRefs.length, `${spec.kind} cites no art at all`);
    for (const ref of spec.artRefs) {
      const label = `${ref.file || ref.name}`;
      if (ref.file) {
        assert.ok(ref.file.endsWith('.png'), `${spec.kind} cites a non-PNG ${ref.file}`);
        assert.ok(existsSync(join(ROOT, ref.file)), `${spec.kind} cites a missing file ${ref.file}`);
      } else {
        assert.ok(names.has(ref.name), `${spec.kind} cites ${ref.name}, absent from client/assets/drive/generated-art.json`);
      }
      assert.ok(/.w/.test(String(ref.why || '')) && ref.why.length > 8, `${label} is cited without a reason`);
      assert.ok(
        !/tinfoil/i.test(`${label} ${ref.why || ''}`),
        `${spec.kind} cites "${label}" as tinfoil art — no tinfoil asset exists in the corpus`,
      );
    }
  }
  const ill = R.NIGHT_BUS_KINDS.find((k) => k.kind === 'illuminaughty');
  assert.match(ill.artRefs.map((r) => r.file || r.name).join(' '), /pig-powers\.png/, 'Illuminaughty is not based on the Inbro Society Pig');
  assert.match(ill.artRefs.map((r) => r.why).join(' '), /white hair/i, 'the pig reference lost the white hair / red eyes direction');
  assert.match(ill.because.join(' '), /enemy_chauv_lizard/, 'the misleading enemy_chauv_lizard_* name is not recorded');
  assert.match(ill.because.join(' '), /tinfoil art exists nowhere/i, 'the tinfoil gap is not recorded');
  assert.match(ill.vectorDetail.join(' '), /drawn detail/i, 'the tinfoil is not marked as drawn vector detail');
  const pokey = R.NIGHT_BUS_KINDS.find((k) => k.kind === 'mr-pokey');
  assert.match(pokey.artRefs.map((r) => `${r.file || r.name} ${r.why}`).join(' '), /hobo-warmage-concept\.png/, 'Mr Pokey is not built from the Warmage cart of orbs');
});

check('the roster kinds are not the ambient mutant role or the sewer cultists', () => {
  for (const spec of R.NIGHT_BUS_KINDS) {
    assert.equal(spec.type, 'special', `${spec.kind} is typed ${spec.type} — it must not join the ambient roles`);
    assert.notEqual(spec.type, 'mutant');
    assert.notEqual(spec.type, 'cryptid');
  }
});

check('no immediate repeat across a long seeded run', () => {
  for (const seed of ['a1', 'a2', 'a3', 'rain', 'no-repeat']) {
    const r = mk({ seed, ground: openGround(SYNTH_STOPS) });
    const { seq } = run(r, { n: 400, ctx: OPEN });
    assert.equal(seq.length, 400, `${seed}: only ${seq.length} specials came off the bus`);
    for (let i = 1; i < seq.length; i += 1) {
      assert.notEqual(seq[i], seq[i - 1], `${seed} repeated ${seq[i]} back to back at turn ${i}`);
    }
  }
});

check('every available kind gets a turn — exactly once per bag pass', () => {
  const r = mk({ seed: 'fair', ground: openGround(SYNTH_STOPS) });
  const { seq } = run(r, { n: 399, ctx: OPEN });
  assert.equal(seq.length, 399);
  assert.equal(seq.length % 3, 0);
  for (let i = 0; i < seq.length; i += 3) {
    const pass = seq.slice(i, i + 3);
    assert.equal(new Set(pass).size, 3, `pass ${i / 3} was ${pass.join(',')} — a kind was dealt twice or not at all`);
  }
  const counts = r.stats().counts;
  const values = R.NIGHT_BUS_KIND_IDS.map((k) => counts[k]);
  assert.ok(Math.max(...values) - Math.min(...values) <= 1, `counts drifted: ${JSON.stringify(counts)}`);
});

check('no kind is starved — bounded gap between its turns', () => {
  const r = mk({ seed: 'starve', ground: openGround(SYNTH_STOPS) });
  const { seq } = run(r, { n: 300, ctx: OPEN });
  const limit = 2 * R.NIGHT_BUS_KIND_IDS.length - 1;   // shuffle-bag bound
  for (const kind of R.NIGHT_BUS_KIND_IDS) {
    const at = [];
    seq.forEach((k, i) => { if (k === kind) at.push(i); });
    assert.ok(at.length >= 90, `${kind} got ${at.length} turns in 300`);
    let worst = 0;
    for (let i = 1; i < at.length; i += 1) worst = Math.max(worst, at[i] - at[i - 1]);
    assert.ok(worst <= limit, `${kind} went ${worst} turns without a turn (bound ${limit})`);
  }
});

check('weather changes the order without changing the counts', () => {
  const dry = mk({ seed: 'wx', ground: openGround(SYNTH_STOPS) });
  const wet = mk({ seed: 'wx', ground: openGround(SYNTH_STOPS) });
  const a = run(dry, { n: 60, ctx: OPEN, weather: CLEAR }).seq;
  const b = run(wet, { n: 60, ctx: OPEN, weather: STORM }).seq;
  assert.notDeepEqual(a, b, 'clear and storm dealt the same order — weather is not in the bag');
  assert.deepEqual([...a].sort(), [...b].sort(), 'weather changed the counts, not just the order');
  const other = mk({ seed: 'different-seed', ground: openGround(SYNTH_STOPS) });
  const c = run(other, { n: 60, ctx: OPEN, weather: CLEAR }).seq;
  assert.notDeepEqual(a, c, 'the seed is not in the bag either');
});

check('weather regime normalizes every shape the host can hold', () => {
  assert.equal(R.weatherRegimeOf(undefined).regime, 'none');
  assert.equal(R.weatherRegimeOf(null).raining, false);
  assert.equal(R.weatherRegimeOf({ condition: 'rain' }).regime, 'rain');
  assert.equal(R.weatherRegimeOf({ condition: 'rain' }).raining, true);
  assert.equal(R.weatherRegimeOf({ condition: 'clear' }).raining, false);
  assert.equal(R.weatherRegimeOf({ raining: true }).regime, 'wet');
  assert.equal(R.weatherRegimeOf({ effects: { condition: 'drizzle' } }).regime, 'drizzle');
  assert.equal(R.weatherRegimeOf({ effects: { raining: true } }).raining, true);
  assert.equal(R.weatherRegimeOf({ weatherPhase: 'storm' }).regime, 'storm');
  const r = mk({ seed: 'wxshape', ground: openGround(SYNTH_STOPS) });
  const a = run(mk({ seed: 'wxshape', ground: openGround(SYNTH_STOPS) }), { n: 24, ctx: OPEN, weather: CLEAR }).seq;
  const b = run(r, { n: 24, ctx: OPEN, weather: { effects: {}, weatherPhase: 'clear' } }).seq;
  assert.deepEqual(a, b, 'an effects-shaped snapshot reordered the bag');
});

check('an unavailable kind is never drawn and gets its turn when it returns', () => {
  const r = mk({ seed: 'avail', ground: openGround(SYNTH_STOPS) });
  const phases = [
    ['mr-mrsa', 'mr-pokey'],
    ['illuminaughty', 'mr-pokey'],
    [...R.NIGHT_BUS_KIND_IDS],
  ];
  const seq = [];
  for (let i = 0; i < 30; i += 1) {
    const at = BASE_MS + i * 120_000;
    const out = r.accept(visitAt(i, synth(i), at), {
      nowMs: at, weather: CLEAR, ...OPEN, available: phases[Math.floor(i / 10)],
    });
    assert.equal(out.accepted, true, `arrival ${i} refused: ${out.refusal && out.refusal.code}`);
    seq.push(out.drew.kind);
    r.step(60_000, { nowMs: at + 60_000, ...OPEN });
  }
  assert.ok(!seq.slice(0, 10).includes('illuminaughty'), 'an unavailable Illuminaughty came off the bus');
  assert.ok(!seq.slice(10, 20).includes('mr-mrsa'), 'an unavailable Mr MRSA came off the bus');
  assert.deepEqual([...new Set(seq.slice(20))].sort(), [...R.NIGHT_BUS_KIND_IDS].sort(), 'a returning kind never got its turn');
  for (let i = 1; i < seq.length; i += 1) assert.notEqual(seq[i], seq[i - 1], `immediate repeat at ${i}`);
});

check('one special per arrival', () => {
  const r = mk({ seed: 'per-arrival', ground: openGround(SYNTH_STOPS) });
  const out = run(r, { n: 14, ctx: OPEN });
  assert.equal(out.accepted.length, 14);
  assert.equal(out.started.length, 0, 'nothing should appear at the wrong clock time');
  assert.equal(out.accepted.filter((a) => a.drew && a.encounter).length, 14, 'an arrival drew without an encounter');
  for (const a of out.accepted) assert.equal(a.encounter.kind, a.drew.kind, 'the encounter and the draw disagree');
  assert.equal(r.stats().draws, 14, `${r.stats().draws} names burned for 14 arrivals`);
  assert.equal(r.dials.specialsPerArrival, 1, 'the shipped default is not one special per arrival');
  assert.equal(r.dials.maxActivePerBlock, 2, 'the shipped default is not two active per block');
});

check('two active per block and the cap actually bites', () => {
  const stops = [0, 1, 2, 3, 4].map((i) => ({ id: `same-${i}`, x: 150000 + i * 4000, y: 137206 }));
  const ground = openGround(stops, { sameBlock: 'Gasown' });
  const r = mk({ seed: 'blockcap', ground, dials: { maxActiveTotal: 99, maxActiveInView: 99 } });
  const codes = [];
  for (let i = 0; i < 5; i += 1) {
    const at = BASE_MS + i * 1000;
    const out = r.accept(visitAt(i, stops[i], at), { nowMs: at, weather: CLEAR });
    if (!out.accepted) {
      codes.push(out.refusal.code);
      assert.equal(out.drew, null, `refusal ${out.refusal.code} still drew a name`);
    }
  }
  assert.equal(r.active().length, 2, `${r.active().length} specials stand in one block`);
  assert.deepEqual(codes, ['saturated-block', 'saturated-block', 'saturated-block']);
  assert.equal(r.stats().draws, 2, 'saturation burned names');
  assert.equal(r.active().every((e) => e.block === 'Gasown'), true);
});

check('the supplied view caps the visible block, off-screen ground keeps its ceiling', () => {
  const near = { id: 'near', x: 1000, y: 1000, block: 'Near' };
  const far = { id: 'far', x: 90000, y: 90000, block: 'Far' };
  const view = { x: 0, y: 0, width: 4000, height: 4000 };
  const inView = (e) => e.point.x >= view.x && e.point.x < view.x + view.width && e.point.y >= view.y && e.point.y < view.y + view.height;
  const r = mk({ seed: 'view', ground: openGround([near, far]), dials: { ...OPEN, maxActiveInView: 2, talkMs: 6_000_000 } });
  const codes = [];
  let peakInView = 0;
  let peakOff = 0;
  for (let i = 0; i < 12; i += 1) {
    const at = BASE_MS + i * 1000;
    const out = r.accept(visitAt(i, i < 6 ? far : near, at), { nowMs: at, weather: CLEAR, view });
    if (!out.accepted) codes.push(out.refusal.code);
    const live = r.active();
    peakInView = Math.max(peakInView, live.filter(inView).length);
    peakOff = Math.max(peakOff, live.filter((e) => !inView(e)).length);
  }
  assert.ok(codes.includes('saturated-view'), `the view never capped anything: ${codes.join(',')}`);
  assert.ok(peakInView <= 2, `${peakInView} specials were visible at once`);
  assert.ok(peakOff >= 3, `off-screen ground was capped at ${peakOff} — the view should not starve it`);
  // panning away must not smuggle extras past the block ceiling
  const pan = mk({ seed: 'pan', ground: openGround([far], { sameBlock: 'Far' }), dials: { maxActiveTotal: 99, maxActivePerBlock: 2, maxActiveInView: 99, talkMs: 6_000_000 } });
  const panCodes = [];
  for (let i = 0; i < 5; i += 1) {
    const at = BASE_MS + i * 1000;
    const out = pan.accept(visitAt(i, far, at), { nowMs: at, weather: CLEAR, view });
    if (!out.accepted) panCodes.push(out.refusal.code);
  }
  assert.equal(pan.active().length, 2, 'panning the camera away smuggled a third special into the block');
  assert.ok(panCodes.every((c) => c === 'saturated-block'), panCodes.join(','));
});

check('saturation does not burn the next name', () => {
  // A saturated block refuses the arrival and hands the NEXT accepted visit
  // precisely the name the refused one would have had.
  const alphas = [0, 1, 2, 3, 4, 5].map((i) => ({ id: `free-${i}`, x: 100000 + i * 20000, y: 137206 }));
  const packed = { id: 'packed', x: 900000, y: 137206 };
  const stops = [...alphas, packed];
  const dials = { maxActiveTotal: 99, maxActiveInView: 99, maxActivePerBlock: 2, talkMs: 6_000_000 };
  const held = mk({ seed: 'burn', ground: openGround(stops), dials });
  const acceptedVisits = [];
  const heldSeq = [];
  const codes = [];
  for (let i = 0; i < 12; i += 1) {
    const at = BASE_MS + i * 1000;
    const stop = i % 3 === 2 ? packed : alphas[Math.floor(i / 3)];
    const v = visitAt(i, stop, at);
    const out = held.accept(v, { nowMs: at, weather: CLEAR });
    if (out.accepted) {
      heldSeq.push(out.drew.kind);
      acceptedVisits.push({ v, at });
    } else {
      codes.push(out.refusal.code);
      assert.equal(out.drew, null, `saturation drew ${out.drew && out.drew.kind} anyway`);
    }
  }
  assert.ok(codes.length >= 2, `nothing saturated: ${codes.join(',')}`);
  assert.ok(codes.every((c) => c === 'saturated-block'), codes.join(','));
  // The same accepted arrivals, replayed with nothing saturated, must read the
  // same queue: a refusal is transparent to the bag.
  const control = mk({ seed: 'burn', ground: openGround(stops), dials: { ...dials, maxActivePerBlock: 99 } });
  const controlSeq = [];
  for (const { v, at } of acceptedVisits) {
    const out = control.accept(v, { nowMs: at, weather: CLEAR });
    assert.equal(out.accepted, true, `the control could not place its own arrival: ${out.refusal && out.refusal.code}`);
    controlSeq.push(out.drew.kind);
  }
  assert.deepEqual(heldSeq, controlSeq, 'saturation changed which name came off the bus next');
  // and directly: a refused arrival cannot move the cursor
  const cursorBefore = held.stats().bag.cursor;
  const drawsBefore = held.stats().draws;
  held.accept(visitAt(99, packed, BASE_MS + 99_000), { nowMs: BASE_MS + 99_000, weather: CLEAR });
  assert.equal(held.stats().bag.cursor, cursorBefore, 'a refused arrival advanced the bag');
  assert.equal(held.stats().draws, drawsBefore, 'a refused arrival drew a name');
});

check('placement stands on walkable pavement beside the actual stop', () => {
  const stops = SYNTH_STOPS;
  const ground = openGround(stops);
  const r = mk({ seed: 'place', ground });
  const keepout = r.dials.boardingKeepoutM;
  const ppm = ground.pixelsPerMeter;
  assert.equal(ppm, 32, 'the probe lost the 32 px/m canon');
  const callsBefore = ground.probeCalls();
  for (let i = 0; i < 6; i += 1) {
    const stop = stops[i % stops.length];
    const at = BASE_MS + i * 120_000;
    const out = r.accept(visitAt(i, stop, at), { nowMs: at, weather: CLEAR });
    assert.equal(out.accepted, true, `arrival ${i} could not be placed`);
    const p = out.encounter.point;
    assert.equal(ground.walkable(p.x, p.y), true, 'the special does not stand on walkable pavement');
    const dM = Math.hypot(p.x - stop.x, p.y - stop.y) / ppm;
    assert.ok(dM >= keepout - 0.1, `${dM.toFixed(2)} m from the stop — inside the boarding space`);
    assert.ok(dM <= r.dials.exitMaxM + 0.1, `${dM.toFixed(2)} m from the stop — not beside it any more`);
    assert.ok(out.encounter.block, 'the encounter does not know its block');
    r.step(60_000, { nowMs: at + 60_000 });
  }
  assert.ok(ground.probeCalls() > callsBefore, 'the ground was never consulted');
  // A sealed stop never gets a body standing in the roadway instead.
  const sealed = {
    stops: [{ id: 'sealed', x: 150000, y: 137206 }],
    pixelsPerMeter: 32,
    stopById: (id) => (id === 'sealed' ? { id, x: 150000, y: 137206 } : null),
    walkable: () => false,
    blockOf: () => 'Sealed',
  };
  const out = mk({ seed: 'sealed', ground: sealed }).accept(visitAt(0, { id: 'sealed', x: 150000, y: 137206 }, BASE_MS), { nowMs: BASE_MS, weather: CLEAR });
  assert.equal(out.accepted, false, 'a body was placed on unwalkable ground');
  assert.equal(out.refusal.code, 'no-exit');
});

check('every bus stop on the real map has a pavement exit beside it', () => {
  requireMap();
  const probe = R.createMapGroundProbe(CITY);
  assert.equal(probe.pixelsPerMeter, 32, 'the map probe lost the 32 px/m canon');
  assert.ok(probe.stops.length >= 5, `only ${probe.stops.length} bus stops resolved`);
  const r = mk({ seed: 'realkind', ground: probe, dials: { maxActiveTotal: 99, maxActivePerBlock: 99 } });
  const blocks = new Set();
  let placed = 0;
  for (let i = 0; i < probe.stops.length * 3; i += 1) {
    const stop = probe.stops[i % probe.stops.length];
    const at = BASE_MS + i * 60_000;
    const out = r.accept(visitAt(i, stop, at), { nowMs: at, weather: CLEAR });
    if (!out.accepted) assert.fail(`${stop.id} visit ${i}: ${out.refusal.code} — ${out.refusal.because[0]}`);
    const p = out.encounter.point;
    assert.equal(probe.walkable(p.x, p.y), true, `${stop.id}: a special stands inside a wall or a lane at ${p.x},${p.y}`);
    const dM = Math.hypot(p.x - stop.x, p.y - stop.y) / probe.pixelsPerMeter;
    assert.ok(dM >= 4, `${stop.id}: ${dM.toFixed(2)} m from the stop — inside the boarding space`);
    assert.ok(dM <= 14.5, `${stop.id}: ${dM.toFixed(2)} m from the stop — not beside it`);
    assert.ok(out.encounter.block, `${stop.id} has no block of record`);
    blocks.add(out.encounter.block);
    const step = r.step(60_000, { nowMs: at + 60_000 });
    assert.equal(step.ended.length, 1, 'the previous special did not leave');
    placed += 1;
  }
  assert.equal(placed, probe.stops.length * 3);
  assert.ok(blocks.size >= 3, `only ${blocks.size} blocks reported`);
});

check('placement is seeded per visit and never re-rolled', () => {
  const ground = openGround(SYNTH_STOPS);
  const a = mk({ seed: 'exit', ground });
  const b = mk({ seed: 'exit', ground });
  const visit = (i) => visitAt(i, SYNTH_STOPS[0], BASE_MS + i * 1000);
  const first = a.accept(visit(0), { nowMs: BASE_MS, weather: CLEAR });
  assert.equal(first.accepted, true);
  const second = b.accept(visit(0), { nowMs: BASE_MS, weather: CLEAR });
  assert.deepEqual(second.encounter.point, first.encounter.point, 'the same visit landed somewhere else on a fresh roster');
  assert.equal(second.encounter.kind, first.encounter.kind);
  // re-asking about the same visit is refused as a duplicate, not re-placed
  const again = a.accept(visit(0), { nowMs: BASE_MS + 500, weather: CLEAR });
  assert.equal(again.accepted, false);
  assert.equal(again.refusal.code, 'duplicate');
  // 200 distinct visits at one stop all land on distinct pavement
  const seen = new Set();
  let maxProbePerVisit = 0;
  for (let i = 0; i < 200; i += 1) {
    const at = BASE_MS + i * 120_000;
    const before = ground.probeCalls();
    const out = a.accept(visitAt(i, SYNTH_STOPS[0], at), { nowMs: at, weather: CLEAR });
    const calls = ground.probeCalls() - before;
    if (out.accepted) maxProbePerVisit = Math.max(maxProbePerVisit, calls);
    if (out.accepted) seen.add(`${out.encounter.point.x},${out.encounter.point.y}`);
    a.step(60_000, { nowMs: at + 60_000 });
  }
  assert.ok(seen.size >= 12, `only ${seen.size} distinct exits used — the search collapsed onto one bearing`);
  assert.ok(maxProbePerVisit < 2000, `one arrival asked the ground ${maxProbePerVisit} times — that is a per-frame roll in disguise`);
});

check('no viable exit defers, retries, and expires without burning a name', () => {
  const stop = { id: 'sealed', x: 150000, y: 137206 };
  const ground = {
    stops: [stop], pixelsPerMeter: 32,
    stopById: (id) => (id === stop.id ? stop : null),
    walkable: () => false, blockOf: () => 'Sealed',
  };
  const r = mk({ seed: 'defer', ground });
  const out = r.accept(visitAt(0, stop, BASE_MS), { nowMs: BASE_MS, weather: CLEAR });
  assert.equal(out.accepted, false);
  assert.equal(out.refusal.code, 'no-exit');
  assert.ok(out.deferred, 'the arrival was dropped instead of kept pending');
  assert.equal(r.stats().draws, 0, 'an unplaceable arrival burned a name');
  assert.equal(r.active().length, 0);
  assert.equal(r.deferred().length, 1);
  for (let k = 1; k <= 12; k += 1) {
    const d = r.step(5_000, { nowMs: BASE_MS + k * 5_000 });
    assert.equal(d.expired.length, 0, 'the deferral expired inside its own ttl');
    assert.equal(d.started.length, 0, 'a special appeared on ground that never opened');
  }
  assert.equal(r.deferred().length, 1, 'the pending arrival vanished before its ttl');
  assert.equal(r.deferred()[0].attempts >= 3, true, `only ${r.deferred()[0].attempts} retries while the ground stayed closed`);
  const dup = r.accept(visitAt(0, stop, BASE_MS + 3_000), { nowMs: BASE_MS + 3_000, weather: CLEAR });
  assert.equal(dup.refusal.code, 'deferred', 'the same arrival queued twice');
  const expiry = r.step(90_000, { nowMs: BASE_MS + 95_000 });
  assert.equal(expiry.expired.length, 1);
  assert.equal(expiry.expired[0].reason, 'no-exit');
  assert.equal(expiry.expired[0].visitId, visitIdOf(visitAt(0, stop, BASE_MS)));
  assert.equal(expiry.expired[0].attempts >= 3, true);
  assert.equal(r.deferred().length, 0);
  assert.equal(r.stats().draws, 0, 'a deferred-then-expired arrival burned a name');
  assert.equal(r.stats().expired, 1);
});

check('a deferral walks off the bus the moment the ground opens, with the owed name', () => {
  const stop = { id: 'opens', x: 200000, y: 137206 };
  let open = false;
  const ground = {
    stops: [stop], pixelsPerMeter: 32,
    stopById: (id) => (id === stop.id ? stop : null),
    walkable: () => open, blockOf: () => 'Opening',
  };
  const control = mk({ seed: 'owed', ground: openGround(SYNTH_STOPS) });
  const owed = control.accept(visitAt(0, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR }).drew.kind;
  assert.ok(owed, 'the control run drew nothing');
  const r = mk({ seed: 'owed', ground });
  const first = r.accept(visitAt(0, stop, BASE_MS), { nowMs: BASE_MS, weather: CLEAR });
  assert.equal(first.accepted, false);
  assert.equal(r.stats().draws, 0, 'the deferral drew early — the owed name is already spent');
  r.step(5_000, { nowMs: BASE_MS + 5_000, weather: CLEAR });
  assert.equal(r.active().length, 0, 'the special appeared while the ground was still closed');
  open = true;
  const d = r.step(5_000, { nowMs: BASE_MS + 10_000, weather: CLEAR });
  assert.equal(d.started.length, 1, 'the pending arrival never walked off the bus');
  assert.equal(d.started[0].kind, owed, `it came off as ${d.started[0].kind}, the bag owed ${owed}`);
  assert.equal(r.stats().draws, 1);
  assert.equal(r.deferred().length, 0);
});

check('approach, cue, talk, leave and timeout are real states', () => {
  const dials = { maxActiveTotal: 99, approachMs: 1_000, cueMs: 1_000, talkMs: 3_000, leaveMs: 500, timeoutMs: 700 };
  const timeline = (roster, enc, engageAt) => {
    const out = [];
    for (let k = 1; k <= 30; k += 1) {
      const at = BASE_MS + k * 250;
      if (engageAt !== null && at >= engageAt) {
        const res = roster.contact(enc.id, { nowMs: at });
        for (const a of (res ? res.advanced : [])) out.push(a.to);
        engageAt = null;
      }
      const d = roster.step(250, { nowMs: at });
      for (const a of d.advanced) out.push(a.to);
      for (const e of d.ended) out.push(`end:${e.reason}`);
    }
    return out;
  };
  const seen = new Set();
  for (let i = 0; i < 12; i += 1) {
    const r = mk({ seed: `states-${i}`, ground: openGround(SYNTH_STOPS), dials });
    const out = r.accept(visitAt(0, synth(i), BASE_MS), { nowMs: BASE_MS, weather: CLEAR });
    assert.equal(out.accepted, true);
    assert.equal(out.encounter.state, 'approach', 'an arrival does not start by approaching');
    for (const s of R.NIGHT_BUS_STATES) seen.add(s);
    const talk = r.active()[0];
    assert.equal(talk.state, 'approach');
    assert.equal(talk.talkedAtMs, null);
    if (i % 2 === 0) {
      const t = timeline(r, out.encounter, null);
      assert.deepEqual(t, ['cue', 'talk', 'timeout', 'end:timeout'], `untalked run ${i} went ${t.join('→')}`);
    } else {
      const t = timeline(r, out.encounter, BASE_MS + 1_500);
      assert.deepEqual(t, ['cue', 'talk', 'leave', 'end:left'], `talked run ${i} went ${t.join('→')}`);
    }
    assert.equal(r.active().length, 0, 'the special never left the block');
    assert.equal(r.step(120_000, { nowMs: BASE_MS + 400_000 }).ended.length, 0);
  }
  assert.deepEqual([...seen].sort(), [...R.NIGHT_BUS_STATES].sort());
  // exitsAt is the host's promise and moves with the fork
  const a = mk({ seed: 'exits', ground: openGround(SYNTH_STOPS), dials });
  const ea = a.accept(visitAt(0, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR }).encounter;
  assert.equal(ea.exitsAt, BASE_MS + 1_000 + 1_000 + 3_000 + 500);
  a.contact(ea.id, { nowMs: BASE_MS + 1_200 });
  a.step(500, { nowMs: BASE_MS + 1_500 });
  const left = a.step(6_000, { nowMs: BASE_MS + 7_500 }).ended[0];
  assert.equal(left.reason, 'left');
  assert.equal(left.encounter.exitsAt, BASE_MS + 1_200 + 3_000 + 500, 'exitsAt did not follow the leave fork');
  const b = mk({ seed: 'exits', ground: openGround(SYNTH_STOPS), dials });
  b.accept(visitAt(0, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR });
  const firstStep = b.step(3_000, { nowMs: BASE_MS + 3_000 });
  assert.equal(firstStep.ended.length, 0, 'the special gave up before its talk window closed');
  const gone = b.step(4_000, { nowMs: BASE_MS + 7_000 }).ended[0];
  assert.equal(gone.reason, 'timeout');
  assert.equal(gone.encounter.exitsAt, BASE_MS + 1_000 + 1_000 + 3_000 + 700, 'exitsAt did not follow the timeout fork');
});

check('contact opens talk early and stamps the encounter', () => {
  const dials = { maxActiveTotal: 99, approachMs: 1_000, cueMs: 1_000, talkMs: 3_000, leaveMs: 500, timeoutMs: 700 };
  const r = mk({ seed: 'contact', ground: openGround(SYNTH_STOPS), dials });
  const enc = r.accept(visitAt(0, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR }).encounter;
  assert.equal(r.contact('no-such-id', { nowMs: BASE_MS }), null, 'contact invented an encounter');
  const hit = r.contact(enc.id, { nowMs: BASE_MS + 500 });
  assert.ok(hit, 'contact did not find the special standing on the pavement');
  assert.deepEqual(hit.advanced, [{ id: enc.id, from: 'approach', to: 'talk', atMs: BASE_MS + 500 }]);
  assert.equal(hit.encounter.state, 'talk');
  assert.equal(hit.encounter.talkedAtMs, BASE_MS + 500, 'the encounter does not record the conversation');
  const again = r.contact(enc.id, { nowMs: BASE_MS + 900 });
  assert.equal(again.encounter.talkedAtMs, BASE_MS + 500, 'a second contact moved the stamp');
  assert.deepEqual(again.advanced, [], 'the second contact re-ran the transition');
  // a talked special leaves instead of timing out
  r.step(6_000, { nowMs: BASE_MS + 7_000 });
  assert.equal(r.active().length, 0);
});

check('the reducer is render-rate independent', () => {
  const dials = { maxActiveTotal: 99, approachMs: 1_000, cueMs: 1_000, talkMs: 3_000, leaveMs: 500, timeoutMs: 700 };
  const record = (steps, useClock) => {
    const r = mk({ seed: 'rate', ground: openGround(SYNTH_STOPS), dials });
    const out = r.accept(visitAt(0, SYNTH_STOPS[0], 0), useClock ? { nowMs: 0, weather: CLEAR } : { weather: CLEAR });
    assert.equal(out.accepted, true);
    const log = [['+', out.encounter.state]];
    let t = 0;
    for (const dt of steps) {
      t += dt;
      const d = useClock ? r.step(dt, { nowMs: t, weather: CLEAR }) : r.step(dt, { weather: CLEAR });
      for (const a of d.advanced) log.push([a.from, a.to, a.atMs]);
      for (const e of d.ended) log.push(['-', e.reason, e.encounter.exitsAt]);
    }
    return log;
  };
  const fine = record(Array.from({ length: 100 }, () => 100), true);
  const coarse = record(Array.from({ length: 10 }, () => 1_000), true);
  const chunky = record(Array.from({ length: 4 }, () => 2_500), true);
  const dtOnly = record(Array.from({ length: 100 }, () => 100), false);
  assert.deepEqual(coarse, fine, '100 ms frames disagree with 100 ms frames of 1 s each');
  assert.deepEqual(chunky, fine, 'a 2.5 s hitch changed the state machine');
  assert.deepEqual(dtOnly, fine, 'driving by dt alone disagrees with an absolute clock');
});

check('the reducer takes no rolls and no clock of its own', () => {
  assert.ok(SRC !== null, 'cannot read the module source');
  const banned = ['Math.random', 'Date.now', 'performance.now', 'setTimeout', 'setInterval', 'requestAnimationFrame'];
  for (const token of banned) assert.ok(!SRC.includes(token), `the roster reads ${token}`);
  assert.ok(!/new Date\(\s*\)/.test(SRC), 'the roster reads the wall clock with new Date()');
  const r = mk({ seed: 'rolls', ground: openGround(SYNTH_STOPS) });
  const seq = run(r, { n: 12, ctx: OPEN }).seq;
  const draws = r.stats().draws;
  const last = r.lastDraw().kind;
  for (let k = 0; k < 1_000; k += 1) r.step(16.7, { nowMs: BASE_MS + 10_000_000 + k * 16.7, ...OPEN });
  assert.equal(r.stats().draws, draws, 'stepping alone drew more names — that is a per-frame roll');
  assert.equal(r.lastDraw().kind, last);
  const again = mk({ seed: 'rolls', ground: openGround(SYNTH_STOPS) });
  assert.deepEqual(run(again, { n: 12, ctx: OPEN }).seq, seq, 'the same seed and arrivals did not replay the same order');
});

check('nothing render can call touches the network', () => {
  assert.ok(SRC !== null, 'cannot read the module source');
  for (const token of ['fetch(', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'http://', 'https://']) {
    assert.ok(!SRC.includes(token), `the roster contains ${token}`);
  }
  assert.equal(SRC.split('\n').filter((l) => /^\s*import\s/.test(l)).join(' ').includes('fetch'), false);
  const before = fetchCalls;
  const storage = memStorage();
  const r = mk({ seed: 'offline', ground: openGround(SYNTH_STOPS) });
  run(r, { n: 20, ctx: OPEN });
  r.step(1_000, { nowMs: BASE_MS + 9_000_000 });
  r.active(); r.stats(); r.encode(); r.deferred(); r.lastDraw();
  R.writeRosterState(storage, r, BASE_MS);
  R.readRosterState(storage);
  assert.equal(fetchCalls, before, `render-reachable roster calls made ${fetchCalls - before} network requests`);
});

check('no new combat rules and no economy surface', () => {
  assert.ok(SRC !== null, 'cannot read the module source');
  const banned = /\b(damage|health|hp|attack|kill|defeat|inventory|cash|money|price|cost|loot|xp|score|weapon)\b/i;
  const hits = SRC.split('\n').map((l, i) => ({ l, i })).filter(({ l }) => banned.test(l));
  assert.deepEqual(hits.map(({ i }) => i + 1), [], `the roster speaks combat/economy on lines ${hits.map(({ i }) => i + 1).join(',')}`);
  const r = mk({ seed: 'peaceful', ground: openGround(SYNTH_STOPS) });
  for (const key of Object.keys(r)) {
    assert.ok(!banned.test(key), `the roster exposes ${key}`);
  }
  const enc = r.accept(visitAt(0, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR }).encounter;
  for (const key of Object.keys(enc)) assert.ok(!banned.test(key), `the encounter record carries ${key}`);
  assert.equal(banned.test(JSON.stringify(r.encode())), false, 'the save carries combat or economy numbers');
});

check('caller state is never mutated and the records are frozen', () => {
  const ground = openGround(SYNTH_STOPS);
  const r = mk({ seed: 'pure', ground });
  const visit = visitAt(0, SYNTH_STOPS[0], BASE_MS);
  const snapshot = JSON.parse(JSON.stringify(visit));
  assert.ok(Object.isFrozen(visit), 'the fixture is not frozen — it cannot prove anything');
  const out = r.accept(visit, { nowMs: BASE_MS, weather: CLEAR });
  assert.deepEqual(JSON.parse(JSON.stringify(visit)), snapshot, 'the roster wrote to the caller visit');
  assert.ok(Object.isFrozen(out.encounter), 'the encounter record is mutable');
  assert.ok(Object.isFrozen(out.encounter.point), 'the encounter point is mutable');
  assert.throws(() => { out.encounter.state = 'leave'; }, 'a published encounter can be rewritten');
  assert.throws(() => { out.encounter.point.x = 0; }, 'a published point can be rewritten');
  const d1 = r.step(1_000, { nowMs: BASE_MS + 1_000 });
  const d2 = r.step(1_000, { nowMs: BASE_MS + 2_000 });
  assert.notEqual(d1.ended, d2.ended, 'the same array object is handed out twice');
  assert.notEqual(r.active(), r.active(), 'active() leaks its own array');
  assert.notEqual(r.deferred(), r.deferred(), 'deferred() leaks its own array');
  d1.started.push('junk');
  assert.equal(r.active().length, 1, 'a caller edit to a delta changed the roster');
  const keys = Object.keys(out.encounter).sort();
  assert.deepEqual(keys, ['because', 'block', 'createdAt', 'exitsAt', 'id', 'kind', 'personaId', 'point', 'sinceMs', 'state', 'stopId', 'talkedAtMs', 'visitId'].sort());
  assert.equal(out.encounter.visitId, visitIdOf(visit));
  assert.match(out.encounter.personaId, /^0x[0-9a-f]{16}$/, `${out.encounter.personaId} is not a persona vuuid`);
  assert.ok(out.encounter.because.length >= 3, 'the encounter does not say why it is standing there');
  assert.ok(Object.isFrozen(R.NIGHT_BUS_DIALS) && r.dials !== R.NIGHT_BUS_DIALS, 'the shipped dials are mutable or shared');
  // the host's own persona engine can own the id
  const seam = mk({ seed: 'seam', ground, personaFor: () => '0x0123456789abcdef' });
  assert.equal(seam.accept(visitAt(1, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR }).encounter.personaId, '0x0123456789abcdef');
});

check('a malformed visit is refused, not guessed at', () => {
  const r = mk({ seed: 'malformed', ground: openGround(SYNTH_STOPS) });
  const bad = [
    null, undefined, 42, 'hastings-0', {},
    { atMs: NaN, point: { x: 0, y: 0 }, stop: 'probe-a', ordinal: 0 },
    { atMs: BASE_MS, stop: 'probe-a', ordinal: 0 },
    { atMs: BASE_MS, point: { x: 1, y: 2 }, ordinal: 0 },
    { point: { x: 1, y: 2 }, stop: 'probe-a', ordinal: 0 },
    { atMs: BASE_MS, point: { x: 1, y: 2 }, stop: null, ordinal: 0 },
  ];
  for (const v of bad) {
    const out = r.accept(v, { nowMs: BASE_MS, weather: CLEAR });
    assert.equal(out.accepted, false, `accepted ${JSON.stringify(v)}`);
    assert.equal(out.refusal.code, 'invalid-visit', `guessed at ${JSON.stringify(v)}: ${out.refusal.code}`);
    assert.equal(out.drew, null, 'a malformed visit drew a name');
    assert.ok(out.refusal.because[0], 'the refusal says nothing');
  }
  assert.equal(r.stats().draws, 0);
  assert.equal(r.active().length, 0);
  const ghost = r.accept(visitAt(1, { id: 'no-such-stop', x: 0, y: 0 }, BASE_MS + 1_000), { nowMs: BASE_MS + 1_000, weather: CLEAR });
  assert.equal(ghost.refusal.code, 'unknown-stop');
  assert.equal(r.stats().draws, 0, 'an unknown stop burned a name');
  assert.ok(R.NIGHT_BUS_REFUSALS.includes('invalid-visit') && R.NIGHT_BUS_REFUSALS.includes('no-exit'));
  // The night gate is opt-in and reads the visit's own timestamp, in Vancouver
  // time: BASE_MS is 02:00 local, so it is night there and the gate lets it by;
  // midday local is refused without burning a name.
  const gate = mk({ seed: 'nightgate', ground: openGround(SYNTH_STOPS), dials: { requireNight: true } });
  const atNight = gate.accept(visitAt(0, SYNTH_STOPS[0], BASE_MS), { nowMs: BASE_MS, weather: CLEAR });
  assert.equal(atNight.accepted, true, `02:00 local was refused: ${atNight.refusal && atNight.refusal.code}`);
  const dayMs = BASE_MS + 12 * 3_600_000;   // 14:00 local
  const off = run(mk({ seed: 'nightgate', ground: openGround(SYNTH_STOPS), dials: { requireNight: true } }), { n: 4, ctx: OPEN, start: dayMs });
  assert.deepEqual(off.refusals, ['not-night', 'not-night', 'not-night', 'not-night'], 'the night gate let a daytime bus through');
  assert.equal(off.accepted.length, 0);
  assert.equal(off.started.length, 0);
  assert.equal(gate.stats().draws - 1, 0, 'a gated arrival drew a name before the gate');
});

check('a reload continues the bag exactly', () => {
  const ground = openGround(SYNTH_STOPS);
  const a = mk({ seed: 'reload', ground });
  const first = [];
  for (let i = 0; i < 9; i += 1) {
    const at = BASE_MS + i * 120_000;
    const out = a.accept(visitAt(i, synth(i), at), { nowMs: at, weather: CLEAR, ...OPEN });
    if (out.accepted) first.push(out.drew.kind);
    a.step(60_000, { nowMs: at + 60_000, ...OPEN });
  }
  const snap = a.encode();
  assert.equal(first.length, 9);
  const b = mk({ seed: 'reload', ground, persisted: snap });
  assert.deepEqual(b.stats().bag, a.stats().bag, 'the restored bag is not where the save left it');
  assert.equal(b.stats().draws, a.stats().draws, 'the restore re-drew or forgot draws');
  const after = [];
  for (let i = 20; i < 26; i += 1) {
    const at = BASE_MS + i * 120_000;
    const out = b.accept(visitAt(i, synth(i), at), { nowMs: at, weather: CLEAR, ...OPEN });
    if (out.accepted) after.push(out.drew.kind);
    b.step(60_000, { nowMs: at + 60_000, ...OPEN });
  }
  // the same 15 arrivals on one uninterrupted roster must read identically
  const solo = mk({ seed: 'reload', ground });
  const continuous = [];
  for (let i = 0; i < 15; i += 1) {
    const at = BASE_MS + i * 120_000;
    const out = solo.accept(visitAt(i, synth(i), i < 9 ? at : at + 1_320_000), { nowMs: at, weather: CLEAR, ...OPEN });
    if (out.accepted) continuous.push(out.drew.kind);
    solo.step(60_000, { nowMs: at + 60_000, ...OPEN });
  }
  assert.equal(continuous.length, 15);
  assert.deepEqual([...first, ...after], continuous, 'saving and restoring reordered the queue');
});

check('a reload cannot farm a specific name', () => {
  const ground = openGround(SYNTH_STOPS);
  const r = mk({ seed: 'farm', ground });
  const stop = SYNTH_STOPS[0];
  const v = visitAt(0, stop, BASE_MS);
  const out = r.accept(v, { nowMs: BASE_MS, weather: CLEAR, ...OPEN });
  assert.equal(out.accepted, true);
  const got = out.drew.kind;
  const snap = r.encode();
  r.step(60_000, { nowMs: BASE_MS + 60_000, ...OPEN });
  let farmed = 0;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const b = mk({ seed: 'farm', ground, persisted: snap });
    const replay = b.accept(v, { nowMs: BASE_MS, weather: CLEAR, ...OPEN });
    if (replay.accepted && replay.drew.kind === got) farmed += 1;
    assert.equal(replay.accepted, false, `reload ${attempt} re-served the same arrival`);
    assert.equal(replay.refusal.code, 'duplicate');
    assert.equal(replay.drew, null, 'the refused replay drew a name');
    assert.equal(b.stats().draws, snap.draws, 'a refused replay advanced the bag');
  }
  assert.equal(farmed, 0);
  // the next genuinely new arrival still gets the name the dead arrival owed
  const b = mk({ seed: 'farm', ground, persisted: snap });
  const owed = mk({ seed: 'farm', ground });
  owed.accept(v, { nowMs: BASE_MS, weather: CLEAR, ...OPEN });
  const nextOnB = b.accept(visitAt(1, stop, BASE_MS + 120_000), { nowMs: BASE_MS + 120_000, weather: CLEAR, ...OPEN }).drew.kind;
  const nextOwed = owed.accept(visitAt(1, stop, BASE_MS + 120_000), { nowMs: BASE_MS + 120_000, weather: CLEAR, ...OPEN }).drew.kind;
  assert.equal(nextOnB, nextOwed, 'a replayed arrival stole the next name');
});

check('the player cannot steer the name by choosing the arrival', () => {
  const ground = openGround(SYNTH_STOPS);
  const a = run(mk({ seed: 'steer', ground }), { n: 24, ctx: OPEN });
  const b = run(mk({ seed: 'steer', ground }), {
    n: 24, ctx: OPEN, tripPrefix: 'other-route', ordinalOf: () => 2,
    stopOf: (i) => SYNTH_STOPS[(i * 2) % SYNTH_STOPS.length],
  });
  const c = run(mk({ seed: 'steer', ground }), {
    n: 24, ctx: OPEN, tripPrefix: 'nb', ordinalOf: (i) => 3 - (i % 4),
    stopOf: (i) => SYNTH_STOPS[(i + 1) % SYNTH_STOPS.length],
  });
  assert.deepEqual(b.seq, a.seq, 'routing the bus differently changed who comes off');
  assert.deepEqual(c.seq, a.seq, 'the ordinal or direction changed who comes off');
  assert.equal(new Set(a.seq).size, 3, 'the fixture never exercised all three names');
  // and a name is not predictable from the arrival index alone
  const seq = a.seq;
  let predictable = 0;
  for (let i = 1; i < seq.length; i += 1) if (seq[i] === seq[i - 1]) predictable += 1;
  assert.equal(predictable, 0);
});

check('persisted state stays minimal and bounded, and a bad save is refused', () => {
  const r = mk({ seed: 'save', ground: openGround(SYNTH_STOPS) });
  run(r, { n: 200, ctx: OPEN });
  const enc = r.encode();
  assert.deepEqual(Object.keys(enc).sort(), ['bag', 'counts', 'draws', 'last', 'seed', 'v', 'visited']);
  assert.equal(enc.v, R.NIGHT_BUS_ROSTER_VERSION);
  assert.equal(enc.visited.length, r.dials.maxSeenVisitIds, `${enc.visited.length} served ids kept — the save is not bounded`);
  assert.ok(enc.visited.length <= 64);
  assert.ok(!JSON.stringify(enc).includes('point'), 'the save stores positions');
  assert.ok(!JSON.stringify(enc).includes('persona'), 'the save stores personas');
  assert.equal(enc.draws, r.stats().draws);
  const storage = memStorage();
  assert.equal(R.writeRosterState(storage, r, BASE_MS), true);
  assert.equal(R.writeRosterState(storage, null, BASE_MS), false);
  assert.ok(storage.store.size === 1, `the roster wrote ${storage.store.size} keys, expected one slot`);
  assert.match([...storage.store.keys()][0], /skidz\.night-bus-roster/);
  const loaded = R.readRosterState(storage);
  assert.equal(loaded.v, R.NIGHT_BUS_ROSTER_VERSION);
  assert.equal(loaded.draws, enc.draws);
  const through = mk({ seed: 'save', ground: openGround(SYNTH_STOPS), persisted: loaded });
  assert.equal(through.stats().draws, enc.draws, 'the save round trip through the envelope lost the bag');
  assert.deepEqual(through.stats().counts, r.stats().counts);
  assert.equal(R.readRosterState(memStorage()), null, 'an empty slot invented a roster state');
  for (const junk of [
    null, 'nonsense', 7, { v: 99 }, { v: 1 }, { v: 1, seed: 42 },
    { v: 1, seed: 's', bag: { order: ['mr-mrsa'], cursor: 1 }, draws: 'x', visited: [] },
    { v: 1, seed: 's', bag: { order: ['bogus-kind'], cursor: 0 }, draws: 0, visited: [] },
    { v: 1, seed: 's', bag: { order: ['mr-mrsa'], cursor: 99 }, draws: 0, visited: [] },
    { v: 1, seed: 's', bag: { order: ['mr-mrsa'] }, draws: 0, visited: 'nope' },
  ]) {
    const q = mk({ seed: 'junk', ground: openGround(SYNTH_STOPS), persisted: junk });
    assert.equal(q.stats().draws, 0, `trusted a bad save: ${JSON.stringify(junk)}`);
    assert.equal(q.stats().counts['mr-mrsa'], 0, `trusted bad counts: ${JSON.stringify(junk)}`);
  }
  const brokenStorage = { get: () => { throw new Error('storage off'); }, set: () => {}, remove: () => {} };
  const caught = (() => { try { return R.readRosterState(brokenStorage); } catch (err) { return `threw ${err.message}`; } })();
  assert.ok(caught === null || typeof caught === 'string', `a hostile storage surface returned ${JSON.stringify(caught)}`);
});

check('ambient MRSA and sewer populations are not roster bodies', () => {
  const street = JSON.parse(readFileSync(join(ROOT, 'client/data/street-life.json'), 'utf8'));
  const crews = street.streetCrews || [];
  const ambient = crews.filter((c) => /oppenheimer|piss/i.test(String(c.id)));
  assert.ok(ambient.length >= 2, 'the two ambient MRSA clusters are not in the street record any more');
  assert.deepEqual(ambient.map((c) => c.id).sort(), ['mutants-oppenheimer', 'mutants-piss-alley']);
  assert.deepEqual([...new Set(ambient.map((c) => c.type))], ['mutant'], 'the ambient MRSA role is no longer type mutant');
  const sewers = JSON.parse(readFileSync(join(ROOT, 'client/data/sewers.json'), 'utf8'));
  const cultists = (sewers.cryptids || []).filter((c) => /illuminati|cultist/i.test(String(c.id)));
  assert.ok(cultists.length >= 1, 'the sewer cultists are not in the sewer record any more');
  assert.ok(!R.NIGHT_BUS_KIND_IDS.some((id) => /cultist|cryptid|mutant/i.test(id)), 'a roster kind took over an ambient role');
  // ambient bodies handed to the roster cannot eat its caps or its census
  const bodies = Array.from({ length: 60 }, (_, i) => ({ id: `amb-${i}`, type: 'mutant', kind: 'mr-mrsa', x: i * 10, y: 0 }));
  const r = mk({ seed: 'ambient', ground: openGround(SYNTH_STOPS), dials: { maxActiveTotal: 3, maxActivePerBlock: 2, maxActiveInView: 99 } });
  for (let i = 0; i < 3; i += 1) {
    const at = BASE_MS + i * 1_000;
    const out = r.accept(visitAt(i, synth(i), at), { nowMs: at, weather: CLEAR, ambient: bodies });
    assert.equal(out.accepted, true, `ambient bodies blocked the roster: ${out.refusal && out.refusal.code}`);
  }
  assert.equal(r.stats().active, 3);
  assert.deepEqual(Object.keys(r.stats().counts).sort(), [...R.NIGHT_BUS_KIND_IDS].sort());
  assert.equal(r.stats().counts['mr-mrsa'] <= 3, true, 'ambient mutants were counted as roster specials');
});

check('the roster reports its own census for the HUD and the save', () => {
  const r = mk({ seed: 'census', ground: openGround(SYNTH_STOPS) });
  const out = run(r, { n: 21, ctx: OPEN });
  const stats = r.stats();
  for (const key of ['draws', 'accepted', 'refused', 'deferred', 'expired', 'counts', 'bag', 'active', 'pending']) {
    assert.ok(key in stats, `the census has no ${key}`);
  }
  assert.equal(stats.draws, 21);
  assert.equal(stats.accepted, 21);
  assert.equal(stats.active, 0, 'the night never cleared its specials');
  assert.equal(stats.pending, 0);
  assert.deepEqual(Object.keys(stats.counts).sort(), [...R.NIGHT_BUS_KIND_IDS].sort());
  assert.equal(Object.values(stats.counts).reduce((a, b) => a + b, 0), stats.draws, 'the counts do not add up to the draws');
  assert.equal(r.lastDraw().kind, out.seq[out.seq.length - 1]);
  assert.equal(r.lastDraw().draws, stats.draws);
  assert.ok(stats.bag.order.every((k) => R.NIGHT_BUS_KIND_IDS.includes(k)), 'the live bag holds a name that is not a kind');
  assert.ok(stats.bag.cursor <= stats.bag.order.length);
  const enc = r.active();
  assert.equal(enc.length, 0);
});

console.log(`\nnight_bus_roster_test: ${checks} checks, ${failures} FAILURES`);
process.exitCode = failures ? 1 : 0;
