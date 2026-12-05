# RECEIPT — MANUAL-CENSUS15 (Lane D, Wave 19, Unit 2)

**Unit:** MANUAL v2.8 FOLD-IN.
**Date:** 2026-11-23.
**Branch:** main. **HEAD at census:** d36dc8d (this
wave's Unit 1 commit).

## 1. Census

`git ls-files 'receipts/*.md' | wc -l` at d36dc8d:
**138 committed receipts** (the working tree holds
the same 138 — no uncommitted receipt files). The
delta since the v2.7 census point (6ea2c35, 129) is
exactly nine, enumerable by
`git diff --name-only 6ea2c35 HEAD -- receipts/`:
DIALS5-laneA, DOOR4-laneC, INT-ACCEPTANCE-PACK-laneD,
INTEGRATION-S1, INTEGRATION-S2, MANUAL-CENSUS14-laneD,
REGRESSION-REFRESH4-laneD, U-041-U-042-laneC,
WO-401-laneB. 129 + 9 = 138. **All 138 accounted
for** — the nine folded or dispositioned below;
MANUAL-CENSUS14 embodied in the Part V intro notes
per the standing precedent.

## 2. Fold-ins (all in Part V; Parts I–IV untouched —

every diff hunk in docs/manual/SKIDZ-MANUAL.md lands
at line 837 or later)

- **§INTEGRATION** — INTEGRATION-S1's G4 draft
  transcribed verbatim, layers inline as drafted.
- **### §INTEGRATION addendum (INTEGRATION-S2)** —
  transcribed verbatim inside §INTEGRATION, layers
  inline as drafted; its own snapshot section.
- **§INTEGRATION VERIFICATION** — the
  INT-ACCEPTANCE-PACK receipt written in Law of
  Root shape at fold-in (a consolidation section,
  the v2.4 precedent): the pack's items with their
  numbers, the 8/10 standing result, and both reds
  with their mechanisms (the respawn skim at
  v1.js's respawn(); the pointer overwritten by
  v1.js:139's per-step prompt, 13,780 drawn texts
  sampled).
- **§TALKING ON THE BLOCK** — U-041's draft
  transcribed verbatim, layers inline as drafted.
- **§REGISTERS** — U-042's draft transcribed
  verbatim, layers inline as drafted.
- **§THE OPERATOR** — WO-401's draft transcribed
  and **re-cut into Law of Root shape at fold-in**:
  the draft carries no Root markers (its only
  labelled layer is ELI25), so the v2.0–v2.2
  precedent applies; the author's words are
  preserved, the layers separated.
- **§THE DOOR, third addendum** — DOOR4's draft
  transcribed verbatim as an inline addendum
  paragraph inside §THE DOOR (the section's own
  convention).
- **§DIALS, DIALS5 addendum** — a marked
  consolidation addendum written in root shape
  (§DIALS convention): door 38 static, the
  DOOR3+PARTY set closed outright, checker 125/125,
  snapshot re-captured with zero existing values
  changed; FEDERATION_DIALS the one name in pencil
  (EXPECTED_MISSING, proposed key `federation`).
- **REGRESSION-REFRESH4** — accounted in GAPS
  without a section (WO-X03 class, per the
  REGRESSION-REFRESH precedent); its standing
  result recorded there (manifest 74 suites; gate
  72/74, 3,783/3,788; the two reds the
  red-by-design acceptances, since flipped green —
  §INTEGRATION VERIFICATION records the flip).

The v2.7 tail is CLOSED in GAPS: the integration
pass (carried since v2.2) landed and is folded;
PARTY_DIALS' door wiring landed as DOOR4.

## 3. Fact preservation (scripted)

Method: whitespace-squashed containment with
hyphenated line-wraps joined on both sides (the
v2.6 wrinkle), plus fact-token checks for the
pieces written or re-cut at fold-in. **All KEPT:**

- verbatim containment: §INTEGRATION (S1, 296
  words), its S2 addendum (226), §TALKING ON THE
  BLOCK (182), §REGISTERS (174), §THE DOOR third
  addendum (181);
- tokens: §THE OPERATOR re-cut 10/10;
  §INTEGRATION VERIFICATION 12/12 (incl. 12/12,
  10/10, 46/46, 119/119, 8/10, min(10, cash),
  13,780, 1.241, 16.70); §DIALS DIALS5 addendum
  10/10 (incl. 38 static, 125/125, 63/63,
  FEDERATION_DIALS, 86400).

## 4. Snapshot + tests

Snapshot regenerated in this same commit per the
WO-108 drift rule: **104 sections** across 6 parts;
Part V holds 89 blocks. Layer census (measured):
**root 65, inline 22**; the only draft-shape blocks
are §DIALS (the pointer, by design) and GAPS (the
register itself) — the standing state. TOC:
**76 entries, all resolving** (five new sections
added; GAPS renumbered 71 → 76).

- tools/manuals_test.mjs — updated to v2.8 (header,
  TOC floor 76, v2.8 anchors, layer census
  65 + 22, v2.8 shape assertions): **441 checks,
  ALL PASS** (was 405 at v2.7).
- tools/boot_test.mjs — **BOOT OK**.

## 5. The new tail (named in GAPS)

Lane B's WO-402 federation — code uncommitted in
the tree at census (systems/federation.js,
systems/travel.js, backend/src/federation.js,
tools/wo402_federation_test.mjs), no receipt yet;
its FEDERATION_DIALS sheeted as the one named gap.
The two acceptance-pack defects (F-SKIM, F-HAUNT)
— fixes are the integration pass's to land, no
receipts at census. This receipt
(MANUAL-CENSUS15), embodied by construction.

## 6. Files

- docs/manual/SKIDZ-MANUAL.md (v2.8)
- client/data/manual-index.json (regenerated)
- tools/manuals_test.mjs (v2.8 assertions)
- receipts/MANUAL-CENSUS15-laneD.md (this receipt)
