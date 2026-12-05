# GAP AUDIT — ECONOMY & CRIME CLUSTER

Audit date: 2026-11-23 · Auditor: gap-audit lane (economy & crime)
Scope: drug dealing, ways to get money, ways to get drugs, combat &
violence, police & heat. Read-only audit — no code was changed.

Sources read in full: ~/workspace/skidz/DESIGN-SPEC-2026-11-22.md,
docs/production-package/PRODUCTION-PACKAGE.md, docs/RFC-001-VANITY-PRESS.md,
docs/RFC-002-THE-ESTATE-IS-THE-ENGINE.md. Code read or grep-proven:
client/js/{config, jobs, depot, v1-economy, v1-merch, minigames,
npc-exchange, v1, v1-entities, npc}.js, client/js/systems/{economy,
governor, factions, trust, dials, stealth, store, papers}.js,
client/data/merch-block.json, backend/src/store.js, client/js/main.js
(import list).

Classifications: WIRED (reachable in the shipped loop — call path
named) / BUILT-UNWIRED (module + tests exist, the loop never calls it)
/ PARTIAL (exactly what's missing is stated) / DESIGN-ONLY (in the
docs, no code) / ABSENT (nowhere — search noted).

THE HEADLINE, because everything else is commentary on it: **the
locked game's core verb — selling drugs to buyers — does not exist in
the shipped game.** The jam dealing engine survives as an orphaned
module nothing imports, and even it cannot complete a sale (its
bag-check callback was never implemented anywhere). What the shipped
loop calls "the bag check" is the player *buying a phone* from a
dealer. Every system built around dealing since (burn, faction
action, street tax) is complete, tested — and has no caller.

======================================================================
1. DRUG DEALING — end to end
======================================================================

## 1.1 The jam dealing engine — BUILT-UNWIRED (and internally incomplete)

`client/js/systems/economy.js` (319 lines) IS the Nov 21 pitch as
code: a stall, a buyer queue (max 5), buyers with factions
(down/rock/side) ordering `PRODUCT_TYPES = ['side','down','rock',
'weed']`, bags typed `BAG_TYPES = ['clean','fake','parmesan']`,
patience timers, day-over-day escalation (order size up, patience
down), and a handoff protocol: `serveNext()` → a `bagChecker`
callback → 'served' / 'wrong-bag' / 'missed-bag' events.

Evidence of orphaning: `grep "systems/economy" client/js/*.js
client/js/systems/*.js` returns no importer; main.js's full import
list (main.js:3–43) does not include it. Nothing calls its
`update()` or `draw()`.

Evidence of internal incompleteness: `serveNext()` refuses with
`{ ok:false, reason:'bag-check-unavailable' }` unless a `bagChecker`
function is supplied (systems/economy.js:218–219), and
`grep -rn bagChecker client/js tools` finds NO implementation —
only the consumer side inside this module and a comment in
minigames.js (see 1.2). Even wired, it could not serve one buyer.
Its `wrongBagHandler` likewise has no registrant anywhere.

Its numbers live on as data in `client/js/config.js` CONFIG.ECONOMY
(sidePrice 20 / downPrice 30 / rockPrice 40 / weedPrice 100,
startProduct 10) — referenced by ui.js for HUD fallbacks only.

## 1.2 The bag-weight minigame — ABSENT

The pitch's trust-check (weigh the bag; parmesan tell) was chartered
to `client/js/minigames.js`, whose own header records what happened:
"This file was chartered for the core bag-check minigame. U-029
makes it the encounter runner, and the bag-check lives where it
always belonged: inside the dealer negotiation." The negotiation it
names (minigames.js `negotiateEncounter`) is not an inspection: it
quotes `ITEMS['phone']` at catalog price × the DEALERS price band
and, on `take`, executes `economy.buy('phone', …)`. The word
"bag check" in its because-string is a label on a price quote.
No weighing, no fake detection, no player decision about a bag
exists in any file (grep: `bag` in client/js returns the buff
crew's card-bag, a stall sprite kind, and this label — nothing
else). Package U-092's lockpicking minigame and U-093's haggling
minigame are likewise absent (no files, no callers; minigames.js
and minigames-extra.js contain the encounter runner and the
bus/traffic simulations respectively).

