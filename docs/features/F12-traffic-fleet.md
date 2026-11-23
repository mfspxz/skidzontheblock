# F12 — Traffic Fleet

> Batch C comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **answered by `poolside/laguna-xs-2.1` (router failover
> substitution — recorded, not hidden)**. Draft themes folded in;
> specifics below are owner-verified against the cited games.

## What it is

The generated ambient fleet: cars, trucks, **yellow/orange/black cabs,
Cybertrucks (dumb-looking, reckless pedestrian swerves — telegraphed),
UPS / FedEx / Amazon / Canada Post delivery, transport trucks, MOTUS
pedicabs (yellow/black/white stripes), creepy white vans, spray-painted
box trucks** (KIMI-V1-SCOPE). Driven by a time-of-day / weather /
congestion model that is **honestly labelled MODELLED, not live** — the
live layer is transit via the GTFS-RT repeater (F04); the fleet never
pretends to be it. Rush hour triples arterial density (U-052); rain
slows everything and yields priority lanes to emergency vehicles
(U-053). Service vehicles (cops, ambulances, fire, City trucks) are a
*separate* logic family (F14 / WO-12) — the fleet is the civilian river
they cut through. Production package WO-11, U-051..U-055; home modules
`client/js/v1-entities.js`, `client/js/map.js`, `client/js/systems/day.js`.
Cute: the pedicabs are ours. Shitty: the Cybertruck drives like it
looks. Working: every vehicle is a livery, a route class, and a
behaviour — never a coloured box on a rail.

## Done right

- **GTA (the modern bar).** Distinct liveries, delivery vehicles on
  plausible rounds, density that breathes with the clock — traffic as
  the city's resting heart rate. Crucially, GTA traffic *reacts*:
  honks, swerves, flees. A fleet the player can't affect is wallpaper.
- **Escape Velocity Nova (ambient system traffic).** Nova systems feel
  inhabited because traders, patrols, and përs ships follow the
  economy's logic — routes exist for reasons, and a rich system is
  visibly busier than a poor one. Our density model copies the
  causality: Hastings at 08:00 is a different river than at 03:00
  because the *neighbourhood's* schedule says so (corners.json zone
  rhythms + day system), not because a spawn dial spun.
- **Cities: Skylines (honourable mention).** Traffic as an ecosystem
  with origins and destinations. We steal the principle at street
  scale: delivery liveries run rounds between real POIs from
  `data/world.json`, they don't loop the block.

## Done wrong

- **Brain-dead pathfinding (countless open-worlds).** Cars nosing into
  walls, U-turning on sidewalks, ignoring the player standing in the
  lane. One stuck truck un-makes the whole illusion. Refused: fleet
  vehicles follow the compiled road graph from `data/world.json`
  (2,490 road ways) with legal turns only — U-051's test spawns ten
  types and verifies route logic per class.
- **Pop-in theatre.** Vehicles materialising at the viewport edge.
  With a 120×67.5 m viewport at 8 px/m, spawn/despawn happens at chunk
  boundaries off-screen, pooled — the fleet is a fixed entity budget,
  recycled, never allocated mid-frame.
- **Performance sink traffic.** Full physics + pathfinding for every
  background car has sunk better games. Our fleet runs cheap steering
  on the road graph; only vehicles in the player's chunk get behaviour
  detail. Density is a *visual* claim backed by a *budgeted* sim.
- **Fake-live claims.** The dishonest failure mode: ambient traffic
  dressed up as "real-time data." Ours is labelled modelled in-game;
  only the repeater's transit wears the LIVE tag (F04).

## The golden standard

**EV Nova:** *traffic with a reason to exist*. Nova's përs ships —
named, persistent-feeling individuals in the flow — are the trick we
steal outright: a handful of fleet vehicles are recurring characters
(the same spray-painted box truck, the same pedicab) so the river has
faces. **Hotline Miami:** *no wasted motion*. HM's discipline is that
everything on screen is feedback — nothing idles decoratively. The
fleet earns its frame budget the same way: a delivery truck is a
timer you can read (rounds = clock), a cab rank is a service, a
Cybertruck's telegraphed swerve is a hazard warning. If a vehicle
class gives the player no information and no interaction, it gets cut
in review, however pretty the livery.

## Suite it proves (or breaks)

**TransLink repeater + Tricycle GIS.** The fleet is the repeater's
mirror discipline: the repeater serves *real* vehicle positions with
feed timestamps and labelled fallbacks (RFC-002 D2), and F12 must hold
the opposite side of the same line — modelled traffic that never
borrows the live label. If our own game blurs that line, the
repeater's honesty contract is marketing. Secondarily **Tricycle
GIS**: the fleet drives the same compiled road graph the trike router
uses; a route the game shows a delivery truck taking that the router
calls illegal breaks one of them, publicly.

## Implementation plan

1. **Fleet registry (U-051):** vehicle classes as data in
   `v1-entities.js` — livery/sprite variant (U-055), route class
   (circuit, delivery round, through-route), behaviour params —
   spawned onto the `data/world.json` road graph, never free-roam.
2. **Density controller (U-052):** `systems/day.js` supplies hour ×
   weekday × zone demand curves; rush hour = 3× arterial spawns with
   congestion slowdowns emerging from the graph, not a speed tax.
3. **Weather layer (U-053):** rain applies per-class speed/grip
   modifiers and emergency-priority behaviour at intersections;
   shares the weather state with F03/F11 — one weather, three
   readers.
4. **Service-vehicle seam (U-054):** the fleet exposes dispatch hooks
   (clear-a-lane, yield) that WO-12's service logic calls — the
   ambulance test (spawn ≤30 s, shortest legal route) runs against
   live fleet density, not an empty map.
5. **Rendering + budget (U-055):** sprite variants per livery in
   `assets.js`; entity pool capped per chunk; spawn/despawn only at
   chunk edges; recurring "character" vehicles flagged persistent in
   the registry.
6. **Acceptance test:** at simulated 08:00 weekday, arterial density
   measures ~3× the 03:00 baseline; all ten spawned classes complete
   legal routes with zero wall contacts and zero on-screen pop-in;
   in rain, fleet speeds drop ~25% while an ambulance on dispatch
   crosses the same stretch faster than its dry civilian baseline —
   and the in-game credits/about surface labels the fleet MODELLED,
   with only repeater transit labelled LIVE.
