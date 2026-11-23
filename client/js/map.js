// DTES street grid, real building footprints, collision, transit, and camera.
import { CONFIG } from './config.js';
import { DTES_DATA } from './dtes-places.js';
import { DTES_BUILDINGS, DTES_ALLEYS } from './dtes-geometry.js';
import {
  BUS_DEFAULT_HOUR,
  BUS_ROUTES,
  BUS_TUNING,
  drawBusSimulation,
} from './minigames-extra.js';
import {
  createTransitClient,
  updateTransit,
  updateBoarding,
  beginWait,
  cancelRide,
  ridePosition,
  statusLine,
} from './transit.js';
import {
  createSkyTrainSystem,
  resetSkyTrainSystem,
  updateSkyTrain,
  trySkyTrain,
  drawSkyTrain,
} from './minigames-extra.js';

const TILE = CONFIG.TILE;
const CELL = 8;

// Wave 15 (Lane A): render culling tuning. cullMarginPx expands the
// view for culling decisions only — ops are dropped when they are
// strictly disjoint from the margin-expanded view, so at the shipped
// 0 every dropped op is provably off-screen (zero shared pixels).
// Equivalence is enforced by tools/map_render_test.mjs.
export const MAP_RENDER_DIALS = {
  cullMarginPx: 0, // dial: px beyond the view edge culled ops may approach
};
const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) {
  return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER;
}

function projectLat(lat) {
  return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER;
}

const WORLD_WIDTH = Math.ceil(projectLon(-123.075));
const WORLD_HEIGHT = Math.ceil(projectLat(49.269));
const AVENUE_SPECS = [
  { name: 'Powell Street', lat: 49.28333, height: 64 },
  { name: 'Cordova Street', lat: 49.28220, height: 64 },
  { name: 'Hastings Street', lat: 49.28151, height: 80 },
  { name: 'Pender Street', lat: 49.28080, height: 64 },
  { name: 'Keefer Street', lat: 49.27935, height: 64 },
  { name: 'Georgia Street', lat: 49.27843, height: 64 },
  { name: 'Prior Street / Terminal Avenue', lat: 49.27300, height: 80 },
];
const CROSS_SPECS = [
  ['Cambie Street', -123.10984],
  ['Abbott Street', -123.10780],
  ['Carrall Street', -123.10415],
  ['Columbia Street', -123.10245],
  ['Main Street', -123.09998],
  ['Gore Avenue', -123.09750],
  ['Jackson Avenue', -123.09555],
  ['Heatley Avenue', -123.09320],
  ['Hawks Avenue', -123.09120],
  ['Campbell Avenue', -123.08930],
  ['Raymur Avenue', -123.08740],
  ['Glen Drive', -123.08480],
  ['Clark Drive', -123.07850],
];

const streets = AVENUE_SPECS.map(spec => ({
  name: spec.name,
  kind: 'avenue',
  orientation: 'horizontal',
  x: 0,
  y: projectLat(spec.lat) - spec.height / 2,
  width: WORLD_WIDTH,
  height: spec.height,
  centerY: projectLat(spec.lat),
}));
const crossStreets = CROSS_SPECS.map(([name, lon], index) => ({
  name,
  kind: 'cross-street',
  orientation: 'vertical',
  x: projectLon(lon) - (name === 'Main Street' || name === 'Clark Drive' ? 40 : 32),
  y: 0,
  width: name === 'Main Street' || name === 'Clark Drive' ? 80 : 64,
  height: WORLD_HEIGHT,
  centerX: projectLon(lon),
  index,
}));
const blocks = [];
for (let xIndex = 0; xIndex < crossStreets.length - 1; xIndex += 1) {
  const west = crossStreets[xIndex];
  const east = crossStreets[xIndex + 1];
  for (let yIndex = 0; yIndex < streets.length - 1; yIndex += 1) {
    const north = streets[yIndex];
    const south = streets[yIndex + 1];
    const rect = {
      x: west.x + west.width,
      y: north.y + north.height,
      width: east.x - west.x - west.width,
      height: south.y - north.y - north.height,
    };
    if (rect.width > 0 && rect.height > 0) {
      blocks.push({ name: `${west.name} / ${north.name} ${yIndex}`, ...rect, west: west.name, east: east.name });
    }
  }
}