## 1.3 The locked tells — ABSENT, one by one

- **Fentanyl**: `grep -rni fentanyl client/js backend/src` → zero
  hits. The fake-bag concept exists only as the orphaned module's
  `'fake'` bag type (§1.1).
- **Parmesan**: exists only as the orphaned module's `'parmesan'`
  bag type. No tell, no inspection, no consequence.
- **Hot shot — only on down and rock, never side**: no hot-shot
  concept exists anywhere (grep `hot ?shot` → zero). The orphaned
  module's orders carry a bag type but no potency/hot flag, so the
  rule has nothing to attach to even there.
- **Acid (rare invincibility) / weed (rare luxury economy)**: weed
  is a product string in the orphaned module + a price dial in
  config.js + a sprite name in assets.js STATIC_SPRITES
  ('acid','weed'). Neither is an item in v1-economy.js's catalog,
  neither has an effect. ABSENT as mechanics.

## 1.4 Selling product to a buyer — ABSENT in the shipped loop

There is no code path in which the player sells side/down/rock (or
any drug stand-in) to anyone. The governor's complete transition
vocabulary (systems/governor.js propose switch) is: rep-grant,
cash-handled, spend, faction-action, faction-adjust, burn,
promotion — no sale/deal transition exists. What a player CAN sell
in the loop: generic goods to merch stalls (§3.3) and dug phones
to Mira (§2.2). What a player can do with a dealer in the loop:
buy a phone (§1.2) and hear Vic's lines (§3.4).

## 1.5 Holding product — PARTIAL (a HUD number with no source or sink)

ui.js `productFrom(state)` renders `PRODUCT_LABEL n/100` from
`state.product ?? economy?.product ?? CONFIG.ECONOMY.startProduct`.
In the shipped loop nothing increments or decrements any `product`
field: the module that owned it (§1.1) is unwired, v1.js's state
has no product field, and the governor economy has no product
concept (its inventory is the v1-economy catalog, §3.1). The HUD
row displays the starting constant forever.

## 1.6 The burn (fake bag sold → −30 faction / −10 global rep) — BUILT-UNWIRED

The consequence machinery is complete and exactly at the locked
values: systems/dials.js `burn: { factionDelta: -30, repDelta: -10 }`
(comment: "jam CONFIG.TRUST values kept"; config.js TRUST carries
the same −30/−10). governor.js `case 'burn'` appends the life-chain
burn receipt, a permanent account-chain `burn-note`, and the rep
grant; systems/trust.js exposes `Trust.burn / burnedFactions /
knowsBurn` — burn knowledge persists across deaths by design
("who you burned is remembered across deaths").

Caller evidence: `grep -rn "Trust.burn|Factions.perform" client/js`
→ definitions only. Trust is not imported by main.js, v1.js, or
v1-entities.js at all. Nothing in the game can sell a fake bag
(§1.4), so nothing can ever burn. BUILT-UNWIRED, end to end.

## 1.7 The 'dealing' faction action — BUILT-UNWIRED

systems/dials.js opposed pairs include `'dealing': DEALERS +10 /
LAW −10` (spec §3.3 verbatim) and the gate `'job:dealing': tier T2`
(spec §3.2: dealing unlocks at T2). `Factions.perform(governor,
'dealing')` would commit it through the governor. No caller exists
in the loop (same grep as §1.6). The T2 unlock list in dials also
names 'commissions' — no commission system exists anywhere
(DESIGN-ONLY; grep `commission` returns only the dials line).

## 1.8 Dealer price bands — WIRED

