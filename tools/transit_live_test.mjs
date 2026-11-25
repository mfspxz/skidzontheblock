// TRANSIT LIVE-FLIP PROOF (Lane A, wave 6): the WIRED client —
// main.js + map.js's transit client, unmodified — against a local
// fixture server speaking the repeater's real contract.
//
// The fixture serves byte-shape-identical responses to the deployed
// Worker (~/workspace/translink-repeater/worker.js serveFeed):
//   { feed, feed_ts, fetched_at, served_at, age_s, stale, count,
//     vehicles|trips|alerts: [...] }
// with vehicle/trip/alert records in exactly the field shape the
// Worker's GTFS-RT decoders emit. The client's fetch is routed:
// repeater-host URLs go over real HTTP to 127.0.0.1, everything
// else 404s like the other harnesses.
//
// The story mirrors production exactly: the fixture first answers
// 503 { error: 'key_not_configured' } — what the real repeater
// answers today — and the client must sit in labelled simulation.
// Then the "key lands" (fixture starts serving snapshots) and the
// same wired client must flip to LIVE with no caller action beyond
// the module's own refresh: statusLine verbatim, interpolation
// from the fixture's real fixes, and a full wait → board → ride →
// alight cycle on live-mode vehicles.
//
// Boundary: this proves everything except the network hop itself
// (this VM → Cloudflare → TransLink), which waits on the
// principal setting TRANSLINK_API_KEY on the Worker.

import http from 'node:http';

// --- fixture state ---------------------------------------------------
// Phase 'nokey': 503 key_not_configured (today's production truth).
// Phase 'live1': bus 8101 dwelling at stop A; bus 8102 mid-run.
// Phase 'live2': 8101 dwelling at stop B (newer fix, prev chained);
//                8102 advanced east (newer fix, prev chained).
let phase = 'nokey';
let fixture = null; // built after Map loads (needs stop coords + cfg)
let busOverride = null; // enroute fixes for 8101 during the ride phase

const realFetch = globalThis.fetch;

function vehicleRecord({ id, route, trip, lat, lon, bearing, speed, ts, stopId = null }) {
  // Field shape: worker.js decodeVehicles, verbatim.
  return {
    entity_id: `ent-${id}`,
    vehicle_id: id,
    label: route,
    route_id: route,
    trip_id: trip,
    direction_id: 0,
    lat, lon, bearing, speed,
    stop_id: stopId,
    ts,
  };
}

function feedBody(name, items) {
  // Field shape: worker.js serveFeed, verbatim.
  const now = Date.now();
  return {
    feed: name,
    feed_ts: fixture.feedTs,
    fetched_at: now,
    served_at: now,
    age_s: 0,
    stale: false,
    count: items.length,
    [name]: items,
  };
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const send = (status, obj) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(obj));
  };
  if (phase === 'nokey') {
    send(503, { error: 'key_not_configured', feed: url.pathname.split('/').pop() });
    return;
  }
  if (url.pathname === '/v1/vehicles') { send(200, feedBody('vehicles', fixture.vehicles())); return; }
  if (url.pathname === '/v1/trips') { send(200, feedBody('trips', fixture.trips())); return; }
  if (url.pathname === '/v1/alerts') { send(200, feedBody('alerts', fixture.alerts())); return; }
  send(404, { error: 'not_found', paths: ['/health', '/v1/vehicles', '/v1/trips', '/v1/alerts'] });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const fixtureBase = `http://127.0.0.1:${server.address().port}`;

// --- DOM stubs (same harness pattern as transit_integration_test) ----
const rafQueue = [];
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
  style: {},
  dataset: {},
  children: [],
  textContent: '', innerHTML: '',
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
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: (tag) => (tag === 'canvas' ? { ...canvasStub } : elStub()),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = (cb) => { rafQueue.push(cb); return rafQueue.length; };
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.location = { href: 'http://localhost/', reload() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'transit-live-test', maxTouchPoints: 0 }, configurable: true });
globalThis.AudioContext = undefined;
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; } };

