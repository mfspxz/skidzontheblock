// bus-schedule.js — THE REAL SCHEDULE (Zack's ruling, 2026-11-23).
//
// Buses run when buses run: according to the real TransLink
// schedule for the block's routes. The schedule of record is the
// GTFS timetable (client/data/bus-timetables.json, dealt by
// transit.js via bus-timetable.js — WO-1); this headway table is
// the FALLBACK deck for the bundled simulation (transit.js),
// consulted only when the timetable data has not loaded or a
// route is not in it. When the repeater's GTFS-RT feed IS live,
// the vehicles on the street are the real vehicles at their
// real positions — the schedule by construction — and neither
// table is consulted.
//
// Why a table at all: the repeater serves GTFS-RT snapshots only
// (/v1/vehicles, /v1/trips, /v1/alerts — probed 2026-11-23; there
// is no schedule or headway endpoint, and the feed currently
// answers 503 key_not_configured). The numbers below are
// TransLink's published weekday headways, never invented:
//
//   Sources (retrieved 2026-11-23):
//   - Canada Transit Atlas route pages, which republish
//     TransLink's published GTFS (valid through 2027-01-03) as
//     average headways by daypart and direction:
//       transit.kevinnewman.ca/translink/r5
//       transit.kevinnewman.ca/translink/19
//   - Route 3: TransLink's own timetable (translink.ca route 3
//     schedule — Marine Drive Station departure board: midday
//     departures every 15 min, PM peak every ~12-13, evening
//     every ~16, last trip 1:30am), cross-checked against
//     Moovit's published ranges (weekday 12-16 min to Marine Dr
//     Station, 12-18 to Waterfront; hours 05:23-02:02 southbound,
//     first northbound departure 4:48am). The Atlas page for
//     route 3 timed out on retrieval; the daypart series below
//     is the terminus-board series, applied to both directions
//     (the two directions' published ranges overlap throughout).
//
// Dayparts (the Atlas's bands, hours of the service day):
//   early 3-6 · AM rush 6-9 · midday 9-15 · PM rush 15-19 ·
//   evening 19-24 · overnight 0-3.
// Directions: 'a' runs the sim path forward (R5/19: eastbound;
// 3: southbound), 'b' runs it back. firstMin/lastMin are minutes
// after midnight of the service day; lastMin past 1440 is an
// after-midnight last trip. Outside [firstMin, lastMin] the route
// does not run — the street is empty of its buses, as it is on
// the real street.

export const BUS_DAYPARTS = [
  { id: 'overnight', from: 0, to: 3 },
  { id: 'early', from: 3, to: 6 },
  { id: 'am-rush', from: 6, to: 9 },
  { id: 'midday', from: 9, to: 15 },
  { id: 'pm-rush', from: 15, to: 19 },
  { id: 'evening', from: 19, to: 24 },
];

// headwayMin arrays are in BUS_DAYPARTS order:
// [overnight, early, am-rush, midday, pm-rush, evening].
export const BUS_SCHEDULE = {
  source: 'TransLink published GTFS via Canada Transit Atlas (R5, 19) + TransLink route 3 timetable, retrieved 2026-11-23',
  routes: {
    R5: {
      // Hastings St RapidBus. a = to SFU (eastbound), b = to Burrard Station.
      firstMin: { a: 291, b: 298 }, // 4:51 / 4:58
      lastMin: { a: 1536, b: 1487 }, // 1:36 / 0:47
      headwayMin: {
        a: [21, 11, 6, 9, 7, 14],
        b: [21, 12, 6, 12, 7, 16],
      },
    },
    19: {
      // Kingsway, on Pender through the block. a = to Metrotown, b = to Stanley Park.
      firstMin: { a: 290, b: 305 }, // 4:50 / 5:05
      lastMin: { a: 1530, b: 1595 }, // 1:30 / 2:35
      headwayMin: {
        a: [35, 17, 9, 11, 10, 13],
        b: [26, 16, 10, 12, 11, 16],
      },
    },
    3: {
      // Main. a = to Marine Dr Station (southbound), b = to Waterfront.
      firstMin: { a: 323, b: 288 }, // 5:23 / 4:48
      lastMin: { a: 1562, b: 1530 }, // 2:02 / 1:30
      headwayMin: {
        a: [22, 18, 12, 14, 13, 16],
        b: [22, 18, 12, 14, 13, 16],
      },
    },
  },
};

export function daypartIndexAt(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  for (let i = 0; i < BUS_DAYPARTS.length; i += 1) {
    if (h >= BUS_DAYPARTS[i].from && h < BUS_DAYPARTS[i].to) return i;
  }
  return 0;
}

// The scheduled headway (minutes) for a route/direction at an
// absolute service-day time in minutes (may exceed 1440 for
// after-midnight trips of the same service day). null when the
// route is not running at that time.
export function scheduledHeadwayMin(routeId, direction, serviceMin) {
  const route = BUS_SCHEDULE.routes[routeId];
  if (!route) return null;
  if (serviceMin < route.firstMin[direction] || serviceMin > route.lastMin[direction]) return null;
  const hourFloat = (serviceMin / 60) % 24;
  return route.headwayMin[direction][daypartIndexAt(hourFloat)];
}

// The day's departure series (minutes of the service day) for a
// route/direction: first departure, then each next departure one
// scheduled headway later, walking the dayparts as they change,
// through the last departure. Deterministic — the same table
// deals the same day, every day.
export function departureSeriesMin(routeId, direction) {
  const route = BUS_SCHEDULE.routes[routeId];
  if (!route) return [];
  const out = [];
  let t = route.firstMin[direction];
  while (t <= route.lastMin[direction]) {
    out.push(t);
    const headway = scheduledHeadwayMin(routeId, direction, t);
    if (!headway) break;
    t += headway;
  }
  return out;
}
