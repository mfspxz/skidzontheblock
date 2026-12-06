// spawn_traffic_test.mjs — SPAWN & TRAFFIC, ZACK'S RULINGS
// (2026-11-23, receipts/SPAWN-TRAFFIC.md; Hall of Fame #1).
//
//   §A  every spawn/respawn point stands on the sidewalk —
//       geometry against the road network: outside every
//       roadway rect, clear of every car lane line by more
//       than a car's reach, body fits the ground, and the
//       body's box never touches a road rect (bus rects live
//       inside road rects, so no bus can reach it either).
//   §B  buses run on the real schedule: R5 arrivals at a stop
//       gap at the published midday headways (9 min eastbound /
//       12 westbound, TransLink GTFS via the Canada Transit
//       Atlas); at 03:30 every route is past its last trip and
//       the street carries zero buses; a body standing IN the
//       road between buses takes zero bus hits — long empty
//       stretches are the dealt norm, not an accident.
//   §C  the shipped loop: a fresh body standing still at spawn
//       for 600 frames takes no traffic damage (Session Two's
//       F3, re-measured); a dealt car in normal loop play runs
//       the player over at CAR_TUNING weight through the
//       damage funnel; a car kill stains cause 'traffic'.
//
// Run: node tools/spawn_traffic_test.mjs

import { readFile } from 'node:fs/promises';
import { dirname as __dirname_of } from 'node:path';
import { sep as __sep, join as __join } from 'node:path';
import { fileURLToPath as __f2u, pathToFileURL as __pathToFileURL } from 'node:url';
const __dirname = __dirname_of(__f2u(import.meta.url));
// Repo-relative client root. This gate named the factory machine's
// checkout by hand, so it could not run anywhere else (2026-12-06).
const CLIENT_ROOT = (() => {
  const p = __join(__dirname, '..', 'client').split(__sep).join('/');
  return p + '/';
})();
const __HERE_URL = __pathToFileURL(__dirname + '/').href;


const listeners = new Map();
function addListener(type, fn) {
  if (!listeners.has(type)) listeners.set(type, []);
  listeners.get(type).push(fn);
}
function dispatch(type, event) {
  for (const fn of listeners.get(type) || []) fn(event);
}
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
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
});
globalThis.document = {
  getElementById: (id) => (id === 'game' ? canvasStub : elStub()),
  querySelector: () => elStub(), querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener: addListener, removeEventListener() {},
  body: elStub(), documentElement: elStub(), hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = addListener;
globalThis.removeEventListener = () => {};
const rafQueue = [];
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
const storeMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'spawn-traffic-test', maxTouchPoints: 0 }, configurable: true });
globalThis.fetch = async (url) => {
  const path = String(url).split('?')[0];
  let file = null;
  if (path.startsWith('file://')) file = decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, '')); // file:///C:/x -> C:/x, file:///home/x -> /home/x
  else if (!path.startsWith('http')) file = `${CLIENT_ROOT}${path.replace(/^\//, '')}`;
  if (file) {
    try {
      const text = await readFile(file, 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
    } catch { /* fall through to 404 */ }
  }
  return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
};
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };
globalThis.Audio = class {
  constructor() { this.src = ''; this.loop = false; this.volume = 1; this.currentTime = 0; }
  play() { return Promise.resolve(); }
  pause() {}
  load() {}
  addEventListener() {}
};

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const root = '../client/js/';
const { Map: GameMap } = await import(`${root}map.js`);
const { CAR_TUNING } = await import(`${root}v1-entities.js`);
const Transit = await import(`${root}transit.js`);
const { BUS_ROUTES, BUS_TUNING } = await import(`${root}minigames-extra.js`);
const { departureSeriesMin, scheduledHeadwayMin } = await import(`${root}bus-schedule.js`);

