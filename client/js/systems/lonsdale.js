// The Off-Map Ride — Lonsdale (WO-7).
//
// WO-7, Zack's words: "Waterfront Station done up real good —
// literally the Disney castle." And: "The SeaBus is rideable.
// Riding it off the map kills you and leaves the message: 'the
// people of north van paid them to feed you to the crabs.'"
//
// This module is the far shore as the work order specifies it:
//   - the CASTLE DRESSING on the Waterfront landing
//     (client/data/lonsdale.json, anchored on WO-2's station
//     apron — dressing data for the renderer; the geography
//     underneath stays the GTFS feed's),
//   - the dressed LONSDALE LANDING on WO-2's far apron,
//   - the RIDE: a playable crossing sequence built entirely on
//     waterfront.js's SeaBus — nextSeabus for the sailing,
//     seabusPosition for where the boat is. Consumed, not
//     forked: this module holds no timetable and no shape.
//   - the KILLING, exactly as ordered and under no other
//     condition: a boarded northbound ride completing its
//     crossing at Lonsdale. Standing on either apron doesn't
//     kill. A sailing passing unboarded doesn't kill. Missing
//     the last sailing doesn't kill. A southbound ride cannot
//     even be planned — there is no living boarding at
//     Lonsdale, because arriving there is the death. The death
//     carries waterfront.js's WO7_DEATH_MESSAGE verbatim
//     (the lonsdale.json copy is the data record; the test
//     proves the two byte-identical).
//
// NORTH SHORE GROUND STAYS UNCOMPILED (WO-2's boundary): the
// far side is the dressed landing + the ride, not a second
// map. Beyond the apron, every answer here is open water.
//
// Death-cause note: stain.js's DEATH_CAUSES is a closed
// vocabulary and does not carry 'crabs' yet. This module
// reports the WO-7 outcome under its own cause id 'crabs'
// (recorded in lonsdale.json); adding it to the vocabulary —
// one line, next to WO-5's 'shipped'/'crushed' — is the
// wiring lane's call. New-files-only lane: stain.js untouched.
//
// NOT WIRED: main.js/waterfront.js do not import this
// (integration lane's work, with the WO-2 wiring). Dials in
// LONSDALE_DIALS, stated in metres and resolved through M()
// so a rescale cannot shrink them silently (the port lesson).

import {
  WATERFRONT_STATION, LONSDALE_TERMINAL, WO7_DEATH_MESSAGE,
  nextSeabus, seabusPosition, isWaterPoint,
} from './waterfront.js';
import { DTES_DATA } from '../dtes-places.js';
import LONSDALE_DATA from '../../data/lonsdale.json' with { type: 'json' };

const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const M = (metres) => Math.round(metres * PIXELS_PER_METER);

export const LONSDALE_DIALS = {
  boardRadiusM: 12, // how close to the northbound berth a body must be to board
};

// --- the dressing -------------------------------------------------------------
// Pieces are data (lonsdale.json): footprints + heights in
// metres, offset from the apron centre. Resolved here against
// the WO-2 aprons into world-px geometry for the renderer.
function resolvePieces(pieces, apron) {
  const cx = apron.x + apron.width / 2;
  const cy = apron.y + apron.height / 2;
  return pieces.map((p) => ({
    ...p,
    x: Math.round(cx + M(p.dxM) - M(p.wM) / 2),
    y: Math.round(cy + M(p.dyM) - M(p.dM) / 2),
    width: M(p.wM), height: M(p.dM), heightPx: M(p.hM),
  }));
}

export const CASTLE = {
  style: LONSDALE_DATA.castle.style,
  station: WATERFRONT_STATION,
  pieces: resolvePieces(LONSDALE_DATA.castle.pieces, WATERFRONT_STATION.apron),
};

export const LANDING = {
  terminal: LONSDALE_TERMINAL,
  pieces: resolvePieces(LONSDALE_DATA.landing.pieces, LONSDALE_TERMINAL.apron),
  // The landing is all the far shore there is.
  beyond: 'uncompiled — North Shore ground is not compiled (WO-2 boundary); off the apron is open water',
};

