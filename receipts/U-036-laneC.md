# U-036 ECONOMY CORE + MERCH REGISTRY — Lane C, Wave 12, Unit 1

Status: DONE — built, tested, signed, committed.
tools/economy_core_test.mjs: 65 checks, ALL PASS.
Regressions at unit end: boot OK, merch_zones 48/48,
zone_encounters 27/27, vendor_cycles 47/47, credits 41/41.

Production package U-036 [ECONOMY] Economy core + merch
registry — files: client/js/v1-economy.js, client/js/v1-merch.js,
data/merch-block.json — test: *"Buy a $5 bag of dope from a
vendor on Hastings Main, verify cash balance drops by $5 and
inventory gains 1x 'Green Label' (hash-sealed in
v1-economy.js); resell for $7 to a dealer, confirm profit =
$2 + 10% street tax (stored in merch-block.json zone tax
rates)."*

## The package arithmetic, exactly

The catalog (v1-economy.js) gained the package's two named
goods: `green_label` ("Green Label", buyPrice 5, sellPrice 7)
and `black_market` ("Black Market", buyPrice 12 — the U-037
fixed price; sellPrice 8 is the standing dealer buyback under
the $12 ask). The acceptance runs the package's own numbers
on the real catalog: fresh economy ($40) → buy green_label →
cash 35, inventory +1 → sell green_label → cashDelta +7,
cash 42 → profit = $2 realized in cash, bag gone.

## The street tax: stored, NOT applied (U-039's line, named)

The package's "+ 10% street tax" is, in this unit, exactly
what the package's own parenthetical says: a rate *stored in
merch-block.json zone tax rates*. The registry carries
`streetTax: { byZone: { merch_block_south: 0.10 },
applied: false, appliedBy: 'U-039' }`. Nothing in this wave
deducts it — proven in numbers, not prose: the resale's
cashDelta is the full 7 and the round trip foots to $42,
where a taken 10% would have broken both. The application
(accrual via systems/trust.js, the white trucks, the
confiscation split) is U-039's unit, against files this wave
does not own.

## Hash-sealed economy history

The package names the ledger "(hash-sealed in v1-economy.js)";
until this unit the history carried no seal at all. Now every
entry carries `seal` — the estate's FNV-1a 32-bit chain (the
replay.js / credits.js pattern; local copy, the established
swap-together idiom) over the previous seal and a canonical
sorted-key rendering of the entry's core fields.
`Economy.verifyHistory()` walks the chain and names the first
failing entry by id: a tampered cashDelta fails
'seal-mismatch' at that entry; a seal-stripped entry fails
'unsealed-entry' — pre-U-036 legacy entries are reported,
never passed silently. Restore resumes the chain from the
restored head and fills newer catalog goods at zero in old
snapshots (green_label / black_market postdate them).

## The registry (merch-block.json)

A new top-level `registry` — the data home for the block's
commerce terms:

- `lines`: one line per traded itemId (11 lines). Each either
  resolves to the catalog ('catalog': soup, phone,
  collectible, ditch_share, green_label, black_market) or is
  named 'registry-only' (blanket, wool_socks, cardboard, bag —
  stall goods the player economy does not carry — and
  syringes, Tina's vendor line). The test verifies every
  catalog claim against the real ITEMS and every
  registry-only claim against its absence.
- `blanketTerms`: the U-038 blanket discount as data
  (goods ['black_market'], zoneKinds ['merch-blanket'],
  buyDiscount 0.25) — consumed by Unit 2.
- `streetTax`: as above.
- `benchmarkGood`: 'black_market'.

v1-merch.js validates the registry at install (every stall
item and vendor line covered, lines unique and well-formed)
and fails loud on inconsistent data, like invalid inventory.

The vendor-stock ruling stands untouched: syringes is
registry-only, `Economy.addItem('syringes', …)` still refuses
'unknown-item' (re-pinned in this unit's suite), and Tina's
stock stays in her vendor ledger (U-034 ruling (c)).

## The two books: a proven-consistent pair (the reconciliation)

The brief offered one sealed history or a proven-consistent
pair. One history was not honestly available: stall trades
settle on the game state through the merch context
(changeCash + direct inventory writes), while Economy trades
settle through Economy.transact — forcing stall trades
through transact would double-move the pool, and half the
stall goods are not catalog items at all. So the pair, made
provable:

- The merch sales book now seals with the same chain idiom;
  every entry carries its signed player-side `cashDelta`
  ('sale' pays out, 'buyback' pays in). The book's bounded
  window (120 records) slides on a named anchor: a dropped
  entry's seal becomes the window's `baseSeal`, so retained
  entries verify against a stated head, not a forgotten one.
  `Merch.verifySalesBook(entries, baseSeal)` verifies any
  window; a tampered unitPrice fails at its entry id.
- The acceptance interleaves both paths over ONE shared pool
  (Economy.init over the same state object the merch context
  settles): economy buy soup → stall buy blanket → stall
  buyback soup → economy Green Label round trip, cross-footing
  the pool cash after every single trade. Final state: the
  economy book holds exactly its 3 trades, the merch book
  exactly its 2, both chains verify, and
  opening + Σ economy deltas + Σ merch deltas == pool cash.
  Disjoint by settlement path, jointly complete, each entry
  tamper-evident — that is the pair's claim, and the test is
  its proof.

## Also in this unit

`blanketPriceFor(item, terms, zoneKind)` — the one zone-terms
pricing core — lives in v1-economy.js (the catalog owns
prices; the function is pure arithmetic over data). Unit 2
consumes it from both v1-merch.js (the zone check) and
npc.js (the dealer ask), so the blanket price cannot drift
between the stall and the street. Prices are data and state,
never rolls (chance doctrine) — no RNG anywhere in this unit.

## G4 manual section (draft)

§THE BOOKS OF THE BLOCK — The block keeps two books and both
are sealed. The economy's history — every buy, sell, grant
and upgrade that moves through the economy itself — is
hash-chained: change a number in an old entry and the chain
breaks at that entry and says which one. The stalls keep
their own book the same way, every sale signed with the cash
it moved, and the two books are built to be read together:
a trade settles in exactly one of them, and the two together
account for every dollar in your pocket. Over both books
sits the registry, the block's table of what everything is:
which goods the economy itself carries, which live only on
the blankets, what the blanket discount is, and the street
tax rate — written down at ten percent, and in this chapter
only written down. Nobody collects it yet.