// ---- §A: the sidewalk, geometrically ---------------------------
{
  const T = GameMap.tileSize;
  const fits = (x, y) => {
    for (let ty = Math.floor((y - 8) / T); ty <= Math.floor((y + 8 - 0.0001) / T); ty += 1) {
      for (let tx = Math.floor((x - 6) / T); tx <= Math.floor((x + 6 - 0.0001) / T); tx += 1) {
        if (GameMap.isSolid(tx, ty)) return false;
      }
    }
    return true;
  };
  const roads = [...GameMap.streets, ...GameMap.crossStreets];
  for (const p of GameMap.spawnPoints) {
    const inRoad = roads.filter((r) => p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height);
    check(`§A ${p.name}: outside every roadway rect`, inRoad.length === 0, inRoad.map((r) => r.name).join(','));
    const boxHitsRoad = roads.some((r) => p.x - 6 < r.x + r.width && p.x + 6 > r.x && p.y - 8 < r.y + r.height && p.y + 8 > r.y);
    check(`§A ${p.name}: the body's box touches no road rect (no bus rect can reach it)`, !boxHitsRoad);
    check(`§A ${p.name}: the body fits the ground it stands on`, fits(p.x, p.y));
    // Car lanes ride ±18 off avenue centrelines, ±15 off cross
    // centrelines; a car's longest reach is its clip radius
    // (22). A standing body must clear every lane line by more.
    let minLane = Infinity;
    for (const a of GameMap.streets) for (const off of [-18, 18]) minLane = Math.min(minLane, Math.abs(p.y - (a.centerY + off)));
    for (const c of GameMap.crossStreets) for (const off of [-15, 15]) minLane = Math.min(minLane, Math.abs(p.x - (c.centerX + off)));
    check(`§A ${p.name}: clears every car lane line by > 22px (min ${minLane.toFixed(0)}px)`, minLane > 22);
  }
}

