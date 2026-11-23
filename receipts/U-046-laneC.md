# U-046 RIDES ROSTER CORE DEFINITIONS — Lane C, Wave 20, Unit 2

Status: DONE — built, tested, signed, committed.
tools/rides_test.mjs: **25 checks, ALL PASS** (new
suite). Regressions at unit end: boot OK;
locker_dug 24/24 (player.js's other consumer).

Package line: files client/js/v1-rides.js,
client/js/player.js; deps none. Test: "Player can
instantiate wheelchair and BMX from rides roster
with correct speed/acceleration stats."

## 1. What shipped

**client/js/v1-rides.js (new)** — the roster as data:

- RIDE_ROSTER: the jam's fourteen rides (the ids and
  names v1-entities.js's ambient RIDE_SPECS carry),
  each now defined by the two numbers that govern
  movement — topSpeedMps and accelMps2 — frozen, in
  the jam's order.
- The package's movement numbers are pinned AT THE
  DEFINITION: wheelchair topSpeedMps 0.5, BMX 12 —
  U-047's test values — so the physics unit proves
  against this one table instead of growing a
  second. The rest of the table is authored to the
  same scale (powered chair 2.0 > manual 0.5;
  e-bike 11 just under the BMX's 12; crutches 0.4,
  the slowest definition, because they are not
  wheels). Accelerations likewise per ride
  (wheelchair 0.4 m/s², BMX 2.8, e-bike 3.2).
- One scale: PIXELS_PER_METER is read from
  DTES_DATA.meta.pixelsPerMeter (8 — the constant
  map.js projects the twin with). Instances carry
  px conversions computed from it (wheelchair
  4 px/s, BMX 96 px/s); no second scale exists.
- createRide(id) instantiates a FRESH instance
  { id, name, stats { topSpeedMps, accelMps2,
  topSpeedPxS, accelPxS2 } }; mutating an instance
  never touches the roster (pinned). Unknown ids
  return null — refused, never invented.

**client/js/player.js** — the instantiation seam:
Player.ride (null = on foot), mount(rideOrId)
accepting a roster id or an instance (the
vendor-bike shape), returning { ok, ride } or
{ ok: false, reason: 'unknown-ride' } with the
current ride untouched on refusal; dismount()
returns the ride and restores on-foot; rideStats()
reads the mounted stats or null. The package test
runs verbatim against this seam in the suite.

## 2. Boundaries, named

- Physics is NOT in this unit: Player.update() is
  untouched — the body still moves at
  CONFIG.PLAYER.speed on foot or mounted. U-047
  (files input.js + v1-rides.js) owns acceleration
  curves and the 0.5 / 12 m/s movement proof
  against this roster.
- The ride is NOT in the U-022 player-state
  contract: the contract is closed, and the suite
  pins snapshotPlayerState's key set unchanged.
  What you ride is a scene fact; persistence, if
  ever wanted, is a schema unit, not a leak.
- v1-entities.js's ambient RIDE_SPECS keep their
  jam speeds: those copies are scenery pacing for
  parked/ambient rides, not player physics. The
  two tables share ids and names; converging the
  ambient copies onto the roster is a named
  follow-up for whoever next owns v1-entities'
  rides, not silently merged here.
- No new dial registry: the roster is catalog data
  (the ITEM_CATALOG posture), so the credits door
  gains nothing and the sheet does not lag.
- tools/rides_test.mjs is unlisted in the
  regression manifest — the guard will name it
  for Lane D, the designed posture.

## 3. G4 manual section (draft)

§THE ROSTER (U-046). How: everything on the block
that moves you is written down in one table — the
wheelchair, the BMX, the e-bike, the dog with a
skateboard — each with two numbers: how fast it
goes at full tilt, and how hard it gets there.
When you get on one, the game makes you a copy of
its row; the numbers you ride by are the numbers
in the table, converted once from metres to pixels
at the same scale the whole map was compiled at.
Why a table, and why these numbers: because a
wheelchair on this block is slow — half a metre a
second, slower than walking, and that is the
truth of the ground it crosses — while a BMX is
the fastest honest thing out here, and a system
that let the chair keep up would be lying about
whose block this is. The numbers are the design:
they are stated once, in the open, where the
physics that spends them (and anyone checking)
can read them. ELI25: there's a list of every
ride and how fast it really goes. Getting on one
copies its row onto you. The chair is slow
because the street is rough; the bike is fast
because it's a bike; and nobody's numbers change
because a scene needed them to.