The one dealing-adjacent system a player actually touches:
Factions.priceMultiplier (dials priceBands over the DEALERS meter)
is read by the encounter runner's negotiate path and surfaced by
npc-exchange for DEALERS NPCs. Call path: player E on a dealt
dealer body → v1-entities encounterInteract → minigames.js
createEncounterRunner.interact (kind 'negotiate') → price =
catalog × band, shown true, `take` executes the phone buy.
tools/zone_encounters_test.mjs (27/27) + dialogue_loop (25/25)
cover it. It prices a phone, not product (§1.2).

======================================================================
2. WAYS TO GET MONEY
======================================================================

Two separate purses exist and never reconcile in play (the standing
two-pool fact): the GOVERNOR pool (cents, receipted, HUD-shown via
Stream 1's status line) and the JAM pool (dollars, v1.js state.cash,
what stalls/police/ambulance move). Sources per pool:

## 2.1 Governor pool — WIRED (jobs)

Call path: main.js creates the job system (jobs.js
createJobSystem) on a street graph; the J key rotates errand →
depot → trike; completions mutate the character facade and their
receipts' governorTransition is normalized (systems/adapter.js)
and proposed through the sync client (Stream 1). tools/jobs_test
46/46, full_life 46/46, full_life_live 119/119.

- **Errands (T0)**: pay = 150¢ base + 0.5¢/m of the carry leg
  (JOBS_DIALS). Board of 4 postings, items are parcels/
  prescriptions/lunches — delivery work, no product.
- **Depot runs (T0)**: containers at 10¢ each (18–46/stop, cap
  240); gross split by depot.js `depotPayout` (the real U-016
  core: basis-point split, hash-chained depot ledger, review
  holds settle exactly once — depot_test 33/33, depot_live
  56/56 against production). The character is credited the
  DRIVER share; runs over the 20% reject dial pay 0 until review
  resolves. The 69/21/10 split is the dev plan's locked sim
  value; MEMORY.md records the real VanCan split as 69/26/5 —
  the discrepancy is flagged in depot.js/jobs.js comments and
  remains the principal's call.
- **Trike shifts (T1)**: 3 fares/shift; fare = 300¢ + 1.2¢/m;
  tip is emergent (computeTipCents — pure function of measured
  ride quality, itemized on the receipt; the flat tip roll was
  deleted under the CHANCE-DOCTRINE).

## 2.2 Jam pool — WIRED (the jam loop's own economy)

All in client/js/v1.js against its own state, reachable in the
shipped loop:

- **Dig spots**: two dealt dig sites; reward phone or $8 cash
  ("Found $8 and one deeply regrettable bottle cap").
- **Mira's phone buyback**: Space at Mira with a phone in
  inventory → +$10 ("Absolutely no follow-up questions"). This
  is the loop's only named buyer of anything.
- **Soup delivery**: Mira's errand — carry soup to Eileen → $20.
  The jam loop's one mission-shaped income (see also the
  storyline cluster; noted here as a money source).
- **Ditch IPO**: hold ditch_share until state.ipoPayout →
  +$12, share consumed (updateIpo). A timed investment payout;
  nobody put it on the principal's list (§6).
- **Brisket's ball**: dog returns the ball → changeCash(1), $1
  per return ("Paid $1 in civic respect").
- **Stall arbitrage**: v1-merch.js stalls (11 stalls,
  client/data/merch-block.json) buy and sell against the jam
  purse with zone-composed prices (U-029b: DEALERS presence
  raises sell prices, LAW presence discounts buys, LAW heavy
  refuses buybacks). Sealed sales book cross-foots the pool.
  Stall stock is blankets/socks/soup/phones/collectibles/
  cardboard/bags/ditch_share — no product (§3.3).

## 2.3 Money OUT — WIRED (for completeness of the money picture)

Ambulance completion fee −$5 (v1-entities updateMedical; S4 gated
it out of the death window), police processing fee −$15 (§5.3),
a $3 notebook charge in v1.js's interact chain, stall purchases,
encounter buys (§1.8, governor-side v1-economy pool — a THIRD
purse: the encounter runner settles in v1-economy.js's own
Economy state, per U-029's design; it is neither the governor
fold nor the jam purse).

## 2.4 Papers — a COST, never income (by design)

