# Receipt — MANUAL TAIL FOLD-IN (Lane D, Wave 6, Unit 1)

Folds the v1.4 tail into Part V of docs/manual/
SKIDZ-MANUAL.md: HAUNTINGS-CURATED, TRANSIT-LIVE and
TRANSIT-DWELL-FIX gain sections, and GAPS gains the new
named tail. Parts I–IV untouched; no client files
touched.

## Fresh census

Taken at HEAD commit e68c528 ("Queue: Lane D W5 DONE
(verified) — manual v1.4; steady-state wave dispatched")
via `git ls-files receipts/`: **47 committed receipts**,
all accounted for:

- The 42 of the v1.3 census (30 sections, 6 addenda,
  2 pointers, 1 by design, 3 embodied).
- The 3 receipts the v1.4 tail named — HAUNTINGS-CURATED,
  TRANSIT-LIVE, TRANSIT-DWELL-FIX — folded in by this
  unit (below).
- Lane D's 2 Wave 5 consolidation receipts
  (MANUAL-CENSUS2, MANUAL-ROOT2), embodied in Part V's
  intro notes per the MANUAL-V1 precedent; this unit's
  own receipt joins them under the v1.5 note.

## What landed

- **§THE SHIPPED HAUNTS** (HAUNTINGS-CURATED) — new
  section after §HAUNTING, transcribed verbatim from the
  receipt's G4 draft (the draft's "§NAME — " lead-in is
  carried by the section header, per the v1.3
  transcription pattern). Contents renumbered: 32
  entries (31 § sections + GAPS).
- **§TRANSIT addendum — the flip is proven**
  (TRANSIT-LIVE) — marked consolidation draft by Lane D:
  the receipt drafted no section. Facts from the receipt
  only: the fixture contract, 28 checks driving the wired
  client, the verbatim SIMULATED and LIVE labels, the
  interpolation proofs, the boarding cycle, and the
  stated boundary (the network hop, gated on the
  principal's TRANSLINK_API_KEY). Written in Law of Root
  shape.
- **§TRANSIT addendum — the bus you rode will not hit
  you** (TRANSIT-DWELL-FIX) — the coordinator receipt's
  G4 draft, which was already in Law of Root shape,
  carried with a lead-in naming the defect it fixes (24
  damage on the alight frame, found by the TRANSIT-LIVE
  proof) and the two-part mechanism, both from the
  receipt.

Bookkeeping inside the manual:

- Part V intro gains a marked "Consolidation v1.5" note
  recording the census and the fold-in.
- Contents: §THE SHIPPED HAUNTS inserted as entry 8,
  §TRANSIT's entry now names both new addenda, list
  renumbered to 32 entries.
- GAPS: the "Committed after the v1.3 census" entry is
  marked CLOSED with the fold-in itemized; a new
  "Committed after the v1.5 census" entry names the live
  tail — Lane B's WO-102/WO-103 wave (code visible in
  the working tree, no receipts yet) and Lane A's
  bundle-refresh + press-kit wave (no receipts at
  census). The "Uncommitted receipts" entry is updated:
  none at v1.5.

## Verification

- TOC-vs-headers check (scripted): Part V contents list
  = 32 entries; Part V `## ` headers = 32; §-names in
  order, matching — CONSISTENT.
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws) after the splice.

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only)
- receipts/MANUAL-CENSUS3-laneD.md (this receipt)
