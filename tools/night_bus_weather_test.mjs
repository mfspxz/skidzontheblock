// LANE D ACCEPTANCE — NIGHT-BUS WEATHER LAYER
// (client/js/systems/night-bus-weather.js)
//
// The contract this suite holds (docs/features/F03-live-weather.md,
// docs/features/F04-live-transit.md, the F03 units U-017/U-018/U-019/U-020
// and consumer U-035):
//
//   • ONE SOURCE, READ NEVER FETCHED — the layer rides the same
//     weather.js client createDayCycle() and createWeatherClient()
//     already own (with a headless fallback when nothing is injected),
//     and the 600000 ms refresh floor survives it.
//   • PROVENANCE IS HONESTY — LIVE / STALE / OFFLINE, never dressed.
//   • VISUALS FROM ACTUAL CONDITIONS — the nonzero 0.08 rain floor in
//     v1-entities.js weatherView() is a traffic-scaling cosmetic; this
//     layer must render dry clear as DRY AND CLEAR.
//   • NO WEATHER AS WALLPAPER — roster bias, shelter, reflections,
//     spray and fog are driven off the reading, and the shelter flag
//     must agree with npc.js's U-035 law (weatherDecisionFor) instead of
//     inventing a second one.
//   • NO DOUBLE SURVIVAL PENALTY — weather.js survivalEffects() owns
//     wet/cold; this layer passes it through and applies nothing.
//   • EASED, NEVER ROLLED — transitions ease, no Math.random, no timers,
//     reduced motion respected, silhouettes readable at the worst case.
//
// Headless Node. The DOM/canvas stub follows tools/sprite_scale_test.mjs.
// Run: node tools/night_bus_weather_test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// --- headless surface (sprite_scale_test.mjs pattern) ----------------------
const noop = () => {};
const element = {
  addEventListener: noop, removeEventListener: noop, style: {}, dataset: {},
  classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
  appendChild: noop, remove: noop, setAttribute: noop, getAttribute: () => null,
  textContent: '', innerHTML: '',
};
const canvas = { ...element, id: 'game', width: 960, height: 540, getContext: () => null };
globalThis.window = globalThis;
globalThis.document = {
  ...element,
  getElementById: (id) => (id === 'game' ? canvas : null),
  createElement: (tag) => (tag === 'canvas' ? { ...canvas } : { ...element }),
  querySelector: () => null, querySelectorAll: () => [],
  body: element, documentElement: element, hidden: false,
};
globalThis.addEventListener = noop;
globalThis.removeEventListener = noop;
globalThis.matchMedia = (q) => ({ matches: false, media: q, addEventListener: noop, removeEventListener: noop });
globalThis.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
const refusingFetch = async () => { throw new Error('the weather LAYER must never fetch'); };
globalThis.fetch = refusingFetch;

// --- the shipped art manifest (no invented keys) ---------------------------
const MANIFEST = JSON.parse(readFileSync(
  new URL('../client/assets/drive/generated-art.json', import.meta.url), 'utf8',
));
const ART_NAMES = new Set(MANIFEST.entries.map((e) => e.name));

// --- module under test -----------------------------------------------------
let W = null;
let IMPORT_ERROR = null;
try {
  W = await import('../client/js/systems/night-bus-weather.js');
} catch (err) {
  IMPORT_ERROR = err.message.split('\n')[0];
  console.log(`IMPORT FAILED: ${IMPORT_ERROR}`);
}
function need() {
  if (!W) throw new Error(`night-bus-weather.js unavailable (${IMPORT_ERROR})`);
  return W;
}

const weather = await import('../client/js/weather.js');
const { createWeatherClient, refreshWeather, survivalEffects, WEATHER_CONFIG } = weather;
const { createDayCycle } = await import('../client/js/systems/day.js');
const { weatherDecisionFor, weatherStateOf, NPC_IDENTITIES } = await import('../client/js/npc.js');

// --- harness ---------------------------------------------------------------
let checks = 0;
let failures = 0;
const failedNames = [];
async function check(name, fn) {
  checks += 1;
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failures += 1;
    failedNames.push(name);
    console.log(`FAIL ${name}: ${String(err.message).split('\n')[0]}`);
  }
}

