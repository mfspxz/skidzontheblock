# Receipt — MANUAL CONSOLIDATION v1 (Lane D, Wave 3, Unit 2)

Assembles the G4 manual sections drafted inside the committed
receipts into the game manual. Acceptance: every committed
receipt's G4 section is either in the manual or named in GAPS;
the manual's table of contents matches its sections.

## Where it landed, and why

docs/manual/SKIDZ-MANUAL.md already existed — the SupDox manual
v0.1 from the feature wave (Parts I–IV: player guide, golden
standard, feature register, prove-or-break register; signed).
Replacing it would have destroyed a signed document to satisfy a
file name, so the consolidation lands as **Part V — G4 SYSTEM
SECTIONS** appended ahead of its closing block. Parts I–IV are
untouched. A future consolidation can promote Part V; v1 does
not silently restructure v0.1.

## Method

- Census from `git ls-files receipts/` — 30 committed receipts
  (receipts/GAP-FIXES-laneB.md is uncommitted working-tree state
  and is excluded, named in GAPS).
- Every receipt was read for a G4/manual section. Sections are
  transcribed VERBATIM (line-wrap rejoined), each under its
  system heading with a source attribution line. Nothing was
  rewritten and nothing was invented; where a later committed
  receipt supersedes a line in an earlier draft (TIP-FIX over
  WO-007's tip line; CHANCE-FIX / docs/CHANCE-DOCTRINE.md over
  §SLEEP and §CREDITS chance language), a marked consolidation
  note cites the superseding receipt.
- Lane B's WO-005/WO-006 sections keep their [PREVIEW] marks.

## Coverage — 30/30 accounted for

- Own section in Part V (21): WO-005 §STATUS, WO-006 §RESPECT,
  WO-007 §JOBS, TIP-FIX (§JOBS addendum), U-016 §THE DEPOT,
  WO-009 §SLEEP, WO-010 §HAUNTING, WO-008 §SURVIVAL, WO-004
  §WEATHER + CLOCK, U-018 §OFFLINE WEATHER, U-010 §TRANSIT,
  U-010-integration (§TRANSIT addendum), U-015 §THE EXCHANGE,
  U-013 §THE BUFF, U-011 §DAWN SETTLEMENT, U-012 §THE BOOKS,
  U-017 §CREDITS, WO-X02 §TELEMETRY, WO-X04 §ACCESSIBILITY,
  WO-X04-followthrough (§ACCESSIBILITY addendum), WO-X01
  §DIALS (the unit's G4 is a pointer to docs/DIAL-SHEET.md,
  kept verbatim; the sheet is not duplicated).
- Covered by explicit pointer (2): U-014 → §HAUNTING (per its
  own receipt); DEPOT-SWAP → §JOBS depot paragraph (per its
  own receipt, "the manual section is unaffected").
- GAPS (7): CHANCE-FIX, CREDITS-REPOST, WO-004-wiring,
  WO-011-harness, WO-011-readiness, WO-X03 (no section by
  design, per its receipt), WO-X05. Each is named in the
  manual's GAPS section with what the unit was.
- Structural gap, named in the manual: the drafts arrived as
  single prose blocks (several with an explicit ELI25 line).
  The Law of Root target shape is how-to + why + ELI25 per
  system; v1 preserves the drafts verbatim, so the re-cut is
  open editorial work — named in GAPS instead of silently done.

## Verification

- Part V contents list has 19 entries; the Part V headers in
  the file are exactly those 19 (18 § sections + GAPS),
  in order.
- Verbatim spot-checks pass (§THE BOOKS and §STATUS passages
  match their receipts character-for-character modulo wrap).
- Boot test after the splice: BOOT OK (180 frames, zero throws).

## G4 manual section

This unit IS the manual consolidation; its own section is the
§OFFLINE WEATHER companion fact that the manual now lives in
docs/manual/SKIDZ-MANUAL.md Part V, assembled from the receipts
by Lane D (Wave 3) — future G4 drafts fold into Part V, and the
GAPS list is the checklist they clear.
