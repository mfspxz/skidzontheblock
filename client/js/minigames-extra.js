// Owns QTE, rhythm, and delivery arcade interactions.

import { CONFIG } from './config.js';

export const BUS_DEFAULT_HOUR = 12;

export const BUS_TUNING = {
  spawnSeconds: {
    hastings: { min: 6, max: 10 },
    pender: { min: 12, max: 18 },
    main: { min: 15, max: 20 },
  },
  retrySeconds: 1,
  // LIFE-SIZE (docs/WORLD-SCALE.md): the bus body is a real
  // vehicle — 3 m wide, windows 1.5 x 0.75 m, wheels 0.625 m —
  // so every world-space dimension below is the shipped value
  // carried at the 32 px/m frame. Speeds, damage, fonts and
  // body-space sizes (playerHalf*) do not scale.
  offscreenMargin: 640, // 20 m past the edge
  busHeight: 96, // the vehicle's 3 m width, across the road
  laneGap: 16, // 0.5 m off the road edge
  spawnGap: CONFIG.TILE / 16,
  playerHalfWidth: 6,
  playerHalfHeight: 8,
  hitDamage: 24,
  hitCooldown: 1.25,
  nightStartHour: 1,
  nightEndHour: 5,
  labelSize: 13,
  verticalLabelSize: 12,
  wheelSize: 20,
  windowWidth: 48,
  windowHeight: 24,
  windowGap: 20,
  windowInset: 36,
  articulatedInset: 20,
};

// DIALOGUE: route numbers are rendered on their buses.
export const BUS_ROUTES = [
  { id: 'R5', street: 'hastings', weight: 2, speed: 280, length: 624, color: '#e0f780', articulated: true },
  { id: '14', street: 'hastings', weight: 2, speed: 198, length: 416, color: '#e8c85a', trolley: true },
  { id: '16', street: 'hastings', weight: 2, speed: 204, length: 416, color: '#6ca6d9' },
  { id: '20', street: 'hastings', weight: 2, speed: 210, length: 432, color: '#d97668' },
  { id: '7', street: 'hastings', weight: 1, speed: 184, length: 384, color: '#82b4a0' },
  { id: '160', street: 'hastings', weight: 1, speed: 190, length: 416, color: '#b28cc9' },
  { id: 'N20', street: 'hastings', weight: 1, speed: 148, length: 416, color: '#7666a8', night: true },
  { id: 'N35', street: 'hastings', weight: 1, speed: 144, length: 416, color: '#665b96', night: true },
  { id: '19', street: 'pender', weight: 2, speed: 182, length: 384, color: '#79a9c9' },
  { id: '22', street: 'pender', weight: 2, speed: 176, length: 384, color: '#c98c79' },
  { id: 'N19', street: 'pender', weight: 1, speed: 142, length: 384, color: '#6d628f', night: true },
  { id: 'N8', street: 'main', weight: 1, speed: 140, length: 384, color: '#5f5585', night: true },
  { id: 'N15', street: 'hastings', weight: 1, speed: 140, length: 384, color: '#71639b', night: true },
  { id: 'N24', street: 'cordova', weight: 1, speed: 140, length: 384, color: '#5a4f82', night: true },
  { id: '3', street: 'main', weight: 2, speed: 172, length: 384, color: '#72b3a6' },
  { id: '8', street: 'main', weight: 2, speed: 168, length: 384, color: '#c39b68' },
];

function randomValue(state) {
  const value = state.random();
  return Number.isFinite(value) ? Math.max(0, Math.min(0.999999999, value)) : 0;
}

function randomSpawnSeconds(state, street) {
  const range = BUS_TUNING.spawnSeconds[street];
  return range.min + randomValue(state) * (range.max - range.min);
}

function isNight(hour) {
  return hour >= BUS_TUNING.nightStartHour && hour < BUS_TUNING.nightEndHour;
}

function shuffledRouteDeck(state, street, night) {
  const cards = [];
  for (const route of BUS_ROUTES) {
    if (route.street !== street || (route.night && !night)) continue;
    for (let count = 0; count < route.weight; count += 1) cards.push(route);
  }
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(randomValue(state) * (index + 1));
    [cards[index], cards[swap]] = [cards[swap], cards[index]];
  }
  return { cards, index: 0, night };
}

function nextRoute(state, street, night) {
  let deck = state.decks[street];
  if (!deck || deck.night !== night || deck.index >= deck.cards.length) {
    deck = shuffledRouteDeck(state, street, night);
    state.decks[street] = deck;
  }
  const route = deck.cards[deck.index];
  deck.index += 1;
  return route;
}