// ---- §B: the real schedule --------------------------------------
{
  const routes = GameMap.transit.sim.routes.map((r) => ({ id: r.id, path: r.path, speedPxS: r.speedPxS, schedule: true }));

  // The table itself, at the data level.
  check('§B table: R5 eastbound is not running at 03:30 (last trip 1:36am)',
    scheduledHeadwayMin('R5', 'a', 210) === null);
  check('§B table: R5 eastbound midday headway is the published 9',
    scheduledHeadwayMin('R5', 'a', 720) === 9, String(scheduledHeadwayMin('R5', 'a', 720)));
  check('§B table: R5 westbound midday headway is the published 12',
    scheduledHeadwayMin('R5', 'b', 720) === 12, String(scheduledHeadwayMin('R5', 'b', 720)));
  const seriesA = departureSeriesMin('R5', 'a');
  check('§B table: R5 eastbound deals a full service day (>100 departures)',
    seriesA.length > 100, `${seriesA.length}`);

  // Arrivals at a stop over a simulated midday hour.
  const client = Transit.createTransitClient({ simRoutes: routes });
  const arrivals = new Map();
  const prev = new Map();
  for (let t = 0; t <= 3600; t += 1) {
    const vs = Transit.updateSimulation(client.sim, 1, client.cfg, 12 + t / 3600);
    for (const v of vs) {
      if (v.routeId !== 'R5' || v.atStopIndex !== 3) continue;
      const dir = v.id.split(':')[2];
      const was = prev.get(v.id);
      if (v.dwelling && !was) {
        if (!arrivals.has(dir)) arrivals.set(dir, []);
        arrivals.get(dir).push(t);
      }
      prev.set(v.id, v.dwelling);
    }
  }
  for (const [dir, published] of [['a', 9], ['b', 12]]) {
    const ts = arrivals.get(dir) || [];
    const gaps = ts.slice(1).map((x, i) => (x - ts[i]) / 60);
    const mean = gaps.reduce((s, g) => s + g, 0) / Math.max(1, gaps.length);
    check(`§B R5 direction ${dir}: arrivals at the stop gap at the published ${published} min (mean ${mean.toFixed(1)})`,
      gaps.length >= 3 && Math.abs(mean - published) <= published * 0.2,
      `arrivals=${ts.length} gaps=${gaps.map((g) => g.toFixed(1)).join(',')}`);
  }

  // 03:30: the street is empty of buses.
  const night = Transit.createTransitClient({ simRoutes: routes });
  let present = 0;
  for (let t = 0; t <= 600; t += 5) present += Transit.updateSimulation(night.sim, 5, night.cfg, 3.5 + t / 3600).length;
  check('§B at 03:30 every route is past its last trip — zero buses on the street', present === 0, `${present}`);

  // Standing IN the road between buses: zero bus hits, and the
  // empty stretches are long. Rect derivation mirrors map.js
  // toBusRect for the horizontal Hastings lane.
  const road = Transit.createTransitClient({ simRoutes: routes });
  const stopX = GameMap.busStops[2].x;
  const laneY = GameMap.busStops[0].y;
  let overlapSamples = 0;
  let samples = 0;
  let longestClear = 0;
  let clear = 0;
  for (let t = 0; t <= 3600; t += 1) {
    const vs = Transit.updateSimulation(road.sim, 1, road.cfg, 12 + t / 3600);
    samples += 1;
    let hit = false;
    for (const v of vs) {
      if (v.kind !== 'bus' || v.x === null) continue;
      const route = BUS_ROUTES.find((r) => r.id === v.routeId) || BUS_ROUTES[0];
      const length = route.length || 104;
      const rect = { x: v.x - length / 2, y: v.y - BUS_TUNING.busHeight / 2, width: length, height: BUS_TUNING.busHeight };
      const body = { x: stopX - 6, y: laneY - 8, width: 12, height: 16 };
      if (body.x < rect.x + rect.width && body.x + body.width > rect.x && body.y < rect.y + rect.height && body.y + body.height > rect.y) { hit = true; break; }
    }
    if (hit) { overlapSamples += 1; clear = 0; } else { clear += 1; longestClear = Math.max(longestClear, clear); }
  }
  check(`§B standing in the road at midday: bus contact is rare (${(100 * overlapSamples / samples).toFixed(1)}% of seconds)`,
    overlapSamples / samples < 0.1, `${overlapSamples}/${samples}`);
  check(`§B between buses the road stands empty for minutes at a time (longest clear ${longestClear}s ≥ 240s)`,
    longestClear >= 240, `${longestClear}s`);
}

