// Builds and draws the city grid and owns map collision.
import { CONFIG } from './config.js';

const TILE = CONFIG.TILE;
const STREET_COUNT = CONFIG.WORLD.streets;
const BLOCK_COUNT = CONFIG.WORLD.blocks;
const AVENUE_NAMES = ['Cordova', 'Hastings', 'Pender'];
const CROSS_STREET_NAMES = [
  'Cambie',
  'Abbott',
  'Carrall',
  'Columbia',
  'Main',
  'Gore',
  'Jackson',
  'Heatley',
  'Hawks',
  'Campbell',
  'Raymur',
  'Glen',
  'Clark',
];

const BLOCK_WIDTH = TILE * 8;
const ROAD_WIDTH = TILE * 2;
const MAP_MARGIN = TILE * 2;
const AVENUE_HEIGHT = TILE * 2;
const FIRST_AVENUE_Y = TILE * 8;
const AVENUE_SPACING = TILE * 16;
const BASE_HEIGHT = FIRST_AVENUE_Y + (STREET_COUNT - 1) * AVENUE_SPACING + TILE * 8;
const WORLD_HEIGHT = TILE * 64;
const KEEFER_Y = TILE * 58;

const streets = AVENUE_NAMES.slice(0, STREET_COUNT).map((name, index) => ({
  name,
  kind: 'avenue',
  orientation: 'horizontal',
  x: 0,
  y: FIRST_AVENUE_Y + index * AVENUE_SPACING,
  width: 0,
  height: AVENUE_HEIGHT,
}));

const blocks = [];
const crossStreets = [];
const alleys = [];
let cursor = MAP_MARGIN;
let westDivider = null;

for (let index = 0; index < BLOCK_COUNT; index += 1) {
  const block = {
    name: `Block ${String(index + 1).padStart(2, '0')}`,
    index,
    x: cursor,
    y: 0,
    width: BLOCK_WIDTH,
    height: BASE_HEIGHT,
    west: westDivider,
    east: null,
    sections: [],
  };
  blocks.push(block);
  cursor += BLOCK_WIDTH;

  if (index < BLOCK_COUNT - 1) {
    if (index < CROSS_STREET_NAMES.length - 1) {
      const street = {
        name: CROSS_STREET_NAMES[index],
        kind: 'cross-street',
        orientation: 'vertical',
        x: cursor,
        y: 0,
        width: ROAD_WIDTH,
        height: BASE_HEIGHT,
      };
      crossStreets.push(street);
      block.east = street.name;
      westDivider = street.name;
      cursor += ROAD_WIDTH;
    } else {
      const alley = {
        name: `Block ${index + 1} east alley`,
        kind: 'alley',
        orientation: 'vertical',
        x: cursor,
        y: 0,
        width: TILE,
        height: BASE_HEIGHT,
      };
      alleys.push(alley);
      block.east = 'Back Alley';
      westDivider = 'Back Alley';
      cursor += TILE;
    }
  } else {
    block.east = CROSS_STREET_NAMES[CROSS_STREET_NAMES.length - 1];
  }
}

const clark = {
  name: 'Clark',
  kind: 'cross-street',
  orientation: 'vertical',
  x: cursor,
  y: 0,
  width: ROAD_WIDTH,
  height: BASE_HEIGHT,
  bossWall: true,
};
crossStreets.push(clark);
cursor += ROAD_WIDTH;

const WORLD_WIDTH = cursor + MAP_MARGIN;
for (const street of streets) street.width = WORLD_WIDTH;

const cordova = streets[0];
const hastings = streets[1];
const pender = streets[2];
const carrall = crossStreets.find((street) => street.name === 'Carrall');
const mainStreet = crossStreets.find((street) => street.name === 'Main');
const gore = crossStreets.find((street) => street.name === 'Gore');

const chinatownBounds = {
  x: carrall.x,
  y: pender.y,
  width: gore.x + gore.width - carrall.x,
  height: WORLD_HEIGHT - pender.y,
};

