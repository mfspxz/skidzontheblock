// trainyards.js — TRAIN YARDS + TRAINS (WO-6). The rail
// corridor and the yards as data + rules, NOT wired: no map,
// no loop, no draw. Integration (a later lane) decides how
// the corridor lands on the ground and in collision; this
// module is the geometry, the standing stock, the props, the
// dealt freight schedule, and the track rules, all testable
// headless (tools/trainyards_test.mjs).
//
// GEOGRAPHY IS REAL, PROVENANCE IS PRINTED. The estate holds
// no rail GIS extract (workspace search 2026-11-24: none), so
// every record in client/data/train-yards.json carries its
// provenance: 'estate' (compiled from repo data — port.js's
// rail strip, DTES_DATA's Alexander & Railway and West
// Waterfront Road places), 'published' (station coordinates),
// 'authored' (placed from published knowledge of the real
// yards; approximate and labelled), 'fictionalized' (consist
// make-up). Where two estate sources disagree (the port strip
// vs the Alexander & Railway place, ~44 m apart in Gastown),
// the data says which one the line follows, and where. What
// is not known is not drawn: the yards continue south past
// the world edge and no tracks are claimed off-frame.
//
// TRAINS MOSTLY SIT THERE (WO-6's own words). The standing
// stock is records on sidings and yard tracks. Freight
// MOVEMENT is a dealt schedule: fictional movements on the
// real geometry, seeded by date through the estate's
// mulberry32 (sleep.js createSeededRng — the port's doctrine:
// same date = same deal), and the data labels it in plain
// words: DEALT, NOT LIVE. Freight railways publish no public
// timetable; nothing here pretends to be one.
//
// SPRAY PAINT (WO-6 acceptance seam). applyTag() appends a
// tag record to a car's own record. The record IS the state:
// a tag dealt onto a car is still on the car when the yard
// state is read back, which is the whole acceptance — tag a
// car, leave, return, the tag is there. Persisting the yard
// state to the save is integration's wiring; this module
// never reaches for storage.
//
// TRACK RULES (this lane's call, documented — the brief
// asked for the decision in writing):
//   BALLAST is ground. Crossable on foot anywhere, at
//   BALLAST_SPEED_FACTOR (loose gravel and ties are slow
//   walking). Never solid.
//   THE RAIL CORRIDOR (the gauge band, ±RAIL_HALF_WIDTH_M of
//   a centreline) is crossable on foot when the line is
//   EMPTY — people cross tracks — and never rideable: no
//   wheels in the gauge band, occupied or not.
//   A CONSIST IS A WALL. Wherever rolling stock stands, and
//   wherever a dealt movement's consist currently is, the
//   corridor is SOLID (isSolidAt). A train at speed is not
//   a crossing opportunity; the rule that makes rails "solid
//   at speed" is occupancy, and occupancy is computed from
//   the same dealt schedule that moves the trains — no
//   second source of truth.
//   THE CUT is a trench: the Grandview Cut's ballast is its
//   floor; the walls are a prop record, and getting out of
//   the trench is the map's problem, not the corridor's.

import TRAIN_YARDS_DATA from '../../data/train-yards.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import { createSeededRng } from '../sleep.js';

export const TRAIN_YARDS = TRAIN_YARDS_DATA;

// --- projection (map.js's own math, from the same meta) -----------------
const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }
export function project(lat, lon) { return { x: projectLon(lon), y: projectLat(lat) }; }

// --- dials (config, not constants — G3) ----------------------------------
export const TRAIN_DIALS = {
  railHalfWidthM: 0.9,      // the gauge band: 1.435 m gauge + clearance
  consistHalfWidthM: 1.6,   // a car's body is ~3 m wide; occupancy band
  ballastSpeedFactor: 0.75, // on foot over gravel + ties
};

// The track rules, as data, so a caller (and the test) reads
// the same decision this header prints.
export const TRACK_RULES = {
  ballast: { walkable: true, rideable: true, speedFactor: TRAIN_DIALS.ballastSpeedFactor, solid: false },
  rail: { walkable: true, rideable: false, solidWhenOccupied: true },
  occupied: { solid: true },
  note: 'Ballast is crossable ground at ballastSpeedFactor. The rail corridor is crossable on foot only while unoccupied and never rideable. Standing stock and a dealt movement\'s current position are solid: a train at speed is a wall.',
};

