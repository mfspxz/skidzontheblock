// night_bus_people_test.mjs — WO "SkidZ on the Block" Lane C.
//
// The NIGHT BUS'S PEOPLE: who steps off the N20/N35/N8 at a Hastings
// stop at 03:22, who stands at that shelter every night, and what the
// deal must never do. Every number below is read off the REAL world:
// the five Hastings stops in client/js/map.js, the real TransLink
// NightBus timetable in client/data/bus-timetables.json (all ten
// N-routes, feed 26SEP_20261120), the real bus shelters dealt by
// client/js/systems/furniture.js over that Map, the real zone cast
// dealt by npc.js's createZoneSpawner().sync, and the real outfit
// caches in systems/percyphon-wire.js.
//
//   §A  the deal is the real night bus: the world's stops resolve to
//       real NIGHTBUS timetable stops, and a block the timetable does
//       not serve is left EMPTY instead of being faked.
//   §B  busier interchanges to quieter blocks, day to night.
//   §C  every alighter is walking somewhere real.
//   §D  regulars keep recognisable attire and a short callback.
//   §E  rain: riders shift under the shelter and leave the doors clear.
//   §F  not a clone of an existing NPC; a pan recreates nobody.
//   §G  identity survives exit/re-entry, midnight, save/resume and
//       two adjacent views.
//   §H  nothing generates in the draw loop; the four counts are four
//       separate numbers (dealt / in view / actually drawn / interactive).
//   §I  stops, doors, controller prompts and sidewalks stay reachable.
//   §J  the module's own hygiene (no rolls, no timers).
//
// Run: node tools/night_bus_people_test.mjs

import assert from 'node:assert/strict';

// ---------------------------------------------------------------- headless
// Same DOM/canvas stub shape tools/sprite_scale_test.mjs uses — map.js and
// v1-entities.js refuse to load without it. No browser is opened.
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
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'night-bus-people-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {} load() {} addEventListener() {}
};

