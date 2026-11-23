# U-029b MERCH ZONES — Lane C, Wave 8, Unit 2

Status: DONE — built, tested, signed, committed.

Production package U-029 [ECONOMY] Zone-Based Merch Logic —
files: client/js/v1-merch.js, client/js/v1-corners.js —
deps: U-027 — test: attempt transactions in each zone and
verify merch rules apply differently based on zone status
and faction control. (Worked as U-029b: the Wave 7 brief's
U-029 was the zone encounter runner, receipts/U-029-laneC.md;
this is the package's own merch line, kept distinct.)

## Built

client/js/v1-merch.js — zone-based merch on the corner
runtime:

- Every stall learns its corner zone at install
  (stall.zoneId from zoneAt over the U-026 runtime; null on
  open street). The governing status record is the U-027
  record for that zone: the wired feed's live status when
  one is set (Merch.setZoneStatusFeed), else the standing
  derivation (v1-corners deriveStandingStatus, flagged
  standing) — the same record the U-030 zone UI reads, so
  screen and stall can never disagree about a zone.
- Rules compose from presence levels, all in the new
  MERCH_ZONE_DIALS (registered at the credits dials door
  as `merchZones`): DEALERS present/heavy → sell +5%/+15%
  (dealer ground bids); LAW present/heavy → buy −5%/−10%
  (heat discount); OUTREACH heavy → buy −5% (community
  price); LAW heavy → the stall refuses buybacks outright
  (heat rule). Prices are Math.round(catalog × (1 + adj)),
  clamped at 0. No dice: the composition is a pure function
  of the status record.
- Every in-zone transaction result carries a `zone` trace:
  { id, label, kind, buyAdj, sellAdj, effects[], standing }
  — each rule that bit names itself and its zone ("DEALERS
  heavy on The Benches → sell +15%"); where no rule bites,
  the trace says so and still names the zone. Prompts,
  cycle notices, and the drawn price line all quote the
  zone-effective prices in-zone (shown numbers are true
  numbers, chance doctrine rule 4) and name the zone in
  the prompt.
- Out of zone, NOTHING changes: fx is null, the catalog
  price returns untouched, results keep the exact legacy
  shape (no zone field), prompts are the legacy strings
  byte-identical, stall books record catalog amounts.

client/js/v1-corners.js — deriveStandingStatus (shared
with U-030, landed in Unit 1 of this wave) is the second
file the package names; no further change was needed here.

## Acceptance — tools/merch_zones_test.mjs, 36 checks, ALL PASS

- Zone assignment from the real data + compiled geometry:
  blanket-main-pender-07 → benches_south,
  cardboard-main-pender-08 → carnegie_sw, the five
  hastings-south stalls + bag-main-pender-06 → open street
  (see the finding below).
- Open street byte-identical: prompt string equal to the
  legacy format; buy result keys exactly the legacy keys
  with no zone field; catalog $8/$4 amounts; stall books
  at catalog.
- Standing rules: benches sell pays round($5 × 1.15) = $6
  with sellAdj === the dial; prompt quotes $6 and names
  The Benches; carnegie (no rule bites at standing)
  charges catalog $9 and still names its zone with the
  no-rule-bites trace.
- Live faction control: 3× dealing (DEALERS 30, LAW −30,
  patrol 2) + 3 LAW bodies fed on the benches composes LAW
  to heavy — score 4 = base 1 − meter 1 + patrol 1 +
  census 3, every part named in the record's sources (one
  test expectation initially read patrol alone as heavy;
  the composed truth is asserted instead — the module was
  right). Under it: buy at round($10 × 0.90) = $9 with the
  heat-discount trace; buyback REFUSED
  ('heat-buyback-refused', zone + rule named, cash /
  inventory / stall books provably untouched); feed
  unwired → standing rules return.
- Dials are live config: sellBonusDealersHeavy 0.5
  re-prices the same ground to round($5 × 1.5) = $8;
  reset restores shipped values; zoneEffects is
  deterministic across calls.

## FINDING (for the coordinator — geometry mismatch, not fixed here)

The five hastings-south stalls — the actual Merch Blanket
row, blanket-main-01 through cardboard-half-gore-05 — stand
at y 2719, which the compiled zone geometry reads as OPEN
STREET: merch_block_south (the zone) sits on the south side
around y 2979, while v1-merch's SIDEWALK_OFFSET places the
stalls on the opposite sidewalk. bag-main-pender-06 (Main
east, y 2777) is likewise just north of every zone. So
today the zone merch rules bite at the benches and
Carnegie stalls only, and the blanket row trades at
catalog under the legacy path. Neither the compiled zone
polygons (U-004 data) nor the stall placement (shipped
v1-merch layout math) is this unit's to move silently —
the reconciliation (shift the merch zone polygons to the
stalls' sidewalk, or the stalls to the zones' side) is a
coordinator call. The logic is ready either way: wherever
a stall stands in a zone, the zone's rules price it.

Regressions at unit end: boot OK, a11y ALL PASS, corners
43/43, zone status ALL PASS, zone UI 27/27, credits 41/41,
stain 38/38, npc spawn ALL PASS, zone encounters 27/27,
hauntings curated 22/22, npc exchange 35/35.

## Wiring notes (for the coordinator)

In main.js, beside the U-027 feed hookup:

    Merch.setZoneStatusFeed(game.zoneFeed);

Until then every in-zone stall trades on the standing
record — correct baseline behaviour, flagged standing in
every trace. No main.js edits made, per lane rules.

## G4 manual section (draft)

§MERCH ZONES — A blanket prices by the ground it lies on.
Sell where the dealers hold the benches and they bid your
goods up; buy under the law's eye and vendors soften —
heat makes stock cheap and makes buybacks impossible,
because nobody takes goods while the law is standing
there watching. Every zone price comes with its reasons
attached: the stall names the zone and the rule that
moved the number. Off the corners, on open street, the
old prices hold exactly — the block only taxes ground
that belongs to somebody.
