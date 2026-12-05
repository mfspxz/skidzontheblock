# CLOSURE LANE B — THE DEALING VERB + CRIME CORE

Closes the gap register's core indictment (docs/GAP-AUDIT-2026-11-23.md
worst-gap #1 + GAP-AUDIT-ECONOMY §1/§3/§5): the game's core verb did
not exist. It exists now, built under docs/CHANCE-DOCTRINE.md.

Commits: 924f9cf (trust heat) · 43c7047 (dealing + engine) ·
5f9be65 (supply wiring) · 55decea (suites).
Owned files only: systems/economy.js, NEW systems/dealing.js,
minigames.js, v1-merch.js, systems/trust.js.

## Unit 1 — THE BAG CHECK (systems/dealing.js)

- `dealBag(seed, product, amount)` deals a bag from a finite,
  public purity bag (DEALING_DIALS.purityBags), without
  replacement per draw, plus a dealt weight factor. Same
  seed + product + amount → the same bag, always (suite:
  byte-identical re-deal).
- THE HOT-SHOT RULE is enforced at deal time: the
  'fentanyl-cut' card exists only in the down and rock
  bags. Suite sweep, 400 seeds: side deals 0 fentanyl cuts
  (parmesan still deals — the tell economy is real); down
  and rock both deal fentanyl.
- `inspectBag(bag)` is the check, shown true: trueGrams on
  the scale against nominalGrams, the delta, and the bag's
  own tells — parmesan → smell + texture tells, read
  'fake-parmesan'; fentanyl-cut → chemical sheen tell, read
  'fentanyl-risk' with hotShotRisk flagged; short weight
  beyond ±5 g tolerance reads as weight-off. The read is
  composed from the tells, never from a roll, and the
  player decides trust or walk before committing (Unit 3's
  offer flow).

## Unit 2 — THE ENGINE COMPLETED + WIRED

- `createBagChecker(bag, verdict)` implements the protocol
  the jam engine's serveNext() always required: wrong
  product → wrong-bag (bag returns); parmesan → detected
  at handoff (the smell is physical — detection is
  certain, not rolled) → missed-bag; fentanyl-cut →
  served with the hot shot flagged; clean → served.
  systems/economy.js gained only a passthrough: the
  checker's verdict/hotShot now ride the served/missed-bag
  events, and PRODUCT_TYPES/BAG_TYPES are exported so the
  vocabularies can't drift.
- `createDealing({ governor, economy, jamEconomy,
  streetTax }).serveNext({ bagId, zoneId, lawLevel,
  minutes })`: FIRST reads the gate off the governor fold —
  `Factions.checkGate(governor, 'job:dealing')` (T2). A T0
  governor refuses `{ code: 'dealing-gated', gate }` and
  nothing is touched (suite-proven). No local flag exists.
- A served sale settles in three receipted places: the
  v1-economy book pays the player (price = CONFIG product
  price × Factions.priceMultiplier, dollars), the governor
  takes `cash-handled` of dollars × 100 (cents — the
  conversion is explicit), and `Factions.perform(governor,
  'dealing')` fires DEALERS +10 / LAW −10. On taxed ground
  (zoneId + the registry streetTax), the sale settles via
  economy.transact with the U-039 accrual record sealed
  into the entry (suite: entry.tax.amount == gross × 0.10,
  history verifies).
- THE BURN has its first real caller: a detected fake →
  `Trust.burn(governor, 'DEALERS')` — DEALERS −30, rep
  −10, permanent account burn-note (suite: fold deltas
  exactly −30/−10, Trust.knowsBurn true, bag gone — the
  buyer kept the evidence).
- A served hot shot receipts itself: LAW −5 more via
  Factions.adjust(..., 'hot-shot') (suite: total LAW delta
  −15 = −10 dealing − 5 hot shot).
- Every dealing act is written to dealing's own sealed
  FNV-chain ledger (holds, buys, sales, burns, digs,
  losses); verifyLedger() is suite-checked end to end.

## Unit 3 — SUPPLY