function hashId(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const ROOF_COLORS = ['#68554d', '#596168', '#716252', '#4f5d5b', '#675766', '#596773', '#765f54', '#4d5b66'];
const buildings = [];
for (const source of DTES_BUILDINGS) {
  const points = source.points;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minX = Math.min(minX, point[0]);
    minY = Math.min(minY, point[1]);
    maxX = Math.max(maxX, point[0]);
    maxY = Math.max(maxY, point[1]);
  }
  if (maxX < 0 || maxY < 0 || minX > WORLD_WIDTH || minY > WORLD_HEIGHT) continue;
  const hash = hashId(source.id);
  buildings.push({
    id: source.id,
    name: source.name || 'DTES building',
    points,
    bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
    center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
    color: ROOF_COLORS[hash % ROOF_COLORS.length],
    variant: hash % 5,
    hash,
  });
}

function snapToStreet(x, y) {
  let best = { x, y, distance: Infinity };
  for (const road of streets) {
    const dy = y - road.centerY;
    if (Math.abs(dy) > 180) continue;
    const candidateY = road.centerY + Math.sign(dy || 1) * (road.height / 2 + 16);
    const candidate = { x, y: candidateY, distance: Math.abs(y - candidateY) };
    if (candidate.distance < best.distance) best = candidate;
  }
  for (const road of crossStreets) {
    const dx = x - road.centerX;
    if (Math.abs(dx) > 180) continue;
    const candidateX = road.centerX + Math.sign(dx || 1) * (road.width / 2 + 16);
    const candidate = { x: candidateX, y, distance: Math.abs(x - candidateX) };
    if (candidate.distance < best.distance) best = candidate;
  }
  return best;
}

const places = DTES_DATA.places.map(place => {
  const projected = snapToStreet(projectLon(place.lon), projectLat(place.lat));
  return { ...place, x: projected.x, y: projected.y };
});
const landmarks = [...places];

function roadCenter(road) {
  return road.orientation === 'horizontal' ? road.centerY : road.centerX;
}

// Spawn points are computed after the collision grid exists
// (see SPAWN below): the corner a body can stand on depends on
// which ground is buildable, and that is grid knowledge.

const cambie = crossStreets[0];
const carrall = crossStreets[2];
const mainStreet = crossStreets[4];
const heatley = crossStreets[7];
const clark = crossStreets[crossStreets.length - 1];
const hastings = streets[2];
const pender = streets[3];
const cordova = streets[1];
const busStops = [cambie, carrall, mainStreet, heatley, clark].map((road, index) => ({
  id: `hastings-${index}`,
  name: `${road.name} / Hastings`,
  x: road.centerX,
  y: hastings.centerY + 24,
  route: index % 2 === 0 ? '14 / R5' : '20 / 16',
  index,
}));
let busTravelCooldown = 0;
let busDirection = 1;

const collisionGrid = new Uint8Array(Math.ceil(WORLD_WIDTH / CELL) * Math.ceil(WORLD_HEIGHT / CELL));
const GRID_WIDTH = Math.ceil(WORLD_WIDTH / CELL);
const GRID_HEIGHT = Math.ceil(WORLD_HEIGHT / CELL);

function gridIndex(x, y) {
  return y * GRID_WIDTH + x;
}

function fillGridRect(x, y, width, height) {
  const left = Math.max(0, Math.floor(x / CELL));
  const top = Math.max(0, Math.floor(y / CELL));
  const right = Math.min(GRID_WIDTH - 1, Math.ceil((x + width) / CELL));
  const bottom = Math.min(GRID_HEIGHT - 1, Math.ceil((y + height) / CELL));
  for (let gy = top; gy < bottom; gy += 1) {
    for (let gx = left; gx < right; gx += 1) collisionGrid[gridIndex(gx, gy)] = 1;
  }
}

