// Headless acceptance test — F-16: STREETS WIN THEIR OWN GROUND.
//
// The defect (docs/playtest/BASELINE-V13.md F-16): the dealt
// building layer sits a uniform (+2322, +1781) px off the
// projection frame the streets are dealt in, so the Carter-
// Cotton Building's footprint (OSM way 124047020) swallowed
// the Hastings band to within 9 px of its south edge — the
// band-centre body-walk Cambie -> Main was BLOCKED and a
// playtest pilot was held at the wall ~4 game-hours.
//
// The fix (client/js/map.js): after the buildings are filled,
// every dealt avenue and cross street carves its own rect back
// open — the port precinct's rule ("the one footprint that
// swallows it whole in the data loses to the street") dealt
// for the whole street network. No footprint moves or shrinks.
//
// This suite proves, against the real modules:
//   1. Carter-Cotton's dealt footprint is byte-identical to
//      the shipped geometry (the fix moved nothing);
//   2. the Hastings centre row Cambie -> Main is fully open;
//   3. a body (6x8 px box, the SPAWN_SIDEWALK body) walks the
//      Hastings band, confined to the band, Cambie -> Main;
//   4. every avenue's centre row and every cross street's
//      centre column is open across the dealt core (the class,
//      not just the one pinch) — Powell included, whose
//      shorefront crossings the port block's re-fill would
//      otherwise re-seal behind the carve (the carve is dealt
//      after the port block for exactly that reason);
//   5. Carter-Cotton still stands: every footprint sample more
//      than one grid cell (32 px) from any street rect is
//      solid, and every open footprint sample lies within one
//      cell of a street rect (the grid's whole-cell rule — the
//      wall face and the road edge share a cell row);
//   6. the world border stayed sealed where street rects
//      reach it (the border stamps follow the carve);
//   7. every spawn point still stands off the roadway — the
//      carve changed what the spawn ring searches find, so
//      the searches state the off-road test explicitly now.
// Run: node tools/f16_carter_cotton_test.mjs

globalThis.Audio = class {
  constructor() { this.volume = 0; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} addEventListener() {}
};

let failures = 0;
function check(name, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const { Map } = await import(new URL('../client/js/map.js', import.meta.url));
const { DTES_BUILDINGS } = await import(new URL('../client/js/dtes-geometry.js', import.meta.url));

const TILE = Map.tileSize;
const solid = (x, y) => Map.isSolid(Math.floor(x / TILE), Math.floor(y / TILE));
function bodyFitsAt(x, y) {
  const left = Math.floor((x - 6) / TILE);
  const right = Math.floor((x + 6 - 0.0001) / TILE);
  const top = Math.floor((y - 8) / TILE);
  const bottom = Math.floor((y + 8 - 0.0001) / TILE);
  for (let ty = top; ty <= bottom; ty += 1)
    for (let tx = left; tx <= right; tx += 1)
      if (Map.isSolid(tx, ty)) return false;
  return true;
}
const street = (name) => Map.streets.find((r) => r.name === name);
const cross = (name) => Map.crossStreets.find((r) => r.name === name);
const hastings = street('Hastings Street');
const cambie = cross('Cambie Street');
const main = cross('Main Street');
const clark = cross('Clark Drive');
const powell = street('Powell Street');
const pender = street('Pender Street');
const prior = street('Prior Street / Terminal Avenue');

// --- 1. The footprint did not move --------------------------------
const ccDealt = DTES_BUILDINGS.find((b) => b.id === 124047020);
const ccMap = Map.buildings.find((b) => b.id === 124047020);
check('Carter-Cotton footprint is the shipped geometry, unmoved',
  JSON.stringify(ccMap.points) === JSON.stringify(ccDealt.points),
  `way 124047020, ${ccDealt.points.length} points, bounds ${Math.round(ccMap.bounds.width)}x${Math.round(ccMap.bounds.height)}`);

// --- 2. Hastings centre row, Cambie -> Main -----------------------
let rowOpen = 0; let rowTotal = 0;
for (let x = cambie.centerX; x <= main.centerX; x += 16) {
  rowTotal += 1;
  if (!solid(x, hastings.centerY)) rowOpen += 1;
}
check('Hastings centre row Cambie -> Main is fully open', rowOpen === rowTotal,
  `${rowOpen}/${rowTotal} cells open (before the fix: 572/1431)`);

// --- 3. Band-confined body-walk, Cambie -> Main --------------------
function bandWalk(x0, x1, road) {
  const step = 4;
  const yLo = road.y + 10;
  const yHi = road.y + road.height - 10;
  const cols = Math.floor((x1 - x0) / step) + 1;
  const rows = Math.floor((yHi - yLo) / step) + 1;
  const fits = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j += 1)
    for (let i = 0; i < cols; i += 1)
      fits[j * cols + i] = bodyFitsAt(x0 + i * step, yLo + j * step) ? 1 : 0;
  const startJ = Math.round((road.centerY - yLo) / step);
  const seen = new Uint8Array(cols * rows);
  const queue = [startJ * cols];
  seen[startJ * cols] = 1;
  while (queue.length) {
    const cur = queue.pop();
    const ci = cur % cols; const cj = Math.floor(cur / cols);
    if (ci === cols - 1) return true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = ci + di; const nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= cols || nj >= rows) continue;
      const n = nj * cols + ni;
      if (seen[n] || !fits[n]) continue;
      seen[n] = 1; queue.push(n);
    }
  }
  return false;
}
check('a body walks the Hastings band, confined to the band, Cambie -> Main',
  bandWalk(cambie.centerX, main.centerX, hastings),
  'before the fix: BLOCKED (52832 body cells visited, no through-route)');