- Dealer asks consumed, two surfaces:
  (a) Encounter path (minigames.js): negotiate encounters
  accept `ctx.buyProduct === true` — when the body carries
  askItem/askPrice, the product good buys at the ask
  through the economy book (outcome 'product-bought');
  no ask → 'no-ask', nothing moves. The default phone
  negotiation is byte-untouched, including its jam
  "bag check" because-string (zone_encounters 27/27).
  (b) Dealing offer flow: `inspectDealerOffer(npc, seed)`
  deals the bag behind the ask and returns it WITH its
  bag check before any money moves; `commitDealerBuy(npc,
  seed, { trust })` — walk (nothing moves, ledger notes
  the walk) or trust (ask settles in the book, the SAME
  dealt bag — same seed — enters holdings). A trusted
  parmesan bag is held as-is: the check told the player;
  resale risk is theirs (suite-proven).
- `bagFromCatalog(itemId, seed)`: a held catalog unit
  (green_label → side; black_market → dealt down/rock)
  converts to a dealt bag, consuming the unit.
- Stalls stock product (v1-merch.js): PRODUCT_STOCK,
  injected at install() keyed by stall id — bag-main-03:
  Green Label ×6 @ $5/$7; bag-main-pender-09: Green Label
  ×4, Black Market ×3 @ $12/$8 (catalog prices). Appended
  after each stall's own lines, so browse order, default
  selection, and every prompt-pinned string are untouched
  (merch_zones 48/48). Synthetic test worlds carry no such
  ids and install exactly as before.
- Eli + Tina sell from their dealt ledgers
  (`buyFromVendor(vendorState, itemId)`): availability =
  the npc.js fold's dealt stock at that minute (Eli:
  train-refilled goods — his own circuit's sales already
  taken out by the fold; Tina: crate + held) MINUS this
  purchase book, so a dealt stock can never be oversold
  (suite: drain to 'sold-out', exactly the dealt count
  sold). Catalog goods settle via economy.buy; registry-
  only goods (snacks, syringes) settle cash and ride in
  dealing holdings.goods — they never enter the player
  catalog (ruling (c) intact; ITEMS.syringes still
  undefined, suite-asserted). Tina's syringes carry no
  price anywhere in the estate's data, so the price is
  NEW DIAL DATA, named here: DEALING_DIALS.vendorPrices
  .syringes = $4.
- Holdings are losable: loseBag/loseGoods are the takers'
  hooks (digs/confiscation call them), receipted in the
  dealing ledger.

## Unit 4 — HEAT + THE DIG VERB

