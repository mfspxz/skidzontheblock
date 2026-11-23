# Receipt — DIALS6: DIALOGUE_UI_DIALS SHEETED; THE CLOSURE WAITS ON ONE DOOR KEY (Lane A, Wave 21, Unit 1)

Status: DONE — the sheet's one-registry lag is
closed. **DIAL SHEET OK: 128/128** (DIALS5 closed at
125/125; the checker stood at 123/127 when this wave
opened, red on exactly the four checks this flip
owns: tree count, sheet naming, snapshot coverage,
door count). credits_test 65/65 and boot OK at wave
end.

## 1. Unit 1 — DIALOGUE_UI_DIALS sheeted

U-045 (Lane C Wave 19, receipts/U-045-laneC.md,
committed 2b9f7a8) created DIALOGUE_UI_DIALS on
client/js/ui.js and doored it in the same unit as
`dialogueUi`, by the ZONE_UI_DIALS precedent — so no
door gap ever opened for it; only the sheet lagged.
Closed here:

- **Live capture, not transcription.** The registry
  was imported from the committed module and printed
  through credits.js's own `canonical()`:
  {attributionPx 9, bottomPx 24, dripLenMaxPx 14,
  dripMax 7, maxTextLines 3, maxWidthPx 640,
  namePx 13, optionPx 12, padPx 12, rowGapPx 6,
  tagPx 9, textPx 13} — equal to the U-045 receipt's
  table and to the module's inline dial comments.
- **Snapshot:** exactly one entry added
  (DIALOGUE_UI_DIALS, in sorted position). Zero
  existing values moved — the checker's per-registry
  snapshot-vs-live comparisons all pass, so this is
  verified by the run, not asserted.
- **FEDERATION_DIALS held through its landing.** The
  same capture run printed the now-committed
  federation.js (0d1daad) values: attestationTtlS
  86400, carrySource 'federation-carry',
  defederatedSource 'federation-defederated' —
  identical to the DIALS5 mid-flight capture in the
  snapshot. The v4-precedent bell stayed silent; no
  snapshot change was needed or made for it.
- **Counts flipped:** tree 39 → **40** named
  registries (41 sheeted names with systems `Dials`);
  door 38 → **39** static entries + the live
  `systems` getter (the +1 is `dialogueUi`).
- **Addendum v7** added to docs/DIAL-SHEET.md: the
  lag closure, the zero-moved-values result, the
  federation capture holding, the DIALOGUE_UI_DIALS
  table with the module's own meanings, and the one
  remaining named gap. Footer receipt list updated.
- **Checker prose** (header + gap comment) updated
  to the standing state: the gap is FEDERATION_DIALS
  alone, its module committed, its door wiring in
  flight. EXPECTED_MISSING unchanged:
  ['FEDERATION_DIALS'].

## 2. Unit 2 — full-closure flip SKIPPED on its condition

The flip fires only if credits.js carries the
`federation` door key COMMITTED. It does not:
`git show HEAD:client/js/credits.js` contains no
`federation` (the working tree is identical; the
last credits.js commit is 2b9f7a8, U-045). Lane C
Wave 20 Unit 3 — the federation door wiring — has
not landed. Per the brief: skipped, not waited on.
**The next flip, specified:** when the `federation`
key commits, EXPECTED_MISSING → [], door count
39 → 40, tree count unchanged at 40, and an
Addendum v8 states the full closure — every
registry in the tree sheeted AND doored, the
missing list empty, the checker asserting closure
outright.

## 3. Files

- tools/dial_sheet_test.mjs (header prose, tree
  count 40, door count 39, gap comment + label)
- docs/DIAL-SHEET.md (snapshot +DIALOGUE_UI_DIALS
  line; Addendum v7; footer receipt list)
- receipts/DIALS6-laneA.md (this file)

Selective adds only; credits.js and all client
sources untouched; Lane C's in-flight Wave 20 work
untouched.
