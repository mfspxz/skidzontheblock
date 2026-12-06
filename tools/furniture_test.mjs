// furniture_test.mjs — WO-16 SATELLITE FURNITURE.
//
// Deals the street-furniture layer (client/js/systems/
// furniture.js over client/data/furniture.json) over the
// REAL Map and proves the placement law on real map data:
//
//   §A  the data: every furniture type the work order
//       names exists with interaction hooks as data; the
//       anchors are the estate-held OSM extract's real
//       nodes (372 + the VANDU named anchor), each with
//       its OSM id.
//   §B  the deal is deterministic — same ground in, same
//       furniture out, byte for byte — and every anchor
//       is accounted for: placed as-is + nudged + deduped
//       + dropped = total, with drop reasons named.
//   §C  placement legality over the real map: 0 items
//       inside a building footprint (centre and all four
//       footprint corners, tested against the real
//       footprint polygons by an independent point-in-
//       polygon), 0 spawn collisions (centre clearance
//       from every spawn point), 0 items on the asphalt,
//       0 items on solid ground.
//   §D  the named things stand: a bus shelter at the
//       map's Hastings stops, the Ashtray Alley memorial,
//       the VANDU needle drop, a shelter in the park
//       grounds; newspaper boxes carry the vanity-press
//       publish hook.
//   §E  counts per zone are sane against the sourced
//       density model: dealt spacing tightens as the
//       modelled peak rises (mechanism), and the dealt
//       bench density per zone follows the same ordering
//       (outcome, with hash-jitter tolerance).
//
// Run: node tools/furniture_test.mjs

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
globalThis.requestAnimationFrame = (cb) => 1;
globalThis.cancelAnimationFrame = () => {};
const storeMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
  setItem: (k, v) => storeMap.set(k, String(v)),
  removeItem: (k) => storeMap.delete(k),
};
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'furniture-test', maxTouchPoints: 0 }, configurable: true });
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

const { Map: GameMap } = await import('../client/js/map.js');
const { Furniture, FURNITURE_DATA, FURNITURE_DIALS } = await import('../client/js/systems/furniture.js');
const { densityZoneAt, peoplePresent } = await import('../client/js/systems/density.js');

const PPM = GameMap.pixelsPerMeter;
const ground = {
  width: GameMap.width,
  height: GameMap.height,
  ppm: PPM,
  streets: GameMap.streets,
  crossStreets: GameMap.crossStreets,
  buildings: GameMap.buildings,
  spawnPoints: GameMap.spawnPoints,
  busStops: GameMap.busStops,
  namedAlleys: GameMap.namedAlleys,
  parks: GameMap.parks,
  solidAt: (x, y) => GameMap.isSolid(Math.floor(x / GameMap.tileSize), Math.floor(y / GameMap.tileSize)),
};

// ---------- §A the data ----------
const BRIEF_TYPES = ['bench', 'shelter', 'bike-rack', 'newspaper-box', 'hydrant', 'planter', 'bus-shelter', 'pay-phone', 'needle-drop', 'memorial'];
{
  for (const id of BRIEF_TYPES) {
    check(`§A type '${id}' exists in the type table`, Furniture.FURNITURE_TYPES.has(id));
  }
  const news = Furniture.FURNITURE_TYPES.get('newspaper-box');
  const hooks = (news?.interactions || []).map((i) => i.hook);
  check(`§A newspaper boxes carry the vanity-press hooks (read + publish)`, hooks.includes('read') && hooks.includes('publish'), hooks.join(','));
  check(`§A anchors are the OSM extract's real nodes (found ${FURNITURE_DATA.anchors.length})`,
    FURNITURE_DATA.anchors.length >= 350 && FURNITURE_DATA.anchors.every((a) => Number.isFinite(a.lat) && Number.isFinite(a.lon) && a.osmId !== undefined),
    `anchors=${FURNITURE_DATA.anchors.length}`);
  check(`§A every anchor's type exists`, FURNITURE_DATA.anchors.every((a) => Furniture.FURNITURE_TYPES.has(a.type)));
}

