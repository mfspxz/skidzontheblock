// The Waterfront + SeaBus (WO-2 extension; WO-7 owns the ride).
//
// The shore west of the port: Granville → Cambie along Burrard
// Inlet, Waterfront Station on its real GTFS coordinates, and
// the SeaBus crossing to Lonsdale Quay on the REAL published
// timetable — client/data/waterfront.json is extracted from the
// same TransLink static GTFS feed as WO-1's bus tables (feed
// 26SEP_20261120, cycle 2026-09-07..2027-01-03) by
// tools/build_waterfront.mjs. Nothing here is a hand list:
// departures, terminal coordinates, crossing time (12 minutes,
// every sailing in the feed) and both crossing shapes are the
// feed's own. Exception-service trips are counted in the data,
// never dealt (the WO-1 rule).
//
// PROVENANCE, per point: 'feed' = a GTFS stop/shape coordinate;
// 'estate' = already compiled in the twin (PORT_GEO / PORT_DIALS);
// 'derived' = computed from feed/estate anchors and labelled;
// UNKNOWN stays UNKNOWN — the Helijet base is in NO estate geo
// source and is therefore NOT placed (see the data's meta), and
// the true Coal Harbour shoreline curve west of the terminal is
// not in estate data either: the extension waterline runs
// through the feed-verified terminal points and joins the port
// band's waterline at Cambie, with the Granville foot held at
// the terminal's waterline latitude and marked 'derived'.
//
// Waterfront Station's Disney-castle dressing, the ride itself
// and the death at the end of it are WO-7's order — this module
// supplies the station, the track and the timetable it rides
// on, plus WO-7's message verbatim as data (WO7_DEATH_MESSAGE).
//
// NOT WIRED: map.js/main.js do not import this yet (WO-2 lane
// discipline — wiring is a later integration). Dials live in
// WATERFRONT_DIALS, stated in metres and resolved through M()
// so a rescale cannot shrink them silently (the port lesson).

import WF_DATA from '../../data/waterfront.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import { createSeededRng } from '../sleep.js';

// --- projection (map.js's own math, from the same meta) -----------------
const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }
const M = (metres) => Math.round(metres * PIXELS_PER_METER);

export const WATERFRONT_DIALS = {
  promenadeDepthM: 25,      // walkable shore band south of the waterline
  stationApronWidthM: 110,  // the station/terminal apron, centred between the feed station point and the berths
  stationApronDepthM: 60,
  lonsdaleApronWidthM: 70,  // the far landing: a pier apron, not North Shore ground
  lonsdaleApronDepthM: 35,
  freighterLaneLat: 49.2920, // derived: the crossing shape's mid-inlet band
  tugLaneLat: 49.2905,       // derived: inside the shape's northern reach
  anchoredMin: 1, anchoredMax: 3, // dealt per date, like the port field
};

// --- the waterline ---------------------------------------------------------
// West → east, [lon, lat, provenance]. East of Cambie the port
// band (PORT_GEO, PORT_DIALS.shoreLat 49.28430) already owns the
// shore; this polyline is the extension that joins it.
export const WATERLINE = [
  [-123.12072, 49.28610, 'derived'], // Granville foot — held at the terminal waterline latitude; real curve UNKNOWN
  [-123.11421, 49.28614, 'feed'],    // between the two Waterfront SeaBus platform points
  [-123.11131, 49.28606, 'feed'],    // Waterfront SeaBus terminal (GTFS stop 8035)
  [-123.10984, 49.28430, 'estate'],  // Cambie — PORT_DIALS.shoreLat, where PORT_GEO takes over
];
const WATERLINE_PX = WATERLINE.map(([lon, lat, prov]) => ({ x: projectLon(lon), y: projectLat(lat), lon, lat, prov }));
const PORT_SHORE_Y = Math.round(projectLat(49.28430)); // PORT_DIALS.shoreLat, restated from the same meta
const EXT_WEST_X = WATERLINE_PX[0].x;
const CAMBIE_X = WATERLINE_PX[WATERLINE_PX.length - 1].x;

// The waterline's y at a world x: polyline interpolation across
// the extension; the port band's flat waterline east of Cambie;
// the extension's west end held west of Granville.
export function waterlineYAt(x) {
  if (x <= EXT_WEST_X) return WATERLINE_PX[0].y;
  for (let i = 1; i < WATERLINE_PX.length; i += 1) {
    const a = WATERLINE_PX[i - 1]; const b = WATERLINE_PX[i];
    if (x <= b.x) return a.y + (b.y - a.y) * ((x - a.x) / (b.x - a.x));
  }
  return PORT_SHORE_Y;
}