function fillPolygon(points) {
  let minY = Infinity;
  let maxY = -Infinity;
  for (const point of points) {
    minY = Math.min(minY, point[1]);
    maxY = Math.max(maxY, point[1]);
  }
  const top = Math.max(0, Math.floor(minY / CELL));
  const bottom = Math.min(GRID_HEIGHT - 1, Math.ceil(maxY / CELL));
  for (let gy = top; gy < bottom; gy += 1) {
    const sampleY = gy * CELL + CELL / 2;
    const intersections = [];
    for (let index = 0; index < points.length; index += 1) {
      const a = points[index];
      const b = points[(index + 1) % points.length];
      if ((a[1] > sampleY) === (b[1] > sampleY)) continue;
      const x = a[0] + (sampleY - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
      intersections.push(x);
    }
    intersections.sort((a, b) => a - b);
    for (let index = 0; index + 1 < intersections.length; index += 2) {
      const left = Math.max(0, Math.floor(intersections[index] / CELL));
      const right = Math.min(GRID_WIDTH - 1, Math.ceil(intersections[index + 1] / CELL));
      for (let gx = left; gx < right; gx += 1) collisionGrid[gridIndex(gx, gy)] = 1;
    }
  }
}

for (const building of buildings) fillPolygon(building.points);
fillGridRect(0, 0, WORLD_WIDTH, CELL * 2);
fillGridRect(0, WORLD_HEIGHT - CELL * 2, WORLD_WIDTH, CELL * 2);
fillGridRect(0, 0, CELL * 2, WORLD_HEIGHT);
fillGridRect(WORLD_WIDTH - CELL * 2, 0, CELL * 2, WORLD_HEIGHT);

function isSolid(tx, ty) {
  if (!Number.isFinite(tx) || !Number.isFinite(ty)) return true;
  const worldX = Math.floor(tx * TILE);
  const worldY = Math.floor(ty * TILE);
  if (worldX < 0 || worldY < 0 || worldX >= WORLD_WIDTH || worldY >= WORLD_HEIGHT) return true;
  return collisionGrid[gridIndex(Math.floor(worldX / CELL), Math.floor(worldY / CELL))] === 1;
}

// --- SPAWN: THE SIDEWALK (Zack's ruling, 2026-11-23) ---------------
// Fresh spawn AND respawn stand on the sidewalk at the corner —
// never in a traffic lane. (Hall of Fame #1: the old points were
// the intersection centres themselves, inside live lanes on both
// streets, and fresh bodies were beaten to 16 health in ~90
// frames.) No grace, no invulnerability: the sidewalk is the fix.
// The stand-off clears every lane the block runs: car lanes ride
// ±18px (avenues) / ±15px (cross streets) off the centrelines
// with a 22px clip reach, bus rects hug the road edges, and the
// drawn sidewalk band is 12px — half the road plus the stand-off
// puts the body's whole box past all of it. The corner quadrant
// is dealt deterministically per point (name hash), first corner
// whose ground the body fits wins.
export const SPAWN_SIDEWALK = {
  standOffPx: 16, // past the road edge, on top of half the road
  playerHalfWidth: 6,
  playerHalfHeight: 8,
};

function bodyFitsAt(x, y) {
  const hw = SPAWN_SIDEWALK.playerHalfWidth;
  const hh = SPAWN_SIDEWALK.playerHalfHeight;
  const left = Math.floor((x - hw) / TILE);
  const right = Math.floor((x + hw - 0.0001) / TILE);
  const top = Math.floor((y - hh) / TILE);
  const bottom = Math.floor((y + hh - 0.0001) / TILE);
  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (isSolid(tx, ty)) return false;
    }
  }
  return true;
}

function sidewalkCorner(name, avenue, crossStreet) {
  const dx = crossStreet.width / 2 + SPAWN_SIDEWALK.standOffPx;
  const dy = avenue.height / 2 + SPAWN_SIDEWALK.standOffPx;
  const quadrants = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const start = hashId(name) % quadrants.length;
  for (let i = 0; i < quadrants.length; i += 1) {
    const [sx, sy] = quadrants[(start + i) % quadrants.length];
    const x = crossStreet.centerX + sx * dx;
    const y = avenue.centerY + sy * dy;
    if (bodyFitsAt(x, y)) {
      return { name, x, y, corner: `${sy < 0 ? 'north' : 'south'}${sx < 0 ? 'west' : 'east'}` };
    }
  }
  // No corner is open ground (Main & Hastings: the real
  // footprints run to all four corners): walk both streets'
  // sidewalk bands outward in rings for the first ground the
  // body fits — still the corner's own block face, still off
  // every lane.
  for (let step = 1; step <= 40; step += 1) {
    for (const sy of [1, -1]) {
      for (const sx of [1, -1]) {
        const along = { x: crossStreet.centerX + sx * (dx + step * 16), y: avenue.centerY + sy * dy };
        if (bodyFitsAt(along.x, along.y)) return { name, ...along, corner: 'band' };
        const beside = { x: crossStreet.centerX + sx * dx, y: avenue.centerY + sy * (dy + step * 16) };
        if (bodyFitsAt(beside.x, beside.y)) return { name, ...beside, corner: 'band' };
      }
    }
  }
  const [sx, sy] = quadrants[start];
  return { name, x: crossStreet.centerX + sx * dx, y: avenue.centerY + sy * dy, corner: 'unfit' };
}

