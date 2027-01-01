// SKZ-A-04 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Real R5 stop arrivals from map.js transitVehicles (NOT any event bus)
// Kind: collision or interaction edge
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-A-04.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

const DWELL_SPEED_MAX = 0.5;
const STOP_RADIUS = 0.5;

let previousVehicles = null;
let previousStopState = new Map();

function getStopIdForVehicle(v) {
  if (v.stop) return v.stop;
  let nearest = null;
  let minDist = Infinity;
  for (const s of busStops) {
    const dx = v.x - s.x;
    const dy = v.y - s.y;
    const d = Math.hypot(dx, dy);
    if (d < minDist) {
      minDist = d;
      nearest = s.id;
    }
  }
  return nearest;
}

export function process(vehicles) {
  if (previousVehicles === null) {
    previousVehicles = vehicles;
    previousStopState = new Map();
    return [];
  }

  // Build current stop state
  const currentStopState = new Map(); // stopId -> {atStop:Set, dwelling:Set}
  const currentDwelling = new Set();

  for (const v of vehicles) {
    const stopId = getStopIdForVehicle(v);
    if (!currentStopState.has(stopId)) {
      currentStopState.set(stopId, {atStop: new Set(), dwelling: new Set()});
    }
    const data = currentStopState.get(stopId);
    data.atStop.add(v.id);
    if (v.speed <= DWELL_SPEED_MAX) {
      data.dwelling.add(v.id);
      currentDwelling.add(v.id);
    }
  }

  const events = [];

  // Iterate over all stops that appear in either previous or current
  const allStops = new Set();
  for (const [id, d] of previousStopState) allStops.add(id);
  for (const [id, d] of currentStopState) allStops.add(id);

  for (const stopId of allStops) {
    const prevData = previousStopState.get(stopId) || {atStop: new Set(), dwelling: new Set()};
    const curData = currentStopState.get(stopId) || {atStop: new Set(), dwelling: new Set()};

    // arrivals
    for (const vId of curData.dwelling) {
      const wasDwelling = prevData.dwelling.has(vId);
      if (!wasDwelling) {
        events.push({stopId, type: 'arrival', vehicleId: vId});
      }
    }

    // departures
    for (const vId of prevData.dwelling) {
      const stillDwelling = curData.dwelling.has(vId);
      if (!stillDwelling) {
        events.push({stopId, type: 'departure', vehicleId: vId});
      }
    }
  }

  // deterministic tie-breaking
  events.sort((a, b) => {
    const ia = parseInt(a.stopId.split('-')[1], 10);
    const ib = parseInt(b.stopId.split('-')[1], 10);
    if (ia !== ib) return ia - ib;
    return a.vehicleId.localeCompare(b.vehicleId);
  });

  // update previous state
  previousStopState = currentStopState;
  previousVehicles = vehicles;
  return events;
}