// ---- §D: WO-1 — the real GTFS timetable, dealt ------------------
// The data of record is client/data/bus-timetables.json, imported
// from TransLink's published static GTFS (feed 26SEP_20261120,
// cycle 2026-09-07..2027-01-03) by tools/build_bus_timetables.mjs.
// Tolerance for dealt-vs-published arrivals: ±2 service-minutes
// (projection + dwell granularity; the sim interpolates the
// timetable itself, so arrivals should land near-exact).
{
  const data = JSON.parse(await readFile(new URL('../client/data/bus-timetables.json', import.meta.url), 'utf8'));
  check('§D feed: version 26SEP_20261120, cycle 2026-09-07..2027-01-03 (RFC-004)',
    data.meta.feedVersion === '26SEP_20261120' && data.meta.feedStart === '20260907' && data.meta.feedEnd === '20270103',
    `${data.meta.feedVersion} ${data.meta.feedStart}..${data.meta.feedEnd}`);
  const NIGHTBUS = ['N8', 'N9', 'N10', 'N15', 'N17', 'N19', 'N20', 'N22', 'N24', 'N35'];
  check('§D all ten NightBus routes are imported', NIGHTBUS.every((id) => data.routes[id]?.night),
    NIGHTBUS.filter((id) => !data.routes[id]).join(','));
  check('§D N19 weekday eastbound series is the published one (8 trips, 25:39..28:25)',
    JSON.stringify(data.routes.N19.dirs.a.series.weekday) === JSON.stringify([1539, 1566, 1587, 1615, 1630.25, 1649, 1680, 1705]),
    JSON.stringify(data.routes.N19.dirs.a.series.weekday));
  check('§D R5 weekday eastbound first/last match the v12 headway table (04:51 / 25:36)',
    data.routes.R5.dirs.a.series.weekday[0] === 291 && data.routes.R5.dirs.a.series.weekday.at(-1) === 1536);
  check('§D N22 is data-only (longest in-world shape run ~399px < 600px wiring threshold)',
    Boolean(data.routes.N22) && !data.routes.N22.sim);

  const baseRoutes = GameMap.transit.sim.routes.map((r) => ({ id: r.id, path: r.path, speedPxS: r.speedPxS, schedule: true }));
  const installed = () => {
    const c = Transit.createTransitClient({ simRoutes: baseRoutes.map((r) => ({ ...r })) });
    Transit.installTimetables(c, data);
    return c;
  };
  {
    const c = installed();
    const ids = c.sim.routes.map((r) => r.id);
    check('§D install wires the NightBus routes whose shapes cross the world (N8/N15/N19/N20/N24/N35)',
      ['N8', 'N15', 'N19', 'N20', 'N24', 'N35'].every((id) => ids.includes(id)), ids.join(','));
    check('§D install does NOT wire the routes that never enter the world (N9/N10/N17/N22)',
      !['N9', 'N10', 'N17', 'N22'].some((id) => ids.includes(id)), ids.join(','));
    check('§D R5/19/3 are marked timetable-driven on install',
      ['R5', '19', '3'].every((id) => c.sim.routes.find((r) => r.id === id)?.timetable === true));
  }

  // Dealt arrivals at a named stop vs the published timetable:
  // run a sim window, collect first-dwell times per vehicle at a
  // path stop, convert to service minutes, compare ±2.
  function dealtArrivals(client, routeId, dirWanted, stopIndex, startHourAbs, hours, weekday, stepS = 1) {
    const got = [];
    const prev = new Map();
    const steps = Math.round(hours * 3600 / stepS);
    for (let t = 0; t <= steps; t += 1) {
      const vs = Transit.updateSimulation(client.sim, stepS, client.cfg, startHourAbs + (t * stepS) / 3600, weekday);
      for (const v of vs) {
        if (v.routeId !== routeId) continue;
        if (v.id.split(':')[2] !== dirWanted) continue;
        const was = prev.get(v.id);
        if (v.dwelling && v.atStopIndex === stopIndex && !was) {
          got.push((startHourAbs + (t * stepS) / 3600) * 60);
        }
        prev.set(v.id, v.dwelling && v.atStopIndex === stopIndex);
      }
    }
    return got;
  }
  const nearAll = (got, expected, tol = 2) => expected.every((e) => got.some((g) => Math.abs(g - e) <= tol));

  // N19 eastbound at Pender @ Carrall, Friday service (clock:
  // Saturday 01:30-03:10). Published arrivals: 1546.03, 1573.03,
  // 1594.03, 1622.03 service-minutes (GTFS stop_times, stop 21).
  {
    const c = installed();
    c.sim.routes = c.sim.routes.filter((r) => r.id === 'N19');
    const carrallIdx = data.routes.N19.sim.a.stops.find((s) => /Carrall/.test(s.name)).at;
    const got = dealtArrivals(c, 'N19', 'a', carrallIdx, 25.5, 100 / 60, 'saturday');
    check(`§D N19 dealt arrivals at Pender @ Carrall match the published timetable ±2 min (got ${got.map((g) => g.toFixed(1)).join(', ')})`,
      nearAll(got, [1546.03, 1573.03, 1594.03, 1622.03]), `got=${got.map((g) => g.toFixed(2)).join(',')}`);
  }

  // R5 eastbound at Hastings @ Main (path stop 2 via the GTFS
  // stop match), weekday midday. Published: 727.62, 742.62,
  // 756.62, 771.62 (GTFS stop 2738).
  {
    const c = installed();
    c.sim.routes = c.sim.routes.filter((r) => r.id === 'R5');
    const got = dealtArrivals(c, 'R5', 'a', 2, 12, 1, 'tuesday');
    check(`§D R5 dealt arrivals at Hastings @ Main match the published timetable ±2 min (got ${got.map((g) => g.toFixed(1)).join(', ')})`,
      nearAll(got, [727.62, 742.62, 756.62, 771.62]), `got=${got.map((g) => g.toFixed(2)).join(',')}`);
  }

  // An hour with no scheduled service deals zero buses: the
  // N19 does not run at Wednesday midday.
  {
    const c = installed();
    c.sim.routes = c.sim.routes.filter((r) => r.id === 'N19');
    let present = 0;
    for (let t = 0; t <= 360; t += 1) {
      present += Transit.updateSimulation(c.sim, 5, c.cfg, 12 + (t * 5) / 3600, 'wednesday').length;
    }
    check('§D N19 at Wednesday midday: no scheduled service, zero buses dealt', present === 0, `${present}`);
  }

  // The night truth at 03:15-03:45 (Friday service): the day
  // routes are done; the NightBus is on the street.
  {
    const c = installed();
    let daySeen = 0;
    let n19Seen = 0;
    for (let t = 0; t <= 360; t += 1) {
      const vs = Transit.updateSimulation(c.sim, 5, c.cfg, 27.25 + (t * 5) / 3600, 'saturday');
      daySeen += vs.filter((v) => ['R5', '19', '3'].includes(v.routeId)).length;
      n19Seen += vs.filter((v) => v.routeId === 'N19').length;
    }
    check('§D at 03:15-03:45 the day routes deal zero buses (their last trips are gone)', daySeen === 0, `${daySeen}`);
    check('§D at 03:15-03:45 the N19 is on the street (NightBus hours are real)', n19Seen > 0, `${n19Seen}`);
  }

  // The rest of the wired NightBus network actually deals
  // vehicles inside its published window (first weekday trip,
  // direction a, from the data itself).
  for (const id of ['N35', 'N20', 'N8']) {
    const c = installed();
    c.sim.routes = c.sim.routes.filter((r) => r.id === id);
    const first = data.routes[id].dirs.a.trips.weekday[0];
    const firstArr = Math.min(...first.pts.map((p) => p[1]));
    let seen = 0;
    for (let t = 0; t <= 150; t += 1) {
      seen += Transit.updateSimulation(c.sim, 5, c.cfg, (firstArr - 6) / 60 + (t * 5) / 3600, 'saturday')
        .filter((v) => v.routeId === id).length;
    }
    check(`§D ${id} deals vehicles in its published Friday-service window (from ${firstArr.toFixed(1)})`, seen > 0, `${seen}`);
  }
}

