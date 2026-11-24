// Live vehicle layer (factory U-010 / dev-plan WO-003).
//
// Consumes the TransLink repeater (translink-repeater.cutecity.workers.dev)
// /v1/vehicles, /v1/trips, /v1/alerts. The repeater decodes GTFS-RT and
// serves JSON snapshots carrying feed_ts (epoch s, upstream), fetched_at
// (epoch ms, repeater) and age_s, so motion between snapshots is dead-
// reckoned from each vehicle's own ts + speed + bearing.
//
// Honesty contract (spec §2.5): while the repeater answers 503
// key_not_configured (or is unreachable), the bundled schedule simulation
// runs instead and state.mode is 'simulation' — statusLine() says so in
// plain words for the HUD. The moment a vehicles snapshot parses, mode
// flips to 'live' with no caller action. No timers live in this module:
// the game loop calls update(); refresh() is invoked on zone-enter /
// player events and throttled by the refreshMs dial (G3: dials are
// config, never buried constants).

// The simulation's scheduled routes depart on the real
// published TransLink timetable (bus-timetable.js over
// client/data/bus-timetables.json, imported from the static
// GTFS — WO-1). When the timetable data has not loaded (or a
// route is not in it), the published-headway series in
// bus-schedule.js is the fallback deck — the repeater serves
// GTFS-RT snapshots only, no schedule endpoint exists.
import { departureSeriesMin } from './bus-schedule.js';
import { dayTypeForWeekday, previousWeekday, timetableTrips, timetableStops, vancouverWeekday } from './bus-timetable.js';

export const TRANSIT_CONFIG = {
  baseUrl: 'https://translink-repeater.cutecity.workers.dev',
  refreshMs: 20000,        // dial: min age of a snapshot before update() refetches
  maxExtrapolateS: 120,    // dial: dead-reckoning horizon past the last fix
  staleAfterS: 90,         // dial: feed age past which live data is flagged stale
  boardRadiusM: 7,         // dial (metres, v13 integration): how close a vehicle must be to a stop to board — 56 px at the old 8 px/m frame; resolved to px from the config's own pixelsPerMeter in createTransitClient (cfg.boardRadiusPx)
  fareCents: 310,          // dial (U-065): the bus fare, charged from the purse at the boarding moment
  evasionHeat: 25,         // dial (U-065): the fixed, named heat a dealt evasion adds — never rolled
  dwellS: 4,               // dial: sim vehicles pause this long at each stop
  dwellSpeedMaxMps: 0.5,   // dial: at/below this speed (m/s) a vehicle counts as dwelling
  simDefaultSpeedPxS: 140, // dial: sim route speed when a route omits speedPxS
  simDefaultHeadwayS: 300, // dial: sim headway when a route omits headwayS
  // World projection dials — MUST match map.js (DTES_DATA.meta). Passed in
  // by the wiring; defaults are the compiled-world values (the
  // life-size frame, docs/WORLD-SCALE.md: 32 px/m, origin NW).
  originLat: 49.320,
  originLon: -123.170,
  pixelsPerMeter: 32,
};

// The boarding radius in px for a config: an explicit
// boardRadiusPx wins; otherwise the metre dial resolves
// against the config's own scale.
export function boardRadiusPx(cfg = TRANSIT_CONFIG) {
  if (Number.isFinite(cfg.boardRadiusPx)) return cfg.boardRadiusPx;
  const m = Number.isFinite(cfg.boardRadiusM) ? cfg.boardRadiusM : 7;
  const ppm = Number.isFinite(cfg.pixelsPerMeter) ? cfg.pixelsPerMeter : 32;
  return m * ppm;
}

const METERS_PER_DEGREE = 111320;
const SKYTRAIN_ROUTES = new Set(['EXPO', 'MLNR', 'MILL', 'CANADA', 'EXPO LINE', 'MILLENNIUM LINE', 'CANADA LINE']);
const SEABUS_ROUTES = new Set(['SEABUS', 'SEA BUS']);

export function classifyRoute(routeId) {
  if (!routeId) return 'bus';
  const id = String(routeId).trim().toUpperCase();
  if (SEABUS_ROUTES.has(id) || id.includes('SEABUS')) return 'seabus';
  if (SKYTRAIN_ROUTES.has(id) || id.includes('LINE')) return 'skytrain';
  return 'bus';
}

// Equirectangular projection identical to map.js projectLat/projectLon.
export function project(lat, lon, cfg = TRANSIT_CONFIG) {
  const lonScale = METERS_PER_DEGREE * Math.cos(cfg.originLat * Math.PI / 180);
  return {
    x: (lon - cfg.originLon) * lonScale * cfg.pixelsPerMeter,
    y: (cfg.originLat - lat) * METERS_PER_DEGREE * cfg.pixelsPerMeter,
  };
}