Publishing a paper costs print money (systems/papers.js
printQuote = 5 + 2/page; the charge is a governor 'spend'
transition, purpose 'print', pre-flighted against the sync
client's fold — WO-105 + Lane B W8). Reading is free (spec §5.1).
No paper-sales income exists for any publisher. The client is
BUILT-UNWIRED from the loop regardless: main.js does not import
systems/papers.js (the service is live; boxes are not reachable
by a player in the shipped build).

## 2.5 Walls / longevity — REP, not cash; service live, client unwired

Longevity grants are reputation: buff.js runDawnBuff's grants
reach the governor fold through dawn settlement (main.js wires
settleDawn; dawn_live 44/44). The walls client (systems/walls.js)
is not imported by main.js — a player in the shipped loop cannot
file a piece, so the rep is earnable only by the dawn/buff side,
not by painting. BUILT-UNWIRED (client) on a live service.

## 2.6 Gifts — entitlements, not cash; BUILT-UNWIRED in the loop

WO-303 gift flow is real on both ends (backend/src/store.js
giftEntitlement with two-chain verification; client
systems/store.js 'store-gift' route) and live-smoke proven
(7/7). It moves store entitlements only — no cash, no items.
main.js does not import systems/store.js: unreachable in play.

## 2.7 The store — REAL MONEY, and it cannot take any

Kept distinct per the brief: the store (WO-201/202) sells
cosmetics/convenience for real money only and never touches
in-game cash (spec §7.1). Its payment swap point is unconfigured:
backend/src/store.js `paymentProvider(env)` defaults to 'none'
and every purchase refuses `payment-not-configured` — no
real-money transaction can complete until the principal picks a
provider (itch verification is the named candidate). In-game
cash is not purchasable at any price — RFC-001 C2 holds by
construction. Client BUILT-UNWIRED (§2.6); ledger live.

## 2.8 Selling dug loot / phones — PARTIAL

Phones: WIRED (§2.2, Mira $10; stalls also buy phones at their
listed sell prices). Dug loot generally: dig spots yield only
phones/cash. **Digging a sleeper** — the pitch's and spec §4.4's
invasion verb — is ABSENT as player agency: stain.js `digSleeper`
is invoked only by sleep.js's dealt NPC diggers against the
sleeping player (sleep.js:494) and by player.js `sleepAndDug`
(the logoff partition). No input lets a waking player dig a
sleeper body, theirs or anyone's.

======================================================================
3. WAYS TO GET DRUGS
======================================================================

Short answer: there is no way for a player to obtain drugs.
Itemized against every named source:

## 3.1 The catalog's two stand-ins — PARTIAL (module-true, loop-false)

v1-economy.js ITEM_CATALOG carries the fictional benchmark goods:
`green_label` ("a fictional sealed bag of the block's benchmark
product", buy $5 / sell $7) and `black_market` (buy $12 / sell $8;
blanket price $9 via blanketPriceFor, U-038). The U-036 package
test — buy Green Label $5, resell $7, $2 profit — passes against
the module API (tools/economy_core_test.mjs 67/67,
blanket_pricing 37/37). But no acquisition path exists in play:
no stall stocks either item (merch-block.json stall inventories,
read in full — §2.2 list), the encounter runner's ware lists are
['soup','coffee','collectible','spray_can'], and Economy.buy's
only loop caller is the encounter runner. PARTIAL: priced,
sealed, tested — unsold anywhere.

## 3.2 NPC dealers — sell talk and a phone, not product

The dealt cast (npc.js dealCast) spawns dealer bodies; named
dealers (Vic, DEALERS) serve state-selected lines via
npc-exchange.js and carry the price band (§1.8). Dealt cast
dealers also carry a priced `askItem/askPrice` for black_market
(npc.js:345, 1198 — blanket-aware via blanketPriceFor). But
`grep askItem` outside npc.js finds NO consumer: no code turns
the ask into a transaction. The encounter a dealer body actually
runs is the phone negotiation (§1.2). PARTIAL: the offer is
data on the body; the sale is unbuilt.

## 3.3 Vendors (U-028 cast) — WIRED, for food and goods

Vendor bodies run the 'buy' encounter: first ware within cash
from the zone's list (soup/coffee/collectible/spray_can) at true
catalog price through v1-economy. v1-entities' ambient people
add jam offers (bicycle $20 / phone $6 / soup $4 / collectible
$9). No vendor sells product.

## 3.4 Eli and the train (U-037) — BUILT, as the vendor's own book

npc.js `trainVendorStockAt` + `arrivalsFromVehicleFrames`: Eli
(eli_2018, in npc-routines.json + merch-block.json vendorCycles)
starts the day EMPTY; a SkyTrain arrival at Main Street–Science
World while he's short refills him to par (5× black_market @ $12
+ 3× snacks @ $3) as sealed ledger movements; need-state derives
from the fold (held 0 → 'hungry'). Proven: vendor_train_test
47/47 incl. a real transit-sim feed. But the ledger is ELI's.
No function sells from it to the player; 'snacks' is
registry-only (v1-economy refuses it as an unknown item — the
standing ruling (c)), and black_market's player path is §3.1's
dead end. For player acquisition: BUILT-UNWIRED.

