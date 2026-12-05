# U-038 MERCH BLANKET ZONES + DYNAMIC PRICING (closure) — Lane C, Wave 12, Unit 2

Status: DONE — built, tested, signed, committed.
tools/blanket_pricing_test.mjs: 37 checks, ALL PASS.
Regressions at unit end: boot OK, merch_zones 48/48,
zone_encounters 27/27, vendor_cycles 47/47, npc_spawn
ALL PASS, npc_routines 212/212, weather_overrides 61/61,
bar_crowds 55/55, zone_status ALL PASS, economy_core 65/65,
credits 41/41.

Production package U-038 [ECONOMY] Merch blanket zones +
dynamic pricing — files: client/js/v1-merch.js,
data/corners.json — test: *"Stand on the south Hastings Main
alley; prices for 'Black Market' drop to $9 (50% discount)
due to zone corners.json 'merch_blanket' flag. Move to
Pender Street east side: prices reset to $12. Verify dealer
NPCs adjust their ask_price dynamically via v1-merch.js zone
checks."*

## Package line → evidence (what U-029b proved, what this unit adds)

| Package clause | Evidence |
|---|---|
| Zone-based merch pricing exists and composes from zone state | **U-029b** (receipts/U-029b-laneC.md): stall prices compose from the U-027 presence record under MERCH_ZONE_DIALS; every in-zone result carries its zone trace; out-of-zone byte-identical legacy. Not rebuilt here. |
| Stalls stand in their true zones (the blanket row included) | **Wave 10 ZONE-FRAME**: zones recompiled in the playable frame; the blanket row trades under zone rules. Not rebuilt here. |
| 'Black Market' prices $9 on blanket ground, $12 off it | **This unit**: `Merch.zoneGoodPrice('black_market', zoneId)` — the v1-merch zone check for registry goods, over the registry's blanketTerms (U-036) and the one pricing core. Blanket $9, open street $12, proven against real points (below). |
| Dealer NPCs adjust ask_price dynamically via zone checks | **This unit**: dealt cast dealers and selling dealer identities carry `askPrice` for the ground they stand on, computed through the same pricing core over the same registry data, pinned equal to zoneGoodPrice in every zone where dealers stand. |

## (a) The blanket case

`zoneGoodPrice(itemId, zoneId)` in v1-merch.js prices a
catalog good by ground: the registry's blanketTerms (goods
['black_market'], zoneKinds ['merch-blanket'], buyDiscount
0.25) applied through v1-economy's `blanketPriceFor`. The
package's 'merch_blanket flag' is the corners record's
merch-blanket zone kind — corners.json itself is read-only
in this wave and unchanged.

Two honest readings, on record:

- The package's "(50% discount)" contradicts its own
  numbers: $12 → $9 is 25% off. The numbers are the test;
  the registry carries 0.25 and the suite asserts the $9.
- The package's "Pender reset" is the open street at
  Pender, not the Main-east strip: merch_block_main_east is
  itself merch-blanket ground (same kind), so the good
  prices $9 there too — the terms follow the kind. The
  suite proves the reset at a real point on Pender's
  centreline east of Main (220px east, zoneAt → null):
  $12. It also proves the blanket at merch_block_south's
  real centroid: $9. The discount is scoped to the goods the
  terms name — Green Label prices at its $5 catalog even on
  the blanket.

## (b) The dealer ask

npc.js (the ask surface only): `dealerAsk(zone)` prices the
registry's benchmark good for the zone's kind through the
same `blanketPriceFor` core, over the MERCH_DATA registry
npc.js already imports. Dealt cast dealers carry `askItem`,
`askPrice`, `askCatalog`, `askBlanket` plus a because line
naming the price and its ground ("dealer ask: $9 for Black
Market on Merch Blanket — Hastings, south side — blanket
terms −25% off the $12 catalog (merch registry)"). A dealer
identity (Dusty) carries the same ask on his selling stop
and none while loitering. Non-dealer bodies carry no ask.

Why the core lives in v1-economy.js: npc.js cannot import
v1-merch.js headless (its chain — player/input — needs a
DOM; measured: `document is not defined`), and a second
implementation in npc.js would be a fork. v1-economy.js is
dep-free and owns the catalog, so the one pricing core
lives there; v1-merch's zone check and npc's ask both call
it over the same registry data. The suite pins the surfaces
equal: body ask == zoneGoodPrice in benches_south ($12),
merch_block_south ($9), merch_block_main_east ($9), and
zoneGoodPrice == the raw core in the three zones where
dealers never stand ($12 each). The encounter runner
(minigames.js) is read-only here — it can read
`body.askPrice` at integration; its own negotiate price
(catalog × faction band) is untouched.

## Notes

- No new dial registry: blanket terms are registry DATA in
  merch-block.json (U-036), so the credits dials door is
  untouched and credits stays 41/41.
- No RNG anywhere; prices are data and state (chance
  doctrine). corners.json, jobs.js, depot.js, main.js
  untouched, per the brief.

## G4 manual section (draft)

§THE ASK — A dealer quotes the ground he stands on. The
block has a benchmark good — the bundle everyone calls
Black Market — and its price is written in the registry:
twelve dollars, the catalog ask, anywhere on open street.
Stand on the blanket, though, and the blanket's own terms
take a quarter off: nine dollars, because blanket ground
moves product and everybody on it knows the price of the
ground is in the price of the goods. The dealer standing
next to you carries that number on him — ask him on the
benches and it's twelve, walk him onto the blanket and
it's nine, and his reasons say which ground priced it.
There is no haggling roll and no hidden modifier: the
registry is the price, the zone is the reason, and the
number he shows you is the number that settles.