const spawnPoints = [
  sidewalkCorner('Hastings at Cambie', hastings, cambie),
  sidewalkCorner('Hastings at Main', hastings, mainStreet),
  sidewalkCorner('Cordova at Carrall', cordova, carrall),
  (() => {
    // Main Street–Science World stands on Main's sidewalk, off
    // the roadway (the old point sat on the centreline itself).
    const y = WORLD_HEIGHT - 240;
    for (const sx of [1, -1]) {
      const x = mainStreet.centerX + sx * (mainStreet.width / 2 + SPAWN_SIDEWALK.standOffPx);
      if (bodyFitsAt(x, y)) return { name: 'Main Street–Science World', x, y, corner: sx > 0 ? 'east' : 'west' };
    }
    return { name: 'Main Street–Science World', x: mainStreet.centerX + mainStreet.width / 2 + SPAWN_SIDEWALK.standOffPx, y, corner: 'unfit' };
  })(),
  (() => {
    // Pigeon Park: the nominal point sits under a footprint in
    // the real geometry; take the nearest open ground in rings
    // around it — the park's own ground, off every road.
    const base = { x: carrall.centerX + 90, y: hastings.centerY + 85 };
    if (bodyFitsAt(base.x, base.y)) return { name: 'Pigeon Park', ...base, corner: 'park' };
    for (let ring = 1; ring <= 10; ring += 1) {
      for (let a = 0; a < 8; a += 1) {
        const x = base.x + Math.round(Math.cos(a * Math.PI / 4) * ring * 16);
        const y = base.y + Math.round(Math.sin(a * Math.PI / 4) * ring * 16);
        if (bodyFitsAt(x, y)) return { name: 'Pigeon Park', x, y, corner: 'park' };
      }
    }
    return { name: 'Pigeon Park', ...base, corner: 'unfit' };
  })(),
];

function contains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

function getZone(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= WORLD_WIDTH || y >= WORLD_HEIGHT) return 'Out of bounds';
  for (const road of streets) if (contains({ x: 0, y: road.y, width: WORLD_WIDTH, height: road.height }, x, y)) return road.name;
  for (const road of crossStreets) if (contains(road, x, y)) return road.name;
  if (y > streets[4].centerY && x > carrall.x && x < crossStreets[5].centerX) return 'Chinatown';
  return 'Downtown Eastside';
}

function getPlaceAt(x, y, radius = 70) {
  let result = null;
  let nearest = radius;
  for (const place of places) {
    const distance = Math.hypot(place.x - x, place.y - y);
    if (distance < nearest) {
      nearest = distance;
      result = place;
    }
  }
  return result;
}

function rideBus(target) {
  if (busTravelCooldown > 0) return null;
  let from = null;
  let nearest = 72;
  for (const stop of busStops) {
    const distance = Math.hypot(stop.x - target.x, stop.y - target.y);
    if (distance < nearest) {
      nearest = distance;
      from = stop;
    }
  }
  if (!from) return null;
  // U-010 integration: the instant hop is gone. Waiting at the stop is
  // the whole interaction now — stepTransit boards a dwelling vehicle,
  // pins the rider to it, and alights at the next dwelling stop.
  beginWait(transitClient.boarding, from);
  busTravelCooldown = 2;
  return { type: 'wait', from: from.name, route: from.route, simulated: transitClient.mode !== 'live' };
}

const camera = { x: 0, y: 0, width: 960, height: 540 };
let cameraReady = false;

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function updateCamera(dt, target) {
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return;
  const desiredX = clamp(target.x - camera.width / 2, 0, Math.max(0, WORLD_WIDTH - camera.width));
  const desiredY = clamp(target.y - camera.height / 2, 0, Math.max(0, WORLD_HEIGHT - camera.height));
  if (!cameraReady) {
    camera.x = desiredX;
    camera.y = desiredY;
    cameraReady = true;
    return;
  }
  const elapsed = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  const blend = 1 - Math.exp(-8 * elapsed);
  camera.x += (desiredX - camera.x) * blend;
  camera.y += (desiredY - camera.y) * blend;
}