// --- compile ---------------------------------------------------------------
// Lat/lon polylines -> px geometry with arc length in metres.
// A compiled track: { ...record, points: [{x,y}], cumM: [m at
// each point], lengthM }. Positions along a track are metres
// from its first point ("s"), the same measure stock offsets
// and movement envelopes use.
export function compileYards(data = TRAIN_YARDS_DATA) {
  const tracks = new Map();
  for (const rec of data.tracks) {
    const points = rec.points.map(([lat, lon]) => project(lat, lon));
    const cumM = [0];
    for (let i = 1; i < points.length; i += 1) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      cumM.push(cumM[i - 1] + Math.hypot(dx, dy) / PIXELS_PER_METER);
    }
    tracks.set(rec.id, { ...rec, points, cumM, lengthM: cumM[cumM.length - 1] });
  }
  const stock = data.stock.map((car) => {
    const track = tracks.get(car.track);
    const at = track ? pointAtS(track, car.offsetM + car.lengthM / 2) : null;
    return { ...car, tags: [...(car.tags || [])], x: at ? at.x : null, y: at ? at.y : null, angle: at ? at.angle : 0 };
  });
  const props = data.props.map((p) => ({ ...p, ...project(p.lat, p.lon) }));
  const yards = new Map(data.yards.map((y) => [y.id, { ...y, anchorPx: project(y.anchor.lat, y.anchor.lon) }]));
  return { data, tracks, stock, props, yards };
}

// The point at arc length s (metres) along a compiled track,
// clamped to the track's ends, with the segment's heading.
export function pointAtS(track, sM) {
  const s = Math.max(0, Math.min(track.lengthM, sM));
  let i = 1;
  while (i < track.cumM.length - 1 && track.cumM[i] < s) i += 1;
  const segLen = track.cumM[i] - track.cumM[i - 1];
  const f = segLen > 0 ? (s - track.cumM[i - 1]) / segLen : 0;
  const a = track.points[i - 1];
  const b = track.points[i];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

// The nearest point on a track to a world point: arc length,
// perpendicular distance in metres, and the point itself.
export function nearestOnTrack(track, x, y) {
  let best = null;
  for (let i = 1; i < track.points.length; i += 1) {
    const a = track.points[i - 1];
    const b = track.points[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len2)) : 0;
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    const distPx = Math.hypot(x - px, y - py);
    if (!best || distPx < best.distPx) {
      best = { sM: (track.cumM[i - 1] + Math.sqrt(len2) * t / PIXELS_PER_METER), distM: distPx / PIXELS_PER_METER, distPx, x: px, y: py };
    }
  }
  return best;
}

// --- ground classification ---------------------------------------------------
// What is under a world point: 'rail' inside a gauge band,
// 'ballast' inside a track's ballast apron, else 'off'. The
// nearest track wins; yards' overlapping aprons resolve to
// the closest centreline, which is the track you'd trip on.
export function classifyGround(compiled, x, y) {
  let best = null;
  for (const track of compiled.tracks.values()) {
    const near = nearestOnTrack(track, x, y);
    if (!near) continue;
    if (!best || near.distM < best.near.distM) best = { track, near };
  }
  if (!best) return { surface: 'off', trackId: null, distM: Infinity, sM: null };
  const { track, near } = best;
  if (near.distM <= TRAIN_DIALS.railHalfWidthM) {
    return { surface: 'rail', trackId: track.id, distM: near.distM, sM: near.sM };
  }
  if (near.distM <= track.ballastHalfWidthM) {
    return { surface: 'ballast', trackId: track.id, distM: near.distM, sM: near.sM };
  }
  return { surface: 'off', trackId: null, distM: near.distM, sM: near.sM };
}

