# DOOR CLOSURE (zoneNet) — Lane C, Wave 16, Unit 1

Status: DONE — built, tested, signed, committed.
tools/credits_test.mjs: **61 checks, ALL PASS** (was 59).
Regressions at unit end: boot OK; dial_sheet_test red on
exactly the two checks Lane A flips next (see §3) — the
designed bell, named here, not papered over.

## 1. What closed

Wave 15 (receipts/DOOR2-laneC.md §2–§3) left the credits
door with exactly one missing registry: `ZONE_DIALS` in
client/js/systems/zone-net.js — named, not wired, because
the module was then uncommitted Lane B WO-301 work, with
the proposed door key `zoneNet`.

zone-net.js has since committed (6d198a7, WO-301), so
this unit wires it: credits.js imports ZONE_DIALS from
its own module and DIAL_REGISTRIES gains
`zoneNet: ZONE_DIALS`. No import cycle: zone-net.js
imports systems/save.js and replay.js, both already in
the door's import set, and nothing in that set imports
credits.js back (the credits_test run is the proof —
the door module loads and seals).

Proof, in the established pattern (credits_test):
- the door key-list assertion now names 38 keys
  (37 static + the live `systems` getter), `zoneNet`
  included;
- **object identity**: `DIAL_REGISTRIES.zoneNet ===
  ZONE_DIALS` — the door holds the registry itself;
- the snapshot seals zoneNet alongside the rest, at its
  shipped values (tickHz 10, eventBudgetPerS 500).

No wall panel re-cut was owed — credits.js carries no
organelle panel of its own on CREDITS_WALL (the Wave 14
finding, unchanged), and the existing panels verify in
the same run.

## 2. The door's final missing list after this commit

**EMPTY.** Every dial registry the client exports is
reachable through credits.js DIAL_REGISTRIES: the 13
Addendum v2/v3 gap registries (Wave 14), MERCH_DIALS
(Wave 14), EPISODE_DIALS (Wave 15), and now ZONE_DIALS
(Wave 16). The door, the sheet and the tree are one
registry short of nothing.

## 3. FOR LANE A — the checker's next flip, confirmed

tools/dial_sheet_test.mjs and docs/DIAL-SHEET.md are
Lane A's surfaces; nothing here edits them. This unit
re-ran the live checker: **117/119**, red on exactly
two checks — the flip Lane A's DIALS3 receipt already
specifies (its "next flip" section), confirmed against
the live file:

- **line 148**: `check('door has 36 static entries +
  systems', doorValues.size === 36, ...)` → **37**
  (the run reports "37 static").
- **lines 150–156** (comment): the prose says
  ZONE_DIALS' module "is still uncommitted Lane B
  work" — now stale; zone-net.js committed in
  6d198a7 and the door wires it as `zoneNet`.
- **line 157**: `const EXPECTED_MISSING =
  ['ZONE_DIALS'];` → **`[]`** (the run reports
  `missing=` — empty).
- **lines 158–162**: the gap check's label becomes the
  pure closure assertion DIALS3 describes.
- **line 101** (tree count 37): unchanged — wiring a
  door key adds no registry to the tree.
- Header prose (~lines 11–16) already anticipates
  this: EXPECTED_MISSING "goes to [] — a pure closure
  assertion when it lands." It has landed.
- docs/DIAL-SHEET.md: the snapshot check passes
  unchanged (ZONE_DIALS' committed values equal the
  mid-flight capture Addendum v4 sheeted); only the
  addendum's "captured from the on-disk, uncommitted
  module" flag prose is stale, Lane A's call.

## 4. G4 manual section (draft)

§THE DOOR (closure). The roster is complete. How: the
last name outside the RAG office door — the zone
netcode's dials, tick rate, event budget, resume
lifetime — is wired in under its proposed key, proven
the registry itself and not a copy, and sealed into
the snapshot with the rest. Why the door waited: the
module was another crew's uncommitted work, and a
door that points at a moving file verifies a fiction;
so the gap stood named, alone, with its reason, until
the module landed — then the wiring was one import,
one entry, one proof pair. The door's missing list is
now empty, and the checker that guarded it goes red
on exactly the two lines its owner flips to say so.
ELI25: the bell over the door rings true and names
nobody missing — everyone the block employs is on the
posted roster, in ink.