// --- the sky, as Open-Meteo actually answers ------------------------------
const T0 = Date.parse('2026-12-31T05:00:00Z');   // Vancouver late evening
const CUR = {
  clear: { temperature_2m: 14, precipitation: 0, rain: 0, weather_code: 0, wind_speed_10m: 5 },
  drizzle: { temperature_2m: 8, precipitation: 0.2, rain: 0.2, weather_code: 53, wind_speed_10m: 12 },
  downpour: { temperature_2m: 7, precipitation: 4.6, rain: 4.6, weather_code: 65, wind_speed_10m: 28 },
  fog: { temperature_2m: 6, precipitation: 0, rain: 0, weather_code: 48, wind_speed_10m: 3 },
  snow: { temperature_2m: -2, precipitation: 1.2, rain: 0, weather_code: 73, wind_speed_10m: 14 },
  storm: { temperature_2m: 11, precipitation: 9, rain: 9, weather_code: 96, wind_speed_10m: 44 },
};
const body = (current, extra = {}) => ({
  timezone: 'America/Vancouver', current: { time: '2026-12-31T21:10', ...current }, ...extra,
});
const STALE_DOWNPOUR = body(CUR.downpour, {
  skidzCache: { stale: true, ageS: 2820, cachedAt: T0 - 2820000 },
});

/** A layer over a shared client already advanced to `kind`. */
async function rig(kind, options = {}) {
  const client = createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER });
  if (kind === 'offline') {
    await refreshWeather(client, async () => { throw new Error('network down'); });
  } else {
    const payload = kind === 'stale' ? STALE_DOWNPOUR : body(CUR[kind]);
    await refreshWeather(client, async () => ({
      ok: true, status: 200, headers: { get: () => null }, json: async () => payload,
    }));
  }
  const layer = need().createNightBusWeather({ weatherClient: client, ...options });
  return { client, layer, snap: (ms = T0) => layer.update(ms) };
}

const STATES = ['clear', 'drizzle', 'downpour', 'fog', 'snow', 'offline', 'stale'];
const snaps = {};

// ===========================================================================
// 1. THE SHARED SOURCE, WITH A HEADLESS FALLBACK
// ===========================================================================
await check('source: an injected weather client is reused by identity', async () => {
  const client = createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER });
  const layer = need().createNightBusWeather({ weatherClient: client });
  assert.equal(layer.weather, client, 'the layer must not clone the source');
  assert.equal(layer.source, 'weatherClient');
});

await check('source: a day cycle hands the layer its own weather client', async () => {
  const client = createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER });
  const day = createDayCycle({ weatherClient: client });
  const layer = need().createNightBusWeather({ dayCycle: day });
  assert.equal(layer.weather, day.weather, 'same client the clock advances');
  assert.equal(layer.source, 'dayCycle');
});

await check('source: headless fallback builds a client at the 600000 ms floor', async () => {
  const layer = need().createNightBusWeather();
  assert.equal(layer.source, 'fallback');
  assert.equal(layer.weather.cfg.refreshMs, 600000, 'the fallback client keeps the canon floor');
  assert.equal(layer.weather.mode, 'OFFLINE MODEL', 'a client that has not spoken claims nothing');
  const snap = layer.update(T0);
  assert.equal(snap.provenance, 'OFFLINE');
});

await check('fetch floor: WEATHER_CONFIG and the layer dial both say 600000', () => {
  assert.equal(WEATHER_CONFIG.refreshMs, 600000);
  assert.equal(need().NIGHT_BUS_WEATHER_DIALS.fetchFloorMs, 600000);
});

await check('fetch floor: a source below the floor is raised, never lowered', () => {
  const hostile = createWeatherClient({ refreshMs: 5000 });
  const layer = need().createNightBusWeather({ weatherClient: hostile });
  assert.equal(layer.weather.cfg.refreshMs, 600000, 'the 10-minute floor survives the layer');
  assert.equal(layer.fetch().floorMs, 600000);
  assert.equal(layer.fetch().floorPreserved, true);
});

await check('fetch floor: the layer itself issues zero requests over 30 minutes', () => {
  const layer = need().createNightBusWeather();   // globalThis.fetch throws
  for (let ms = 0; ms <= 30 * 60000; ms += 1000 / 60) layer.update(T0 + ms);
  assert.equal(layer.fetch().layerFetches, 0, 'event-driven reads only — the host owns the fetch');
});

