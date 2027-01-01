// Night-bus arrival observer (lane A). Pure reducer over the vehicle records
// Map already advanced for the frame: standing-still-at-a-stop becomes a visit
// record. No DOM, no camera, no fetch, no render-rate coupling.
//
// Observation boundary: call observeVisits() AFTER Map.update(dt, target, hour)
// with Map.transitVehicles() and Map.busStops. The input frame shape is the one
// client/js/npc.js's arrivalsFromVehicleFrames() was written for ({ minute,
// vehicles }) — this module is that seam, woken up and made day/stop aware.
//
// Field-name adaptation at the boundary (the records are transit.js's shape):
//   route     <- v.routeId, falling back to v.label (toBusRect does the same)
//   trip      <- v.tripId, which is ALWAYS null in simulation mode; the sim
//                vehicle id already encodes route+direction+day+trip index
//                (`sim:<route>:<dir>:<day|dayIdx>:<k>`), so a null trip is
//                honoured, never invented.
//   direction <- derived from v.bearing (same convention as toBusRect), because
//                the record carries no direction field.
//   stop      <- nearest Map.busStops entry within arrivalRadiusPx, NOT
//                v.atStopIndex: every route has its own index space, so the
//                physical stop is the only shared identity.

export const VISIT_CONFIG = Object.freeze({
  arrivalRadiusPx: 176, // 5.5 m at the shipped 32 px/m frame (docs/WORLD-SCALE.md)
  dwellFrames: 2,       // debounce: one frame of jitter is not an arrival
  staleMs: 4000,        // absent this long means it left the feed, not dwelling
  dwellSpeedMaxMps: 0.5, // live fallback threshold, mirroring TRANSIT_CONFIG
  maxTracked: 96,
});

const BUS_ONLY = 'bus';

function sign(bearing, vertical) {
  const b = ((Number.isFinite(bearing) ? bearing : 90) % 360 + 360) % 360;
  return vertical ? (b < 45 || b >= 315 ? 1 : -1) : (b < 180 ? 1 : -1);
}

function axisOf(bearing) {
  const b = ((Number.isFinite(bearing) ? bearing : 90) % 360 + 360) % 360;
  return b < 45 || b >= 315 || (b >= 135 && b < 225);
}

function nearestStop(vehicle, stops, radiusPx) {
  let best = null;
  let bestD = radiusPx * radiusPx;
  for (const stop of stops) {
    const dx = vehicle.x - stop.x;
    const dy = vehicle.y - stop.y;
    const d = dx * dx + dy * dy;
    if (d <= bestD) { bestD = d; best = stop; }
  }
  return best;
}

export function createVisitObserver(options = {}) {
  return {
    cfg: { ...VISIT_CONFIG, ...options },
    lastMs: 0,
    tracked: new Map(), // `${vehicle}|${stop}` -> { frames, emitted, seenMs, visitId }
    ordinals: new Map(), // stopId -> visits counted at that stop
    stats: { frames: 0, visits: 0, cancelled: 0, rejected: { kind: 0, offGrid: 0, rewound: 0, full: 0 } },
  };
}

function keyOf(vehicleId, stopId) {
  return `${vehicleId}|${stopId}`;
}

