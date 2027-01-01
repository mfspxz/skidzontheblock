// night-bus-people.js — the night bus's PEOPLE: who steps off the N-routes
// at a Hastings stop, who stands at that shelter every night, and what the
// deal must never do.
//
// WHY THIS LAYER EXISTS. The NightBus is already real in this tree:
// tools/build_bus_timetables.mjs imported all ten TransLink NightBus routes
// (N8…N35, feed 26SEP_20261120) into client/data/bus-timetables.json, and
// transit.js runs them as vehicles. What the world never had is the human
// share of a 03:22 stop: the two people who step off the N20 at Carrall, the
// one who waits there every night, and the gap they leave at the doors when
// it's raining. v1-entities deals ~474 street people, 8 service vehicles and
// 240 cars — and nobody at a bus stop, because none of the five Hastings
// stops stands inside a compiled corner zone (zoneAtAll returns null at all
// five, the same gap that made a witnessed serve geometrically impossible at
// the stall — receipts/PLAYTEST-NPC-DENSITY.md). So the night-bus people are
// dealt here, from the timetable and the map, the way the stall crowd is
// dealt in npc.js: a place-scoped layer, not a zone cast.
//
// CHANCE-DOCTRINE, unchanged: nothing is rolled. An arrival is a real
// published stop time; a person's look, name and voice come from the
// existing percyphon deal (charactergen.js through percyphon-wire.js) keyed
// by a STABLE seed; the bustle of a face comes from systems/density.js and
// from how many real NightBus directions actually serve that stop. Every
// body carries because[] naming the route, the service minute and the seed
// that dealt it.
//
// RFC-004 addendum, inherited: the persona informs outfit, voice and lines
// only. Nothing here reads a persona into hostility, faction or worth.
//
// LOOP-DRIVEN (G2), like createZoneSpawner: the host calls sync() with the
// clock, the weather, the player and the camera. sync() returns a no-op when
// the deal has not changed. draw() never deals — it walks the roster the last
// sync dealt and reports how many bodies actually put paint down, which is
// why 'dealt', 'in view', 'actually drawn' and 'interactive' are four numbers
// and not one (tools/night_bus_people_test.mjs pins that).
//
// ADAPTATIONS AT THE BOUNDARY (real field names, noted, not invented):
//   * Bodies carry npc.js's cast fields — id, type, role, faction, name,
//     named, x, y, because[] — plus the identity layer's activity/dialogueTag,
//     so stableBody() and populationBodies() in v1-entities.js wrap them
//     without change. `type` mirrors `role` (the cast's own convention).
//   * `voicePack` not `voice` (percyphon-wire's rule: cast dealers already
//     carry a spoken `voice` quote — never clobber it).
//   * `destination`/`cover` are new fields — no shipped field means "walking
//     to a named place" or "standing under this shelter". `movement.pattern`
//     reuses dealBarCrowds' 'linger' shape (pattern + anchor + leavesAtMinute).
//   * The service-day wrap is GTFS's own: a trip timed 25:39 belongs to the
//     service day that began the previous clock day, which bus-timetable.js
//     already spells out. This module's wrap minute is a dial.

import { Map } from '../map.js';
import { CROWD_MULT, NPC_SPAWN_DIALS, createZoneSpawner, weatherStateOf } from '../npc.js';
import { SHIPPED_NPCS } from '../npc-exchange.js';
import { ALL_ZONES } from '../v1-corners.js';
import { dayTypeForWeekday, previousWeekday, timetableTrips } from '../bus-timetable.js';
import { densityFactorAt } from './density.js';
import { Furniture } from './furniture.js';
import { fnv1a, presentBody, sceneEventsFor } from './percyphon-wire.js';
import TIMETABLE from '../../data/bus-timetables.json' with { type: 'json' };

export const NIGHT_BUS_PEOPLE_DIALS = Object.freeze({
  // How far the night-bus reading reaches. v1-entities.js syncs its zone
  // spawners inside CENSUS_RADIUS_PX (6,000 px); the world's five Hastings
  // stops stand 9,683 px apart at their nearest pair (Carrall ↔ Main), so a
  // 6,000 px reading would always hold exactly one stop. Widened to reach the
  // next served face — that is what makes 'dealt' and 'in view' differ.
  censusRadiusPx: 12000,
  // GTFS service day: times below this clock minute belong to the service day
  // that began the previous day (bus-timetable.js's own note).
  serviceDayWrapMinute: 180,
  // A person who stepped off is still standing at the stop this long.
  alightWindowMin: 12,
  // A regular starts waiting this many minutes before the first departure.
  waitLeadMin: 20,
  // …and stays this long after the last one.
  serviceTailMin: 10,
  alightersMax: 4,
  regularsMax: 3,
  // A face whose modelled density factor is at least this reads busy.
  busyDensityFactorAt: 1,
  // Sidewalk geometry, read the way furniture.js reads it for its own bus
  // shelters: the kerb line of the street the stop stands on, then 1.3 m off
  // it. Same numbers, so the people and the shelter agree.
  kerbStandM: 1.3,
  stridePx: 26,
  // The door box the riders must leave clear, and the reach at which a body
  // still answers the controller.
  doorKeepoutPx: 40,
  doorBandPx: 56,
  stopKeepoutPx: 40,
  boardingReachPx: 160,
  shelterReachPx: 96,
  interactiveRadiusPx: 128,
  viewPadPx: 160, // v1-entities.js drawWorld's own cull pad
  // A walk is a walk: the destination is chosen inside this radius.
  destinationRadiusPx: 1200,
  walkReachPx: 1600,
  callbackMaxChars: 90,
});

const WEEKDAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const ROSTER_NAMES = new Set(SHIPPED_NPCS.map((n) => n.name));

// The people who stand at the same shelter every night. A handful, named,
// with the role the world already draws (every role resolves to art through
// v1-entities.js's FIGURES table). No shipped roster NPC is reused (Vic,
// Ana, Doyle, Sergeant Park stay theirs) and no npc-routines.json identity is
// cloned — these are new people the night bus implies.
export const NIGHT_BUS_REGULARS = Object.freeze([
  { slug: 'mai', name: 'Mai', role: 'regular', temperament: 'waits with her back to the glass' },
  { slug: 'des', name: 'Des', role: 'regular', temperament: 'reads the same page all night' },
  { slug: 'walt', name: 'Walt', role: 'musician', temperament: 'case on the ground by his boots' },
  { slug: 'ruthanne', name: 'Ruthanne', role: 'grandmother', temperament: 'knows which bus, before it turns' },
  { slug: 'junie', name: 'Junie', role: 'student', temperament: 'misses it most nights anyway' },
]);

// A regular stands at ONE face. The roster is handed round the faces the
// imported timetable actually serves, in roster order, so a person is never
// standing at two shelters on the same night — and the face they keep does not
// move with the player, the hour or the clock day (it is read off the served
// list, not off tonight's departures). Which route they ride is still the
// timetable's, filled in per stop below.

// The short callback: the regular recognises you, because you are both here
// again. {route}/{stop}/{name} are filled from the data of the deal — the
// route the regular rides and the stop they stand at — so the line is about
// tonight without inventing a mechanic.
const CALLBACK_TEMPLATES = Object.freeze({
  mai: 'You again. {route} runs all night, {stop} is all I have.',
  des: '{route} late or you early? Sit down, {name} is not biting.',
  walt: 'Tune for the {route} driver, free with the fare.',
  ruthanne: 'Third one tonight on the {route}. You want the seat or the smoke?',
  junie: 'Missed the {route} at {stop}. I always miss the {route}.',
});

// --------------------------------------------------------------- timetable
// Match the world's five Hastings stops to the real NightBus stops in the
// imported GTFS. Matching is on street tokens, not on ids: the map names a
// stop "Carrall Street / Hastings", the feed names it
// "Eastbound W Hastings St @ Carrall St", and the only honest join is the
// cross street plus the corridor. A world stop the NightBus does not serve
// keeps an empty match list and therefore deals nobody — no invented service.
const STREET_TOKEN_DROP = new Set(['st', 'street', 'dr', 'drive', 'ave', 'avenue', 'blvd', 'rd', 'road', 'n', 's', 'e', 'w']);

function nameTokens(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter((t) => t && !STREET_TOKEN_DROP.has(t));
}

let indexCache = null;
export function nightBusStopIndex(stops = Map.busStops, data = TIMETABLE) {
  if (indexCache && indexCache.stops === stops && indexCache.data === data) return indexCache.entries;
  const entries = (stops || []).map((stop) => {
    const want = nameTokens(stop.name);
    const matches = [];
    for (const [routeId, rec] of Object.entries(data?.routes || {})) {
      if (rec?.night !== true) continue;
      for (const dir of Object.keys(rec.dirs || {})) {
        const stopsAt = rec.dirs[dir].stops || [];
        stopsAt.forEach((s, i) => {
          const have = nameTokens(s.name);
          if (!have.includes('hastings')) return;
          if (!want.every((t) => have.includes(t))) return;
          matches.push({ routeId, dir, stopIndex: i, stopName: s.name, night: true });
        });
      }
    }
    matches.sort((a, b) => (`${a.routeId}${a.dir}${a.stopIndex}` < `${b.routeId}${b.dir}${b.stopIndex}` ? -1 : 1));
    return { stopId: stop.id, stop, matches };
  });
  indexCache = { stops, data, entries };
  return entries;
}