export function createTransitClient(options = {}) {
  const cfg = { ...TRANSIT_CONFIG, ...options };
  // Resolve the metre boarding dial against this client's
  // scale once, so every consumer (and the live suite, which
  // reads Map.transit.cfg.boardRadiusPx) sees px.
  cfg.boardRadiusPx = boardRadiusPx(cfg);
  return {
    cfg,
    mode: 'simulation',       // 'live' | 'simulation'
    reason: 'not_yet_fetched',
    feedTs: null,             // epoch s of the live snapshot in use
    fetchedAt: null,          // epoch ms the repeater fetched it
    servedAt: null,
    stale: false,
    lastAttemptAt: 0,
    lastError: null,
    vehicles: new Map(),      // id -> vehicle record (see normalizeVehicle)
    trips: new Map(),         // trip_id -> trip update (delay etc.)
    alerts: [],
    sim: createSimulation(cfg, options.simRoutes || []),
    boarding: createBoarding(cfg),
    // WO-1 timetable load state: 'pending' | 'loaded' |
    // 'unavailable' (the headway deck keeps dealing honestly).
    timetableStatus: 'pending',
    timetableLoadAttempted: false,
    timetableError: null,
  };
}

export function statusLine(state) {
  if (state.mode === 'live') {
    return state.stale
      ? 'LIVE TRANSIT — feed stale, holding last snapshot'
      : 'LIVE — TransLink GTFS-RT via repeater';
  }
  return `SIMULATED TRANSIT — repeater: ${state.reason}`;
}

function normalizeVehicle(raw, cfg) {
  const kind = classifyRoute(raw.route_id);
  const hasPos = Number.isFinite(raw.lat) && Number.isFinite(raw.lon);
  const p = hasPos ? project(raw.lat, raw.lon, cfg) : { x: null, y: null };
  return {
    id: raw.vehicle_id || raw.entity_id || `${raw.route_id}:${raw.trip_id}`,
    entityId: raw.entity_id || null,
    routeId: raw.route_id || null,
    tripId: raw.trip_id || null,
    directionId: raw.direction_id ?? null,
    kind,                                  // 'bus' | 'skytrain' | 'seabus'
    label: raw.label || raw.route_id || kind,
    lat: hasPos ? raw.lat : null,
    lon: hasPos ? raw.lon : null,
    bearing: Number.isFinite(raw.bearing) ? raw.bearing : null, // degrees, 0=N
    speed: Number.isFinite(raw.speed) ? raw.speed : null,       // m/s
    stopId: raw.stop_id || null,
    ts: Number.isFinite(raw.ts) ? raw.ts * 1000 : null,         // epoch ms of fix
    x: p.x, y: p.y,                        // projected world px at fix time
    prev: null,                            // previous fix {x, y, ts}
    simulated: false,
  };
}

// Dead reckoning: between the last two fixes, lerp; past the last fix,
// extrapolate along bearing at reported speed, capped by the dial.
export function interpolateVehicle(v, nowMs, cfg = TRANSIT_CONFIG) {
  if (v.x === null || v.ts === null) return { x: v.x, y: v.y, moving: false };
  if (v.prev && v.prev.ts !== null && v.ts > v.prev.ts && nowMs <= v.ts) {
    const t = Math.max(0, Math.min(1, (nowMs - v.prev.ts) / (v.ts - v.prev.ts)));
    return { x: v.prev.x + (v.x - v.prev.x) * t, y: v.prev.y + (v.y - v.prev.y) * t, moving: t < 1 };
  }
  const ageS = Math.min(Math.max(0, (nowMs - v.ts) / 1000), cfg.maxExtrapolateS);
  if (!ageS || v.bearing === null || !v.speed) return { x: v.x, y: v.y, moving: false };
  const distPx = v.speed * ageS * cfg.pixelsPerMeter;
  const rad = v.bearing * Math.PI / 180;    // bearing 0=N(-y), 90=E(+x)
  return { x: v.x + Math.sin(rad) * distPx, y: v.y - Math.cos(rad) * distPx, moving: true };
}