const keefer = {
  name: 'Keefer',
  kind: 'street',
  orientation: 'horizontal',
  x: chinatownBounds.x,
  y: KEEFER_Y,
  width: chinatownBounds.width,
  height: AVENUE_HEIGHT,
};

for (const street of crossStreets) {
  const reachesChinatown = street.x < chinatownBounds.x + chinatownBounds.width
    && street.x + street.width > chinatownBounds.x;
  if (reachesChinatown && !street.bossWall) street.height = WORLD_HEIGHT;
}

for (const alley of alleys) {
  const reachesChinatown = alley.x < chinatownBounds.x + chinatownBounds.width
    && alley.x + alley.width > chinatownBounds.x;
  if (reachesChinatown) alley.height = WORLD_HEIGHT;
}

const parkPoints = [
  { x: carrall.x + carrall.width, y: hastings.y + hastings.height },
  { x: carrall.x + carrall.width + TILE * 6, y: hastings.y + hastings.height },
  { x: carrall.x + carrall.width, y: hastings.y + hastings.height + TILE * 6 },
];

const buildings = [];
const buildingColors = ['#68554d', '#596168', '#716252', '#4f5d5b', '#675766', '#596773'];

function addSection(block, name, y, height) {
  const section = { name, x: block.x, y, width: block.width, height };
  block.sections.push(section);

  if (block.index === 3 && name === 'Hastings-Pender') return;

  const left = section.x + TILE;
  const top = section.y + TILE;
  const innerWidth = section.width - TILE * 2;
  const innerHeight = section.height - TILE * 2;
  if (innerWidth < TILE || innerHeight < TILE) return;

  let xRanges = [{ x: left, width: innerWidth }];
  if (innerWidth >= TILE * 4) {
    const alleyX = section.x + section.width / 2;
    alleys.push({
      name: `${block.name} ${name} north-south alley`,
      kind: 'alley',
      orientation: 'vertical',
      x: alleyX,
      y: top,
      width: TILE,
      height: innerHeight,
    });
    xRanges = [
      { x: left, width: alleyX - left },
      { x: alleyX + TILE, width: left + innerWidth - alleyX - TILE },
    ];
  }

  let yRanges = [{ y: top, height: innerHeight }];
  if (section.height >= TILE * 8) {
    const alleyY = section.y + section.height / 2;
    alleys.push({
      name: `${block.name} ${name} east-west alley`,
      kind: 'alley',
      orientation: 'horizontal',
      x: left,
      y: alleyY,
      width: innerWidth,
      height: TILE,
    });
    yRanges = [
      { y: top, height: alleyY - top },
      { y: alleyY + TILE, height: top + innerHeight - alleyY - TILE },
    ];
  }

  for (const xRange of xRanges) {
    for (const yRange of yRanges) {
      if (xRange.width < TILE || yRange.height < TILE) continue;
      buildings.push({
        x: xRange.x,
        y: yRange.y,
        width: xRange.width,
        height: yRange.height,
        color: buildingColors[(block.index * 3 + buildings.length) % buildingColors.length],
      });
    }
  }
}

for (const block of blocks) {
  addSection(block, 'North of Cordova', 0, cordova.y);
  addSection(
    block,
    'Cordova-Hastings',
    cordova.y + cordova.height,
    hastings.y - cordova.y - cordova.height,
  );
  addSection(
    block,
    'Hastings-Pender',
    hastings.y + hastings.height,
    pender.y - hastings.y - hastings.height,
  );

  const inChinatown = block.x >= chinatownBounds.x
    && block.x + block.width <= chinatownBounds.x + chinatownBounds.width;
  const southY = pender.y + pender.height;
  const southEnd = inChinatown ? keefer.y : BASE_HEIGHT;
  addSection(block, inChinatown ? 'Chinatown' : 'South of Pender', southY, southEnd - southY);
  if (inChinatown) block.height = WORLD_HEIGHT;
}