function isVisible(rect, view) {
  return rect.x + rect.width >= view.x && rect.x <= view.x + view.width && rect.y + rect.height >= view.y && rect.y <= view.y + view.height;
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const a = polygon[i];
    const b = polygon[j];
    const intersects = ((a[1] > point.y) !== (b[1] > point.y)) && point.x < (b[0] - a[0]) * (point.y - a[1]) / (b[1] - a[1]) + a[0];
    if (intersects) inside = !inside;
  }
  return inside;
}

function tracePolygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.closePath();
}

// Strictly-disjoint test, shared verbatim with the equivalence rule
// in tools/map_render_test.mjs: a rect failing this test shares zero
// pixels with the (margin-expanded) view, so skipping its draw op
// cannot change the raster.
function rectDisjointFromView(x, y, width, height, viewL, viewT, viewR, viewB) {
  return x + width < viewL || x > viewR || y + height < viewT || y > viewB;
}

function drawRoad(ctx, road, view) {
  const margin = MAP_RENDER_DIALS.cullMarginPx;
  const viewL = view.x - margin;
  const viewT = view.y - margin;
  const viewR = view.x + view.width + margin;
  const viewB = view.y + view.height + margin;
  // Each op is emitted iff its own rect survives the disjoint test —
  // never a style set without a surviving rect under it.
  if (road.orientation === 'horizontal') {
    if (!rectDisjointFromView(0, road.y - 12, WORLD_WIDTH, road.height + 24, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = '#5a6062';
      ctx.fillRect(0, road.y - 12, WORLD_WIDTH, road.height + 24);
    }
    if (!rectDisjointFromView(road.x, road.y, road.width, road.height, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = '#20272c';
      ctx.fillRect(road.x, road.y, road.width, road.height);
    }
    // Centre dashes sit on the 64px world grid from x = max(0, road.x);
    // clipping starts at the first grid position whose dash can touch
    // the view, so the dash phase is unchanged.
    const dashY = road.centerY - 1;
    if (!rectDisjointFromView(0, dashY, WORLD_WIDTH, 2, viewL, viewT, viewR, viewB)) {
      const start0 = Math.max(0, road.x);
      const firstX = start0 + 64 * Math.max(0, Math.ceil((viewL - 32 - start0) / 64));
      if (firstX < road.x + road.width && firstX <= viewR) {
        ctx.fillStyle = 'rgba(224,205,139,0.48)';
        for (let x = firstX; x < road.x + road.width && x <= viewR; x += 64) ctx.fillRect(x, dashY, 32, 2);
      }
    }
  } else {
    if (!rectDisjointFromView(road.x - 12, 0, road.width + 24, WORLD_HEIGHT, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = '#5a6062';
      ctx.fillRect(road.x - 12, 0, road.width + 24, WORLD_HEIGHT);
    }
    if (!rectDisjointFromView(road.x, road.y, road.width, road.height, viewL, viewT, viewR, viewB)) {
      ctx.fillStyle = '#20272c';
      ctx.fillRect(road.x, road.y, road.width, road.height);
    }
    const dashX = road.centerX - 1;
    if (!rectDisjointFromView(dashX, 0, 2, WORLD_HEIGHT, viewL, viewT, viewR, viewB)) {
      const firstY = 64 * Math.max(0, Math.ceil((viewT - 32) / 64));
      if (firstY < WORLD_HEIGHT && firstY <= viewB) {
        ctx.fillStyle = 'rgba(224,205,139,0.48)';
        for (let y = firstY; y < WORLD_HEIGHT && y <= viewB; y += 64) ctx.fillRect(dashX, y, 2, 32);
      }
    }
  }
}

function drawBuilding(ctx, building) {
  tracePolygon(ctx, building.points);
  ctx.fillStyle = building.color;
  ctx.fill();
  ctx.strokeStyle = '#30383b';
  ctx.lineWidth = 2;
  ctx.stroke();
  const center = building.center;
  if (pointInPolygon(center, building.points)) {
    ctx.fillStyle = 'rgba(20,24,27,0.38)';
    const variant = building.variant;
    if (variant === 0) {
      ctx.fillRect(center.x - 12, center.y - 8, 24, 16);
      ctx.fillRect(center.x + 18, center.y - 4, 8, 8);
    } else if (variant === 1) {
      for (let index = -1; index <= 1; index += 1) ctx.fillRect(center.x + index * 17 - 5, center.y - 4, 10, 8);
    } else if (variant === 2) {
      ctx.beginPath();
      ctx.arc(center.x, center.y, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 3) {
      ctx.fillRect(center.x - 14, center.y - 3, 28, 6);
      ctx.fillRect(center.x - 3, center.y - 14, 6, 28);
    } else {
      ctx.fillRect(center.x - 8, center.y - 8, 16, 16);
      ctx.fillStyle = 'rgba(40,214,220,0.28)';
      ctx.fillRect(center.x - 5, center.y - 5, 10, 10);
    }
  }
  if (building.name !== 'DTES building' && building.bounds.width > 45 && building.bounds.height > 35) {
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(238,220,170,0.55)';
    ctx.fillText(building.name.toUpperCase().slice(0, 25), center.x, center.y + 22);
  }
}

function drawAlley(ctx, alley) {
  const points = alley.points;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
  ctx.strokeStyle = '#252c2f';
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(116,125,126,0.24)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawPlaces(ctx, view) {
  for (const place of places) {
    if (!isVisible({ x: place.x - 80, y: place.y - 30, width: 160, height: 60 }, view)) continue;
    ctx.fillStyle = place.kind === 'pharmacy' ? '#28d6dc' : (place.kind === 'convenience' ? '#ff941f' : '#e927a9');
    ctx.fillRect(place.x - 7, place.y - 7, 14, 14);
    ctx.fillStyle = '#171426';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(place.kind === 'pharmacy' ? '+' : '$', place.x, place.y + 3);
    ctx.fillStyle = place.legacy ? '#aeb6b3' : '#f1f0d8';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(place.name.toUpperCase(), place.x, place.y - 13);
  }
}

function drawRoadLabels(ctx, view) {
  ctx.fillStyle = 'rgba(237,232,213,0.82)';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  for (const road of streets) {
    if (road.centerY < view.y - 30 || road.centerY > view.y + view.height + 30) continue;
    for (let x = Math.max(32, Math.floor(view.x / 640) * 640); x < view.x + view.width + 100; x += 640) {
      ctx.fillText(road.name.toUpperCase(), x, road.centerY - road.height / 2 + 16);
    }
  }
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  for (const road of crossStreets) {
    if (road.centerX < view.x - 30 || road.centerX > view.x + view.width + 30) continue;
    ctx.save();
    ctx.translate(road.centerX, Math.max(80, view.y + 80));
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(road.name.toUpperCase(), 0, 0);
    ctx.restore();
  }
}

// Alley bounds are static world data — computed once at load. (Wave
// 15: draw() used to rebuild them via array spreads for all 1,794
// alleys on every frame.)
const alleyBoundsList = DTES_ALLEYS.map((alley) => {
  const xs = alley.points.map(point => point[0]);
  const ys = alley.points.map(point => point[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return { x: minX, y: minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
});

function draw(ctx, view = camera) {
  const activeView = view || camera;
  ctx.save();
  ctx.translate(-activeView.x, -activeView.y);
  ctx.fillStyle = '#11161a';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = '#3b4243';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (let i = 0; i < DTES_ALLEYS.length; i += 1) {
    if (isVisible(alleyBoundsList[i], activeView)) drawAlley(ctx, DTES_ALLEYS[i]);
  }
  for (const road of streets) drawRoad(ctx, road, activeView);
  for (const road of crossStreets) drawRoad(ctx, road, activeView);
  for (const building of buildings) if (isVisible(building.bounds, activeView)) drawBuilding(ctx, building);
  drawRoadLabels(ctx, activeView);
  drawPlaces(ctx, activeView);
  ctx.restore();
}

// --- U-010 integration (Lane A): transit.js is the vehicle source ---
// Sim routes run the existing street lanes. The Hastings lane rides the
// stop side (busStops y) so dwelling vehicles sit exactly at the five
// stops; Pender and Main keep their lanes for parity with the old deck.
const HASTINGS_LANE_Y = busStops[0].y;
const transitClient = createTransitClient({
  originLat: ORIGIN_LAT,
  originLon: ORIGIN_LON,
  pixelsPerMeter: PIXELS_PER_METER,
  // schedule: true — these routes depart on the real published
  // TransLink headways (bus-schedule.js), not a constant cadence
  // (Zack's ruling, 2026-11-23; the old deck dealt an R5 every
  // 45s at every hour of the day and night).
  simRoutes: [
    {
      id: 'R5',
      path: [
        { x: -80, y: HASTINGS_LANE_Y },
        ...busStops.map((stop) => ({ x: stop.x, y: stop.y, stop: stop.id })),
        { x: WORLD_WIDTH + 80, y: HASTINGS_LANE_Y },
      ],
      speedPxS: 210,
      schedule: true,
    },
    {
      id: '19',
      path: [
        { x: -80, y: pender.centerY },
        { x: WORLD_WIDTH + 80, y: pender.centerY },
      ],
      speedPxS: 190,
      schedule: true,
    },
    {
      id: '3',
      path: [
        { x: mainStreet.centerX, y: -80 },
        { x: mainStreet.centerX, y: WORLD_HEIGHT + 80 },
      ],
      speedPxS: 180,
      schedule: true,
    },
  ],
});

// Rect view of the transit vehicles, in the exact shape drawBusSimulation
// has always drawn (records expose x/y/bearing/label; the rect is derived
// from bearing + the BUS_ROUTES entry). Mutated in place every frame —
// Map.buses holds this array.
const busView = { buses: [] };
let transitVehicles = [];
let hitCooldown = 0;

function toBusRect(v) {
  const route = BUS_ROUTES.find((r) => r.id === v.routeId) || BUS_ROUTES.find((r) => r.id === v.label);
  const length = route?.length || 104;
  const height = BUS_TUNING.busHeight;
  const bearing = ((Number.isFinite(v.bearing) ? v.bearing : 90) % 360 + 360) % 360;
  const vertical = bearing < 45 || bearing >= 315 || (bearing >= 135 && bearing < 225);
  const width = vertical ? height : length;
  const rectHeight = vertical ? length : height;
  return {
    id: v.id,
    route: v.label || v.routeId,
    street: route?.street || 'hastings',
    direction: vertical
      ? (bearing < 45 || bearing >= 315 ? 1 : -1)
      : (bearing < 180 ? 1 : -1),
    speed: Number.isFinite(v.speed) ? v.speed * PIXELS_PER_METER : 0,
    color: route?.color || '#8a8f7a',
    articulated: Boolean(route?.articulated),
    trolley: Boolean(route?.trolley),
    night: Boolean(route?.night),
    axis: vertical ? 'y' : 'x',
    x: v.x - width / 2,
    y: v.y - rectHeight / 2,
    width,
    height: rectHeight,
    // Dwelling: sim records carry the flag; live records express it
    // as speed at/below the transit dwell dial (fix 2026-11-23 — a
    // live bus was hitting its own rider on the alight frame because
    // the hazard only ever saw the sim flag).
    dwelling: v.dwelling === true
      || (Number.isFinite(v.speed) && v.speed <= (transitClient?.cfg?.dwellSpeedMaxMps ?? 0.5)),
    simulated: v.simulated === true,
  };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

// One transit step, shared by Map.update and Map.updateBuses: advance
// the feed/sim, run the boarding model, pin the rider, refresh the rect
// view, and apply the Frogger hazard the retired bus sim used to own.
function stepTransit(dt, target, hour = BUS_DEFAULT_HOUR) {
  hitCooldown = Math.max(0, hitCooldown - dt);
  const { vehicles } = updateTransit(transitClient, dt, Date.now(), hour);
  transitVehicles = vehicles;
  const events = updateBoarding(transitClient.boarding, vehicles, busStops, transitClient.cfg);
  if (transitClient.boarding.phase === 'riding' && target) {
    const pos = ridePosition(transitClient.boarding, vehicles);
    if (pos) {
      target.x = pos.x;
      target.y = pos.y;
    }
  }
  busView.buses.length = 0;
  for (const v of vehicles) {
    if (v.kind === 'bus' && v.x !== null && v.y !== null) busView.buses.push(toBusRect(v));
  }
  // Hazard, preserved semantics: a MOVING bus overlapping the player
  // hits for BUS_TUNING.hitDamage on the old cooldown. Two deliberate
  // exceptions: dwelling buses never hit (you board them), and a
  // waiting/rider player is in the transit system, not in traffic.
  // Third exception (fix 2026-11-23): the frame a ride ends — the
  // boarding model emits 'alighted' on this step and the phase has
  // just flipped to idle with the rider still standing in the bus's
  // rect; the bus they rode is never a hazard on that frame. (Live
  // snapshots lag, so the rect's dwelling flag alone raced here.)
  const { phase } = transitClient.boarding;
  const justAlighted = events.some((e) => e.type === 'alighted');
  if (target && Number.isFinite(target.x) && Number.isFinite(target.y)
      && target.stats && hitCooldown === 0 && phase === 'idle' && !justAlighted) {
    const bounds = {
      x: target.x - BUS_TUNING.playerHalfWidth,
      y: target.y - BUS_TUNING.playerHalfHeight,
      width: BUS_TUNING.playerHalfWidth * 2,
      height: BUS_TUNING.playerHalfHeight * 2,
    };
    const bus = busView.buses.find((b) => !b.dwelling && rectsOverlap(bounds, b));
    if (bus) {
      target.stats.health = Math.max(0, target.stats.health - BUS_TUNING.hitDamage);
      hitCooldown = BUS_TUNING.hitCooldown;
      events.push({ type: 'hit', route: bus.route, busId: bus.id, damage: BUS_TUNING.hitDamage });
    }
  }
  return events;
}
const skyTrainSystem = createSkyTrainSystem([
  { id: 'stadium-chinatown', name: 'STADIUM–CHINATOWN', shortName: 'STADIUM', x: cambie.centerX, y: WORLD_HEIGHT - 240 },
  { id: 'main-science-world', name: 'MAIN STREET–SCIENCE WORLD', shortName: 'MAIN–SCIENCE', x: mainStreet.centerX, y: WORLD_HEIGHT - 240 },
]);

const Map = {
  tileSize: TILE,
  pixelsPerMeter: PIXELS_PER_METER,
  width: WORLD_WIDTH,
  height: WORLD_HEIGHT,
  streets,
  blocks,
  crossStreets,
  buildings,
  landmarks,
  places,
  busStops,
  spawnPoints,
  // THE STALL'S ANCHOR: the Pigeon Park corner the blanket
  // has always stood at — the exact point the old Pigeon
  // Park spawn named (carrall.centerX + 90,
  // hastings.centerY + 85), so the stall keeps the precise
  // spot the witness geometry was dealt around. The stall
  // is a PLACE, not a shadow of the spawn list: it used to
  // derive from the last spawn point, and the sidewalk-
  // spawn move (2026-11-23) dragged it ~144px and out of
  // the security guard's sight, silently unwitnessing
  // every serve (wave3 C4 / closure §4b caught it).
  // systems/economy.js reads this, never the spawn points.
  stallAnchor: { x: carrall.centerX + 90, y: hastings.centerY + 85 },
  camera,
  isSolid,
  getZone,
  getPlaceAt,
  rideBus,
  busRoutes: BUS_ROUTES,
  busState: busView,
  buses: busView.buses,
  transit: transitClient,
  transitLabel: () => statusLine(transitClient),
  transitVehicles: () => transitVehicles,
  skyTrainStations: skyTrainSystem.stations,
  skyTrainState: skyTrainSystem,
  update(dt, target, hour = BUS_DEFAULT_HOUR) {
    updateCamera(dt, target);
    busTravelCooldown = Math.max(0, busTravelCooldown - dt);
    // The transit step's events ride back to the caller —
    // the 'hit' event among them. (The host used to infer
    // a bus kill from health + proximity because this call
    // discarded them; the event is the fact, so it travels.)
    const events = stepTransit(dt, target, hour);
    updateSkyTrain(skyTrainSystem, dt, target);
    return events;
  },
  updateBuses(dt, hour = BUS_DEFAULT_HOUR, target = null, onHit = null) {
    const events = stepTransit(dt, target, hour);
    if (typeof onHit === 'function') {
      for (const event of events) if (event.type === 'hit') onHit(event, target);
    }
    return events;
  },
  resetBuses() {
    cancelRide(transitClient.boarding);
    busView.buses.length = 0;
    transitVehicles = [];
    hitCooldown = 0;
  },
  resetSkyTrain() {
    resetSkyTrainSystem(skyTrainSystem);
  },
  trySkyTrain(target) {
    return trySkyTrain(skyTrainSystem, target);
  },
  draw(ctx, view = camera) {
    draw(ctx, view);
    ctx.save();
    ctx.translate(-view.x, -view.y);
    drawBusSimulation(ctx, busView, view); // arg order fixed U-007: callee is (ctx, state, view)
    drawSkyTrain(ctx, skyTrainSystem, view);
    ctx.restore();
  },
};

export { Map };