async function fetchJson(fetchFn, url) {
  const res = await fetchFn(url);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

// One refresh of all three feeds. Vehicles decide the mode; trips/alerts
// are best-effort enrichments and never demote a live vehicles feed.
export async function refreshTransit(state, fetchFn = fetch) {
  const { cfg } = state;
  state.lastAttemptAt = Date.now();
  let vehiclesBody;
  try {
    vehiclesBody = await fetchJson(fetchFn, `${cfg.baseUrl}/v1/vehicles`);
  } catch (e) {
    state.mode = 'simulation';
    state.reason = e.body?.error || (e.status ? `http_${e.status}` : 'unreachable');
    state.lastError = String(e.message || e);
    return state;
  }
  const next = new Map();
  for (const raw of vehiclesBody.vehicles || []) {
    const v = normalizeVehicle(raw, cfg);
    const old = state.vehicles.get(v.id);
    if (old && old.ts !== null && v.ts !== null && v.ts > old.ts) {
      v.prev = { x: old.x, y: old.y, ts: old.ts };
    } else if (old) {
      v.prev = old.prev;
    }
    next.set(v.id, v);
  }
  state.vehicles = next;
  state.feedTs = vehiclesBody.feed_ts ?? null;
  state.fetchedAt = vehiclesBody.fetched_at ?? null;
  state.servedAt = vehiclesBody.served_at ?? Date.now();
  state.mode = 'live';
  state.reason = 'ok';
  state.lastError = null;

  const [trips, alerts] = await Promise.allSettled([
    fetchJson(fetchFn, `${cfg.baseUrl}/v1/trips`),
    fetchJson(fetchFn, `${cfg.baseUrl}/v1/alerts`),
  ]);
  if (trips.status === 'fulfilled') {
    state.trips = new Map((trips.value.trips || []).map((t) => [t.trip_id, t]));
    for (const v of state.vehicles.values()) {
      const t = state.trips.get(v.tripId);
      if (t) v.delay = t.delay ?? null;
    }
  }
  if (alerts.status === 'fulfilled') state.alerts = alerts.value.alerts || [];
  return state;
}

// ---------------------------------------------------------------------
// Bundled schedule simulation (the offline deck). Caller supplies routes
// as world-px paths with stop indices; vehicles spawn on headways, run
// the path, dwell at stops, reverse at the termini. Every record carries
// simulated: true — the label is in the data, not just the HUD.
// ---------------------------------------------------------------------
export function createSimulation(cfg, routes) {
  return {
    routes: routes.map((r) => ({
      id: r.id,
      kind: r.kind || classifyRoute(r.id),
      path: r.path,                       // [{x, y, stop?: name}]
      speedPxS: r.speedPxS || cfg.simDefaultSpeedPxS,
      headwayS: r.headwayS || cfg.simDefaultHeadwayS,
      // schedule: true = this route runs on the real TransLink
      // schedule (bus-schedule.js) whenever the caller supplies
      // the game hour; the constant-headway deck below is only
      // for unscheduled routes.
      schedule: r.schedule === true,
      color: r.color || null,
    })),
    vehicles: [],
    elapsed: 0,
    // Schedule-model state: the game hour anchored to elapsed 0
    // (absolute hours; day = floor(abs/24)), re-anchored if the
    // caller's clock drifts (a sleep, a stubbed hour in a rig).
    sched: { anchorAbs: null, series: new Map(), weekday: null },
    // WO-1: installed GTFS timetable data (installTimetables)
    // and the per-trip timing-polyline cache built from it.
    timetables: null,
    ttCache: new Map(),
  };
}

function pathLength(path) {
  let total = 0;
  for (let i = 1; i < path.length; i += 1) total += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  return total;
}

function pointAlong(path, dist) {
  let rest = dist;
  for (let i = 1; i < path.length; i += 1) {
    const seg = Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    if (rest <= seg) {
      const t = seg === 0 ? 0 : rest / seg;
      return {
        x: path[i - 1].x + (path[i].x - path[i - 1].x) * t,
        y: path[i - 1].y + (path[i].y - path[i - 1].y) * t,
        segIndex: i - 1,
        bearing: Math.atan2(path[i].x - path[i - 1].x, -(path[i].y - path[i - 1].y)) * 180 / Math.PI,
      };
    }
    rest -= seg;
  }
  const last = path[path.length - 1];
  return { x: last.x, y: last.y, segIndex: path.length - 2, bearing: 0 };
}

// One run's position at tSec into the run: walk segment by
// segment, honouring dwell time at each stop along the way.
// Returns the along-path distance from the path's start, the
// segment the vehicle stands on, and whether it is dwelling.
function runPositionAt(route, tSec, cfg) {
  const path = route.path;
  const stopsAt = [0];
  let acc = 0;
  for (let i = 1; i < path.length; i += 1) {
    acc += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    stopsAt[i] = acc;
  }
  let seg = 0;
  let segDist = 0;
  let timeLeft = tSec;
  let dwelling = false;
  while (seg < path.length - 1) {
    const segLen = Math.hypot(path[seg + 1].x - path[seg].x, path[seg + 1].y - path[seg].y);
    const segTime = segLen / route.speedPxS;
    if (timeLeft <= segTime) { segDist = timeLeft * route.speedPxS; break; }
    timeLeft -= segTime;
    seg += 1;
    segDist = 0;
    if (path[seg].stop) {
      if (timeLeft < cfg.dwellS) { dwelling = true; break; }
      timeLeft -= cfg.dwellS;
    }
  }
  // Ran out of segments with time to spare: dwelling at the terminus.
  if (seg >= path.length - 1 && timeLeft > 0) dwelling = true;
  return { dist: stopsAt[seg] + segDist, seg, dwelling };
}

function simVehicle(route, id, pos, bearing, dwelling, atStopIndex, cfg) {
  return {
    id,
    routeId: route.id,
    tripId: null,
    kind: route.kind,
    label: route.id,
    x: pos.x, y: pos.y,
    bearing,
    speed: dwelling ? 0 : route.speedPxS / cfg.pixelsPerMeter,
    dwelling,
    atStopIndex,
    simulated: true,
    ts: null, lat: null, lon: null, prev: null,
  };
}

// The departure series for a route/direction, cached (the table
// deals the same service day every day).
function seriesFor(sim, routeId, direction) {
  const key = `${routeId}:${direction}`;
  if (!sim.sched.series.has(key)) {
    sim.sched.series.set(key, departureSeriesMin(routeId, direction));
  }
  return sim.sched.series.get(key);
}

// ---------------------------------------------------------------------
// WO-1: the real timetable, dealt. installTimetables() takes the
// GTFS-imported data (client/data/bus-timetables.json) and wires
// it into the simulation: hand-path routes (R5/19/3) are marked
// timetable-driven with their stop matches; NightBus routes with
// imported geometry join the sim as routes with per-direction
// paths built from their real shapes. loadTimetables() fetches
// the data file (the v1-merch pattern: fire-and-forget, and on
// failure the published-headway deck keeps dealing — named in
// state.timetableStatus, never silent).
// ---------------------------------------------------------------------
function pathMetrics(path) {
  const cum = [0];
  for (let i = 1; i < path.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
  }
  const stopIndexByStopId = new Map();
  path.forEach((p, i) => { if (p.stopId) stopIndexByStopId.set(p.stopId, i); });
  return { path, cum, len: cum[cum.length - 1], stopIndexByStopId };
}

export function installTimetables(state, data) {
  const sim = state.sim;
  sim.timetables = data;
  sim.ttCache = new Map();
  for (const [routeId, rec] of Object.entries(data?.routes || {})) {
    if (!rec?.sim) continue;
    if (rec.sim.handPath) {
      const route = sim.routes.find((r) => r.id === routeId);
      if (route) {
        route.timetable = true;
        route.stopMatch = rec.sim.stopMatch || { a: {}, b: {} };
      }
      continue;
    }
    const toPath = (simDir) => simDir.path.map(([x, y], i) => {
      const stop = (simDir.stops || []).find((s) => s.at === i);
      return stop ? { x, y, stop: stop.name, stopId: stop.id } : { x, y };
    });
    const tt = { a: null, b: null };
    if (rec.sim.a) tt.a = pathMetrics(toPath(rec.sim.a));
    if (rec.sim.b) tt.b = pathMetrics(toPath(rec.sim.b));
    if (!tt.a && !tt.b) continue;
    const primary = rec.sim.a || rec.sim.b;
    const route = {
      id: routeId,
      kind: 'bus',
      path: tt.a ? tt.a.path : tt.b.path,
      speedPxS: primary.speedPxS || state.cfg.simDefaultSpeedPxS,
      headwayS: state.cfg.simDefaultHeadwayS,
      schedule: true,
      timetable: true,
      color: null,
      tt,
    };
    const existing = sim.routes.findIndex((r) => r.id === routeId);
    if (existing >= 0) sim.routes.splice(existing, 1, route);
    else sim.routes.push(route);
  }
  state.timetableStatus = 'loaded';
  return state;
}

export async function loadTimetables(state, fetchFn = fetch) {
  try {
    const res = await fetchFn('data/bus-timetables.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    installTimetables(state, await res.json());
  } catch (e) {
    state.timetableStatus = 'unavailable';
    state.timetableError = String(e?.message || e);
  }
  return state;
}

// Path metrics for one direction of a timetable route: its own
// imported path when it has one, else the other direction's
// path travelled in reverse, else (hand routes) the shared
// street-lane path, reversed for 'b'.
function ttMetricsFor(sim, route, direction) {
  const key = `metrics:${route.id}:${direction}`;
  if (sim.ttCache.has(key)) return sim.ttCache.get(key);
  let metrics = null;
  if (route.tt) {
    if (route.tt[direction]) metrics = { ...route.tt[direction], reverse: false };
    else {
      const other = direction === 'a' ? 'b' : 'a';
      if (route.tt[other]) metrics = { ...route.tt[other], reverse: true };
    }
  } else {
    metrics = { ...pathMetrics(route.path), reverse: direction === 'b' };
  }
  sim.ttCache.set(key, metrics);
  return metrics;
}

// A trip's timing polyline in path-distance space: each
// scheduled stop time paired with the distance along the path
// where that stop stands (projected from the stop's real
// coordinates). Cached per route/direction/day-type/trip.
function ttPolyline(sim, route, direction, dayType, tripIndex, cfg) {
  const key = `trip:${route.id}:${direction}:${dayType}:${tripIndex}`;
  if (sim.ttCache.has(key)) return sim.ttCache.get(key);
  const data = sim.timetables;
  const trips = timetableTrips(data, route.id, direction, dayType);
  const stops = timetableStops(data, route.id, direction);
  const trip = trips[tripIndex];
  const metrics = ttMetricsFor(sim, route, direction);
  let points = [];
  if (trip && metrics) {
    points = trip.pts.map(([stopIdx, arr, dep]) => {
      const st = stops[stopIdx];
      if (!st) return null;
      const p = project(st.lat, st.lon, cfg);
      // Nearest along-path distance of the stop's projection.
      let bestDist = 0;
      let bestGap = Infinity;
      for (let i = 1; i < metrics.path.length; i += 1) {
        const a = metrics.path[i - 1];
        const b = metrics.path[i];
        const segLen2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / segLen2));
        const gap = Math.hypot(p.x - (a.x + (b.x - a.x) * t), p.y - (a.y + (b.y - a.y) * t));
        if (gap < bestGap) { bestGap = gap; bestDist = metrics.cum[i - 1] + Math.hypot((b.x - a.x) * t, (b.y - a.y) * t); }
      }
      let stopIndex = null;
      if (!metrics.reverse && route.stopMatch?.[direction]?.[st.id] !== undefined) {
        stopIndex = route.stopMatch[direction][st.id];
      } else if (!metrics.reverse && metrics.stopIndexByStopId.has(st.id)) {
        stopIndex = metrics.stopIndexByStopId.get(st.id);
      }
      return { dist: metrics.reverse ? metrics.len - bestDist : bestDist, arr, dep, stopIndex };
    }).filter(Boolean);
  }
  const polyline = { points, metrics };
  sim.ttCache.set(key, polyline);
  return polyline;
}

