# DIAL SHEET — every tunable number in the client, one place

*WO-X01 deliverable, Lane A, 2026-11-23. Snapshot of the live
registries, captured by importing the modules and reading the
exported objects — not transcribed by hand. Gate G3: dials are
config, never constants buried in code. If a number tunes play
and it is not on this sheet, that is an audit finding (see
`receipts/WO-X01-laneA.md`).*

*Work-order numbering notes (coordinator renumber rulings,
2026-11-23): the art pass is **WO-X06** and the press kit is
**WO-X07**. The dev plan's WO-X05 slot named the press kit;
WO-X05 was spent on the performance slice instead (see
`receipts/WO-X05-laneA.md`), so the press kit moves to WO-X07
and the art pass takes WO-X06.*

## How retuning works

- **Module registries** (`TRANSIT_CONFIG`, `WEATHER_CONFIG`,
  `SURVIVAL_DIALS`, `STAIN_DIALS`, `REPLAY_DIALS`, `SLEEP_DIALS`,
  `BUFF_DIALS`, `JOBS_DIALS`, `CREDITS_DIALS`): each module's
  factory takes an options object merged over the registry
  (`{ ...REGISTRY, ...options }`), and functions take the
  registry as a parameter defaulting to the export. Override at
  construction; edit the export to change the shipped value.
- **systems/dials.js** (`Dials`): the status/faction/character
  sheet is read at call time. `Dials.set(patch)` deep-merges a
  partial patch over the live sheet; `Dials.reset()` restores
  the shipped values; `Dials.shipped()` returns them. This is
  the only registry with a runtime setter.
- **Baseline registries** (`CONFIG`, `BUS_TUNING`,
  `SKYTRAIN_TUNING`): jam-baseline modules (config.js,
  minigames-extra.js). Listed for completeness; they predate
  the estate modules and are not read through `Dials`.

## Registry index

| Registry | File | Scope |
|---|---|---|
| TRANSIT_CONFIG | client/js/transit.js | live vehicles, sim fallback, boarding |
| WEATHER_CONFIG | client/js/weather.js | weather client, world clock, exposure rates |
| SURVIVAL_DIALS | client/js/survival.js | hunger / wet / cold / exhaustion, night curve |
| STAIN_DIALS | client/js/stain.js | death, locker, digs, stains, ghosts, cinema |
| REPLAY_DIALS | client/js/replay.js | input-log recording + playback |
| SLEEP_DIALS | client/js/sleep.js | the dealt night: bags, diggers, detection algebra |
| BUFF_DIALS | client/js/buff.js | dawn buff crew, piece longevity, drips |
| JOBS_DIALS | client/js/jobs.js | trike / errand / depot job loops |
| CREDITS_DIALS | client/js/credits.js | credits alley, dials door |
| Dials (shipped) | client/js/systems/dials.js | character, status ladder, factions |
| CONFIG | client/js/config.js | jam baseline shared tuning |
| BUS_TUNING | client/js/minigames-extra.js | jam baseline bus hazard layer |
| SKYTRAIN_TUNING | client/js/minigames-extra.js | jam baseline SkyTrain toy layer |
| MAP_RENDER_DIALS | client/js/map.js | map render culling (Wave 15, Addendum v3) |
| STORE_DIALS | client/js/systems/store-catalog.js | store slot caps + payment swap point (WO-201, sheeted in Addendum v3) |

Snapshot note: SLEEP_DIALS and BUFF_DIALS were captured from
the working tree while Lane C's chance-doctrine fix wave was
in flight (uncommitted at capture). The values below are the
new dealt-night model — bags and detection algebra, no flat
chance rolls. JOBS_DIALS still carries `fareTipChance` at
capture; its doctrine fix is dispatched (Lane C wave 4).

---

## TRANSIT_CONFIG — client/js/transit.js

| Dial | Value | Meaning |
|---|---|---|
| baseUrl | https://translink-repeater.cutecity.workers.dev | repeater endpoint (GTFS-RT snapshots) |
| refreshMs | 20000 | min age of a snapshot before update() refetches |
| maxExtrapolateS | 120 | dead-reckoning horizon past the last fix (s) |
| staleAfterS | 90 | feed age past which live data is flagged stale (s) |
| boardRadiusPx | 56 | vehicle-to-stop distance that allows boarding (px) |
| fareCents | 310 | the bus fare, charged from the purse at the boarding moment (U-065) |
| evasionHeat | 25 | the fixed, named heat a dealt fare evasion adds — never rolled (U-065) |
| dwellS | 4 | sim vehicles pause this long at each stop (s) |
| dwellSpeedMaxMps | 0.5 | at/below this speed (m/s) a vehicle counts as dwelling (WO-X01 fix) |
| simDefaultSpeedPxS | 140 | sim route speed when a route omits speedPxS (WO-X01 fix) |
| simDefaultHeadwayS | 300 | sim headway when a route omits headwayS (WO-X01 fix) |
| originLat | 49.2845 | world projection origin — must match map.js DTES_DATA.meta |
| originLon | -123.112 | world projection origin — must match map.js |
| pixelsPerMeter | 32 | world scale — must match map.js |

## WEATHER_CONFIG — client/js/weather.js

| Dial | Value | Meaning |
|---|---|---|
| lat | 49.2815 | twin centre latitude (Open-Meteo query) |
| lon | -123.1000 | twin centre longitude |
| timezone | America/Vancouver | world clock zone; also drives the module's Intl formatter |
| refreshMs | 600000 | refetch floor (10 min, one writer upstream) |
| coldThresholdC | 2 | at/below this temperature, cold bites |
| wetRatePerMm | 0.25 | wet-rate gain per mm of rain |
| offlineRain | 0.35 | offline model's rain prior (the jam baseline's) |
| wetRateRainingBump | 0.1 | wet-rate bump when raining but no mm rate is measured (WO-X01 fix) |
| offlineWetRateFactor | 0.5 | offline wet rate = offlineRain × this (WO-X01 fix) |
| coldRatePerDegree | 0.1 | cold-rate slope per °C below threshold (WO-X01 fix) |
| coldRateOffsetC | 1 | cold-rate curve offset; rate at threshold = offset × slope (WO-X01 fix) |
| nightStartHour | 22 | world-clock night window start, local (WO-X01 fix) |
| nightEndHour | 7 | world-clock night window end, local (WO-X01 fix) |
| rushWindows | [[7,9],[16,18]] | rush windows [start, end) local hours (WO-X01 fix) |

## SURVIVAL_DIALS — client/js/survival.js

Pressures are 0..100 (spec §3.5). Rates are per game hour
unless the name says perMin (weather exposure is quoted per
real minute by weather.js; those two gains bridge the clocks).

| Dial | Value | Meaning |
|---|---|---|
| dayLengthSec | 300 | real seconds per game day (from CONFIG.DAY.lengthSec) |
| hungerStart | 100 | hunger at life start (100 fed → 0 starving) |
| hungerDrainPerGameHour | 5 | empty in ~20 game-hours awake |
| hungerSleepDrainFactor | 0.5 | sleeping still burns hunger, slower |
| eatRestore | 35 | one meal, applyEat default |
| starveDamagePerGameHour | 6 | damage while hunger is 0 |
| wetStart | 0 | wet body load at life start |
| coldStart | 0 | cold body load at life start |
| wetGainPerMinAtFullRate | 30 | wet gain per real minute × weather wetRate |
| wetDryPerGameHour | 10 | drying while unexposed |
| coldGainPerMinAtFullRate | 30 | cold gain per real minute × weather coldRate |
| coldWarmPerGameHour | 12 | warming while unexposed |
| exposureDamageThreshold | 70 | wet AND cold at/above this → exposure damage |
| coldDamagePerGameHour | 8 | exposure damage rate |
| exhaustionStart | 0 | exhaustion at life start (0 rested → 100 spent) |
| exhaustionDrainPerGameHour | 5 | spent in ~20 game-hours awake |
| exhaustionSleepRestorePerGameHour | 14 | restore while sleeping |
| wetSleepThreshold | 50 | at/above this wet, sleep degrades (§3.5) |
| wetSleepRestoreFactor | 0.4 | restore multiplier for wet sleep |
| exhaustionDamagePerGameHour | 4 | running on empty after collapse |
| hazardDayFloor | 0.08 | night-curve pressure floor through the day |
| hazardPeak | 1 | night-curve peak pressure |
| hazardRiseStartHour | 22 | pressure rises from this hour |
| hazardPeakStartHour | 3 | peak plateau starts |
| hazardPeakEndHour | 4 | peak plateau ends |
| hazardBreakHour | 7 | pressure back at floor (the 07:00 break) |
| serviceOpenHour | 7 | daylight economy opens |
| serviceCloseHour | 22 | daylight economy closes |

## STAIN_DIALS — client/js/stain.js

| Dial | Value | Meaning |
|---|---|---|
| deathTithe | 0.10 | fraction of rep the account loses per death (§3.7) |
| lockerSlots | 4 | base locker size (§3.7; more are a shop slot) |
| digMin | 0.10 | a dig takes at least this fraction of cash on hand (§3.6) |
| digMax | 0.90 | a dig takes at most this fraction |
| zoneStainCap | 50 | stains kept per zone; oldest UNVIEWED fade first (§4.1) |
| ghostSampleMax | 6 | ambient ghosts sampled per zone (§4.2) |
| cinemaProgrammeLimit | 5 | stains screened per cinema night (U-014) |
| cinemaZone | pigeon-park | the cinema's zone |

## REPLAY_DIALS — client/js/replay.js

| Dial | Value | Meaning |
|---|---|---|
| windowSec | 30 | bloodstain playback window (§4.1) |
| maxStoreSec | 600 | recorder ring capacity per life |
| tickHz | 60 | fixed-step rate, matches main.js FIXED_DT |

## SLEEP_DIALS — client/js/sleep.js

The dealt night (CHANCE-DOCTRINE rules 1–3): the roster,
weather, and sweep are drawn from finite bags before the
player commits to a spot; digs then resolve deterministically
from digger movement + exposure accumulation. Spot quality is
physics (spotPhysics), never a percentage.

| Dial | Value | Meaning |
|---|---|---|
| nightHours | 8 | hourly ticks per night, 22:00 → 06:00 |
| ticksPerHour | 6 | simulation resolution: 10-minute ticks |
| maxDigsPerNight | 2 | the block is cruel, not infinite |
| detectionPerHour | 3.4 | base detection rate at visibility 1, perception 1 |
| detectionThreshold | 1.0 | accumulated exposure that becomes a dig |
| rosterDraws | 3 | cards drawn from the roster bag |
| rosterBlankCards | 2 | 'empty street' cards in the roster bag |
| weatherBag | clear×3, rain×2, wind×1, storm×1 | the 7-card weather bag (composition is public) |
| sweepBag | sweep×1, none×3 | the 4-card sweep bag |
| sweepSpeedPxPerHour | 420 | the sweep crew moves fast and lit |
| sweepRadiusPx | 110 | sweep detection radius |
| sweepDetectionPerHour | 5.6 | sweep detection rate |
| roughTiers | [street, doorway] | the sweep only moves on rough sleepers |

spotPhysics — per tier: concealment / light / noise are
0..1 properties of the spot; barrierMin is the minutes a
digger must spend at the spot before any detection counts.

| Tier | concealment | light | noise | barrierMin |
|---|---|---|---|---|
| street | 0.05 | 0.90 | 0.70 | 0 |
| doorway | 0.30 | 0.70 | 0.60 | 3 |
| squat | 0.55 | 0.40 | 0.50 | 8 |
| shelter | 0.70 | 0.50 | 0.40 | 20 |
| couch | 0.80 | 0.30 | 0.35 | 35 |
| lockup | 0.85 | 0.25 | 0.30 | 45 |

## BUFF_DIALS — client/js/buff.js

| Dial | Value | Meaning |
|---|---|---|
| buffsPerDawn | 3 | operator buff rate (§8.1): pieces per dawn route |
| grievanceThreshold | 3 | buffs before the foreman starts leaving notes |
| longevityRepPerHour | 0.25 | §5.4: piece longevity accrues author rep per hour |
| longevityRepCap | 10 | cap on longevity rep per piece |
| rosterDraws | 3 | cards drawn from the crew roster bag (dealt, doctrine) |
| rosterBlankCards | 1 | blank cards in the crew roster bag |
| dripPxPerMm | 1.2 | drip length per mm of precipitation at signing |
| dripMaxPx | 42 | a storm can only streak so far |
| dripEveryNthPoint | 3 | drip sources along a stroke |

## JOBS_DIALS — client/js/jobs.js

| Dial | Value | Meaning |
|---|---|---|
| pixelsPerMeter | 32 (read from DTES_DATA.meta) | world scale — the world's one scale |
| walkPxPerSec | 111 | dial: job-leg walk speed, px/s (≈3.5 m/s at the world scale) |
| trikePxPerSec | 200 | trike cruise on the twin's streets |
| arriveRadiusPx | 4 | leg endpoint snap distance |
| fareBaseCents | 300 | trike flag fall |
| farePerMeterCents | 1.2 | trike distance rate |
| fareTipChance | 0.25 | ⚠ flat chance roll — doctrine fix dispatched (Lane C wave 4) |
| fareTipFrac | 0.20 | tip as a fraction of the fare |
| faresPerShift | 3 | fares that make a shift |
| boardDwellSec | 3 | passenger climbing aboard |
| errandPayBaseCents | 150 | errand base pay |
| errandPayPerMeterCents | 0.5 | errand pay on the carry leg |
| errandBoardSize | 4 | postings on the errand board |
| containerRateCents | 10 | BC deposit per accepted container |
| containersMinPerStop | 18 | a bin/alley stop yields at least this |
| containersMaxPerStop | 46 | …up to this many |
| depotCapacity | 240 | containers one run can haul |
| collectDwellSec | 5 | loading a stop |
| countDwellSec | 6 | the depot counts before it pays |
| baseRejectFrac | 0.06 | typical crushed/contaminated share |
| rejectReviewFrac | 0.20 | above this reject share → review, payout held |
| splitCustomer | 0.69 | LOCKED depot split (dev-plan WO-007 vectors) |
| splitDriver | 0.21 | LOCKED; house share is the remainder (0.10) |
| unlockTier | errand T0, depot T0, trike T1 | status gates (§3.2) |