- trust.js gains HEAT_DIALS + `exposureFor(activity,
  ctx)`: suspicion as exposure algebra (doctrine rule 2)
  — base rate per act (dealing 6, selling 4, buying 2,
  painting 5, digging 8) × LAW factor (patrol level 0–3
  from Factions.patrolPressure, or the U-027 zone-presence
  words) × minutes-exposed factor, halved when concealed,
  capped at 25. Deterministic, every factor named in the
  returned because[]. An activity with no named rate earns
  no heat. Before this, suspicion had exactly ONE source
  in the shipped game (the rival's +35).
- serveNext and the dig return their heat; the HOST adds
  delta to v1.js state.suspicion (hookup spec below) —
  dealing.js does not own that state.
- THE DIG VERB (`planDig` / `resolveDig`): the mirror of
  sleep.js's dealt night. planDig accumulates the player's
  exposure over the work window from the dealt night's own
  roster + sweep — diggers pay the spot's barrierMin
  before work (the sleep.js rule), then detection accrues
  at detectionPerHour × perception × spotVisibility ×
  weather perceptionMult while a dealt route carries a
  digger within their searchRadiusPx of the spot; the
  sweep accrues at sweepDetectionPerHour inside its hour.
  Threshold is SLEEP_DIALS.detectionThreshold — the same
  number the night uses against the player. resolveDig
  runs the IDENTICAL computation (suite: plan exposure ==
  resolve exposure to the digit, both ways) and only then
  acts: spotted → nothing taken, open heat returned, the
  read names the contributors; unspotted → stain.js
  digSleeper with diggerId 'player' takes its dealt
  fraction of the sleeper's cash (locker untouchable, as
  always), pays the player through the economy book, and
  the dream stain records the player as the digger.
  NAMED APPROXIMATION: roster travel here is continuous
  (routePosition at speed × elapsed work time), where
  simulateNight's travel pauses while a digger works a
  found sleeper. The rates, radii, visibility and
  threshold are sleep.js's own; only the travel clock
  differs, and it differs conservatively (a digger who
  would have paused keeps moving, so the player's read
  never understates a route's reach).

## Unit 5 — HOOKUP SPECS (coordinator stream; exact shapes)

1. Boot (main.js, beside the job system):
   ```js
   import { createDealing } from './js/systems/dealing.js';
   import { Economy as JamEconomy } from './js/systems/economy.js';
   const dealing = createDealing({
     governor, economy: V1Economy, jamEconomy: JamEconomy,
     streetTax: MERCH_REGISTRY.streetTax,
   });
   dealing.initJam(nightSeed, dayNumber); // seeded rng; re-init per day with the day seed
   game.dealing = dealing;
   ```
   Per step: `dealing.tick(dt, dayNumber)` beside the
   recorder tick (input stubbed inside — the queue only
   spawns/ages; serving is the player's act).
2. The dealing prompt (UI.showPrompt, respecting S4's
   one-prompt discipline — the canvas haunt pointer
   outranks prompts and is untouched): when the player
   stands at the stall (jamEconomy.isNearStall) or beside
   a queued buyer, show:
   `E serve <buyer> — wants <product> · you hold: <bag list with inspectBag purityRead + trueGrams>`
   On E: `const sale = dealing.serveNext({ zoneId: zoneAtPlayer, lawLevel: Factions.patrolPressure(governor).level, minutes: 1 })`;
   then `if (sale.heat) state.suspicion += sale.heat.delta;`
   and print sale outcome lines (served $X / BURNED —
   DEALERS −30, rep −10 / gated: needs T2).
3. Buy-product encounter routing (v1-entities): a dealer
   body's inspect/talk surface gains a "buy product"
   choice when body.askItem is set. Two-step, check-first:
   step 1 (inspect): `const offer = dealing.inspectDealerOffer(body, nightSeed + ':' + body.id)` —
   render offer.check (trueGrams, tells, purityRead,
   hotShotRisk) + offer.price, choices [trust, walk];
   step 2: `dealing.commitDealerBuy(body, sameSeed, { trust: choice === 'trust' })`.
   The one-step alternative through the runner stays
   available: `encounterRunner.interact(body, { buyProduct: true, hour })`
   settles the catalog good at the ask with no bag check —
   use it only where the design wants a blind buy.
4. Vendor buys: population vendor bodies (Eli/Tina) gain
   a buy choice → build the state the body already deals:
   `const vs = vendorStateAt(identity, minuteOfDay, {}, -1, undefined, { arrivals })`
   (arrivals from the transit layer, as U-037 wired), then
   `dealing.buyFromVendor(vs, itemId)`. Show `remaining`
   from the result; 'sold-out' prints his fold's reason.
5. The dig verb: sleeper bodies from the population at
   night gain a "dig" prompt → FIRST show
   `dealing.planDig({ night: dealtNight, spot, hour })`
   (riskRead + because), confirm → `dealing.resolveDig({
   night, spot, hour, sleeperAccount, sleeper })` with
   the sleeper's stain character (cash dealt by the host
   from the night seed); add result.heat.delta to
   state.suspicion either way.
6. Painting heat (buff/spray site): on a completed piece,
   `state.suspicion += Trust.exposureFor('painting', { lawLevel, minutes: pieceMinutes }).delta;`
   — the rate exists and is suite-proven; only the call
   site is the host's.
7. Confiscation/dig takers: when the loop takes product
   (arrest confiscation, a night dig on the player), call
   `dealing.loseBag(bagId, cause)` / `dealing.loseGoods(itemId, qty, cause)`
   so the loss is receipted in the dealing ledger.

## Named seams + follow-ups (not this lane's files)

- POOL BRIDGE: stall buys land in the JAM inventory
  (v1-merch's pool), encounter/vendor buys land in the
  v1-economy book, and bagFromCatalog consumes from the
  v1-economy book. The three-purse split is pre-existing
  (register §1); a bridge (host mirrors jam inventory
  product counts into the economy book, or bagFromCatalog
  gains a jam-inventory source) is a coordinator call.
- DEALING_DIALS DOOR: DEALING_DIALS is exported and the
  dial sheet's tree scan names it, but it is not yet wired
  into credits.js DIAL_REGISTRIES nor the sheet snapshot
  (credits.js is not this lane's file). dial_sheet_test
  currently reads red on the door/snapshot side for
  several in-flight registries at once (DEALING_DIALS,
  LIGHTING_DIALS, snapshot drift on JOBS/SURVIVAL/
  TRANSIT from other lanes' moving trees) — the designed
  bell. Lane A/C follow-up: door DEALING_DIALS as
  `dealing` in credits.js + the sheet addendum, in the
  same pass as the other undoored registries.
- The new suites (dealing, dealing_supply, dealing_crime)
  are unlisted in tools/replay_regression.mjs — Lane D's
  refresh posture, same as dialogue_box_loop/rides.
- Weed has no supply path into holdings other than
  holdDealtBag (no catalog good maps to it — the luxury
  economy was always thin); named, not papered over.

## Gates (all run by this lane, this tree)

- dealing_test 47/47 · dealing_supply_test 54/54 ·
  dealing_crime_test 31/31 (new)
- economy_core 67/67 · merch_zones 48/48 ·
  blanket_pricing 37/37 · street_tax 35/35 ·
  vendor_cycles 48/48 · vendor_train 47/47 ·
  zone_encounters 27/27 · npc_spawn ALL PASS ·
  dialogue_loop 25/25
- boot_test: BOOT OK (180 frames)
- integration_acceptance: 10/10 PASS (re-run at wave end)

## G4 manual drafts (for Lane D's fold-in)

### §DEALING

Dealing is the block's core verb, and it runs on dealt
content end to end. A bag is dealt — product, purity card,
true weight — before anyone touches it: the purity bags
are finite and their composition is public (DEALING_DIALS),
and the fentanyl card exists only in the down and rock
bags, never in side. You hold bags in dealing holdings, a
sealed ledger of everything you have held, sold, burned
and lost. Buyers queue at the stall from the jam engine;
serving one is gated on standing — the governor's fold
must read T2 (the job:dealing gate) or the queue refuses
you by name. A served sale pays the faction-band price
into the economy book, moves the governor's cash-handled
by the same dollars in cents, and fires the dealing
action: DEALERS +10, LAW −10. Sell on taxed ground and
the street tax accrues inside the sale's own sealed
entry. Sell a fake the buyer detects and the burn fires:
DEALERS −30, rep −10, and a burn-note on your account
that never comes off. Supply is the street itself:
dealers' asks, two stalls stocking Green Label and Black
Market, Eli's train-stocked goods, Tina's circuit stock —
each finite, each dealt, each refusable when it is gone.

### §THE BAG CHECK

The bag check is the game's signature act of attention,
and it never lies to you. Before money moves — buying
from a dealer, or weighing what you are about to serve —
you put the bag on the scale and read it: the TRUE grams
against the nominal, and the tells the contents carry. A
parmesan fake smells of cheese rind and crumbles wrong,
and it weighs light; a fentanyl cut shows a chemical blue
sheen on the crystals and weighs true, which is exactly
what makes it dangerous. The check shows you everything
the bag physically is; what it never does is decide for
you. Trust the bag or walk — the outcome of that choice
is the same dealt bag, every time, for every player. At
handoff the buyer runs the same check you did: parmesan
is read on the smell, every time, and that detection —
not a die — is what burns you.

## Verification boundary

TEST-VERIFIED headless: the dealing service, the bag
check, the burn, supply, heat and the dig verb are proven
at module + composition level against the real governor,
the real jam engine, the real economy book and the real
npc/sleep/stain folds. The shipped-loop wiring (prompts,
encounter choices, suspicion call sites) is Unit 5's
spec, executed by the coordinator stream — NOT claimed
here as OPERATIONALLY VERIFIED. The stranger playtest
gate stands as it stood.