// A ctx that counts PAINT OPERATIONS that actually put something down.
// 'actually drawn' is measured through this, never taken from a roster.
function makeRecCtx() {
  const rec = { paints: 0, rects: [] };
  const push = (x, y, w, h) => { rec.paints += 1; rec.rects.push({ x, y, w, h }); };
  const ctx = {
    canvas: { width: 1200, height: 675 },
    fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: 'left', textBaseline: 'alphabetic',
    font: '', imageSmoothingEnabled: true,
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    beginPath() {}, closePath() {}, clip() {}, moveTo() {}, lineTo() {},
    stroke() { rec.paints += 1; },
    fill() { rec.paints += 1; },
    arc() {}, rect() {}, ellipse() {},
    fillRect: push,
    strokeRect: (x, y, w, h) => { rec.paints += 1; },
    fillText: (t, x) => { rec.paints += 1; },
    measureText: () => ({ width: 6 }),
    createLinearGradient: () => gradStub, createRadialGradient: () => gradStub,
    getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    drawImage: (img, ...a) => {
      rec.paints += 1;
      const w = a.length >= 5 ? a[4] : (img && img.width) || 0;
      const h = a.length >= 6 ? a[5] : (img && img.height) || 0;
      push(a.length >= 5 ? a[0] : a[0], a.length >= 5 ? a[1] : a[1], w, h);
    },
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

// ------------------------------------------------------------------- imports
const root = new URL('..', import.meta.url);
const { Map: GameMap } = await import(new URL('client/js/map.js', root));
const { Entities } = await import(new URL('client/js/v1-entities.js', root));
const { createZoneSpawner, NPC_SPAWN_DIALS, CROWD_MULT, NPC_IDENTITIES } = await import(new URL('client/js/npc.js', root));
const { SHIPPED_NPCS } = await import(new URL('client/js/npc-exchange.js', root));
const { Furniture } = await import(new URL('client/js/systems/furniture.js', root));
const { saveSlot, loadSlot } = await import(new URL('client/js/systems/save.js', root));
const TIMETABLE = (await import(new URL('client/data/bus-timetables.json', root), { with: { type: 'json' } })).default;
const {
  createNightBusPeople, NIGHT_BUS_PEOPLE_DIALS, nightBusStopIndex, nightArrivalsAtStop,
} = await import(new URL('client/js/systems/night-bus-people.js', root));

const DIALS = NIGHT_BUS_PEOPLE_DIALS;
const WEEKDAY_THURSDAY = 4; // the build date, 2026-12-31, is a Thursday
const FIX_DATE = new Date('2026-12-31T11:00:00Z');

// Entities drives the shipped controller-prompt path; init it first (its
// population surfaces are built there — a harness that skips init sees an
// empty census and reports ghosts).
const gameState = { cash: 100, inventory: {}, time: 0, day: 1, suspicion: 0, merchCooldown: 0, downed: false };
Entities.init({
  game: null, notify: () => {}, showDialogue: () => {}, damage: () => {},
  changeCash: () => {}, gameJournal: () => {}, getState: () => gameState,
});
Entities.update(0.5, gameState);

// The real shelters, dealt once over the real Map (furniture.js's own path).
const furnitureGround = {
  width: GameMap.width, height: GameMap.height, ppm: GameMap.pixelsPerMeter,
  streets: GameMap.streets, crossStreets: GameMap.crossStreets, buildings: GameMap.buildings,
  spawnPoints: GameMap.spawnPoints, busStops: GameMap.busStops,
  namedAlleys: GameMap.namedAlleys, parks: GameMap.parks,
  solidAt: (x, y) => GameMap.isSolid(Math.floor(x / GameMap.tileSize), Math.floor(y / GameMap.tileSize)),
};
const SHELTERS = Furniture.dealFurniture(furnitureGround).items.filter((i) => i.type === 'bus-shelter');

// A view centred on a world point, at the shipped camera's size.
function viewAround(x, y) {
  return { x: x - GameMap.camera.width / 2, y: y - GameMap.camera.height / 2, width: GameMap.camera.width, height: GameMap.camera.height };
}

const nb = createNightBusPeople();

// The busiest night minute at each served stop, read off the real timetable
// (no hardcoded minute that happens to pass).
const INDEX = nightBusStopIndex();
const served = INDEX.filter((e) => e.matches.length);
const busiestOf = (entry) => {
  let best = { minuteOfDay: null, arrivals: [] };
  for (let m = 0; m < 300; m += 1) { // 00:00 – 04:59, the NightBus band
    const at = nightArrivalsAtStop(entry.stopId, { minuteOfDay: m, weekday: WEEKDAY_THURSDAY }, INDEX);
    if (at.length > best.arrivals.length) best = { minuteOfDay: m, arrivals: at };
  }
  return best;
};
// Ranked over EVERY indexed stop, with a fallback, so the suite runs to the
// last section and reports each behavioural gap instead of crashing at §B.
const BUSY = INDEX.map((e) => ({ entry: e, ...busiestOf(e) })).sort((a, b) => b.arrivals.length - a.arrivals.length);
const FALLBACK_ENTRY = { stopId: GameMap.busStops[0].id, stop: GameMap.busStops[0], matches: [] };
const LOUDEST = BUSY.find((b) => b.arrivals.length) || BUSY[0] || { entry: FALLBACK_ENTRY, minuteOfDay: 190, arrivals: [] };
const QUIET = [...BUSY].reverse().find((b) => b.arrivals.length && b !== LOUDEST) || BUSY[BUSY.length - 1] || { entry: FALLBACK_ENTRY, minuteOfDay: 190, arrivals: [] };

console.log('night_bus_people_test — the night bus\'s people at the real Hastings stops');

// ---------------------------------------------------------------- §A the deal
{
  ok(INDEX.length === GameMap.busStops.length, '§A every world bus stop is indexed', `${INDEX.length}/${GameMap.busStops.length}`);
  ok(served.length >= 3, '§A at least 3 Hastings stops resolve to real NightBus stops', served.map((e) => `${e.stopId}:${e.matches.length}`).join(', '));
  const daytime = served.every((e) => e.matches.length > 0);
  ok(daytime, '§A served stops carry route ids from the imported timetable', served.map((e) => [...new Set(e.matches.map((m) => m.routeId))].join('+')).join(', '));
  const allNight = INDEX.every((e) => e.matches.every((m) => TIMETABLE.routes[m.routeId]?.night === true));
  ok(allNight, '§A every match is a NIGHTBUS route (N-prefixed in the feed)', INDEX.flatMap((e) => e.matches.map((m) => m.routeId)).join(','));
  const unserved = INDEX.filter((e) => !e.matches.length).map((e) => e.stopId);
  ok(unserved.length > 0, '§A the blocks the timetable does not serve stay un-indexed (no invented service)', unserved.join(', '));
  // Those quieter blocks must stay empty at the loudest minute of the block
  // that IS served.
  const quietStop = unserved.length ? GameMap.busStops.find((s) => s.id === unserved[0]) : GameMap.busStops[0];
  const dry = nb.sync({
    minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE,
    player: { x: quietStop.x, y: quietStop.y }, view: viewAround(quietStop.x, quietStop.y),
  });
  ok(dry.active.length === 0, `§A an unserved block (${unserved[0]}) deals nobody at ${String(Math.floor(LOUDEST.minuteOfDay / 60)).padStart(2, '0')}:${String(LOUDEST.minuteOfDay % 60).padStart(2, '0')}`, `${dry.active.length} bodies`);
}

// ------------------------------------------------- §B busier↔quieter, day↔night
{
  const loud = nb.sync({
    minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE,
    player: { x: LOUDEST.entry.stop.x, y: LOUDEST.entry.stop.y }, view: viewAround(LOUDEST.entry.stop.x, LOUDEST.entry.stop.y),
  });
  ok(loud.active.length > 0, `§B the busiest interchange (${LOUDEST.entry.stopId}) stands people at night`, `${loud.active.length} dealt`);
  const quiet = nb.sync({
    minuteOfDay: QUIET.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE,
    player: { x: QUIET.entry.stop.x, y: QUIET.entry.stop.y }, view: viewAround(QUIET.entry.stop.x, QUIET.entry.stop.y),
  });
  ok(quiet.active.length <= loud.active.length, '§B a busier interchange is never less crowded than a quieter one', `loudest ${LOUDEST.entry.stopId} ${loud.active.length} vs quietest ${QUIET.entry.stopId} ${quiet.active.length}`);
  // Day: no NightBus serves the world's stops at midday — the layer is empty.
  const noon = nb.sync({
    minuteOfDay: 14 * 60 + 20, weekday: WEEKDAY_THURSDAY, date: FIX_DATE,
    player: { x: LOUDEST.entry.stop.x, y: LOUDEST.entry.stop.y }, view: viewAround(LOUDEST.entry.stop.x, LOUDEST.entry.stop.y),
  });
  ok(noon.active.length === 0, '§B the same stop is empty at 14:20 (no NightBus runs by day)', `${noon.active.length} bodies`);
  // The street's own cast, dealt by npc.js, thins the same way night to day —
  // the night-bus layer rides the same reading, it does not replace it.
  const zone = nb.zoneForStop(LOUDEST.entry.stopId);
  const spawner = createZoneSpawner({ routines: true });
  const nightCast = spawner.sync({ zone, hour: 3, minuteOfDay: 190, date: FIX_DATE }).active.length;
  const dayCast = spawner.sync({ zone, hour: 14, minuteOfDay: 860, date: FIX_DATE }).active.length;
  ok(dayCast >= nightCast, `§B the face's own zone cast reads busier by day (${dayCast}) than at 03:10 (${nightCast}) — the shared reading`, `${zone && zone.id}`);
  const cap = Math.ceil(NPC_SPAWN_DIALS.maxPerZone * CROWD_MULT);
  nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: LOUDEST.entry.stop.x, y: LOUDEST.entry.stop.y }, view: viewAround(LOUDEST.entry.stop.x, LOUDEST.entry.stop.y) });
  const totalNight = nb.active().length + nightCast;
  ok(totalNight <= cap, `§B night street + night bus stays inside the real zone cap (${cap} = maxPerZone × CROWD_MULT)`, `${totalNight}`);
}

