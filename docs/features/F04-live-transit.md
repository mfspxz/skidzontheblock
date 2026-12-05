# F04 — Live Transit (GTFS-RT)

> Comparative draft: ai-router call requested
> `nim/nvidia/nemotron-3-ultra-550b-a55b`; actually answered by
> **poolside/laguna-xs-2.1** (router failover substitution,
> recorded honestly). This was the strongest of the batch's
> drafts — its interpolation, mode-transparency, and
> honest-degraded-state rules are adopted nearly whole.
> Synthesis below.

## What it is

The buses and trains in the game are TransLink's buses and
trains, positioned by the real GTFS-RT vehicle-positions feed,
served to the client by the estate's own repeater Worker
(`translink-repeater.cutecity.workers.dev` — built 2026-11-22;
`/v1/vehicles`, `/v1/trips`, `/v1/alerts`; KV snapshots, 5 s
refresh floor, feed timestamps on every response for client
interpolation). Buses, SkyTrain (Expo/Millennium/Canada as their
own routes), and SeaBus ride the one feed (DESIGN-SPEC §2.5).
Vehicles are **rideable**: wait at a real stop, board on the
real departure, ride stop to stop, pay the fare (U-065). There
is no fast travel — "the SkyTrain is the fast travel, and it
runs on TransLink's clock, not yours" (§3.4). The N19 NightBus's
real schedule defines safe movement at night. Until the
TRANSLINK_API_KEY secret is set (the principal's dashboard
step), the repeater returns 503 **by design** and the game runs
its bundled schedule simulation — labelled as simulation,
in-game, always. Live data is never faked; that's a scope
invariant, not a preference (KIMI: "GTFS-RT only with the key,
never faked"). Cute: your actual bus, arriving in the game when
it arrives at the corner. Shitty: your actual bus, late in the
game when it's late at the corner. Working: interpolation makes
a 5-second feed feel continuous, and the degraded mode is a
designed state with a name tag.

## Done right

- **Grand Theft Auto IV's subway:** a working metro you can
  ride the length of, on rails, in traffic with the city — and
  most players used it because moving through the city *was*
  the game. Proof that schedule-bound transit beats a teleport
  menu when the world is worth looking at.
- **Shenmue's buses:** real routes, real timetables, and the
  waiting itself became atmosphere — the game trusted transit
  time as life time. The direct ancestor of our N19 windows.
- **Mini Metro:** the draft's sharpest pick — a whole game
  proving that a transit *network* (lines, timing, capacity) is
  intrinsically readable and tense when the information is
  honest. Our stops show real arrivals for the same reason
  Mini Metro shows real queues: the system's truth is the game.
- **Densha de GO!:** an entire beloved genre built on nothing
  but driving the real schedule well. Transit fidelity is not
  garnish to a niche — to its audience it's the whole product.

## Done wrong

- **Fast-travel menus that delete the world (the open-world
  default):** click map, appear. Every street between becomes
  content nobody sees, and the "living city" claim dies by its
  own hand. Failure mode: **teleport as apology**. Our refusal
  is structural: no fast travel exists to apologize with.
- **Vehicles as set dressing:** traffic that despawns at the
  corner, trains that arrive when the cutscene needs them —
  players learn the schedule is theatre and stop planning
  around it. Failure mode: **fake schedules**. The KIMI traffic
  fleet is labelled *modelled* for exactly this reason, and
  transit — the system players plan by — is held to the higher
  standard: live or labelled.
- **The empty ride (Mako-school traversal):** long vehicle
  sequences with no decisions, no passengers, no information —
  transit as a loading screen with a steering wheel. Failure
  mode: **dead time on wheels**.
- **Silent feed death:** live-service games whose "real-time"
  data quietly froze hours ago. Failure mode: **the frozen
  "live"** — our repeater stamps every response with feed time
  precisely so the client can confess staleness instead of
  performing freshness.

## The golden standard

- **EV Nova — travel IS the game.** In Nova, the route between
  nodes is where fuel, deadlines, pirates, and profit live; the
  destinations are excuses for the travelling. Our transit is
  built to that spec: the ride is where you meet the night
  cast, hear the radio, watch your stop come up, and decide
  whether this bus is worth your last fare — stops are nodes,
  rides are the links, and the links carry the play.
- **EV Nova — knowable systems, mastered by reading them.**
  Nova players memorize trade routes and jump chains. Ours
  memorize the N19's real windows and which SkyTrain headway
  saves a night run. A system a player can *learn true things
  about* — because the data is real, the learning transfers to
  the actual city. No other feature in the game can say that.
- **Hotline Miami — density, no dead time.** HM would cut any
  ride that was only a ride. Ours fills the vehicle honestly:
  passengers with routines, the driver's world, alerts from
  the real feed (`/v1/alerts` — a real disruption reroutes
  your night), and the constant stop-to-stop decision of
  whether to stay on. Waiting at a stop is gameplay because
  the corner (F05/F06) is alive around the player.
- **Hotline Miami — instant legibility of state.** Live vs.
  simulated is shown like HM shows a loaded gun: unmissable.
  The mode tag is part of the HUD contract, not a settings
  footnote.

## Suite it proves (or breaks)

**translink-repeater — a shipped estate product, on trial in
public.** The Worker, its protobuf decoder
(`~/workspace/translink-repeater/gtfsrt.js`, live-verified on
MBTA's feed at 401/401 vehicles), its KV snapshot discipline,
and its 5 s refresh floor were all built as estate
infrastructure; F04 is the first consumer that can embarrass
them. If the repeater's timestamps lie, its snapshots stutter,
or Cloudflare egress gets 403'd by TransLink's gateway, the
game's most public promise breaks — and the fallback (polling
from the M75q into the same KV) becomes the next thing the
suite has to prove. It also stress-proves the estate's
honesty machinery: the labelled-degraded-mode pattern F04
ships is the pattern every feed consumer in the estate will be
held to. Break mode: one simulated bus rendered as live.

## Implementation plan

Units: **U-061** (GTFS static loader), **U-062** (GTFS-RT
repeater client), **U-063** (transit vehicle spawning),
**U-064** (route pathfinding/scheduling), **U-065** (fare +
boarding); clock dependency **U-016/U-019** (F02).

1. Static layer (U-061/U-064): bundle TransLink GTFS static
   (stops, routes, shapes, timetables) into the world data —
   stops land on the compiled map at their real coordinates
   via the F01 pipeline; the bundled schedule simulation runs
   off this data alone.
2. Live client (U-062): a transit module (new
   `client/js/transit.js`, wired from `client/js/main.js`)
   fetches `/v1/vehicles` + `/v1/alerts` from the repeater on
   player events (entering a stop zone, opening the transit
   view, boarding) — never on a timer the player didn't cause;
   responses carry `feed_ts`/`fetched_at`/`age_s`.
3. Interpolation: vehicles move between feed snapshots along
   their route shapes using feed timestamps (dead reckoning
   with real acceleration feel); a vehicle never teleports
   unless the feed says it did.
4. Spawning/boarding (U-063/U-065): `client/js/v1.js` vehicle
   entities yield to transit vehicles at stops; boarding via
   `client/js/input.js` interact + fare through the economy;
   the player rides as a passenger entity, free to look, talk,
   and get off at any real stop; destination signage from GTFS
   route data in `client/js/ui.js`.
5. Mode honesty: one state flag (`live | simulated | stale`)
   computed from the repeater's response (503 → simulated;
   age beyond threshold → stale), rendered in the HUD next to
   any transit information; simulated vehicles are visually
   distinguishable in the transit view.
6. NightBus contract: the N19's real timetable (static now,
   live when keyed) feeds the night-safety systems (F02 hazard
   curve, F16 sleep decisions) as data, not flavour text.

Acceptance test: the U-062/U-065 pair — with the repeater
serving, the transit view shows vehicle IDs and positions
matching the live feed (spot-check one vehicle against
`/v1/vehicles` raw output), the player boards at a real stop,
pays the exact fare, and is carried stop-to-stop; then block
the repeater and reload: the game enters labelled simulated
mode, no vehicle is ever presented as live, and
`node tools/boot_test.mjs` stays green.