// Timetable service: every trip is a real trip from the feed —
// it leaves its real terminus at its real time, is at each
// scheduled stop at its scheduled minute (the position between
// stops interpolates the timetable, so dealt arrivals ARE the
// published arrivals), and runs off the far edge of the map.
// Service days follow the GTFS convention: the candidates are
// today's service day and yesterday's (whose after-midnight
// trips, timed 24:00+, are still on the street before dawn).
function timetableVehicles(sim, route, cfg) {
  const out = [];
  const data = sim.timetables;
  if (!data) return out;
  const simHourAbs = sim.sched.anchorAbs + sim.elapsed / 3600;
  const curIdx = Math.floor(simHourAbs / 24);
  const weekday = sim.sched.weekday;
  const candidates = [
    { dayIdx: curIdx, dayType: dayTypeForWeekday(weekday) },
    { dayIdx: curIdx - 1, dayType: dayTypeForWeekday(previousWeekday(weekday)) },
  ];
  const dwellMin = cfg.dwellS / 60;
  for (const direction of ['a', 'b']) {
    const metrics = ttMetricsFor(sim, route, direction);
    if (!metrics) continue;
    const speedMin = route.speedPxS * 60; // px per service-minute, for the off-window tails
    for (const { dayIdx, dayType } of candidates) {
      const serviceMin = (simHourAbs - dayIdx * 24) * 60;
      const trips = timetableTrips(data, route.id, direction, dayType);
      for (let k = 0; k < trips.length; k += 1) {
        const trip = trips[k];
        if (serviceMin < trip.dep - 30 || serviceMin > trip.end + 30) continue;
        const { points } = ttPolyline(sim, route, direction, dayType, k, cfg);
        let dist = null;
        let dwelling = false;
        let atStopIndex = null;
        if (!points.length) {
          // No timing points bracket the map for this trip:
          // dead-reckon the run across the path by time share.
          const span = Math.max(1, trip.end - trip.dep);
          const frac = (serviceMin - trip.dep) / span;
          if (frac < 0 || frac > 1) continue;
          dist = metrics.len * frac;
        } else {
          const first = points[0];
          const last = points[points.length - 1];
          if (serviceMin < first.arr) {
            dist = first.dist - (first.arr - serviceMin) * speedMin;
            if (dist < 0 || dist > metrics.len) continue;
          } else if (serviceMin > last.dep + dwellMin) {
            dist = last.dist + (serviceMin - (last.dep + dwellMin)) * speedMin;
            if (dist < 0 || dist > metrics.len) continue;
          } else {
            for (let i = 0; i < points.length; i += 1) {
              const p = points[i];
              if (serviceMin < p.arr) break;
              if (serviceMin <= p.dep + dwellMin) {
                dist = p.dist; dwelling = true; atStopIndex = p.stopIndex;
                break;
              }
              const next = points[i + 1];
              if (!next) { dist = p.dist; dwelling = true; atStopIndex = p.stopIndex; break; }
              if (serviceMin < next.arr) {
                const span = Math.max(1e-9, next.arr - (p.dep + dwellMin));
                const frac = Math.max(0, Math.min(1, (serviceMin - (p.dep + dwellMin)) / span));
                dist = p.dist + (next.dist - p.dist) * frac;
                break;
              }
            }
            if (dist === null) continue;
          }
        }
        const pos = pointAlong(metrics.path, Math.max(0, Math.min(metrics.len, dist)));
        const bearing = metrics.reverse ? (pos.bearing + 180) % 360 : pos.bearing;
        out.push(simVehicle(route, `sim:${route.id}:${direction}:${dayIdx}:${k}`, pos, bearing, dwelling, atStopIndex, cfg));
      }
    }
  }
  return out;
}

