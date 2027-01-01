// SKZ-A-01 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Real R5 stop arrivals from map.js transitVehicles (NOT any event bus)
// Kind: interface sketch
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-A-01.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

/**
 * @param {Array<Object>} prevVehicles - previous snapshot of transit vehicles.
 * @param {Array<Object>} currVehicles - current snapshot.
 * @param {Array<Object>} busStops - list of stop objects with id, x, y.
 * @returns {Array<{type:'arrival'|'departure', stopId:string, vehicleId:string}>}
 */
function deriveArrivalDepartureEvents(prevVehicles, currVehicles, busStops) {
   const DWELL_SPEED_MAX_MPS = 0.5;
   // Build map stopId -> {x, y}
   const stopPos = new Map();
   for (const s of busStops) {
      stopPos.set(s.id, {x: s.x, y: s.y});
   }

   // Helper to get stopId from position
   const getStopId = (x, y) => {
      for (const [id, pos] of stopPos.entries()) {
         if (pos.x === x && pos.y === y) return id;
      }
      return null;
   };

   // Build previous dwelling set per stop
   const prevDwelling = new Map(); // stopId -> Set of vehicleId
   for (const v of prevVehicles) {
      if (v.speed > DWELL_SPEED_MAX_MPS) continue; // not dwelling
      const stopId = getStopId(v.x, v.y);
      if (!stopId) continue;
      if (!prevDwelling.has(stopId)) prevDwelling.set(stopId, new Set());
      prevDwelling.get(stopId).add(v.id);
   }

   // Build current dwelling set per stop
   const currDwelling = new Map();
   for (const v of currVehicles) {
      if (v.speed > DWELL_SPEED_MAX_MPS) continue;
      const stopId = getStopId(v.x, v.y);
      if (!stopId) continue;
      if (!currDwelling.has(stopId)) currDwelling.set(stopId, new Set());
      currDwelling.get(stopId).add(v.id);
   }

   // Derive events
   const events = [];

   // Arrivals: currently dwelling but not previously
   for (const [stopId, currSet] of currDwelling.entries()) {
      const prevSet = prevDwelling.get(stopId) || new Set();
      for (const vid of currSet) {
         if (!prevSet.has(vid)) {
            events.push({type: 'arrival', stopId, vehicleId: vid});
         }
      }
   }

   // Departures: previously dwelling but not currently
   for (const [stopId, prevSet] of prevDwelling.entries()) {
      const currSet = currDwelling.get(stopId) || new Set();
      for (const vid of prevSet) {
         if (!currSet.has(vid)) {
            events.push({type: 'departure', stopId, vehicleId: vid});
         }
      }
   }

   // Sort events: by stopId then vehicleId (deterministic)
   events.sort((a, b) => {
      if (a.stopId !== b.stopId) return a.stopId.localeCompare(b.stopId);
      if (a.vehicleId !== b.vehicleId) return a.vehicleId.localeCompare(b.vehicleId);
      // arrival before departure for same vehicle? Not needed as they are separate stops.
      return 0;
   });

   return events;
}
