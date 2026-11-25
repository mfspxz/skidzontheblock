// PERF — COMPOSED PLAY-STATE SCENARIO (Lane A, Wave 16).
// The play-state perf run has been the integration pass's named
// debt since Wave 11: the shipped loop does not yet consume the
// play surfaces, so no real play frame exists to time. This
// scenario composes one headlessly from the REAL modules, in
// play configuration, and times it — a BEFORE number for the
// integration pass, with named exclusions (see receipts/
// PERF5-laneA.md). It is NOT the play-state run itself.
//
// Composed per frame (dt = 1/60), player standing on the merch
// blanket at Main & Hastings (merch_block_south centroid
// 7343,2767), Friday 23:00 (minuteOfDay 1380, hour 23):
//   Map.update          — steps transit internally (stepTransit)
//                         + camera; the W2 transit wiring
//   Map.draw            — real camera, full place set, buses
//   Player.update/draw  — idle player (no input device here)
//   Entities.update     — driven exactly as the W14 acceptance
//                         drives it: Entities.update(dt,
//                         V1.getDebugState().state)
//   V1.draw, Juice.*    — as in perf_probe
//   spawner.sync        — U-028/U-031/U-035 zone spawner for the
//                         player's zone (routines on)
//   populationStatesAt  — the whole named population, per frame
//                         (CEILING: a minute-cached deal costs
//                         less; see PERF5 exclusions)
//   dealBarCrowds       — U-033 Friday 23:00 Lamplighter pair,
//                         per frame (same ceiling note)
//   zoneFeed.update     — U-027 feed: player pos + spawner
//                         bodies as the occupant census
//   weather + survival  — weather.js client -> survivalEffects
//                         -> survival.js updateSurvival tick
//   UI.draw             — with UI.setZoneFeed(feed): the U-030
//                         zone plate derivation runs inside draw
//
// Weather variants:
//   A "offline-model" — createWeatherClient() untouched; the
//      harness fetch is dead, so the client sits in its labelled
//      OFFLINE MODEL mode and derives dry (weatherCode null).
//      updateWeather() is called per frame as a loop would (it
//      self-throttles refresh attempts at the 10-min dial).
//   B "rain-pinned"   — a LIVE-shaped fixture pinned onto a
//      weather client (code 63, 2.5 mm, 6 °C, wind 25): the
//      population weather input is { condition:'rain',
//      raining:true }, the bundle smoke's own pinning method.
//      Exercises the U-035 override path (huddle/cover).
//
// Headless caveat (same as perf_probe): ctx is a no-op stub, so
// draw numbers are JS-side cost only — no raster/GPU time.
// Method: 60 warmup frames, 240 timed frames per run, 3 runs,
// best is the headline; load average printed per run (the
// stated-load discipline of PERF2–PERF4).
import os from 'node:os';