// Service-minute arithmetic. The clock minute becomes a minute of the
// service day that owns it, and BOTH the owning day's trips and the previous
// day's trips are read, because a 02:15 arrival lives in the previous
// service day while a 04:30 arrival lives in today's.
function serviceReading(input = {}) {
  const dials = { ...NIGHT_BUS_PEOPLE_DIALS, ...(input.dials || {}) };
  const minuteOfDay = Number.isFinite(input.minuteOfDay) ? Math.floor(input.minuteOfDay) : null;
  if (minuteOfDay === null) return null;
  const weekday = Number.isInteger(input.weekday)
    ? input.weekday
    : (input.date instanceof Date && !Number.isNaN(input.date.getTime())
      ? new Date(Date.UTC(input.date.getUTCFullYear(), input.date.getUTCMonth(), input.date.getUTCDate())).getUTCDay()
      : null);
  if (weekday === null) return null;
  const wrapped = (minuteOfDay % 1440) < dials.serviceDayWrapMinute;
  const clockMinute = minuteOfDay % 1440;
  return {
    dials,
    weekday,
    clockMinute,
    // Today's service day, in a minute space where 02:15 is 1575.
    serviceMinute: wrapped ? clockMinute + 1440 : clockMinute,
    dayType: dayTypeForWeekday(wrapped ? previousWeekday(WEEKDAY_NAMES[weekday]) : WEEKDAY_NAMES[weekday]),
    prevDayType: dayTypeForWeekday(previousWeekday(WEEKDAY_NAMES[weekday])),
  };
}

