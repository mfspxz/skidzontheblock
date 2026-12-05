// build_bus_timetables.mjs — WO-1: REAL TIMETABLES FROM REAL GTFS.
//
// Imports TransLink's published static GTFS (route geometry,
// service calendars, trips, stop_times) and emits
// client/data/bus-timetables.json: the timetable of record the
// bundled simulation deals from (client/js/transit.js +
// client/js/bus-timetable.js). NOT a hand-maintained bus list —
// re-run this against a fresh feed to refresh the data.
//
//   node tools/build_bus_timetables.mjs --gtfs <extracted-feed-dir>
//
// Source feed (retrieved 2026-11-23):
//   https://gtfs-static.translink.ca/gtfs/google_transit.zip
//   feed_version 26SEP_20261120, service 20260907..20270103
//   (the published cycle that began September 7, 2026).
//
// Scope, mechanically:
//   - ALL TEN NightBus routes (route_short_name N8..N35), whether
//     or not they touch the map — the network is imported whole.
//   - Every other bus route (route_type 3) with at least one stop
//     inside the mapped world — "the day routes serving the block".
//   - Regular day types only: the feed's recurring calendar
//     services 1 (Mon-Fri), 2 (Sat), 3 (Sun). Date-specific
//     exception services (pattern 0000000 in calendar.txt, active
//     only via calendar_dates.txt) are counted in meta, not dealt.
//   - Per trip: origin departure + terminus arrival (service-day
//     minutes, may exceed 1440) and the scheduled times at the
//     stops bracketing the mapped world (world bbox + margin,
//     plus one stop either side) — the timing points the sim
//     interpolates between.
//   - Sim geometry for the routes the map carries: R5/19/3 keep
//     their street-lane paths (stopMatch below); every NightBus
//     route whose real shape crosses the world gets a path built
//     from that shape, projected with map.js's own projection
//     (origin 49.2845/-123.112, 8 px/m, equirectangular) and
//     clipped to the world rect, stops inserted in order.
//     Directions under SIM_MIN_PATH_PX of in-world run are
//     data-only — stated, not hidden.

import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const argVal = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
const gtfsDir = resolve(argVal('--gtfs') || process.env.GTFS_DIR || '');
const outPath = resolve(argVal('--out') || new URL('../client/data/bus-timetables.json', import.meta.url).pathname);
// The game names routes unpadded ('19', '3'); GTFS pads ('019').
const shortName = (r) => (/^\d+$/.test(r.route_short_name || '') ? String(Number(r.route_short_name)) : r.route_short_name);
if (!gtfsDir) { console.error('usage: --gtfs <dir>'); process.exit(2); }

// --- CSV (small RFC4180 reader; GTFS quotes fields with commas) ---
function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (quoted) {
      if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i += 1; } else quoted = false; }
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function readCsv(name) {
  const text = readFileSync(`${gtfsDir}/${name}`, 'utf8').replace(/^﻿/, '');
  const lines = text.split(/\r?\n/).filter((l) => l.length);
  const head = parseCsvLine(lines[0]);
  return lines.slice(1).map((l) => {
    const cells = parseCsvLine(l);
    const row = {};
    head.forEach((h, i) => { row[h] = cells[i] ?? ''; });
    return row;
  });
}
async function streamCsv(name, fn) {
  const rl = createInterface({ input: createReadStream(`${gtfsDir}/${name}`, 'utf8'), crlfDelay: Infinity });
  let head = null;
  for await (const line of rl) {
    if (!line.length) continue;
    const cells = parseCsvLine(line.replace(/^﻿/, ''));
    if (!head) { head = cells; continue; }
    const row = {};
    head.forEach((h, i) => { row[h] = cells[i] ?? ''; });
    fn(row);
  }
}

