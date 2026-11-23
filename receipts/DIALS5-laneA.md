# Receipt — DIALS5: THE PARTY CLOSURE FLIP, AND THE TREE GREW AGAIN (Lane A, Wave 19, Unit 1)

Status: DONE — the flip Lane C's DOOR4 receipt
specified is landed for the whole DOOR3+PARTY set
(door 38, closure asserted), and the one new gap the
tree grew in the same wave is sheeted and named, not
papered over. **DIAL SHEET OK: 125/125** (was 120/122
at DOOR4's re-run, red on exactly the two checks this
flip owns); credits_test 63/63 agrees.

## 1. The flip, as specified

DOOR4 (bc8e47f) wired PARTY_DIALS as `party` and
confirmed the exact lines against the live checker.
Executed here:

- **Door count 37 → 38** (the run reports "38
  static" — 38 static entries + the live `systems`
  getter).
- **The DOOR3+PARTY set is closed outright.** For
  that whole set — the 13 Addendum v2/v3 registries,
  MERCH_DIALS, EPISODE_DIALS, ZONE_DIALS, PARTY_DIALS —
  the door's missing list is EMPTY, and the checker's
  comment + header prose now record the closure as
  the standing state, not a pending one.
- **PARTY_DIALS' committed values == Addendum v5's
  mid-flight capture — verified, not assumed.** A
  live re-capture of the full snapshot (same method
  as the checker: tree walk, live imports, canonical
  comparison) diffed against the sheet's snapshot:
  the only difference in the whole snapshot is the
  one addition in §2 — zero existing values changed,
  PARTY_DIALS included. Addendum v5's open flag is
  resolved.

## 2. The tree grew mid-flip — reconciled, not papered over

The brief for this flip was written against a
38-registry tree. At flip time the tree carries
**39**: Lane B's Wave 12 module
`client/js/systems/federation.js` (WO-402, Phase 4
federation) is in the tree **uncommitted** (`??` in
git status, with backend/src/federation.js,
systems/travel.js and tools/wo402_federation_test.mjs
alongside) and exports **FEDERATION_DIALS**. The
first flipped run named it plainly: tree 39 found,
sheet does not name it, snapshot short by one,
missing=FEDERATION_DIALS.

This is the Wave 18 shape exactly (PARTY_DIALS then),
and it is handled the Wave 18 way — the DIALS4
precedent this flip was modelled on:

- Tree count in the checker: 38 → **39**.
- The snapshot is re-captured live with
  FEDERATION_DIALS added (values:
  attestationTtlS 86400, carrySource
  'federation-carry', defederatedSource
  'federation-defederated'), captured from the
  on-disk uncommitted module under the v4 precedent
  — if Lane B's values move before the module
  commits, the snapshot check is the bell.
- `EXPECTED_MISSING = ['FEDERATION_DIALS']`, reason
  and proposed door key **`federation`** recorded in
  the checker comment and in Addendum v6. The gap
  check therefore passes with exactly one NAMED gap
  and zero unnamed ones.
- **Addendum v6** added to docs/DIAL-SHEET.md: the
  PARTY closure stated, the re-capture's
  zero-changed-values result stated, the
  FEDERATION_DIALS table with meanings, and the
  mid-flight flag on its capture.

Forcing `EXPECTED_MISSING = []` against this tree
would have shipped a red checker and a false closure
claim; the closure that IS true — the DOOR3+PARTY
set — is asserted in full, and the new name rides
the same designed bell PARTY_DIALS rode last wave.

## 3. The next flip (specified)

When federation.js commits and Lane C wires
`federation` at the door (DOOR precedent — the door
does not point at uncommitted files):
EXPECTED_MISSING → [], door count 38 → 39, tree
count unchanged at 39, Addendum v7 records it. If
Lane B's committed FEDERATION_DIALS values differ
from this capture, the snapshot check names it
first.

## 4. Files

- tools/dial_sheet_test.mjs (header prose, tree
  count, door count, gap comment + expectation +
  label)
- docs/DIAL-SHEET.md (snapshot +FEDERATION_DIALS
  line; Addendum v6; footer receipt list)
- receipts/DIALS5-laneA.md (this file)

Selective adds only; Lane B's in-flight federation
work and every other lane's files untouched.

## 5. Unit 2 (Bundle v5) — SKIPPED on its condition

receipts/INTEGRATION-S3.md is not committed at the
time Unit 1 finished (no such file in git or on
disk), so Bundle v5 was not assembled — per the
brief, not waited on.