// Every scheduled stop time at one world stop, in ONE minute space (today's
// service day), with the trips of the previous service day pulled back by
// 1440. Pure; the shape the arrival and service-window reads share.
function serviceTimes(stopId, input, index, reading, data = TIMETABLE) {
  const entry = index.find((e) => e.stopId === stopId);
  if (!entry || !entry.matches.length || !reading) return { entry, times: [], segments: [] };
  const times = [];
  const segments = [];
  const seen = new Set();
  for (const m of entry.matches) {
    for (const which of ['own', 'prev']) {
      const dayType = which === 'own' ? reading.dayType : reading.prevDayType;
      const shift = which === 'own' ? 0 : 1440;
      const trips = timetableTrips(data, m.routeId, m.dir, dayType);
      let first = Infinity;
      let last = -Infinity;
      for (const trip of trips) {
        const pt = (trip.pts || []).find((p) => p[0] === m.stopIndex);
        if (!pt) continue;
        const at = pt[1] - shift; // into today's service-minute space
        if (at < first) first = at;
        if (at > last) last = at;
        const key = `${m.routeId}|${m.dir}|${Math.round(at)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        times.push({
          routeId: m.routeId,
          dir: m.dir,
          routeName: data.routes[m.routeId]?.name || m.routeId,
          stopIndex: m.stopIndex,
          stopName: m.stopName,
          serviceMinute: at,
          clockMinute: ((Math.floor(at) % 1440) + 1440) % 1440,
          dayType,
          serviceDay: which,
        });
      }
      if (first <= last) segments.push({ routeId: m.routeId, dir: m.dir, dayType, serviceDay: which, first: first - shift * 0, last });
    }
  }
  times.sort((a, b) => (a.serviceMinute - b.serviceMinute) || (a.routeId < b.routeId ? -1 : 1));
  segments.sort((a, b) => a.first - b.first);
  return { entry, times, segments };
}

// The arrivals standing at this stop right now: a published stop time in the
// last `alightWindowMin` minutes. Nothing is dealt that the timetable does
// not run.
export function nightArrivalsAtStop(stopId, input = {}, index = nightBusStopIndex()) {
  const reading = serviceReading(input);
  if (!reading) return [];
  const { times } = serviceTimes(stopId, input, index, reading);
  return times
    .filter((t) => reading.serviceMinute - t.serviceMinute >= 0
      && reading.serviceMinute - t.serviceMinute <= reading.dials.alightWindowMin)
    .map((t) => ({ ...t, minutesAgo: Math.round(reading.serviceMinute - t.serviceMinute) }));
}

// Is the NightBus on this face at all right now (a regular waits through the
// band, not only at the departure)?
function inNightService(segments, reading, dials) {
  return segments.some((s) => reading.serviceMinute >= s.first - dials.waitLeadMin
    && reading.serviceMinute <= s.last + dials.serviceTailMin);
}

// ------------------------------------------------------------ sidewalk/kerb
// The kerb the bus stands against, read the way furniture.js reads it for
// its own bus shelters: the street whose span holds the stop's x, the nearer
// side to the stop, and the kerb line 1.3 m off that side.
let kerbCache = null;
export function doorForStop(stopId, stops = Map.busStops, dials = NIGHT_BUS_PEOPLE_DIALS) {
  if (!kerbCache) kerbCache = new globalThis.Map();
  if (kerbCache.has(stopId)) return kerbCache.get(stopId);
  const stop = (stops || []).find((s) => s.id === stopId);
  if (!stop) return null;
  let avenue = null;
  let best = Infinity;
  for (const street of Map.streets || []) {
    if (stop.x < street.x || stop.x >= street.x + street.width) continue;
    const d = Math.abs(stop.y - street.centerY);
    if (d < best) { best = d; avenue = street; }
  }
  if (!avenue) return null;
  const side = stop.y >= avenue.centerY ? 1 : -1;
  const kerbY = side > 0 ? avenue.y + avenue.height : avenue.y;
  const door = {
    stopId,
    x: stop.x,
    y: kerbY,
    kerbY,
    side,
    standY: kerbY + side * dials.kerbStandM * Map.pixelsPerMeter,
    street: avenue.name,
  };
  kerbCache.set(stopId, door);
  return door;
}

// The shelter dealt for this stop by systems/furniture.js — the real
// prop_bus_shelter anchor. Only a shelter standing on the stop's own kerb
// side counts as cover; where the furniture deal nudged its shelter across
// the road, the rider leans back off the kerb on their own side instead of
// being marched into traffic, and the because[] says so.
let shelterDeal = null;
function shelterFor(stopId, stop, door) {
  if (!shelterDeal) {
    shelterDeal = Furniture.dealFurniture({
      width: Map.width, height: Map.height, ppm: Map.pixelsPerMeter,
      streets: Map.streets, crossStreets: Map.crossStreets, buildings: Map.buildings,
      spawnPoints: Map.spawnPoints, busStops: Map.busStops,
      namedAlleys: Map.namedAlleys, parks: Map.parks,
      solidAt: (x, y) => Map.isSolid(Math.floor(x / Map.tileSize), Math.floor(y / Map.tileSize)),
    }).items.filter((i) => i.type === 'bus-shelter');
  }
  const item = shelterDeal.find((i) => i.stop === stopId);
  const onSide = item && (door.side > 0 ? item.y >= door.kerbY : item.y <= door.kerbY);
  if (item && onSide) {
    return {
      kind: 'bus-shelter', id: item.id, name: item.name, x: item.x, y: item.y,
      because: `cover: ${item.id} (${item.name}) — the bus-shelter furniture.js deals at this stop, ${Math.round(Math.hypot(item.x - stop.x, item.y - stop.y))} px along the sidewalk`,
    };
  }
  return {
    kind: 'kerb-lean', id: `lean:${stopId}`, name: `${stop.name} sidewalk, back off the kerb`,
    // Off the kerb AND along the sidewalk, so leaning out of the rain does not
    // put a body in the door box the riders need.
    x: stop.x + 3 * Map.pixelsPerMeter, y: door.standY + door.side * 2 * Map.pixelsPerMeter,
    because: `cover: the dealt shelter for ${stopId} stands on the far side of the kerb (or nowhere legal) — the rider leans back off the kerb on their own side, 3 m along the sidewalk, instead of crossing the Hastings lanes`,
  };
}

// A destination is a real place the world already draws: a Map.place inside a
// short walk of the stop, else the stop's own corner. Names come from the
// map's records, never from a list kept here.
function destinationFor(stop, seedKey, dials) {
  const pool = (Map.places || [])
    .filter((p) => p && p.name && Math.hypot(p.x - stop.x, p.y - stop.y) <= dials.destinationRadiusPx)
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  if (pool.length) {
    const pick = pool[fnv1a(`${seedKey}|place`) % pool.length];
    return {
      name: pick.name, kind: pick.kind || 'place', x: pick.x, y: pick.y, from: 'Map.places',
      because: `destination: ${pick.name} (${pick.kind || 'place'}) — one of ${pool.length} places on Map.places within ${dials.destinationRadiusPx} px of ${stop.name}, dealt by seed '${seedKey}' at index ${pool.indexOf(pick)}`,
    };
  }
  const park = (Map.parks || []).find((p) => p.name && Math.hypot(p.rect.x - stop.x, p.rect.y - stop.y) <= dials.destinationRadiusPx);
  if (park) {
    return { name: park.name, kind: 'park', x: park.rect.x, y: park.rect.y, from: 'Map.parks', because: `destination: ${park.name} — the nearest park ground within ${dials.destinationRadiusPx} px` };
  }
  return {
    name: stop.name, kind: 'stop', x: stop.x, y: stop.y, from: 'Map.busStops',
    because: `destination: ${stop.name} itself — no named place stands within ${dials.destinationRadiusPx} px of this stop on this map`,
  };
}

// ------------------------------------------------------------------ bodies
function inView(body, view, pad) {
  return body.x > view.x - pad && body.x < view.x + view.width + pad
    && body.y > view.y - pad && body.y < view.y + view.height + pad;
}

// A paint probe: the shipped renderers take a plain 2D context, so counting
// what a body actually rasterized means wrapping the caller's context for the
// length of one pass (the same recording trick tools/sprite_scale_test.mjs
// uses). 'actually drawn' is a measured fact about pixels, never a roster
// length.
const PAINT_METHODS = new Set(['fillRect', 'strokeRect', 'fill', 'stroke', 'fillText', 'strokeText', 'drawImage']);
function paintProbe(ctx) {
  let n = 0;
  const shim = new Proxy(ctx, {
    get(t, k) {
      const v = t[k];
      if (PAINT_METHODS.has(k)) {
        return (...args) => { n += 1; return typeof v === 'function' ? v.apply(t, args) : undefined; };
      }
      return v;
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  return { shim, count: () => n };
}

// Standalone fallback paint: the standard body of docs/RENDERER-SPEC.md §4.2
// at 32 px/m (docs/WORLD-SCALE.md) — 32 x 48 with the feet on body.y. A host
// that draws these bodies with its own renderer (v1-entities.js
// drawPopulation passes them straight through) passes `paint` to draw() and
// this never runs.
const NIGHT_BUS_COLORS = ['#f5e84a', '#aeb6b3', '#e927a9', '#7fd4a8', '#c58cff', '#f08a5d'];
function paintNightBusBody(ctx, body) {
  const color = NIGHT_BUS_COLORS[fnv1a(body.id) % NIGHT_BUS_COLORS.length];
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(body.x - 12, body.y + 6, 24, 4);
  ctx.fillStyle = '#24202a';
  ctx.fillRect(body.x - 8, body.y - 6, 7, 10);
  ctx.fillRect(body.x + 1, body.y - 6, 7, 10);
  ctx.fillStyle = color;
  ctx.fillRect(body.x - 11, body.y - 26, 22, 21);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(body.x - 8, body.y - 39, 16, 14);
  if (body.nightBusKind === 'regular') {
    ctx.fillStyle = '#e0f780';
    ctx.fillRect(body.x - 11, body.y - 26, 22, 3);
  }
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e0f780';
  ctx.fillText(body.nightBusRoute || 'N', body.x, body.y - 44);
}

// ------------------------------------------------------------------ spawner
// npc.js's own deal for the face the stop stands on. The stops themselves sit
// on open street, so the read is the nearest compiled corner zone — the same
// record the street's crowd is dealt from. Its length is the bustle input and
// its remaining share of npc.js's per-zone cap is the hard limit the night
// bus's people must fit inside: the night layer never adds a crowd on top of
// the one the street already deals.
function nearestZone(stop) {
  let best = null;
  let bestD = Infinity;
  for (const zone of ALL_ZONES) {
    if (!zone.centroid) continue;
    const d = Math.hypot(zone.centroid.x - stop.x, zone.centroid.y - stop.y);
    if (d < bestD) { bestD = d; best = zone; }
  }
  return best;
}

export function createNightBusPeople(options = {}) {
  const dials = { ...NIGHT_BUS_PEOPLE_DIALS, ...(options.dials || {}) };
  const index = nightBusStopIndex(options.stops, options.timetable);
  const spawners = new globalThis.Map();
  const greeted = new globalThis.Map(); // regularId -> times talked to (save/resume)
  let activeList = [];
  let signature = null;
  let paintedIds = new Set();
  let lastScenes = null;
  const stats = { deals: 0, presents: 0, drawPasses: 0, lastAttempted: 0, lastPainted: 0, capClips: 0 };

  // The faces the imported timetable actually serves, in a stable order that
  // does not depend on where the player stands. The regular roster is handed
  // round this list in roster order: one person, one face, every night.
  const servedStopIds = index.filter((e) => e.matches.length).map((e) => e.stopId).sort();

  function regularPoolFor(stopId) {
    if (!servedStopIds.length) return [];
    return NIGHT_BUS_REGULARS.filter((_, i) => servedStopIds[i % servedStopIds.length] === stopId);
  }

  function zoneForStop(stopId) {
    const entry = index.find((e) => e.stopId === stopId);
    return entry ? nearestZone(entry.stop) : null;
  }

  function zoneCastCount(zone, ctx) {
    if (!zone) return { count: 0, because: 'no compiled zone stands within reach of this stop' };
    let spawner = spawners.get(zone.id);
    if (!spawner) {
      spawner = createZoneSpawner({ routines: true });
      spawners.set(zone.id, spawner);
    }
    const res = spawner.sync({
      zone, hour: ctx.hour, minuteOfDay: ctx.minuteOfDay,
      weather: ctx.weather, date: ctx.date, day: ctx.day,
    });
    return {
      count: res.active.length,
      because: `zone cast: createZoneSpawner({routines:true}).sync over ${zone.id} (${zone.kind}) deals ${res.active.length} at hour ${ctx.hour}`,
    };
  }

  function dealAll(ctx) {
    const next = [];
    for (const entry of index) {
      if (!entry.matches.length) continue;
      const stop = entry.stop;
      if (Math.hypot(stop.x - ctx.player.x, stop.y - ctx.player.y) > dials.censusRadiusPx) continue;
      const door = doorForStop(entry.stopId, options.stops, dials);
      if (!door) continue;
      const { times, segments } = serviceTimes(entry.stopId, ctx.raw, index, ctx.reading, options.timetable || TIMETABLE);
      const due = times.filter((t) => ctx.reading.serviceMinute - t.serviceMinute >= 0
        && ctx.reading.serviceMinute - t.serviceMinute <= dials.alightWindowMin);
      const servedNow = inNightService(segments, ctx.reading, dials);
      if (!due.length && !servedNow) continue;

      const zone = zoneForStop(entry.stopId);
      const zoneCast = zoneCastCount(zone, ctx);
      const capTotal = Math.ceil(NPC_SPAWN_DIALS.maxPerZone * CROWD_MULT);
      const capLeft = Math.max(0, capTotal - zoneCast.count);
      if (!capLeft) stats.capClips += 1;
      const density = densityFactorAt(stop.x, stop.y, {
        hour: ctx.hour, date: ctx.date || null, nowMs: ctx.nowMs,
      });
      const busy = Boolean(density && density.factor >= dials.busyDensityFactorAt);
      const cover = shelterFor(entry.stopId, stop, door);
      const faces = entry.matches.length;

      // The regulars: the same people every night the NightBus runs this
      // face. Counted from the face's real service — how many NightBus
      // directions the imported timetable stops here — and deliberately NOT
      // from tonight's departures or this hour's density reading, so the
      // roster does not flicker minute to minute or across midnight. Who
      // stands here is the roster's own allocation (regularPoolFor), so the
      // same person never stands at two shelters on one night.
      const pool = regularPoolFor(entry.stopId);
      const regularCount = Math.min(
        pool.length,
        dials.regularsMax,
        capLeft,
        1 + Math.min(2, Math.floor(faces / 3)),
      );
      for (let k = 0; k < regularCount; k += 1) {
        const person = pool[k];
        const route = entry.matches[(fnv1a(`${entry.stopId}|regularroute|${k}`) % entry.matches.length + entry.matches.length) % entry.matches.length];
        const id = `night-bus:${entry.stopId}:regular:${person.slug}`;
        const template = CALLBACK_TEMPLATES[person.slug];
        const body = {
          id,
          nightBusKind: 'regular',
          nightBusStop: entry.stopId,
          nightBusRoute: route.routeId,
          stopName: stop.name,
          type: person.role,
          role: person.role,
          faction: null,
          name: ROSTER_NAMES.has(person.name) ? `${person.name} (${route.routeId})` : person.name,
          named: true,
          identity: false,
          activity: servedNow ? 'waiting-for-bus' : 'off-night',
          anchor: 'dialogue-street.json',
          callback: template
            .replaceAll('{route}', route.routeId)
            .replaceAll('{stop}', stop.name)
            .replaceAll('{name}', person.name),
          callbackBecause: [`callback: the ${person.slug} template, filled with the route (${route.routeId}) and stop (${stop.name}) the timetable deals to this face — the regular recognises you because you are both here again`],
          x: 0, y: 0,
          cover,
          movement: { pattern: 'linger', anchor: 'shelter', leavesAtMinute: null, sharedWith: regularCount },
          because: [
            `night-bus regular ${person.slug} at ${stop.name}: ${faces} NightBus directions serve this stop on the ${ctx.reading.dayType} timetable, so ${regularCount} of the roster's ${pool.length} regulars allocated to this face stand here (the roster is handed round the ${servedStopIds.length} faces the timetable serves) — the count follows the service, not tonight's departures`,
            `standing every night the NightBus runs this face (service window from the imported GTFS); the face's modelled density factor reads ${density ? density.factor.toFixed(2) : 'n/a'} at this hour`,
            cover.because,
            `cap: npc.js's real per-zone cap is ${capTotal} (maxPerZone ${NPC_SPAWN_DIALS.maxPerZone} × CROWD_MULT ${CROWD_MULT}); the street's own cast takes ${zoneCast.count}, leaving ${capLeft} for the night bus's people`,
          ],
        };
        // Attire, voice and lines come from the existing percyphon caches.
        // A regular's seed is the PERSON, not the night: the same coat, the
        // same voice, every night — that is what makes them recognisable.
        presentBody(body, { daySeed: `regular|${person.slug}`, hour: ctx.hour, zoneId: zone ? zone.id : null });
        stats.presents += 1;
        // Stand along the shelter line, out of the door box.
        const dx = signOf(`${id}|dx`) * (dials.doorKeepoutPx + k * dials.stridePx);
        body.x = Math.round(cover.x + dx * 0.4);
        body.y = Math.round(cover.y + (cover.kind === 'bus-shelter' ? 6 : 0));
        next.push(body);
      }

      // The alighters: one or two people off each bus that stopped here in
      // the last few minutes, walking to a named place.
      const perArrival = due.map((a) => 1 + (fnv1a(`${entry.stopId}|alight|${a.routeId}|${a.dir}|${a.clockMinute}`) % 2));
      let wanted = perArrival.reduce((s, n) => s + n, 0) + (busy ? 1 : 0);
      const room = Math.max(0, capLeft - regularCount);
      const take = Math.max(0, Math.min(dials.alightersMax, wanted, room));
      if (wanted > take) stats.capClips += 1;
      let slot = 0;
      for (let ai = 0; ai < due.length && slot < take; ai += 1) {
        const a = due[ai];
        for (let k = 0; k < perArrival[ai] && slot < take; k += 1, slot += 1) {
          const id = `night-bus:${entry.stopId}:alight:${a.routeId}${a.dir}:${Math.floor(a.clockMinute)}:${k}`;
          const seedKey = `${id}|${ctx.daySeed}`;
          const destination = destinationFor(stop, id, dials);
          const body = {
            id,
            nightBusKind: 'alighter',
            nightBusStop: entry.stopId,
            nightBusRoute: a.routeId,
            stopName: stop.name,
            type: 'regular',
            role: 'regular',
            faction: null,
            name: '',
            named: false,
            identity: false,
            activity: 'walking-to-destination',
            arrivedOn: {
              routeId: a.routeId, routeName: a.routeName, dir: a.dir,
              stopName: a.stopName, serviceMinute: a.serviceMinute,
              clockMinute: a.clockMinute, dayType: a.dayType,
            },
            destination,
            walkingTo: { x: destination.x, y: destination.y },
            cover,
            x: 0, y: 0,
            movement: {
              pattern: 'walk-to-destination',
              anchor: 'stop',
              destinationName: destination.name,
              leavesAtMinute: (Math.floor(a.clockMinute) + dials.alightWindowMin) % 1440,
            },
            because: [
              `stepped off the ${a.routeId} (${a.routeName}) at ${a.stopName}: published stop time ${a.serviceMinute.toFixed(1)} in the ${a.dayType} service day, ${Math.round(ctx.reading.serviceMinute - a.serviceMinute)} min ago — imported TransLink GTFS, feed ${TIMETABLE.meta?.feedVersion}`,
              destination.because,
              zoneCast.because,
              cover.because,
            ],
          };
          // A transient body is dressed by the night it stands on: different
          // people, different nights, same finite bags.
          presentBody(body, { daySeed: ctx.daySeed, hour: ctx.hour, zoneId: zone ? zone.id : null });
          stats.presents += 1;
          if (ROSTER_NAMES.has(body.residentName)) body.name = `${body.residentName} (${a.routeId})`;
          else body.name = body.residentName || `Night Bus Passenger ${slot + 1}`;
          const dx = signOf(`${id}|dx`) * (dials.doorKeepoutPx + slot * dials.stridePx);
          body.x = Math.round(stop.x + dx);
          body.y = Math.round(door.standY);
          next.push(body);
        }
      }
    }
    return next;
  }

  // ±1 from a dealt hash — which side of the door a body steps to.
  function signOf(key) {
    return fnv1a(`${key}|sign`) % 2 ? 1 : -1;
  }

  function contextOf(input) {
    const minuteOfDay = Number.isFinite(input.minuteOfDay)
      ? Math.floor(input.minuteOfDay)
      : (Number.isFinite(input.hour) ? Math.floor(input.hour) * 60 : null);
    const reading = minuteOfDay === null ? null : serviceReading({ ...input, minuteOfDay });
    const daySeed = input.day !== undefined ? `day-${input.day}`
      : (input.date instanceof Date && !Number.isNaN(input.date.getTime()) ? `date-${input.date.toISOString().slice(0, 10)}` : 'day-1');
    return {
      raw: input,
      reading,
      minuteOfDay,
      hour: minuteOfDay === null ? 0 : Math.floor((((minuteOfDay % 1440) + 1440) % 1440) / 60),
      weekday: reading ? reading.weekday : null,
      daySeed,
      date: input.date || null,
      // The density model reads a wall clock (systems/density.js). Pin it to
      // the date the host passed so the same minute and the same date always
      // deal the same people — a run must be reproducible, not time-sensitive.
      nowMs: Number.isFinite(input.nowMs) ? input.nowMs
        : (input.date instanceof Date && !Number.isNaN(input.date.getTime()) ? input.date.getTime() : undefined),
      weather: input.weather,
      raining: Boolean(weatherStateOf(input.weather)?.raining),
      player: input.player || { x: Map.spawnPoints[0].x, y: Map.spawnPoints[0].y },
      view: input.view || Map.camera,
    };
  }

  function sync(input = {}) {
    const ctx = contextOf(input);
    if (!ctx.reading) {
      activeList = [];
      signature = null;
      return { spawned: [], despawned: [], active: [], arrivals: [], counts: counts(ctx.view, ctx.player) };
    }
    const next = dealAll(ctx);
    // The day's scene bag, read through the shipped wire: the night the
    // encounters were dealt for rides along on the roster. Presentation
    // only — nothing in this module reads a scene into mechanics (RFC-004).
    lastScenes = sceneEventsFor(ctx.daySeed);
    const sig = JSON.stringify({
      r: ctx.raining ? 'rain' : 'clear',
      d: ctx.daySeed,
      bodies: next.map((b) => [b.id, b.x, b.y, b.activity]),
    });
    const despawned = activeList;
    if (sig === signature) {
      return { spawned: [], despawned: [], active: [...activeList], arrivals: [], counts: counts(ctx.view, ctx.player), scenes: lastScenes };
    }
    // Rain is a LAYER over the deal, exactly like npc.js's U-035 weather
    // override: the same people, moved, never a re-deal. Positions are
    // rewritten here, once per change, never in the draw path.
    if (ctx.raining) {
      for (const body of next) {
        const dryX = body.x;
        const dryY = body.y;
        const dx = signOf(`${body.id}|wet`) * (6 + (fnv1a(`${body.id}|wetring`) % 26));
        body.x = Math.round(body.cover.x + dx);
        body.y = Math.round(body.cover.y + 4 + (fnv1a(`${body.id}|wetrow`) % 10));
        body.stoodUnder = { name: body.cover.name, kind: body.cover.kind, id: body.cover.id };
        body.weatherOverride = {
          action: 'took-cover', from: { x: dryX, y: dryY },
          because: [`rain: ${body.name} shifts from (${dryX}, ${dryY}) under ${body.cover.name} and leaves the doors at ${body.stopName} clear — a layer over the deal, not a new deal`],
        };
      }
    }
    for (const body of next) {
      const met = greeted.get(body.id);
      if (met) {
        body.greetedCount = met.count;
        if (met.count > 0) body.callbackAgain = `${body.callback} — ${met.count} nights running now.`;
      }
    }
    activeList = next;
    signature = sig;
    stats.deals += 1;
    return {
      spawned: next, despawned, active: [...next],
      arrivals: next.filter((b) => b.nightBusKind === 'alighter').map((b) => `${b.nightBusRoute}@${b.arrivedOn.clockMinute}`),
      counts: counts(ctx.view, ctx.player),
      scenes: lastScenes,
    };
  }

  function bodiesInView(view = Map.camera) {
    return activeList.filter((b) => inView(b, view, dials.viewPadPx));
  }

  function interactiveWith(player, list = activeList) {
    if (!player) return [];
    return list.filter((b) => Math.hypot(b.x - player.x, b.y - player.y) <= dials.interactiveRadiusPx && promptFor(b));
  }

  // The four numbers, separately: what the deal stands, what the camera
  // covers, what the last paint pass actually rasterized, and what the
  // controller can reach from where the player is standing.
  function counts(view = Map.camera, player = null) {
    const inViewList = bodiesInView(view);
    return {
      dealt: activeList.length,
      inView: inViewList.length,
      drawn: inViewList.filter((b) => paintedIds.has(b.id)).length,
      interactive: interactiveWith(player).length,
    };
  }

  // Draw the roster the last sync dealt. NO deal runs in here — the bodies
  // and their positions already exist; this walks them, hands each to the
  // painter and counts the ones that put paint down.
  function draw(ctx, opts = {}) {
    const view = opts.view || Map.camera;
    const list = opts.bodies || activeList;
    const paint = opts.paint || paintNightBusBody;
    const probe = paintProbe(ctx);
    let attempted = 0;
    let painted = 0;
    const ids = [];
    for (const body of list) {
      if (!inView(body, view, dials.viewPadPx)) continue;
      attempted += 1;
      const before = probe.count();
      paint(probe.shim, body);
      if (probe.count() > before) { painted += 1; ids.push(body.id); }
    }
    stats.drawPasses += 1;
    stats.lastAttempted = attempted;
    stats.lastPainted = painted;
    // A single-body probe (a test measuring one figure at a time) must not
    // rewrite what the full pass reported.
    if (!opts.bodies) paintedIds = new Set(ids);
    return { attempted, painted };
  }

  function promptFor(body) {
    if (!body) return '';
    if (body.nightBusKind === 'alighter') {
      return `E ask ${body.name} where the ${body.nightBusRoute} dropped them (${body.destination.name})`;
    }
    return `E talk to ${body.name} — ${body.nightBusRoute} regular at ${body.stopName}`;
  }

  // The loop's talk path calls this after a conversation, so a regular can
  // hold a grudge across a save. Counts only — identity is dealt, never kept.
  function noteGreeted(bodyId, nowMinute = 0) {
    const prev = greeted.get(bodyId) || { count: 0, firstMinute: nowMinute };
    greeted.set(bodyId, { count: prev.count + 1, firstMinute: prev.firstMinute });
  }

  function saveState() {
    return {
      version: 1,
      greeted: [...greeted.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([id, s]) => ({ id, count: s.count, firstMinute: s.firstMinute })),
    };
  }

  function loadState(state) {
    greeted.clear();
    for (const row of (state && Array.isArray(state.greeted) ? state.greeted : [])) {
      if (row && typeof row.id === 'string') greeted.set(row.id, { count: Number(row.count) || 0, firstMinute: Number(row.firstMinute) || 0 });
    }
    return api;
  }

  const api = {
    dials,
    stats,
    sync,
    active: () => [...activeList],
    bodiesInView,
    counts,
    draw,
    promptFor,
    noteGreeted,
    scenes: () => lastScenes,
    zoneForStop,
    doorFor: (stopId) => doorForStop(stopId, options.stops, dials),
    interactiveWith,
    saveState,
    loadState,
    index,
  };
  return api;
}