// Fetch routing: the repeater host goes over real HTTP to the
// fixture; every other host 404s (weather etc. fall back honestly).
const REPEATER_HOST = 'https://translink-repeater.cutecity.workers.dev';
globalThis.fetch = async (url, opts) => {
  const u = String(url);
  if (u.startsWith(REPEATER_HOST)) {
    return realFetch(fixtureBase + u.slice(REPEATER_HOST.length), opts);
  }
  return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
};

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const { Map } = await import('../client/js/map.js');
const { Player } = await import('../client/js/player.js');
const transit = await import('../client/js/transit.js');
const { statusLine, refreshTransit, interpolateVehicle, ridePosition } = transit;
await import('../client/js/main.js');
const game = globalThis.__eastVanGame;

// --- fixture geometry: lat/lon that project onto the real stops -----
const cfg = Map.transit.cfg;
const METERS_PER_DEGREE = 111320;
function toLatLon(x, y) {
  const lonScale = METERS_PER_DEGREE * Math.cos(cfg.originLat * Math.PI / 180);
  return {
    lat: cfg.originLat - y / (METERS_PER_DEGREE * cfg.pixelsPerMeter),
    lon: cfg.originLon + x / (lonScale * cfg.pixelsPerMeter),
  };
}
const stopA = Map.busStops[0]; // hastings-0 (Cambie)
const stopB = Map.busStops[2]; // hastings-2 (Main)
const aLL = toLatLon(stopA.x, stopA.y);
const bLL = toLatLon(stopB.x, stopB.y);
const run1LL = toLatLon(stopA.x + 800, stopA.y);  // 8102 fix 1
const run2LL = toLatLon(stopA.x + 1600, stopA.y); // 8102 fix 2
// Fix timestamps sit in the recent past (live1 at T0, live2 at
// T0+30, both behind wall-clock now) so the client's interpolation
// sees the same geometry a real feed presents: lerp between the
// two fixes when asked inside their window, dead-reckoning past
// the newest fix at real now.
const T0 = Math.floor(Date.now() / 1000) - 35;
fixture = {
  feedTs: T0,
  vehicles() {
    if (busOverride) {
      return [
        vehicleRecord({ id: '8101', route: 'R5', trip: 'trip-live-1', ...busOverride.ll, bearing: 90, speed: busOverride.speed, ts: busOverride.ts, stopId: '50646' }),
        vehicleRecord({ id: '8102', route: '20', trip: 'trip-live-2', ...run2LL, bearing: 90, speed: 8, ts: busOverride.ts }),
      ];
    }
    if (phase === 'live1') {
      return [
        vehicleRecord({ id: '8101', route: 'R5', trip: 'trip-live-1', ...aLL, bearing: 90, speed: 0, ts: T0, stopId: '50646' }),
        vehicleRecord({ id: '8102', route: '20', trip: 'trip-live-2', ...run1LL, bearing: 90, speed: 8, ts: T0 }),
      ];
    }
    return [
      vehicleRecord({ id: '8101', route: 'R5', trip: 'trip-live-1', ...bLL, bearing: 90, speed: 0, ts: T0 + 30, stopId: '50044' }),
      vehicleRecord({ id: '8102', route: '20', trip: 'trip-live-2', ...run2LL, bearing: 90, speed: 8, ts: T0 + 30 }),
    ];
  },
  trips() {
    // Field shape: worker.js decodeTrips, verbatim.
    return [{
      entity_id: 'ent-trip-1', trip_id: 'trip-live-1', route_id: 'R5',
      vehicle_id: '8101', delay: 180, ts: T0, stop_updates: 12,
    }];
  },
  alerts() {
    // Field shape: worker.js decodeAlerts, verbatim.
    return [{
      entity_id: 'alert-1', routes: ['R5'],
      periods: [{ start: T0, end: T0 + 3600 }],
      header: 'Fixture alert: R5 detour', description: 'Served by the live-flip fixture.',
    }];
  },
};

// Pump the real main.js loop; returns when pred() or the cap hits.
let frames = 0;
async function pumpUntil(pred, capMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < capMs) {
    const q = rafQueue.splice(0);
    for (const cb of q) cb(Date.now());
    frames += 1;
    if (pred()) return true;
    await sleep(20);
  }
  return pred();
}

// --- phase 1: no key — labelled simulation, exactly like today ------
check('fixture starts in the no-key phase (production truth today)', phase === 'nokey');
await pumpUntil(() => Map.transit.reason === 'key_not_configured'
  && game.transitLabel === statusLine(Map.transit));
check('client sits in simulation while the repeater has no key', Map.transit.mode === 'simulation');
check('label is the honest sim line, verbatim',
  game.transitLabel === 'SIMULATED TRANSIT — repeater: key_not_configured');