await check('fetch floor: a running loop issues one read, then goes quiet', async () => {
  // Real clock, because weather.js stamps lastAttemptAt with Date.now():
  // the F03 acceptance shape is "zero polling across the boot frames".
  const attempts = [];
  globalThis.fetch = async () => ({
    ok: true, status: 200, headers: { get: () => null }, json: async () => body(CUR.downpour),
  });
  const counted = globalThis.fetch;
  globalThis.fetch = async (...args) => { attempts.push(Date.now()); return counted(...args); };
  try {
    const client = createWeatherClient();          // the real refreshMs dial
    const layer = need().createNightBusWeather({ weatherClient: client });
    // 10801 frames — three minutes of a 60 fps loop, run in a few hundred ms.
    for (let i = 0; i <= 10800; i += 1) {
      const now = Date.now();
      weather.updateWeather(client, now);
      layer.update(now);
    }
    assert.equal(attempts.length, 1, `a booted loop took ${attempts.length} reads, want exactly 1`);
    // One second short of the floor: still quiet.
    client.lastAttemptAt = Date.now() - (600000 - 1000);
    weather.updateWeather(client, Date.now());
    assert.equal(attempts.length, 1, 'it does not fetch a second early');
    // At the floor: exactly one read, then quiet again.
    client.lastAttemptAt = Date.now() - 600001;
    weather.updateWeather(client, Date.now());
    assert.equal(attempts.length, 2, 'the floor re-arms at 600000 ms');
    weather.updateWeather(client, Date.now());
    assert.equal(attempts.length, 2, 'and it does not chase it');
    assert.equal(layer.fetch().layerFetches, 0, 'every one of those reads was the host\'s, not the layer\'s');
  } finally {
    globalThis.fetch = refusingFetch;
  }
});

await check('no timers: the layer ships no setTimeout/setInterval and no Math.random', () => {
  const src = readFileSync(
    new URL('../client/js/systems/night-bus-weather.js', import.meta.url), 'utf8',
  );
  for (const banned of ['Math.random', 'setInterval', 'setTimeout', 'requestAnimationFrame']) {
    assert.ok(!src.includes(banned), `the source must not contain ${banned}`);
  }
});

// ===========================================================================
// 2. THE EIGHT REQUIRED STATES
// ===========================================================================
await check('state: dry clear renders dry and clear (no cosmetic 0.08 floor)', async () => {
  const { snap } = await rig('clear');
  const s = snap();
  snaps.clear = s;
  assert.equal(s.provenance, 'LIVE');
  assert.equal(s.condition, 'clear');
  assert.equal(s.intensity, 0, 'dry clear is zero strength — weatherView\'s 0.08 is a traffic cosmetic');
  assert.equal(s.flags.raining, false);
  assert.equal(s.fx.key, null, 'no rain art under a dry sky');
  assert.equal(s.fx.budget, 0);
  assert.equal(s.reflections.on, false);
  assert.equal(s.spray.on, false);
  assert.equal(s.splash.on, false);
  assert.equal(s.fog.on, false);
  assert.equal(s.shelter.on, false);
  assert.equal(s.wetness, 0);
  for (const [role, bias] of Object.entries(s.rosterBias)) {
    assert.equal(bias, 1, `clear leaves the ${role} roster as dealt`);
  }
});

await check('state: drizzle reads as drizzle on the shipped art', async () => {
  const { snap } = await rig('drizzle');
  const s = snap();
  snaps.drizzle = s;
  assert.equal(s.condition, 'drizzle');
  assert.equal(s.flags.raining, true);
  assert.equal(s.fx.key, 'fx_rain_drizzle');
  assert.equal(s.fx.spriteKey, 'gen:fx_rain_drizzle');
  assert.ok(s.intensity > 0.1 && s.intensity < 0.5, `drizzle intensity ${s.intensity} sits low`);
  assert.equal(s.reflections.on, true, 'a drizzled street takes reflections');
  assert.equal(s.shelter.on, true);
  assert.ok(s.rosterBias.regular < 1 && s.rosterBias.outreach === 1, 'the crowd thins, outreach holds');
});

