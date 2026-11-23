# F09 — Merch Economy

> Batch C comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **answered by `poolside/laguna-xs-2.1` (router failover
> substitution — recorded, not hidden)**. Draft themes folded in; all
> specifics below are owner-verified against the cited games.

## What it is

The blanket economy of the merch block: south-side Hastings (Main → alley)
and east-side Main (→ Pender) blankets, cardboard, and bags carrying **real
purchasable merch**. Vendors have stock, hunger, and supply cycles; prices
move by zone, hour, weather, and respect; City white trucks confiscate
(U-039). It is the game's first economy and its tutorial for every value
rule in the spec: cash on hand is mortal, the locker is safe, every
transaction is a receipt (production package WO-08, U-036..U-040;
`client/js/v1-economy.js`, `client/js/v1-merch.js`, `client/data/merch-block.json`,
`data/corners.json`). Cute: the stock is socks, phone chargers, one (1) left
boot. Shitty: the stock is whatever fell off a truck, and the city treats a
blanket like a crime scene. Working: prices, tax, and confiscation all run
on receipts, not vibes.

## Done right

- **Escape Velocity Nova (commodity trading).** Prices are a property of
  *place*: the same good is cheap where it's produced and dear where it's
  wanted, so the player's route knowledge becomes wealth. No global price
  list, no menu abstraction — you learn the galaxy by trading in it.
- **Papers, Please (confiscation pressure).** Seizure is telegraphed,
  rule-based, and escalates legibly; the player always knows what the
  inspector will take and why. Our City trucks inherit this: confiscation
  is a published rule (visible tax threshold), never a random punishment.
- **GTA 2 (street-level vending).** Vendors are *in* the world, on foot,
  killable/interruptible — commerce is a place you stand, not a screen
  you open. The blanket is a location, exactly like our corners.json zones.

## Done wrong

- **Static vendor prices (generic open-world).** One price everywhere,
  forever: the economy is a shop UI with extra walking. Failure mode we
  refuse — if Pender and the alley charge the same, geography is dead.
- **Arbitrary confiscation (mobile F2P and bad sims).** Seizure as a
  monetization timer or RNG tax teaches the player the system is rigged;
  they stop investing in stock entirely. Confiscation here is
  threshold-triggered and ledger-visible (U-039's tax notice) or it
  doesn't ship.
- **Pay-to-win stock (F2P street markets).** Selling inventory advantage
  for real money breaks the spec invariant — never sell power — and
  breaks the fiction: the blanket is poor people's infrastructure, not
  a cash shop.

## The golden standard

**EV Nova:** an economy is a *map of differences*. Nova's whole trade game
is "price is local, knowledge is capital" — and its data files made every
commodity, price, and government reaction a table a plug-in could extend.
SkidZ copies the shape: zone price modifiers live in `merch-block.json` /
`corners.json` data, not code, so a new blanket zone is a data edit.
**Hotline Miami:** *feedback density*. HM has no economy, but every action
returns instant, legible, sensory confirmation — the sale must feel like
that: cash sound, price tag flipping, vendor line, ledger tick, all in the
same frame budget. An economy the player can't *feel* changing is a
spreadsheet; HM is the proof that feel is a systems feature, not polish.

## Suite it proves (or breaks)

**VanCan** — the bottle-depot payout suite. F09 is VanCan's payout math
(69/21/10 split, floor/remainder rules) wearing a blanket: if the game's
street ledger can't reconcile every cent in and out under confiscation,
the depot sim's numbers are suspect too. It also stresses the **Wreck
governor pattern**: every value transition (sale, tax, seizure) must be a
verified receipt, or THE BOOKS (F23) prints lies.

## Implementation plan

1. **Registry first (U-036):** merch items as data in
   `client/data/merch-block.json` (id, base price, zone modifiers, stock
   caps); `v1-economy.js` owns cash/inventory/ledger; `v1-merch.js` owns
   blanket slots per `data/corners.json` zones.
2. **Vendors with needs (U-037):** vendor state (hungry/supplied) on
   routines in `client/js/npc.js`; resupply keyed to transit arrivals and
   hour, never to a polling loop (player-event reads only).
3. **Dynamic pricing (U-038):** price = base × zone × hour × weather ×
   respect dial; dials in config, no hard-coded policy values.
4. **Tax + confiscation (U-039):** `systems/trust.js` tracks tax-owed;
   crossing the dial threshold dispatches City trucks (F14); seizure
   writes a ledger notice the player can read.
5. **Locker boundary (U-040):** carried cash is dug-able (F16/F17);
   locker cash is never touched — enforced in `v1-economy.js`, tested.
6. **Acceptance test:** buy at the alley blanket at the zone-discounted
   price, resell on Pender at full price, cross the tax threshold, and
   verify: ledger balances to the cent, the confiscation notice exists,
   locker balance is unchanged, and the whole run reproduces from the
   transaction log alone.
