# GAP AUDIT — CLUSTER: BODY, RIDES & GAMES

Ordered by the principal 2026-11-23 ("ALL GAPS … NON EXHAUSTIVE").
Scope of this cluster: food & healing, health & damage, the meters,
vehicles & rides, minigames. Sources read in full: the design spec
(`~/workspace/skidz/DESIGN-SPEC-2026-11-22.md`, 477 lines), the
production package (`docs/production-package/PRODUCTION-PACKAGE.md`,
U-001..U-150), and the code named in the brief (`survival.js`,
`sleep.js`, `player.js`, `v1-economy.js`, `v1-rides.js`,
`transit.js`, `minigames.js`, `stain.js`, `systems/*`), plus the
loop files that decide what is actually reachable (`main.js`,
`v1.js`, `v1-entities.js`, `v1-native-block.js`, `map.js`, `ui.js`,
`config.js`, `minigames-extra.js`, `systems/economy.js`).

Classifications: **WIRED** (reachable in the shipped loop, call
path named) / **BUILT-UNWIRED** (code exists, loop never reaches
it) / **PARTIAL** (the missing piece named exactly) /
**DESIGN-ONLY** (in the spec/package, no code) / **ABSENT** (not
in code, with the search that proves it).

Method note: every ABSENT below was searched across
`client/js/*.js` + `client/js/systems/*.js` (data files
`dtes-places.js`/`dtes-geometry.js` excluded from code greps and
searched separately where named).

---

## 1. FOOD & HEALING

### 1.1 The item catalog — WIRED as trade goods, not as food
`client/js/v1-economy.js` lines 1–11: ten items. The complete
food/drink inventory of the game is two entries:

- `soup` — "Emergency Soup", $3 buy / $1 sell, category
  `handoff`, description: *"A hot fictional handoff. Do not eat
  the merchandise."*
- `coffee` — "Rainy-Day Coffee", $4 buy / $2 sell, category
  `consumable`, description: *"A fictional warm drink with no
  simulated health claims."*

No catalog entry carries a hunger, health, or effect field of
any kind. The other eight items (phone, ditch_share, bicycle,
vendor_bike, collectible, spray_can, green_label, black_market)
are resale/handoff goods. There is no food item whose purpose
is to be eaten, and no drink item whose purpose is to be drunk.

### 1.2 Eating — BUILT-UNWIRED (the function exists; nobody calls it)
`survival.js:116` exports `applyEat(state, amount)` — restores
hunger by `SURVIVAL_DIALS.eatRestore` (35). The module's own
header (line 5) says eating *"is applyEat(), wired by whoever
owns the food items."* Nobody does: a grep for `applyEat` across
all of `client/js` returns only its definition and its dial.
Its only caller anywhere is its own test
(`tools/survival_test.mjs`).

Consequence, stated plainly: **hunger drains in the shipped
loop and the player has no way to eat.** Hunger falls at
5/game-hour (`updateSurvival`, consumed by `main.js`
`stepIntegration`), and at hunger 0 the character takes
starvation damage (§2). There is no eat verb, no consume verb,
no use-item path: a grep for eat/consume/use-item verbs across
the client finds no player-facing action of any of those kinds.

### 1.3 Buying food — WIRED (three doors, two different purses)
Food can be *bought*; it just can't be eaten.

- **Zone vendor encounters** — `minigames.js`
  `ENCOUNTER_DIALS.waresByKind`: vendors sell soup/coffee first
  in every zone kind; buys execute through `Economy.buy`
  (v1-economy pool). Wired via the encounter runner (§5.2).
- **Convenience stores** — `v1-entities.js` `interactPlace`:
  an open convenience place sells soup for $3 (jam state pool).
- **Mira** — `v1.js` `action()`: Space near Mira buys soup for
  $3 or sells her a phone for $10 (jam state pool). The soup is
  mission cargo (deliver to Eileen for $20), explicitly *"do
  not eat the merchandise."*

Note the split: encounter buys land in the v1-economy
inventory; Mira/convenience buys land in the jam `state`
inventory. Neither inventory has a consume path (§1.2).