function horizontalSpawn(state, route, direction) {
  const road = state.roads[route.street];
  const width = route.length;
  const height = BUS_TUNING.busHeight;
  return {
    x: direction > 0 ? -width - BUS_TUNING.offscreenMargin : state.worldWidth + BUS_TUNING.offscreenMargin,
    y: direction > 0
      ? road.y + BUS_TUNING.laneGap
      : road.y + road.height - height - BUS_TUNING.laneGap,
    width,
    height,
    axis: 'x',
  };
}

function verticalSpawn(state, route, direction) {
  const road = state.roads[route.street];
  const width = BUS_TUNING.busHeight;
  const height = route.length;
  return {
    x: direction > 0
      ? road.x + BUS_TUNING.laneGap
      : road.x + road.width - width - BUS_TUNING.laneGap,
    y: direction > 0 ? -height - BUS_TUNING.offscreenMargin : state.worldHeight + BUS_TUNING.offscreenMargin,
    width,
    height,
    axis: 'y',
  };
}

function rectanglesOverlap(a, b, gap = 0) {
  return a.x < b.x + b.width + gap
    && a.x + a.width + gap > b.x
    && a.y < b.y + b.height + gap
    && a.y + a.height + gap > b.y;
}

function spawnIsClear(state, candidate) {
  return !state.buses.some((bus) => bus.street === candidate.street
    && bus.direction === candidate.direction
    && rectanglesOverlap(candidate, bus, BUS_TUNING.spawnGap));
}

function spawnBus(state, night) {
  const events = [];
  for (const street of Object.keys(BUS_TUNING.spawnSeconds)) {
    state.spawnTimers[street] -= state.lastDt;
    if (state.spawnTimers[street] > 0) continue;
    const route = nextRoute(state, street, night);
    const direction = state.nextDirections[street];
    const shape = state.roads[street].orientation === 'horizontal'
      ? horizontalSpawn(state, route, direction)
      : verticalSpawn(state, route, direction);
    const bus = {
      ...shape,
      id: state.nextId,
      route: route.id,
      street,
      direction,
      speed: route.speed,
      color: route.color,
      articulated: Boolean(route.articulated),
      trolley: Boolean(route.trolley),
      night: Boolean(route.night),
    };
    if (!spawnIsClear(state, bus)) {
      state.spawnTimers[street] = BUS_TUNING.retrySeconds;
      continue;
    }
    state.nextId += 1;
    state.nextDirections[street] = direction > 0 ? -1 : 1;
    state.spawnTimers[street] = randomSpawnSeconds(state, street);
    state.buses.push(bus);
    events.push({ type: 'spawn', bus });
  }
  return events;
}

function moveBus(bus, dt) {
  const distance = bus.direction * bus.speed * dt;
  if (bus.axis === 'x') bus.x += distance;
  else bus.y += distance;
}

function isRetired(state, bus) {
  const margin = BUS_TUNING.offscreenMargin;
  if (bus.axis === 'x') {
    return bus.direction > 0 ? bus.x > state.worldWidth + margin : bus.x + bus.width < -margin;
  }
  return bus.direction > 0 ? bus.y > state.worldHeight + margin : bus.y + bus.height < -margin;
}

function targetBounds(target) {
  return {
    x: target.x - BUS_TUNING.playerHalfWidth,
    y: target.y - BUS_TUNING.playerHalfHeight,
    width: BUS_TUNING.playerHalfWidth * 2,
    height: BUS_TUNING.playerHalfHeight * 2,
  };
}

function applyBusHit(state, bus, target, onHit) {
  const damage = BUS_TUNING.hitDamage;
  if (target.stats && Number.isFinite(target.stats.health)) {
    target.stats.health = Math.max(0, target.stats.health - damage);
  }
  state.hitCooldown = BUS_TUNING.hitCooldown;
  const event = { type: 'hit', route: bus.route, busId: bus.id, damage };
  if (typeof onHit === 'function') onHit(event, target);
  return event;
}

export function createBusSimulation(options) {
  return {
    worldWidth: options.worldWidth,
    worldHeight: options.worldHeight,
    roads: options.roads,
    random: options.random || Math.random,
    buses: [],
    decks: {},
    nextDirections: { hastings: 1, pender: 1, main: 1 },
    spawnTimers: { hastings: 0, pender: 0, main: 0 },
    nextId: 1,
    hitCooldown: 0,
    lastDt: 0,
    time: 0,
  };
}