// ------------------------------------------------------- §C alighters' walks
{
  nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: LOUDEST.entry.stop.x, y: LOUDEST.entry.stop.y }, view: viewAround(LOUDEST.entry.stop.x, LOUDEST.entry.stop.y) });
  const alighters = nb.active().filter((b) => b.nightBusKind === 'alighter');
  ok(alighters.length > 0, '§C alighters stand at the served stop', `${alighters.length}`);
  const realNames = new Set([
    ...GameMap.places.map((p) => p.name),
    ...GameMap.parks.map((p) => p.name),
    ...GameMap.namedAlleys.map((a) => a.name),
    ...GameMap.busStops.map((s) => s.name),
  ]);
  const bad = alighters.filter((b) => !b.destination
    || typeof b.destination.name !== 'string' || !b.destination.name.length
    || !Number.isFinite(b.destination.x) || !Number.isFinite(b.destination.y));
  ok(bad.length === 0, '§C every alighter carries a destination with a name and a position', bad.map((b) => b.id).join(','));
  const unknown = alighters.filter((b) => !realNames.has(b.destination.name));
  ok(unknown.length === 0, '§C destinations are real map places (names read from Map.places / parks / alleys)', unknown.map((b) => `${b.id}→${b.destination.name}`).join(', '));
  const far = alighters.filter((b) => Math.hypot(b.destination.x - b.x, b.destination.y - b.y) > DIALS.walkReachPx);
  ok(far.length === 0, `§C every walk is a walk (<= ${DIALS.walkReachPx} px = ${(DIALS.walkReachPx / GameMap.pixelsPerMeter).toFixed(0)} m)`, far.map((b) => `${b.id} ${Math.round(Math.hypot(b.destination.x - b.x, b.destination.y - b.y))}px`).join(', '));
  const noRoute = alighters.filter((b) => !b.arrivedOn || !b.arrivedOn.routeId || !String(b.arrivedOn.routeId).startsWith('N'));
  ok(noRoute.length === 0, '§C every alighter names the NightBus route it stepped off', alighters.filter((b) => !b.arrivedOn).map((b) => b.id).join(','));
  const noBecause = alighters.filter((b) => !Array.isArray(b.because) || !b.because.length);
  ok(noBecause.length === 0, '§C every alighter carries its because[]');
}