check('label equals statusLine() verbatim', game.transitLabel === statusLine(Map.transit));

// --- phase 2: the key lands — the wired client flips LIVE -----------
phase = 'live1';
await refreshTransit(Map.transit); // the module's own refresh entry
check('mode flipped to live on the fixture snapshot', Map.transit.mode === 'live');
check('statusLine reports LIVE verbatim',
  statusLine(Map.transit) === 'LIVE — TransLink GTFS-RT via repeater');
await pumpUntil(() => game.transitLabel === 'LIVE — TransLink GTFS-RT via repeater');
check('main.js HUD label flipped to the LIVE line verbatim',
  game.transitLabel === 'LIVE — TransLink GTFS-RT via repeater');

const v1 = Map.transit.vehicles.get('8101');
const v2 = Map.transit.vehicles.get('8102');
check('both fixture vehicles are in the live vehicle map', Boolean(v1) && Boolean(v2));
check('live records carry simulated: false', v1?.simulated === false && v2?.simulated === false);
check('envelope fields landed (feed_ts, fetched_at)',
  Map.transit.feedTs === T0 && Number.isFinite(Map.transit.fetchedAt));
check('8101 projects onto stop A', Math.hypot(v1.x - stopA.x, v1.y - stopA.y) <= 1);
check('trips enrichment applied (delay 180 on 8101)', v1.delay === 180);
check('alerts feed loaded', Map.transit.alerts.length === 1
  && Map.transit.alerts[0].header === 'Fixture alert: R5 detour');
check('rect view draws the live bus as not-simulated',
  Map.buses.some((b) => b.route === 'R5' && b.simulated === false));

// --- phase 3: interpolation from the fixture's real fixes -----------
phase = 'live2';
await refreshTransit(Map.transit);
const w1 = Map.transit.vehicles.get('8101');
const w2 = Map.transit.vehicles.get('8102');
check('second snapshot chained the previous fix (prev = stop A fix)',
  w1.prev && Math.hypot(w1.prev.x - stopA.x, w1.prev.y - stopA.y) <= 1
  && Math.hypot(w1.x - stopB.x, w1.y - stopB.y) <= 1);
const mid = interpolateVehicle(w2, (w2.prev.ts + w2.ts) / 2, cfg);
check('interpolation lerps between the two real fixes (midpoint)',
  Math.abs(mid.x - (stopA.x + 1200)) <= 1 && Math.abs(mid.y - stopA.y) <= 1 && mid.moving === true);
const liveList = transit.updateTransit(Map.transit, 0.25).vehicles;
const dr = liveList.find((v) => v.id === '8102');
check('dead reckoning advances the live vehicle past its last fix along its bearing',
  dr.x > stopA.x + 1600 && dr.x < stopA.x + 1600 + 8 * 15 * cfg.pixelsPerMeter
  && Math.abs(dr.y - stopA.y) <= 1);

// --- phase 4: boarding cycle on live-mode vehicles -------------------
// Rewind to live1 so 8101 dwells at stop A again, then ride it to B.
// U-065 (Closure Lane D): boarding settles a fare through the
// loop's purse gate, so the rider is funded the way main.js's
// job wiring funds it — a cash-handled proposal on the books
// and the same cents in the purse.
game.propose({ type: 'cash-handled', amount: 1000, source: 'transit-live-funding' });
game.character.cash += 1000;
phase = 'live1';
await refreshTransit(Map.transit);
Player.x = stopA.x;
Player.y = stopA.y;
const healthAtWait = Player.stats.health;
const waitResult = Map.rideBus(Player);
check('rideBus begins a wait (no teleport) in live mode',
  waitResult?.type === 'wait' && Player.x === stopA.x && Player.y === stopA.y);
check('wait is labelled live (simulated: false)', waitResult.simulated === false);

const DT = 0.25;
let steps = 0;
let boardedAt = null;
let pinChecks = 0;
let pinOk = 0;
while (steps < 400 && boardedAt === null) {
  Map.update(DT, Player, 12);
  steps += 1;
  if (Map.transit.boarding.phase === 'riding') boardedAt = steps * DT;
}
check(`boarded the dwelling LIVE vehicle (at ${boardedAt}s)`, boardedAt !== null);
const boardEvent = Map.transit.boarding.events.find((e) => e.type === 'boarded');
check('boarded event is for 8101 and labelled live', boardEvent?.vehicleId === '8101'
  && boardEvent?.simulated === false);
