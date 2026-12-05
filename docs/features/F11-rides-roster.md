# F11 — Rides Roster

> Batch C comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **answered by `poolside/laguna-xs-2.1` (router failover
> substitution — recorded, not hidden)**. Draft themes folded in;
> specifics below are owner-verified against the cited games.

## What it is

Fourteen ways to move, one shared mount system, genuinely different
speed/handling per ride (KIMI-V1-SCOPE): **wheelchair, e-wheelchair,
mobility scooter, scooter, trick scooter, e-scooter, BMX, bicycle,
e-bike, skateboard, e-skate, crutches, skate towed by a dog,
rollerblades**. Transit (bus + SkyTrain) is separate (F04) and there is
no other fast travel — in a persistent 1:1 world, crossing the box on
foot is ~25 real minutes (spec §3.4), so the roster *is* the game's
geography skill. Walk 5 km/h, hustle 9 km/h with stamina; every ride
re-prices distance. Production package WO-10, U-046..U-050; home module
`client/js/v1-rides.js` (new) over `player.js` + `input.js`. Cute: the
dog tow is real and the dog has opinions. Shitty: crutches in the rain
on Hastings are exactly as fun as they sound, and the game knows it.

## Done right

- **Escape Velocity Nova (ship classes).** A Nova shuttle, interceptor,
  and heavy freighter are not stat reskins: turn rate, acceleration,
  and mass make them *different verbs*. Choosing a ship is choosing a
  strategy for the whole run. The roster copies this: a wheelchair and
  a BMX must disagree about what a good route even is (curb cuts and
  smooth lanes vs. alleys and stairs).
- **GTA (physics-based differentiation).** Motorcycles lean, trucks
  wallow, bicycles reward pumping the pedals — handling models, not
  top-speed numbers, are what players remember. Our per-ride params
  (accel curve, turn radius, stamina drain, surface grip) follow suit.
- **Tony Hawk's Pro Skater (honourable mention).** The board is a
  movement language — ollie, grind, manual — not a speed boost. The
  skateboard/e-skate/trick scooter inherit this bar: tricks are inputs
  the ride makes possible, not animations it plays.

## Done wrong

- **Reskinned identical vehicles (generic open-world).** Fifty
  collectible cars, one handling model, differences only in paint and
  a top-speed scalar. Players pick by looks and the "roster" is a
  garage menu. Refused: if two rides share a handling curve, one of
  them gets cut or re-tuned until they diverge.
- **Stat inflation without mechanical depth (mobile racers).**
  Upgrades that raise numbers without changing decisions. Our rides
  never upgrade into each other — a faster wheelchair is still a
  wheelchair, with a wheelchair's route logic.
- **The disabled ride as joke or pity pick.** The failure mode this
  roster refuses hardest: wheelchairs and crutches as slow gag options.
  In the DTES these are primary transport. The e-wheelchair out-turns
  everything on the sidewalk and the mobility scooter has cargo the
  BMX can't touch — every ride is somebody's best option somewhere.

## The golden standard

**EV Nova:** *trade-offs you can feel in the first ten seconds*. Nova
never tells you a Leviathan is sluggish; you hold the turn key and
learn. Ride feel in SkidZ is tuned to that bar — no stat sheet
substitutes for the first corner. Nova's second lesson is data: ship
stats live in resource tables that plug-ins could extend, and our ride
table lives in `v1-rides.js` data for the same reason (the SupDox
manual prints it verbatim). **Hotline Miami:** the masks. A mask is a
ride for your face — Tony's lethal fists, Brandon's speed — same
levels, different game. HM proves a roster doesn't need new content
per entry; it needs each entry to *re-weight the player's decisions*.
Fourteen rides × one corner must produce fourteen different corners:
who can use the alley, who fears the SkyTrain gap, who the rain taxes
(U-050: weather dynamics per ride, not global).

## Suite it proves (or breaks)

**Tricycle GIS (Cute City Tricycles).** The roster's handling/route
model is the game's version of the trike fleet's real routing problem:
vehicle class → legal/safe/fast routes through the same street graph.
If a mobility scooter and a pedicab get the same "best route" out of
our model, the GIS router's vehicle profiles are fiction too. The
MOTUS pedicab in the traffic fleet (F12) is the same vehicle table
driven by an NPC — one table, two suites, nowhere to hide a lie.

## Implementation plan

1. **Ride table as data (U-046):** `client/js/v1-rides.js` exports the
   roster — id, speed, accel curve, turn radius, stamina cost, surface
   affinities (sidewalk/road/alley), cargo, weather sensitivity — all
   values dials, none hard-coded in physics code.
2. **Shared mount physics (U-047):** `player.js` consumes the table;
   `input.js` adds ride-specific verbs only where the table declares
   them (pedal pump, ollie, dog-tow tension). One integrator, fourteen
   parameter sets — no per-ride code forks.
3. **Transit boundary (U-048):** boarding is F04's system; rides fold/
   carry per table rules (skateboard yes, scooter no) enforced at the
   door, not by exception code.
4. **NPC parity (U-049):** traffic and NPC riders use the same table
   via `v1-entities.js` — a cab's turning radius vs. a Cybertruck's is
   the same data the player feels.
5. **Weather dynamics (U-050):** rain/snow modifiers per ride from
   `systems/day.js` weather state (e-bike −30% in rain is the package
   test case); crutches and skate take the worst of it, wheelchair
   traction holds — differences, not a global slow.
6. **Acceptance test:** timed runs over one fixed Main & Hastings loop
   on all fourteen rides in dry and rain: every ride's dry time differs
   measurably, rain reorders at least three positions in the ranking,
   and the wheelchair's fastest loop uses a route (curb cuts/sidewalk)
   that is not the BMX's fastest loop (alley) — proving the roster
   changes decisions, not just numbers.