// --- world + projection (mirrors client/js/map.js exactly) ---
const ORIGIN_LAT = 49.2845;
const ORIGIN_LON = -123.112;
const PIXELS_PER_METER = 8;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);
const projectLon = (lon) => (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER;
const projectLat = (lat) => (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER;
const WORLD = { w: Math.ceil(projectLon(-123.075)), h: Math.ceil(projectLat(49.269)) };
const BBOX = { latMin: 49.269, latMax: ORIGIN_LAT, lonMin: ORIGIN_LON, lonMax: -123.075 };
const WIN_MARGIN_DEG = 0.0045; // ~450 m bracket around the world for timing points
const SIM_MARGIN_PX = 90;      // shape runs may use this much verge past the rect
const SIM_MIN_PATH_PX = 600;   // shorter in-world runs are data-only

const timeMin = (s) => { const [h, m, sec] = s.split(':'); return Number(h) * 60 + Number(m) + Number(sec || 0) / 60; };
const round2 = (n) => Math.round(n * 100) / 100;
const round5 = (n) => Math.round(n * 1e5) / 1e5;

// --- feed ---
const feedInfo = readCsv('feed_info.txt')[0];
const calendar = readCsv('calendar.txt');
const DAY_TYPE_SERVICES = {};
for (const row of calendar) {
  const pat = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => row[d]).join('');
  if (pat === '1111100') DAY_TYPE_SERVICES.weekday = row.service_id;
  if (pat === '0000010') DAY_TYPE_SERVICES.saturday = row.service_id;
  if (pat === '0000001') DAY_TYPE_SERVICES.sunday = row.service_id;
}
const SERVICE_DAY_TYPE = Object.fromEntries(Object.entries(DAY_TYPE_SERVICES).map(([k, v]) => [v, k]));
const DAY_TYPES = ['weekday', 'saturday', 'sunday'];

const routes = readCsv('routes.txt');
const stops = new Map(readCsv('stops.txt').map((s) => [s.stop_id, s]));
const inWorld = (lat, lon) => lat >= BBOX.latMin && lat <= BBOX.latMax && lon >= BBOX.lonMin && lon <= BBOX.lonMax;
const inWindow = (lat, lon) => lat >= BBOX.latMin - WIN_MARGIN_DEG && lat <= BBOX.latMax + WIN_MARGIN_DEG
  && lon >= BBOX.lonMin - WIN_MARGIN_DEG && lon <= BBOX.lonMax + WIN_MARGIN_DEG;

const tripsAll = readCsv('trips.txt');
const routeTrips = new Map();
for (const t of tripsAll) {
  if (!routeTrips.has(t.route_id)) routeTrips.set(t.route_id, []);
  routeTrips.get(t.route_id).push(t);
}

// Routes serving the block: any bus route with a trip stopping
// inside the world. One streaming pass marks those trips.
const inWorldStops = new Set([...stops.values()]
  .filter((s) => inWorld(Number(s.stop_lat), Number(s.stop_lon))).map((s) => s.stop_id));
const tripTouchesWorld = new Set();
await streamCsv('stop_times.txt', (r) => { if (inWorldStops.has(r.stop_id)) tripTouchesWorld.add(r.trip_id); });

const isNightBus = (short) => /^N\d+$/.test(short || '');
const wantedRoutes = routes.filter((r) => r.route_type === '3'
  && (isNightBus(r.route_short_name) || (routeTrips.get(r.route_id) || []).some((t) => tripTouchesWorld.has(t.trip_id))));
const wantedRouteIds = new Set(wantedRoutes.map((r) => r.route_id));
const wantedTrips = tripsAll.filter((t) => wantedRouteIds.has(t.route_id));
const wantedTripIds = new Set(wantedTrips.map((t) => t.trip_id));

// Stop times for wanted trips only (second streaming pass).
const stopTimesByTrip = new Map();
await streamCsv('stop_times.txt', (r) => {
  if (!wantedTripIds.has(r.trip_id)) return;
  if (!stopTimesByTrip.has(r.trip_id)) stopTimesByTrip.set(r.trip_id, []);
  stopTimesByTrip.get(r.trip_id).push({
    stopId: r.stop_id, seq: Number(r.stop_sequence),
    arr: timeMin(r.arrival_time), dep: timeMin(r.departure_time),
  });
});
for (const sts of stopTimesByTrip.values()) sts.sort((a, b) => a.seq - b.seq);

// Shapes (projected once).
const shapePts = new Map();
for (const r of readCsv('shapes.txt')) {
  if (!shapePts.has(r.shape_id)) shapePts.set(r.shape_id, []);
  shapePts.get(r.shape_id).push({ lat: Number(r.shape_pt_lat), lon: Number(r.shape_pt_lon), seq: Number(r.shape_pt_sequence) });
}
for (const pts of shapePts.values()) pts.sort((a, b) => a.seq - b.seq);

// simDir from a shape's in-world travel: 'a' = eastbound or
// southbound (path-forward for every wired route), 'b' = back.
function simDirOfShape(pts) {
  const proj = pts.map((p) => ({ x: projectLon(p.lon), y: projectLat(p.lat) }));
  const inside = proj.filter((p) => p.x >= 0 && p.x <= WORLD.w && p.y >= 0 && p.y <= WORLD.h);
  const seg = inside.length >= 2 ? inside : proj;
  if (seg.length < 2) return 'a';
  const dx = seg[seg.length - 1].x - seg[0].x;
  const dy = seg[seg.length - 1].y - seg[0].y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'a' : 'b';
  return dy >= 0 ? 'a' : 'b';
}

function downsampleShape(pts) {
  const out = [];
  let last = null;
  for (const p of pts) {
    const xy = { x: projectLon(p.lon), y: projectLat(p.lat) };
    if (!last || Math.hypot(xy.x - last.x, xy.y - last.y) >= 240) { out.push([round5(p.lat), round5(p.lon)]); last = xy; }
  }
  const tail = pts[pts.length - 1];
  if (tail && out[out.length - 1]?.[0] !== round5(tail.lat)) out.push([round5(tail.lat), round5(tail.lon)]);
  return out;
}

// --- sim geometry from a shape: longest run inside the world
// rect (+ SIM_MARGIN_PX verge), ends extended 90px outward,
// stops inserted in along-path order. null under SIM_MIN_PATH_PX.
function buildSimPath(pts, stopTable) {
  const proj = pts.map((p) => ({ x: projectLon(p.lon), y: projectLat(p.lat) }));
  const inside = (p) => p.x >= -SIM_MARGIN_PX && p.x <= WORLD.w + SIM_MARGIN_PX && p.y >= -SIM_MARGIN_PX && p.y <= WORLD.h + SIM_MARGIN_PX;
  let best = null;
  let run = [];
  const flush = () => { if (run.length >= 2 && (!best || runLen(run) > runLen(best))) best = run; run = []; };
  function runLen(r) { let L = 0; for (let i = 1; i < r.length; i += 1) L += Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y); return L; }
  for (const p of proj) { if (inside(p)) run.push(p); else flush(); }
  flush();
  if (!best || runLen(best) < SIM_MIN_PATH_PX) return null;
  const path = best.map((p) => [Math.round(p.x), Math.round(p.y)]);
  // Extend both ends outward by 90px along the end segments, so
  // buses enter/exit off the mapped ground like the hand routes.
  const extend = (a, b, dir) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [Math.round(a[0] + dir * (b[0] - a[0]) / d * 90), Math.round(a[1] + dir * (b[1] - a[1]) / d * 90)];
  };
  path.unshift(extend(path[0], path[1], -1));
  path.push(extend(path[path.length - 1], path[path.length - 2], -1));
  // Insert stops: project each table stop onto the polyline;
  // keep those within 70px of it and inside the world rect.
  const cum = [0];
  for (let i = 1; i < path.length; i += 1) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const placed = [];
  for (const s of stopTable) {
    const sx = projectLon(s.lon);
    const sy = projectLat(s.lat);
    if (sx < 0 || sx > WORLD.w || sy < 0 || sy > WORLD.h) continue;
    let bestD = Infinity;
    let bestAt = null;
    for (let i = 1; i < path.length; i += 1) {
      const [ax, ay] = path[i - 1];
      const [bx, by] = path[i];
      const segLen2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      const t = Math.max(0, Math.min(1, ((sx - ax) * (bx - ax) + (sy - ay) * (by - ay)) / segLen2));
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      const d = Math.hypot(sx - px, sy - py);
      if (d < bestD) { bestD = d; bestAt = { seg: i - 1, dist: cum[i - 1] + Math.hypot(px - ax, py - ay), x: Math.round(px), y: Math.round(py) }; }
    }
    if (bestAt && bestD <= 110) placed.push({ id: s.id, name: s.name, ...bestAt });
  }
  placed.sort((a, b) => a.dist - b.dist);
  // Splice stop points into the path in order, recording indices.
  const outPath = [];
  const outStops = [];
  let cursor = 0;
  const pathAt = (dist) => {
    let i = 1;
    while (i < cum.length - 1 && cum[i] < dist) i += 1;
    const segLen = cum[i] - cum[i - 1] || 1;
    const t = (dist - cum[i - 1]) / segLen;
    return [Math.round(path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t), Math.round(path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t)];
  };
  for (const s of placed) {
    while (cursor < cum.length && cum[cursor] <= s.dist) { outPath.push(path[cursor]); cursor += 1; }
    const pt = pathAt(s.dist);
    if (!outPath.length || outPath[outPath.length - 1][0] !== pt[0] || outPath[outPath.length - 1][1] !== pt[1]) outPath.push(pt);
    outStops.push({ id: s.id, name: s.name, at: outPath.length - 1 });
  }
  while (cursor < path.length) { outPath.push(path[cursor]); cursor += 1; }
  return { path: outPath, stops: outStops };
}

