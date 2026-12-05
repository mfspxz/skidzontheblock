# Receipt — MANUAL v1.9 FOLD-IN (Lane D, Wave 10, Unit 1)

Status: DONE — built, tested (manuals_test 247/247),
committed, signed. Fresh census at wave-start HEAD
`4a05176` (ZONE-FRAME, Lane C Wave 10 Unit 1): **75
committed receipts, every one accounted for** — the 67
of the v1.8 census and eight more.

## The eight, and where each landed

- **MANUAL-CENSUS5** (Lane D, Wave 9) — embodied in
  Part V's intro notes, per the standing precedent.
- **WO-105** (Lane B, Wave 6) — its G4 draft transcribed
  verbatim as the new §PAPERS (the fold-in the v1.8
  GAPS tail owed). The draft carries no Root markers,
  so §PAPERS stands in draft shape — honest nulls in
  the snapshot — and joins the re-cut list in GAPS
  (§THE PEOPLE, §MERCH ZONES, §THE TWO MAPS, §PAPERS).
- **U-023** (Lane A, Wave 10) — G4 draft transcribed
  verbatim as §PERSISTENT CLOCK (inline shape).
- **U-025** (Lane A, Wave 10) — G4 draft transcribed
  verbatim as §OFFLINE CHAIN (inline shape). Its run is
  also the acceptance that closes **U-024** on
  evidence (the cache layer = U-018's envelope +
  U-020's consumption, re-pinned in its Section A);
  the section's source note records the closure.
- **FULL-LIFE-LIVE** (Lane D, Wave 9, Unit 2) — G4
  draft transcribed verbatim as the §FULL-LIFE
  addendum, as its receipt directed ("§FULL-LIFE
  (addendum)").
- **BUNDLE-REFRESH2** (Lane A, Wave 11) — G4 draft
  transcribed verbatim as the second §BUNDLE addendum.
- **PERF2** (Lane A, Wave 11) — drafted no section;
  rides as a marked consolidation addendum under
  §PERFORMANCE, written by Lane D in Law of Root shape
  from the receipt (whole frame best 2.843 ms = 17% of
  the 16.7 ms budget; map.draw ~94–97% of measured
  cost; ui.draw the named watch item; the play-state
  re-measure owed by the integration pass, recorded).
- **ZONE-FRAME** (Lane C, Wave 10, Unit 1) — its G4
  draft (§THE TWO MAPS, PINNED) transcribed verbatim
  under §THE TWO MAPS as that section's resolution.

## §THE TWO MAPS resolution

The v1.8 caution is lifted, in the section itself: a
v1.9 resolution note follows the v1.8 note (kept as
the record of the caution as it stood) and states the
evidence — zones recompiled in the playable frame at
the source (build-corners from
data/playable-anchors.json), blanket row inside
merch_block_south trading under zone rules, U-027
presences re-proven on real geography (ZONE-FRAME,
commit 4a05176). The geography sections now describe
playable-frame truth.

## Census + shape arithmetic

- Contents of Part V: 44 → 47 entries (§PERSISTENT
  CLOCK #13, §OFFLINE CHAIN #16, §PAPERS #46; GAPS
  renumbered to 47); every entry resolves in
  manuals_test.
- Snapshot regenerated in the SAME commit (drift
  rule, receipts/WO-108-laneD.md):
  client/data/manual-index.json — 71 sections total
  (was 68); Part V 56 blocks (was 53): root 38 /
  inline 12 / draft 6. Inline +2 = the two new
  transcriptions; draft +1 = §PAPERS. The in-body
  addenda (§FULL-LIFE, §BUNDLE, §PERFORMANCE) ride
  inside their parent sections' root shape, per the
  §BUNDLE refresh precedent.
- manuals_test census assertions updated to v1.9
  (TOC >= 47; inline === 12; v1.9 anchors §PAPERS /
  §PERSISTENT CLOCK / §OFFLINE CHAIN): **247/247 ALL
  PASS** (was 233). Boot OK. Parts I–IV untouched.

## The tail (named in GAPS)

This wave's REGRESSION-REFRESH receipt (Unit 2) lands
after the census — next pass's fold-in. Still in
flight, receipts not yet committed: Lane B Wave 7
(WO-106 walls, WO-107 NPC cognition), Lane C Wave 10
Unit 2 (U-034 vendor routines + merch cycles).
Uncommitted receipts at census: none.

## Files

- docs/manual/SKIDZ-MANUAL.md (v1.9 fold-in)
- client/data/manual-index.json (regenerated, same
  commit)
- tools/manuals_test.mjs (census assertions → v1.9)
- receipts/MANUAL-CENSUS6-laneD.md (this file)
