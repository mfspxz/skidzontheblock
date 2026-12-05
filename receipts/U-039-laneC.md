# U-039 STREET TAX + CONFISCATION — Lane C, Wave 15, Unit 2

Status: DONE — built, tested, signed, committed.
tools/street_tax_test.mjs: **35 checks, ALL PASS** (new).
Regressions at unit end: economy_core 65/65 (one
assertion superseded — §4), merch_zones 48/48,
blanket_pricing 37/37, zone_encounters 27/27,
vendor_cycles 47/47, wo005_status PASS, jobs 46/46,
credits 59/59, boot OK.

Production package U-039 [ECONOMY] Street tax +
confiscation logic — files: `client/js/v1-economy.js`,
`client/js/systems/trust.js` — test: *"Sell $20 worth of
merch to a dealer; City white trucks appear after 10
minutes (triggered by `trust.js` 'tax_owed' > $15).
Verify 20% ($4) is confiscated, remaining $16 goes to
dealer (not player), and a 'tax notice' appears in the
`v1-economy.js` ledger (viewable via `:e` command)."*

## 1. THE DIVERGENCE, named (package followed)

The wave brief was written from the registry data
(merch-block.json `streetTax.byZone.merch_block_south =
0.10`, U-036) and read as a 10% skim taken at resale.
The package's own U-039 text scopes the tax
differently, and the U-036 receipt already said so
("the application — accrual via systems/trust.js, the
white trucks, the confiscation split — is U-039's
unit"). Per the brief's own instruction, the package
was followed:

- The 10% is the **accrual rate**, not a skim. A sale
  on taxed ground settles IN FULL and accrues tax owed
  at the zone's registry rate. The debt, not the
  settlement, is what the tax touches — until the
  trucks come.
- The trigger, delay, and confiscation split are the
  package's figures: owed > $15 triggers; trucks
  arrive 10 minutes later; the next sale settled under
  the trucks is confiscated at 20% — that cut to the
  City, the remainder to the dealer, **none to the
  player** — and a tax notice lands in the ledger.

Acceptance mapping against the brief: "the U-036
vectors re-proven WITH tax" = the $5→$7 Green Label
round trip on merch_block_south settles at the full
$42 AND nets its taxed figure as owed ($0.70, folded
from the sealed entry); the confiscation vector nets
its taxed figure in cash ($20 gross → $4 City / $16
dealer / $0 player). "Byte-identical OFF taxed ground"
= an untaxed sale carries no tax record at all, and
its seal computes exactly as U-036 wrote it (§3).

One scope note: the package's file list for U-039
names systems/trust.js, which the brief's ownership
list did not — trust.js was worked per the package,
the accrual brain living where the package puts
'tax_owed'.

## 2. What was built

**systems/trust.js** — the tax brain, in the module's
own idiom (rep is folded from the governor's chain;
tax is folded from the economy's ledger — nothing is
stored, everything is receipts):
- `accrualFor(streetTax, { zoneId, gross })` — the
  accrual record for one sale from the registry's
  byZone rates, or null on untaxed ground / no sale.
- `taxState(history, nowMs)` — the fold: owed (Σ
  accruals − Σ discharges), the trigger crossing
  (first accrual leaving owed > $15 schedules the
  trucks at that entry's time + 10 min),
  trucksPresent, counts. A confiscation discharges
  what the City took and sends the trucks away; a
  later accrual that leaves the debt over the trigger
  calls them again (both proven).
- `confiscationFor(gross)` — the package split in
  whole dollars: round(gross × 0.20) to the City,
  the rest to the dealer.
- `taxNotices(history)` — the ledger's notice entries.
- The package-locked figures are named constants
  (TAX_TRIGGER_OWED 15, TAX_CONFISCATION_RATE 0.20,
  TAX_TRUCK_DELAY_MS 600000). No new dial registry
  was created: the one tuning surface — the accrual
  rate — already lives in registry data.

**client/js/v1-economy.js** — the ledger mechanics:
- Entries may carry a `tax` record (accrual /
  confiscation), passed via transact / `sell()`'s
  options and cloned into the entry. Callers who know
  the ground (the encounter runner carries zone
  traces since U-029) pass Trust.accrualFor's record;
  the loop hookup is integration-pass work, the same
  posture as the U-028/U-029 hookups.
- `recordTaxNotice({ at, source, tax })` — a sealed
  ledger entry that moves nothing: the package's tax
  notice made literal (reason 'tax-notice', the full
  split + owed before/after in its tax record). It
  appends directly rather than through transact —
  buildPlan rightly refuses empty transactions, and a
  notice is not a transaction; it is the book
  speaking.

**client/data/merch-block.json** — `streetTax.applied`
flips to **true** (appliedBy stays 'U-039'); the note
now describes the application as built. The rate data
itself is untouched.

## 3. The seal over taxed entries

`entryCore` includes the `tax` record **only when the
entry carries one**. Consequences, all proven in the
suite: a taxed entry's figures are tamper-evident
(rewriting an accrual amount or a notice's confiscated
figure fails 'seal-mismatch' AT that entry); an
untaxed entry's seal is byte-identical to its U-036
computation, so every seal written before this unit —
and every restored snapshot — verifies exactly as it
did. A seal-stripped entry still reports
'unsealed-entry', never passes silently.

## 4. One superseded assertion (named, not silent)

tools/economy_core_test.mjs §"street tax" asserted
`streetTax.applied === false` — U-036's proof that IT
had applied nothing. U-039 is the unit that ends that
premise, so the assertion now reads `applied === true`
with the supersession commented in place; the
section's other assertions (rate stored, appliedBy)
and all 65 checks pass. Nothing else in the suite was
touched, and the suite's own sales still foot to $42:
they carry no tax record, because no taxed ground is
dealt there.

## 5. Manifest note

tools/street_tax_test.mjs is a new suite and is not
yet in tools/replay_regression.mjs's manifest — the
guard will name it until the manifest's owner (Lane D)
lists it, the designed posture (same as Lane C's
population pair in Wave 13).

## G4 manual section (draft)

§THE TAX — The block's street tax is a debt, not a
deduction. Sell on taxed ground — the south side of
Hastings is the rated ground, ten percent, written in
the registry — and the sale settles in full: every
dollar of the price lands in your pocket, and the
ledger writes the tax you now owe beside the sale,
sealed, with the rate and the ground named. Debts
fold, they don't hide: owe more than fifteen dollars
and the City white trucks are ten minutes out, and
the next deal you close under them isn't yours — a
fifth of it goes to the City, the rest stays with the
dealer, and you get the learning experience and a tax
notice in the book, itemized. Paying the trucks off
only pays what they took; the rest of the debt still
stands, and the trucks know the way back. Nothing
about it is rolled or rounded behind your back: the
rate is data, the trigger is arithmetic over your own
receipts, and every figure the City ever takes from
you is written in your ledger with its reason — the
one honest institution on the block is the book that
taxes you.