// Water is north of the waterline, from the extension's west
// edge to the world's east edge. (West of Granville and the
// North Shore mainland are outside the compiled shore — the
// Lonsdale apron below is a landing in that water, not ground.)
export function isWaterPoint(x, y) {
  return x >= EXT_WEST_X && y < waterlineYAt(x);
}

// The walkable shore: the promenade band directly south of the
// waterline, Granville → the port's own promenade (which begins
// at Cambie in PORT_GEO — same depth, continuous ground).
export function isPromenadePoint(x, y) {
  if (x < EXT_WEST_X) return false;
  const wl = waterlineYAt(x);
  return y >= wl && y <= wl + M(WATERFRONT_DIALS.promenadeDepthM);
}

// --- the terminals -----------------------------------------------------------
function terminalPx(stop) { return { ...stop, x: Math.round(projectLon(stop.lon)), y: Math.round(projectLat(stop.lat)) }; }

const WF = WF_DATA.terminals.waterfront;
const LQ = WF_DATA.terminals.lonsdale;
const wfTermMid = {
  lat: (WF.northboundDeparture.lat + WF.southboundArrival.lat) / 2,
  lon: (WF.northboundDeparture.lon + WF.southboundArrival.lon) / 2,
};
// The apron centres between the station point and the berth
// midpoint: the real building stands ~45 m south of its berths,
// and the apron has to hold both.
const wfApronMid = {
  lat: (WF.station.lat + wfTermMid.lat) / 2,
  lon: (WF.station.lon + wfTermMid.lon) / 2,
};
const lqTermMid = {
  lat: (LQ.northboundArrival.lat + LQ.southboundDeparture.lat) / 2,
  lon: (LQ.northboundArrival.lon + LQ.southboundDeparture.lon) / 2,
};

function apronAround(lat, lon, widthM, depthM) {
  const cx = projectLon(lon); const cy = projectLat(lat);
  return {
    x: Math.round(cx - M(widthM) / 2), y: Math.round(cy - M(depthM) / 2),
    width: M(widthM), height: M(depthM),
  };
}

export const WATERFRONT_STATION = {
  name: 'Waterfront Station',
  provenance: 'feed', // GTFS station stop 12034 + SeaBus platform stops 8035/8038
  station: terminalPx(WF.station),
  northboundDeparture: terminalPx(WF.northboundDeparture),
  southboundArrival: terminalPx(WF.southboundArrival),
  // The apron stands on the shore at the terminal: its north
  // half reaches over the waterline as the pier the SeaBus
  // berths at — which is why the station can stand where the
  // un-extended twin only had water.
  apron: apronAround(wfApronMid.lat, wfApronMid.lon, WATERFRONT_DIALS.stationApronWidthM, WATERFRONT_DIALS.stationApronDepthM),
  // WO-7 dresses this as the Disney castle. That is art, not
  // geography; the geography is the feed's.
  wo7Dressing: 'castle (WO-7 art order — not geography, not built here)',
};

export const LONSDALE_TERMINAL = {
  name: 'Lonsdale Quay',
  provenance: 'feed', // GTFS station stop 99958 + stops 8036/8037
  station: terminalPx(LQ.station),
  northboundArrival: terminalPx(LQ.northboundArrival),
  southboundDeparture: terminalPx(LQ.southboundDeparture),
  apron: apronAround(lqTermMid.lat, lqTermMid.lon, WATERFRONT_DIALS.lonsdaleApronWidthM, WATERFRONT_DIALS.lonsdaleApronDepthM),
  // The apron is a landing, not a neighbourhood: North Shore
  // ground is not compiled (off-map, WO-7). Everything around
  // it stays water in this module's answers.
};

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height; }

// Walkable waterfront ground this module vouches for: the
// promenade band, the station apron, the Lonsdale landing.
// A point can be walkable AND over the waterline (the pier
// aprons) — solidity for the wiring lane is: water UNLESS
// walkable here or in PORT_GEO.
export function isWalkableShore(x, y) {
  return isPromenadePoint(x, y)
    || inRect(x, y, WATERFRONT_STATION.apron)
    || inRect(x, y, LONSDALE_TERMINAL.apron);
}

// --- the SeaBus ---------------------------------------------------------------
export const SEABUS = {
  crossingMinutes: WF_DATA.crossing.minutes,
  shapeDistanceKm: WF_DATA.crossing.shapeDistanceKm,
  feedVersion: WF_DATA.meta.feedVersion,
  source: WF_DATA.meta.source,
};

// WO-7, Zack's words verbatim — the message riding the SeaBus
// off the map leaves. Data here; the killing is WO-7's wiring.
export const WO7_DEATH_MESSAGE = 'the people of north van paid them to feed you to the crabs.';