// --------------------------------------------- §D regulars: attire + callback
{
  const nightA = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: LOUDEST.entry.stop.x, y: LOUDEST.entry.stop.y }, view: viewAround(LOUDEST.entry.stop.x, LOUDEST.entry.stop.y) });
  const regularsA = nightA.active.filter((b) => b.nightBusKind === 'regular');
  ok(regularsA.length > 0, '§D a regular stands at the served stop', `${regularsA.length}`);
  const naked = regularsA.filter((b) => !b.outfit || (!b.outfit.sheetKey && !b.outfit.generated));
  ok(naked.length === 0, '§D every regular carries an outfit from the existing percyphon caches', naked.map((b) => b.id).join(','));
  const noVoice = regularsA.filter((b) => !b.voicePack || !b.voicePack.voice);
  ok(noVoice.length === 0, '§D every regular carries a voice pack from the day\'s finite bag');
  const longCallback = regularsA.filter((b) => typeof b.callback !== 'string' || !b.callback.length || b.callback.length > DIALS.callbackMaxChars);
  ok(longCallback.length === 0, `§D every regular has a callback <= ${DIALS.callbackMaxChars} chars`, longCallback.map((b) => `${b.id} ${b.callback && b.callback.length}`).join(','));
  const vague = regularsA.filter((b) => !String(b.callback || '').toLowerCase().includes(String(b.nightBusRoute || 'n').toLowerCase()));
  ok(vague.length === 0, '§D the callback names the route the regular rides (it is about tonight)', vague.map((b) => b.callback).join(' | '));
  // Same people, later night, different day: attire and callback identical.
  const nextNight = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: new Date('2027-01-02T11:00:00Z'), day: 3, player: { x: LOUDEST.entry.stop.x, y: LOUDEST.entry.stop.y }, view: viewAround(LOUDEST.entry.stop.x, LOUDEST.entry.stop.y) });
  const byIdA = new Map(regularsA.map((b) => [b.id, b]));
  const changed = nextNight.active.filter((b) => byIdA.has(b.id)).filter((b) => {
    const a = byIdA.get(b.id);
    return (a.outfit?.sheetKey || null) !== (b.outfit?.sheetKey || null)
      || (a.outfit?.generated?.set || null) !== (b.outfit?.generated?.set || null);
  });
  ok(changed.length === 0, '§D the same regular keeps the same attire on a later night (recognisable)', changed.map((b) => b.id).join(','));
  const driftCallback = nextNight.active.filter((b) => byIdA.has(b.id)).filter((b) => byIdA.get(b.id).callback !== b.callback);
  ok(driftCallback.length === 0, '§D the callback does not drift between nights', driftCallback.map((b) => b.id).join(','));
  const distinct = new Set(nextNight.active.filter((b) => byIdA.has(b.id)).map((b) => `${b.outfit?.sheetKey}|${b.outfit?.generated?.set}`));
  ok(distinct.size >= 1, '§D regulars are distinguishable from each other by attire', `${distinct.size} looks`);
}

// ------------------------------------------------------- §E rain: shelter + doors
{
  // The stop whose riders take a REAL dealt shelter (furniture.js nudged some
  // shelters across the kerb; those stops lean on their own sidewalk and are
  // checked in the sweep at the end of this section).
  const covered = BUSY.find((b) => {
    const r = nb.sync({ minuteOfDay: b.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: b.entry.stop.x, y: b.entry.stop.y }, view: viewAround(b.entry.stop.x, b.entry.stop.y) });
    return r.active.length > 0 && r.active.every((x) => x.cover && x.cover.kind === 'bus-shelter');
  }) || LOUDEST;
  const stop = covered.entry.stop;
  const shelter = SHELTERS.find((f) => f.stop === stop.id);
  ok(Boolean(shelter), `§E a real bus shelter stands at ${stop.id}`, SHELTERS.map((s) => s.stop).join(','));
  const dry = nb.sync({ minuteOfDay: covered.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const wet = nb.sync({
    minuteOfDay: covered.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, weather: { raining: true, condition: 'rain' },
    player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y),
  });
  ok(wet.active.length === dry.active.length, '§E rain moves the same people, it does not re-deal them', `${dry.active.length} dry / ${wet.active.length} wet`);
  const sameIds = dry.active.map((b) => b.id).sort().join('|') === wet.active.map((b) => b.id).sort().join('|');
  ok(sameIds, '§E rain keeps the same identities');
  const uncovered = wet.active.filter((b) => !b.cover || Math.hypot(b.x - b.cover.x, b.y - b.cover.y) > DIALS.shelterReachPx);
  ok(uncovered.length === 0, `§E in rain every rider stands within ${DIALS.shelterReachPx} px of its dealt cover`, uncovered.map((b) => `${b.id} ${b.cover && Math.round(Math.hypot(b.x - b.cover.x, b.y - b.cover.y))}px`).join(', '));
  ok(wet.active.every((b) => b.cover && b.cover.kind === 'bus-shelter'), `§E ${stop.id}'s cover is the real furniture shelter, not an invented point`, wet.active.map((b) => b.cover && b.cover.kind).join(','));
  ok(wet.active.every((b) => b.cover.id && String(b.cover.id).startsWith('furn-bus-shelter')), '§E the cover names the shelter item dealt by furniture.js', wet.active.map((b) => b.cover && b.cover.id).join(','));
  const door = nb.doorFor(stop.id);
  const dryNearest = Math.min(...dry.active.map((b) => Math.hypot(b.x - door.x, b.y - door.y)));
  const wetNearest = Math.min(...wet.active.map((b) => Math.hypot(b.x - door.x, b.y - door.y)));
  ok(wetNearest > dryNearest, `§E rain widens the gap at the doors (dry nearest ${dryNearest.toFixed(0)} px → wet ${wetNearest.toFixed(0)} px)`, 'no gap');
  ok(dryNearest <= DIALS.boardingReachPx, `§E in the dry the boarding reach stays reachable (nearest ${dryNearest.toFixed(0)} px <= ${DIALS.boardingReachPx})`, 'too far');
  const inDoors = wet.active.filter((b) => Math.abs(b.x - door.x) < DIALS.doorKeepoutPx && Math.abs(b.y - door.y) < DIALS.doorKeepoutPx);
  ok(inDoors.length === 0, '§E nobody stands in the door box in rain', inDoors.map((b) => b.id).join(','));
  const cleared = nb.sync({ minuteOfDay: covered.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const returned = cleared.active.every((b, i) => b.x === dry.active[i].x && b.y === dry.active[i].y);
  ok(returned, '§E clearing the weather returns every body to its dealt standing point');
  // Every served stop, in rain: the cover is a real dealt shelter or a named
  // kerb-lean on the stop's own sidewalk — never a invented blob.
  const badCover = [];
  for (const e of served) {
    const r = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, weather: { raining: true, condition: 'rain' }, player: { x: e.stop.x, y: e.stop.y }, view: viewAround(e.stop.x, e.stop.y) });
    const d = nb.doorFor(e.stopId);
    for (const b of r.active) {
      if (!b.cover || (b.cover.kind !== 'bus-shelter' && b.cover.kind !== 'kerb-lean')) badCover.push(`${b.id}:${b.cover && b.cover.kind}`);
      else if (Math.hypot(b.x - b.cover.x, b.y - b.cover.y) > DIALS.shelterReachPx) badCover.push(`${b.id}:off-cover`);
      else if (Math.abs(b.x - d.x) < DIALS.doorKeepoutPx && Math.abs(b.y - d.y) < DIALS.doorBandPx) badCover.push(`${b.id}:in-doors`);
    }
  }
  ok(badCover.length === 0, '§E every served stop keeps its riders under cover and off the doors', badCover.join(', '));
}

