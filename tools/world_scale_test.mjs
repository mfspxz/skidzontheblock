// Headless acceptance test — LIFE-SIZE WORLD (docs/WORLD-SCALE.md).
//
// Proves, against the real modules:
//   1. the frame: 32 px/m, the projection of the Main x Hastings
//      crossing equals the corners.json anchor exactly, and the
//      world rect is the projection of the full real bounds
//      (lon -123.170..-123.075, lat 49.269..49.320);
//   2. the ant-test: the player (64 px, RENDERER-SPEC §4.2) is a
//      2.00 m person at this frame — the band's closest to
//      life-size — and every dealt door is 2.1 m tall, 1.0 m
//      wide (door/player = 1.05);
//   3. every spawn point stands on ground the body fits;
//   4. Stanley Park's rect is fully inside the world and its
//      ground is walkable;
//   5. REACHABILITY: a breadth-first walk over the collision
//      grid, sampled at 4 m, goes from the first spawn point
//      to inside Stanley Park's rect. The 4 m sampling is the
//      stated resolution of this proof: passages narrower
//      than 4 m are invisible to it, and the route it finds
//      runs on dealt streets (>= 8 m) and open territory.
// Run: node tools/world_scale_test.mjs

globalThis.Audio = class {
  constructor() { this.volume = 0; this.loop = false; this.currentTime = 0; }
  play() { return Promise.resolve(); } pause() {} addEventListener() {}
};

import { readFileSync } from 'node:fs';

let failures = 0;
function check(name, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const { Map } = await import(new URL('../client/js/map.js', import.meta.url));
const { DTES_DATA } = await import(new URL('../client/js/dtes-places.js', import.meta.url));

// --- 1. The frame -------------------------------------------------
const MPD = 111320;
const meta = DTES_DATA.meta;
check('pixelsPerMeter is 32', Map.pixelsPerMeter === 32 && meta.pixelsPerMeter === 32,
  `Map ${Map.pixelsPerMeter}, meta ${meta.pixelsPerMeter}`);
const lonScale = MPD * Math.cos(meta.originLat * Math.PI / 180);
const expectedW = Math.ceil((-123.075 - meta.originLon) * lonScale * meta.pixelsPerMeter);
const expectedH = Math.ceil((meta.originLat - 49.269) * MPD * meta.pixelsPerMeter);
check('world rect is the projection of the full real bounds',
  Map.width === expectedW && Map.height === expectedH,
  `${Map.width}x${Map.height} vs projected ${expectedW}x${expectedH}`);
const corners = JSON.parse(readFileSync(new URL('../client/data/corners.json', import.meta.url), 'utf8'));
const main = Map.crossStreets.find((r) => r.name === 'Main Street');
const hastings = Map.streets.find((r) => r.name === 'Hastings Street');
check('Main x Hastings anchor equals the corners.json anchor',
  Math.abs(main.centerX - corners.meta.intersection_px[0]) <= 1
    && Math.abs(hastings.centerY - corners.meta.intersection_px[1]) <= 1,
  `streets (${main.centerX.toFixed(1)}, ${hastings.centerY.toFixed(1)}) vs anchor ${corners.meta.intersection_px}`);
check('corners meta carries the new frame', corners.meta.scale_px_per_m === 32);

// --- 2. The ant-test ----------------------------------------------
const PERSON_PX = 64; // RENDERER-SPEC §4.2: the player paints 64 px tall
check('the person is 2.00 m at this frame', PERSON_PX / Map.pixelsPerMeter === 2,
  `${PERSON_PX}/${Map.pixelsPerMeter} = ${PERSON_PX / Map.pixelsPerMeter} m (life-size 1.7; 3x deals 2.67, 6x deals 1.33)`);
const doors = Map.buildings.map((b) => b.door).filter(Boolean);
check('doors are dealt at estate scale', doors.length > 200, `${doors.length} doors`);
check('every door is 2.1 m tall and 1.0 m wide',
  doors.every((d) => Math.abs(d.height - 2.1 * Map.pixelsPerMeter) < 0.01 && Math.abs(d.width - 1.0 * Map.pixelsPerMeter) < 0.01),
  `door ${doors[0].width}x${doors[0].height} px = ${(doors[0].height / Map.pixelsPerMeter).toFixed(2)} m; door/player ${(doors[0].height / PERSON_PX).toFixed(2)}`);

// --- 3. Spawns stand on fitting ground -----------------------------
const TILE = Map.tileSize;
function bodyFitsAt(x, y) {
  const left = Math.floor((x - 6) / TILE);
  const right = Math.floor((x + 6 - 0.0001) / TILE);
  const top = Math.floor((y - 8) / TILE);
  const bottom = Math.floor((y + 8 - 0.0001) / TILE);
  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (Map.isSolid(tx, ty)) return false;
    }
  }
  return true;
}
check('every spawn point is dealt and body-fits',
  Map.spawnPoints.every((s) => s.corner !== 'unfit' && bodyFitsAt(s.x, s.y)),
  Map.spawnPoints.map((s) => `${s.name}:${s.corner}`).join('; '));

