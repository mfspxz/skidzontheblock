// v1-rides.js — U-046 RIDES ROSTER, CORE DEFINITIONS.
//
// The block's rides as data: every ride the player can
// be on, with the two numbers that define how it moves —
// top speed and acceleration, in metres per second and
// metres per second squared. The roster, instantiation,
// and the Player seam (player.js mount/dismount) landed
// with U-046; the physics that move the body by these
// numbers landed with U-047 (Closure Lane D): player.js's
// update() consumes the mounted instance's stats, and its
// package numbers are pinned HERE, at the definition: a
// wheelchair tops out at 0.5 m/s, a BMX at 10.5 m/s
// (re-derived 2026-11-24 — receipts/RIDES-CONSTANTS.md).
// tools/rides_physics_test.mjs proves movement against
// this table, not against a second one.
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
// roster's order. The wheelchair carries the package's
// U-047 number verbatim. Every other top speed is a
// real-world flat-ground top, converted honestly
// (receipts/RIDES-CONSTANTS.md, 2026-11-24), and the
// ladder orders against the player's foot sprint —
// 180 px/s at the world's 32 px/m = 5.625 m/s:
// mobility aids slowest (they are, in the world);
// kick-powered small wheels next; boards and blades
// at the foot line (a pushed board's ~20 km/h top
// sits a hair under the sprint); anything with a
// motor or gears above it; and a BMX — one low gear,
// spun out at ~38 km/h — under a geared bicycle,
// never above it. Crutches are the slowest way to be
// on wheels-adjacent ground, because they are not
// wheels at all.
const RIDE_LIST = [
  ['wheelchair', 'Wheelchair', 0.5, 0.4],
  ['electric-wheelchair', 'Electric wheelchair', 2.0, 0.9],
  ['mobility-scooter', 'Mobility scooter', 2.2, 0.8],
  ['scooter', 'Scooter', 3.0, 1.2],
  ['trick-scooter', 'Trick scooter', 3.5, 1.5],
  // The MOTUS cycle-rickshaw (the story lead's ride): three
  // wheels, a paying body in the chair, and a chain that has
  // been stolen once. ~15 km/h loaded on flat ground, so it
  // sits under a pushed skateboard and over a kick scooter —
  // a pedicab loses a drag race to a determined pedestrian
  // with a board, which is exactly the joke the block makes
  // about MOTUS. Ambient traffic already drives this vehicle
  // (v1-entities.js's RIDE_SPECS/vehicleName); this makes it
  // the player's, on the same one roster.
  ['pedicab', 'MOTUS pedicab', 4.6, 1.0],
  ['electric-scooter', 'Electric scooter', 7.0, 2.2],
  ['bmx', 'BMX', 10.5, 2.8],
  ['bicycle', 'Bicycle', 11.0, 2.0],
  ['ebike', 'E-bike', 12.0, 3.2],
  ['skateboard', 'Skateboard', 5.5, 1.6],
  ['eskate', 'E-skate', 9.0, 2.6],
  ['crutches', 'Crutches', 0.4, 0.3],
  ['dog-skate', 'Skate towed by dog', 7.5, 2.4],
  ['rollerblades', 'Rollerblades', 6.5, 1.8],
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
// nothing — null, never an invented ride. `wheeled`
// says whether the weather factor (U-050) applies:
// everything on the roster rolls except crutches,
// which are feet with furniture.
export function createRide(id) {
  const def = rideById(id);
  if (!def) return null;
  return {
    id: def.id,
    name: def.name,
    wheeled: def.id !== 'crutches',
    stats: {
      topSpeedMps: def.topSpeedMps,
      accelMps2: def.accelMps2,
      topSpeedPxS: def.topSpeedMps * PIXELS_PER_METER,
      accelPxS2: def.accelMps2 * PIXELS_PER_METER,
    },
  };
}

// U-050 WEATHER ON RIDES (Closure Lane D): rain slows
// wheeled rides. The factor is DERIVED from the weather
// client's measured rain (the same 0..1 rain the traffic
// scaling reads in v1-entities' weatherView) — never
// rolled, never a second weather model: dry street 1.0,
// the wettest measured rain costs rainSlowMax of top
// speed. (Named RIDE_PHYSICS, not a *_DIALS/*_CONFIG
// export: the dial-sheet census is closed at 40
// registries and reopens by name when a unit owns the
// re-cut — see receipts/DIALS6-laneA.md.)
export const RIDE_PHYSICS = Object.freeze({
  rainSlowMax: 0.35,
});

export function weatherFactorFor(ride, rain01) {
  if (!ride || ride.wheeled === false) return 1;
  const rain = Number.isFinite(rain01) ? Math.min(1, Math.max(0, rain01)) : 0;
  return 1 - rain * RIDE_PHYSICS.rainSlowMax;
}
