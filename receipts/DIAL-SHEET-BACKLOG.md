# DIAL-SHEET BACKLOG — the eight Wave B/C registries sheeted + doored

**Lane:** Dial-sheet registry backlog, 2026-11-24.
**Result: dial_sheet_test FULLY GREEN — 188/188 checks pass**
(baseline 169/180, the 11 failures receipts/DEAD-FRAME-SWEEP.md
left as the pre-existing integration backlog). TEST-VERIFIED
in-tree. NOT deployed — no dist/ built, nothing wired into
main.js; the door change rides the next integration like
every other Wave B/C module.

## The backlog, as found

The Wave B/C systems each landed an exported dial registry
that was never entered in docs/DIAL-SHEET.md, never captured
in its machine-readable snapshot, and never wired into the
credits.js door (DIAL_REGISTRIES). The test's three lists
therefore disagreed by exactly eight names:

| Registry | File | Work order |
|---|---|---|
| WATERFRONT_DIALS | client/js/systems/waterfront.js | WO-2 |
| TRAIN_DIALS | client/js/systems/trainyards.js | WO-6 |
| LONSDALE_DIALS | client/js/systems/lonsdale.js | WO-7 |
| GENDER_DIALS | client/js/systems/gender.js | WO-12 |
| TEAMJERKS_DIALS | client/js/systems/teamjerks.js | WO-13 |
| BATHHOUSE_DIALS | client/js/systems/bathhouse.js | WO-13b |
| SEWER_DIALS | client/js/systems/sewers.js | WO-14 |
| WASHROOM_DIALS | client/js/systems/washrooms.js | WO-15 |

Baseline failures (11): the tree-count check (52 expected,
60 found), eight "sheet names …" checks, the snapshot-
coverage check (snapshot 53 vs tree 61 with Dials), and the
door-gap check naming all eight as missing.

## What this pass did (dial-sheet machinery only — no system file touched, no dial value changed)

1. **docs/DIAL-SHEET.md** — Addendum v15: a faithful human
   section per registry (values read from the modules' own
   source, each with its Canonical line), plus the snapshot
   re-captured over all 61 names with credits.js
   `canonical()` — the same function the test compares with
   (script preserved at
   ~/workspace/skidz-dialsheet-scratch/recapture_all.mjs).
   The snapshot diff is exactly +8 lines: every pre-existing
   line byte-identical, no value drift anywhere.
2. **client/js/credits.js** — the door: eight imports + eight
   entries by object identity under their module keys
   (bathhouse, gender, lonsdale, sewers, teamjerks,
   trainyards, washrooms, waterfront), the U-045 precedent
   every previous door wiring used.
3. **tools/dial_sheet_test.mjs** — the counts flipped
   52 → 60 (tree) and 52 → 60 (door static), with the pass
   recorded in the file's running header history, the
   established convention for every previous flip. The gap
   expectation stays [] — the closure assertion outright.
4. **tools/credits_test.mjs** — its exact door key-list
   assertion superseded in place (the file's own convention,
   five prior supersessions) to include the eight new keys,
   plus one identity assertion per new key in the file's
   established style. This file is the door's own test
   surface; no system's test was touched.

## Checked and NOT sheetable — named for their owning lanes

The brief named ten systems; four export no registry const
matching the tree scan's contract (`export const
*DIALS|CONFIG|TUNING`), so there is nothing for the sheet,
snapshot, or door to hold. Sheeting them requires adding an
exported registry const to the system module — a system-side
change outside this lane's ownership, recorded here and in
the sheet's Addendum v15:

- **pigs.js** (Wave B pigs lane) — exports the roster (PIGS,
  PIG_POWERS, BASE_PIGS, CHAUVINIST_PIGS) and the behaviour
  machines' AUTHORITY_/HARASSER_ STATES + TRANSITIONS.
  Authored data and machines, no dial registry.
- **dial.js** (WO-19 lane) — levels live in
  client/data/dial.json; the module exports DIAL_FRAMING,
  DIAL_DOCUMENTATION, NEUTRAL_DIAL_ID. The dial is data,
  not a registry const.
- **furniture.js** (WO-16 lane) — types and dealing rules
  live in client/data/furniture.json (FURNITURE_DATA);
  no registry const exported.
- **spritegen.js** (WO-11 lane) — exports composition
  tables (BUILDS, SKIN_TONES, SPRITE_LAYER_TABLE,
  WO11_ARTICLES, CELL/DETAIL_CELL, COMPOSE_ORDER). Art
  tables, no dial registry.

## Proof (this lane's runs, assembled tree)

Baseline (pre-edit): dial_sheet 169/180 with the 11 failures
above · boot BOOT OK · dialogue_ui 39/39 · credits_test
crashes at import in start-screen.js:124 (its harness stub
lacks classList — pre-existing, the P0/start-screen lane's
surface, recorded identically in DEAD-FRAME-SWEEP).

After:

| Suite | Result |
|---|---|
| dial_sheet_test | **188/188 checks pass — DIAL SHEET OK** (tree 60, snapshot 61/61 values equal, door 60 static + systems, gap []) |
| boot_test | BOOT OK (180 frames) |
| dialogue_ui_test | 39 checks, 0 failures (unchanged; it imports credits.js) |
| credits_test | fails **identically** to baseline — same start-screen.js:124 import crash before any assertion runs; not worsened, not fixed (not this lane's file or failure) |

credits_test's new door assertions therefore could not be
executed through its own harness. They were verified
standalone instead (script preserved at
~/workspace/skidz-dialsheet-scratch/verify_door_keys.mjs,
dial-sheet stub set): the sorted key list matches the
superseded string exactly (61 keys incl. `systems`), and
all eight new door entries are object-identical to their
modules' exports. dial_sheet_test's door checks assert the
same identities independently and pass.

## Files changed

- docs/DIAL-SHEET.md — Addendum v15 (8 human sections + the
  non-registry note) + snapshot re-capture (+8 lines only).
- client/js/credits.js — 8 imports, 8 door entries. No
  existing entry or value touched.
- tools/dial_sheet_test.mjs — counts 52 → 60 ×2 + header
  history paragraph.
- tools/credits_test.mjs — door key list superseded in
  place + 8 identity assertions + 8 module imports.

Scratch (scripts, durable): ~/workspace/skidz-dialsheet-scratch/
(recapture_all.mjs, verify_door_keys.mjs, baseline/after
captures).
