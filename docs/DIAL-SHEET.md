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
| dwellS | 4 | sim vehicles pause this long at each stop (s) |
| dwellSpeedMaxMps | 0.5 | at/below this speed (m/s) a vehicle counts as dwelling (WO-X01 fix) |
| simDefaultSpeedPxS | 140 | sim route speed when a route omits speedPxS (WO-X01 fix) |
| simDefaultHeadwayS | 300 | sim headway when a route omits headwayS (WO-X01 fix) |
| originLat | 49.2845 | world projection origin — must match map.js DTES_DATA.meta |
| originLon | -123.112 | world projection origin — must match map.js |
| pixelsPerMeter | 8 | world scale — must match map.js |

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
| sweepDetectionPerHour | 3.2 | sweep detection rate |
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
| pixelsPerMeter | 8 | world scale (matches TRANSIT_CONFIG) |
| walkPxPerSec | 111 | §3.4 walk 5 km/h at 8 px/m |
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
| −19 | 1 | 10 | 0.8 | 150 |
| −49 | 2 | 35 | 1.0 | 220 |
| −100 | 3 | 60 | 1.15 | 300 |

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

*End of sheet. Audit findings (buried constants, doctrine
flags, the DIAL_REGISTRIES gap) live in
receipts/WO-X01-laneA.md; the WO-X04 addendum is receipted
in receipts/WO-X04-laneA.md; the Wave 5 addendum (A11Y
layout dials + PERF_DIALS) is receipted in
receipts/DIAL-SHEET-ADDENDUM-laneA.md. G4 manual section:
this sheet is the dial chapter of the manual; fold into
docs/manual/SKIDZ-MANUAL.md at integration.*