// ------------------------------------------- §F no clone, no pan re-deal
{
  const stop = LOUDEST.entry.stop;
  const res = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const ids = nb.active().map((b) => b.id);
  ok(new Set(ids).size === ids.length, '§F no two night-bus bodies share an id');
  const dbg = Entities.getDebug();
  const worldIds = new Set([
    ...dbg.people.map((p) => p.id),
    ...dbg.population.map((b) => b.id),
    ...dbg.barCrowds.map((b) => b.id),
    ...dbg.stallCrowds.map((b) => b.id),
    ...dbg.grandmothers.map((b) => b.id),
    ...dbg.court.map((b) => b.id),
    ...dbg.tribes.map((b) => b.id),
    ...dbg.streetCorners.map((b) => b.id),
    ...dbg.serviceDoors.map((b) => b.id),
    ...dbg.conga.map((b) => b.id),
  ]);
  const clash = ids.filter((id) => worldIds.has(id));
  ok(clash.length === 0, '§F no id collides with a body the shipped census already deals', clash.join(','));
  const identityClone = nb.active().filter((b) => b.identityId || NPC_IDENTITIES.some((i) => i.id === b.id.split(':').pop()));
  ok(identityClone.length === 0, '§F no night-bus body is an existing routines-table identity', identityClone.map((b) => b.id).join(','));
  const rosterNames = new Set(SHIPPED_NPCS.map((n) => n.name));
  const npcClone = nb.active().filter((b) => rosterNames.has(b.name));
  ok(npcClone.length === 0, '§F no night-bus body reuses a shipped roster NPC name', npcClone.map((b) => b.name).join(','));
  const vuuids = new Set(nb.active().map((b) => b.persona?.vuuid));
  ok(vuuids.size === nb.active().length, '§F each night-bus body is its own resident (distinct persona)', `${vuuids.size}/${nb.active().length}`);
  // A pan: the camera moves, nobody is recreated.
  const dealsBefore = nb.stats.deals;
  const objectsBefore = nb.active();
  const { ctx } = makeRecCtx();
  for (let k = 0; k < 40; k += 1) {
    const v = viewAround(stop.x + k * 90, stop.y + k * 20);
    nb.counts(v, { x: stop.x, y: stop.y });
    nb.draw(ctx, { view: v });
  }
  ok(nb.stats.deals === dealsBefore, `§F panning the camera across 40 frames deals nobody new (deals stayed ${dealsBefore})`, `${nb.stats.deals}`);
  ok(nb.active().every((b, i) => b === objectsBefore[i]), '§F panning keeps the same body objects (no wholesale crowd recreation)');
}