### 1.4 The 907 real places — PARTIAL (geography real, eating absent)
`client/js/dtes-places.js` kinds, counted 2026-12-06: food 201,
pub 57, civic 37, services 33, convenience 27, pharmacy 18,
generic place 534. (When this audit was first written the file
carried 895 places — 525 generic, 55 pub, 36 civic; the 32 px
frame conversion added 12 street/way places just outside the old
rect edges, 0 removed, 0 coordinate changes, proven by multiset
diff in `receipts/WORLD-SCALE.md`. The 12 land as generic place
+9, pub +2, civic +1; food, services, convenience and pharmacy
counts are unchanged, so the mechanics gap below is unaffected.)
Places are drawn, annotated with zone ids, and
carry real opening hours (`businessStatus` in
`v1-entities.js`). But `interactPlace` implements mechanics
for exactly two kinds:

- `pharmacy` → healing (§1.5).
- `convenience` → sell a phone / buy soup (§1.3).

Every other kind — **all 201 food places, all 55 pubs, all
services and civic places** — falls through to a dialogue
showing the place's name and address. You can stand in a real
restaurant at its real address during its real hours and read
its address. You cannot eat there. There is no food-bank
mechanic: no place of any kind gives food away.

### 1.5 Healing paths — WIRED (three), with one design path missing
- **Pharmacy** — `v1-entities.js` `interactPlace`: open
  pharmacy, $5 → +25 HP, clears `slow`. The Native Block
  carries the same service as `recover()` in
  `v1-native-block.js` (price/healing from the place's service
  record, refused at full health). WIRED both ways.
- **Ambulance / fire medical** — `v1-entities.js`
  `updateMedical`: when `Player.stats.health < 45` (or
  `state.downed`), the ambulance or fire vehicle drives to the
  player, treats for ~3 s, sets health to **at least 70**, and
  charges $5. WIRED. (S4's guard stands: a body the death path
  owns is never treated or billed — `v1.js` `respawn()` stands
  the vehicles down.)
- **Respawn** — health restored to 100 at respawn (`v1.js:432`).
  That is death, not healing.
- **Rest** — **ABSENT as a healing path.** Sleeping restores
  exhaustion and lets wet/cold loads dry or warm
  (`survival.js`), but nothing in `sleep.js`,
  `simulateNight`, `dawn.js`, or `main.js`'s night flow ever
  restores health. The spec's §3.5 line *"dry sleep restores"*
  is implemented for the wet/cold *loads* only — a character
  who sleeps at 30 HP wakes at 30 HP.