// Scheduled service (Zack's ruling, 2026-11-23): buses depart
// their termini at the real published times and run the path
// once — no ping-pong, no constant cadence. Between departures
// the street is empty of that route's buses, as it is on the
// real street. Direction 'a' runs the path forward, 'b' back.
function scheduledVehicles(sim, route, len, cycle, cfg) {
  const out = [];
  const simHourAbs = sim.sched.anchorAbs + sim.elapsed / 3600;
  const today = Math.floor(simHourAbs / 24);
  for (const direction of ['a', 'b']) {
    const series = seriesFor(sim, route.id, direction);
    for (const day of [today - 1, today]) {
      for (let k = 0; k < series.length; k += 1) {
        const ageS = (simHourAbs - (day * 24 + series[k] / 60)) * 3600;
        if (ageS < 0 || ageS > cycle) continue;
        const run = runPositionAt(route, ageS, cfg);
        const dist = direction === 'a' ? run.dist : len - run.dist;
        const pos = pointAlong(route.path, Math.max(0, Math.min(len, dist)));
        const bearing = direction === 'a' ? pos.bearing : (pos.bearing + 180) % 360;
        const atStopIndex = run.dwelling
          ? (direction === 'a' ? run.seg : route.path.length - 1 - run.seg)
          : null;
        out.push(simVehicle(route, `sim:${route.id}:${direction}:${day}:${k}`, pos, bearing, run.dwelling, atStopIndex, cfg));
      }
    }
  }
  return out;
}