export const COMPOSED_DIALS = {
  warmupFrames: 60,   // dial: composed frames pumped before timing
  frameSamples: 240,  // dial: composed frames per timed run
  runs: 3,            // dial: timed runs; best is the headline
  minuteOfDay: 1380,  // dial: Friday 23:00 — the bundle smoke's hour
  weekday: 5,         // dial: Friday (dealBarCrowds input)
  hour: 23,           // dial: game hour for Map.update / spawner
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'perf-composed', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

const FIXED_DT = 1 / 60;
const J = (p) => new URL(`../client/js/${p}`, import.meta.url);

await import(J('main.js'));
const { Map } = await import(J('map.js'));
const { Player } = await import(J('player.js'));
const { UI } = await import(J('ui.js'));
const { V1 } = await import(J('v1.js'));
const { Juice } = await import(J('juice.js'));
const { Entities } = await import(J('v1-entities.js'));
const Npc = await import(J('npc.js'));
const Corners = await import(J('v1-corners.js'));
const Weather = await import(J('weather.js'));
const Survival = await import(J('survival.js'));
const { createGovernor } = await import(J('systems/governor.js'));

// --- Play configuration -------------------------------------------------
const zone = Corners.zoneById('merch_block_south');
const cx = Math.round(zone.poly.reduce((s, p) => s + p[0], 0) / zone.poly.length);
const cy = Math.round(zone.poly.reduce((s, p) => s + p[1], 0) / zone.poly.length);
Player.x = cx; Player.y = cy;

const governor = createGovernor();
const spawner = Npc.createZoneSpawner({ routines: true });
const feed = Corners.createZoneStatusFeed({ governor });
UI.setZoneFeed(feed);
const v1State = V1.getDebugState().state;

const uiState = {
  player: { x: Player.x, y: Player.y, stats: { health: 80, sanity: 70, sleep: 60, battery: 90 } },
  cash: 12, product: 3, day: 1, hour: COMPOSED_DIALS.hour, globalRep: 5,
  rep: { rock: 1, down: 2, side: 3 },
  journal: { legit: [], burns: [] },
};

function buildVariant(kind) {
  const client = Weather.createWeatherClient();
  let npcWeather = null;
  if (kind === 'rain-pinned') {
    Object.assign(client, {
      mode: 'LIVE', weatherCode: 63, precipitation: 2.5,
      rain: 2.5, temperature: 6, wind: 25,
    });
    npcWeather = { condition: 'rain', raining: true };
  } else {
    npcWeather = {
      condition: Weather.deriveCondition(client.weatherCode),
      raining: Weather.isRaining(client),
    };
  }
  return {
    kind, client, npcWeather,
    survival: Survival.createSurvival(),
    effects: Weather.survivalEffects(client),
  };
}

// One composed play frame. Returns the surface timings so the
// caller can report both the whole frame and the split.
function composedFrame(v, surfaceMs) {
  const t = (name, fn) => {
    if (!surfaceMs) { fn(); return; }
    const a = process.hrtime.bigint();
    fn();
    surfaceMs[name] = (surfaceMs[name] || 0) + Number(process.hrtime.bigint() - a) / 1e6;
  };
  t('weather+survival', () => {
    if (v.kind === 'offline-model') v.effects = Weather.updateWeather(v.client);
    else v.effects = Weather.survivalEffects(v.client);
    Survival.updateSurvival(v.survival, FIXED_DT, {
      hourFloat: COMPOSED_DIALS.hour, effects: v.effects,
    });
  });
  t('map.update(+transit)', () => Map.update(FIXED_DT, Player, COMPOSED_DIALS.hour));
  t('entities.update', () => Entities.update(FIXED_DT, v1State));
  t('population deal', () => {
    spawner.sync({
      zone, hour: COMPOSED_DIALS.hour,
      minuteOfDay: COMPOSED_DIALS.minuteOfDay, weather: v.npcWeather,
    });
    Npc.populationStatesAt(COMPOSED_DIALS.minuteOfDay, { weather: v.npcWeather });
    Npc.dealBarCrowds({ weekday: COMPOSED_DIALS.weekday, minuteOfDay: COMPOSED_DIALS.minuteOfDay });
  });
  t('zoneFeed.update', () => feed.update(Player.x, Player.y, spawner.active()));
  t('map.draw', () => Map.draw(ctxStub, Map.camera));
  t('player.update+draw', () => { Player.update(FIXED_DT); Player.draw(ctxStub, Map.camera); });
  t('v1.draw', () => V1.draw(ctxStub, Map.camera));
  t('juice', () => {
    Juice.update(FIXED_DT);
    Juice.drawWorld(ctxStub, Map.camera);
    Juice.drawScreen(ctxStub, 960, 540);
  });
  t('ui.draw(+zone plate)', () => UI.draw(ctxStub, uiState));
}

function runVariant(kind) {
  const v = buildVariant(kind);
  for (let i = 0; i < COMPOSED_DIALS.warmupFrames; i++) composedFrame(v, null);
  const runs = [];
  for (let r = 0; r < COMPOSED_DIALS.runs; r++) {
    const load = os.loadavg()[0];
    const surfaceMs = {};
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < COMPOSED_DIALS.frameSamples; i++) composedFrame(v, surfaceMs);
    const totalMs = Number(process.hrtime.bigint() - t0) / 1e6;
    const perFrame = {};
    for (const [k, ms] of Object.entries(surfaceMs)) perFrame[k] = ms / COMPOSED_DIALS.frameSamples;
    runs.push({ load, frameMs: totalMs / COMPOSED_DIALS.frameSamples, perFrame });
    console.log(`  run ${r + 1}: load ${load.toFixed(2)} | composed frame ${runs[r].frameMs.toFixed(3)} ms`);
  }
  const best = runs.reduce((a, b) => (a.frameMs < b.frameMs ? a : b));
  console.log(`  BEST composed frame: ${best.frameMs.toFixed(3)} ms (of 16.70 ms budget)`);
  for (const [k, ms] of Object.entries(best.perFrame)) {
    console.log(`    ${k.padEnd(24)} ${ms.toFixed(3)} ms/frame`);
  }
  const bodies = (spawner.active()).length;
  const status = feed.current();
  console.log(`  composition check: spawner bodies in zone ${bodies} | zone plate: ${status ? status.label : 'none'} | weather mode ${v.client.mode} | survival hazard ${v.survival.hazard.toFixed(2)}`);
  return best;
}

console.log('PERF COMPOSED — play-state scenario (headless, JS-side cost only)');
console.log(`player stands at (${cx},${cy}) in ${zone.id} | Friday 23:00 | ${COMPOSED_DIALS.frameSamples} frames x ${COMPOSED_DIALS.runs} runs`);
console.log('variant A: offline-model weather (weather.js OFFLINE MODEL, dry by its own derivation)');
const bestA = runVariant('offline-model');
console.log('variant B: rain-pinned weather (LIVE-shaped fixture: code 63, 2.5 mm, 6 C, wind 25)');
const bestB = runVariant('rain-pinned');
console.log(`COMPOSED PLAY BEST: offline-model ${bestA.frameMs.toFixed(3)} ms | rain-pinned ${bestB.frameMs.toFixed(3)} ms`);
console.log('PERF COMPOSED DONE');
