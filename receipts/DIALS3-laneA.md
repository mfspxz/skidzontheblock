# DIALS3 — DOOR-CLOSURE RECONCILIATION (Lane A, Wave 17, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The conditional unit: receipts/CREDITS-DOOR-laneC.md
was committed when this wave began, so the flip ran —
and by the time it ran, Lane C had landed two further
door units (W14U2 MERCH_DIALS, 82b58fb; W15U1
EPISODE_DIALS, 91fabba, with its own flip note in
receipts/DOOR2-laneC.md §4). The flip below follows
Lane C's two flip lists (CREDITS-DOOR §3, DOOR2 §4)
against the state measured at flip time.

## Measured state at flip time

- Tree enumeration: **37 named registries** (the 34 of
  Addendum v3 + EPISODE_DIALS + MERCH_DIALS +
  ZONE_DIALS); with systems `Dials`, **38 sheeted
  names**.
- Door: **36 static entries + the live `systems`
  getter** — the 13 Addendum v2/v3 registries wired
  under the sheet's proposed keys (Lane C W14U1),
  `merch: MERCH_DIALS` (W14U2), `episodes:
  EPISODE_DIALS` (W15U1).
- Door gap: **exactly one — ZONE_DIALS**
  (client/js/systems/zone-net.js, Lane B WO-301),
  named not wired in receipts/DOOR2-laneC.md §2
  because the module is still uncommitted
  work-in-flight; proposed door key `zoneNet`.

## The flip (tools/dial_sheet_test.mjs)

Every edit is at a line Lane C's receipts name:
- Header (was lines 11–13): the "(13 since Addendum
  v3)" prose replaced — the 13 are closed; the gap is
  the named remainder in EXPECTED_MISSING, going to
  [] as a pure closure assertion when it lands.
- Tree count (was line 96): `=== 34` → `=== 37`,
  check renamed to match.
- Comment (was line 137): "the gap is exactly the
  named 7" → "the named remainder".
- Door count (was line 143): `=== 21` → `=== 36`,
  check renamed to match.
- EXPECTED_MISSING (was lines 145–149): the 13 names
  → `['ZONE_DIALS']`, with the naming receipt and the
  closure path (`zoneNet`) stated in the comment;
  check text updated to say what closed.

## The sheet (docs/DIAL-SHEET.md)

- The machine-readable snapshot is re-captured live
  (all 38 names, values from the tree via the same
  enumeration + canonical form the checker uses) —
  EPISODE_DIALS, MERCH_DIALS and ZONE_DIALS enter the
  snapshot for the first time.
- **Addendum v4** appended: the closure stated, the
  census updated (37 named + Dials), and per-registry
  tables for the three new registries.
  ZONE_DIALS is captured from Lane B's *on-disk,
  uncommitted* module per the mid-flight capture
  precedent (Waves 12/15) and flagged as such in the
  addendum: if its values move before WO-301
  commits, the snapshot check is the bell that rings,
  by design.

## The next flip (specified, not owed by this unit)

When zone-net.js commits and Lane C wires `zoneNet`:
door static 36 → 37, EXPECTED_MISSING →
[], tree count unchanged. The checker's gap check
then reads as a pure closure assertion — the door,
the sheet and the tree fully reconciled for the
first time since the WO-X01 audit found the gap.

## Verification

- `node tools/dial_sheet_test.mjs` → **DIAL SHEET
  OK: 119/119** (was 109/116, 7 reds, at flip start).
- `node tools/credits_test.mjs` → 59/59 (the door's
  own suite agrees with the reconciled state).
- `node tools/boot_test.mjs` → BOOT OK (180 frames,
  zero throws) at wave end.

## G4 manual section (draft, for the docs/manual owner)

§THE DOOR (addendum). The door is whole. How: the
reconciliation test now reads the way the block
actually stands — every registry the audits ever
found unreachable is wired into the RAG office door
under the key the sheet proposed for it, the sheet's
sealed snapshot covers the whole tree again, and the
one name still outside the door is outside for a
stated reason: its module hasn't landed yet, and the
test names it alone instead of a crowd. Why: a
snapshot that silently omits systems is worse than
no snapshot — it verifies a fiction — so the checker
was built to go red the moment the door and the tree
disagreed, and it stayed red, on the record, until
the door's owner closed the gap and the sheet caught
up in the same motion. ELI25: the bell over the door
finally rings true — everyone the block employs is
on the posted roster, except one name written in
pencil with the reason next to it, and the bell will
say so until the pencil turns to ink.

## Chance doctrine

No randomness touched; no dial value changed anywhere
in this unit — a reconciliation of records, not a
retune.