## CREDITS_DIALS — client/js/credits.js

| Dial | Value | Meaning |
|---|---|---|
| walkMetersPerSec | 1.389 | §3.4 walk, 5 km/h |
| creditsWalkMinutes | 4 | walking the credits alley takes 4 minutes |
| dialRepostWindowMin | 60 | dials-door repost lands within 1 in-game hour of a change |

Note: credits.js also exports `DIAL_REGISTRIES`, the dials
door's aggregation — at capture it aggregates only 5 of the
13 registries on this sheet (stain, sleep, buff, transit,
weather). The gap is reported in receipts/WO-X01-laneA.md;
the door's owner fixes it, this sheet is the checklist.

## Dials (shipped) — client/js/systems/dials.js

Read at call time by character.js / factions.js / trust.js /
governor.js. Retune with `Dials.set(patch)`; shipped values
below are launch config, not law.

### character

| Dial | Value | Meaning |
|---|---|---|
| lockerSlots | 4 | §3.7 locker base size; more slots are a shop item |

### status.tiers — promotion needs rep + cashHandled + factionMin, all three, from receipts (§3.2)

| Tier | rep | cashHandled | factionMin |
|---|---|---|---|
| T1 | 25 | 250 | — |
| T2 | 75 | 1000 | 25 |
| T3 | 200 | 3000 | 50 |
| T4 | 500 | 10000 | 75 |

### status.unlocks (§3.2)

| Tier | Unlocks |
|---|---|
| T0 | errands, depot |
| T1 | trike-shifts, paper-routes |
| T2 | dealing, commissions, better-sleep-spots |
| T3 | faction-audiences, crew-jobs, box-priority |
| T4 | golden-ghost, paper-leads-box |

### factions

Meters run meterMin..meterMax = -100..100 (§3.3).

actions — opposed pairs, committed as governor transitions:

| Action | Plus | Minus |
|---|---|---|
| dealing | DEALERS +10 | LAW −10 |
| outreach-work | OUTREACH +10 | DEALERS −10 |
| security-shift | SECURITY +10 | DEALERS −10 |
| inform | LAW +10 | DEALERS −10 |

burn — a burn (fake bag sold) is remembered on the account
forever: factionDelta −30, repDelta −10.

gates — respect gates (WO-006); jobs, spots, audiences
open/close at these thresholds:

| Gate | Kind | Requirement |
|---|---|---|
| job:crew-work | faction | DEALERS ≥ 30 |
| job:dealing | tier | T2 |
| spot:couch | faction | OUTREACH ≥ 30 |
| spot:squat | faction | DEALERS ≥ 10 |
| audience:dealers | faction | DEALERS ≥ 50 |

priceBands — dealer price multiplier by DEALERS meter,
best band first (first band whose min the meter meets):

| Meter ≥ | Multiplier |
|---|---|
| 50 | 0.9 |
| 20 | 1.0 |
| −19 | 1.1 |
| −100 | 1.25 |

lawBands — LAW attention as patrol pressure (§3.3), best
band first; lower LAW respect → harder patrols:

| LAW ≥ | level | suspicionFloor | patrolSpeedScale | aggroRadiusPx |
|---|---|---|---|---|
| 20 | 0 | 0 | 0.65 | 0 |
| −19 | 1 | 10 | 0.8 | 600 (18.75 m) |
| −49 | 2 | 35 | 1.0 | 880 (27.5 m) |
| −100 | 3 | 60 | 1.15 | 1200 (37.5 m) |

---

## Baseline registries (jam code, pre-estate)

### CONFIG — client/js/config.js

| Path | Value | Meaning |
|---|---|---|
| TILE | 32 | tile size px |
| WORLD.streets / blocks | 3 / 14 | the jam grid |
| PLAYER.speed | 180 | px/s |
| PLAYER.health / sanity / sleep / battery | 100 each | stat caps |
| DAY.lengthSec | 300 | real seconds per game day (SURVIVAL_DIALS.dayLengthSec reads this) |
| DAY.startHour | 7 | day starts 07:00 |
| ECONOMY.startCash / startProduct | 40 / 10 | life-start wallet |
| ECONOMY.productCap | 100 | carry cap |
| ECONOMY.sidePrice / downPrice / rockPrice / weedPrice | 20 / 30 / 40 / 100 | jam prices |
| TRUST.burnFaction / burnGlobal | −30 / −10 | burn penalties (mirror systems burn dials) |
| TRUST.cleanSale | 2 | rep per clean sale |
| TRUST.kingRep / kingCash | 100 / 5000 | win thresholds |
| AGGRO.moneyThreshold | 500 | cash that draws attention |

### BUS_TUNING — client/js/minigames-extra.js

The retired bus sim's spawn table no longer spawns or moves
vehicles (transit.js is the vehicle source since U-010
integration); the draw-shape values still size the bus
rectangles the map renders, and hitDamage / hitCooldown are
the Frogger hazard the integration preserved.

| Dial | Value | Meaning |
|---|---|---|
| spawnSeconds.hastings | 6–10 | (retired sim) spawn interval range |
| spawnSeconds.pender | 12–18 | (retired sim) |
| spawnSeconds.main | 15–20 | (retired sim) |
| retrySeconds | 1 | (retired sim) spawn retry |
| offscreenMargin | 160 | cull margin px |
| busHeight | 24 | bus rectangle height px |
| laneGap | 4 | px |
| spawnGap | 2 | CONFIG.TILE / 16 |
| playerHalfWidth / playerHalfHeight | 6 / 8 | hazard hitbox |
| hitDamage | 24 | Frogger hazard damage |
| hitCooldown | 1.25 | hazard hit cooldown (s) |
| nightStartHour / nightEndHour | 1 / 5 | (retired sim) night window |
| labelSize / verticalLabelSize | 13 / 12 | route label text px |
| wheelSize | 5 | px |
| windowWidth / windowHeight / windowGap / windowInset | 12 / 6 / 5 / 9 | bus window geometry px |
| articulatedInset | 5 | px |

### SKYTRAIN_TUNING — client/js/minigames-extra.js

| Dial | Value | Meaning |
|---|---|---|
| interactionRadius | 56 | station interact radius px |
| cooldownSeconds | 0.75 | interact cooldown |
| platformWidth / platformHeight | 58 / 18 | platform rectangle px |
| labelSize / promptSize | 10 / 11 | text px |

---

## Addendum — WO-X04 registries (added 2026-11-23, Lane A)

### A11Y_DIALS — client/js/ui.js

| Dial | Value | Meaning |
|---|---|---|
| textScale | 1 | HUD text scale (1 = shipped sizes); set via UI.setTextScale |
| textScaleMin | 0.8 | clamp floor for the scale |
| textScaleMax | 1.6 | clamp ceiling for the scale |
| touchTargetMinPx | 44 | mirrors INPUT_DIALS (single source: input.js) |
| charWidthRatio | 0.62 | est. monospace char width / font px, layout only (WO-X04 follow-through) |
| layoutGapPx | 14 | horizontal gap between flowed HUD items (WO-X04 follow-through) |
| layoutRowGapPx | 6 | vertical gap between flowed HUD rows (WO-X04 follow-through) |
| panelMarginPx | 16 | min gap between a panel and the canvas edge; panels clamp inside it (WO-X04 follow-through) |
| promptMaxLines | 2 | prompt text wraps to at most this many lines (WO-X04 follow-through) |

### INPUT_DIALS — client/js/input.js

| Dial | Value | Meaning |
|---|---|---|
| joystickDeadzone | 0.15 | stick travel below this reads as no input |
| touchTargetMinPx | 44 | minimum touch target size, px (WCAG 2.5.8 AA floor) |

---

## Addendum — Wave 5 (2026-11-23, Lane A)

### PERF_DIALS — tools/perf_probe.mjs

The frame-budget probe's registry. It lives in the harness,
not the client: these numbers tune the *measurement* and the
budgets the client's systems are held to, not play. Captured
by import like the rest of the sheet.

| Dial | Value | Meaning |
|---|---|---|
| frameBudgetMs | 16.7 | 60 fps frame budget the whole frame is held to |
| warmupFrames | 60 | frames pumped before timing starts |
| frameSamples | 240 | frames in the whole-frame timing run |
| systemIterations | 200 | calls per system timing run |

budgetsMs — per-system per-frame budget (ms):

| System | Budget |
|---|---|
| map.update | 2 |
| map.draw | 6 |
| player.update | 0.5 |
| player.draw | 1 |
| v1.draw | 3 |
| juice.update | 0.25 |
| juice.drawWorld | 0.5 |
| juice.drawScreen | 0.25 |
| ui.draw | 2 |

Measured results against these budgets live in
receipts/WO-X05-laneA.md (whole frame within budget in every
run; map.draw the dominant cost).

---

---

## Addendum v2 — Wave 12 re-audit (2026-11-23, Lane A)

Full re-capture by the WO-X01 method: every client module
imported, every exported registry read live. The tree now
carries **33 registries** (32 named `*_DIALS` / `*_CONFIG` /
`*_TUNING` exports + the systems `Dials` sheet). Capture state:
other lanes were in flight in the working tree throughout —
Lane B's walls + cognition clients (WALL_DIALS,
COGNITION_DIALS) landed *during* this audit, and Lane C's
U-033/U-035 registries (BAR_CROWD_DIALS, NPC_WEATHER_DIALS)
landed before its end; the checker below caught both
landings on its first runs, and all four are sheeted in this
same addendum. Any future registry landing in the tree turns
`tools/dial_sheet_test.mjs` red until it is sheeted here.
That is by design: the checker enumerates the tree, it does
not trust this prose.

### Reconciliation — tree / sheet / door

- **Sheet**: the original sheet + WO-X04 + Wave 5 addenda
  covered 16 registries (13 + A11Y_DIALS, INPUT_DIALS,
  PERF_DIALS — PERF_DIALS lives in tools/perf_probe.mjs, a
  harness registry outside the client tree). This addendum
  sheets the remaining **18** client registries below.
- **Door** (credits.js `DIAL_REGISTRIES`): 22 entries including
  the live `systems` getter. By object identity, **11 tree
  registries are NOT reachable through the door**: DAY_DIALS,
  SYNC_DIALS, NOTE_DIALS, PRESS_DIALS, NPC_SPAWN_DIALS,
  NPC_ROUTINE_DIALS, ZONE_STATUS_DIALS, WALL_DIALS,
  COGNITION_DIALS, BAR_CROWD_DIALS, NPC_WEATHER_DIALS.
  **FINDING for the door's owner (Lane C)** — this sheet
  does not edit credits.js. Proposed door keys: `day`,
  `sync`, `notes`, `press`, `npcSpawn`, `npcRoutines`,
  `zoneStatus`, `walls`, `cognition`, `barCrowd`,
  `npcWeather`.

### BOOKS_DIALS — client/js/rag.js (U-012, Lane D)

| Dial | Value | Meaning |
|---|---|---|
| maxLines | 40 | receipt lines printed per issue of THE BOOKS |

### DEPOT_DIALS — client/js/depot.js (U-016, Lane D)

| Dial | Value | Meaning |
|---|---|---|
| containerRateCents | 10 | BC deposit per accepted container |
| rejectReviewFrac | 0.20 | rejects over this share → review, payout held |
| splitCustomerBp | 6900 | LOCKED depot split, basis points (69%) |
| splitDriverBp | 2100 | LOCKED split (21%); house share is the remainder (10%) |

Note: jobs.js carries the same split as fractions
(JOBS_DIALS splitCustomer/splitDriver 0.69/0.21) for the
loop's placeholder path; depot.js is the accounting core
(U-016) and speaks basis points because float math fails
the locked vectors.

### DAWN_DIALS — client/js/dawn.js (U-011, Lane D)

| Dial | Value | Meaning |
|---|---|---|
| settleHour | 7 | the settlement rite happens at 07:00, as the night breaks |

### DAY_DIALS — client/js/systems/day.js (U-019, Lane A)

| Dial | Value | Meaning |
|---|---|---|
| dayStartHour | 7 | the game day breaks at 07:00 Vancouver — the same break DAWN_DIALS.settleHour names (asserted equal in day_cycle_test) |

### SYNC_DIALS — client/js/systems/sync.js (WO-102, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| endpoint | https://skidz-governor.cutecity.workers.dev | governor service base URL |
| batchMax | 50 | envelopes per /v1/sync POST |
| maxChainRetries | 3 | re-pull + re-chain attempts per sync |

### NOTE_DIALS — client/js/systems/notes-grammar.js (WO-104, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| maxParts | 5 | longest note the Souls grammar allows |
| ratingRep | 1 | rep per reader rating (the §4.3 trickle) |
| maxRepPerNote | 10 | cap on rep one note can ever earn its author |

### PRESS_DIALS — client/js/systems/papers.js (WO-105, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| pageCap | 8 | pages per issue (§5.1 launch dial; == server default, suite-asserted) |
| printBase | 5 | print cost base, cash units (== server default) |
| printPerPage | 2 | print cost per page |
| mastheadMax | 80 | masthead length cap, chars |
| headingMax | 120 | page heading length cap, chars |
| bodyMaxChars | 4000 | page body cap, chars |
| flagshipMasthead | THE CUTE CITY RAG | the flagship paper's masthead |

### WALL_DIALS — client/js/systems/walls.js (WO-106, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| buffsPerDawn | 3 | pieces per dawn route — mirrors BUFF_DIALS.buffsPerDawn (== server default, suite-asserted) |
| longevityRepPerHour | 0.25 | mirrors BUFF_DIALS (§5.4 longevity rep) |
| longevityRepCap | 10 | mirrors BUFF_DIALS (longevity rep cap per piece) |
| maxStrokes | 64 | strokes per piece cap (== server default, suite-asserted) |
| maxPointsPerStroke | 512 | points per stroke cap |
| coverPadPx | 0 | cover padding around a piece's bounds, px |