// --- 4. Stanley Park inside the world, walkable --------------------
const park = Map.parks.find((p) => p.id === 'stanley-park');
check('Stanley Park is in the register', Boolean(park));
const rect = park.rect;
check('the park rect is fully inside the world',
  rect.x > 0 && rect.y > 0 && rect.x + rect.width < Map.width && rect.y + rect.height < Map.height,
  `rect ${Math.round(rect.x)},${Math.round(rect.y)} ${Math.round(rect.width)}x${Math.round(rect.height)} in ${Map.width}x${Map.height}`);
let open = 0; let sampled = 0;
for (let i = 0; i < 15; i += 1) {
  for (let j = 0; j < 15; j += 1) {
    const x = rect.x + rect.width * (0.05 + 0.9 * (i / 14));
    const y = rect.y + rect.height * (0.05 + 0.9 * (j / 14));
    sampled += 1;
    if (!Map.isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) open += 1;
  }
}
check('the park ground is walkable (>= 80% of samples open)', open / sampled >= 0.8,
  `${open}/${sampled} open`);

// --- 5. Reachability: spawn -> Stanley Park at 4 m sampling --------
const CELL_PX = 4 * Map.pixelsPerMeter; // 4 m
const GW = Math.ceil(Map.width / CELL_PX);
const GH = Math.ceil(Map.height / CELL_PX);
const passableCache = new Int8Array(GW * GH).fill(-1);
function passable(i, j) {
  if (i < 0 || j < 0 || i >= GW || j >= GH) return false;
  const idx = j * GW + i;
  if (passableCache[idx] === -1) {
    const x = i * CELL_PX + CELL_PX / 2;
    const y = j * CELL_PX + CELL_PX / 2;
    passableCache[idx] = Map.isSolid(Math.floor(x / TILE), Math.floor(y / TILE)) ? 0 : 1;
  }
  return passableCache[idx] === 1;
}
function nearestPassable(i, j, maxRing = 4) {
  if (passable(i, j)) return [i, j];
  for (let r = 1; r <= maxRing; r += 1) {
    for (let di = -r; di <= r; di += 1) {
      for (let dj = -r; dj <= r; dj += 1) {
        if (Math.max(Math.abs(di), Math.abs(dj)) === r && passable(i + di, j + dj)) return [i + di, j + dj];
      }
    }
  }
  return null;
}
const spawn = Map.spawnPoints[0];
const start = nearestPassable(Math.floor(spawn.x / CELL_PX), Math.floor(spawn.y / CELL_PX));
check('the spawn cell is passable at 4 m sampling', Boolean(start), `${spawn.name} at ${Math.round(spawn.x)},${Math.round(spawn.y)}`);
const inset = 2 * CELL_PX;
function inPark(x, y) {
  return x > rect.x + inset && x < rect.x + rect.width - inset && y > rect.y + inset && y < rect.y + rect.height - inset;
}
let reached = false;
let steps = 0;
if (start) {
  const visited = new Uint8Array(GW * GH);
  const queue = new Int32Array(GW * GH);
  let qh = 0; let qt = 0;
  const sIdx = start[1] * GW + start[0];
  visited[sIdx] = 1; queue[qt++] = sIdx;
  while (qh < qt && !reached) {
    const cur = queue[qh++];
    steps += 1;
    const ci = cur % GW; const cj = Math.floor(cur / GW);
    if (inPark(ci * CELL_PX + CELL_PX / 2, cj * CELL_PX + CELL_PX / 2)) { reached = true; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = ci + di; const nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
      const nIdx = nj * GW + ni;
      if (visited[nIdx] || !passable(ni, nj)) continue;
      visited[nIdx] = 1; queue[qt++] = nIdx;
    }
  }
}
check('REACHABLE: spawn -> Stanley Park over the collision grid (4 m sampling)', reached,
  `BFS visited ${steps} cells of ${GW}x${GH}`);

console.log(failures === 0 ? 'WORLD SCALE OK' : `WORLD SCALE: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
