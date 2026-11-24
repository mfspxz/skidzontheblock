// U-010 acceptance tests for client/js/transit.js (headless, node).
// Payloads mirror the repeater's real decoded shapes (gtfsrt.js field
// names) and its current live behaviour (503 key_not_configured).
import {
  createTransitClient, refreshTransit, updateTransit, statusLine,
  interpolateVehicle, classifyRoute, project,
  beginWait, updateBoarding, ridePosition,
} from '../client/js/transit.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

const okJson = (body) => ({ ok: true, status: 200, json: async () => body });
const errJson = (status, body) => ({ ok: false, status, json: async () => body });

const liveVehicles = {
  feed: 'vehicles', feed_ts: 1700000000, fetched_at: 1700000000000, served_at: 1700000000500,
  age_s: 0.5, stale: false, count: 3,
  vehicles: [
    { entity_id: 'e1', vehicle_id: 'V1', label: 'R5', route_id: 'R5', trip_id: 'T1', direction_id: 0, lat: 49.2807, lon: -123.1000, bearing: 90, speed: 10, stop_id: null, ts: 1700000000 },
    { entity_id: 'e2', vehicle_id: 'V2', label: 'Expo', route_id: 'EXPO', trip_id: 'T2', direction_id: 1, lat: 49.2795, lon: -123.1070, bearing: 270, speed: 15, stop_id: null, ts: 1700000000 },
    { entity_id: 'e3', vehicle_id: 'V3', label: 'SeaBus', route_id: 'SEABUS', trip_id: 'T3', direction_id: 0, lat: 49.2900, lon: -123.1030, bearing: 180, speed: 5, stop_id: null, ts: 1700000000 },
  ],
};
const liveTrips = { feed: 'trips', feed_ts: 1700000000, trips: [{ entity_id: 'e1', trip_id: 'T1', route_id: 'R5', vehicle_id: 'V1', delay: 120, ts: 1700000000, stop_updates: 4 }] };
const liveAlerts = { feed: 'alerts', feed_ts: 1700000000, alerts: [{ entity_id: 'a1', routes: ['EXPO'], periods: [{ start: 1, end: 2 }], header: 'Expo Line delay', description: 'Single tracking' }] };

const liveFetch = async (url) => {
  if (url.endsWith('/v1/vehicles')) return okJson(liveVehicles);
  if (url.endsWith('/v1/trips')) return okJson(liveTrips);
  if (url.endsWith('/v1/alerts')) return okJson(liveAlerts);
  throw new Error(`unexpected ${url}`);
};
const downFetch = async () => errJson(503, { error: 'key_not_configured', feed: 'vehicles' });

// --- classification + projection -------------------------------------
check('route R5 is a bus', classifyRoute('R5') === 'bus');
check('route EXPO is skytrain', classifyRoute('EXPO') === 'skytrain');
check('route SEABUS is seabus', classifyRoute('SEABUS') === 'seabus');
// (v13 integration: the compiled-world origin is the
// life-size frame's NW corner — docs/WORLD-SCALE.md.)
const origin = project(49.320, -123.170);
check('origin projects to 0,0', origin.x === 0 && origin.y === 0);

// --- live path engages on a good snapshot -----------------------------
const client = createTransitClient();
check('starts in simulation mode', client.mode === 'simulation');
await refreshTransit(client, liveFetch);
check('live mode engages when feed answers', client.mode === 'live');
check('3 vehicles loaded', client.vehicles.size === 3);
check('skytrain rides the same feed', client.vehicles.get('V2')?.kind === 'skytrain');
check('seabus rides the same feed', client.vehicles.get('V3')?.kind === 'seabus');
check('trip delay merged onto vehicle', client.vehicles.get('V1')?.delay === 120);
check('alerts loaded', client.alerts.length === 1 && client.alerts[0].header === 'Expo Line delay');
check('live label is honest', statusLine(client).startsWith('LIVE'));

// --- interpolation: dead reckoning east at 10 m/s ---------------------
const v1 = client.vehicles.get('V1');
const atFix = interpolateVehicle(v1, v1.ts);
const later = interpolateVehicle(v1, v1.ts + 10000);
check('vehicle sits at fix at fix time', Math.abs(atFix.x - v1.x) < 1e-9);
check('vehicle dead-reckons east with bearing 90', later.x > atFix.x + 700 && Math.abs(later.y - atFix.y) < 1e-6);

// --- 503: simulation mode + honest label -------------------------------
const down = createTransitClient({
  simRoutes: [{
    id: 'R5', path: [
      { x: 0, y: 100, stop: 'Cambie' }, { x: 800, y: 100, stop: 'Main' }, { x: 1600, y: 100, stop: 'Clark' },
    ], speedPxS: 200, headwayS: 60,
  }],
});
await refreshTransit(down, downFetch);
check('503 drops to simulation mode', down.mode === 'simulation');
check('reason names key_not_configured', down.reason === 'key_not_configured');
check('sim label says SIMULATED + why', statusLine(down).includes('SIMULATED') && statusLine(down).includes('key_not_configured'));
const frame = updateTransit(down, 1, Date.now());
check('sim produces vehicles while feed down', frame.vehicles.length >= 1);
check('sim vehicles carry simulated:true', frame.vehicles.every((v) => v.simulated === true));

// --- boarding model over the sim deck ----------------------------------
const stops = [
  { id: 'cambie', name: 'Cambie / Hastings', x: 0, y: 100, routes: ['R5'] },
  { id: 'main', name: 'Main / Hastings', x: 800, y: 100, routes: ['R5'] },
  { id: 'clark', name: 'Clark / Hastings', x: 1600, y: 100, routes: ['R5'] },
];
beginWait(down.boarding, stops[0]);
let boarded = null;
let alighted = null;
for (let t = 0; t < 2400 && !alighted; t += 1) {
  const f = updateTransit(down, 0.25, Date.now());
  const events = updateBoarding(down.boarding, f.vehicles, stops, down.cfg);
  for (const e of events) {
    if (e.type === 'boarded') boarded = e;
    if (e.type === 'alighted') alighted = e;
  }
  if (down.boarding.phase === 'riding') {
    const pos = ridePosition(down.boarding, f.vehicles);
    if (!pos) { check('ride position tracks vehicle', false); break; }
  }
}
check('passenger boards a dwelling sim bus', !!boarded && boarded.routeId === 'R5');
check('boarded event is labelled simulated', boarded?.simulated === true);
check('passenger alights at a later stop', !!alighted && alighted.stopId !== 'cambie');
check('boarding returns to idle after alight', down.boarding.phase === 'idle');

console.log(failures ? `TRANSIT FAIL: ${failures}` : 'TRANSIT OK');
process.exitCode = failures ? 1 : 0;