const bossWall = {
  name: 'Clark Street Boss Wall',
  kind: 'boss-wall',
  x: clark.x + clark.width - TILE,
  y: 0,
  width: TILE,
  height: BASE_HEIGHT,
};

const landmarks = [
  {
    name: 'Pigeon Park',
    kind: 'park',
    x: parkPoints[0].x,
    y: parkPoints[0].y,
    width: TILE * 6,
    height: TILE * 6,
    points: parkPoints,
  },
  {
    name: 'Chinatown',
    kind: 'district',
    ...chinatownBounds,
  },
  {
    name: 'Keefer',
    kind: 'street',
    ...keefer,
  },
  bossWall,
];

const WORLD_COLUMNS = Math.ceil(WORLD_WIDTH / TILE);
const WORLD_ROWS = Math.ceil(WORLD_HEIGHT / TILE);
const collisionGrid = new Uint8Array(WORLD_COLUMNS * WORLD_ROWS);

function fillTiles(tx, ty, width, height) {
  const left = Math.max(0, tx);
  const top = Math.max(0, ty);
  const right = Math.min(WORLD_COLUMNS, tx + width);
  const bottom = Math.min(WORLD_ROWS, ty + height);
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      collisionGrid[y * WORLD_COLUMNS + x] = 1;
    }
  }
}

function fillRectangle(rect) {
  fillTiles(
    Math.floor(rect.x / TILE),
    Math.floor(rect.y / TILE),
    Math.ceil(rect.width / TILE),
    Math.ceil(rect.height / TILE),
  );
}

fillTiles(0, 0, WORLD_COLUMNS, 1);
fillTiles(0, WORLD_ROWS - 1, WORLD_COLUMNS, 1);
fillTiles(0, 0, 1, WORLD_ROWS);
fillTiles(WORLD_COLUMNS - 1, 0, 1, WORLD_ROWS);

const baseRows = BASE_HEIGHT / TILE;
for (let ty = baseRows; ty < WORLD_ROWS; ty += 1) {
  for (let tx = 0; tx < WORLD_COLUMNS; tx += 1) {
    const x = tx * TILE;
    if (x < chinatownBounds.x || x >= chinatownBounds.x + chinatownBounds.width) {
      collisionGrid[ty * WORLD_COLUMNS + tx] = 1;
    }
  }
}

for (const building of buildings) fillRectangle(building);
fillRectangle(bossWall);

function isSolid(tx, ty) {
  if (!Number.isFinite(tx) || !Number.isFinite(ty)) return true;
  const x = Math.floor(tx);
  const y = Math.floor(ty);
  if (x < 0 || y < 0 || x >= WORLD_COLUMNS || y >= WORLD_ROWS) return true;
  return collisionGrid[y * WORLD_COLUMNS + x] === 1;
}

function contains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

function insideWorld(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= WORLD_WIDTH || y >= WORLD_HEIGHT) {
    return false;
  }
  return y < BASE_HEIGHT || contains(chinatownBounds, x, y);
}

function insidePark(x, y) {
  const [a, b, c] = parkPoints;
  const d1 = (x - b.x) * (a.y - b.y) - (a.x - b.x) * (y - b.y);
  const d2 = (x - c.x) * (b.y - c.y) - (b.x - c.x) * (y - c.y);
  const d3 = (x - a.x) * (c.y - a.y) - (c.x - a.x) * (y - a.y);
  const hasNegative = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPositive = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNegative && hasPositive);
}

function getZone(x, y) {
  if (!insideWorld(x, y)) return 'Out of bounds';
  if (insidePark(x, y)) return 'Pigeon Park';
  for (const street of streets) {
    if (contains(street, x, y)) return street.name;
  }
  if (contains(keefer, x, y)) return keefer.name;
  for (const street of crossStreets) {
    if (contains(street, x, y)) return street.name;
  }
  if (contains(chinatownBounds, x, y)) return 'Chinatown';
  return 'Downtown Eastside';
}