const toMin = (s) => { const [h, m, x] = s.split(':'); return (+h) * 60 + (+m) + (+x) / 60; };

// The day's departure series, minutes since midnight (feed
// times past 24:00 stay past 1440 — the feed's own convention).
export function seabusDepartures(dayType, dir) {
  const series = WF_DATA.schedule[dayType] && WF_DATA.schedule[dayType][dir];
  return series ? series.map(toMin) : [];
}

export function nextSeabus(dayType, dir, atMinutes) {
  for (const dep of seabusDepartures(dayType, dir)) {
    if (dep >= atMinutes) return { departsAt: dep, arrivesAt: dep + SEABUS.crossingMinutes };
  }
  return null;
}

// The crossing shapes as world-px polylines with arc lengths,
// for interpolation.
function shapePx(dir) {
  const pts = WF_DATA.crossing.shapes[dir].map(([lat, lon]) => ({ x: projectLon(lon), y: projectLat(lat) }));
  const cum = [0];
  for (let i = 1; i < pts.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  return { pts, cum, total: cum[cum.length - 1] };
}
const SHAPES_PX = { northbound: shapePx('northbound'), southbound: shapePx('southbound') };
export function seabusShapePx(dir) { return SHAPES_PX[dir]; }

// Where a boat is: if a sailing in this direction is mid-
// crossing at atMinutes, its position interpolated along the
// feed's real shape by elapsed fraction; otherwise null (the
// boat is at a berth, which is the terminals' business).
export function seabusPosition(dayType, dir, atMinutes) {
  for (const dep of seabusDepartures(dayType, dir)) {
    const elapsed = atMinutes - dep;
    if (elapsed < 0) break;
    if (elapsed <= SEABUS.crossingMinutes) {
      const { pts, cum, total } = SHAPES_PX[dir];
      const target = (elapsed / SEABUS.crossingMinutes) * total;
      let i = 1; while (i < cum.length - 1 && cum[i] < target) i += 1;
      const seg = cum[i] - cum[i - 1] || 1;
      const f = (target - cum[i - 1]) / seg;
      return {
        x: Math.round(pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f),
        y: Math.round(pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f),
        progress: elapsed / SEABUS.crossingMinutes,
        departsAt: dep, arrivesAt: dep + SEABUS.crossingMinutes,
      };
    }
  }
  return null;
}

// --- harbour traffic ------------------------------------------------------------
// Dealt per date from a seeded bag, port doctrine: same date =
// same harbour, composition public. The SeaBus itself is NOT
// dealt here — it runs on the timetable above. What is dealt:
// anchored freighters on the mid-inlet lane and working tugs on
// theirs. Lane latitudes are DERIVED from the crossing shape's
// own northern reach (WATERFRONT_DIALS); the real anchorages'
// positions are UNKNOWN and no dealt position claims to be one.
export const HARBOUR_LANES = [
  { id: 'freighter-anchor', kind: 'anchored-freighter', lat: WATERFRONT_DIALS.freighterLaneLat, provenance: 'derived' },
  { id: 'tug-working', kind: 'tug', lat: WATERFRONT_DIALS.tugLaneLat, provenance: 'derived' },
];

export function dealHarbourTraffic(dateKey) {
  const rng = createSeededRng(`waterfront-traffic:${dateKey}`);
  const traffic = [];
  const nAnchored = WATERFRONT_DIALS.anchoredMin
    + Math.floor(rng() * (WATERFRONT_DIALS.anchoredMax - WATERFRONT_DIALS.anchoredMin + 1));
  for (let i = 0; i < nAnchored; i += 1) {
    // Along the inlet between the crossing and Clark-side water.
    const lon = -123.108 + rng() * (123.108 - 123.082);
    traffic.push({
      kind: 'anchored-freighter', lane: 'freighter-anchor',
      lat: WATERFRONT_DIALS.freighterLaneLat, lon,
      x: Math.round(projectLon(lon)), y: Math.round(projectLat(WATERFRONT_DIALS.freighterLaneLat)),
      headingDeg: Math.round(rng() * 40) - 20, // swung at anchor, roughly into the ebb
    });
  }
  const nTugs = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < nTugs; i += 1) {
    const lon = -123.115 + rng() * (123.115 - 123.080);
    traffic.push({
      kind: 'tug', lane: 'tug-working',
      lat: WATERFRONT_DIALS.tugLaneLat, lon,
      x: Math.round(projectLon(lon)), y: Math.round(projectLat(WATERFRONT_DIALS.tugLaneLat)),
      headingDeg: rng() < 0.5 ? 90 : 270, // working the lane east or west
    });
  }
  return traffic;
}

export const WATERFRONT_META = WF_DATA.meta;