export function updateSimulation(sim, dt, cfg = TRANSIT_CONFIG, hourFloat = null, weekday = null) {
  sim.elapsed += dt;
  if (weekday !== null && weekday !== undefined) sim.sched.weekday = weekday;
  // Anchor (or re-anchor) the schedule clock to the caller's
  // game hour. Without an hour the schedule model cannot run:
  // scheduled routes then stand empty rather than inventing a
  // cadence — callers that want buses pass the hour.
  if (Number.isFinite(hourFloat)) {
    if (sim.sched.anchorAbs === null) {
      sim.sched.anchorAbs = hourFloat - sim.elapsed / 3600;
    } else {
      const expected = (((sim.sched.anchorAbs + sim.elapsed / 3600) % 24) + 24) % 24;
      const drift = ((hourFloat - expected + 36) % 24) - 12;
      if (Math.abs(drift) > 0.5) sim.sched.anchorAbs += drift;
    }
  }
  const out = [];
  for (const route of sim.routes) {
    if (route.path.length < 2) continue;
    const len = pathLength(route.path);
    const cycle = len / route.speedPxS + route.path.filter((p) => p.stop).length * cfg.dwellS;
    if (route.schedule) {
      if (sim.sched.anchorAbs !== null) {
        // WO-1: with the GTFS timetable installed, a timetable
        // route deals its real trips; without it (or for routes
        // the data doesn't carry), the published-headway series.
        if (route.timetable && sim.timetables) out.push(...timetableVehicles(sim, route, cfg));
        else out.push(...scheduledVehicles(sim, route, len, cycle, cfg));
      }
      continue;
    }
    const count = Math.max(1, Math.floor(cycle / route.headwayS));
    for (let k = 0; k < count; k += 1) {
      // Each vehicle loops: run out, dwell at stops, run back (ping-pong).
      const phase = (sim.elapsed + k * route.headwayS) % (cycle * 2);
      const outbound = phase < cycle;
      const tInCycle = outbound ? phase : phase - cycle;
      const run = runPositionAt(route, tInCycle, cfg);
      let dist = run.dist;
      if (!outbound) dist = len - dist;
      const pos = pointAlong(route.path, Math.max(0, Math.min(len, dist)));
      out.push(simVehicle(
        route,
        `sim:${route.id}:${k}`,
        pos,
        outbound ? pos.bearing : (pos.bearing + 180) % 360,
        run.dwelling,
        run.dwelling ? (outbound ? run.seg : route.path.length - 1 - run.seg) : null,
        cfg,
      ));
    }
  }
  sim.vehicles = out;
  return out;
}