await check('state: downpour drives streaks, spray, reflections and shelter hard', async () => {
  const { snap } = await rig('downpour');
  const s = snap();
  snaps.downpour = s;
  assert.equal(s.condition, 'rain');
  assert.ok(s.intensity >= 0.75, `downpour intensity ${s.intensity} reads heavy`);
  assert.equal(s.fx.key, 'fx_rain_streaks');
  assert.ok(s.fx.budget > 24, `particle budget ${s.fx.budget} fills the street`);
  assert.equal(s.spray.on, true);
  assert.ok(s.spray.strength > 0.5, `spray ${s.spray.strength} off a soaked street`);
  assert.ok(s.reflections.on && s.reflections.strength > 0.5, 'the street mirrors the block');
  assert.equal(s.splash.on, true);
  assert.equal(s.shelter.on, true);
  assert.ok(s.rosterBias.vendor < 0.7 && s.rosterBias.security === 1, 'vendors thin, security stands');
});

await check('state: a storm takes the storm sheet, not the streaks', async () => {
  const { snap } = await rig('storm');
  const s = snap();
  assert.equal(s.condition, 'storm');
  assert.equal(s.fx.key, 'fx_rain_storm');
  assert.equal(s.flags.raining, true);
});

await check('state: fog sheets the street and keeps silhouettes readable', async () => {
  const { snap } = await rig('fog');
  const s = snap();
  snaps.fog = s;
  assert.equal(s.condition, 'fog');
  assert.equal(s.flags.raining, false, 'fog is not rain — nobody dives for cover');
  assert.equal(s.shelter.on, false);
  assert.equal(s.fog.on, true);
  assert.equal(s.fx.key, 'fx_fog_sheet');
  assert.ok(s.fog.alpha <= need().NIGHT_BUS_WEATHER_DIALS.fogAlphaScale, 'the sheet has a cap');
  assert.ok(
    s.readability.silhouetteContrast >= need().NIGHT_BUS_WEATHER_DIALS.minSilhouetteContrast,
    'a body still reads through the sheet',
  );
  assert.ok(s.rosterBias.regular < 1 && s.rosterBias.regular > snaps.downpour.rosterBias.regular,
    'fog thins the crowd more gently than a downpour');
});

await check('state: snow falls, ices the street and cancels liquid splash', async () => {
  const { snap } = await rig('snow');
  const s = snap();
  snaps.snow = s;
  assert.equal(s.condition, 'snow');
  assert.equal(s.flags.snowing, true);
  assert.equal(s.fx.key, 'fx_snow_fall');
  assert.equal(s.flags.icy, true, '-2°C on a wet street is ice');
  assert.equal(s.splash.on, false, 'nothing splashes on a frozen street');
  assert.equal(s.spray.on, false, 'no water spray off ice');
  // Open-Meteo reports falling snow with precipitation > 0, and weather.js
  // isRaining() counts measured precipitation — so snow takes cover under
  // npc.js's own law. The layer follows the source instead of authoring a
  // second, prettier law that would disagree with the population pass.
  assert.equal(s.shelter.on, s.effects.raining, 'shelter is weather.js\'s raining value, never a guess');
  assert.ok(s.rosterBias.vendor < 0.6, 'a snowy block empties the blankets');
});

await check('state: offline is a labelled fallback, never a claim', async () => {
  const { snap } = await rig('offline');
  const s = snap();
  snaps.offline = s;
  assert.equal(s.provenance, 'OFFLINE');
  assert.equal(s.mode, 'OFFLINE MODEL', 'the weather.js label survives verbatim');
  assert.equal(s.label, 'OFFLINE MODEL');
  assert.notEqual(s.label, 'LIVE');
  assert.equal(s.prior, true, 'the numbers are a prior, not a reading');
  assert.equal(s.condition, 'unknown', 'weather.js has no code to read — the layer invents none');
  assert.equal(s.flags.raining, false);
  assert.equal(s.fx.key, null, 'the prior paints no rain');
  assert.ok(s.wetness > 0.2 && s.wetness < 0.5, `the prior leaves the street damp (${s.wetness})`);
  for (const [role, bias] of Object.entries(s.rosterBias)) {
    assert.equal(bias, 1, `a prior is not intel — ${role} stays as dealt`);
  }
  assert.equal(s.fetch.floorMs, 600000);
});

