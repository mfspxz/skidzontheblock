# Receipt — MANUAL CENSUS 14 / CONSOLIDATION v2.7 (Lane D, Wave 18, Unit 1)

Status: DONE — census taken, the named tail folded in,
snapshot regenerated in the same commit, manuals_test
green. Nothing blocked.

## The census

Census at wave-start HEAD `6ea2c35`: **129 committed
receipts, all accounted** — the 124 of the v2.6 census
plus 5 (the set is enumerable: `git diff --name-only
5f7f07f 6ea2c35 -- receipts/`):

MANUAL-CENSUS13-laneD, REGRESSION-REFRESH3-laneD,
U-040-laneC, WO-302-laneB, WO-303-laneB.

## The fold-in

- **U-040 → §DUG WHILE YOU WERE GONE** — transcribed
  verbatim from the receipt's G4 draft; the draft
  carries the Law of Root shape in bold-marker form,
  as drafted (snapshot shape: root).
- **WO-302 → §BLOCK PARTY NIGHTS** — transcribed from
  the receipt's G4 draft and re-cut into Law of Root
  shape at fold-in (the draft carries no Root markers;
  the v2.0–v2.2 precedent).
- **WO-303 → §GIVING THINGS AWAY** — transcribed from
  the receipt's G4 draft and re-cut into Law of Root
  shape at fold-in (same precedent).
- **REGRESSION-REFRESH3** — accounted in GAPS without
  a section (WO-X03 class, per the REGRESSION-REFRESH
  precedent); its standing result is recorded in the
  closed v2.6 tail entry (manifest at 71 committed
  suites; gate 69/71 · 3,666/3,671; dial_sheet green
  122/122; the guard naming then-uncommitted
  wo302_party).
- **MANUAL-CENSUS13** — embodied in the Part V intro
  notes, per the standing precedent.

## Fact preservation — method

Verbatim fold-in checked by whitespace-normalized
containment of the full draft body in the manual
(hyphenated line-wraps joined before comparison, the
v2.6 normalization): U-040 (433 words) — contained.
The two re-cuts were checked by fact tokens, each
token asserted present in BOTH the receipt's draft
and the manual's section: WO-302 **24/24 KEPT**,
WO-303 **20/20 KEPT** — first clean run, no
normalization wrinkle (checker /tmp-side script,
/tmp/factcheck27.mjs).

## Snapshot + verification

- Snapshot regenerated in this same commit (drift
  rule): **97 sections** across 6 parts; Part V layer
  census **root 62 / inline 18 / draft 2** (§DIALS
  the pointer + GAPS, the standing pair); TOC **71
  entries, all resolving**.
- manuals_test updated to v2.7 assertions (TOC 71;
  v2.7 anchors; layer census 62 + 18; per-section
  shape assertions for the three new sections) —
  **405/405 ALL PASS**.
- Parts I–IV untouched: every diff hunk in
  SKIDZ-MANUAL.md lands at old-line 814 or later,
  inside Part V.
- Boot OK at unit end.

## The new tail (named in GAPS, not chased)

REGRESSION-REFRESH4 (this wave's Unit 2 — lands after
the census point by construction; it lists the suites
that committed with U-040, WO-302 and WO-303),
PARTY_DIALS' door wiring (the registry is sheeted in
docs/DIAL-SHEET.md as the one named gap and its module
committed with WO-302 at d4d6ab0, but credits.js does
not carry it yet — proposed key `party`; Lane C's
follow-through by the DOOR precedent), the
coordinator's integration pass (in flight, no
receipt), and this receipt (embodied by construction).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V intro v2.7
  note; TOC 68–71; §DUG WHILE YOU WERE GONE;
  §BLOCK PARTY NIGHTS; §GIVING THINGS AWAY; GAPS:
  the v2.6-tail entry closed, the new tail entry,
  the Structure v2.7 rider, the Uncommitted entry)
- client/data/manual-index.json (regenerated
  snapshot, same commit)
- tools/manuals_test.mjs (v2.7 assertions)
- receipts/MANUAL-CENSUS14-laneD.md (this file)