export function landingScene() {
  return {
    terminal: LONSDALE_TERMINAL,
    pieces: LANDING.pieces,
    ground: 'apron-only',
    beyond: LANDING.beyond,
  };
}

// --- the ride -------------------------------------------------------------------
// A ride is a plain record, dealt from the timetable:
// { dir: 'northbound', dayType, departsAt, arrivesAt }.
// Pure functions of (ride, minutes) — same inputs, same
// sequence, byte for byte.

export const RIDE_CAUSE = LONSDALE_DATA.death.cause; // 'crabs'
export const DEATH_MESSAGE = WO7_DEATH_MESSAGE; // waterfront.js is the source of truth

// Planning is northbound-only, and says why when it refuses.
export function planRide(dir, dayType, atMinutes) {
  if (dir !== 'northbound') {
    return {
      ok: false, dir, reason: 'no-living-boarding-at-lonsdale',
      detail: 'WO-7: arriving at Lonsdale is the death — there is no southbound ride to plan.',
    };
  }
  const next = nextSeabus(dayType, 'northbound', atMinutes);
  if (!next) {
    return { ok: false, dir, reason: 'no-sailing', detail: 'No northbound sailing left in this day type’s series.' };
  }
  return {
    ok: true,
    ride: { dir: 'northbound', dayType, departsAt: next.departsAt, arrivesAt: next.arrivesAt },
  };
}

// Boarding: at the Waterfront northbound berth, close enough,
// with a sailing to catch. Returns the planRide verdict, or
// 'too-far-from-berth'.
export function boardAt(x, y, dayType, atMinutes) {
  const berth = WATERFRONT_STATION.northboundDeparture;
  if (Math.hypot(x - berth.x, y - berth.y) > M(LONSDALE_DIALS.boardRadiusM)) {
    return { ok: false, reason: 'too-far-from-berth', berth: { x: berth.x, y: berth.y } };
  }
  return planRide('northbound', dayType, atMinutes);
}

// Where a ride is at a minute: waiting at the berth, crossing
// (position consumed from waterfront.js's seabusPosition — the
// same interpolation the harbour answers use), or arrived.
export function rideStateAt(ride, atMinutes) {
  if (!ride) return { phase: 'no-ride' };
  if (atMinutes < ride.departsAt) return { phase: 'waiting', departsAt: ride.departsAt, arrivesAt: ride.arrivesAt };
  if (atMinutes < ride.arrivesAt) {
    const pos = seabusPosition(ride.dayType, 'northbound', atMinutes);
    return { phase: 'crossing', position: pos, departsAt: ride.departsAt, arrivesAt: ride.arrivesAt };
  }
  return { phase: 'arrived', arrivesAt: ride.arrivesAt };
}

// The killing — and the ONLY killing in this module. It fires
// exactly when a boarded northbound ride completes: the state
// reaches 'arrived'. Everything else returns null: no ride,
// still waiting, still crossing, a minute before landfall.
export function rideOutcome(ride, atMinutes) {
  const state = rideStateAt(ride, atMinutes);
  if (state.phase !== 'arrived') return null;
  const berth = LONSDALE_TERMINAL.northboundArrival;
  return {
    dead: true,
    cause: RIDE_CAUSE,
    message: WO7_DEATH_MESSAGE,
    zone: 'lonsdale',
    x: berth.x, y: berth.y,
    at: state.arrivesAt,
    detail: 'Rode the SeaBus off the map. The people of north van were waiting on the landing.',
  };
}

// For the wiring lane's map answers: the landing is the
// apron, and only the apron — WO-2's walkability vouches for
// it; everything off it on the far shore is open water.
export function isLandingPoint(x, y) {
  const a = LONSDALE_TERMINAL.apron;
  return x >= a.x && x <= a.x + a.width && y >= a.y && y <= a.y + a.height;
}

export { isWaterPoint };

export const LONSDALE_META = LONSDALE_DATA.meta;