## 3.5 Tina (U-034) — same shape

tina_2010's 15-minute circuit and dealt stock ledger
(vendor_cycles 48/48) track 'syringes' — registry-only in
merch-block.json, deliberately not a catalog item (principal
ruling (c): admitting it makes it player-tradable). Her stock
is scenery with honest books, not a supply source.

## 3.6 Merch stalls — no drug stock

Proven by the merch-block.json read (§2.2): eleven stalls,
zero drug or stand-in items. Registry lines exist for
green_label/black_market (§3.1) and registry-only
syringes/snacks (§3.4–3.5) — lines without stock.

## 3.7 Starting product / found product — ABSENT

CONFIG startProduct 10 is a display constant (§1.5). No pickup,
drop, stash, or loot table anywhere grants product or stand-ins
(dig spots grant phones/cash, §2.2).

======================================================================
4. COMBAT & VIOLENCE
======================================================================

## 4.1 Player attack verbs — ABSENT

There is no attack input, verb, or damage-dealing function
available to the player in any file. The jam loop says so in its
own voice: acting on no target returns "You swing at the
atmosphere. The atmosphere wins on points." (v1.js action()).
The one aggressive interaction: the rival (§4.4) — interacting
shoves him 45px and raises suspicion +35; it deals no damage.

## 4.2 Weapons — ABSENT (the trap has nothing to trap)

No weapon exists: grep `weapon` across client/js returns exactly
one hit — an unreferenced jam dialogue string in
systems/dialogue.js's LINES table: `'police.bust': 'BUSTED! Cash
and street gear confiscated. Weapons stay with you.'` No caller
references 'police.bust'. No catalog, registry, stall, or loot
list contains a weapon; no NPC carries one. The locked design's
paired rules (weapons are a trap; cops ignore weapons and take
other things) are DESIGN-ONLY, preserved in the pitch and that
one orphaned line of dialogue.

## 4.3 Stabbing, fights, the insult economy — ABSENT