// ---- §C: the shipped loop ---------------------------------------
const { vancouverNow } = await import(`${root}weather.js`);
function msForVancouver(hour, minute) {
  const start = Date.UTC(2026, 10, 23, 0, 0, 0);
  for (let t = start; t < start + 3 * 86400000; t += 300000) {
    const n = vancouverNow(t);
    if (n.hour === hour && n.minute === minute) return t;
  }
  throw new Error(`no Vancouver ${hour}:${minute} in window`);
}
Date.now = () => msForVancouver(20, 0);
const { Player } = await import(`${root}player.js`);
const { Entities } = await import(`${root}v1-entities.js`);
await import(`${root}main.js`);
const game = globalThis.__eastVanGame;

let clock = 0;
async function pump(frames) {
  for (let i = 0; i < frames; i += 1) {
    const q = rafQueue.splice(0);
    if (!q.length) break;
    clock += 16.7;
    for (const cb of q) cb(clock);
    await new Promise((r) => setImmediate(r));
  }
}
async function press(code, key) {
  dispatch('keydown', { code, key, repeat: false, preventDefault() {} });
  await pump(3);
  dispatch('keyup', { code, key, repeat: false, preventDefault() {} });
  await pump(2);
}
async function backToPlay(cap = 40) {
  for (let i = 0; i < cap && game.state !== 'play'; i += 1) {
    await press('Space', ' ');
    await pump(30);
  }
}
await pump(30);
await backToPlay();