### COGNITION_DIALS — client/js/systems/cognition.js (WO-107, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| provider | local-deterministic | the serving provider; the swap point for a real model |
| model | skidz-local-deterministic-1 | model binding (== server default binding, suite-asserted) |
| timeoutMs | 1500 | past this, scripted — the world does not wait on a brain |

### NPC_EXCHANGE_DIALS — client/js/npc-exchange.js (U-015, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| defaultTokenBudget | 1200 | tokens each NPC starts with; every serve is charged exactly tokenCount(line) against it |

### ENCOUNTER_DIALS — client/js/minigames.js (U-029, Lane C)

Content dials: what a vendor in each zone kind sells, in
preference order (item ids from the v1-economy catalog; the
buy takes the first ware the player's cash covers).

| Dial | Value | Meaning |
|---|---|---|
| waresByKind.merch-blanket | soup, coffee, collectible, spray_can | vendor wares on the blanket |
| waresByKind.native-block | soup, coffee | vendor wares on the Native Block |
| waresByKind.nw-corner | coffee, soup, collectible | vendor wares at the NW corner |
| defaultWares | soup, coffee | wares where a kind names none |
| dealItem | phone | the dealer negotiation moves this one catalog item, priced through the DEALERS price bands |

### NPC_SPAWN_DIALS — client/js/npc.js (U-028, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| maxPerZone | 12 | hard cap on bodies per zone, whatever the table deals |
| dealerMeterBonusAt | 30 | DEALERS meter ≥ this → +1 dealer where dealers stand |
| dealerMeterPenaltyAt | −30 | DEALERS meter ≤ this → −1 dealer |
| outreachMeterBonusAt | 30 | OUTREACH meter ≥ this → +1 outreach where outreach stands |
| heatDealerCutAt | 2 | patrol level ≥ this → dealers thin by (level − 1) |
| lawPatrolAt | 2 | patrol level ≥ this → the law stands (level − 1) strong, every zone |

cast — the dealt cast table per zone kind; rows are
{ type, faction, base, hours [start, end) } (window wraps
midnight when start > end):

| Zone kind | Rows (type / faction / base / hours) |
|---|---|
| benches | dealer / DEALERS / 3 / 0–24 · regular / — / 3 / 0–24 |
| carnegie | regular / — / 3 / 7–23 · outreach / OUTREACH / 1 / 9–21 · security / SECURITY / 1 / 7–23 |
| merch-blanket | vendor / DEALERS / 3 / 6–24 · regular / — / 3 / 0–24 · dealer / DEALERS / 1 / 18–6 |
| native-block | vendor / — / 2 / 7–23 · outreach / OUTREACH / 2 / 8–22 |
| nw-corner | vendor / — / 2 / 7–23 · security / SECURITY / 1 / 0–24 |
| retail-frontage *(derived, Wave 13)* | vendor / DEALERS / 2 / 7–22 · regular / — / 3 / 7–23 · dealer / DEALERS / 1 / 18–6 |
| bar-frontage *(derived, Wave 13)* | regular / — / 3 / 17–2 · security / SECURITY / 1 / 18–2 · dealer / DEALERS / 1 / 20–4 |
| service-ground *(derived, Wave 13)* | regular / — / 3 / 7–12 · outreach / OUTREACH / 2 / 8–20 · security / SECURITY / 1 / 8–18 |
| anchored-retail *(derived, Wave 13)* | vendor / — / 2 / 7–23 · security / SECURITY / 1 / 0–24 |
| doorway-ground *(derived, Wave 13)* | regular / — / 2 / 6–24 · outreach / OUTREACH / 1 / 10–18 · dealer / DEALERS / 1 / 20–6 |
| bench-ground *(derived, Wave 13)* | dealer / DEALERS / 2 / 0–24 · regular / — / 3 / 0–24 |

densityBands *(Wave 13)* — derived zones only: a zone
record carrying memberCount deals count = floor(base ×
mult) for the last band whose minPlaces the count reaches
— 0 → ×1 · 5 → ×1.5 · 10 → ×2 · 18 → ×2.5. Set pieces
carry no memberCount and deal exactly as U-028 dealt them.

### NPC_ROUTINE_DIALS — client/js/npc.js (U-031, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| cycleMinutes | 30 | each circuit stop lasts this long (an identity may carry its own — vendors run 15) |
| maxIdentitiesPerZone | 4 | hard cap on identity bodies per zone |

### NPC_WEATHER_DIALS — client/js/npc.js (U-035, Lane C)

Weather + routine overrides: what outdoor NPCs do when it
rains, read off the weather state — no rolls.

| Dial | Value | Meaning |
|---|---|---|
| coverZoneId | carnegie_sw | seek-cover destination (Carnegie CC) |
| coverActivity | under-cover | activity a cover-seeker's stop becomes |
| coverRoles | vendor, regular | roles that seek cover (identities by role; the cast's 'regular' is the crowd) |
| huddleZoneId | benches_south | dealers huddle near the benches |
| huddleActivity | huddling | activity a huddler's stop becomes |
| huddleRoles | dealer | roles that adjust in place instead of seeking cover |
| alleyActivities | restocking | stops that stand in the lane (alleys stay populated only by these) |
| openAnchorPattern | pharmacy | zone rules naming this anchor keep the stop open in the rain |

### BAR_CROWD_DIALS — client/js/npc.js (U-033, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| lingerSpreadPx | 16 | each uni kid stands this far either side of the bar door |
| lingerDropPx | 14 | and this far street-side of it |

### ZONE_STATUS_DIALS — client/js/v1-corners.js (U-027, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| meterHigh | 30 | governor meter at/above this shifts presence +1 in every zone |
| meterLow | −30 | meter at/below this shifts −1 |
| occupantCap | 3 | occupant bodies counted toward presence, per faction |
| lightAt | 1 | score ≥ this → 'light' |
| presentAt | 2 | score ≥ this → 'present' |
| heavyAt | 3 | score ≥ this → 'heavy' (below lightAt → 'absent') |

basePresence — standing faction affinity per zone kind
(the block's facts, from the compiled zone rules):

| Zone kind | DEALERS | OUTREACH | SECURITY | LAW |
|---|---|---|---|---|
| merch-blanket | 2 | 0 | 0 | 1 |
| native-block | 0 | 2 | 0 | 0 |
| benches | 3 | 0 | 0 | 1 |
| carnegie | 0 | 2 | 1 | 0 |
| nw-corner | 1 | 0 | 1 | 1 |
| retail-frontage *(derived, Wave 13)* | 2 | 0 | 0 | 1 |
| bar-frontage *(derived, Wave 13)* | 1 | 0 | 1 | 1 |
| service-ground *(derived, Wave 13)* | 0 | 2 | 1 | 0 |
| anchored-retail *(derived, Wave 13)* | 1 | 0 | 1 | 1 |
| doorway-ground *(derived, Wave 13)* | 1 | 1 | 0 | 0 |
| bench-ground *(derived, Wave 13)* | 2 | 0 | 0 | 1 |

### ZONE_UI_DIALS — client/js/ui.js (U-030, Lane C on Lane A's file)

| Dial | Value | Meaning |
|---|---|---|
| namePx | 12 | zone nameplate font size (pre-scale) |
| tagPx | 10 | faction presence tag font size (pre-scale) |
| padPx | 10 | plate padding, matches the HUD's |
| rowGapPx | 4 | gap between the name row and the tag rows |

### MERCH_ZONE_DIALS — client/js/v1-merch.js (U-029b, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| sellBonusDealersPresent | 0.05 | DEALERS present → sell price +5% (they bid) |
| sellBonusDealersHeavy | 0.15 | DEALERS heavy → sell price +15% (dealer ground) |
| buyDiscountLawPresent | 0.05 | LAW present → buy price −5% (heat nearby, vendors soften) |
| buyDiscountLawHeavy | 0.10 | LAW heavy → buy price −10% (vendors dump stock) |
| buyDiscountOutreachHeavy | 0.05 | OUTREACH heavy → buy price −5% (the block looks after its own) |
| heatBuybackRefusalLevel | heavy | LAW presence at this level → the stall refuses buybacks |

### Drift corrections to earlier sections

Re-capture against the sections above this addendum:

- **JOBS_DIALS** — `fareTipChance` and `fareTipFrac` are
  **REMOVED** (TIP FIX, Lane C Wave 4): the flat tip roll is
  gone; tips are `computeTipCents`, a pure function of ride
  quality. Added: tipMaxFrac 0.30 (a perfect ride tips this
  share of the fare), tipWeightFast 1, tipWeightClean 2,
  tipWeightDirect 1, tipCollisionPenalty 0.34 (clean score
  lost per collision), tipHitPenalty 0.50 (per hit taken).
  The JOBS table above is corrected by this note.
- **BUFF_DIALS** — added dripJitterBase 0.7, dripJitterSpan
  0.6, dripMinPx 2 (Lane C Wave 5 — the WO-X01 minor drip
  finding, dialled).
- **STAIN_DIALS** — added ghostAlphaGolden 0.85,
  ghostAlphaFlat 0.6, ghostAlphaDrip 0.6, ghostAlphaClutch
  0.6, ghostAlphaPale 0.5, ghostDripAlphaFactor 0.7,
  ghostScaleYFlat 0.25 (Lane C Wave 5 — the WO-X01 ghost
  render findings, dialled).
- Every other sheeted registry re-captured **identical** to
  its table: TRANSIT_CONFIG, WEATHER_CONFIG, SURVIVAL_DIALS,
  SLEEP_DIALS, REPLAY_DIALS, CREDITS_DIALS, CONFIG,
  BUS_TUNING, SKYTRAIN_TUNING, A11Y_DIALS, INPUT_DIALS, and
  the systems `Dials` sheet. The stale CREDITS_DIALS note
  above ("aggregates only 5 of the 13") is superseded by
  the reconciliation at the top of this addendum: the door
  now carries 22 entries; the gap is the 9 named there.

### Buried-constant findings (new modules; WO-X01 scan method)

- **v1-merch.js (Lane C) — FINDING.** Play tuning in named
  head constants outside MERCH_ZONE_DIALS: INTERACT_RANGE
  72 (trade proximity), SIDEWALK_OFFSET 16,
  MAX_SALES_RECORDS 120; plus the render phase factor 0.73
  in stall construction. Named, not anonymous — same class
  as the WO-X01 systems/economy.js finding. Owner fixes.
- **npc.js (Lane C) — MINOR.** Placement geometry in named
  constants PLACEMENT_STEP_PX 16 and STREET_SIDE_PX 16;
  candidates for NPC_SPAWN_DIALS. Everything else is
  structural (1440 min/day, 24 h windows, midpoint 0.5,
  midday-12 hour defaults).
- **systems/economy.js — WO-X01 finding stands** (restated
  so the open-findings list is complete in one place):
  STALL_INTERACT_RADIUS 88, QUEUE_INITIAL_SIZE 3,
  QUEUE_MAX_SIZE 5, SPAWN_MIN_SEC 4, SPAWN_MAX_SEC 8,
  SPAWN_DAY_STEP_SEC 0.35, ORDER_BASE_PATIENCE_SEC 46,
  ORDER_MIN_PATIENCE_SEC 20, day-scale floor 0.45,
  patience-urgency threshold 8 s — all outside `Dials`.
- **CLEAN** — no tuning literals outside their registries:
  minigames.js, v1-corners.js, rag.js, depot.js, dawn.js,
  npc-exchange.js (its cast line thresholds are authored
  content — lines and their gates, like dialogue text),
  systems/day.js (the 4000-day loop guard is a safety
  bound), systems/sync.js, systems/notes.js,
  systems/notes-grammar.js, systems/papers.js,
  systems/haunting.js, systems/manuals.js, systems/bus.js,
  systems/save.js, systems/adapter.js, systems/telemetry.js,
  systems/walls.js, systems/cognition.js (midday-12 hour
  default, structural).
  HTTP status codes, cyrb53 hash constants, the basis-point
  10000, and protocol lengths (64-byte Ed25519 signatures)
  are structural throughout.
- **ui.js (own file)** — the U-030 zone plate is fully
  dialled (ZONE_UI_DIALS above). The file-head HUD geometry
  constants (DEFAULT_WIDTH 960, PANEL_WIDTH 570, …) are the
  pre-existing named-constant pattern from the jam baseline;
  named, not anonymous, and not new in this audit.

## Addendum v13 — WO-10 THE STREET, ALIVE (2026-11-23)

Two new registries, both doored by their creating unit
(credits.js keys `streetLife` / `streetlife`), and one
retune. (WO-5's PORT_DIALS landed doored in the same
window.) Tree 47 → **50 registries**; door 47 → **50
static entries** + the live `systems` getter; the gap
stays [].

### STREET_LIFE_DIALS — client/js/npc.js (WO-10)

| Dial | Value | Meaning |
|---|---|---|
| smokesPrice | 4 | the corners' pack price, dollars (catalog shelf price 7) |
| smokesItem | cigarettes | the goods id the corners sell |
| congaCountBase | 13 | the Ken Sim conga line's dealt floor |
| congaCountRange | 13 | dealt span above the floor (13–25 total) |
| congaSpacingPx | 30 | px between conga bodies on the route |
| congaSpeedPxPerMin | 1200 | the line's walking pace, px per game-minute |

### STREETLIFE_DIALS — client/js/systems/streetlife.js (WO-10)

| Dial | Value | Meaning |
|---|---|---|
| slotMinutes | 3 | the dealt schedule's slot length, game-minutes |
| bags | dense/sparse dealt kind bags | what the street deals per slot, per anchor class |
| durationsS | od [120,175] · fight [45,90] · arrest [90,170] · hustle [60,170] | event durations, real seconds |
| odFallS | 1.2 | the GTA 2 fall-down's duration |
| odResponderDelayS | 45 | seconds before a bystander kneels with the kit |
| fightSwingPx | 7 | the fighters' separation swing |
| arrestConfrontS | 25 | seconds the arrest stands confronting before the led walk |
| arrestLedPx | 90 | how far the arrested body is led |

### Retune — NPC_SPAWN_DIALS (npc.js)

- `maxPerZone` 12 → **30**; `densityBands` multipliers
  1 / 1.5 / 2 / 2.5 → **1.5 / 2.25 / 3 / 4** (WO-10
  density: the street was too empty; set-piece casts are
  dealt outside the bands and are untouched).

### Machine-readable snapshot (canonical JSON, live at capture)

`tools/dial_sheet_test.mjs` re-derives every value below
from the tree and compares; it also asserts the tree/sheet/
door reconciliation stated above. Any registry added to the
tree, added to the door, or retuned turns it red until this
sheet is updated — the audit is re-runnable, not prose.

```json
{
  "A11Y_DIALS": {"charWidthRatio":0.62,"layoutGapPx":14,"layoutRowGapPx":6,"panelMarginPx":16,"promptMaxLines":2,"textScale":1,"textScaleMax":1.6,"textScaleMin":0.8,"touchTargetMinPx":44},
  "BAR_CROWD_DIALS": {"lingerDropPx":14,"lingerSpreadPx":16},
  "BATHHOUSE_DIALS": {"crewDiscount":0.5,"pixelsPerMeter":32,"settleCandidates":64,"spawnClearPx":64},
  "BOOKS_DIALS": {"maxLines":40},
  "BUFF_DIALS": {"buffsPerDawn":3,"dripEveryNthPoint":3,"dripJitterBase":0.7,"dripJitterSpan":0.6,"dripMaxPx":42,"dripMinPx":2,"dripPxPerMm":1.2,"grievanceThreshold":3,"longevityRepCap":10,"longevityRepPerHour":0.25,"rosterBlankCards":1,"rosterDraws":3},
  "BUS_TUNING": {"articulatedInset":20,"busHeight":96,"hitCooldown":1.25,"hitDamage":24,"labelSize":13,"laneGap":16,"nightEndHour":5,"nightStartHour":1,"offscreenMargin":640,"playerHalfHeight":8,"playerHalfWidth":6,"retrySeconds":1,"spawnGap":2,"spawnSeconds":{"hastings":{"max":10,"min":6},"main":{"max":20,"min":15},"pender":{"max":18,"min":12}},"verticalLabelSize":12,"wheelSize":20,"windowGap":20,"windowHeight":24,"windowInset":36,"windowWidth":48},
  "CAR_TUNING": {"clipDamage":5,"hitCooldownS":2,"hitDamage":20,"playerHalfHeight":8,"playerHalfWidth":6},
  "COGNITION_DIALS": {"model":"skidz-local-deterministic-1","provider":"local-deterministic","timeoutMs":1500},
  "CONFIG": {"AGGRO":{"moneyThreshold":500},"DAY":{"lengthSec":300,"startHour":7},"ECONOMY":{"downPrice":30,"productCap":100,"rockPrice":40,"sidePrice":20,"startCash":40,"startProduct":10,"weedPrice":100},"PLAYER":{"battery":100,"health":100,"sanity":100,"sleep":100,"speed":180},"TILE":32,"TRUST":{"burnFaction":-30,"burnGlobal":-10,"cleanSale":2,"kingCash":5000,"kingRep":100},"WORLD":{"blocks":14,"streets":3}},
  "CREDITS_DIALS": {"creditsWalkMinutes":4,"dialRepostWindowMin":60,"walkMetersPerSec":1.389},
  "DAWN_DIALS": {"settleHour":7},
  "DAY_DIALS": {"dayStartHour":7},
  "DEALING_DIALS": {"catalogProducts":{"black_market":null,"green_label":"side","weed":"weed"},"cleanWeightFactors":[0.98,1,1.02],"dealtPair":["down","rock"],"digWorkMin":20,"fentanylWeightFactors":[1],"gramsPerBag":{"down":100,"rock":100,"side":100,"weed":100},"hotShotLawDelta":-5,"parmesanWeightFactors":[0.8,0.85,0.9],"purityBags":{"down":["clean","clean","clean","clean","parmesan","fentanyl-cut"],"rock":["clean","clean","clean","clean","parmesan","fentanyl-cut"],"side":["clean","clean","clean","clean","clean","parmesan"],"weed":["clean","clean","clean","clean","clean","parmesan"]},"vendorPrices":{"syringes":4},"weightToleranceGrams":5},
  "DEPOT_DIALS": {"containerRateCents":10,"rejectReviewFrac":0.2,"splitCustomerBp":6900,"splitDriverBp":2100},
  "DIALOGUE_UI_DIALS": {"attributionPx":9,"bottomPx":24,"dripLenMaxPx":14,"dripMax":7,"maxTextLines":3,"maxWidthPx":640,"namePx":13,"optionPx":12,"padPx":12,"rowGapPx":6,"tagPx":9,"textPx":13},
  "Dials": {"character":{"lockerSlots":4},"factions":{"actions":{"dealing":{"minus":{"amount":10,"faction":"LAW"},"plus":{"amount":10,"faction":"DEALERS"}},"inform":{"minus":{"amount":10,"faction":"DEALERS"},"plus":{"amount":10,"faction":"LAW"}},"outreach-work":{"minus":{"amount":10,"faction":"DEALERS"},"plus":{"amount":10,"faction":"OUTREACH"}},"security-shift":{"minus":{"amount":10,"faction":"DEALERS"},"plus":{"amount":10,"faction":"SECURITY"}}},"burn":{"factionDelta":-30,"repDelta":-10},"gates":{"audience:dealers":{"faction":"DEALERS","kind":"faction","min":50},"job:crew-work":{"faction":"DEALERS","kind":"faction","min":30},"job:dealing":{"kind":"tier","tier":"T2"},"spot:couch":{"faction":"OUTREACH","kind":"faction","min":30},"spot:squat":{"faction":"DEALERS","kind":"faction","min":10}},"lawBands":[{"aggroRadiusPx":0,"level":0,"min":20,"patrolSpeedScale":0.65,"suspicionFloor":0},{"aggroRadiusPx":600,"level":1,"min":-19,"patrolSpeedScale":0.8,"suspicionFloor":10},{"aggroRadiusPx":880,"level":2,"min":-49,"patrolSpeedScale":1,"suspicionFloor":35},{"aggroRadiusPx":1200,"level":3,"min":-100,"patrolSpeedScale":1.15,"suspicionFloor":60}],"meterMax":100,"meterMin":-100,"priceBands":[{"min":50,"multiplier":0.9},{"min":20,"multiplier":1},{"min":-19,"multiplier":1.1},{"min":-100,"multiplier":1.25}]},"status":{"tiers":{"T1":{"cashHandled":250,"factionMin":null,"rep":25},"T2":{"cashHandled":1000,"factionMin":25,"rep":75},"T3":{"cashHandled":3000,"factionMin":50,"rep":200},"T4":{"cashHandled":10000,"factionMin":75,"rep":500}},"unlocks":{"T0":["errands","depot"],"T1":["trike-shifts","paper-routes"],"T2":["dealing","commissions","better-sleep-spots"],"T3":["faction-audiences","crew-jobs","box-priority"],"T4":["golden-ghost","paper-leads-box"]}}},
  "ENCOUNTER_DIALS": {"dealItem":"phone","defaultWares":["soup","coffee"],"waresByKind":{"merch-blanket":["soup","coffee","collectible","spray_can"],"native-block":["soup","coffee"],"nw-corner":["coffee","soup","collectible"]}},
  "EPISODE_DIALS": {"packageFormat":"skidz-episode/1","soldVia":"itch / the game's site"},
  "FEDERATION_DIALS": {"attestationTtlS":86400,"carrySource":"federation-carry","defederatedSource":"federation-defederated"},
  "GENDER_DIALS": {"baseRate":{"alley":0.34,"bar":0.4,"bench":0.18,"cafe":0.18,"construction-site":0.28,"default":0.15,"downtown":0.26,"dtes":0.34,"lounge":0.22,"office":0.22,"park":0.18,"sidewalk":0.26,"skytrain":0.28,"stadium":0.4,"streets":0.34},"defaultIntervention":"watch","densityFloor":0.35,"hourFactor":[[22,24,1.35],[0,4,1.35],[18,22,1.15],[4,7,0.7],[7,18,1]],"interventions":[{"action":"confront","role":"grandmother"},{"action":"report","role":"law"},{"action":"report","faction":"LAW"},{"action":"confront","faction":"SECURITY"},{"action":"step-in","faction":"OUTREACH"},{"action":"watch","faction":"CIVILIAN"}],"maxRate":0.95,"pedicabDomains":["streets","dtes","downtown","sidewalk","stadium"],"pedicabRate":0.45,"reportLawDelta":10},
  "HEAT_DIALS": {"base":{"buying":2,"dealing":6,"digging":8,"painting":5,"selling":4},"concealedFactor":0.5,"lawFactor":{"0":0.5,"1":1,"2":1.5,"3":2},"maxDelta":25,"minutesCap":30,"presenceFactor":{"absent":0.5,"heavy":1.5,"light":0.75,"present":1}},
  "INPUT_DIALS": {"joystickDeadzone":0.15,"touchTargetMinPx":44},
  "JOBS_DIALS": {"arriveRadiusPx":4,"baseRejectFrac":0.06,"boardDwellSec":3,"collectDwellSec":5,"commissionBoardSize":3,"commissionPayBaseCents":400,"commissionPayPerMeterCents":1,"containerRateCents":10,"containersMaxPerStop":46,"containersMinPerStop":18,"countDwellSec":6,"crewBoardDwellSec":3,"crewPayBaseCents":800,"crewPayPerMeterCents":0.8,"crewPickupStops":2,"crewWorkDwellSec":8,"depotCapacity":240,"errandBoardSize":4,"errandPayBaseCents":150,"errandPayPerMeterCents":0.5,"fareBaseCents":300,"farePerMeterCents":1.2,"faresPerShift":3,"gateId":{"crew-job":"job:crew-work"},"paperDwellSec":2,"paperPayPerStopCents":60,"paperRouteBonusCents":100,"paperStopsPerRoute":4,"pixelsPerMeter":32,"rejectReviewFrac":0.2,"splitCustomer":0.69,"splitDriver":0.21,"tipCollisionPenalty":0.34,"tipHitPenalty":0.5,"tipMaxFrac":0.3,"tipWeightClean":2,"tipWeightDirect":1,"tipWeightFast":1,"trikePxPerSec":200,"unlockTier":{"commission":"T2","crew-job":"T3","depot":"T0","errand":"T0","paper-route":"T1","trike":"T1"},"walkPxPerSec":111},
  "LABEL_DIALS": {"farPx":2160,"nearPx":1200},
  "LIGHTING_DIALS": {"dawnEndHour":7.5,"dayAlpha":0,"duskStartHour":16.5,"interiorAlpha":0.1,"lampAlpha":0.5,"lampRadiusPx":64,"lampSpacingPx":170,"lampWarmth":"255, 196, 110","maxLamps":64,"nightAlpha":0.74,"nightEndHour":5,"nightStartHour":19.5,"playerAlpha":0.32,"playerRadiusPx":46},
  "LONSDALE_DIALS": {"boardRadiusM":12},
  "MAP_RENDER_DIALS": {"cullMarginPx":0},
  "MERCH_DIALS": {"bobRatePerSec":2,"browseNotifySec":2.5,"interactRangePx":72,"maxSalesRecords":120,"phaseStep":0.73,"sidewalkOffsetPx":16},
  "MERCH_ZONE_DIALS": {"buyDiscountLawHeavy":0.1,"buyDiscountLawPresent":0.05,"buyDiscountOutreachHeavy":0.05,"heatBuybackRefusalLevel":"heavy","sellBonusDealersHeavy":0.15,"sellBonusDealersPresent":0.05},
  "NOTE_DIALS": {"maxParts":5,"maxRepPerNote":10,"ratingRep":1},
  "NPC_EXCHANGE_DIALS": {"defaultTokenBudget":1200},
  "NPC_ROUTINE_DIALS": {"cycleMinutes":30,"maxIdentitiesPerZone":4},
  "NPC_SPAWN_DIALS": {"cast":{"anchored-retail":[{"base":2,"faction":null,"hours":[7,23],"type":"vendor"},{"base":1,"faction":"SECURITY","hours":[0,24],"type":"security"}],"bar-frontage":[{"base":3,"faction":null,"hours":[17,2],"type":"regular"},{"base":1,"faction":"SECURITY","hours":[18,2],"type":"security"},{"base":1,"faction":"DEALERS","hours":[20,4],"type":"dealer"}],"bench-ground":[{"base":2,"faction":"DEALERS","hours":[0,24],"type":"dealer"},{"base":3,"faction":null,"hours":[0,24],"type":"regular"}],"benches":[{"base":3,"faction":"DEALERS","hours":[0,24],"type":"dealer"},{"base":3,"faction":null,"hours":[0,24],"type":"regular"}],"carnegie":[{"base":3,"faction":null,"hours":[7,23],"type":"regular"},{"base":1,"faction":"OUTREACH","hours":[9,21],"type":"outreach"},{"base":1,"faction":"SECURITY","hours":[7,23],"type":"security"}],"doorway-ground":[{"base":2,"faction":null,"hours":[6,24],"type":"regular"},{"base":1,"faction":"OUTREACH","hours":[10,18],"type":"outreach"},{"base":1,"faction":"DEALERS","hours":[20,6],"type":"dealer"}],"merch-blanket":[{"base":3,"faction":"DEALERS","hours":[6,24],"type":"vendor"},{"base":3,"faction":null,"hours":[0,24],"type":"regular"},{"base":1,"faction":"DEALERS","hours":[18,6],"type":"dealer"}],"native-block":[{"base":2,"faction":null,"hours":[7,23],"type":"vendor"},{"base":2,"faction":"OUTREACH","hours":[8,22],"type":"outreach"}],"nw-corner":[{"base":2,"faction":null,"hours":[7,23],"type":"vendor"},{"base":1,"faction":"SECURITY","hours":[0,24],"type":"security"}],"retail-frontage":[{"base":2,"faction":"DEALERS","hours":[7,22],"type":"vendor"},{"base":3,"faction":null,"hours":[7,23],"type":"regular"},{"base":1,"faction":"DEALERS","hours":[18,6],"type":"dealer"}],"service-ground":[{"base":3,"faction":null,"hours":[7,12],"type":"regular"},{"base":2,"faction":"OUTREACH","hours":[8,20],"type":"outreach"},{"base":1,"faction":"SECURITY","hours":[8,18],"type":"security"}]},"dealerMeterBonusAt":30,"dealerMeterPenaltyAt":-30,"densityBands":[{"minPlaces":0,"mult":1.5},{"minPlaces":5,"mult":2.25},{"minPlaces":10,"mult":3},{"minPlaces":18,"mult":4}],"heatDealerCutAt":2,"lawPatrolAt":2,"maxPerZone":30,"outreachMeterBonusAt":30},
  "NPC_WEATHER_DIALS": {"alleyActivities":["restocking"],"coverActivity":"under-cover","coverRoles":["vendor","regular"],"coverZoneId":"carnegie_sw","huddleActivity":"huddling","huddleRoles":["dealer"],"huddleZoneId":"benches_south","openAnchorPattern":"pharmacy"},
  "PARTY_DIALS": {"endHour":7,"entryEarlyMin":0,"listLimit":20,"maxEntrants":100,"startHour":21,"tz":"America/Vancouver"},
  "PORT_DIALS": {"craneCount":2,"craneDropSec":2,"craneLiftSec":2.5,"craneSpeedPxPerSec":220,"emptySlotCards":14,"fieldMarginPx":360,"fieldMarginYPx":160,"parkSouthLat":49.28388,"precinctSouthLat":49.28357,"promenadeLat":49.28408,"shoreLat":49.2843,"sleepHazardBag":[{"count":12,"id":"quiet"},{"count":3,"id":"roust"},{"count":2,"id":"drug-box"},{"count":1,"id":"sealed"},{"count":1,"id":"crane-load"},{"count":1,"id":"stowaway"}],"slotGapPx":176,"slotGapYPx":88,"slotHeightPx":520,"slotWidthPx":1280,"yardSouthLat":49.28362},
  "PRESS_DIALS": {"bodyMaxChars":4000,"flagshipMasthead":"THE CUTE CITY RAG","headingMax":120,"mastheadMax":80,"pageCap":8,"printBase":5,"printPerPage":2},
  "QUEST_DIALS": {"rewardCentsPerDollar":100},
  "REPLAY_DIALS": {"maxStoreSec":600,"tickHz":60,"windowSec":30},
  "SEWER_DIALS": {"cryptid":{"bodyChanceGivenGlimpse":0.045,"evidenceChancePerTypePerNight":0.06,"glimpseChanceGivenEvidence":0.18,"maxBodyEncountersPerNight":1,"note":"Evidence first, always: a body is only dealt on a night that already dealt a glimpse for that type, and a glimpse only on a night with evidence. Unconditional body rate = 0.06 x 0.18 x 0.045 = 0.000486 per type per night (x1.8 on storm nights), before the one-body-per-night cap.","stormMultiplier":1.8}},
  "SKYTRAIN_TUNING": {"cooldownSeconds":0.75,"interactionRadius":56,"labelSize":10,"platformHeight":18,"platformWidth":58,"promptSize":11},
  "SLEEP_DIALS": {"detectionPerHour":3.4,"detectionThreshold":1,"maxDigsPerNight":2,"nightHours":8,"rosterBlankCards":2,"rosterDraws":3,"roughTiers":["street","doorway"],"spotPhysics":{"couch":{"barrierMin":35,"concealment":0.8,"light":0.3,"noise":0.35},"doorway":{"barrierMin":3,"concealment":0.3,"light":0.7,"noise":0.6},"lockup":{"barrierMin":45,"concealment":0.85,"light":0.25,"noise":0.3},"shelter":{"barrierMin":20,"concealment":0.7,"light":0.5,"noise":0.4},"squat":{"barrierMin":8,"concealment":0.55,"light":0.4,"noise":0.5},"street":{"barrierMin":0,"concealment":0.05,"light":0.9,"noise":0.7}},"sweepBag":[{"count":1,"id":"sweep"},{"count":3,"id":"none"}],"sweepDetectionPerHour":5.6,"sweepRadiusPx":110,"sweepSpeedPxPerHour":420,"ticksPerHour":6,"weatherBag":[{"count":3,"id":"clear"},{"count":2,"id":"rain"},{"count":1,"id":"wind"},{"count":1,"id":"storm"}]},
  "STAIN_DIALS": {"cinemaProgrammeLimit":5,"cinemaZone":"pigeon-park","deathTithe":0.1,"digMax":0.9,"digMin":0.1,"ghostAlphaClutch":0.6,"ghostAlphaDrip":0.6,"ghostAlphaFlat":0.6,"ghostAlphaGolden":0.85,"ghostAlphaPale":0.5,"ghostDripAlphaFactor":0.7,"ghostSampleMax":6,"ghostScaleYFlat":0.25,"lockerSlots":4,"zoneStainCap":50},
  "START_SCREEN_DIALS": {"closeupHeight":1659,"closeupUrl":"assets/machine-001/closeup-play-screen.jpg","closeupWidth":945,"loadTimeoutMs":5000,"spriteHeight":1536,"spriteUrl":"assets/machine-001/sprite.jpg","spriteWidth":1024},
  "STEALTH_DIALS": {"carryOpenFactor":1.25,"exposedAbove":0.67,"hiddenBelow":0.34,"minLightFactor":0.25,"minVisibility":0.05,"runFactor":1.3,"stillFactor":0.55,"walkSpeedPxS":90},
  "STORE_DIALS": {"characterBonusCap":3,"currency":"USD","inventoryBaseSlots":8,"inventoryBonusCap":10,"inventorySlotsPerPurchase":2,"lockerBaseSlots":4,"lockerBonusCap":12,"lockerSlotsPerPurchase":4,"paymentProvider":"none"},
  "STREETLIFE_DIALS": {"arrestConfrontS":25,"arrestLedPx":360,"bags":{"dense":["od","hustle","fight","hustle","arrest","od","hustle","fight"],"sparse":["none","hustle","none","od","none","hustle","fight","none","arrest","none"]},"durationsS":{"arrest":[90,170],"fight":[45,90],"hustle":[60,170],"od":[120,175]},"fightSwingPx":28,"odFallS":1.2,"odResponderDelayS":45,"slotMinutes":3},
  "STREET_LIFE_DIALS": {"congaCountBase":13,"congaCountRange":13,"congaSpacingPx":120,"congaSpeedPxPerMin":4797,"smokesItem":"cigarettes","smokesPrice":4},
  "SURVIVAL_DIALS": {"coldDamagePerGameHour":8,"coldGainPerMinAtFullRate":30,"coldStart":0,"coldWarmPerGameHour":12,"dayLengthSec":300,"eatRestore":35,"exhaustionDamagePerGameHour":4,"exhaustionDrainPerGameHour":5,"exhaustionSleepRestorePerGameHour":14,"exhaustionStart":0,"exposureDamageThreshold":70,"hazardBreakHour":7,"hazardDayFloor":0.08,"hazardPeak":1,"hazardPeakEndHour":4,"hazardPeakStartHour":3,"hazardRiseStartHour":22,"hungerDrainPerGameHour":5,"hungerSleepDrainFactor":0.5,"hungerStart":100,"odDamagePerGameHour":30,"odWindowGameHours":2,"sanityHousedPerGameHour":3,"sanityRoughPerGameHour":-2,"serviceCloseHour":22,"serviceOpenHour":7,"starveDamagePerGameHour":6,"wetDryPerGameHour":10,"wetGainPerMinAtFullRate":30,"wetSleepRestoreFactor":0.4,"wetSleepThreshold":50,"wetStart":0},
  "SYNC_DIALS": {"batchMax":50,"endpoint":"https://skidz-governor.cutecity.workers.dev","maxChainRetries":3},
  "TEAMJERKS_DIALS": {"pixelsPerMeter":32,"settleCandidates":64,"slotMinutes":3,"spawnClearPx":64},
  "TRAIN_DIALS": {"ballastSpeedFactor":0.75,"consistHalfWidthM":1.6,"railHalfWidthM":0.9},
  "TRANSIT_CONFIG": {"baseUrl":"https://translink-repeater.cutecity.workers.dev","boardRadiusM":7,"dwellS":4,"dwellSpeedMaxMps":0.5,"evasionHeat":25,"fareCents":310,"maxExtrapolateS":120,"originLat":49.32,"originLon":-123.17,"pixelsPerMeter":32,"refreshMs":20000,"simDefaultHeadwayS":300,"simDefaultSpeedPxS":140,"staleAfterS":90},
  "WALL_DIALS": {"buffsPerDawn":3,"coverPadPx":0,"longevityRepCap":10,"longevityRepPerHour":0.25,"maxPointsPerStroke":512,"maxStrokes":64},
  "WASHROOM_DIALS": {"accidentChancePerHour":0.25,"alleyHealthDelta":-2,"alleySanityDelta":-6,"buildingAt":50,"cleanerShare":0.18,"desperateAt":90,"desperateReachM":250,"facilityHealthDelta":1,"facilitySanityDelta":3,"lawReportDelta":10,"needDrinkBoostPerGameHour":7,"needFillPerGameHour":14,"outOfServiceMaxHours":4,"outOfServiceMinHours":1,"passedOutShare":0.12,"urgentAt":75},
  "WATERFRONT_DIALS": {"anchoredMax":3,"anchoredMin":1,"freighterLaneLat":49.292,"lonsdaleApronDepthM":35,"lonsdaleApronWidthM":70,"promenadeDepthM":25,"stationApronDepthM":60,"stationApronWidthM":110,"tugLaneLat":49.2905},
  "WEATHER_CONFIG": {"coldRateOffsetC":1,"coldRatePerDegree":0.1,"coldThresholdC":2,"lat":49.2815,"lon":-123.1,"nightEndHour":7,"nightStartHour":22,"offlineRain":0.35,"offlineWetRateFactor":0.5,"refreshMs":600000,"rushWindows":[[7,9],[16,18]],"timezone":"America/Vancouver","wetRatePerMm":0.25,"wetRateRainingBump":0.1},
  "WITNESS_DIALS": {"actNoise":{"burn":"loud","dealing":"street","digging":"quiet","painting":"street","violence":"loud"},"actSeverity":{"burn":3,"dealing":2,"digging":1,"painting":1,"violence":3},"defaultReaction":"ignore","hearAttention":0.5,"heardCapsReaction":"watch","noiseRadiusPx":{"crash":1280,"loud":720,"quiet":160,"street":360},"noticeThreshold":1,"perceptionPerS":1.6,"reactions":[{"act":"*","minSeverity":1,"reaction":"confront","role":"grandmother"},{"act":"*","minSeverity":1,"reaction":"report","role":"law"},{"act":"violence","minSeverity":1,"reaction":"confront","role":"security"},{"act":"burn","minSeverity":1,"reaction":"confront","role":"security"},{"act":"*","faction":"LAW","minSeverity":1,"reaction":"report"},{"act":"dealing","faction":"SECURITY","minSeverity":1,"reaction":"report"},{"act":"*","faction":"SECURITY","minSeverity":1,"reaction":"watch"},{"act":"burn","faction":"DEALERS","minSeverity":1,"reaction":"confront"},{"act":"violence","faction":"DEALERS","minSeverity":1,"reaction":"watch"},{"act":"digging","faction":"DEALERS","minSeverity":1,"reaction":"watch"},{"act":"*","faction":"DEALERS","minSeverity":1,"reaction":"ignore"},{"act":"violence","faction":"OUTREACH","minSeverity":1,"reaction":"flee"},{"act":"*","faction":"OUTREACH","minSeverity":1,"reaction":"watch"},{"act":"violence","faction":"CIVILIAN","minSeverity":1,"reaction":"report"},{"act":"burn","faction":"CIVILIAN","minSeverity":1,"reaction":"report"},{"act":"*","faction":"CIVILIAN","minSeverity":1,"reaction":"watch"}],"reportLawDelta":10,"reportToLawS":4,"reportToPhoneS":12,"suspiciousAbove":0.25,"visionHalfAngleDeg":55,"visionMinRangeScale":0.35,"visionRangePx":1040},
  "ZONE_DIALS": {"deadReckonCapMs":250,"designConcurrent":100,"eventBudgetPerS":500,"frameBufferMs":1500,"interpDelayMs":200,"moveSendHz":4,"resumeTtlS":300,"tickHz":10},
  "ZONE_STATUS_DIALS": {"basePresence":{"anchored-retail":{"DEALERS":1,"LAW":1,"OUTREACH":0,"SECURITY":1},"bar-frontage":{"DEALERS":1,"LAW":1,"OUTREACH":0,"SECURITY":1},"bench-ground":{"DEALERS":2,"LAW":1,"OUTREACH":0,"SECURITY":0},"benches":{"DEALERS":3,"LAW":1,"OUTREACH":0,"SECURITY":0},"carnegie":{"DEALERS":0,"LAW":0,"OUTREACH":2,"SECURITY":1},"doorway-ground":{"DEALERS":1,"LAW":0,"OUTREACH":1,"SECURITY":0},"merch-blanket":{"DEALERS":2,"LAW":1,"OUTREACH":0,"SECURITY":0},"native-block":{"DEALERS":0,"LAW":0,"OUTREACH":2,"SECURITY":0},"nw-corner":{"DEALERS":1,"LAW":1,"OUTREACH":0,"SECURITY":1},"retail-frontage":{"DEALERS":2,"LAW":1,"OUTREACH":0,"SECURITY":0},"service-ground":{"DEALERS":0,"LAW":0,"OUTREACH":2,"SECURITY":1}},"heavyAt":3,"lightAt":1,"meterHigh":30,"meterLow":-30,"occupantCap":3,"presentAt":2},
  "ZONE_UI_DIALS": {"namePx":12,"padPx":10,"rowGapPx":4,"tagPx":10}
}
```

---

## Addendum v3 — Wave 15 map render (2026-11-23, Lane A)

Two new registries sheeted. MAP_RENDER_DIALS landed with
the map render optimization (receipts/MAP-RENDER-laneA.md);
STORE_DIALS (Lane B's WO-201 store work) landed in the
tree *during* this wave and the checker caught it — folded
in here by live capture, per the audit method. The tree
now carries **35 registries** (34 named exports + systems
`Dials`).

### MAP_RENDER_DIALS — client/js/map.js (Wave 15, Lane A)

| Dial | Value | Meaning |
|---|---|---|
| cullMarginPx | 0 | px beyond the view edge a draw op may approach before culling drops it; ops are dropped only when strictly disjoint from the margin-expanded view, so at 0 every dropped op is provably off-screen |

### STORE_DIALS — client/js/systems/store-catalog.js (WO-201, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| currency | "USD" | store currency |
| lockerBaseSlots | 4 | locker base slots (mirrors STAIN_DIALS.lockerSlots; the WO-202 suite asserts they agree) |
| lockerSlotsPerPurchase | 4 | locker slots granted per purchase |
| lockerBonusCap | 12 | cap on purchased locker bonus slots |
| inventoryBaseSlots | 8 | carried-inventory base slots |
| inventorySlotsPerPurchase | 2 | inventory slots granted per purchase |
| inventoryBonusCap | 10 | cap on purchased inventory bonus slots |
| characterBonusCap | 3 | cap on extra concurrent characters |
| paymentProvider | "none" | the WO-201 payment swap point; 'none' = no provider wired, every purchase refused 'payment-not-configured' (server env overrides there; the client never pays) |

- **Door**: neither MAP_RENDER_DIALS nor STORE_DIALS is
  reachable through credits.js `DIAL_REGISTRIES` — the
  door gap grows from the 11 Addendum v2 names to **13**.
  **FINDING for the door's owner (Lane C)** — this sheet
  does not edit credits.js. Proposed door keys:
  `mapRender`, `store`. `tools/dial_sheet_test.mjs`
  names all 13 in its expectation, updated in the same
  commit.

---

## Addendum v4 — Wave 17 reconciliation (2026-11-23, Lane A)

The door gap is **closed**. Lane C's Wave 14 wired the
13 Addendum v2/v3 registries into credits.js
`DIAL_REGISTRIES` under the keys this sheet proposed
(receipts/CREDITS-DOOR-laneC.md), Wave 14 Unit 2 added
MERCH_DIALS (`merch`), and Wave 15 Unit 1 added
EPISODE_DIALS (`episodes`) once its module committed
(receipts/DOOR2-laneC.md). The door now carries **36
static entries + the live `systems` getter**. The tree
carries **37 named registries** (36 named exports +
systems `Dials` = 38 sheeted names); the snapshot above
is re-captured live at this addendum. Three registries
are new to the sheet:

### EPISODE_DIALS — client/js/systems/episodes.js (WO-203, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| packageFormat | "skidz-episode/1" | the episode package format tag; a package of any other format is refused at verify |
| soldVia | "itch / the game's site" | where an episode is sold (spec 7.3); named in every gate refusal, so a closed district always says where the fare is paid |

### MERCH_DIALS — client/js/v1-merch.js (Lane C, Wave 14)

The DIALS2 scan's buried constants, relocated — values
unchanged, a relocation not a retune (receipts/
MERCH-DIALS-laneC.md).

| Dial | Value | Meaning |
|---|---|---|
| interactRangePx | 72 | trade proximity (was INTERACT_RANGE) |
| sidewalkOffsetPx | 16 | stall stand-off from the road edge (was SIDEWALK_OFFSET) |
| maxSalesRecords | 120 | sealed sales-book window (was MAX_SALES_RECORDS) |
| phaseStep | 0.73 | stall render phase factor |
| bobRatePerSec | 2 | stall label bob frequency |
| browseNotifySec | 2.5 | browse-result notification hold |

### ZONE_DIALS — client/js/systems/zone-net.js (WO-301, Lane B)

| Dial | Value | Meaning |
|---|---|---|
| tickHz | 10 | zone state broadcast rate (plan) |
| moveSendHz | 4 | client presence updates per second |
| eventBudgetPerS | 500 | plan acceptance ceiling: events/s per zone DO |
| designConcurrent | 100 | plan design point: concurrent per zone (50–100) |
| interpDelayMs | 200 | render trails snapshots by this |
| deadReckonCapMs | 250 | extrapolation cap past the newest snapshot |
| resumeTtlS | 300 | a resume token's life |
| frameBufferMs | 1500 | snapshot history kept for interpolation |

- **Door**: EPISODE_DIALS and MERCH_DIALS are wired
  (above). ZONE_DIALS is **not** wired: zone-net.js is
  still Lane B's *uncommitted* WO-301 work-in-flight,
  named in receipts/DOOR2-laneC.md with the proposed
  door key **`zoneNet`** — wiring the door to an
  uncommitted file would commit credits.js against a
  moving target (the Wave 14 precedent). It is sheeted
  here by live capture from the on-disk module, per
  the mid-flight capture precedent (Waves 12/15), so
  the reconciliation covers the tree the factory
  actually runs; if Lane B's values move before the
  module commits, this snapshot is the bell that
  rings. The door gap is therefore exactly
  **one named registry (ZONE_DIALS)**;
  `tools/dial_sheet_test.mjs` names it alone in its
  expectation, updated in the same commit. When
  zone-net.js commits and the door wires `zoneNet`,
  the expectation goes to `[]` and the gap check
  becomes a pure closure assertion.

## Addendum v5 — Wave 18: the closure landed, and the tree grew (2026-11-23, Lane A)

The v4 prediction held. zone-net.js committed
(6d198a7) and Lane C's Wave 16 wired `ZONE_DIALS` as
`zoneNet` (receipts/DOOR3-laneC.md, e1af06b) — the door
now carries **37 static entries + the live `systems`
getter**, and every registry of the DOOR3 set is
reachable through it. The v4 mid-flight flag is
resolved: ZONE_DIALS' committed values equal the
Wave 17 capture — this addendum's live re-capture
changed **zero** existing snapshot values. Lane A's
checker is flipped to match (door count 37; the gap
check ran as the pure closure assertion and passed
for that whole set).

The gap did not stay empty, and the bell is why we
know: Lane B's next module, `client/js/systems/
party.js` (WO-302), is in the tree uncommitted and
exports a new registry. The tree now carries **38
named registries** (39 sheeted names with systems
`Dials`); the snapshot above is re-captured live at
this addendum, PARTY_DIALS captured from the on-disk,
uncommitted module under the v4 precedent — if Lane
B's values move before the module commits, the
snapshot check is the bell that rings. The door gap
is therefore exactly **one named registry
(PARTY_DIALS)**; proposed door key `party`. When
party.js commits and the door wires it, the
expectation returns to `[]`.

### PARTY_DIALS — client/js/systems/party.js (WO-302, Lane B, in flight)

| Dial | Value | Meaning |
|---|---|---|
| tz | "America/Vancouver" | RFC-001 D2: real Vancouver time |
| startHour | 21 | doors: the night starts at 21:00 |
| endHour | 7 | 7am: dawn, scoring closes (dawn.js mirror) |
| entryEarlyMin | 0 | doors open AT startHour; early entry only ever widens your own window backwards |
| maxEntrants | 100 | the zone design point (WO-301) |
| listLimit | 20 | parties listed per zone read |

## Addendum v6 — Wave 19: the PARTY closure landed, and the tree grew again (2026-11-23, Lane A)

The v5 prediction's other half held. party.js
committed (d4d6ab0) and Lane C's Wave 17 wired
PARTY_DIALS as `party` (receipts/DOOR4-laneC.md,
bc8e47f) — the door now carries **38 static entries +
the live `systems` getter**, and every registry of
the DOOR3 set plus PARTY_DIALS is reachable through
it. PARTY_DIALS' committed values equal the v5
mid-flight capture: this addendum's live re-capture
changed **zero** existing snapshot values. Lane A's
checker is flipped to match (door count 38; for that
whole set the gap check is the pure closure
assertion, and the missing list for it is **empty** —
the closure the checker now asserts outright).

The gap did not stay empty, and the bell is why we
know — the same shape as v5: Lane B's next module,
`client/js/systems/federation.js` (WO-402, Phase 4
federation), is in the tree uncommitted and exports
a new registry. The tree now carries **39 named
registries** (40 sheeted names with systems `Dials`);
the snapshot above is re-captured live at this
addendum — its **only** change is FEDERATION_DIALS'
addition, zero existing values moved. FEDERATION_DIALS
is captured from the on-disk, uncommitted module
under the v4 precedent — if Lane B's values move
before the module commits, the snapshot check is the
bell that rings. The door gap is therefore exactly
**one named registry (FEDERATION_DIALS)**; proposed
door key `federation`. When federation.js commits
and the door wires it, the expectation returns to
`[]`.

### FEDERATION_DIALS — client/js/systems/federation.js (WO-402, Lane B, in flight)

| Dial | Value | Meaning |
|---|---|---|
| attestationTtlS | 86400 | how long a home block's word stands abroad (24 h; the issuing block's operator may override by env, FEDERATION_ATTESTATION_TTL_S) |
| carrySource | "federation-carry" | entitlement-chain source stamped on a locker item carried in from its home block |
| defederatedSource | "federation-defederated" | entitlement-chain source stamped when a carried item's home block is defederated |

---

## Addendum v7 — Wave 21: DIALOGUE_UI_DIALS sheeted (2026-11-23, Lane A)

U-045 (Lane C Wave 19, receipts/U-045-laneC.md)
built the dialogue box and created DIALOGUE_UI_DIALS
on client/js/ui.js — and, by the ZONE_UI_DIALS
precedent, doored it in the same unit as
`dialogueUi` (credits_test 65/65). The sheet lagged
one registry; this addendum closes the lag. The
registry is live-captured from the committed module
(2b9f7a8): the snapshot above gains exactly one
entry, DIALOGUE_UI_DIALS, and **zero** existing
values moved — FEDERATION_DIALS included: its
committed values (federation.js, 0d1daad) equal the
v6 mid-flight capture exactly, so the bell stayed
silent through its landing. The tree now carries
**40 named registries** (41 sheeted names with
systems `Dials`); the door carries **39 static
entries + the live `systems` getter**. The one
remaining door gap is unchanged and named:
FEDERATION_DIALS, committed but not yet doored —
its wiring under the proposed key `federation` is
Lane C Wave 20 work, in flight. When it lands, the
expectation returns to `[]` and the checker asserts
full closure outright.

### DIALOGUE_UI_DIALS — client/js/ui.js (U-045, Lane C)

| Dial | Value | Meaning |
|---|---|---|
| namePx | 13 | speaker name font size (pre-scale) |
| textPx | 13 | line font size (pre-scale) |
| optionPx | 12 | option row font size (pre-scale) |
| attributionPx | 9 | OSM credit font size (pre-scale) |
| tagPx | 9 | offline tag font size (pre-scale) |
| padPx | 12 | box padding |
| rowGapPx | 6 | gap between box rows |
| bottomPx | 24 | box offset from the canvas bottom (the prompt's) |
| maxWidthPx | 640 | widest box, px (before canvas margins) |
| maxTextLines | 3 | the line wraps to at most this many rows |
| dripMax | 7 | max paint drips under the top rule |
| dripLenMaxPx | 14 | longest drip, px |

---

## Addendum v8 — Wave 24: FULL CLOSURE (2026-11-23, Lane A)

The last named gap is closed. FEDERATION_DIALS —
whose module (client/js/systems/federation.js,
WO-402) committed in 0d1daad with values equal to
this sheet's DIALS5 mid-flight capture — was wired
into credits.js DIAL_REGISTRIES as `federation` by
Lane C Wave 20 (receipts/DOOR5-laneC.md, fa3fed1;
credits_test 67/67, identity + snapshot proof).
Lane A's checker is flipped to match: door count
39 → **40 static entries + the live `systems`
getter**, and EXPECTED_MISSING is now **`[]`** —
the gap check is the pure closure assertion
outright, no longer an assertion about a named
remainder.

**FULL CLOSURE, stated plainly:** every registry
in the tree is sheeted AND doored. The tree
carries **40 named registries** (41 sheeted names
with systems `Dials`); the snapshot above equals
the live values for every one of them (this flip
changed **zero** sheeted values — FEDERATION_DIALS'
committed values are the values already captured);
and the door reaches every one of them by object
identity. The missing list is **empty**, with zero
named gaps and zero unnamed ones: the checker run
at this addendum reports `missing=` (empty) and
**DIAL SHEET OK: 128/128**.

The bell still stands: if a future module grows a
new registry, the tree count, the snapshot, and
the door gap each go red by name until the new
registry is sheeted and doored — the same designed
posture that caught PARTY_DIALS, FEDERATION_DIALS,
and every gap before them.

---

## Addendum v9 — Closure Lane G (witness + stealth)

Two registries arrive with the witness organelle, doored
by their creating unit (credits.js keys `witness` /
`stealth`, identity-proven in tools/credits_test.mjs).
Values live-captured through credits.js `canonical()` at
landing; the machine-readable snapshot block above is NOT
edited by this addendum — the tree is mid-flight across
the closure lanes (DEALING_DIALS / HEAT_DIALS / QUEST_DIALS
also landing), so the snapshot re-capture + checker count
flip is the coordinator's closure pass, per the DIALS5
mid-flight precedent. This addendum is the sheet record
for the two registries until that pass.

### WITNESS_DIALS (client/js/systems/witness.js)

| Dial | Value | Meaning |
|---|---|---|
| visionRangePx | 1040 (32.5 m × the world's one scale) | cone reach at visibility 1 |
| visionMinRangeScale | 0.35 | reach scale at visibility 0 |
| visionHalfAngleDeg | 55 | cone half-angle on facing |
| perceptionPerS | 1.6 | attention/s at point blank, vis 1 |
| noticeThreshold | 1 | attention that becomes 'saw' |
| hearAttention | 0.5 | attention a heard act grants |
| suspiciousAbove | 0.25 | attention band: 'suspicious' |
| noiseRadiusPx | quiet 160 (5 m) / street 360 (11.25 m) / loud 720 (22.5 m) / crash 1280 (40 m) | dealt noise radii by class, in metres × the world's one scale |
| actSeverity | digging 1, painting 1, dealing 2, burn 3, violence 3 | reaction-table ordering |
| actNoise | digging quiet, painting street, dealing street, burn loud, violence loud | default noise class per act |
| reportToPhoneS | 12 | report travel delay, phone |
| reportToLawS | 4 | report travel delay, LAW body present |
| reportLawDelta | 10 | LAW meter cost of a landed report |
| heardCapsReaction | watch | heard-only witnesses never confront/report |
| defaultReaction | ignore | table fallthrough |
| reactions | 16 rows (role → faction) | the table itself; canonical capture below |

Canonical: `{"actNoise":{"burn":"loud","dealing":"street","digging":"quiet","painting":"street","violence":"loud"},"actSeverity":{"burn":3,"dealing":2,"digging":1,"painting":1,"violence":3},"defaultReaction":"ignore","hearAttention":0.5,"heardCapsReaction":"watch","noiseRadiusPx":{"crash":1280,"loud":720,"quiet":160,"street":360},"noticeThreshold":1,"perceptionPerS":1.6,"reactions":[{"act":"*","minSeverity":1,"reaction":"confront","role":"grandmother"},{"act":"*","minSeverity":1,"reaction":"report","role":"law"},{"act":"violence","minSeverity":1,"reaction":"confront","role":"security"},{"act":"burn","minSeverity":1,"reaction":"confront","role":"security"},{"act":"*","faction":"LAW","minSeverity":1,"reaction":"report"},{"act":"dealing","faction":"SECURITY","minSeverity":1,"reaction":"report"},{"act":"*","faction":"SECURITY","minSeverity":1,"reaction":"watch"},{"act":"burn","faction":"DEALERS","minSeverity":1,"reaction":"confront"},{"act":"violence","faction":"DEALERS","minSeverity":1,"reaction":"watch"},{"act":"digging","faction":"DEALERS","minSeverity":1,"reaction":"watch"},{"act":"*","faction":"DEALERS","minSeverity":1,"reaction":"ignore"},{"act":"violence","faction":"OUTREACH","minSeverity":1,"reaction":"flee"},{"act":"*","faction":"OUTREACH","minSeverity":1,"reaction":"watch"},{"act":"violence","faction":"CIVILIAN","minSeverity":1,"reaction":"report"},{"act":"burn","faction":"CIVILIAN","minSeverity":1,"reaction":"report"},{"act":"*","faction":"CIVILIAN","minSeverity":1,"reaction":"watch"}],"reportLawDelta":10,"reportToLawS":4,"reportToPhoneS":12,"suspiciousAbove":0.25,"visionHalfAngleDeg":55,"visionMinRangeScale":0.35,"visionRangePx":1040}`

### STEALTH_DIALS (client/js/systems/stealth.js)

| Dial | Value | Meaning |
|---|---|---|
| minLightFactor | 0.25 | visibility multiplier at light 0 |
| stillFactor | 0.55 | motion multiplier at speed 0 |
| walkSpeedPxS | 90 | at/below: motion factor 1.0 |
| runFactor | 1.3 | motion multiplier above walk speed |
| carryOpenFactor | 1.25 | product carried openly |
| hiddenBelow | 0.34 | band: 'hidden' |
| exposedAbove | 0.67 | band: 'exposed' |
| minVisibility | 0.05 | floor: nobody is a ghost |

Canonical: `{"carryOpenFactor":1.25,"exposedAbove":0.67,"hiddenBelow":0.34,"minLightFactor":0.25,"minVisibility":0.05,"runFactor":1.3,"stillFactor":0.55,"walkSpeedPxS":90}`

---

## Addendum v10 — S6b DIALS8: the closure flip (2026-11-23)

The closure wave grew the tree past the v8 closure, and
MANIFEST REFRESH 5 named the red: four registries stood
undoored (DEALING_DIALS, HEAT_DIALS, LIGHTING_DIALS,
QUEST_DIALS), the snapshot had never captured
WITNESS_DIALS / STEALTH_DIALS (v9 deferred their capture
to this pass), and two sheeted registries had moved
under it (JOBS_DIALS, SURVIVAL_DIALS). This addendum is
the DIALS5/7-pattern flip:

- **Door**: the four are wired into credits.js
  DIAL_REGISTRIES by identity under the keys `dealing`,
  `heat`, `lighting`, `quests`. Door count 42 → **46
  static entries + the live `systems` getter**; the
  missing list is **empty** again.
- **Snapshot**: re-captured over ALL registries (47
  names: the 46 tree registries + systems `Dials`).
  Added: DEALING_DIALS, HEAT_DIALS, LIGHTING_DIALS,
  QUEST_DIALS, STEALTH_DIALS, WITNESS_DIALS. Moved:
  JOBS_DIALS (Closure A grew the job book: paper-route /
  commission / crew-job kinds with their pay + dwell
  dials, unlockTier extended) and SURVIVAL_DIALS
  (Closure C's OD + sanity dials: odDamagePerGameHour
  30, odWindowGameHours 2, sanityRoughPerGameHour −2,
  sanityHousedPerGameHour 3). Every other value held.
- **Checker**: tree count 40 → 46, door count 40 → 46,
  EXPECTED_MISSING stays `[]` — full closure asserted
  outright again, honestly: the checker counts what the
  tree holds.

### DEALING_DIALS — client/js/systems/dealing.js (Closure B)

| Dial | Value | Meaning |
|---|---|---|
| gramsPerBag | 100 (down/rock/side/weed) | the bag the check weighs |
| weightToleranceGrams | 5 | the trust-check's honest band |
| cleanWeightFactors | [0.98, 1, 1.02] | dealt weight factors, clean |
| parmesanWeightFactors | [0.8, 0.85, 0.9] | dealt weight factors, cut with inert |
| fentanylWeightFactors | [1] | the cut weighs honest — the tell is not the scale |
| dealtPair | [down, rock] | the pair the hot-shot rule can touch (never side) |
| purityBags | 6 cards per product | side/weed bags carry no fentanyl-cut card — the locked rule, dealt |
| hotShotLawDelta | −5 | LAW meter move on a hot shot |
| digWorkMin | 20 | minutes of work a dig-through costs |
| catalogProducts | green_label → side, black_market → null, weed → weed | the sealed catalogues, mapped |
| vendorPrices | syringes 4 | the one priced consumable |

Canonical: `{"catalogProducts":{"black_market":null,"green_label":"side","weed":"weed"},"cleanWeightFactors":[0.98,1,1.02],"dealtPair":["down","rock"],"digWorkMin":20,"fentanylWeightFactors":[1],"gramsPerBag":{"down":100,"rock":100,"side":100,"weed":100},"hotShotLawDelta":-5,"parmesanWeightFactors":[0.8,0.85,0.9],"purityBags":{"down":["clean","clean","clean","clean","parmesan","fentanyl-cut"],"rock":["clean","clean","clean","clean","parmesan","fentanyl-cut"],"side":["clean","clean","clean","clean","clean","parmesan"],"weed":["clean","clean","clean","clean","clean","parmesan"]},"vendorPrices":{"syringes":4},"weightToleranceGrams":5}`

### HEAT_DIALS — client/js/systems/trust.js (Closure G)

| Dial | Value | Meaning |
|---|---|---|
| base | buying 2, dealing 6, digging 8, painting 5, selling 4 | heat per witnessed act kind |
| lawFactor | 0: 0.5, 1: 1, 2: 1.5, 3: 2 | scaled by the LAW band |
| presenceFactor | absent 0.5, light 0.75, present 1, heavy 1.5 | LAW presence at the act |
| concealedFactor | 0.5 | an act done hidden counts half |
| maxDelta | 25 | one act's heat ceiling |
| minutesCap | 30 | the accrual window cap |

Canonical: `{"base":{"buying":2,"dealing":6,"digging":8,"painting":5,"selling":4},"concealedFactor":0.5,"lawFactor":{"0":0.5,"1":1,"2":1.5,"3":2},"maxDelta":25,"minutesCap":30,"presenceFactor":{"absent":0.5,"heavy":1.5,"light":0.75,"present":1}}`

### LIGHTING_DIALS — client/js/ui.js (Closure F, U-088; WO-F1's values, live)

| Dial | Value | Meaning |
|---|---|---|
| dayAlpha | 0 | no darkness by day |
| nightAlpha | 0.74 | the night's depth at full dark |
| duskStartHour | 16.5 | darkening begins |
| nightStartHour | 19.5 | full night from |
| nightEndHour | 5 | full night until |
| dawnEndHour | 7.5 | light restored by |
| lampSpacingPx | 170 | streetlamp rhythm |
| lampRadiusPx | 64 | a lamp's pool |
| lampAlpha | 0.5 | lamp light strength |
| lampWarmth | '255, 196, 110' | lamp colour |
| maxLamps | 64 | lamps drawn per frame ceiling |
| interiorAlpha | 0.1 | interiors stay near-lit |
| playerRadiusPx | 46 | the body's own light pool |
| playerAlpha | 0.32 | its strength |

Canonical: `{"dawnEndHour":7.5,"dayAlpha":0,"duskStartHour":16.5,"interiorAlpha":0.1,"lampAlpha":0.5,"lampRadiusPx":64,"lampSpacingPx":170,"lampWarmth":"255, 196, 110","maxLamps":64,"nightAlpha":0.74,"nightEndHour":5,"nightStartHour":19.5,"playerAlpha":0.32,"playerRadiusPx":46}`

### QUEST_DIALS — client/js/systems/quests.js (Closure A)

| Dial | Value | Meaning |
|---|---|---|
| rewardCentsPerDollar | 100 | quest rewards land on the governor in cents, 1:1 |

Canonical: `{"rewardCentsPerDollar":100}`

## Addendum v12 — WO-5: PORT_DIALS sheeted (2026-11-23)

### PORT_DIALS — client/js/systems/port.js (WO-5, the Port of Vancouver)

| Dial | Value | Meaning |
|---|---|---|
| shoreLat | 49.2843 | the waterline's latitude; north of it is the inlet |
| promenadeLat | 49.28408 | the shore promenade's south edge (walkable) |
| parkSouthLat | 49.28388 | Crab Park's south edge |
| yardSouthLat | 49.28362 | the container yard's south edge |
| precinctSouthLat | 49.28357 | the rail strip's south edge — the precinct's floor |
| fieldMarginPx | 90 | the pile field's inset from the yard fence |
| fieldMarginYPx | 40 | its vertical inset |
| slotWidthPx | 320 | one pile slot wide (a seacan's footprint, roughly) |
| slotHeightPx | 130 | one pile slot deep |
| slotGapPx | 44 | the lanes between slots |
| slotGapYPx | 22 | the lanes between rows |
| emptySlotCards | 14 | empty cards in the day field's bag — the yard breathes |
| craneCount | 2 | gantry cranes working the yard |
| craneSpeedPxPerSec | 55 | a crane's travel speed |
| craneLiftSec | 2.5 | hook-down + lift time per move |
| craneDropSec | 2 | set-down time per move |
| sleepHazardBag | quiet×12, roust×3, drug-box×2, sealed×1, crane-load×1, stowaway×1 | the port sleep roll, public composition: 20 cards, 5 kill (25%) — shipped or crushed |

Canonical: `{"craneCount":2,"craneDropSec":2,"craneLiftSec":2.5,"craneSpeedPxPerSec":55,"emptySlotCards":14,"fieldMarginPx":90,"fieldMarginYPx":40,"parkSouthLat":49.28388,"precinctSouthLat":49.28357,"promenadeLat":49.28408,"shoreLat":49.2843,"sleepHazardBag":[{"count":12,"id":"quiet"},{"count":3,"id":"roust"},{"count":2,"id":"drug-box"},{"count":1,"id":"sealed"},{"count":1,"id":"crane-load"},{"count":1,"id":"stowaway"}],"slotGapPx":44,"slotGapYPx":22,"slotHeightPx":130,"slotWidthPx":320,"yardSouthLat":49.28362}`

## Addendum v14 — v13 integration: LABEL_DIALS + START_SCREEN_DIALS sheeted, snapshot re-captured at the life-size frame (2026-11-24)

The v13 integration pass (receipts/V13-INTEGRATION.md) closes
the sheet's standing remainders in one move: the tree grew
two registries after Addendum v13 — LABEL_DIALS (map.js,
the LIVE-DEFECTS floating-label dials) and
START_SCREEN_DIALS (start-screen.js, WO-START's Machine 001
start screen) — and the life-size rescale (32 px/m,
receipts/WORLD-SCALE.md) plus this pass's own restatements
moved five sheeted values (BUS_TUNING, PORT_DIALS,
STREETLIFE_DIALS, STREET_LIFE_DIALS, TRANSIT_CONFIG —
the port and street-life dials restated in metres, the
transit board radius restated as boardRadiusM, the
TRANSIT_CONFIG defaults restated to the compiled-world
origin). Both new registries are doored in credits.js
under the keys label / startScreen, the counts flip to
tree 52 / door 52, the gap expectation stays [], and the
machine-readable snapshot above is re-captured from the
live tree.

### LABEL_DIALS — client/js/map.js (LIVE-DEFECTS, 2026-11-23)

| Dial | Value | Meaning |
|---|---|---|
| nearPx | 1200 | full label alpha inside 37.5 m of the viewer |
| farPx | 2160 | labels gone beyond 67.5 m (before the topography sight bonus) |

Canonical: `{"farPx":2160,"nearPx":1200}`

### START_SCREEN_DIALS — client/js/start-screen.js (WO-START)

| Dial | Value | Meaning |
|---|---|---|
| artUrl | assets/machine-001/machine-001-skidz-on-the-block.jpg | the start art (Machine 001, Zack-supplied) |
| spriteUrl | assets/machine-001/sprite.jpg | the machine sprite, also drawn in-world at BC Place |
| artWidth / artHeight | 960 / 540 | the shell's contain-fit box |
| spriteWidth / spriteHeight | 341 / 512 | the authored sprite's aspect |
| dismissKeys | Enter, Space, KeyE | any of them dismisses, exactly once |

Canonical: `{"artHeight":540,"artUrl":"assets/machine-001/machine-001-skidz-on-the-block.jpg","artWidth":960,"dismissKeys":["Enter","Space","KeyE"],"spriteHeight":512,"spriteUrl":"assets/machine-001/sprite.jpg","spriteWidth":341}`

## Addendum v15 — Wave B/C backlog closure: the eight unsheeted registries sheeted + doored (2026-11-24)

The Wave B/C systems (WO-2/6/7/12/13/13b/14/15) each
landed a dial registry in the tree and none of them were
sheeted or doored — the designed bell rang: dial_sheet
stood at 169/180 with exactly these eight names red
(receipts/DEAD-FRAME-SWEEP.md named the remainder). This
pass sheets all eight below, wires them into the door in
credits.js by identity under their module keys, re-captures
the machine-readable snapshot over all 61 names, and flips
the counts to tree 60 / door 60 — the gap expectation
stays [], full closure re-asserted
(receipts/DIAL-SHEET-BACKLOG.md).

### WATERFRONT_DIALS — client/js/systems/waterfront.js (WO-2, Waterfront + SeaBus)

Stated in metres, resolved through M() in the module so a
rescale cannot shrink them silently.

| Dial | Value | Meaning |
|---|---|---|
| promenadeDepthM | 25 | walkable shore band south of the waterline |
| stationApronWidthM / stationApronDepthM | 110 / 60 | the station/terminal apron, centred between the feed station point and the berths |
| lonsdaleApronWidthM / lonsdaleApronDepthM | 70 / 35 | the far landing: a pier apron, not North Shore ground |
| freighterLaneLat | 49.2920 | derived: the crossing shape's mid-inlet band |
| tugLaneLat | 49.2905 | derived: inside the shape's northern reach |
| anchoredMin / anchoredMax | 1 / 3 | anchored freighters dealt per date, like the port field |

Canonical: `{"anchoredMax":3,"anchoredMin":1,"freighterLaneLat":49.292,"lonsdaleApronDepthM":35,"lonsdaleApronWidthM":70,"promenadeDepthM":25,"stationApronDepthM":60,"stationApronWidthM":110,"tugLaneLat":49.2905}`

### TRAIN_DIALS — client/js/systems/trainyards.js (WO-6, train yards)

| Dial | Value | Meaning |
|---|---|---|
| railHalfWidthM | 0.9 | the gauge band: 1.435 m gauge + clearance |
| consistHalfWidthM | 1.6 | a car's body is ~3 m wide; occupancy band |
| ballastSpeedFactor | 0.75 | on foot over gravel + ties |

Canonical: `{"ballastSpeedFactor":0.75,"consistHalfWidthM":1.6,"railHalfWidthM":0.9}`

### LONSDALE_DIALS — client/js/systems/lonsdale.js (WO-7, the off-map ride)

| Dial | Value | Meaning |
|---|---|---|
| boardRadiusM | 12 | how close to the northbound berth a body must be to board |

Canonical: `{"boardRadiusM":12}`

### GENDER_DIALS — client/js/systems/gender.js (WO-12, presentation + harassment)

Harassment is dealt to a scene, never to a person:
baseRate is the chance a dealt slot at full density in
daytime carries an event, per domain class; the dealt
rate scales by hour and density and caps at maxRate.

| Dial | Value | Meaning |
|---|---|---|
| baseRate | bar/stadium 0.40; streets/dtes/alley 0.34; construction-site/skytrain 0.28; downtown/sidewalk 0.26; lounge/office 0.22; park/bench/cafe 0.18; default 0.15 | per-domain-class scene rate |
| hourFactor | 22–04 ×1.35; 18–22 ×1.15; 04–07 ×0.70; 07–18 ×1.00 | first matching band wins |
| densityFloor | 0.35 | rate scales densityFloor + (1 − floor) × densityFactor |
| maxRate | 0.95 | the dealt rate never exceeds this |
| pedicabRate | 0.45 | pedicab attention, dealt by the same scene machinery |
| pedicabDomains | streets, dtes, downtown, sidewalk, stadium | where pedicab attention is dealt |
| reportLawDelta | 10 | one landed LAW report — witness.js's own delta, interchangeable at the governor |
| interventions | grandmother confront; law report; LAW report; SECURITY confront; OUTREACH step-in; CIVILIAN watch | bystander table, first matching row wins |
| defaultIntervention | watch | the row that fires when no table row matches |

Canonical: `{"baseRate":{"alley":0.34,"bar":0.4,"bench":0.18,"cafe":0.18,"construction-site":0.28,"default":0.15,"downtown":0.26,"dtes":0.34,"lounge":0.22,"office":0.22,"park":0.18,"sidewalk":0.26,"skytrain":0.28,"stadium":0.4,"streets":0.34},"defaultIntervention":"watch","densityFloor":0.35,"hourFactor":[[22,24,1.35],[0,4,1.35],[18,22,1.15],[4,7,0.7],[7,18,1]],"interventions":[{"action":"confront","role":"grandmother"},{"action":"report","role":"law"},{"action":"report","faction":"LAW"},{"action":"confront","faction":"SECURITY"},{"action":"step-in","faction":"OUTREACH"},{"action":"watch","faction":"CIVILIAN"}],"maxRate":0.95,"pedicabDomains":["streets","dtes","downtown","sidewalk","stadium"],"pedicabRate":0.45,"reportLawDelta":10}`

### TEAMJERKS_DIALS — client/js/systems/teamjerks.js (WO-13, the crews)

| Dial | Value | Meaning |
|---|---|---|
| slotMinutes | 3 | one interaction slot per crew per this many game-minutes |
| pixelsPerMeter | 32 | the v13 life-size frame (a literal second constant — the DEAD-FRAME-SWEEP doctrine nit, recorded there; the value is right) |
| spawnClearPx | 64 | a dealt body never lands within this of a player spawn point |
| settleCandidates | 64 | hash-dealt candidate positions tried per member before the member is left undealt |

Canonical: `{"pixelsPerMeter":32,"settleCandidates":64,"slotMinutes":3,"spawnClearPx":64}`

### BATHHOUSE_DIALS — client/js/systems/bathhouse.js (WO-13b, the TEAMJERKS bathhouse)

| Dial | Value | Meaning |
|---|---|---|
| pixelsPerMeter | 32 | the v13 life-size frame (same recorded nit as TEAMJERKS_DIALS) |
| spawnClearPx | 64 | a dealt body never lands within this of a player spawn point (teamjerks.js's own dial, same figure) |
| settleCandidates | 64 | deterministic settle candidates per dealt body |
| crewDiscount | 0.5 | goodwill at the crew threshold halves the door price |

Canonical: `{"crewDiscount":0.5,"pixelsPerMeter":32,"settleCandidates":64,"spawnClearPx":64}`

### SEWER_DIALS — client/js/systems/sewers.js (WO-14, sewers + cryptids)

The registry is data-carried: `SEWER_DATA.dials` out of
client/data/sewers.json. The cryptid ladder is evidence
first, always — a body only on a night that already dealt
a glimpse, a glimpse only on a night with evidence.

| Dial | Value | Meaning |
|---|---|---|
| cryptid.evidenceChancePerTypePerNight | 0.06 | tracks/sounds per type per night |
| cryptid.glimpseChanceGivenEvidence | 0.18 | a glimpse, given that night's evidence |
| cryptid.bodyChanceGivenGlimpse | 0.045 | a body, given that night's glimpse |
| cryptid.stormMultiplier | 1.8 | storm nights multiply the ladder |
| cryptid.maxBodyEncountersPerNight | 1 | one body per night, cap |
| cryptid (unconditional body rate) | 0.000486 / type / night | 0.06 × 0.18 × 0.045, before the cap (×1.8 on storm nights) |

Canonical: `{"cryptid":{"bodyChanceGivenGlimpse":0.045,"evidenceChancePerTypePerNight":0.06,"glimpseChanceGivenEvidence":0.18,"maxBodyEncountersPerNight":1,"note":"Evidence first, always: a body is only dealt on a night that already dealt a glimpse for that type, and a glimpse only on a night with evidence. Unconditional body rate = 0.06 x 0.18 x 0.045 = 0.000486 per type per night (x1.8 on storm nights), before the one-body-per-night cap.","stormMultiplier":1.8}}`

### WASHROOM_DIALS — client/js/systems/washrooms.js (WO-15, poop + washrooms)

The need meter runs on the existing survival vocabulary —
no parallel stats. Fills in ~7 game hours dry; relief at a
facility pays out on health + sanity, relief in an alley
costs both and, when witnessed, receipts to LAW.

| Dial | Value | Meaning |
|---|---|---|
| needFillPerGameHour | 14 | need accumulation per game hour (0 just went → 100 accident) |
| needDrinkBoostPerGameHour | 7 | extra per hour while a drink is fresh |
| buildingAt / urgentAt / desperateAt | 50 / 75 / 90 | urgency tiers on the meter |
| accidentChancePerHour | 0.25 | at desperate, per game hour (dealt by hash, never rolled) |
| desperateReachM | 250 | how far a desperate body will travel for a door that takes them |
| facilitySanityDelta / facilityHealthDelta | +3 / +1 | relief at a facility: dignity back, washed hands |
| alleySanityDelta / alleyHealthDelta | −6 / −2 | the alley: dignity + exposure/hygiene cost |
| lawReportDelta | 10 | the witnessed alley act, in witness.js's numbers |
| outOfServiceMinHours / outOfServiceMaxHours | 1 / 4 | the one dealt out-of-service window per site per day |
| cleanerShare | 0.18 | dealt occupancy: the orange-vest cleaner is present (site still usable) |
| passedOutShare | 0.12 | dealt occupancy: a passed-out occupant (site NOT usable) |

Canonical: `{"accidentChancePerHour":0.25,"alleyHealthDelta":-2,"alleySanityDelta":-6,"buildingAt":50,"cleanerShare":0.18,"desperateAt":90,"desperateReachM":250,"facilityHealthDelta":1,"facilitySanityDelta":3,"lawReportDelta":10,"needDrinkBoostPerGameHour":7,"needFillPerGameHour":14,"outOfServiceMaxHours":4,"outOfServiceMinHours":1,"passedOutShare":0.12,"urgentAt":75}`

### Named non-registries — pigs, dial, furniture, spritegen (checked, nothing to sheet)

Four Wave B/C systems carry tunables but export no
registry const matching the tree scan's contract
(`export const *DIALS|CONFIG|TUNING`), so there is
nothing for the sheet, the snapshot, or the door to hold
until their owning lanes export one:

- **pigs.js** (Wave B) exports the roster (PIGS,
  PIG_POWERS, BASE_PIGS, CHAUVINIST_PIGS) and the two
  behaviour machines' state/transition tables
  (AUTHORITY_STATES/TRANSITIONS, HARASSER_STATES/
  TRANSITIONS) — authored data and machines, no dial
  registry.
- **dial.js** (WO-19) keeps its levels in
  client/data/dial.json and exports DIAL_FRAMING,
  DIAL_DOCUMENTATION and NEUTRAL_DIAL_ID — the dial
  itself is data, not a registry const.
- **furniture.js** (WO-16) likewise: its types and
  dealing rules live in client/data/furniture.json
  (FURNITURE_DATA); no registry const is exported.
- **spritegen.js** (WO-11) exports composition tables
  (BUILDS, SKIN_TONES, SPRITE_LAYER_TABLE,
  WO11_ARTICLES, CELL/DETAIL_CELL, COMPOSE_ORDER) — art
  tables, no dial registry.

Sheeting any of the four means adding an exported
registry const to the system module — a system-side
change, named here for their owning lanes, not made by
this pass (receipts/DIAL-SHEET-BACKLOG.md).

*End of sheet. Audit findings (buried constants, doctrine
flags, the DIAL_REGISTRIES gap) live in
receipts/WO-X01-laneA.md; the WO-X04 addendum is receipted
in receipts/WO-X04-laneA.md; the Wave 5 addendum (A11Y
layout dials + PERF_DIALS) is receipted in
receipts/DIAL-SHEET-ADDENDUM-laneA.md; Addendum v2 (the
18 registries above, drift corrections, the 11-registry
door gap) is receipted in receipts/DIALS2-laneA.md;
Addendum v3 (MAP_RENDER_DIALS + STORE_DIALS, the
13-registry door gap) is receipted in
receipts/MAP-RENDER-laneA.md; Addendum v4 (the door
closure, EPISODE_DIALS + MERCH_DIALS + ZONE_DIALS,
the one-named-registry gap) is receipted in
receipts/DIALS3-laneA.md; Addendum v5 (the closure
landed, ZONE_DIALS' values held, PARTY_DIALS) is
receipted in receipts/DIALS4-laneA.md; Addendum v6
(the PARTY closure landed, FEDERATION_DIALS sheeted
mid-flight) is receipted in
receipts/DIALS5-laneA.md; Addendum v7
(DIALOGUE_UI_DIALS sheeted, door 39, the federation
gap alone remaining) is receipted in
receipts/DIALS6-laneA.md; Addendum v8 (FULL
CLOSURE — FEDERATION_DIALS doored, door 40, the
missing list empty, the checker asserting closure
outright) is receipted in
receipts/DIALS7-laneA.md; Addendum v9
(WITNESS_DIALS + STEALTH_DIALS sheeted + doored by
their creating unit, snapshot re-capture deferred to
the closure pass — the tree is mid-flight) is
receipted in receipts/CLOSURE-WITNESS-laneG.md;
Addendum v10 (S6b DIALS8: the four closure registries
doored, snapshot re-captured over all 47 names,
JOBS/SURVIVAL moves recorded, full closure re-asserted)
is receipted in receipts/S6B-FIXES.md. Addendum v11
(CAR_TUNING arrived doored by its creating unit — the
spawn & traffic rulings: cars run you over — snapshot
re-captured over all 48 names, tree 47 / door 47) is
receipted in receipts/SPAWN-TRAFFIC.md. Addendum v12
(PORT_DIALS arrived doored by its creating unit — WO-5,
the Port of Vancouver — snapshot re-captured over all
51 names, tree 50 / door 50; the same atomic re-capture
also carries WO-10's two street-life registries and its
NPC_SPAWN_DIALS retune, sheeted in their Addendum v11
sections above) is receipted in receipts/WO5-PORT.md. G4
manual section: this sheet is the dial chapter of the
manual; fold into docs/manual/SKIDZ-MANUAL.md at
integration.*