grep `stab` → zero. No fight system, no insult/dialogue-risk
mechanic: the pitch's street-cred dialogue (polite and impolite
both wrong; the wrong insult gets you stabbed; "goof" is a
slur with consequences) has no implementation — 'goof' survives
only as flavour (NPC name PC GOOFRAT; Breeki's bark "You see the
goof?"). The dialogue engine (systems/dialogue.js) resolves
authored variants by tier/faction/zone; no line can harm the
player and no response is dangerous. DESIGN-ONLY.

## 4.4 NPC aggression — WIRED, exactly one actor

The rival (v1.js updateRival): when suspicion > 20 and the
player is within 220px he closes at 100px/s and lands 10 damage
per 1.2s hit cooldown ("Rival argument connected"). He is the
only NPC in the game who can hurt the player by intent. Package
U-087's night "predator" spawns: ABSENT (no predator in npc.js's
cast tables or v1-entities' people). All other player damage is
environmental (buses, survival pressures, puddles) — outside
this cluster's question but bounding the claim: violence in the
shipped game is one recurring argument, plus traffic.

## 4.5 The pitch's named human hazards — ABSENT

Grandmothers, CPS, diddlers: no NPC, spawn rule, or event.
'grandma' exists only in assets.js DIRECTIONAL_CHARACTERS and
'cps_van' in STATIC_SPRITES — sprite names from the jam with no
entity behind them (grep across v1.js/v1-entities.js/npc.js:
zero).

======================================================================
5. POLICE & HEAT
======================================================================

## 5.1 Patrol pressure (LAW meter → pressure bands) — WIRED

Factions.patrolPressure reads dial lawBands off the governor's
LAW meter → { level, suspicionFloor, patrolSpeedScale,
aggroRadiusPx }. v1-entities.js blends it into updatePolice
(patrolPressureNow, refreshed from the live governor; source
labelled 'governor' in the shipped composition — Stream 2).
Without a governor it degrades to the identity blend, labelled
'no-governor'. This is the spec §3.3 model — meter-driven
pressure, not wanted stars — and it is genuinely in the loop.

## 5.2 Suspicion — WIRED, but nothing economic feeds it

v1.js state.suspicion: decays 1.4/s; sources in the entire loop:
the rival argument (+35, §4.4) — and nothing else (grep
`suspicion` across v1.js/v1-entities.js/main.js: writes at
v1.js:275 only, plus resets). Dealing can't raise it (no
dealing), selling can't, and painting can't: spec §5.4's
"painting raises LAW attention while in progress" has no
implementation (grep `suspicion` in v1-spray.js → zero). The
heat system's input side is a single bar fight.

## 5.3 Arrest — WIRED (jam form); the design's confiscation list — PARTIAL→ABSENT

updatePolice: effective suspicion > 60 → 'pack' state, police
vehicles converge at patrolPressure-scaled speed; contact
within 28px → `changeCash(-Math.min(15, cash))`, suspicion
reset, player teleported to the police base. Journal: "Piggy
Patrol took you to the fantasy holding cell. $15 processing
fee." That is the whole penalty. Against the locked design
(cops take cash/food/defense/rizz/aura, ignore weapons):
cash — yes, a flat $15, not holdings; food — never taken;
defense items — none exist; rizz/aura — do not exist as stats
anywhere in code (grep `rizz|aura` → zero real hits); weapons —
§4.2. The 'police.bust' line (§4.2) describes the design's
bust; nothing triggers it.

## 5.4 City trucks, jam form — WIRED (a roaming item tax)

updateCityTruck (garbage/engineering/sweeper vehicles): within
28px of the player, on a 15s cooldown, confiscate ONE item —
the first held of ['phone','soup','ditch_share'] — with a
notify ("confiscated one phone. Municipal convenience."). This
is a live confiscation mechanic, but it is not the street tax:
it owes nothing to any ledger, rate, or zone.

## 5.5 Street tax + tax trucks (U-039) — BUILT-UNWIRED

The package's second enforcement arm is fully built at module
level: merch-block.json registry.streetTax { merch_block_south:
0.10 }; systems/trust.js accrualFor / confiscationFor /
taxState (trigger $15 owed → trucks in 10 min → next sale under
the trucks confiscated 20% City / rest to dealer / none to the
player); v1-economy.js seals tax records into sale entries and
recordTaxNotice writes the notice. tools/street_tax_test.mjs
35/35 proves the fold. Caller evidence: `grep accrualFor|
confiscationFor` across main.js/v1.js/v1-entities.js/minigames.js/
npc.js → zero. The encounter runner and the merch sell path
never attach a tax record to a sale, so no sale in the shipped
game can accrue, trigger, or be confiscated. The registry's own
`applied: true, appliedBy: 'U-039'` flag describes the module's
readiness, not the loop's behaviour — a truth-in-labelling gap
worth the principal's eye: the data claims applied; the loop
does not apply.

