# Receipt — F-02 traffic: diagnosis + fix (2026-11-24)

Lane: F-02 traffic diagnosis + fix. Wave 2 (receipts/PLAYTEST-WAVE2.md)
widened F-02: the 5-spot probe found ZERO vehicle contact at every
Hastings band spot across game hours 7–12. This lane reproduced the
defect headlessly, located it, fixed it at the true location, and
re-proved with the same probe shape. NOT deployed; the live host
still serves v13.1.

## Before-evidence (HEAD c4b7f30, unmodified tree)

Method: the entities module (`client/js/v1-entities.js`) booted
directly with a recording damage context — the same funnel the
shipped loop uses (v1.js `damage()` → `game.loopDamage`) — the
player stood at each probe spot, `Date.now` pinned to a Vancouver
hour (the entities clock reads real Vancouver time), full dwell
steps. Harness + raw output:
`~/workspace/skidz-f02-scratch/repro2.mjs`. (dist is a byte copy of
client/ per the wave's own assembly, so the module mirror tests
the shipped bytes.)

Census: 84 vehicles dealt; 9 on Hastings Street; active 8 at rush
(hour 8), 6 at hour 10. Hastings lanes ride centerY ±18 (137093 /
137129 on a band spanning y 136951–137271).

The collision check EXISTS and FIRES when a vehicle body reaches
the player — hour 10, 360 s dwells, unmodified code:

| spot | traffic hits | damage |
|---|---|---|
| cambie-centre (139708, 137127) | 2 | 40 |
| main-centre, as dwelled (149459, 137103) | 3 | 60 |
| carter-cotton (144235, 137116) | 0 — no in-band vehicle came within 686 px along-axis in 360 s | 0 |
| on-lane-line controls (154672, 137093 / 137129) | 2 / 1 | 40 / 20 |

Every hit at exactly CAR_TUNING.hitDamage (20) through the funnel,
cause 'traffic' — the §C proof in spawn_traffic_test agrees.

Under the wave's embodied conditions (rush hour 8, dt clamped to
the loop's own MAX_FRAME_DELTA 0.05, 45 game-second dwells — a
90 s wall dwell on this VM), the unmodified code reproduces the
wave exactly: **zero contact at all five spots, and the nearest
Hastings vehicle during the Cambie dwell was 8,028 px away**
(25,802–63,869 px at the later spots). The fleet is simply
somewhere else.

The two lane-named spots (main-north-lane y 137065, main-south-lane
y 137175) are a separate, geometric fact: min cross-distance over
360 s was 28 px / 46 px against a 17–19 px reach — under the
shipped lane convention (avenue lanes ±18 px off centrelines,
cross-street lanes ±15; pinned by spawn_traffic_test §A, which
verifies every spawn point clears those exact lane lines) no
vehicle ever occupies those tiles, so no vehicle can occupy the
player's tile there. That convention is documented, tested design
on the record (receipts/SPAWN-TRAFFIC.md, Zack's rulings) and this
lane did not move it; see Remainders.

## Diagnosis — the defect is the loop, not the collision

Avenue vehicles were dealt across and wrapped around the whole
WORLD frame: spawn `x = random × Map.width`, wrap at
`Map.width + 150`. Map.width is 220,589 px, but the dealt avenue
network spans only x ∈ [134,675, 220,589] (85,914 px) — **61% of
every avenue car's loop ran west of the slice, through open
territory where no street is dealt**. Cross-street vehicles did
the same on Map.height (181,675 px vs the network's 55,214 px
stretch — 70% off-network). At rush speed (~190 px/s) a car dealt
at x 33,492 needs ~9 game-minutes just to reach the band.

The bus deck had this exact defect and was already fixed for it —
map.js, at the sim routes: the deck "enters and leaves at the
dealt street network's own edges … not at the world frame's
edges, which now sit kilometres of open territory away." Cars
never got the same fix. Spawn counts, routes, speeds, lanes,
CAR_TUNING and the collision predicate are all unchanged by this
fix — none of them was the defect.

## The fix (client/js/v1-entities.js only)

Each vehicle now deals and wraps on its own road's extent, 150 px
past its ends (the old margin), exactly the bus deck's shape:

- init: horizontal spawn `x = road.x + random × road.width`;
  vertical spawn `y = road.y + random × road.height`
  (was `random × Map.width` / `random × Map.height`).
- updateTraffic: wrap at `road.x − 150 … road.x + road.width + 150`
  (vertical: the road.y / road.height pair).
- updateCybertruck cruise: the same road-extent wrap, so a
  post-swerve truck rejoins the same loop as the rest of traffic.

No other file touched. No dist/ committed, no deploy.

## After-evidence (same probe, fixed code)

Hour 10, 360 s dwells:

| spot | before | after |
|---|---|---|
| cambie-centre | 2 hits / 40 | **6 hits / 120** |
| main-centre (as dwelled) | 3 hits / 60 | **6 hits / 120** |
| carter-cotton | 0 hits, 0 passes | **4 hits / 80, 4 passes** |
| on-lane-line S / N | 1 / 2 hits | 2 / 5 hits |
| main-north-lane / main-south-lane | 0 | 0 (no vehicle occupies the tile — lane convention above) |
| sidewalk control (spawn point 0, 139499, 137335) | — | **0 hits; nearest car 206 px** |

Embodied shape (rush hour 8, dt 0.05, 45 game-s dwells): before —
zero contact anywhere, nearest car 8,028 px. After — **carter-
cotton takes a run-over (20) inside a single dwell**; nearest
approaches at the other occupiable spots 13–702 px. Every damage
event in every run is a single 20-point run-over at CAR_TUNING
weight, cause 'traffic'; no clip-tier or phantom damage anywhere,
and the sidewalk stays untouched — legitimate behaviour intact.

Suites, before → after (identical, no expectation moved):
boot BOOT OK · spawn_traffic_test 52/52 (§A spawn safety on the
same lane lines, §C run-over + 'traffic' stain kill) ·
stale_traffic_test 10/10 · transit_test OK · transit_fare_test
18/18 · transit_integration_test OK · live_defects_test 16/16 ·
integration_closure_test 21/21 · last_remainders_test 39/39.

## Remainders (named, not hidden)

- A single 45 game-second dwell at rush is still a coin flip per
  spot: on the shortened loop the per-direction pass interval on
  Hastings is ~1–2 min at rush speed. Contact is now routine on
  game-minute timescales (the 360 s runs), not guaranteed inside
  one short probe dwell. Raising it further means more vehicles
  or faster traffic — spawn rates and speeds were not the defect
  and were not touched.
- The two lane-named probe spots remain outside every vehicle's
  path under the shipped ±18/±15 lane convention. Making those
  tiles dangerous means moving the lane lines — which §A's
  spawn-safety proofs and the service vehicles' ±18 lane snap
  also ride on. That is a lane-geometry decision above this
  lane's smallest-fix brief; the fact is recorded here for it.

## Verification boundary

TEST-VERIFIED in-tree at the module mirror + the repo's own
suites. OPERATIONALLY-VERIFIED waits on a post-v13.1 dist deploy
and an embodied re-probe (the wave-2 probe shape) against that
build — the same boundary wave 2 recorded.