// Speeds for sim routes (px/s): the jam deck's own BUS_ROUTES
// values where it carries the route (minigames-extra.js), else
// the transit sim default.
const SIM_SPEEDS = { N19: 142, N20: 148, N35: 144, N8: 140, N15: 140, N22: 140, N24: 140 };
// Hand-path routes (map.js street lanes): the Hastings sim stops
// in path order, matched to GTFS stops by cross-street name.
const HAND_ROUTES = { R5: ['Cambie', 'Carrall', 'Main', 'Heatley', 'Clark'], 19: [], 3: [] };

// --- build per-route records ---
const out = {
  meta: {
    source: 'TransLink published static GTFS — https://gtfs-static.translink.ca/gtfs/google_transit.zip',
    feedVersion: feedInfo.feed_version,
    feedStart: feedInfo.feed_start_date,
    feedEnd: feedInfo.feed_end_date,
    retrieved: '2026-11-23',
    dayTypeServices: DAY_TYPE_SERVICES,
    exceptionServicesNote: 'Trips on date-specific exception services (calendar pattern 0000000, active only via calendar_dates.txt) are counted per route in exceptionTrips and are NOT part of the regular weekday/saturday/sunday series the sim deals.',
    worldBbox: BBOX,
    generator: 'tools/build_bus_timetables.mjs',
  },
  routes: {},
};
const summary = [];

