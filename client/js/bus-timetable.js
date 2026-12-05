// bus-timetable.js — WO-1: the real timetable, as data.
//
// The data of record is client/data/bus-timetables.json, imported
// from TransLink's published static GTFS by
// tools/build_bus_timetables.mjs (feed 26SEP_20261120, the cycle
// that began September 7, 2026): all ten NightBus routes, every
// day route serving a stop inside the mapped world, route
// geometry, and the service calendars reduced to the feed's three
// regular day types (weekday = Mon-Fri service, saturday, sunday).
// This module is the pure read side: day-type arithmetic and
// per-route/direction/day-type trip lookup. transit.js deals the
// trips; nothing here invents a time.

export const DAY_TYPES = ['weekday', 'saturday', 'sunday'];
const WEEKDAY_CYCLE = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

// GTFS service days: a trip timed 25:39 belongs to the service
// day that began the previous clock day. The sim asks for the
// day types of "today's" service day and yesterday's; weekday
// names (from the real Vancouver clock) map to day types here.
export function dayTypeForWeekday(weekday) {
  if (weekday === 'saturday') return 'saturday';
  if (weekday === 'sunday') return 'sunday';
  return 'weekday';
}

export function previousWeekday(weekday) {
  const i = WEEKDAY_CYCLE.indexOf(weekday);
  if (i < 0) return null;
  return WEEKDAY_CYCLE[(i + WEEKDAY_CYCLE.length - 1) % WEEKDAY_CYCLE.length];
}

// The Vancouver weekday name for an epoch-ms instant, matching
// weather.js's world clock (America/Vancouver, always).
const vanWeekdayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Vancouver', weekday: 'long' });
export function vancouverWeekday(nowMs = Date.now()) {
  return vanWeekdayFormat.format(new Date(nowMs)).toLowerCase();
}

export function timetableRoute(data, routeId) {
  return data?.routes?.[routeId] || null;
}

// Trips for one route / sim direction / day type:
// [{ dep, end, pts: [[stopIndex, arrMin, depMin], ...] }] with
// times in service-day minutes (may exceed 1440). The direction
// record's stops array resolves stopIndex -> { id, name, lat, lon }.
export function timetableTrips(data, routeId, simDir, dayType) {
  const dir = timetableRoute(data, routeId)?.dirs?.[simDir];
  if (!dir) return [];
  return dir.trips?.[dayType] || [];
}

export function timetableStops(data, routeId, simDir) {
  return timetableRoute(data, routeId)?.dirs?.[simDir]?.stops || [];
}

// Origin departure series (service-day minutes) for a day type.
export function timetableSeries(data, routeId, simDir, dayType) {
  return timetableRoute(data, routeId)?.dirs?.[simDir]?.series?.[dayType] || [];
}
