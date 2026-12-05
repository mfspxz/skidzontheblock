// Defines every shared game tuning contract and constant.

// The build's own name, inside a served asset (RUN-2026-002,
// v18): through v17 the Build-Id lived only in
// BUNDLE-MANIFEST.txt, so a tester grepping the served JS
// could not confirm which build they were playing (blind
// repeat, Dec 5). The freeze stamps dist's copy of this file
// with the real Build-Id; the inventory derivation normalizes
// this value back to the placeholder before hashing (the
// rule is written in BUNDLE-MANIFEST.txt), so the stamped
// string's suffix still equals the Inventory-Sha256 prefix.
export const BUILD_ID = 'skidz-bundle-v19-0000000000';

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
  // Version 3 (v13.1, F-14): v13 shipped without bumping this,
  // so returning browsers kept cache-first v12 shell files
  // under the v2 cache name. Bump on every bundle that changes
  // the shell — that is what this knob is for.
  // Version 4 (2026-11-24, SOUNDTRACK-REMOVAL): the shell lost
  // the four music wavs from its precache; without this bump
  // returning browsers would keep serving the removed
  // soundtrack out of the v3 cache indefinitely.
  // Version 5 (2026-11-24, DEPLOY-V15 black-screen fix): the SW
  // gained install-time skipWaiting and the shell gained the
  // boot watchdog; the bump gives the fixed worker a clean cache
  // namespace and retires every v4 cache on activate.
  // Version 6 (2026-12-04, BUG-A52 low-end fix): the shell gained
  // js/compat.js (API shims + device tier, precached) and the
  // replaceAll/hasOwn call sites were rewritten ES2019-safe; the
  // bump retires every v5 cache on activate so returning players
  // on old phone browsers actually receive the fix.
  // Version 7 (2026-12-04, EILEEN RUN): v1.js changes — Eileen
  // stands on occupiable corner ground, the soup bonus pays
  // once, and the jam state persists across refresh. The bump
  // retires every v6 cache on activate so the fixed build is
  // the one returning players actually get. (EPIC2's packet
  // also planned a 6->7 bump; whichever ships second rebases
  // to 8 — recorded in receipts/DEPLOY-V17.md.)
  // Version 8 (2026-12-05, RUN-2026-002): the rebase DEPLOY-V17
  // predicted — Eileen re-seated at the corner pocket's Main
  // Street edge under a runtime fit test, the player state
  // saved on a cadence, the ambulance fee naming itself, and
  // BUILD_ID riding in this file. Retires every v7 cache.
  // Version 9 (2026-12-05, DEFECT-FIX v19): the minimap tracks
  // (a player-following window over the DTES slice, not the
  // whole world frame) and the entities layer's legacy people
  // and service vehicles draw at the LIFE-SIZE frame (48 px
  // standard body, 150 px service cars). Retires every v8
  // cache. NOTE: DEPLOY-V18 recorded EPIC2 taking 9 when it
  // ships — v19 shipped first, so EPIC2's rebase takes 10.
  version: 9,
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
  // Version 2 (v13.1, F-14): the world went life-size (8 -> 32
  // px/m) between v12 and v13 and version 1 positions are
  // old-frame pixels. player.js's migration 1 converts them;
  // without it a returning player resumed in the empty NW of
  // the new frame and saw no world at all.
  version: 2,
};
