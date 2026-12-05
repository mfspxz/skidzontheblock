# Receipt — DIALS7: FULL CLOSURE — FEDERATION_DIALS DOORED, THE MISSING LIST IS EMPTY (Lane A, Wave 24)

Status: DONE — the closure flip specified in
receipts/DIALS6-laneA.md §2 and receipts/DOOR5-laneC.md
§2 has landed. **DIAL SHEET OK: 128/128 with zero
named gaps** (the checker stood at 126/128 when this
wave opened, red on exactly the two checks this flip
owns: door count, gap expectation). credits_test
67/67 and boot OK at wave end, coordinator-side
suites re-run by this lane.

## 1. The condition, verified live before flipping

- DOOR5 committed (fa3fed1): FEDERATION_DIALS wired
  into credits.js DIAL_REGISTRIES as `federation`,
  identity + snapshot proof, credits 67/67.
- Live checker at wave open: tree enumeration found
  **40 named registries** (unchanged — the precedent
  branch for a moved tree was NOT needed); door
  reported **40 static** against the checker's 39;
  gap reported `missing=` (empty) against
  EXPECTED_MISSING ['FEDERATION_DIALS']. Exactly the
  two flip-owned reds, nothing else.
- Snapshot side already passed and still passes:
  FEDERATION_DIALS' committed values (attestationTtlS
  86400, carrySource 'federation-carry',
  defederatedSource 'federation-defederated') equal
  the DIALS5 mid-flight capture in the sheet — this
  flip changed **zero** sheeted values.

## 2. The flip (tools/dial_sheet_test.mjs only)

- Door count check: 39 → **40 static entries + the
  live `systems` getter**.
- `EXPECTED_MISSING`: ['FEDERATION_DIALS'] → **`[]`**.
  The gap check is now the pure closure assertion
  outright — it passes iff `missing` is empty, with
  no named remainder.
- Header prose and the gap comment block refreshed
  to record the federation closure (DOOR5, fa3fed1)
  and the standing bell: a future registry reopens
  the gap by name until it is sheeted and doored.

## 3. Addendum v8 (docs/DIAL-SHEET.md)

Added Addendum v8 stating **FULL CLOSURE**: every
registry in the tree is sheeted AND doored — tree
40 named registries (41 sheeted names with systems
`Dials`), snapshot equal to live values for every
one, door reaching every one by object identity,
the missing list empty with zero named and zero
unnamed gaps. Footer receipt list updated to carry
Addendum v8 → this receipt. No snapshot values were
added, removed, or changed.

## 4. Verification (this lane, at wave end)

- tools/dial_sheet_test.mjs — **128/128**, final
  line `DIAL SHEET OK`, gap check reports
  `missing=` (empty).
- tools/credits_test.mjs — **67/67 ALL PASS**.
- tools/boot_test.mjs — **BOOT OK** (180 frames,
  zero throws).

## 5. Files

- tools/dial_sheet_test.mjs (door count 40, closure
  expectation [], header + gap prose)
- docs/DIAL-SHEET.md (Addendum v8; footer receipt
  list)
- receipts/DIALS7-laneA.md (this file)

Selective adds only; credits.js and all client
sources untouched; other lanes' in-flight working-
tree changes untouched.
