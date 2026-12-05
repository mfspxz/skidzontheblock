// WO-2 — builds client/data/waterfront.json from the same
// TransLink static GTFS feed WO-1 used (feed 26SEP_20261120,
// service cycle 20260907..20270103, retrieved 2026-11-23):
//   node tools/build_waterfront.mjs --gtfs <extracted-feed-dir>
// Extracts ONLY the SeaBus (route_id 6771, route_type 4): its two
// terminals, both crossing shapes, and the full regular departure
// series per day type (services 1/2/3 = weekday/saturday/sunday,
// the WO-1 mapping). Date-specific exception services (pattern
// 0000000, e.g. 35301/43501) are counted, not dealt — same rule as
// tools/build_bus_timetables.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const argVal = (k) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : null; };
const gtfsDir = resolve(argVal('--gtfs') || process.env.GTFS_DIR || '');
if (!gtfsDir) { console.error('usage: --gtfs <dir>'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url));

function readCsv(name) {
  const text = readFileSync(`${gtfsDir}/${name}`, 'utf8').replace(/^﻿/, '');
  const [head, ...lines] = text.split(/\r?\n/).filter((l) => l.length);
  const cols = head.split(',');
  return lines.map((l) => {
    const v = l.split(','); const o = {};
    cols.forEach((c, i) => { o[c] = v[i]; });
    return o;
  });
}

const feedInfo = readCsv('feed_info.txt')[0];
const stops = new Map(readCsv('stops.txt').map((s) => [s.stop_id, s]));
const trips = readCsv('trips.txt').filter((t) => t.route_id === '6771');

// stop_times is the big file: stream it line by line, keep only
// SeaBus trips (two stops each).
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
const tripIds = new Set(trips.map((t) => t.trip_id));
const legs = new Map(); // trip_id -> {dep, arr, from, to}
const rl = createInterface({ input: createReadStream(`${gtfsDir}/stop_times.txt`, 'utf8'), crlfDelay: Infinity });
let header = null;
for await (const line of rl) {
  if (!header) { header = line.replace(/^﻿/, '').split(','); continue; }
  const v = line.split(',');
  const o = {}; header.forEach((c, i) => { o[c] = v[i]; });
  if (!tripIds.has(o.trip_id)) continue;
  const leg = legs.get(o.trip_id) || {};
  if (o.stop_sequence === '1') { leg.dep = o.departure_time.trim(); leg.from = o.stop_id; }
  if (o.stop_sequence === '2') { leg.arr = o.arrival_time.trim(); leg.to = o.stop_id; }
  legs.set(o.trip_id, leg);
}

const DAYTYPES = { 1: 'weekday', 2: 'saturday', 3: 'sunday' };
const schedule = {};
let exceptionTrips = 0;
for (const t of trips) {
  const leg = legs.get(t.trip_id);
  if (!leg || !leg.dep) continue;
  const day = DAYTYPES[t.service_id];
  if (!day) { exceptionTrips += 1; continue; }
  const dir = t.direction_id === '0' ? 'northbound' : 'southbound';
  schedule[day] = schedule[day] || {};
  schedule[day][dir] = schedule[day][dir] || [];
  schedule[day][dir].push(leg.dep);
}
const toMin = (s) => { const [h, m, x] = s.split(':'); return (+h) * 60 + (+m) + (+x) / 60; };
for (const day of Object.values(schedule)) {
  for (const dir of Object.values(day)) dir.sort((a, b) => toMin(a) - toMin(b));
}

const shapes = {};
for (const s of readCsv('shapes.txt')) {
  if (!['322385', '322386'].includes(s.shape_id)) continue;
  (shapes[s.shape_id] = shapes[s.shape_id] || []).push([+s.shape_pt_sequence, +s.shape_pt_lat, +s.shape_pt_lon]);
}
for (const v of Object.values(shapes)) v.sort((a, b) => a[0] - b[0]);

const stop = (id) => { const s = stops.get(id); return { stopId: id, code: s.stop_code, name: s.stop_name, lat: +s.stop_lat, lon: +s.stop_lon }; };

const out = {
  meta: {
    source: 'TransLink published static GTFS — https://gtfs-static.translink.ca/gtfs/google_transit.zip',
    feedVersion: feedInfo.feed_version,
    feedStart: feedInfo.feed_start_date,
    feedEnd: feedInfo.feed_end_date,
    retrieved: '2026-11-23',
    generator: 'tools/build_waterfront.mjs',
    route: { routeId: '6771', longName: 'SeaBus', routeType: 4, url: 'https://translink.ca/schedules-and-maps/line/seabus/direction/0/schedule' },
    frame: { pixelsPerMeter: 32, originLat: 49.32, originLon: -123.17 },
    exceptionTrips,
    exceptionServicesNote: 'Trips on date-specific exception services (calendar pattern 0000000) are counted in exceptionTrips and are NOT part of the regular weekday/saturday/sunday series the sim deals — the WO-1 rule.',
    helijet: 'UNKNOWN — the Helijet base (WO-2) appears in no estate geo source (GTFS stops, dtes-places, data/world.json all checked 2026-11-24); not placed rather than invented.',
  },
  terminals: {
    waterfront: {
      station: stop('12034'),
      northboundDeparture: stop('8035'),
      southboundArrival: stop('8038'),
    },
    lonsdale: {
      station: stop('99958'),
      northboundArrival: stop('8036'),
      southboundDeparture: stop('8037'),
    },
  },
  crossing: {
    minutes: 12,
    shapeDistanceKm: 3.1861,
    shapes: {
      northbound: shapes['322385'].map(([, la, lo]) => [la, lo]),
      southbound: shapes['322386'].map(([, la, lo]) => [la, lo]),
    },
  },
  schedule,
};

const dest = resolve(here, '../client/data/waterfront.json');
writeFileSync(dest, JSON.stringify(out, null, 1) + '\n');
console.log('wrote', dest);
for (const [day, dirs] of Object.entries(schedule)) {
  for (const [dir, deps] of Object.entries(dirs)) {
    console.log(day, dir, deps.length, 'sailings', deps[0], '→', deps[deps.length - 1]);
  }
}
console.log('exceptionTrips', exceptionTrips);