export function resetBusSimulation(state) {
  state.buses.length = 0;
  state.decks = {};
  state.nextDirections = { hastings: 1, pender: 1, main: 1 };
  state.spawnTimers = { hastings: 0, pender: 0, main: 0 };
  state.nextId = 1;
  state.hitCooldown = 0;
  state.lastDt = 0;
  state.time = 0;
}

export function updateBusSimulation(state, dt, hour, target, onHit) {
  const elapsed = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  state.lastDt = elapsed;
  state.time += elapsed;
  state.hitCooldown = Math.max(0, state.hitCooldown - elapsed);
  for (const bus of state.buses) moveBus(bus, elapsed);
  for (let index = state.buses.length - 1; index >= 0; index -= 1) {
    if (isRetired(state, state.buses[index])) state.buses.splice(index, 1);
  }

  const events = spawnBus(state, isNight(hour));
  if (target && Number.isFinite(target.x) && Number.isFinite(target.y) && state.hitCooldown === 0) {
    const bounds = targetBounds(target);
    const bus = state.buses.find((candidate) => rectanglesOverlap(bounds, candidate));
    if (bus) events.push(applyBusHit(state, bus, target, onHit));
  }
  return events;
}

function isBusVisible(bus, view) {
  if (!view) return true;
  const x = Number.isFinite(view.x) ? view.x : 0;
  const y = Number.isFinite(view.y) ? view.y : 0;
  const width = Number.isFinite(view.width) ? view.width : Infinity;
  const height = Number.isFinite(view.height) ? view.height : Infinity;
  return bus.x + bus.width >= x && bus.x <= x + width
    && bus.y + bus.height >= y && bus.y <= y + height;
}

function drawWindows(ctx, bus) {
  ctx.fillStyle = '#18232d';
  if (bus.axis === 'x') {
    for (let x = bus.x + BUS_TUNING.windowInset; x < bus.x + bus.width - BUS_TUNING.windowInset; x += BUS_TUNING.windowWidth + BUS_TUNING.windowGap) {
      ctx.fillRect(x, bus.y + 16, BUS_TUNING.windowWidth, BUS_TUNING.windowHeight);
    }
  } else {
    for (let y = bus.y + BUS_TUNING.windowInset; y < bus.y + bus.height - BUS_TUNING.windowInset; y += BUS_TUNING.windowWidth + BUS_TUNING.windowGap) {
      ctx.fillRect(bus.x + 16, y, BUS_TUNING.windowHeight, BUS_TUNING.windowWidth);
    }
  }
}

function drawWheels(ctx, bus) {
  ctx.fillStyle = '#101217';
  const size = BUS_TUNING.wheelSize;
  if (bus.axis === 'x') {
    ctx.fillRect(bus.x + 40, bus.y - 2, size, size);
    ctx.fillRect(bus.x + bus.width - 60, bus.y - 2, size, size);
    ctx.fillRect(bus.x + 40, bus.y + bus.height - 3, size, size);
    ctx.fillRect(bus.x + bus.width - 60, bus.y + bus.height - 3, size, size);
  } else {
    ctx.fillRect(bus.x - 2, bus.y + 40, size, size);
    ctx.fillRect(bus.x - 2, bus.y + bus.height - 60, size, size);
    ctx.fillRect(bus.x + bus.width - 3, bus.y + 40, size, size);
    ctx.fillRect(bus.x + bus.width - 3, bus.y + bus.height - 60, size, size);
  }
}

function drawRouteLabel(ctx, bus) {
  ctx.fillStyle = '#11151c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (bus.axis === 'y') {
    ctx.save();
    ctx.translate(bus.x + bus.width / 2, bus.y + bus.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = `bold ${BUS_TUNING.verticalLabelSize}px monospace`;
    ctx.fillText(bus.route, 0, 0);
    ctx.restore();
    return;
  }
  ctx.font = `bold ${BUS_TUNING.labelSize}px monospace`;
  ctx.fillText(bus.route, bus.x + bus.width / 2, bus.y + bus.height / 2 + 3);
}

