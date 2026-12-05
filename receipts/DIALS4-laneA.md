# DIALS4 — THE FINAL FLIP, AND THE TREE GREW (Lane A, Wave 18, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The conditional unit ran: receipts/DOOR3-laneC.md was
committed (e1af06b) when this wave began. The flip
follows DOOR3 §3's confirmed list — and the tree moved
once more while it ran, so the flip lands in two parts:
the specified closure, and the reconciliation of what
grew.

## Part 1 — the specified flip (DOOR3 §3, DIALS3's "next flip")

- Door count check: 36 → **37 static entries**
  (ZONE_DIALS wired as `zoneNet`, Lane C Wave 16).
- The stale "still uncommitted Lane B work" comment is
  replaced: zone-net.js committed in 6d198a7, the door
  wires it, and the DOOR3 set's gap is **closed**.
- For that set, EXPECTED_MISSING went to [] and the gap
  check ran as the pure closure assertion DIALS3
  specified — and passed: at flip start the checker
  stood at 117/119, red on exactly the two checks
  DOOR3 named, no others.

## Part 2 — the tree grew (named, not papered over)

Running the flipped checker surfaced a NEW registry:
**PARTY_DIALS**, exported by client/js/systems/
party.js — Lane B's WO-302 module, present in the tree
**uncommitted** (`??` in git status, alongside
backend/src/party.js), exactly the mid-flight pattern
of Waves 12/15/17. Four checks went red on it alone
(tree count, sheet naming, snapshot coverage, door
gap). Reconciliation, per the established precedent:

- Tree count 37 → **38 named registries**.
- The sheet's snapshot is re-captured live: the ONLY
  change is PARTY_DIALS' addition (39 sheeted names);
  **zero existing values moved** — which also resolves
  Addendum v4's open flag: ZONE_DIALS' committed values
  equal its mid-flight capture, as DOOR3 reported.
- EXPECTED_MISSING = **['PARTY_DIALS']**, named with
  its reason (module uncommitted) and its proposed
  door key, `party`. Wiring it is the door owner's
  move once party.js commits — the Wave 14–16 pattern:
  a door that points at a moving file verifies a
  fiction, so the gap stands named, alone, until the
  module lands.
- docs/DIAL-SHEET.md gains **Addendum v5**: the
  closure, the resolved flag, and PARTY_DIALS' table
  (tz America/Vancouver, doors 21:00–07:00,
  maxEntrants 100, listLimit 20), flagged as captured
  from the on-disk uncommitted module — the snapshot
  check is the bell if Lane B's values move pre-commit.

## Verification

- `node tools/dial_sheet_test.mjs` → **DIAL SHEET OK:
  122/122** (121 checks at flip start with PARTY_DIALS
  counted, +1 for its snapshot-value check).
- `node tools/credits_test.mjs` → 61/61 (the door's own
  suite agrees: 38 keys, zoneNet by identity).
- `node tools/boot_test.mjs` → BOOT OK (wave-end gate,
  run with Unit 1's commit).

## The next flip (specified, not owed by this unit)

When party.js commits and Lane C wires `party`:
door static 37 → 38, EXPECTED_MISSING → [], tree
count unchanged. The closure assertion then covers
the whole tree again — for as long as the tree holds
still, which history says to state as a condition,
not a promise.

## G4 manual section (draft, for the docs/manual owner)

§THE DOOR (second addendum). The bell rang twice in
one motion: once for the last name of the old roster
taking its place in ink, and once for a new name
appearing in pencil at the bottom. Both are the bell
working. The roster is a living list because the
block is alive; what the reconciliation promises is
not that the list stops changing, but that it never
changes silently.

## Chance doctrine

No randomness touched; no dial value changed anywhere
in this unit — a reconciliation of records, not a
retune. PARTY_DIALS' values are Lane B's, captured
as they stand.
