// DTES street grid, real building footprints, collision, transit, and camera.
import { CONFIG } from './config.js';
import { DTES_DATA } from './dtes-places.js';
import { DTES_BUILDINGS, DTES_ALLEYS } from './dtes-geometry.js';
import {
  BUS_DEFAULT_HOUR,
  BUS_ROUTES,
  createBusSimulation,
  resetBusSimulation,
  updateBusSimulation,
  drawBusSimulation,
} from './minigames-extra.js';
import {
  createSkyTrainSystem,
  resetSkyTrainSystem,
  updateSkyTrain,
  trySkyTrain,
  drawSkyTrain,
} from './minigames-extra.js';

const TILE = CONFIG.TILE;
const CELL = 8;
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

function intersectionSpawn(name, avenue, crossStreet) {
  return { name, x: crossStreet.centerX, y: avenue.centerY };
}

const cambie = crossStreets[0];
const carrall = crossStreets[2];
const mainStreet = crossStreets[4];
const heatley = crossStreets[7];
const clark = crossStreets[crossStreets.length - 1];
const hastings = streets[2];
const pender = streets[3];
const cordova = streets[1];
const spawnPoints = [
  intersectionSpawn('Hastings at Cambie', hastings, cambie),
  intersectionSpawn('Hastings at Main', hastings, mainStreet),
  intersectionSpawn('Cordova at Carrall', cordova, carrall),
  { name: 'Main Street–Science World', x: mainStreet.centerX, y: WORLD_HEIGHT - 240 },
  { name: 'Pigeon Park', x: carrall.centerX + 90, y: hastings.centerY + 85 },
];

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
  if ((from.index === busStops.length - 1 && busDirection > 0) || (from.index === 0 && busDirection < 0)) busDirection *= -1;
  const to = busStops[from.index + busDirection];
  if (!to) return null;
  target.x = to.x;
  target.y = to.y;
  busTravelCooldown = 2;
  return { type: 'bus', from: from.name, to: to.name, route: from.route, simulated: true };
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

function drawRoad(ctx, road) {
  ctx.fillStyle = '#5a6062';
  if (road.orientation === 'horizontal') ctx.fillRect(0, road.y - 12, WORLD_WIDTH, road.height + 24);
  else ctx.fillRect(road.x - 12, 0, road.width + 24, WORLD_HEIGHT);
  ctx.fillStyle = '#20272c';
  ctx.fillRect(road.x, road.y, road.width, road.height);
  ctx.fillStyle = 'rgba(224,205,139,0.48)';
  if (road.orientation === 'horizontal') {
    for (let x = Math.max(0, road.x); x < road.x + road.width; x += 64) ctx.fillRect(x, road.centerY - 1, 32, 2);
  } else {
    for (let y = 0; y < WORLD_HEIGHT; y += 64) ctx.fillRect(road.centerX - 1, y, 2, 32);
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

function draw(ctx, view = camera) {
  const activeView = view || camera;
  ctx.save();
  ctx.translate(-activeView.x, -activeView.y);
  ctx.fillStyle = '#11161a';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = '#3b4243';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (const alley of DTES_ALLEYS) {
    const xs = alley.points.map(point => point[0]);
    const ys = alley.points.map(point => point[1]);
    const bounds = { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    if (isVisible(bounds, activeView)) drawAlley(ctx, alley);
  }
  for (const road of streets) drawRoad(ctx, road);
  for (const road of crossStreets) drawRoad(ctx, road);
  for (const building of buildings) if (isVisible(building.bounds, activeView)) drawBuilding(ctx, building);
  drawRoadLabels(ctx, activeView);
  drawPlaces(ctx, activeView);
  ctx.restore();
}

const busSimulation = createBusSimulation({
  worldWidth: WORLD_WIDTH,
  worldHeight: WORLD_HEIGHT,
  roads: {
    hastings: { x: 0, y: hastings.y, width: WORLD_WIDTH, height: hastings.height, orientation: 'horizontal' },
    pender: { x: 0, y: pender.y, width: WORLD_WIDTH, height: pender.height, orientation: 'horizontal' },
    main: { x: mainStreet.x, y: 0, width: mainStreet.width, height: WORLD_HEIGHT, orientation: 'vertical' },
  },
});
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
  camera,
  isSolid,
  getZone,
  getPlaceAt,
  rideBus,
  busRoutes: BUS_ROUTES,
  busState: busSimulation,
  buses: busSimulation.buses,
  skyTrainStations: skyTrainSystem.stations,
  skyTrainState: skyTrainSystem,
  update(dt, target, hour = BUS_DEFAULT_HOUR) {
    updateCamera(dt, target);
    busTravelCooldown = Math.max(0, busTravelCooldown - dt);
    updateBusSimulation(busSimulation, dt, hour, target);
    updateSkyTrain(skyTrainSystem, dt, target);
  },
  updateBuses(dt, hour = BUS_DEFAULT_HOUR, target = null, onHit = null) {
    return updateBusSimulation(busSimulation, dt, hour, target, onHit);
  },
  resetBuses() {
    resetBusSimulation(busSimulation);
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
    drawBusSimulation(ctx, busSimulation, view); // arg order fixed U-007: callee is (ctx, state, view)
    drawSkyTrain(ctx, skyTrainSystem, view);
    ctx.restore();
  },
};

export { Map };
