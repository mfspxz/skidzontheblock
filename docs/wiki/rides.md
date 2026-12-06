# Rides — the roster is a ranking, and it costs frames

Last verified: 2026-12-06 by reading `client/js/v1-rides.js`
(`RIDE_LIST`, lines 55-80) and `client/js/player.js:143-172`.

## Numbers as authored

`[id, name, topSpeedMps, accelMps2]`, converted through
`PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter` (32) into
`stats.topSpeedPxS` / `stats.accelPxS2`.

| ride | m/s | accel m/s² | px/s |
| --- | --- | --- | --- |
| wheelchair | 0.5 | 0.4 | 16 |
| electric-wheelchair | 2.0 | 0.9 | 64 |
| mobility-scooter | 2.2 | 0.8 | 70 |
| scooter | 3.0 | 1.2 | 96 |
| trick-scooter | 3.5 | 1.5 | 112 |
| **pedicab (MOTUS)** | **4.6** | **1.0** | **147** |
| skateboard | 5.5 | 1.6 | 176 |
| rollerblades | 6.5 | 1.8 | 208 |
| electric-scooter | 7.0 | 2.2 | 224 |
| dog-skate | 7.5 | 2.4 | 240 |
| eskate | 9.0 | 2.6 | 288 |
| bmx | 10.5 | 2.8 | 336 |
| bicycle | 11.0 | 2.0 | 352 |
| ebike | 12.0 | 3.2 | 384 |
| crutches | 0.4 | 0.3 | 13 |

On foot the body is `CONFIG.PLAYER.speed = 180` px/s applied
**instantly** (no ramp) — 5.6 m/s. So a pedestrian outruns the
pedicab, the skateboard, the mobility scooter and everything
human-powered below it. That ordering is deliberate ("a pedicab
loses a drag race to a determined pedestrian with a board is
exactly the joke the block makes about MOTUS"), and the roster is a
single authority: ambient traffic in `v1-entities.js` drives the
same vehicle ids. Mounting is `Player.mount(rideOrId)`; `crutches`
is `wheeled: false`, so it is exempt from the rain factor.

## What a ride actually does to a body

`player.js:155-170`: velocity **approaches** the wanted velocity at
`accelPxS2`, identically for speeding up and braking, in both
axes. There is no roll, no heading constraint, no drift. Consequences
that matter when anything is designed around a ride:

- Pedicab: 0→147 px/s takes 4.6 s and 338 px. Stopping from full
  speed costs the same again. **Braking distance = 337 px ≈ 10.5 m**,
  which is longer than a storefront is wide.
- The collision box does **not** change when mounted (±6/±8 px), so
  a ride fits anywhere the walk fits — the difficulty is steering,
  not clearance.
- Stepping off zeroes velocity (momentum does not transfer to the
  body, `player.js:100-108`).

## The trap this page exists for

Any automated walker that budgets frames by walking speed will time
out on a pedicab leg: the ride covers ~3 px per 3-frame walker
tick while climbing, versus ~9 px on foot. Worse, holding both
axes on a bend (which is fine at instant-on foot speed) drives a
fast ride into the building line and it plateaus short of the hop.

`tools/rickshaw_robbery_test.mjs` now handles both, and any new ride
gate should copy it rather than rediscover it:
step budget from `Player.ride.stats.topSpeedPxS`, one dominant axis
while the body carries > 60 px/s, feathered (pulsed) input inside
160 px of the mark, and a coast-to-rest before the leg is judged.
Set `RICK_TRACE=1` to get one `WALK` line per tick when a leg
misbehaves.