{
  const spawn0 = GameMap.spawnPoints[0];
  check('§C the fresh body spawns at spawn point 0 — the sidewalk corner',
    Math.round(Player.x) === Math.round(spawn0.x) && Math.round(Player.y) === Math.round(spawn0.y),
    `player=(${Math.round(Player.x)},${Math.round(Player.y)}) spawn=(${Math.round(spawn0.x)},${Math.round(spawn0.y)})`);
  Player.stats.health = 100;
  await pump(600);
  check(`§C standing still at spawn for 600 frames: no traffic damage (health ${Player.stats.health})`,
    Player.stats.health === 100 && game.state === 'play', `health=${Player.stats.health} state=${game.state}`);
}

// Stand in front of a dealt car on a street with no bus route,
// in normal loop play, and take its hit.
const BUS_STREETS = new Set(['Hastings Street', 'Pender Street', 'Main Street']);
function pickCar() {
  return Entities.getDebug().traffic.find((v) => v.active && v.type !== 'cybertruck'
    && v.horizontal && !BUS_STREETS.has(v.road?.name));
}
async function standInFrontOf(car, frames) {
  Player.x = car.x + car.direction * 260;
  Player.y = car.y;
  let worst = 0;
  let prevHealth = Player.stats.health;
  for (let i = 0; i < frames; i += 1) {
    await pump(1);
    const drop = prevHealth - Player.stats.health;
    if (drop > worst) worst = drop;
    prevHealth = Player.stats.health;
    if (worst >= CAR_TUNING.hitDamage) break;
  }
  return worst;
}
{
  Player.stats.health = 100;
  const car = pickCar();
  check('§C a dealt car is on the street to stand in front of', Boolean(car), 'none active off the bus streets');
  if (car) {
    const worst = await standInFrontOf(car, 900);
    check(`§C the car connects at run-over weight in the loop (worst single-frame drop ${worst} ≥ ${CAR_TUNING.hitDamage})`,
      worst >= CAR_TUNING.hitDamage, `worst=${worst} health=${Player.stats.health}`);
  }
}
{
  // The kill: at 20 health the first car hit downs the body
  // (survivable), the next one kills — and the stain names it.
  const prevStainId = game.lastStain?.id || null;
  Player.stats.health = 20;
  let stain = null;
  for (let round = 0; round < 40 && !stain; round += 1) {
    if (game.state === 'dead') {
      await press('Space', ' ');
      await pump(60);
    } else if (game.lastStain && game.lastStain.id !== prevStainId) {
      stain = game.lastStain;
    } else {
      const car = pickCar();
      if (car) await standInFrontOf(car, 900);
      else await pump(300);
    }
    if (game.lastStain && game.lastStain.id !== prevStainId) stain = game.lastStain;
  }
  check('§C a car kill lands a stain', Boolean(stain), `state=${game.state} health=${Player.stats.health}`);
  if (stain) {
    check(`§C the stain's cause is 'traffic' (got '${stain.cause}')`, stain.cause === 'traffic', stain.cause);
  }
  // Respawn stands on the same sidewalk.
  await backToPlay();
  const spawn0 = GameMap.spawnPoints[0];
  check('§C the respawned body stands at the sidewalk spawn',
    Math.round(Player.x) === Math.round(spawn0.x) && Math.round(Player.y) === Math.round(spawn0.y),
    `player=(${Math.round(Player.x)},${Math.round(Player.y)}) spawn=(${Math.round(spawn0.x)},${Math.round(spawn0.y)}) state=${game.state}`);
}

console.log(`\nspawn_traffic_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