### 1.6 Naloxone / overdose reversal — ABSENT
Searched `naloxone|narcan|overdose` across all client code:
the only hits are the **Overdose Prevention Society** as a
named POI in `dtes-places.js` (a place you can read the
address of) and the bag-type table in the orphaned jam economy
(§5.1). There is no overdose state, no OD event, no reversal
item, no bystander-rescue mechanic. Package U-057 ("Ambulance
OD Response System — spawn OD victim, ambulance routes to
location") is **PARTIAL at best**: the ambulance exists and
responds, but it responds to the *player's low health*, never
to an overdose, and no NPC OD victim exists to respond to.

---

## 2. HEALTH & DAMAGE

### 2.1 The health pool — WIRED
One pool: `Player.stats.health`, start 100 (`config.js`
`PLAYER`), owned by the character. Damage and healing from
every system below land on it; `main.js` applies survival's
returned damage at `main.js:431–433`; death is processed in
`v1.js` `update()` the step health reaches 0 (top and bottom
checks, S4).

### 2.2 Every damage source in the shipped loop — WIRED, enumerated
| Source | Amount | Evidence |
|---|---|---|
| Moving bus hit | 24 (cooldown 1.25 s) | `map.js` `stepTransit` hazard, `BUS_TUNING.hitDamage` from `minigames-extra.js` |
| Traffic vehicle clip | 5 | `v1-entities.js:496` via `context.damage` |
| Cybertruck swerve | 12 | `v1-entities.js:515` |
| Rival argument connects | 10 (cooldown 1.2 s, needs suspicion > 20) | `v1.js` `updateRival` → `damage(10, …)` |
| Suspicious puddle | 4 + `slow` 3 s (cooldown 8 s) | `v1.js` `updatePuddles` |
| Starvation | 6/game-hour at hunger 0 | `survival.js` `starveDamagePerGameHour`, applied `main.js:432` |
| Exposure | 8/game-hour when wet ≥ 70 **and** cold ≥ 70 | `survival.js` `coldDamagePerGameHour` |
| Exhaustion | 4/game-hour at exhaustion 100 | `survival.js` `exhaustionDamagePerGameHour` |

That is the complete list. A grep for every write that lowers
`Player.stats.health` across the client returns exactly these
call sites plus the retired bus sim (§5.4).

Not damage, but harm: the police pack (`v1-entities.js`
`updatePolice`) at suspicion > 60 catches the player, takes
$15 cash, and teleports them to a holding cell — state
violence with no HP cost.

### 2.3 Collapse — PARTIAL
- **Exhaustion collapse: WIRED.** `updateSurvival` fires
  `collapse` at exhaustion 100; `main.js` `stepIntegration`
  turns it into `beginNightSleep()` — the dealt night resolves
  against the body where it lies (§3.6 as designed).
- **`state.downed`: dead flag.** `updateMedical` dispatches on
  `health < 45 || state.downed`, and `v1.js` `respawn()` clears
  `state.downed` — but a grep for every write shows **nothing
  ever sets it true**. The downed state the ambulance system
  was built around cannot occur.
- **Overdose collapse: ABSENT** (§1.6). No substance the
  player can take exists in the loop at all, so there is
  nothing to overdose on.

### 2.4 Death and its causes — PARTIAL (death is real; causes are erased)
Death itself is fully wired: permadeath, stain, tithe, haunt
pointer (`main.js` `handleDeath`). But the *cause* is not:
`handleDeath` writes every stain with `cause: 'dead'`
(`main.js:627`) regardless of what killed the character — bus,
puddle, starvation, and exposure all produce the identical
record.

The stain layer was built for causes: `stain.js` `ghostSkin`
switches on `cause` — `'bus'` → flat skin, `'rain'/'cold'/
'wet'` → drip skin, `'dug'` → clutch skin, T4 → golden,
default pale. **In the shipped loop every player death takes
the default pale skin**, because no death ever writes one of
the named causes.

Against the principal's pitch and the design, these death
causes are **ABSENT as mechanics** (searched, no code):
overdose / hot shot (the pitch's "hot shot only on down and
rock"), a fake/parmesan bag hurting anyone, stabbing or any
weapon violence, being killed by another character. The only
character-on-character violence in the loop is the rival's
−10 argument (§2.2).

---

## 3. THE METERS

The design's resource list (§3.5 + spec §3.1/§3.2 + the
principal's pitch: cash, product, sanity, sleep, health, phone
battery, spray paint, rizz, aura) audited meter by meter.
Cash/product/spray/rep belong to other clusters; the body
meters are:

| Meter | Status | Evidence |
|---|---|---|
| Health | **REAL SYSTEM** | §2.1 — drained, healed, kills |
| Hunger | **REAL SYSTEM, NO REMEDY, NOT DISPLAYED** | `survival.js` drains it and starvation damages; `applyEat` uncalled (§1.2); the HUD (`ui.js` `drawHUD`) has no hunger bar |
| Wet | **REAL SYSTEM, NOT DISPLAYED** | `survival.js` load from real weather via `weather.js` `survivalEffects()`; no HUD element |
| Cold | **REAL SYSTEM, NOT DISPLAYED** | same as wet |
| Exhaustion / sleepiness | **REAL SYSTEM, DISPLAYED** | `survival.js` exhaustion; HUD sleep bar = `restedness(survival)`, written per step at `main.js:434`; collapse at 100 (§2.3) |
| Sanity | **HUD NUMBER ONLY** | `config.js` start 100; drawn as a HUD bar (`ui.js`); persisted in the save contract (`player.js` status). A grep for every write to `stats.sanity` returns only save-restore (`applyPlayerState`). No system in the game ever raises or lowers it |
| Phone battery | **HUD NUMBER ONLY** | Identical posture to sanity: start 100, HUD bar, save field, zero writers outside restore. The phone exists as a *trade good* (`phone` item) and the Fairy Phone as an orphaned module (§5.5); no battery ever drains |
| Rizz | **ABSENT** | Grep `rizz` across all client code: zero hits (the only matches in the tree are inside the word "drizzle" in `weather.js`) |
| Aura | **ABSENT** | Grep `aura`: zero hits in client code |

So of the pitch's nine resources, the body cluster's share
resolves to: two fully real (health, exhaustion), three real
but invisible and one of them unfixable (hunger, wet, cold),
two decorative numbers pinned at 100 forever (sanity,
battery), and two that do not exist (rizz, aura).

---

## 4. VEHICLES & RIDES

### 4.1 The U-046 roster — WIRED as data and a seam; the rides themselves are not rideable
`client/js/v1-rides.js`: fourteen rides as frozen data with
top speed and acceleration — wheelchair 0.5 m/s, crutches
0.4, electric wheelchair 2.0, mobility scooter 2.2, scooter
3.0, trick scooter 3.5, skateboard 4.0, rollerblades 5.0,
dog-skate 6.0, electric scooter 7.0, bicycle 8.0, e-skate
8.0, e-bike 11.0, BMX 12.0 m/s. `createRide()` instantiates
with px conversions from the world's one scale.
`player.js` carries the seam: `Player.ride`, `mount()`,
`dismount()`, `rideStats()` — with the module's own comment
stating the seam *"is instantiation only: the physics that
move the body by the ride's stats are U-047's unit, and
update() below is untouched by this one."*

### 4.2 U-047 ride physics — ABSENT (not built)
A grep for every consumer of the roster's stats
(`topSpeedPxS`, `rideStats`, `createRide`, `mount`) across the
client returns **no consumer outside `v1-rides.js`,
`player.js`, and `tools/rides_test.mjs`**. `Player.update()`
moves at `CONFIG.PLAYER.speed` and nothing else. No input
path mounts a roster ride, no acceleration curve exists, and
the package's U-047 acceptance (wheelchair at 0.5 m/s, BMX at
12 m/s under player control) cannot be performed in the game.
**The player cannot ride any of the fourteen roster rides
today.** Classification: roster BUILT, physics ABSENT — the
unit is PARTIAL at the seam exactly where its own receipt
left it.