## 5.6 Police posture & stealth — PARTIAL / ABSENT

Package U-089 (patrol→pack→chase with danger levels and a paddy
wagon) names client/js/systems/stealth.js — that file is a
one-line stub: "// Owns vision cones and eye-contact stealth."
No vision cones, no eye contact, no social stealth (the pitch's
core social mechanic) exist anywhere. The 'pack' state exists
(§5.3); there is no wagon spawn and no danger-level input to
posture (posture keys off suspicion alone). stealth.js:
ABSENT as code. Posture: PARTIAL.

======================================================================
6. IN THIS CLUSTER BUT NOT ON THE PRINCIPAL'S LIST
======================================================================

Design-doc systems in the economy/crime cluster that the audit
request's list (vehicles, dealing, combat, food/healing,
missions, money/drugs, minigames, storyline, art, sound,
customization, account creation) did not name:

1. **The street tax itself** (package U-039; §5.5) — a municipal
   economy sink with its own enforcement arm. Named here because
   it is an economy system, not just a police system.
2. **Rep as a second currency** — earned (longevity, note
   ratings, dawn grants), spent (promotion thresholds), taxed
   (death tithe, burn −10). Its crime-side interactions (burn)
   are §1.6; the full treatment belongs to the systems cluster,
   flagged here so it is not lost between clusters.
3. **The ditch_share IPO** (v1.js updateIpo; catalog
   ditch_share buy $5, sellPrice null) — a timed investment
   instrument inside the jam economy; the game's only
   appreciating asset. WIRED (§2.2).
4. **The v1-economy upgrade shop** — comfy shoes / big pockets /
   lucky ball, bought with in-game cash via
   Economy.purchaseUpgrade (v1-economy.js). No caller outside
   the module (grep: definitions only) — an in-game-cash
   convenience shop that is BUILT-UNWIRED, distinct from the
   real-money store (§2.7) and easy to confuse with it.
5. **Print costs as the economy sink** (spec §5.1) — noted
   because spec §5.1 cites it as "§3.8", and the design spec
   has no §3.8 (its §3 ends at 3.7): the sink's own section
   was never written. The mechanic exists (§2.4); its spec
   anchor dangles.
6. **Faction audiences and gates as economic infrastructure**
   (dials gates: audience:dealers, spot:couch, job:dealing) —
   access control for the economy, consumed today only by
   npc-exchange line selection (§1.8/§3.2), never by a job,
   sale, or spot in the loop.

======================================================================
7. ONE-LINE SCORECARD (this cluster)
======================================================================

- Dealing (player sells product): ABSENT — engine orphaned,
  bag check unimplemented, no sale path.
- Bag-weight minigame: ABSENT. Fentanyl/parmesan/hot-shot
  tells: ABSENT (names survive in one orphaned module).
- Burn (−30/−10, remembered): BUILT-UNWIRED — no caller.
- 'dealing' faction action + T2 gate: BUILT-UNWIRED.
- Dealer price bands: WIRED (prices a phone).
- Money — jobs (errands/depot/trike): WIRED, governor pool.
- Money — jam loops (dig/Mira/soup/IPO/dog/stalls): WIRED,
  jam pool. Two pools, plus the encounter pool: three purses.
- Papers income: none by design (publishing is a cost).
  Walls longevity: rep, service live, client unwired.
  Gifts: entitlements only, loop-unwired. Store: real money,
  provider unconfigured — cannot transact.
- Getting drugs: NO PATH. Stand-ins priced and tested at
  module level; Eli/Tina keep honest books nobody can buy from.
- Combat: no player attack, no weapons, no stabbing. One
  aggressive NPC (the rival). Named hazards (grandmothers/
  CPS/diddlers): ABSENT.
- Police: patrol pressure WIRED from the LAW meter; arrest =
  $15 + teleport; the design's confiscation list unbuilt;
  suspicion fed by exactly one bar fight. Street-tax trucks:
  BUILT-UNWIRED. Stealth: a one-line stub.
