// Defines every shared game tuning contract and constant.

export const CONFIG = {
  TILE: 32,
  WORLD: {
    streets: 3,
    blocks: 14,
  },
  PLAYER: {
    speed: 180,
    health: 100,
    sanity: 100,
    sleep: 100,
    battery: 100,
  },
  DAY: {
    lengthSec: 300,
    startHour: 7,
  },
  ECONOMY: {
    startCash: 40,
    startProduct: 10,
    productCap: 100,
    sidePrice: 20,
    downPrice: 30,
    rockPrice: 40,
    weedPrice: 100,
  },
  TRUST: {
    burnFaction: -30,
    burnGlobal: -10,
    cleanSale: 2,
    kingRep: 100,
    kingCash: 5000,
  },
  AGGRO: {
    moneyThreshold: 500,
  },
};

// Service-worker cache contract (U-018). The service worker stamps
// every cache name from this version — bump it to invalidate all SW
// caches on the next activate. weatherKey is the fixed cache key the
// last-known weather envelope lives under; weatherHost is the only
// cross-origin host the SW intercepts (the Open-Meteo forecast API
// weather.js reads). No polling anywhere: caches update on fetch
// events and page-driven refresh only (G2).
export const SW_CACHE = {
  version: 2,
  weatherKey: 'last-known-weather',
  weatherHost: 'api.open-meteo.com',
  weatherPath: '/v1/forecast',
};

// Event-bus vocabulary (U-021, WO-05). The canonical names of
// the events the game loop emits through systems/bus.js. The
// bus is transport only; these strings are the contract
// subscribers register against, so they live here with the
// other shared contracts. Payload shapes are the emitting
// call site's business (wiring notes in
// receipts/U-021-laneA.md); the names are not.
export const BUS_EVENTS = {
  MOVEMENT: 'movement',
  COLLISION: 'collision',
  TIME_TICK: 'time-tick',
};

// Player-state save contract (U-022, WO-05). The schema name
// and version stamped inside every player-state save: the
// payload rides in systems/save.js's versioned envelope,
// versioned under this schema's own name. Bump the version
// when the state shape changes — player.js refuses newer
// versions rather than guessing at them, and migrates older
// ones step by step.
export const PLAYER_STATE_SCHEMA = {
  name: 'skidz.player-state',
  version: 1,
};
