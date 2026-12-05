# Lane A Wave 22 — Combined Conditional Receipt (both conditions unmet)

Checked at wave start against HEAD 6ef9f08.

- UNIT 1 (DIALS7 closure flip): NOT RUN — condition unmet. `git show HEAD:client/js/credits.js` contains no `federation` door key; Lane C W20's federation door wiring is not yet committed. No edits to tools/dial_sheet_test.mjs or docs/DIAL-SHEET.md. The flip remains exactly as specified in receipts/DIALS6-laneA.md (EXPECTED_MISSING → [], door 40, tree 40, Addendum v8) and fires the moment the door key lands in HEAD.
- UNIT 2 (itch zip v5): NOT RUN — condition unmet. dist/BUNDLE-MANIFEST.txt shows Build-Id `skidz-bundle-v4-1df41524bbdc` (bundle v4, assembled from HEAD 12dddc2); no receipts/BUNDLE-REFRESH5-laneA.md exists, so bundle v5 has not assembled. ~/workspace/skidz-upload/skidz-current.zip was NOT touched — it still holds the stale jam-era packaging and must not be uploaded as the current build. The zip unit fires the moment a v5 build id appears in dist/BUNDLE-MANIFEST.txt.
