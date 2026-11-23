# U-034 VENDOR ROUTINES + MERCH CYCLES — Lane C, Wave 10, Unit 2

Status: DONE, with one interface gap spec'd below (the
package's "inventory tracked in v1-economy.js" leg).
tools/vendor_cycles_test.mjs: 47 checks, ALL PASS.
npc_routines_test grew 162 → 212 checks, ALL PASS (one
expectation re-expressed, named below). Boot green; full
regression 473/473.

## What was built

The routine machinery was extended, not forked
(client/js/npc.js):

- An identity record may now carry its own `cycleMinutes`
  and `offset` (routineClock()): the table's 30-minute
  dial and table-place offset remain the defaults, so
  Dusty and June are dealt exactly as U-031 dealt them
  (asserted in-suite: Dusty still flips at minute 30,
  June's offset behaviour untouched).
- Tina (tina_2010, role vendor, merch "syringes" — the
  package's own record) joined the table
  (client/data/npc-routines.json) with cycleMinutes 15,
  offset 0, and a three-stop circuit, all stops anchored
  merch-block.json (tag merch-block.json#tina): selling
  on merch_block_south → restocking on merch_block_south
  → idle on benches_south.
- The vendor layer (vendorStateAt / vendorStockAt /
  dealVendorStates) reads her vendorCycles record in
  client/data/merch-block.json (parStock 5, soldPerStop 1,
  alleySupply 20, laneY 2770, homeAlongInZone 0.62 — the
  laneY is the measured centre of the E–W lane crossing
  the block, DTES_ALLEYS bounds y 2737.85–2801.7).
  The spawner stands her alongside the cast with no
  spawner changes (routines on): at 9:00 a tina_2010 body
  with activity "selling" stands on the merch block; at
  9:30 she stands idle on the benches.

## The cycle, verified (package test shape)

Placed at 9:00 AM (minute 540): selling on Hastings Main.
Minute 555: restocking. Minute 570: idle, on the benches.
Minute 585: selling again — a 45-minute circuit of
15-minute stops, a schedule dealt from the clock. Her
dealt spots (deterministic inside-points, nearest her
home position): selling (7423,2711) — the blanket row,
north of the lane; restocking (7423,2775) — inside the
measured lane band (2737–2802); idle (6735,2727) — inside
benches_south.

## Inventory movement (the dealt ledger)

Stock folds from the day's start; movements land when a
stop begins. Selling: hold-out (the crate goes out on the
blanket). Restocking: the ended stop's dealt sale
(soldPerStop = 1) settles, the unsold returns, the crate
refills to par from the alley supply. Idle: nothing
moves. Hand-computed and asserted exactly:

| minute | stop | held | crate | alley | sold |
|---|---|---|---|---|---|
| 540 (9:00) | selling | 5 | 0 | 8 | 12 |
| 555 (9:15) | restocking | 0 | 5 | 7 | 13 |
| 570 (9:30) | idle | 0 | 5 | 7 | 13 |
| 585 (9:45) | selling | 5 | 0 | 7 | 13 |

Conservation (crate + held + alley + sold = 25, the
day's opening total, nothing negative) is asserted at
seven sampled minutes across the day. Every movement is
a ledger record naming item, vendor, and reason
({ id, minute, movement, itemId: 'syringes', qty,
reason: 'vendor-cycle', source: 'vendor:tina_2010',
after: {...} }) — the shape v1-economy.js keeps its
history in.

## THE GAP — "inventory tracked in v1-economy.js"

The interface cannot carry it today, measured rather
than assumed:

- v1-economy.js's buildPlan rejects any item id outside
  its ITEM_CATALOG with 'unknown-item'. Tina's line,
  'syringes', is not in the catalog. The test pins this:
  Economy.addItem('syringes', 1, 'vendor-cycle',
  'vendor:tina_2010') → { ok: false, code: 'unknown-item' },
  and the player history records nothing.
- The Economy's single cash/inventory pool is the
  PLAYER's. Even for a catalog item, routing an NPC's
  stock through it would move the player's own counts —
  the wrong ledger, not just a missing one.

So vendor stock is tracked in the vendor ledger above,
in the Economy's history shape, ready to fold in. For
the coordinator / the v1-economy owner, the fix is one
of: (a) admit vendor merch lines to ITEM_CATALOG (makes
them player-tradable items with catalog prices — a
design call, not a data edit); (b) grow the Economy
per-source stock accounts keyed by transaction source,
so a vendor's movements seal into the same history
without touching the player's pool; or (c) accept the
vendor ledger as the standing record for vendor stock.
Until one lands, "tracked in v1-economy.js" holds for
catalog items only; this receipt is the spec of record.
v1-economy.js was read-only throughout, per the brief.

## Changed expectation (named, with evidence)

- tools/npc_routines_test.mjs: the tag-count check
  asserted a table TOTAL of 3 identity+anchor pairs
  (dusty 2 + june 1) — true only while the table held
  exactly those two people. This unit's own brief adds
  Tina to the table (her pair makes 4), so the check now
  asserts the per-identity invariant it always meant:
  dusty 2, june 1, tina 1. No behaviour changed; the
  suite's other 200+ checks pass unedited.

## Notes

- merch-block.json gained a top-level vendorCycles
  array; v1-merch.js's install reads schemaVersion +
  stalls and ignores it (merch_zones 48/48 and boot
  green against the shipped file prove it).
- No Math.random anywhere in npc.js (grep-asserted in
  the suite). The vendor's sale count is dealt data
  (soldPerStop), not a roll — chance doctrine holds.

## G4 manual section (draft)

§TINA'S ROUND — Tina works the blanket on a quarter-hour
round, the fastest clock on the block. At the top of her
cycle she takes the whole crate out onto the blanket and
sells; fifteen minutes later she is in the lane behind
the stalls, settling what sold, carrying the unsold
back, and refilling the crate from the alley supply;
fifteen after that she is on the benches, sitting, the
crate full beside her. Nothing about her round is
rolled: the same minute of the day finds her on the
same stop with the same stock, and her ledger — every
hold-out, sale, return, and refill, in the same shape
the economy keeps its history — shows its work. Her
line is not in the economy's catalog, so for now the
ledger lives with her routine; the day the catalog
admits it, the ledger folds into the economy's own
books without changing a number.