// ---------------------------------------------------------------------
// Boarding model: wait at stop → board → ride → alight.
// Works identically over live vehicles (projected x/y) and sim vehicles.
// Stops: [{ id, name, x, y, routes: [routeId, ...] }].
// ---------------------------------------------------------------------
export function createBoarding(cfg) {
  return {
    phase: 'idle',            // 'idle' | 'waiting' | 'riding'
    stop: null,               // stop being waited at / boarded at
    vehicleId: null,
    routeId: null,
    targetStopId: null,       // optional: stay on until this stop
    events: [],
    // U-065 THE FARE: how this rider meets the fare, and
    // who settles it. fareMode is the rider's standing
    // choice ('pay' | 'evade'), set by the host before the
    // bus comes — an input, dealt face-up (chance
    // doctrine). fareGate is the host's purse:
    // (fareCents, ride) -> { ok } | { ok: false, reason }.
    // No gate attached = unmetered (module composition in
    // tests and offline rigs); the shipped loop attaches
    // the character purse (v1.js).
    fareMode: 'pay',
    fareGate: null,
    fareRefusedVehicleId: null, // a refused bus is not re-asked while it dwells
  };
}

export function attachFareGate(boarding, gate) {
  boarding.fareGate = typeof gate === 'function' ? gate : null;
  return boarding;
}

export function setFareMode(boarding, mode) {
  if (mode !== 'pay' && mode !== 'evade') return { ok: false, reason: 'unknown-fare-mode', mode };
  boarding.fareMode = mode;
  return { ok: true, mode };
}

// The fare, settled at the boarding moment and nowhere
// else. Doctrine-clean by construction: the price is the
// fareCents dial, printed at the stop before the bus
// comes; paying is the purse's own arithmetic through
// the host's gate; evading is a DEALT choice whose cost
// is the fixed evasionHeat dial, named on the fare-evaded
// event — no roll decides whether you ride, what you
// pay, or what it costs you. Alighting is free.
function settleFare(boarding, vehicle, cfg) {
  const fareCents = Math.max(0, Math.floor(cfg.fareCents || 0));
  const base = {
    vehicleId: vehicle.id, routeId: vehicle.routeId,
    stopId: boarding.stop?.id ?? null, simulated: !!vehicle.simulated,
  };
  if (!fareCents || typeof boarding.fareGate !== 'function') {
    return { board: true, fareCents: 0, fareMode: 'unmetered', events: [] };
  }
  if (boarding.fareMode === 'evade') {
    return {
      board: true, fareCents: 0, fareMode: 'evade',
      events: [{ type: 'fare-evaded', ...base, fareCents, heat: cfg.evasionHeat }],
    };
  }
  const verdict = boarding.fareGate(fareCents, { vehicleId: vehicle.id, routeId: vehicle.routeId, stopId: base.stopId });
  if (verdict && verdict.ok) {
    return {
      board: true, fareCents, fareMode: 'paid',
      events: [{ type: 'fare-paid', ...base, fareCents }],
    };
  }
  return {
    board: false, fareCents, fareMode: 'pay',
    events: [{ type: 'fare-refused', ...base, fareCents, reason: verdict?.reason || 'no-fare' }],
  };
}

export function beginWait(boarding, stop) {
  boarding.phase = 'waiting';
  boarding.stop = stop;
  boarding.vehicleId = null;
  boarding.routeId = null;
  boarding.fareRefusedVehicleId = null;
  return boarding;
}

export function cancelRide(boarding) {
  boarding.phase = 'idle';
  boarding.stop = null;
  boarding.vehicleId = null;
  boarding.routeId = null;
  boarding.targetStopId = null;
  return boarding;
}