// --- 4. The class: centre lines across the dealt core -------------
let aveBad = [];
for (const road of Map.streets) {
  for (let x = cambie.centerX; x <= clark.centerX; x += 16)
    if (solid(x, road.centerY)) aveBad.push(`${road.name}@${Math.round(x)}`);
}
check('every avenue centre row is open, Cambie -> Clark', aveBad.length === 0,
  aveBad.length ? aveBad.slice(0, 4).join(' ') : '7 avenues');
let crossBad = [];
for (const road of Map.crossStreets) {
  for (let y = powell.centerY; y <= prior.centerY; y += 16)
    if (solid(road.centerX, y)) crossBad.push(`${road.name}@${Math.round(y)}`);
}
check('every cross-street centre column is open, Powell -> Prior',
  crossBad.length === 0, crossBad.length ? crossBad.slice(0, 4).join(' ') : '13 cross streets');

// --- 5. Carter-Cotton still stands ---------------------------------
function inPoly(x, y, pts) {
  let ins = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0]; const yi = pts[i][1]; const xj = pts[j][0]; const yj = pts[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
  }
  return ins;
}
const roads = [...Map.streets, ...Map.crossStreets];
function distToRoad(x, y) {
  let d = Infinity;
  for (const r of roads) {
    const dx = Math.max(r.x - x, 0, x - (r.x + r.width));
    const dy = Math.max(r.y - y, 0, y - (r.y + r.height));
    d = Math.min(d, Math.hypot(dx, dy));
  }
  return d;
}
let deep = 0; let deepSolid = 0; let openFar = 0;
for (let x = ccMap.bounds.x + 8; x < ccMap.bounds.x + ccMap.bounds.width; x += 16)
  for (let y = ccMap.bounds.y + 8; y < ccMap.bounds.y + ccMap.bounds.height; y += 16) {
    if (!inPoly(x, y, ccMap.points)) continue;
    const d = distToRoad(x, y);
    if (d > TILE) { deep += 1; if (solid(x, y)) deepSolid += 1; }
    if (!solid(x, y) && d > TILE) openFar += 1;
  }
check('Carter-Cotton is solid everywhere more than one cell from a street',
  deep > 1000 && deepSolid === deep, `${deepSolid}/${deep} deep samples solid`);
check('no open footprint sample lies more than one cell from a street rect',
  openFar === 0, `${openFar} open deep samples (the shared-cell strip at the wall face is the grid's whole-cell rule)`);

// --- 6. Borders stayed sealed ---------------------------------------
check('world east edge on the Hastings row is solid', solid(Map.width - TILE / 2, hastings.centerY));
check('world south edge on the Main column is solid', solid(main.centerX, Map.height - TILE / 2));
check('world north edge on the Main column is solid', solid(main.centerX, TILE / 2));

// --- 7. The sidewalk rule survived the carve -------------------------
// Opening the streets changed what the spawn searches find:
// the Pigeon Park ring search took the nearest fitting ground,
// which the carve made the Hastings roadway itself. The search
// now states the off-road test (offRoadway in map.js). Pin the
// invariant here as spawn_traffic_test §A states it.
let spawnBad = [];
for (const p of Map.spawnPoints) {
  const inRoad = roads.some((r) => p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height);
  const boxHits = roads.some((r) => p.x - 6 < r.x + r.width && p.x + 6 > r.x && p.y - 8 < r.y + r.height && p.y + 8 > r.y);
  if (inRoad || boxHits) spawnBad.push(p.name);
}
check('every spawn point stands off the roadway (point and body box)',
  spawnBad.length === 0, spawnBad.length ? spawnBad.join(', ') : Map.spawnPoints.map((p) => `${p.name}:${p.corner}`).join('; '));

console.log(failures === 0 ? 'F-16 CARTER-COTTON OK' : `F-16 CARTER-COTTON: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
