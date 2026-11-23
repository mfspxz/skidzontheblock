// v1-rides.js — U-046 RIDES ROSTER, CORE DEFINITIONS.
//
// The block's rides as data: every ride the player can
// be on, with the two numbers that define how it moves —
// top speed and acceleration, in metres per second and
// metres per second squared. This unit is definitions
// only: the roster, instantiation, and the Player seam
// (player.js mount/dismount). The physics that move the
// body by these numbers — acceleration curves, input —
// are U-047's unit, and its package numbers are pinned
// HERE, at the definition: a wheelchair tops out at
// 0.5 m/s, a BMX at 12 m/s. U-047 will prove movement
// against this table, not against a second one.
//
// Speeds are stated in m/s because the world is
// measured in metres: the twin compiles at
// DTES_DATA.meta.pixelsPerMeter pixels per metre (the
// same constant map.js projects with), and each ride
// instance carries its px/s conversions computed from
// that one source — no second scale lives here.
//
// The roster is the jam's fourteen (v1-entities.js's
// ambient RIDE_SPECS share the ids and names), promoted
// from a single arcade speed to full stats. The ambient
// traffic copies keep their jam numbers — they are
// scenery pacing, not player physics — and converge
// when a unit owns that merge; the player's rides read
// this table only.
//
// No randomness, no timers, no network: a roster is a
// table, and instantiation is a lookup.

import { DTES_DATA } from './dtes-places.js';

export const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;

// id, name, topSpeedMps, accelMps2 — in the jam
// roster's order. Wheelchair and BMX carry the
// package's U-047 numbers verbatim; the rest are
// authored to the same scale (a powered chair is
// quicker than a manual one and slower than anything
// with pedals; crutches are the slowest way to be
// on wheels-adjacent ground, because they are not
// wheels at all).
const RIDE_LIST = [
  ['wheelchair', 'Wheelchair', 0.5, 0.4],
  ['electric-wheelchair', 'Electric wheelchair', 2.0, 0.9],
  ['mobility-scooter', 'Mobility scooter', 2.2, 0.8],
  ['scooter', 'Scooter', 3.0, 1.2],
  ['trick-scooter', 'Trick scooter', 3.5, 1.5],
  ['electric-scooter', 'Electric scooter', 7.0, 2.2],
  ['bmx', 'BMX', 12.0, 2.8],
  ['bicycle', 'Bicycle', 8.0, 2.0],
  ['ebike', 'E-bike', 11.0, 3.2],
  ['skateboard', 'Skateboard', 4.0, 1.6],
  ['eskate', 'E-skate', 8.0, 2.6],
  ['crutches', 'Crutches', 0.4, 0.3],
  ['dog-skate', 'Skate towed by dog', 6.0, 2.4],
  ['rollerblades', 'Rollerblades', 5.0, 1.8],
];

export const RIDE_ROSTER = Object.freeze(RIDE_LIST.map(([id, name, topSpeedMps, accelMps2]) => Object.freeze({
  id, name, topSpeedMps, accelMps2,
})));

const BY_ID = new Map(RIDE_ROSTER.map((ride) => [ride.id, ride]));

export function rideById(id) {
  return BY_ID.get(id) || null;
}

// Instantiate a ride from the roster: a fresh instance
// carrying the roster's stats plus their px conversions
// at the world's scale. Unknown ids instantiate
// nothing — null, never an invented ride.
export function createRide(id) {
  const def = rideById(id);
  if (!def) return null;
  return {
    id: def.id,
    name: def.name,
    stats: {
      topSpeedMps: def.topSpeedMps,
      accelMps2: def.accelMps2,
      topSpeedPxS: def.topSpeedMps * PIXELS_PER_METER,
      accelPxS2: def.accelMps2 * PIXELS_PER_METER,
    },
  };
}