await check('state: stale is a real reading wearing its age', async () => {
  const { snap } = await rig('stale');
  const s = snap();
  snaps.stale = s;
  assert.equal(s.provenance, 'STALE');
  assert.equal(s.mode, 'STALE');
  assert.ok(s.label.startsWith('STALE'), `label ${s.label}`);
  assert.match(s.label, /OLD$/, 'the age rides the label');
  assert.equal(s.ageS, 2820, 'the service worker\'s true age passes through');
  assert.equal(s.flags.raining, true, 'a stale downpour still wets the street');
  assert.equal(s.targetIntensity, snaps.downpour.targetIntensity,
    'the same reading scores the same strength live or stale');
  assert.deepEqual(s.rosterBias, snaps.downpour.rosterBias, 'bias follows the reading, not its age');
});

await check('state: resume wakes dressed for the weather it finds', async () => {
  const { client, layer } = await rig('downpour');
  const resumed = need().createNightBusWeather({ weatherClient: client, resumeFromMs: T0 - 9 * 3600000 });
  const s = resumed.update(T0);
  assert.equal(s.resumed, true);
  assert.ok(s.gapMs >= 9 * 3600000 - 1000, `gap ${s.gapMs} reported`);
  assert.equal(s.simulatedGap, false, 'nothing inside the gap is invented (day.js U-023 doctrine)');
  assert.equal(s.intensity, s.targetIntensity, 'no eight-second ramp after a reload');
  assert.equal(s.wetness, s.targetWetness);
  assert.equal(s.motion.snapped, true);
  assert.equal(s.provenance, 'LIVE');
  // and the very next frame keeps easing from where it landed
  const later = resumed.update(T0 + 500);
  assert.equal(later.motion.snapped, false, 'mid-session changes ease, they do not snap');
  void layer;
});

// ===========================================================================
// 3. THE INVARIANTS THAT HOLD ACROSS EVERY STATE
// ===========================================================================
await check('invariant: every state keeps a readable silhouette', async () => {
  for (const kind of STATES) {
    const { snap } = await rig(kind);
    const s = snap();
    assert.ok(s.readability.readable === true, `${kind}: readability flag set`);
    assert.ok(
      s.readability.silhouetteContrast >= need().NIGHT_BUS_WEATHER_DIALS.minSilhouetteContrast,
      `${kind}: contrast ${s.readability.silhouetteContrast} stays above the dial floor`,
    );
  }
});

await check('invariant: every fx key the layer names is shipped art', async () => {
  const missing = [];
  for (const kind of STATES.concat(['storm'])) {
    const { snap } = await rig(kind);
    const s = snap();
    const named = [s.fx.key, s.fx.groundKey, s.fx.splatterKey, ...s.fx.puddleKeys]
      .filter((k) => typeof k === 'string' && k.length > 0);
    for (const key of named) {
      if (!ART_NAMES.has(key)) missing.push(`${kind}:${key}`);
      if (s.fx.spriteKey && s.fx.key) assert.equal(s.fx.spriteKey, `gen:${s.fx.key}`);
    }
  }
  assert.deepEqual(missing, [], 'every named art key is in client/assets/drive/generated-art.json');
});

await check('invariant: reflections are clipped to the street', async () => {
  const { snap } = await rig('downpour');
  const s = snap();
  assert.equal(s.reflections.clipTo, 'street');
  const clipToStreet = need().clipToStreet;
  const street = { x: 0, y: 200, w: 1280, h: 160 };
  const views = [
    { x: -400, y: -100, w: 3000, h: 900 },     // wider and taller than the street
    { x: -200, y: 240, w: 500, h: 400 },       // hanging off the left
    { x: 1000, y: 100, w: 900, h: 400 },       // hanging off the right and the top
    { x: 200, y: 220, w: 400, h: 60 },         // fully inside
  ];
  for (const view of views) {
    const r = clipToStreet(view, street);
    assert.ok(r.x >= street.x - 1e-9 && r.y >= street.y - 1e-9, `clip starts inside the street (${r.x},${r.y})`);
    assert.ok(r.x + r.w <= street.x + street.w + 1e-9, `clip ends inside the street (${r.x + r.w})`);
    assert.ok(r.y + r.h <= street.y + street.h + 1e-9, `clip stays off the sidewalk (${r.y + r.h})`);
    assert.ok(r.w > 0 && r.h > 0, 'a view that meets the street clips to something');
  }
  assert.equal(clipToStreet({ x: 5000, y: 0, w: 100, h: 100 }, street), null, 'a disjoint view clips away');
});