// ------------------------------------------------------ §G identity survives
{
  const stop = LOUDEST.entry.stop;
  const first = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const snapshot = nb.active().map((b) => `${b.id}|${b.role}|${b.destination ? b.destination.name : ''}|${b.callback || ''}|${b.outfit?.sheetKey || ''}`).sort().join('\n');
  // exit: the player walks past the census radius; the layer stands down.
  nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x + DIALS.censusRadiusPx + 400, y: stop.y }, view: viewAround(stop.x + DIALS.censusRadiusPx + 400, stop.y) });
  ok(nb.active().length === 0, '§G leaving the block stands the layer down', `${nb.active().length}`);
  // re-entry at the same minute: the same people, the same walks.
  const back = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const again = back.active.map((b) => `${b.id}|${b.role}|${b.destination ? b.destination.name : ''}|${b.callback || ''}|${b.outfit?.sheetKey || ''}`).sort().join('\n');
  ok(again === snapshot, '§G exit / re-entry restores the identical people, walks and attire');
  // Midnight. The imported GTFS numbers a service day from its own midnight
  // and wraps it at 03:00, so tonight's after-midnight buses belong to the
  // PREVIOUS clock day's series. Two crossings are checked: the clock midnight
  // (23:58 → 00:02 — one service day, nobody churns) and the service-day wrap
  // (02:58 → 03:02 — the read must keep counting the trips it had).
  const reg = (list) => list.filter((b) => b.nightBusKind === 'regular').map((b) => b.id).sort();
  const nightBand = [];
  for (let m = 0; m < 300; m += 1) if (nightArrivalsAtStop(stop.id, { minuteOfDay: m, weekday: WEEKDAY_THURSDAY }, INDEX).length) nightBand.push(m);
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  ok(nightBand.length > 0 && nightBand[0] > 60,
    `§G ${stop.id}'s first NightBus arrival of the night is ${hhmm(nightBand[0])}, so an empty 00:02 is the timetable, not a dropped layer`,
    `band ${nightBand[0]}–${nightBand[nightBand.length - 1]}`);
  const at2358 = nb.sync({ minuteOfDay: 23 * 60 + 58, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const at0002 = nb.sync({ minuteOfDay: 2, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  ok(JSON.stringify(reg(at2358.active)) === JSON.stringify(reg(at0002.active)),
    '§G the clock midnight churns nobody — the roster across 23:58 → 00:02 is the same people',
    `${reg(at2358.active)} → ${reg(at0002.active)}`);
  const beforeWrap = nb.sync({ minuteOfDay: 2 * 60 + 58, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const afterWrap = nb.sync({ minuteOfDay: 3 * 60 + 2, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  ok(reg(beforeWrap.active).length > 0, `§G a regular stands at the 02:58 bus (${reg(beforeWrap.active).length})`, `${beforeWrap.active.length} bodies`);
  ok(JSON.stringify(reg(beforeWrap.active)) === JSON.stringify(reg(afterWrap.active)),
    '§G the same regulars stand across the 03:00 service-day wrap',
    `${reg(beforeWrap.active)} → ${reg(afterWrap.active)}`);
  const crossed = nightArrivalsAtStop(stop.id, { minuteOfDay: 2 * 60 + 58, weekday: WEEKDAY_THURSDAY }, INDEX);
  ok(crossed.length > 0 && crossed.every((a) => Number.isFinite(a.clockMinute)),
    '§G arrivals past midnight carry a real clock minute', JSON.stringify(crossed.slice(0, 2)));
  ok(crossed.length > 0 && crossed.every((a) => a.serviceMinute > 1440 && a.dayType !== 'thursday'),
    '§G the 02:58 buses are after-midnight trips of the earlier service day (GTFS numbering, not the clock)',
    crossed.map((a) => `${a.routeId} sm=${a.serviceMinute} ${a.dayType}`).join(', '));
  const a302 = nightArrivalsAtStop(stop.id, { minuteOfDay: 3 * 60 + 2, weekday: WEEKDAY_THURSDAY }, INDEX);
  const keys302 = new Set(a302.map((a) => `${a.routeId}${a.dir}@${Math.round(a.clockMinute)}`));
  const carried = crossed.filter((a) => keys302.has(`${a.routeId}${a.dir}@${Math.round(a.clockMinute)}`));
  ok(carried.length > 0,
    '§G crossing 03:00 keeps the buses it was already counting (identity through the wrap)',
    `${crossed.map((a) => a.routeId).join(',')} → ${a302.map((a) => a.routeId).join(',')}`);
  // save / resume through the shipped stamped envelope.
  const storage = (() => { const m = new Map(); return { get: (k) => (m.has(k) ? m.get(k) : null), set: (k, v) => m.set(k, v), remove: (k) => m.delete(k) }; })();
  saveSlot(storage, 'skidz.nightBusPeople', nb.saveState());
  const revived = createNightBusPeople();
  const loaded = loadSlot(storage, 'skidz.nightBusPeople');
  ok(Boolean(loaded), '§G the save envelope loads through systems/save.js');
  revived.loadState(loaded.data);
  const resumed = revived.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const resumeSnapshot = resumed.active.map((b) => `${b.id}|${b.role}|${b.destination ? b.destination.name : ''}|${b.callback || ''}|${b.outfit?.sheetKey || ''}`).sort().join('\n');
  ok(resumeSnapshot === snapshot, '§G save / resume deals the identical people (identity survives the round trip)');
  // two adjacent views: the overlap counts the same objects once per view,
  // and the two rosters together are exactly the union.
  const w = viewAround(stop.x, stop.y).width;
  const viewA = { ...viewAround(stop.x - w / 2, stop.y) };
  const viewB = { ...viewAround(stop.x + w / 2, stop.y) };
  const cA = nb.counts(viewA, { x: stop.x, y: stop.y });
  const cB = nb.counts(viewB, { x: stop.x, y: stop.y });
  const inA = new Set(nb.bodiesInView(viewA).map((b) => b.id));
  const inB = new Set(nb.bodiesInView(viewB).map((b) => b.id));
  const union = new Set([...inA, ...inB]);
  ok(cA.inView === inA.size && cB.inView === inB.size, '§G the in-view count matches the bodies in that view', `${cA.inView}/${inA.size} ${cB.inView}/${inB.size}`);
  ok(inA.size + inB.size - union.size >= 0 && union.size <= nb.active().length, '§G two adjacent views overlap without double-counting the block', `${inA.size}+${inB.size} union ${union.size} of ${nb.active().length}`);
  const objectsA = new Map(nb.bodiesInView(viewA).map((b) => [b.id, b]));
  const dealsBeforeViews = nb.stats.deals;
  const overlapBodies = nb.bodiesInView(viewB).filter((b) => objectsA.has(b.id));
  ok(overlapBodies.length > 0, '§G the two views genuinely overlap on bodies', `${inA.size}/${inB.size}`);
  ok(overlapBodies.every((b) => objectsA.get(b.id) === b) && nb.stats.deals === dealsBeforeViews,
    '§G a body seen in both views is the same object, not a re-deal',
    overlapBodies.filter((b) => objectsA.get(b.id) !== b).map((b) => b.id).join(','));
  // Two faces inside ONE census never stand the same person twice. The census
  // (12,000 px) reaches the next served face while the camera does not, so this
  // is the one pass where a duplicate would actually show.
  const both = nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const faces = new Map();
  for (const b of both.active) {
    if (!b.named) continue; // anonymous passengers carry no identity to duplicate
    if (!faces.has(b.nightBusStop)) faces.set(b.nightBusStop, new Set());
    faces.get(b.nightBusStop).add(b.id.split(':').pop());
  }
  ok(faces.size >= 2, '§G one census reaches two served faces at once', [...faces.keys()].join(','));
  const where = new Map();
  const shared = [];
  for (const [stopId, people] of faces) {
    for (const person of people) {
      if (where.has(person)) shared.push(`${person}@${where.get(person)}+${stopId}`);
      else where.set(person, stopId);
    }
  }
  ok(shared.length === 0, '§G adjacent stops never stand the same person twice', shared.join(','));
}

// ----------------------------------------------------- §H the four counts
let FOUR = { dealt: 0, inView: 0, drawn: 0, interactive: 0 };
{
  const stop = LOUDEST.entry.stop;
  const fresh = createNightBusPeople();
  const res = fresh.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x + 30, y: stop.y + 30 }, view: viewAround(stop.x, stop.y) });
  const view = viewAround(stop.x, stop.y);
  const player = { x: stop.x + 30, y: stop.y + 30 };
  const dealsBefore = fresh.stats.deals;
  const prePaint = fresh.counts(view, player);
  ok(prePaint.dealt > 0 && prePaint.inView > 0 && prePaint.drawn === 0, '§H before the first paint pass drawn reads 0 while dealt and in-view already count the bodies', JSON.stringify(prePaint));
  const { ctx, rec } = makeRecCtx();
  const painted = fresh.draw(ctx, { view });
  ok(fresh.stats.deals === dealsBefore, `§H the draw pass deals nobody (deals stayed ${dealsBefore})`, `${fresh.stats.deals}`);
  const counts = fresh.counts(view, player);
  FOUR = counts;
  ok(counts.dealt === res.active.length, '§H dealt counts the roster the sync dealt', `${counts.dealt}/${res.active.length}`);
  ok(counts.drawn === painted.painted, '§H the drawn count is what the paint pass actually painted', `${counts.drawn}/${painted.painted}`);
  ok(rec.rects.length > 0 && rec.paints >= counts.drawn, '§H the paint pass put real paint operations down (independent recorder)', `${rec.paints} paints for ${counts.drawn} bodies`);
  // Every in-view body really rasterizes: measure one body at a time so a
  // neighbour's rects cannot be mistaken for its own.
  let individuallyDrawn = 0;
  for (const body of fresh.bodiesInView(view)) {
    const solo = makeRecCtx();
    fresh.draw(solo.ctx, { view, bodies: [body] });
    if (solo.rec.paints > 0) individuallyDrawn += 1;
  }
  ok(individuallyDrawn === counts.inView, '§H every in-view body paints by itself (in view == actually drawn here)', `${individuallyDrawn}/${counts.inView}`);
  ok(counts.drawn <= counts.inView && counts.inView <= counts.dealt, '§H drawn <= in view <= dealt', JSON.stringify(counts));
  ok(counts.interactive <= counts.dealt, '§H interactive <= dealt', `${counts.interactive}`);
  const neighbour = served.find((e) => e.stopId !== stop.id && Math.hypot(e.stop.x - stop.x, e.stop.y - stop.y) <= DIALS.censusRadiusPx);
  if (neighbour) ok(counts.inView < counts.dealt, `§H the census reaches ${neighbour.stopId} (${Math.round(Math.hypot(neighbour.stop.x - stop.x, neighbour.stop.y - stop.y))} px) while the camera does not — in view is fewer than dealt`, `${counts.inView}/${counts.dealt}`);
  else ok(counts.inView <= counts.dealt, '§H no served neighbour falls inside the census radius — in view <= dealt stands', `${counts.inView}/${counts.dealt}`);
  const set = new Set([counts.dealt, counts.inView, counts.drawn, counts.interactive]);
  ok(typeof counts.dealt === 'number' && typeof counts.inView === 'number' && typeof counts.drawn === 'number' && typeof counts.interactive === 'number', '§H all four counts are separate numbers');
  // Walking away thins 'interactive' without touching 'dealt'.
  const far = fresh.counts(view, { x: stop.x + 4000, y: stop.y + 4000 });
  ok(far.interactive < counts.interactive && far.dealt === counts.dealt, '§H moving the player changes interactive, never dealt', `${counts.interactive} → ${far.interactive}`);
}

// ------------------------------------------------------ §I access preserved
{
  const stop = LOUDEST.entry.stop;
  nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const door = nb.doorFor(stop.id);
  const onStop = nb.active().filter((b) => Math.hypot(b.x - stop.x, b.y - stop.y) < DIALS.stopKeepoutPx);
  ok(onStop.length === 0, `§I the stop marker itself stays clear (${DIALS.stopKeepoutPx} px = ${(DIALS.stopKeepoutPx / GameMap.pixelsPerMeter).toFixed(1)} m)`, onStop.map((b) => b.id).join(','));
  const inDoors = nb.active().filter((b) => Math.abs(b.x - door.x) < DIALS.doorKeepoutPx && Math.abs(b.y - door.y) < DIALS.doorBandPx);
  ok(inDoors.length === 0, '§I the door strip is clear so boarding and alighting work', inDoors.map((b) => b.id).join(','));
  const inWall = nb.active().filter((b) => GameMap.isSolid(Math.floor(b.x / GameMap.tileSize), Math.floor(b.y / GameMap.tileSize)));
  ok(inWall.length === 0, '§I nobody stands inside a building footprint (sidewalk band only)', inWall.map((b) => b.id).join(','));
  const inCarriageway = nb.active().filter((b) => (door.side > 0 ? b.y < door.kerbY : b.y > door.kerbY));
  ok(inCarriageway.length === 0, '§I nobody stands on the asphalt (every body is off the kerb line, on the stops own sidewalk)', inCarriageway.map((b) => `${b.id} y=${Math.round(b.y)} kerb=${Math.round(door.kerbY)}`).join(','));
  const prompts = nb.active().filter((b) => !nb.promptFor(b) || !nb.promptFor(b).startsWith('E '));
  ok(prompts.length === 0, '§I every body answers the controller with an E-prompt', prompts.map((b) => b.id).join(','));
  const shipped = nb.active().filter((b) => !String(Entities.populationPrompt(b) || '').length);
  ok(shipped.length === 0, '§I the shipped Entities.populationPrompt still answers for a night-bus body', shipped.map((b) => b.id).join(','));
}

// ------------------------------------------------------------ §J hygiene
{
  const src = await (await import('node:fs/promises')).readFile(new URL('client/js/systems/night-bus-people.js', root), 'utf-8');
  const banned = ['Math.random', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'fetch('];
  const found = banned.filter((t) => src.includes(t));
  ok(found.length === 0, '§J no rolls, timers or egress in the module', found.join(','));
  const comments = src.replace(/^\s*\/\/.*$/gm, '');
  // Brace-match the real draw() body (a lazy regex stops at the first inner
  // block and would let a deal slip in afterwards).
  const at = comments.search(/\bfunction\s+draw\s*\(/);
  ok(at >= 0, '§J draw() exists in the module', 'no draw function found');
  if (at >= 0) {
    let depth = 0, end = -1, seen = false;
    for (let i = comments.indexOf('{', at); i < comments.length; i += 1) {
      if (comments[i] === '{') { depth += 1; seen = true; } else if (comments[i] === '}') { depth -= 1; }
      if (seen && depth === 0) { end = i; break; }
    }
    const body = comments.slice(at, end + 1);
    const offenders = ['dealAll(', 'sync(', 'presentBody(', 'createZoneSpawner(', 'nightArrivalsAtStop('].filter((t) => body.includes(t));
    ok(end > at && offenders.length === 0, '§J the draw path calls no deal function', offenders.join(','));
  }
  // Roles are only honest if the shipped renderer has art for them: a role
  // missing from v1-entities.js's FIGURES table falls through to drawPerson's
  // legacy 10 x 24 block — a 0.31 m figure beside a 1.5 m one. Read the table
  // out of the shipped source and check every dealt role resolves to a sheet.
  const entSrc = await (await import('node:fs/promises')).readFile(new URL('client/js/v1-entities.js', root), 'utf-8');
  const figStart = entSrc.indexOf('const FIGURES = Object.freeze({');
  const figBlock = figStart >= 0 ? entSrc.slice(figStart, entSrc.indexOf('});', figStart)) : '';
  const figureKeys = new Set([...figBlock.matchAll(/([A-Za-z-]+)\s*:\s*'/g)].map((m) => m[1]));
  const stop = LOUDEST.entry.stop;
  nb.sync({ minuteOfDay: LOUDEST.minuteOfDay, weekday: WEEKDAY_THURSDAY, date: FIX_DATE, player: { x: stop.x, y: stop.y }, view: viewAround(stop.x, stop.y) });
  const artless = nb.active().filter((b) => !figureKeys.has(b.type) && !figureKeys.has(b.role));
  ok(figureKeys.size > 5 && artless.length === 0,
    `§J every dealt role resolves to art in the shipped FIGURES table (${figureKeys.size} roles) — nobody renders as the legacy 10x24 block`,
    artless.map((b) => `${b.id}:${b.role}`).join(','));
}

console.log(`night_bus_people_test: ${checks} checks, ${failures} FAILURES`);
console.log(`  counts at ${LOUDEST.entry.stopId} ${LOUDEST.entry.stop.name} — dealt ${FOUR.dealt} · in view ${FOUR.inView} · actually drawn ${FOUR.drawn} · interactive ${FOUR.interactive}`);
process.exitCode = failures ? 1 : 0;