function intersectionSpawn(name, avenue, crossStreet) {
  return {
    name,
    x: crossStreet.x + crossStreet.width / 2,
    y: avenue.y + avenue.height / 2,
  };
}

const cambie = crossStreets.find((street) => street.name === 'Cambie');
const spawnPoints = [
  intersectionSpawn('Cordova at Cambie', cordova, cambie),
  intersectionSpawn('Hastings at Main', hastings, mainStreet),
  intersectionSpawn('Pender at Gore', pender, gore),
  intersectionSpawn('Keefer at Main', keefer, mainStreet),
  {
    name: 'Pigeon Park',
    x: (parkPoints[0].x + parkPoints[1].x + parkPoints[2].x) / 3,
    y: (parkPoints[0].y + parkPoints[1].y + parkPoints[2].y) / 3,
  },
];

const camera = { x: 0, y: 0, width: 960, height: 540 };
let cameraReady = false;

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function update(dt, target) {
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
  return rect.x + rect.width >= view.x
    && rect.x <= view.x + view.width
    && rect.y + rect.height >= view.y
    && rect.y <= view.y + view.height;
}

function drawRoad(ctx, road) {
  ctx.fillStyle = '#20272c';
  ctx.fillRect(road.x, road.y, road.width, road.height);
}

function drawRoadMarkings(ctx, road) {
  ctx.fillStyle = 'rgba(224, 205, 139, 0.45)';
  if (road.orientation === 'horizontal') {
    const y = road.y + road.height / 2 - 1;
    for (let x = road.x + TILE; x < road.x + road.width; x += TILE * 2) {
      ctx.fillRect(x, y, TILE, 2);
    }
  } else {
    const x = road.x + road.width / 2 - 1;
    for (let y = road.y + TILE; y < road.y + road.height; y += TILE * 2) {
      ctx.fillRect(x, y, 2, TILE);
    }
  }
}

function drawBuilding(ctx, building) {
  ctx.fillStyle = building.color;
  ctx.fillRect(building.x, building.y, building.width, building.height);
  ctx.strokeStyle = '#30383b';
  ctx.lineWidth = 2;
  ctx.strokeRect(building.x + 1, building.y + 1, building.width - 2, building.height - 2);
  ctx.fillStyle = 'rgba(238, 220, 170, 0.42)';
  for (let y = building.y + 12; y < building.y + building.height - 6; y += 14) {
    for (let x = building.x + 8; x < building.x + building.width - 6; x += 16) {
      ctx.fillRect(x, y, 6, 5);
    }
  }
  ctx.fillStyle = 'rgba(20, 24, 27, 0.28)';
  ctx.fillRect(building.x + 4, building.y + 4, Math.max(0, building.width - 8), 3);
}

function drawPark(ctx) {
  const [a, b, c] = parkPoints;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.closePath();
  ctx.fillStyle = '#48694d';
  ctx.fill();
  ctx.strokeStyle = '#9a9b78';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(a.x + TILE * 0.6, a.y);
  ctx.lineTo(a.x + TILE * 0.6, a.y + TILE * 4.5);
  ctx.lineTo(b.x - TILE, b.y + TILE * 0.2);
  ctx.strokeStyle = '#b6aa86';
  ctx.lineWidth = 5;
  ctx.stroke();

  const center = spawnPoints[spawnPoints.length - 1];
  ctx.fillStyle = '#e1e5cf';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIGEON PARK', center.x + TILE * 0.5, center.y + TILE * 1.4);
}