await check('invariant: splashes land on footfalls, never per frame', async () => {
  const { layer, snap } = await rig('downpour');
  snap();
  let wet = 0;
  for (let i = 0; i < 120; i += 1) if (layer.splashAt({ landed: false }).draw) wet += 1;
  assert.equal(wet, 0, 'no footfall, no splash — sixty frames of nothing');
  assert.equal(layer.splashAt({ landed: true }).draw, true, 'the footfall that lands on a wet street splashes');
  assert.equal(layer.splashAt({ landed: true }).spriteKey, 'gen:fx_splash');
  const dry = await rig('clear');
  dry.snap();
  assert.equal(dry.layer.splashAt({ landed: true }).draw, false, 'a dry street never splashes');
  const snowy = await rig('snow');
  snowy.snap();
  assert.equal(snowy.layer.splashAt({ landed: true }).draw, false, 'a frozen street never splashes');
  assert.equal(snap().splash.every, 'footstep');
});

await check('invariant: shelter agrees with npc.js weatherDecisionFor, always', async () => {
  const vendor = NPC_IDENTITIES.find((i) => i.role === 'vendor');
  assert.ok(vendor, 'the fixture needs a vendor identity');
  for (const kind of STATES) {
    const { client, snap } = await rig(kind);
    const s = snap();
    const law = weatherDecisionFor({ role: 'vendor', zoneId: 'merch_block_south' }, s);
    assert.equal(
      s.shelter.on, weatherStateOf(s).raining,
      `${kind}: the layer's shelter flag is npc.js's raining law`,
    );
    assert.equal(s.raining, survivalEffects(client).raining,
      `${kind}: the layer never contradicts weather.js on whether it is wet`);
    // The law is npc.js's: whatever it decides from the source surface is
    // exactly what it decides from this layer's snapshot.
    const expect = weatherStateOf(s).raining ? 'cover' : 'none';
    assert.equal(law.action, expect, `${kind}: npc.js decides ${expect} off this snapshot (got ${law.action})`);
    if (expect === 'cover') {
      assert.equal(law.destinationZoneId, 'carnegie_sw');
      assert.equal(s.shelter.destination, law.destinationZoneId, 'one destination, one law');
    } else {
      assert.equal(s.shelter.destination, null, `${kind}: nothing to shelter from`);
    }
    if (kind === 'clear' || kind === 'fog' || kind === 'offline') {
      assert.equal(law.action, 'none', `${kind}: the vendor stays as dealt`);
    }
    if (kind === 'downpour') assert.equal(law.action, 'cover', 'a downpour sends the blanket vendor in');
  }
});

await check('invariant: no double survival penalty', async () => {
  const { client, snap } = await rig('downpour');
  const s = snap();
  const fx = survivalEffects(client);
  assert.equal(s.survival.appliesPenalty, false, 'the layer applies no wet/cold of its own');
  assert.equal(s.survival.ownedBy, 'weather.js:survivalEffects');
  assert.deepEqual(s.effects, fx, 'the survival surface is weather.js\'s, untouched');
  assert.deepEqual(s.survival.effects, fx);
  assert.equal(s.wetRate, undefined, 'no second wetRate on the snapshot');
  assert.equal(s.coldRate, undefined, 'no second coldRate on the snapshot');
  // reading the layer a hundred times must not move the survival numbers
  for (let i = 1; i <= 100; i += 1) assert.deepEqual(snap(T0 + i * 16).effects, fx);
});

await check('invariant: the snapshot is the shape lanes B and C read', async () => {
  const { snap } = await rig('downpour');
  const s = snap();
  for (const key of [
    'provenance', 'mode', 'label', 'ageS', 'prior', 'condition', 'intensity', 'raining', 'effects',
    'flags', 'fx', 'reflections', 'spray', 'fog', 'splash', 'readability', 'rosterBias', 'shelter',
    'motion', 'fetch', 'because',
  ]) {
    assert.ok(key in s, `snapshot exposes ${key}`);
  }
  assert.equal(typeof s.intensity, 'number');
  for (const flag of ['raining', 'snowing', 'fogging', 'wet', 'icy', 'reflections', 'spray', 'splash', 'shelter']) {
    assert.equal(typeof s.flags[flag], 'boolean', `flags.${flag} is a boolean`);
  }
});

