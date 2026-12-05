# INTEGRATION STREAM 2 — v1.js / v1-entities.js (coordinator's integration pass, parallel stream)

Status: DONE — all three chunks committed, boot green
after every chunk, both red-by-design acceptances flipped
and staying green, full regression gate 74/74 suites,
3,788/3,788 checks, ALL PASS (the first fully green gate).
Stream 1 (main.js) landed its chunks concurrently
(86d223f, 37bda69); this stream edited only its own two
files plus the two acceptance suites' bug-documenting
diagnostics (see Chunk 1/2 notes).

## Chunk 1 — ENTITIES CLOCK/WEATHER (commit 1160d18)

The exact call the W14 acceptance names, placed inside
`V1.update(dt, game)` (client/js/v1.js), right after the
state timers and before interact handling, so traffic
damage lands before the same frame's death check:

    Entities.update(dt, state);

v1 owns the exact state object Entities.update consumes
(suspicion, merchCooldown, downed); no main.js call site
can supply it. Acceptance: tools/entities_update_test.mjs
**12/12, 0 expected-red, 0 unexpected failures** (two
consecutive runs) — the shipped clock now tracks
vancouverNow() across a scripted minute boundary under
the real loop, and the weather view re-syncs from a
changed client (12.5 °C / LIVE).

Diagnostics: the suite's two "frozen view" diagnostics
asserted the bug's state; they were re-pointed at the
fixed mechanism (shipped clock has left the bracketed
init minute; shipped view follows the client). First
re-point compared against the post-pump init sample and
failed honestly — with the wiring live, that sample is
taken after 180 frames of real time and can itself cross
a minute; the assertion now compares against the
pre-import bracket (`before.text`), which the scripted
boundary provably differs from. The EXPECTED-RED checks
themselves were not edited — they pass as written.

## Chunk 2 — STALE TRAFFIC (commit d72d5aa)

client/js/v1-entities.js, weatherView(): the rain
normalization predicate widened to the U-020 contract,
the one expression the STALE-TRAFFIC acceptance names:

    weatherClient.mode === 'LIVE' || weatherClient.mode === 'STALE'

Acceptance: tools/stale_traffic_test.mjs **10/10** —
identical measured rain yields the identical factor
(0.5) and identical traffic scaling under LIVE and
STALE; OFFLINE MODEL keeps the offline prior (0.35),
label verbatim. The suite's one bug-documenting
diagnostic (STALE factor == offline prior) was
re-pointed to the measured normalization; no other
check edited.

## Chunk 3 — POPULATION IN THE LOOP (commit eac2d81)