function drawBus(ctx, bus) {
  ctx.fillStyle = '#11151c';
  ctx.fillRect(bus.x - 2, bus.y - 2, bus.width + 4, bus.height + 4);
  ctx.fillStyle = bus.color;
  ctx.fillRect(bus.x, bus.y, bus.width, bus.height);
  drawWindows(ctx, bus);
  drawWheels(ctx, bus);
  if (bus.articulated) {
    ctx.fillStyle = '#33343d';
    if (bus.axis === 'x') ctx.fillRect(bus.x + bus.width / 2 - 3, bus.y, 6, bus.height);
    else ctx.fillRect(bus.x, bus.y + bus.height / 2 - 3, bus.width, 6);
  }
  if (bus.trolley) {
    ctx.strokeStyle = '#c8d0d2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bus.x + bus.width * 0.35, bus.y);
    ctx.lineTo(bus.x + bus.width * 0.45, bus.y - 12);
    ctx.moveTo(bus.x + bus.width * 0.65, bus.y);
    ctx.lineTo(bus.x + bus.width * 0.75, bus.y - 12);
    ctx.stroke();
  }
  drawRouteLabel(ctx, bus);
}

export function drawBusSimulation(ctx, state, view) {
  for (const bus of state.buses) {
    if (isBusVisible(bus, view)) drawBus(ctx, bus);
  }
}

export const SKYTRAIN_TUNING = {
  interactionRadius: 56,
  cooldownSeconds: 0.75,
  platformWidth: 58,
  platformHeight: 18,
  labelSize: 10,
  promptSize: 11,
};

export function createSkyTrainSystem(stations) {
  return { stations, cooldown: 0, lastTarget: null, lastEvent: null };
}

export function resetSkyTrainSystem(system) {
  system.cooldown = 0;
  system.lastTarget = null;
  system.lastEvent = null;
}

export function updateSkyTrain(system, dt, target = null) {
  const elapsed = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  system.cooldown = Math.max(0, system.cooldown - elapsed);
  system.lastTarget = target;
}

export function nearbySkyTrainStation(system, target) {
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return null;
  return system.stations.find((station) => Math.hypot(target.x - station.x, target.y - station.y)
    <= SKYTRAIN_TUNING.interactionRadius) || null;
}

export function trySkyTrain(system, target) {
  if (system.cooldown > 0) return null;
  const from = nearbySkyTrainStation(system, target);
  if (!from) return null;
  const to = system.stations.find((station) => station.id !== from.id);
  if (!to) return null;
  target.x = to.x;
  target.y = to.y;
  system.cooldown = SKYTRAIN_TUNING.cooldownSeconds;
  system.lastEvent = { type: 'fast-travel', mode: 'expo-line', from: from.id, to: to.id };
  return system.lastEvent;
}

function skyTrainDestination(system, station) {
  return system.stations.find((candidate) => candidate.id !== station.id) || null;
}

function stationVisible(station, view) {
  if (!view) return true;
  const x = Number.isFinite(view.x) ? view.x : 0;
  const y = Number.isFinite(view.y) ? view.y : 0;
  const width = Number.isFinite(view.width) ? view.width : Infinity;
  const height = Number.isFinite(view.height) ? view.height : Infinity;
  return station.x >= x - SKYTRAIN_TUNING.interactionRadius
    && station.x <= x + width + SKYTRAIN_TUNING.interactionRadius
    && station.y >= y - SKYTRAIN_TUNING.interactionRadius
    && station.y <= y + height + SKYTRAIN_TUNING.interactionRadius;
}

function drawStation(ctx, station) {
  const width = SKYTRAIN_TUNING.platformWidth;
  const height = SKYTRAIN_TUNING.platformHeight;
  ctx.fillStyle = '#11151c';
  ctx.fillRect(station.x - width / 2 - 2, station.y - height / 2 - 2, width + 4, height + 4);
  ctx.fillStyle = '#2764a5';
  ctx.fillRect(station.x - width / 2, station.y - height / 2, width, height);
  ctx.fillStyle = '#e0f780';
  ctx.fillRect(station.x - width / 2 + 4, station.y - 2, width - 8, 4);
  ctx.fillStyle = '#f1f0d8';
  ctx.font = `bold ${SKYTRAIN_TUNING.labelSize}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(station.name, station.x, station.y - height / 2 - 5);
}

// DIALOGUE: Expo Line station interaction prompt.
const SKYTRAIN_PROMPT_PREFIX = 'E: EXPO TO ';

export function drawSkyTrain(ctx, system, view) {
  const nearby = nearbySkyTrainStation(system, system.lastTarget);
  for (const station of system.stations) {
    if (!stationVisible(station, view)) continue;
    drawStation(ctx, station);
    if (nearby?.id === station.id) {
      const destination = skyTrainDestination(system, station);
      ctx.fillStyle = system.cooldown > 0 ? '#7d8188' : '#e0f780';
      ctx.font = `bold ${SKYTRAIN_TUNING.promptSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${SKYTRAIN_PROMPT_PREFIX}${destination.shortName}`, station.x, station.y + 18);
    }
  }
}