// ---------- §B determinism + anchor accounting ----------
const deal1 = Furniture.dealFurniture(ground);
const deal2 = Furniture.dealFurniture(ground);
check('§B the deal is deterministic (two deals byte-identical)',
  JSON.stringify(deal1.items) === JSON.stringify(deal2.items));
{
  const r = deal1.report.anchors;
  const sum = r.placedAsIs + r.nudged + r.deduped + r.dropped;
  check(`§B every anchor accounted for (${r.placedAsIs} as-is + ${r.nudged} nudged + ${r.deduped} deduped + ${r.dropped} dropped = ${sum}/${r.total})`,
    sum === r.total && r.total === FURNITURE_DATA.anchors.length + (FURNITURE_DATA.namedAnchors?.length || 0),
    JSON.stringify(r));
  // The as-is split is a fact of the data, stated plainly:
  // OSM maps bike corrals on the asphalt and racks inside
  // building outlines; the placement law moves those to
  // the nearest legal ground (recorded per item as
  // nudgedFromM) instead of breaking the law for them.
  // The claim proven here is coverage: >= 95% of the real
  // anchors stand, exactly or within the 26 m nudge reach.
  check(`§B real anchors stand: ${r.placedAsIs} exactly on their coordinates + ${r.nudged} nudged to legal ground = ${r.placedAsIs + r.nudged}/${r.total} (${(((r.placedAsIs + r.nudged) / r.total) * 100).toFixed(1)}%)`,
    (r.placedAsIs + r.nudged) / r.total >= 0.95, `standing=${r.placedAsIs + r.nudged}`);
}

// ---------- §C placement legality over the real map ----------
function pointInPolygon(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inFootprint(x, y) {
  for (const b of GameMap.buildings) {
    if (x < b.bounds.x || x >= b.bounds.x + b.bounds.width || y < b.bounds.y || y >= b.bounds.y + b.bounds.height) continue;
    if (pointInPolygon(b.points, x, y)) return b;
  }
  return null;
}
function inRoad(x, y) {
  for (const road of [...GameMap.streets, ...GameMap.crossStreets]) {
    if (x >= road.x && x < road.x + road.width && y >= road.y && y < road.y + road.height) return road;
  }
  return null;
}
{
  const { items } = deal1;
  let footprintViolations = 0;
  let spawnCollisions = 0;
  let roadViolations = 0;
  let solidViolations = 0;
  const spawnClear = FURNITURE_DATA.rules.spawnClearanceM * PPM;
  for (const item of items) {
    const typeDef = Furniture.FURNITURE_TYPES.get(item.type);
    const hw = (typeDef.footprintM.w / 2) * PPM;
    const hh = (typeDef.footprintM.h / 2) * PPM;
    const pts = [
      [item.x, item.y],
      [item.x - hw, item.y - hh], [item.x + hw, item.y - hh],
      [item.x - hw, item.y + hh], [item.x + hw, item.y + hh],
    ];
    for (const [px, py] of pts) {
      if (inFootprint(px, py)) footprintViolations += 1;
      if (inRoad(px, py)) roadViolations += 1;
    }
    for (const spawn of GameMap.spawnPoints) {
      if (Math.hypot(item.x - spawn.x, item.y - spawn.y) < spawnClear) spawnCollisions += 1;
    }
    if (ground.solidAt(item.x, item.y)) solidViolations += 1;
  }
  check(`§C 0 items inside a building footprint (violations: ${footprintViolations}/${items.length} items)`,
    footprintViolations === 0, `violations=${footprintViolations}`);
  check(`§C 0 spawn collisions (violations: ${spawnCollisions})`, spawnCollisions === 0, `violations=${spawnCollisions}`);
  check(`§C 0 items on the asphalt (violations: ${roadViolations})`, roadViolations === 0, `violations=${roadViolations}`);
  check(`§C 0 items on solid ground (violations: ${solidViolations})`, solidViolations === 0, `violations=${solidViolations}`);

  // Separation: same type never stacks inside the data's
  // minimum; different types never share a point.
  let sepViolations = 0;
  const sameMin = FURNITURE_DATA.rules.minSeparationM * PPM * 0.98;
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const d = Math.hypot(items[i].x - items[j].x, items[i].y - items[j].y);
      if (items[i].type === items[j].type && d < sameMin) sepViolations += 1;
      if (items[i].type !== items[j].type && d < 0.33 * PPM) sepViolations += 1;
    }
  }
  check(`§C no stacked furniture (separation violations: ${sepViolations})`, sepViolations === 0, `violations=${sepViolations}`);

  // Every item's hooks are its type's hooks — hooks are data.
  const badHooks = items.filter((item) => JSON.stringify(item.interactions) !== JSON.stringify(Furniture.FURNITURE_TYPES.get(item.type).interactions));
  check(`§C every item carries its type's interaction hooks as data (bad: ${badHooks.length})`, badHooks.length === 0);
}