### 4.3 The bicycle the player CAN ride — WIRED (jam vehicle, not the roster)
`v1.js` owns a single bicycle entity: E near it mounts,
`state.mounted` sets `CONFIG.PLAYER.speed = 310` flat
(`beforeUpdate`), E again dismounts and parks it. No
acceleration, no roster stats — the roster's bicycle is
8 m/s; the jam bike's 310 px/s is an unrelated arcade number.
A second bicycle is *buyable* from a street vendor
(`v1-entities.js` vendor offers): it adds a `vendor_bike`
inventory count and a drawn ride entity, but mounting still
goes through the one jam bike. PARTIAL against §3.4's
*"bike/trike per vehicle model."*

### 4.4 Buses — WIRED and rideable; fare ABSENT
The strongest vehicle system in the game. Call path:
`map.js` `rideBus(target)` (near a stop) → `transit.js`
`beginWait` → per-step `stepTransit` → `updateBoarding`
boards a dwelling vehicle (dwell flag on sim records; speed
≤ `dwellSpeedMaxMps` on live records), pins the rider to the
vehicle's interpolated position, alights at the next dwelling
stop. It runs identically over the bundled schedule
simulation and the live GTFS-RT feed, labelled honestly
(`statusLine()`). Route numbers are drawn on the buses
(`minigames-extra.js` `BUS_ROUTES`: R5/14/16/20/7/160, N20/
N35/N19 night buses — the pitch's roster).

- **Fare: ABSENT.** Package U-065 ("player pays exact fare to
  board") has no code: a grep for `fare` in `transit.js` and
  `map.js` returns nothing. Boarding is free.
- **SkyTrain: PARTIAL.** `transit.js` classifies Expo/
  Millennium/Canada/SeaBus routes in the live feed, but no
  train is boardable. What the loop offers is
  `minigames-extra.js`'s SkyTrain system via
  `Map.trySkyTrain`: two stations (Stadium–Chinatown,
  Main Street–Science World), E teleports between them. That
  is a fast-travel hop — the thing spec §3.4 says does not
  exist ("The SkyTrain is the fast travel, and it runs on
  TransLink's clock") — standing in for the rideable train
  the spec describes.
- **SeaBus: ABSENT** as anything the player can board.

### 4.5 The trike — PARTIAL (a job, not a vehicle)
There is no trike entity. `jobs.js` implements trike *shifts*
(T1-gated): fare phases over street-graph routes, with
`JOB_DIALS.trikePxPerSec: 200` used to compute expected times
and the tip function. The player walks (or jam-bikes) the
routes; the "trike" is the job's fiction and its pace dial.
Wired as work (main.js J rotation: errand → depot → trike),
absent as a rideable vehicle with a vehicle model.

### 4.6 Traffic and service fleets — WIRED (ambient), U-049/U-051 PARTIAL
`v1-entities.js` runs the ambient fleet the player dodges and
is served by: traffic types (Cybertruck, UPS, FedEx, MOTUS
pedicab, Amazon, Canada Post, transport truck, creepy van,
spray-paint box truck, cab — each named and drawn distinctly)
and service vehicles (police, ambulance, fire, garbage,
engineering, sweeper) with the behaviours in §1.5/§2.2.
Package U-050 (weather-affected *ride* dynamics, e-bike −30%
in rain) is **ABSENT for player rides** — weather does
modulate *traffic* (the v1-entities weather view's rain
factor), never a ride the player is on, because §4.2.

### 4.7 Ambient rides — BUILT as scenery
`v1-entities.js`'s `RIDE_SPECS` share the roster's ids/names
at jam speeds and are drawn in the world (wheelchairs,
scooters, skates). They are pacing scenery for NPC space, not
vehicles anyone mounts — the file's own convergence with the
roster is named as future work in `v1-rides.js`'s header.

---

## 5. MINIGAMES

### 5.1 The bag check / trust check — DESIGN-ONLY as a minigame (the headline gap)
The pitch's core interaction — *weigh the bag, trust-check
it, eat the loss if it's fentanyl or parmesan* — exists in
the game in two shadows and no substance:

- **The name, wired:** `minigames.js`'s dealer negotiation
  calls itself *"the bag check"* in its `because` trace. What
  it actually does: reads the catalog price of one item
  (`phone`) through the faction price band and shows the true
  number. No bag, no weight, no contents, no fake.
- **The machinery, orphaned:** the jam stall economy,
  `client/js/systems/economy.js`, is the only code that knows
  bags at all — `BAG_TYPES = ['clean', 'fake', 'parmesan']`,
  buyer orders carrying a dealt bag type, a pluggable
  `bagChecker`, a `wrongBag` handoff resolution with an
  `onWrongBag` handler and faction consequences. **Nothing
  imports it.** A grep for its import path across the client
  returns no importer; `client/index.html` loads only
  `js/main.js`, and `main.js` never reaches it. It survives
  as a complete, tested-at-the-jam, unreachable module:
  BUILT-UNWIRED.
- **The weighing itself: ABSENT.** No scale, no weight value,
  no guess-the-weight interaction exists in any file. The
  production package never specifies one either — its
  minigame units are U-091..U-095 (§5.3) — so the pitch's
  signature minigame is missing from both the plan and the
  game. DESIGN-ONLY, and the design document that should
  carry it (the spec) is silent on it: §3 of the spec has no
  bag mechanic at all.

### 5.2 The encounter runner — WIRED (this file's real content)
`minigames.js` today is not a minigame file; it is the
**encounter runner** (its own header says so: *"This file was
chartered for the core bag-check minigame. U-029 makes it the
encounter runner, and the bag-check lives where it always
belonged: inside the dealer negotiation"*). Wired call path:
`v1.js` population interact → `Entities.encounterInteract` →
`createEncounterRunner().interact()` — vendor **buy**, outreach/
security/law **talk** (npc-exchange lines), dealer
**negotiate** (quote, then take → `Economy.buy` at the band
price). Kind is typed by the dealt cast row, so a wrong-zone
encounter is unreachable by construction. All three kinds are
reachable in the loop today; none of them is a minigame in
the arcade sense — they are deterministic compositions from
live state, per the chance doctrine.

### 5.3 The package's minigame units (U-091..U-095)
- **U-091 spray** — WIRED as a system (`v1-spray.js`, imported
  by `v1.js`): stroke recording on registered surfaces. A
  press-cluster system; noted here because the package files
  it under minigames.
- **U-092 lockpicking** (timing minigame, 3 tumblers) —
  **ABSENT.** Grep `lockpick|tumbler`: zero hits.
- **U-093 dialogue haggling** — **PARTIAL.** Negotiation
  exists (§5.2) as price-band composition shown true; there
  is no haggle interaction, no counter-offer play, no
  minigame.
- **U-094 transit timing** ("tap when doors open", free ride
  or fare + LAW −2) — **ABSENT.** Grep finds no such mechanic;
  boarding (§4.4) has no timing game and no fare to waive.
- **U-095 minigame UI framework + touch fallback** —
  **ABSENT as a framework.** No minigame shell, no 'M' key
  opens anything; touch targets exist in the dialogue/input
  layer for other reasons.

### 5.4 minigames-extra.js — a mislabelled file: one retired sim, one wired system
The file's header claims *"Owns QTE, rhythm, and delivery
arcade interactions."* It contains none of those — a grep for
QTE/rhythm mechanics returns only the header comment. Its
actual contents:

- **The jam bus simulation** (`createBusSimulation` /
  `updateBusSimulation`, route deck, Frogger hits) —
  **BUILT-UNWIRED / retired.** No callers anywhere in the
  client (grep-verified). Its hazard semantics were
  deliberately moved into `map.js` `stepTransit` (§2.2);
  its `BUS_TUNING`/`BUS_ROUTES` data is still consumed by
  `map.js`, so the file is half data library, half dead sim.
- **The SkyTrain system** — WIRED (§4.4).

QTE, rhythm, and delivery minigames as such: **ABSENT** —
searched, present only as that one header sentence.

### 5.5 The Fairy Phone — BUILT-UNWIRED (orphaned)
`client/js/v1-secret.js` holds the jam's secret chain (the
pitch's phone-as-"mission fairy": chained calls, secret
network, hidden spawn zones; package U-116..U-125). A grep
for its importers across the client returns **none** — like
the stall economy (§5.1) it is a complete jam module the
integrated loop never loads.

### 5.6 Jam arcade interactions that DO survive in the loop — WIRED
Not in the spec, not in the package's minigame units, but
playable today in `v1.js`: dig spots (Space: find a phone or
$8), Brisket the dog (fetch the orange ball, +trust, $1 per
return, plus the `lucky_ball` upgrade hook in the catalog),
Marty's ditch-share IPO (pay $5, wait 20 s, collect $12), and
the rival argument (Space to start, §2.2 to regret). These
are the game's actual arcade interactions; the designed ones
(§5.3) mostly are not.

---

## 6. IN THIS CLUSTER BUT NOT NAMED IN THE PRINCIPAL'S LIST

Systems the design documents place in this cluster that the
principal's list (vehicles, dealing, combat, food/healing,
missions, money/drugs, minigames, storyline, art, sound,
customization, account creation) did not name:

1. **The Night Presses In** (spec §3.5) — **PARTIAL.**
   `survival.js` `hazardPressure()` is the exact curve
   (22:00 rise, 03:00–04:00 peak 1.0, 07:00 break) and is
   computed onto the survival state every tick — but
   `main.js` consumes only damage, restedness, and events
   from that state. Nothing in the loop reads
   `survival.hazard`: patrols run on v1-entities' own
   suspicion/faction pressure, and no desperation events key
   off the curve. The curve is built, correct, and nearly
   unconsumed.
2. **Sleep & being dug, dream stains, the city sweep**
   (spec §3.6) — **WIRED.** `sleep.js` dealt night +
   `simulateNight` + `stain.js` `digSleeper` (10–90% of cash
   on hand, the doctrine's named remainder), consumed by
   `main.js` `beginNightSleep` with causes named in the
   morning prompt; the sweep moves rough sleepers on.
   Dream stains are recorded on the account; the *replay*
   they point at rides the haunting layer (other cluster).
3. **The safe-cash vault** (package U-040) — **WIRED.**
   `player.js` `sleepAndDug`: survivors of the away night
   sweep to `account.safeCash`, structurally unreachable by
   digs and death, sealed into the economy book as dug events.
4. **Sleep-spot ladder as physics** (spec §3.6) — **WIRED.**
   Six tiers (street < doorway < squat < shelter < couch <
   lockup) carried by concealment/light/noise/barrier minutes
   in `SLEEP_DIALS.spotPhysics`; four spots placed in the
   loop by `main.js`'s spot registry (Carnegie shelter,
   Main doorway, Cordova couch, Pigeon Park squat).
5. **Service-vehicle behaviours** (package U-049/U-056..
   U-060) — **WIRED as jam fleet** (§4.6): police pack/jail,
   ambulance, fire, garbage, sweeper, engineering — distinct
   vehicles with distinct behaviour, though dispatched by
   jam triggers (suspicion, low health), not by a dispatcher
   system; U-054's "overdose event dispatches ambulance" has
   no event to dispatch from (§1.6).
6. **Weather as a survival input** (spec §2.5/§3.5) —
   **WIRED.** Real Vancouver weather (Open-Meteo, labelled
   offline fallback) drives wet/cold loads, traffic, and NPC
   routine overrides; it is a body system, not a visual.
7. **Harm-reduction information at real locations** (spec
   §5.8, diegetic advocacy) — **ABSENT beyond geography.**
   The Overdose Prevention Society and the services POIs
   exist as places (§1.4); no real service information is
   posted at any of them — interacting returns an address.
8. **Stamina** (spec §3.4: "hustle 9 km/h (stamina)") —
   **ABSENT.** Sprint is a flat speed (255 vs walk 180 in
   `v1.js` `beforeUpdate`) with no stamina pool, drain, or
   recovery anywhere (grep-verified against the meter table
   in §3: no stamina field exists in any state).

---

## 7. CLUSTER VERDICT — THE SHORT LIST

1. **You cannot eat.** Hunger is a real, damaging system
   whose only remedy (`applyEat`) has never been called by
   the game. (§1.2)
2. **You cannot ride the rides.** Fourteen roster vehicles
   exist as data; the physics unit (U-047) was never built.
   What moves you is a jam bicycle, a genuinely rideable bus,
   and a two-station SkyTrain teleport. (§4.1–4.4)
3. **The signature minigame does not exist.** No weighing, no
   trust-check play; the bag machinery that does exist sits
   in an orphaned jam module nothing loads, and the designed
   minigames (lockpick, haggle-play, transit timing) are
   likewise absent — the game's real minigame surface is the
   encounter runner plus four jam arcade toys. (§5)
4. **Two of the pitch's meters are wallpaper** (sanity,
   battery — drawn, saved, never moved) **and two are
   missing entirely** (rizz, aura). (§3)
5. **Death has no causes.** The stain layer renders cause
   skins the loop never writes; every death is recorded
   `'dead'`, and the pitch's lethal systems (OD, hot shot,
   fake bags, weapons) have no mechanics at all. (§2.4)
6. **Healing works** — pharmacy, ambulance, Native Block —
   the cluster's most complete system after the bus. (§1.5)

*Audit boundary: TEST/STATIC-VERIFIED — every claim above is
a file-and-grep fact about the tree at audit time; no
playtest was performed for this cluster.*