// vehicles: array of records with interpolated {x, y} already applied.
// Returns events emitted this tick; the rider's ride position is the
// vehicle's position while phase === 'riding' (see ridePosition).
export function updateBoarding(boarding, vehicles, stops, cfg = TRANSIT_CONFIG) {
  const events = [];
  const radiusPx = boardRadiusPx(cfg);
  if (boarding.phase === 'waiting' && boarding.stop) {
    for (const v of vehicles) {
      if (v.x === null || v.y === null) continue;
      if (boarding.stop.routes && !boarding.stop.routes.includes(v.routeId)) continue;
      const near = Math.hypot(v.x - boarding.stop.x, v.y - boarding.stop.y) <= radiusPx;
      const dwelling = v.dwelling === true || (v.speed !== null && v.speed !== undefined && v.speed < cfg.dwellSpeedMaxMps);
      if (near && dwelling) {
        // U-065: the fare settles BEFORE the body boards.
        // A refused fare means this bus leaves without the
        // rider (phase stays 'waiting'; the refusal is
        // remembered per vehicle so a dwelling bus is not
        // re-asked every tick).
        if (boarding.fareRefusedVehicleId === v.id) break;
        const fare = settleFare(boarding, v, cfg);
        events.push(...fare.events);
        if (!fare.board) {
          boarding.fareRefusedVehicleId = v.id;
          break;
        }
        boarding.fareRefusedVehicleId = null;
        boarding.phase = 'riding';
        boarding.vehicleId = v.id;
        boarding.routeId = v.routeId;
        events.push({ type: 'boarded', vehicleId: v.id, routeId: v.routeId, kind: v.kind, stopId: boarding.stop.id, simulated: !!v.simulated, fareCents: fare.fareCents, fareMode: fare.fareMode });
        break;
      }
    }
  } else if (boarding.phase === 'riding') {
    const v = vehicles.find((c) => c.id === boarding.vehicleId);
    if (!v) {
      events.push({ type: 'vehicle-lost', vehicleId: boarding.vehicleId });
      cancelRide(boarding);
    } else {
      const dwelling = v.dwelling === true || (v.speed !== null && v.speed !== undefined && v.speed < cfg.dwellSpeedMaxMps);
      if (dwelling) {
        for (const stop of stops) {
          if (stop.id === boarding.stop?.id) continue;
          if (stop.routes && !stop.routes.includes(v.routeId)) continue;
          if (Math.hypot(v.x - stop.x, v.y - stop.y) <= radiusPx) {
            if (!boarding.targetStopId || boarding.targetStopId === stop.id) {
              events.push({ type: 'alighted', vehicleId: v.id, routeId: v.routeId, stopId: stop.id, simulated: !!v.simulated });
              cancelRide(boarding);
            }
            break;
          }
        }
      }
    }
  }
  boarding.events.push(...events);
  return events;
}

export function ridePosition(boarding, vehicles) {
  if (boarding.phase !== 'riding') return null;
  const v = vehicles.find((c) => c.id === boarding.vehicleId);
  return v && v.x !== null ? { x: v.x, y: v.y } : null;
}

// Per-frame entry point for the game loop. Returns the unified vehicle
// list (interpolated live vehicles, or sim vehicles while the feed is
// down) plus any boarding events.
export function updateTransit(state, dt, nowMs = Date.now(), hourFloat = null) {
  const { cfg } = state;
  state.stale = state.mode === 'live' && state.fetchedAt !== null
    && (nowMs - state.fetchedAt) / 1000 > cfg.staleAfterS;
  if (nowMs - state.lastAttemptAt >= cfg.refreshMs) {
    // Fire-and-forget: refreshTransit never throws.
    refreshTransit(state).catch(() => {});
  }
  if (!state.timetableLoadAttempted) {
    // WO-1: one fire-and-forget attempt to load the real
    // timetable; loadTimetables never throws, and failure
    // leaves the published-headway deck dealing (named in
    // state.timetableStatus).
    state.timetableLoadAttempted = true;
    loadTimetables(state).catch(() => {});
  }
  let vehicles;
  if (state.mode === 'live') {
    vehicles = [...state.vehicles.values()].map((v) => {
      const p = interpolateVehicle(v, nowMs, cfg);
      return { ...v, x: p.x, y: p.y, moving: p.moving };
    });
  } else {
    // The service calendar keys off the real Vancouver weekday
    // of the caller's clock — the same clock weather.js reads.
    vehicles = updateSimulation(state.sim, dt, cfg, hourFloat, vancouverWeekday(nowMs));
  }
  return { vehicles, mode: state.mode, label: statusLine(state), alerts: state.alerts };
}