for (const route of wantedRoutes) {
  const short = shortName(route);
  const rTrips = routeTrips.get(route.route_id) || [];
  const rec = { name: route.route_long_name, night: isNightBus(short), dirs: {}, sim: null, exceptionTrips: 0 };
  // Group regular trips by simDir (from their shapes).
  const bySimDir = { a: [], b: [] };
  for (const t of rTrips) {
    const dayType = SERVICE_DAY_TYPE[t.service_id];
    if (!dayType) { rec.exceptionTrips += 1; continue; }
    const pts = shapePts.get(t.shape_id) || [];
    bySimDir[simDirOfShape(pts)].push({ trip: t, dayType });
  }
  for (const simDir of ['a', 'b']) {
    const group = bySimDir[simDir];
    if (!group.length) continue;
    // Dominant shape (most trips) is the direction's geometry.
    const shapeCount = new Map();
    for (const g of group) shapeCount.set(g.trip.shape_id, (shapeCount.get(g.trip.shape_id) || 0) + 1);
    const domShapeId = [...shapeCount.entries()].sort((x, y) => y[1] - x[1])[0][0];
    const domPts = shapePts.get(domShapeId) || [];
    const headsigns = new Map();
    for (const g of group) headsigns.set(g.trip.trip_headsign, (headsigns.get(g.trip.trip_headsign) || 0) + 1);
    const headsign = [...headsigns.entries()].sort((x, y) => y[1] - x[1])[0][0];
    const gtfsDirs = [...new Set(group.map((g) => g.trip.direction_id))].sort();
    // Stop table: union of window stops over the group's trips.
    const stopTable = new Map();
    const tripsByType = { weekday: [], saturday: [], sunday: [] };
    for (const g of group) {
      const sts = stopTimesByTrip.get(g.trip.trip_id) || [];
      if (sts.length < 2) continue;
      const winIdx = sts.map((s, i) => {
        const st = stops.get(s.stopId);
        return st && inWindow(Number(st.stop_lat), Number(st.stop_lon)) ? i : -1;
      }).filter((i) => i >= 0);
      let keep = [];
      if (winIdx.length) {
        const lo = Math.max(0, winIdx[0] - 1);
        const hi = Math.min(sts.length - 1, winIdx[winIdx.length - 1] + 1);
        keep = sts.slice(lo, hi + 1);
      }
      for (const s of keep) {
        if (!stopTable.has(s.stopId)) {
          const st = stops.get(s.stopId);
          stopTable.set(s.stopId, { id: s.stopId, name: st.stop_name, lat: Number(st.stop_lat), lon: Number(st.stop_lon) });
        }
      }
      tripsByType[g.dayType].push({
        dep: round2(sts[0].dep), end: round2(sts[sts.length - 1].arr), headsign: g.trip.trip_headsign,
        keep,
      });
    }
    const stopList = [...stopTable.values()];
    const stopIndex = new Map(stopList.map((s, i) => [s.id, i]));
    const dirRec = {
      gtfsDirs, headsign,
      origin: stops.get((stopTimesByTrip.get(group[0].trip.trip_id) || [{}])[0].stopId)?.stop_name || null,
      shape: downsampleShape(domPts),
      stops: stopList.map((s) => ({ id: s.id, name: s.name, lat: round5(s.lat), lon: round5(s.lon) })),
      series: {},
      trips: {},
    };
    for (const dt of DAY_TYPES) {
      const list = tripsByType[dt].slice().sort((x, y) => x.dep - y.dep);
      dirRec.series[dt] = [...new Set(list.map((t) => t.dep))];
      dirRec.trips[dt] = list.map((t) => ({
        dep: t.dep, end: t.end,
        pts: t.keep.map((s) => [stopIndex.get(s.stopId), round2(s.arr), round2(s.dep)]),
      }));
    }
    rec.dirs[simDir] = dirRec;
    rec[`_stopTable_${simDir}`] = stopList;
  }
  // Sim geometry.
  if (HAND_ROUTES[short]) {
    const stopMatch = { a: {}, b: {} };
    for (const simDir of ['a', 'b']) {
      const streets = HAND_ROUTES[short];
      const table = rec[`_stopTable_${simDir}`] || [];
      for (const s of table) {
        const m = /@\s*(.+?)\s*$/.exec(s.name || '');
        if (!m) continue;
        const street = m[1].replace(/\s+(St|Ave|Dr|Blvd|Rd)$/i, '');
        const idx = streets.indexOf(street);
        if (idx >= 0) stopMatch[simDir][s.id] = idx;
      }
    }
    rec.sim = { handPath: true, stopMatch };
  } else if (rec.night) {
    const sim = {};
    for (const simDir of ['a', 'b']) {
      const dirRec = rec.dirs[simDir];
      if (!dirRec) continue;
      const group = bySimDir[simDir];
      const shapeCount = new Map();
      for (const g of group) shapeCount.set(g.trip.shape_id, (shapeCount.get(g.trip.shape_id) || 0) + 1);
      const domShapeId = [...shapeCount.entries()].sort((x, y) => y[1] - x[1])[0][0];
      const built = buildSimPath(shapePts.get(domShapeId) || [], rec[`_stopTable_${simDir}`] || []);
      if (built) sim[simDir] = { ...built, speedPxS: SIM_SPEEDS[short] || 140 };
    }
    if (Object.keys(sim).length) rec.sim = sim;
  }
  for (const simDir of ['a', 'b']) delete rec[`_stopTable_${simDir}`];
  out.routes[short] = rec;
  const wd = rec.dirs.a?.series.weekday || [];
  summary.push(`${short}${rec.night ? ' (NightBus)' : ''}: dirs=${Object.keys(rec.dirs).join('') || '-'} sim=${rec.sim ? (rec.sim.handPath ? 'hand-path' : Object.keys(rec.sim).join('')) : 'data-only'} exceptionTrips=${rec.exceptionTrips} weekday a-series=${wd.length}${wd.length ? ` first=${wd[0]} last=${wd[wd.length - 1]}` : ''}`);
}

writeFileSync(outPath, `${JSON.stringify(out)}\n`);
console.log(summary.join('\n'));
console.log(`\nwrote ${outPath} (${(JSON.stringify(out).length / 1e6).toFixed(2)} MB) — feed ${feedInfo.feed_version}, ${feedInfo.feed_start_date}..${feedInfo.feed_end_date}`);
