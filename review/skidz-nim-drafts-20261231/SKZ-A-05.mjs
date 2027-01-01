// SKZ-A-05 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Real R5 stop arrivals from map.js transitVehicles (NOT any event bus)
// Kind: reset and save tests
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-A-05.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

class R5ArrivalDeparture {
  constructor(busStops) {
    this.busStops = busStops;
    this.prevVehicles = null;
    this.dwelling = new Map(); // stopId -> Set(vehicleId)
  }

  step(vehicles, ts) {
    const events = [];
    if (!this.prevVehicles) {
      // first step, just set prev
      this.prevVehicles = vehicles;
      return events;
    }

    // Build map vehicleId -> data for current snapshot
    const curMap = new Map();
    for (const v of vehicles) curMap.set(v.id, v);

    // Process each vehicle that was present previously
    for (const v of this.prevVehicles) {
      const stop = this.nearestStop(v.x, v.y);
      if (!stop) continue;
      const wasAtStop = Math.hypot(v.x - stop.x, v.y - stop.y) <= PROX_RADIUS;
      const wasDwelling = v.speed <= DWELL_SPEED_MAX;
      const currentlyDwelling = this.dwelling.get(stop.id)?.has(v.id) ?? false;

      // Arrival: was not dwelling, now at stop and dwelling
      if (!currentlyDwelling && wasAtStop && wasDwelling) {
        events.push({ stopId: stop.id, type: 'arrival', timestamp: ts });
        this.dwelling.set(stop.id, new Set([v.id]));
      }
      // Departure: was dwelling, now not at stop or not dwelling
      if (currentlyDwelling && ( (!wasAtStop) || (!wasDwelling) )) {
        events.push({ stopId: stop.id, type: 'departure', timestamp: ts });
        const set = this.dwelling.get(stop.id);
        if (set) {
          set.delete(v.id);
          if (set.size === 0) this.dwelling.delete(stop.id);
        }
      }
    }

    // Also need to handle vehicles that appear only in current snapshot (new vehicles)
    // They may be arriving at a stop this step.
    for (const v of vehicles) {
      if (this.prevVehicles?.some(u => u.id === v.id)) continue; // already processed
      const stop = this.nearestStop(v.x, v.y);
      if (!stop) continue;
      const isAtStop = Math.hypot(v.x - stop.x, v.y - stop.y) <= PROX_RADIUS;
      const isDwelling = v.speed <= DWELL_SPEED_MAX;
      const currentlyDwelling = this.dwelling.get(stop.id)?.has(v.id) ?? false;

      if (!currentlyDwelling && isAtStop && isDwelling) {
        events.push({ stopId: stop.id, type: 'arrival', timestamp: ts });
        this.dwelling.set(stop.id, new Set([v.id]));
      }
    }

    this.prevVehicles = vehicles;
    events.sort((a,b)=>a.timestamp-b.timestamp);
    return events;
  }

  nearestStop(x,y) {
    let best=null, bestDist=Infinity;
    for (const s of this.busStops) {
      const d=Math.hypot(x-s.x, y-s.y);
      if (d<bestDist){bestDist=d;best=s;}
    }
    return best;
  }
}