Built in v1-entities.js (the population's loop home),
consumed from v1.js:

- **Spawner sync**: `updatePopulation()` runs inside
  Entities.update after syncWeather: the zone under the
  player's feet from `zoneAtAll` (ALL_ZONES — the six set
  pieces plus the 74 derived zones), the entities clock's
  hour + minuteOfDay, and `weather: weather.effects` (the
  survivalEffects surface — one of weatherStateOf's three
  honest shapes, so U-035's overrides ride the sync).
  The spawner is built with `routines: true`, so identity
  bodies (Dusty, June, Tina) stand alongside the cast.
- **Governor, lazily**: surfaces (spawner, encounter
  runner, npc-exchange) are built on first update from
  `context.game.governor` and rebuilt when it appears or
  changes — Stream 1 boots the governor in main.js; this
  stream never edits main.js. The exchange is built only
  with a governor (createNpcExchange refuses otherwise);
  without one, talk encounters report 'no-exchange'
  through the runner, named, per U-029.
- **Bar crowds (U-033)**: `dealBarCrowds({ weekday,
  minuteOfDay })` from the same clock every update;
  bodies merge into the target space via
  `Entities.populationBodies()` (tagged
  populationSource 'bar-crowd'); their interact serves a
  line from their shared dialogue group.
- **Encounters (U-029)**: v1.js nearestTarget now
  includes population bodies; currentPrompt routes
  through `Entities.populationPrompt` (buy / negotiate /
  talk by the runner's own encounterKindFor); interact
  routes through `Entities.encounterInteract`, which
  runs the runner and surfaces outcomes through the jam
  context (dialogue for served lines, notify + cash
  sound for closed buys). Default interact quotes a
  deal (take:false); `encounterInteract(body,
  { take: true })` closes one — the confirm surface
  that passes take is the host's (Stream 1 / UI), named
  here as the cross-call.
- **Patrol pressure (WO-006)**: updatePolice blends
  `Factions.patrolPressure(governor)` per its own
  contract — effSuspicion = max(suspicion,
  suspicionFloor); pack/observe movement scales by
  patrolSpeedScale; the observe distance is
  aggroRadiusPx. No governor → the identity blend
  (floor 0, scale 1, 150 px), byte-identical shipped
  behaviour. With Stream 1's governor live, the smoke
  read the real band: level 1, floor 10, scale 0.8,
  law 0, source 'governor'.
- **Zone feed seam**: the spawner active list is the
  census shape U-027 eats ({ x, y, faction }); it is
  exposed as `Entities.getDebug().population` for
  Stream 1's feed update — no second census built here.

Smoke (throwaway harness, real main.js boot): player on
merch_block_south → zoneNow merch_block_south, 8 bodies
(3 vendors, 3 regulars, dealer Dusty, vendor Tina —
identities standing), prompt "E buy from vendor-1",
encounterInteract → buy / bought, runner ledger 1.
Player moved north → derived zone
powell-street_s_main-street-gore-avenue with its own
cast of 4. Bar crowds 0 (Monday morning — window closed;
the deal itself is bar_crowds_test's 55/55).

PERF (PERF5 caution honoured): Entities.draw /
drawOverlay were NOT wired (still no caller, as
shipped). The one new per-frame draw is
`Entities.drawPopulation(ctx)` (simple glyphs), called
from V1.draw. tools/perf_composed.mjs after wiring:
composed best **1.546 ms rain-pinned / 1.808 ms
offline-model** vs the PERF5 baseline band 1.241 /
1.770 ms at load ~8.8 — same band, ~9–11% of the
16.7 ms budget; v1.draw (incl. drawPopulation) reads
0.049 ms/frame in the composition.

## Gates

boot OK after every chunk. Named suites, all green
unedited except the two acceptances' diagnostics above:
entities_update 12/12, stale_traffic 10/10, npc_spawn
ALL PASS (674), zone_encounters 27/27, population
34/34, zone_status 61/61, weather_overrides 61/61,
bar_crowds 55/55, corners 45/45, wo004_wiring 9/9,
wo006_factions PASS. Full gate: tools/replay_regression
**74/74 suites, 3,788/3,788 checks, ALL PASS**.

## Verification boundary

TEST-VERIFIED: headless composition through the real
loop + the full suite gate. Not OPERATIONALLY VERIFIED:
no human playtest of the wired loop yet. Named seams
left standing: encounter buys settle in v1-economy (the
runner's own default pool, per U-029's design) rather
than the v1 state cash; the take-confirm surface is the
host's to wire; the zone status feed's per-step census
update is Stream 1's call site consuming
getDebug().population.

## G4 manual draft — §INTEGRATION (Stream 2 addendum)

How: the loop now drives what it used to only init.
V1.update calls Entities.update with v1's own state, so
the entities clock follows Vancouver time on its
one-second cadence and the weather view re-syncs every
frame; STALE weather counts as the measurement it is.
The dealt population stands in the loop: each update,
the spawner syncs the cast and identities for the zone
under your feet — set pieces and derived ground alike —
with rain overrides applied, bar crowds dealt from the
same clock, and walking up to any of them runs the
zone encounter the corner dealt. Police read the law
band: the governor's patrol pressure sets a suspicion
floor, a patrol speed and an aggro radius that blend
with the moment.

Why: every one of these modules was proven in
isolation and inert in the shipped game — the clock
froze at boot, STALE rain fell back to a guess, and the
block's dealt population stood in test harnesses
instead of on the corner. Integration is the pass
where proven parts become the game.

ELI25: the parts all worked on the bench. Now they're
bolted into the car: the dashboard clock runs, the
rain gauge reads real rain even when the reading is
old, the corner is populated by the people the rules
deal, and the cops patrol at the pressure your record
earns.