// ---------- §D the named things stand ----------
{
  const { items } = deal1;
  for (const id of BRIEF_TYPES) {
    const n = items.filter((i) => i.type === id).length;
    check(`§D '${id}' stands on the map (${n} items)`, n >= 1, `count=${n}`);
  }
  const shelters = items.filter((i) => i.type === 'bus-shelter' && i.stop);
  const nearStop = shelters.filter((s) => GameMap.busStops.some((stop) => Math.hypot(s.x - stop.x, s.y - stop.y) <= 15 * PPM));
  check(`§D bus shelters stand at the Hastings stops (${nearStop.length}/${GameMap.busStops.length} stops sheltered)`,
    nearStop.length >= GameMap.busStops.length - 1, `shelters=${shelters.length} near=${nearStop.length}`);
  const memorial = items.find((i) => i.type === 'memorial' && /Ashtray Alley/.test(i.name || ''));
  check('§D the Ashtray Alley memorial stands (REST IN PAINT)', Boolean(memorial));
  const vandu = { x: Furniture.projectLon(-123.09435), y: Furniture.projectLat(49.28162) };
  const drop = items.find((i) => i.type === 'needle-drop' && Math.hypot(i.x - vandu.x, i.y - vandu.y) <= 20 * PPM);
  check('§D the VANDU needle drop stands at 380 E Hastings', Boolean(drop));
  const parkShelters = items.filter((i) => i.type === 'shelter' && i.park);
  check(`§D park shelters stand in the park grounds (${parkShelters.length}/${GameMap.parks.length} parks)`,
    parkShelters.length >= GameMap.parks.length - 2, `shelters=${parkShelters.length}`);
}

// ---------- §E counts per zone vs the density model ----------
{
  const benchRule = FURNITURE_DATA.dealRules.find((r) => r.type === 'bench' && r.mode === 'band');
  const zones = ['main-hastings-crossroads', 'oppenheimer', 'chinatown', 'gastown', 'dtes-core', 'hastings-corridor'];
  const peakMid = new Map(zones.map((z) => {
    const p = peoplePresent(z, { hour: 13 });
    return [z, p ? (p.peak[0] + p.peak[1]) / 2 : 0];
  }));
  const densest = zones.reduce((a, b) => (peakMid.get(a) >= peakMid.get(b) ? a : b));
  const sparsest = zones.reduce((a, b) => (peakMid.get(a) <= peakMid.get(b) ? a : b));
  check(`§E mechanism: dealt bench spacing tightens with modelled peak (${densest} ${Furniture.furnitureSpacingM(benchRule, densest).toFixed(0)}m < ${sparsest} ${Furniture.furnitureSpacingM(benchRule, sparsest).toFixed(0)}m <= off-model ${Furniture.furnitureSpacingM(benchRule, null).toFixed(0)}m — off-model is unknown, never denser than the quietest counted zone)`,
    Furniture.furnitureSpacingM(benchRule, densest) < Furniture.furnitureSpacingM(benchRule, sparsest)
      && Furniture.furnitureSpacingM(benchRule, sparsest) <= Furniture.furnitureSpacingM(benchRule, null));

  const stats = deal1.report.bandStats.bench || {};
  const ratio = (z) => {
    const s = stats[z];
    return s && s.candidates > 0 ? s.placed / s.candidates : null;
  };
  // Outcome: for zone pairs whose modelled peaks differ by
  // >= 25%, the denser zone's dealt-bench density (placed
  // per candidate metre walked) is not meaningfully lower
  // (0.7 tolerance for hash jitter + footprint refusals).
  let pairFailures = 0;
  let pairCount = 0;
  for (const a of zones) {
    for (const b of zones) {
      if (peakMid.get(a) < peakMid.get(b) * 1.25) continue;
      const ra = ratio(a);
      const rb = ratio(b);
      if (ra === null || rb === null) continue;
      pairCount += 1;
      if (ra < rb * 0.7) pairFailures += 1;
    }
  }
  check(`§E outcome: dealt bench density follows the model's zone ordering (${pairCount} pairs compared, ${pairFailures} inverted)`,
    pairCount >= 3 && pairFailures === 0,
    `stats=${JSON.stringify(stats)} peaks=${JSON.stringify([...peakMid])}`);

  const byZone = deal1.report.totals.byZone;
  for (const z of zones) {
    check(`§E zone '${z}' holds furniture (${byZone[z] || 0} items)`, (byZone[z] || 0) >= 1, `count=${byZone[z] || 0}`);
  }
  console.log(`  zone totals: ${JSON.stringify(byZone)}`);
  console.log(`  type totals: ${JSON.stringify(deal1.report.totals.byType)}`);
  console.log(`  anchors: ${JSON.stringify(deal1.report.anchors)}`);
}

// ---------- §F the registry ----------
{
  check("§F FURNITURE_DIALS holds the data file's own rules, deal rules and types by reference",
    FURNITURE_DIALS.rules === FURNITURE_DATA.rules &&
    FURNITURE_DIALS.dealRules === FURNITURE_DATA.dealRules &&
    FURNITURE_DIALS.types === FURNITURE_DATA.types);
  check('§F the registry tables are the ones the dealer runs on',
    FURNITURE_DIALS.types.length === Furniture.FURNITURE_TYPES.size &&
    FURNITURE_DIALS.dealRules.every((rule) => Furniture.FURNITURE_TYPES.has(rule.type)));
}

console.log(`\nfurniture_test: ${total} checks, ${failures} failures`);
process.exit(failures ? 1 : 0);