function drawBossWall(ctx) {
  ctx.fillStyle = '#17191c';
  ctx.fillRect(bossWall.x, bossWall.y, bossWall.width, bossWall.height);
  for (let y = 0; y < bossWall.height; y += TILE) {
    ctx.fillStyle = (y / TILE) % 2 === 0 ? '#a84c42' : '#d0a34e';
    ctx.beginPath();
    ctx.moveTo(bossWall.x, y);
    ctx.lineTo(bossWall.x + bossWall.width, y + TILE / 2);
    ctx.lineTo(bossWall.x + bossWall.width, y + TILE);
    ctx.lineTo(bossWall.x, y + TILE / 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLabels(ctx) {
  ctx.fillStyle = 'rgba(237, 232, 213, 0.82)';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  for (const avenue of streets) {
    for (let x = MAP_MARGIN; x < WORLD_WIDTH; x += TILE * 36) {
      ctx.fillText(avenue.name.toUpperCase(), x, avenue.y + avenue.height / 2 + 4);
    }
  }

  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  for (const street of crossStreets) {
    ctx.save();
    ctx.translate(street.x + street.width / 2, cordova.y + cordova.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(street.name.toUpperCase(), 0, 3);
    ctx.restore();
  }

  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#e6c0a6';
  ctx.fillText('CHINATOWN · KEEFER', keefer.x + keefer.width / 2, keefer.y + keefer.height / 2 + 4);
}

function draw(ctx, view = camera) {
  const activeView = view || camera;
  const visibleArea = {
    x: Number.isFinite(activeView.x) ? activeView.x : 0,
    y: Number.isFinite(activeView.y) ? activeView.y : 0,
    width: Number.isFinite(activeView.width) ? activeView.width : camera.width,
    height: Number.isFinite(activeView.height) ? activeView.height : camera.height,
  };

  ctx.save();
  ctx.translate(-visibleArea.x, -visibleArea.y);
  ctx.fillStyle = '#11161a';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.fillStyle = '#3b4243';
  ctx.fillRect(0, 0, WORLD_WIDTH, BASE_HEIGHT);
  ctx.fillRect(
    chinatownBounds.x,
    BASE_HEIGHT,
    chinatownBounds.width,
    WORLD_HEIGHT - BASE_HEIGHT,
  );
  ctx.fillStyle = 'rgba(116, 55, 45, 0.18)';
  ctx.fillRect(chinatownBounds.x, chinatownBounds.y, chinatownBounds.width, chinatownBounds.height);

  for (const avenue of streets) drawRoad(ctx, avenue);
  for (const street of crossStreets) drawRoad(ctx, street);
  drawRoad(ctx, keefer);
  for (const alley of alleys) {
    ctx.fillStyle = '#252c2f';
    ctx.fillRect(alley.x, alley.y, alley.width, alley.height);
  }

  for (const avenue of streets) drawRoadMarkings(ctx, avenue);
  for (const street of crossStreets) drawRoadMarkings(ctx, street);
  drawRoadMarkings(ctx, keefer);

  for (const building of buildings) {
    if (isVisible(building, visibleArea)) drawBuilding(ctx, building);
  }

  drawPark(ctx);
  drawBossWall(ctx);
  drawLabels(ctx);

  ctx.strokeStyle = '#151a1d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, BASE_HEIGHT);
  ctx.lineTo(chinatownBounds.x, BASE_HEIGHT);
  ctx.lineTo(chinatownBounds.x, WORLD_HEIGHT);
  ctx.moveTo(chinatownBounds.x + chinatownBounds.width, BASE_HEIGHT);
  ctx.lineTo(WORLD_WIDTH, BASE_HEIGHT);
  ctx.moveTo(chinatownBounds.x + chinatownBounds.width, BASE_HEIGHT);
  ctx.lineTo(chinatownBounds.x + chinatownBounds.width, WORLD_HEIGHT);
  ctx.stroke();

  ctx.restore();
}

export const Map = {
  tileSize: TILE,
  width: WORLD_WIDTH,
  height: WORLD_HEIGHT,
  streets,
  blocks,
  crossStreets,
  alleys,
  landmarks,
  spawnPoints,
  camera,
  isSolid,
  getZone,
  update,
  draw,
};

import {
  BUS_DEFAULT_HOUR,
  BUS_ROUTES,
  createBusSimulation,
  resetBusSimulation,
  updateBusSimulation,
  drawBusSimulation,
} from './minigames-extra.js';

const busSimulation = createBusSimulation({
  worldWidth: WORLD_WIDTH,
  worldHeight: WORLD_HEIGHT,
  roads: {
    hastings: { ...hastings, orientation: 'horizontal' },
    pender: { ...pender, orientation: 'horizontal' },
    main: { x: mainStreet.x, y: 0, width: mainStreet.width, height: WORLD_HEIGHT, orientation: 'vertical' },
  },
});

const foundationUpdate = Map.update;
const foundationDraw = Map.draw;

Map.update = function updateWithBuses(dt, target, hour = BUS_DEFAULT_HOUR) {
  foundationUpdate(dt, target);
  updateBusSimulation(busSimulation, dt, hour, target);
};

Map.updateBuses = function updateBuses(dt, hour = BUS_DEFAULT_HOUR, target = null, onHit = null) {
  return updateBusSimulation(busSimulation, dt, hour, target, onHit);
};

Map.resetBuses = function resetBuses() {
  resetBusSimulation(busSimulation);
};

Map.draw = function drawWithBuses(ctx, view = camera) {
  foundationDraw(ctx, view);
  const activeView = view || camera;
  ctx.save();
  ctx.translate(-(Number.isFinite(activeView.x) ? activeView.x : 0), -(Number.isFinite(activeView.y) ? activeView.y : 0));
  drawBusSimulation(ctx, busSimulation, activeView);
  ctx.restore();
};

Map.busRoutes = BUS_ROUTES;
Map.busState = busSimulation;
Map.buses = busSimulation.buses;

import {
  createSkyTrainSystem,
  resetSkyTrainSystem,
  updateSkyTrain,
  trySkyTrain,
  drawSkyTrain,
} from './minigames-extra.js';

// DIALOGUE: Expo Line station names and short names.
const skyTrainSystem = createSkyTrainSystem([
  {
    id: 'stadium-chinatown',
    name: 'STADIUM–CHINATOWN',
    shortName: 'STADIUM–CHINATOWN',
    x: cambie.x + cambie.width / 2,
    y: cordova.y + cordova.height / 2,
  },
  {
    id: 'main-science-world',
    name: 'MAIN STREET–SCIENCE WORLD',
    shortName: 'MAIN–SCIENCE',
    x: mainStreet.x - TILE / 2,
    y: WORLD_HEIGHT - TILE * 2,
  },
]);

const updateWithBuses = Map.update;
const drawWithBuses = Map.draw;

Map.update = function updateWithSkyTrain(dt, target, hour = BUS_DEFAULT_HOUR) {
  updateWithBuses(dt, target, hour);
  updateSkyTrain(skyTrainSystem, dt, target);
};

Map.updateSkyTrain = function updateSkyTrainHook(dt, target = null) {
  updateSkyTrain(skyTrainSystem, dt, target);
};

Map.trySkyTrain = function trySkyTrainHook(target) {
  return trySkyTrain(skyTrainSystem, target);
};

Map.resetSkyTrain = function resetSkyTrainHook() {
  resetSkyTrainSystem(skyTrainSystem);
};

Map.draw = function drawWithSkyTrain(ctx, view = camera) {
  drawWithBuses(ctx, view);
  const activeView = view || camera;
  ctx.save();
  ctx.translate(-(Number.isFinite(activeView.x) ? activeView.x : 0), -(Number.isFinite(activeView.y) ? activeView.y : 0));
  drawSkyTrain(ctx, skyTrainSystem, activeView);
  ctx.restore();
};

Map.skyTrainStations = skyTrainSystem.stations;
Map.skyTrainState = skyTrainSystem;
