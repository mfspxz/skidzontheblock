# Receipt — MANUAL v1.8 FOLD-IN (Lane D, Wave 9, Unit 1)

Status: DONE — folded, regenerated, tested, committed, signed.

## Census

Fresh census at wave-start HEAD `19b3cf7` (DAWN-LIVE):
**67 committed receipts, every one accounted for** — the
54 of the v1.7 census (commit 81cce9b) plus thirteen:
MANUAL-CENSUS4 (embodied in Part V's intro notes, standing
precedent), and twelve folded into Part V in this pass —
U-019, U-020, U-021, U-022, U-029b, U-031, WO-104,
WO-108, DEPOT-LIVE, DAWN-LIVE, STALL-RECONCILE,
CREDITS-WEATHER-RECUT.

## What was folded

- **Verbatim transcriptions** of the receipts' G4 drafts:
  §DAY (U-019), §STALE WEATHER (U-020), §MERCH ZONES
  (U-029b), §THE PEOPLE (U-031), §NOTES (WO-104),
  §MANUALS IN-WORLD (WO-108), §THE TWO MAPS
  (STALL-RECONCILE).
- **Addenda**, transcribed verbatim from the receipts'
  G4 drafts: DEPOT-LIVE under §THE DEPOT, DAWN-LIVE
  under §DAWN SETTLEMENT.
- **Consolidation drafts** (marked in the sections):
  §BUS (U-021 drafted no section; its receipt directed a
  fold-in and the bus's loop wiring is named in the
  section as integration-pass work, not claimed done),
  and the U-022 SAVE SCHEMA addendum under §SAVES (the
  receipt directed an addendum).
- **Accounted without a section**: CREDITS-WEATHER-RECUT
  — a credits-wall maintenance receipt (weather panel
  re-cut to weather.js's current hash); §CREDITS already
  describes the wall it maintains. Named in GAPS.
- **§PAPERS is NOT folded**: WO-105 has no committed
  receipt — Lane B's Wave 6 remainder is still in flight
  (backend/src/press.js modified, client/js/systems/
  papers.js untracked in the working tree). GAPS names
  it as owed when its receipt lands. The unit brief
  listed §PAPERS among the fold-ins "as the receipts
  support"; this receipt does not.

## §ZONE UI re-cut

The v1.7 remainder is closed. U-030's receipt body does
carry the why its G4 draft lacked: the plate only reads
the feed's exported state and derives nothing; the
presence composition lives in one home read by feed,
plate, Native Block markers and merch pricing alike, so
the surfaces cannot drift; symbol + name + plain word,
never colour alone, is the WO-X04 accessibility
discipline; open-street silence is the same honesty (no
plate claims ground nobody holds). The section is re-cut
into **How.** / **Why.** / **ELI25.** on those grounds.
Fact preservation against the v1.7 transcription was
checked programmatically (whitespace-normalized token
scan): all 12 fact tokens KEPT — under your gauges;
dealers heavy on the benches; outreach present on the
Native Block; the law's presence climbing with the
heat; a symbol, a name, and a plain word; never just a
colour; the status feed's own record; the screen
invents nothing; on open street there is no plate; the
crossing belongs to nobody; says so by silence; absent
factions reported, not hidden (the last from the
receipt's body, carried into the re-cut's How).

## §THE TWO MAPS / geography caveat

STALL-RECONCILE's draft is transcribed as §THE TWO MAPS
and carries a marked consolidation note: the geography
sections (§CORNERS, §ZONE STATUS, §WHO STANDS WHERE,
§ENCOUNTERS, §MERCH ZONES, §ZONE UI) describe the zone
systems as built and proven in the compiled frame and
do not claim playable-frame truth. Lane C's Wave 10
zone-frame reconciliation is in flight (FACTORY-QUEUE
commit 3c7da16).

## Snapshot + tests

Per the WO-108 drift rule, `tools/manual_snapshot.mjs`
was re-run and the regenerated
`client/data/manual-index.json` is committed in the
SAME commit as the manual: 68 sections across 6 parts
(Part V: 53 — root 38, inline 10, draft 5: §THE PEOPLE,
§MERCH ZONES, §THE TWO MAPS, the §DIALS pointer, GAPS).
tools/manuals_test.mjs assertions updated to the v1.8
census (TOC ≥ 44 entries; layer census 38 root + 10
inline; §ZONE UI now asserts root shape; v1.8 anchor
block added) — **233 checks, ALL PASS**, including
byte-identical regeneration against the committed
snapshot. TOC consistency: Contents of Part V lists 44
entries; Part V carries 43 `## §…` sections + `## GAPS`
= 44, and every entry resolves in the test. Boot:
BOOT OK. Parts I–IV untouched.

## G4 manual section (draft, for the SupDox fold-in)

§THE BOOK, KEPT CURRENT. This book is a census, not a
memoir: every receipt the factory commits is counted,
and every counted receipt is either a section, an
addendum, a pointer, or a named gap — nothing is
silently absent. When new work lands, the next pass
folds it in the same shape it arrived in: a drafted
section is transcribed word for word, an undrafted one
gets a marked consolidation draft or an honest line in
GAPS saying why not, and a section standing in draft
shape is named as the next re-cut until its receipt's
own words can carry the why. The in-world snapshot is
regenerated in the same commit, so the copy the game
carries can never drift from this book without a test
turning red. Why: a manual that summarises from memory
becomes a second, disagreeing source; a manual that is
a census of receipts can be audited against the pile it
counts. ELI25: the book is the factory's roll call —
every worker answers by name, nobody is "and others",
and the copy on the game's shelf is reprinted from the
same roll call every time the roll changes.