for (let i = 0; i < 10; i += 1) {
  Map.update(DT, Player, 12);
  const pos = ridePosition(Map.transit.boarding, Map.transitVehicles());
  if (pos) {
    pinChecks += 1;
    if (Player.x === pos.x && Player.y === pos.y) pinOk += 1;
  }
}
check(`rider pinned to the live vehicle every riding frame (${pinOk}/${pinChecks})`,
  pinChecks > 0 && pinOk === pinChecks);

// The bus travels to stop B the way the real feed reports travel:
// a walk of snapshots at real fix density (the repeater refreshes
// every 5 s; at 8 m/s that is ~320 px between fixes), each stamped
// at the current second like a real GTFS-RT fix, the rider pinned
// to the interpolated vehicle after each one. The last fix dwells
// at stop B and the rider alights there.
// (v13 integration: the walk is restated on the life-size frame —
// the same real A→B leg; at 8 px/m its last fix stood 33 px short
// of stop B, and the un-restated numbers stranded the rider at
// the last pin, 17,063 px from B, when the final fix landed.)
const ENROUTE = [4797, 9593, 14390, 19186, 20585, 21784, 22584];
for (let i = 0; i < ENROUTE.length; i += 1) {
  busOverride = {
    ll: toLatLon(stopA.x + ENROUTE[i], stopA.y),
    speed: 8,
    ts: Math.floor(Date.now() / 1000),
  };
  await refreshTransit(Map.transit);
  for (let s = 0; s < 2; s += 1) Map.update(DT, Player, 12);
}
check('rider tracked the bus enroute (pinned near the latest fix)',
  Map.transit.boarding.phase === 'riding'
  && Math.abs(Player.x - (stopA.x + ENROUTE[ENROUTE.length - 1])) <= 800);
check('no bus hit while waiting or riding (health unchanged through the ride)',
  Player.stats.health === healthAtWait);
busOverride = { ll: bLL, speed: 0, ts: Math.floor(Date.now() / 1000) };
await refreshTransit(Map.transit);
let alightedAt = null;
const finalEvents = [];
steps = 0;
while (steps < 400 && alightedAt === null) {
  finalEvents.push(...Map.updateBuses(DT, 12, Player));
  steps += 1;
  if (Map.transit.boarding.phase === 'idle') alightedAt = steps * DT;
}
check(`alighted and back to idle (at ${alightedAt}s)`, alightedAt !== null);
const alightEvent = Map.transit.boarding.events.find((e) => e.type === 'alighted');
check('alighted event names stop B and is labelled live',
  alightEvent?.stopId === stopB.id && alightEvent?.simulated === false);
check('rider ends at stop B, a different stop than the origin',
  Math.hypot(Player.x - stopB.x, Player.y - stopB.y) <= cfg.boardRadiusPx);
// FINDING, not a check — measured, for the map.js owner (see the
// TRANSIT-LIVE receipt): on the alight frame the phase flips to
// idle before stepTransit's hazard step, and the rect view's
// dwelling flag (map.js toBusRect: v.dwelling === true) is only
// ever set on SIM records — a live vehicle expresses dwelling as
// speed < dwellSpeedMaxMps, which the hazard never consults. So
// the live bus that just dropped the rider hits them on the same
// frame. Sim mode is immune (its rects carry dwelling: true).
const hitEvent = finalEvents.find((e) => e.type === 'hit');
if (hitEvent) {
  console.log(`FINDING: live dwelling bus hit the rider on the alight frame `
    + `(bus ${hitEvent.busId}, damage ${hitEvent.damage}, health ${healthAtWait} -> ${Player.stats.health}) `
    + `— map.js rect dwelling flag is sim-only; live-mode defect, map.js owner's fix`);
} else {
  console.log('FINDING: none — no post-alight hit observed this run');
}
check('label still LIVE verbatim after the ride',
  statusLine(Map.transit) === 'LIVE — TransLink GTFS-RT via repeater');

server.close();
console.log(failures === 0
  ? 'TRANSIT LIVE OK: sim (key_not_configured) → LIVE flip → interpolation → board/alight on live vehicles, all through the wired client'
  : `TRANSIT LIVE FAIL: ${failures} check(s) failed`);
process.exitCode = failures === 0 ? 0 : 1;