// One frame. `vehicles` is Map.transitVehicles(), `stops` is Map.busStops.
// Returns the explicit delta this frame produced ({ visits, closed,
// cancelled }); the caller owns the log and nothing here mutates its inputs.
export function observeVisits(state, vehicles, stops, nowMs, day) {
  const delta = { visits: [], closed: [], cancelled: [] };
  if (!Array.isArray(vehicles) || !Array.isArray(stops)) return delta;
  state.stats.frames += 1;

  // A clock that runs backwards is a replay or a save restore, not the world
  // arriving twice: drop the pending debounce and refuse the frame.
  if (nowMs < state.lastMs) {
    state.tracked.clear();
    state.stats.rejected.rewound += 1;
    state.lastMs = nowMs;
    return delta;
  }
  state.lastMs = nowMs;

  const seen = new Set();

  for (const vehicle of vehicles) {
    if (!vehicle) continue;
    // Only the transit layer's buses. The ambient traffic fleet (Entities'
    // `traffic-N`) never reaches here; skytrain/seabus records are refused by
    // kind, and a live feed's rail cars among them too.
    if (vehicle.kind !== BUS_ONLY) { state.stats.rejected.kind += 1; continue; }
    if (!Number.isFinite(vehicle.x) || !Number.isFinite(vehicle.y)) {
      state.stats.rejected.offGrid += 1;
      continue;
    }
    const stop = nearestStop(vehicle, stops, state.cfg.arrivalRadiusPx);
    if (!stop) continue;

    // Sim truth first (v.dwelling), then the guarded live fallback: a finite
    // speed at/below the dwell dial. Matches updateBoarding's own test.
    const dwelling = vehicle.dwelling === true
      || (Number.isFinite(vehicle.speed) && vehicle.speed <= state.cfg.dwellSpeedMaxMps);
    const key = keyOf(vehicle.id, stop.id);
    seen.add(key);
    let entry = state.tracked.get(key);
    if (!entry && state.tracked.size >= state.cfg.maxTracked) {
      // Full means full: an emitted arrival is never dropped to make room,
      // because that would let the same dwell count a second time.
      state.stats.rejected.full += 1;
      continue;
    }

    if (!dwelling) {
      // Leaving the stop is what rearms it. The visit is closed, not undone.
      if (entry?.emitted) {
        delta.closed.push({ key, visitId: entry.visitId, reason: 'departed', atMs: nowMs });
      }
      if (entry) state.tracked.delete(key);
      continue;
    }

    if (entry?.emitted) {
      entry.seenMs = nowMs; // same stop, same bus, same arrival
      continue;
    }

    const frames = (entry?.frames || 0) + 1;
    if (frames < state.cfg.dwellFrames) {
      state.tracked.set(key, { stopId: stop.id, frames, emitted: false, seenMs: nowMs });
      continue;
    }

    const ordinal = (state.ordinals.get(stop.id) || 0) + 1;
    state.ordinals.set(stop.id, ordinal);
    const bearing = Number.isFinite(vehicle.bearing) ? vehicle.bearing : 90;
    delta.visits.push({
      day,
      route: vehicle.routeId || vehicle.label || null,
      direction: sign(bearing, axisOf(bearing)),
      vehicle: vehicle.id,
      trip: vehicle.tripId ?? null,
      stop: stop.id,
      ordinal,
      atMs: nowMs,
      point: { x: stop.x, y: stop.y },
      simulated: vehicle.simulated === true,
    });
    state.tracked.set(key, { stopId: stop.id, frames, emitted: true, visitId: ordinal, seenMs: nowMs });
    state.stats.visits += 1;
  }

  // A vehicle that fell out of the feed mid-dwell never gets an arrival, and an
  // open visit closes as "lost" so the roster stops expecting a rider. This is
  // also how a live→sim switch is reconciled: whichever side drops the id, the
  // visit closes instead of hanging open.
  for (const [key, entry] of [...state.tracked.entries()]) {
    if (seen.has(key)) continue;
    if (nowMs - entry.seenMs < state.cfg.staleMs) continue;
    if (entry.emitted) delta.closed.push({ key, visitId: entry.visitId, reason: 'lost', atMs: nowMs });
    else state.stats.cancelled += 1;
    state.tracked.delete(key);
  }

  return delta;
}

// Bounded, resumable snapshot: ordinals plus nothing else, because a pending
// debounce is meaningless across a reload.
export function visitState(state) {
  return { ordinals: [...state.ordinals.entries()], stats: { ...state.stats, rejected: { ...state.stats.rejected } } };
}

export function restoreVisitState(state, saved) {
  if (!saved?.ordinals) return state;
  state.ordinals = new Map(saved.ordinals);
  state.tracked.clear();
  return state;
}