// ===========================================================================
// 4. EASING AND REDUCED MOTION
// ===========================================================================
await check('easing: a front rolling in ramps over frames, never snaps', async () => {
  const { client, layer } = await rig('clear');
  const first = layer.update(T0);
  assert.equal(first.intensity, 0);
  await refreshWeather(client, async () => ({
    ok: true, status: 200, headers: { get: () => null }, json: async () => body(CUR.downpour),
  }));
  const trace = [];
  for (let i = 1; i <= 240; i += 1) trace.push(layer.update(T0 + i * (1000 / 60)).intensity);
  assert.ok(trace[0] > 0, 'the street starts taking rain');
  assert.ok(trace[0] < trace[trace.length - 1] * 0.6, `the first frame is a fraction of the settled state (${trace[0]})`);
  for (let i = 1; i < trace.length; i += 1) {
    assert.ok(trace[i] >= trace[i - 1] - 1e-9, `the ramp never dips at frame ${i}`);
  }
  const settled = trace[trace.length - 1];
  assert.ok(Math.abs(settled - trace[trace.length - 30]) < 0.02, 'the ramp settles on the target');
  assert.ok(settled <= 1, 'intensity stays a 0..1 strength');
});

await check('easing: a cleared street dries slowly, then goes dry', async () => {
  const { client, layer } = await rig('downpour');
  layer.update(T0);
  assert.equal(layer.snapshot().reflections.on, true);
  await refreshWeather(client, async () => ({
    ok: true, status: 200, headers: { get: () => null }, json: async () => body(CUR.clear),
  }));
  const afterAWhile = layer.update(T0 + 2000);
  assert.equal(afterAWhile.raining, false, 'the sky stopped');
  assert.equal(afterAWhile.reflections.on, true, 'the street is still wet — it was just pouring');
  assert.ok(afterAWhile.wetness < 0.9, `wetness is falling (${afterAWhile.wetness})`);
  let last = afterAWhile;
  for (let i = 1; i <= 3000; i += 1) last = layer.update(T0 + 2000 + i * (1000 / 60));
  assert.ok(last.wetness < 0.02, `the street dries out (${last.wetness})`);
  assert.equal(last.reflections.on, false);
  assert.equal(last.splash.on, false);
});

await check('reduced motion: no animated ramps and a cut particle budget', async () => {
  const plain = await rig('downpour');
  const calm = await rig('downpour', { reducedMotion: true });
  const a = plain.snap();
  const b = calm.snap();
  assert.equal(b.motion.reducedMotion, true);
  assert.equal(b.flags.reducedMotion, true);
  assert.ok(b.fx.budget <= a.fx.budget * 0.34, `budget ${b.fx.budget} against ${a.fx.budget}`);
  assert.equal(b.intensity, b.targetIntensity, 'reduced motion snaps instead of animating');
  const plainLayer = plain.layer;
  await refreshWeather(plain.client, async () => ({
    ok: true, status: 200, headers: { get: () => null }, json: async () => body(CUR.clear),
  }));
  await refreshWeather(calm.client, async () => ({
    ok: true, status: 200, headers: { get: () => null }, json: async () => body(CUR.clear),
  }));
  const easedPlain = plainLayer.update(T0 + 100).intensity;
  const easedCalm = calm.layer.update(T0 + 100).intensity;
  assert.ok(easedCalm === calm.layer.snapshot().targetIntensity, 'reduced motion never eases');
  assert.notEqual(easedCalm, easedPlain, 'the two paths visibly differ');
  assert.equal(b.fog.on, plain.snap().fog.on, 'static readability cues survive reduced motion');
});

// ===========================================================================
// 5. DETERMINISM
// ===========================================================================
await check('determinism: the same sky deals the same snapshot twice', async () => {
  const a = (await rig('downpour')).snap();
  const b = (await rig('downpour')).snap();
  const strip = ({ at: _at, ...rest }) => rest;
  assert.deepEqual(strip(a), strip(b), 'no hidden dice anywhere in the layer');
});

await check('determinism: a layer never mutates the weather source it reads', async () => {
  const { client, snap } = await rig('drizzle');
  const before = JSON.stringify({ ...client, cfg: undefined });
  snap(T0);
  snap(T0 + 1000);
  const after = JSON.stringify({ ...client, cfg: undefined });
  assert.equal(after, before, 'the layer is a reader, not a writer');
});

// ===========================================================================
console.log(`\nnight_bus_weather_test: ${checks} checks, ${failures} FAILURES`
  + (failures ? ` — ${failedNames.join(' | ')}` : ''));
process.exitCode = failures ? 1 : 0;