// --- the dealt schedule ------------------------------------------------------
// Fictional movements on the real geometry, dealt from the
// date through the estate's seeded RNG. Deterministic: the
// same date deals the same day, byte for byte (proven in
// the test). NOT live data — see meta.scheduleProvenance.
export function dealSchedule(dateStr, data = TRAIN_YARDS_DATA) {
  const rng = createSeededRng(`${data.schedule.seedPrefix}${dateStr}`);
  const movements = [];
  for (const tpl of data.schedule.templates) {
    for (let i = 0; i < tpl.count; i += 1) {
      const win = tpl.windowsMin[i % tpl.windowsMin.length];
      const departMin = win[0] + rng() * (win[1] - win[0]);
      const speedMps = tpl.speedMps[0] + rng() * (tpl.speedMps[1] - tpl.speedMps[0]);
      let consistLenM;
      if (tpl.consist.fixedM) {
        consistLenM = tpl.consist.fixedM;
      } else {
        const cars = Math.round(tpl.consist.cars[0] + rng() * (tpl.consist.cars[1] - tpl.consist.cars[0]));
        consistLenM = tpl.consist.locoM + cars * tpl.consist.carM;
      }
      const dir = tpl.dirMode === 'alternate' ? (i % 2 === 0 ? 1 : -1) : 1;
      movements.push({
        id: `${tpl.id}-${i + 1}`,
        templateId: tpl.id,
        trackId: tpl.track,
        dir,
        departMin,
        speedMps,
        consistLenM,
        arcWindowM: tpl.arcWindowM ? [...tpl.arcWindowM] : null,
        provenance: 'dealt — fictional movement, seeded; not live data',
      });
    }
  }
  return movements;
}

// A movement's occupied arc interval at a minute of the day,
// or null when the movement is not on the road then. The
// consist travels its arc window (default: the whole track);
// the head leads, the consist trails by consistLenM.
export function movementEnvelope(compiled, movement, minuteOfDay) {
  const track = compiled.tracks.get(movement.trackId);
  if (!track) return null;
  const [w0, w1] = movement.arcWindowM || [0, track.lengthM];
  const spanM = w1 - w0;
  const elapsedS = (minuteOfDay - movement.departMin) * 60;
  if (elapsedS < 0) return null;
  const travelledM = movement.speedMps * elapsedS;
  if (travelledM - movement.consistLenM > spanM) return null; // fully arrived
  const startS = movement.dir > 0 ? w0 : w1;
  const headS = startS + movement.dir * travelledM;
  const tailS = headS - movement.dir * movement.consistLenM;
  return {
    movementId: movement.id,
    trackId: movement.trackId,
    s0: Math.min(headS, tailS),
    s1: Math.max(headS, tailS),
    headS,
    speedMps: movement.speedMps,
    source: 'movement',
  };
}

// Everything solid-shaped on the corridor at a minute: every
// standing car's envelope (always) plus every active dealt
// movement's envelope.
export function occupancyAt(compiled, movements, minuteOfDay) {
  const out = [];
  for (const car of compiled.stock) {
    out.push({ id: car.id, trackId: car.track, s0: car.offsetM, s1: car.offsetM + car.lengthM, source: 'standing' });
  }
  for (const mv of movements || []) {
    const env = movementEnvelope(compiled, mv, minuteOfDay);
    if (env) out.push({ id: mv.id, trackId: env.trackId, s0: env.s0, s1: env.s1, source: 'movement' });
  }
  return out;
}

// The wall test: is this world point inside a consist right
// now? Standing stock always; a dealt movement only while
// its envelope covers the point. An empty line is crossable
// (TRACK_RULES) — this returns false there by design.
export function isSolidAt(compiled, movements, minuteOfDay, x, y) {
  const occ = occupancyAt(compiled, movements, minuteOfDay);
  for (const o of occ) {
    const track = compiled.tracks.get(o.trackId);
    if (!track) continue;
    const near = nearestOnTrack(track, x, y);
    if (near && near.distM <= TRAIN_DIALS.consistHalfWidthM && near.sM >= o.s0 && near.sM <= o.s1) {
      return { solid: true, by: o.id, source: o.source, trackId: o.trackId };
    }
  }
  return { solid: false, by: null, source: null, trackId: null };
}

// --- spray paint -------------------------------------------------------------
// WO-6's acceptance seam: a tag dealt onto a car lives on the
// car's own record. Returns the car, or null for a car that
// does not exist (a tag on nothing is not silently kept).
export function applyTag(compiled, carId, tag) {
  const car = compiled.stock.find((c) => c.id === carId);
  if (!car) return null;
  car.tags.push({
    text: String(tag.text || ''),
    colour: tag.colour || null,
    minute: Number.isFinite(tag.minute) ? tag.minute : null,
  });
  return car;
}

export function carById(compiled, carId) {
  return compiled.stock.find((c) => c.id === carId) || null;
}
