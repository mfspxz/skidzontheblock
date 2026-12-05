# SHEET THE FOUR — the Addendum v15 non-registries sheeted + doored (plus a fifth that landed mid-pass)

**Lane:** Sheet-the-four, 2026-11-24.
**Result: dial_sheet_test FULLY GREEN — 203/203 checks pass**
(baseline at lane start 190/198 on the then-current tree;
the REGISTRY-EXPORTS receipt's 189/196 was taken before a
sibling module landed). TEST-VERIFIED in-tree. NOT
deployed — no dist/ built, nothing wired into main.js;
the door change rides the next integration like every
other Wave B/C module.

## The brief's four

receipts/REGISTRY-EXPORTS.md added PIGS_DIALS,
DIAL_DIALS, FURNITURE_DIALS and SPRITEGEN_DIALS — exported
registry consts holding each system's existing values by
reference — and enumerated this follow-on exactly. This
pass did it, in the DIAL-SHEET-BACKLOG lane's shape
(dial-sheet machinery only — no system file touched, no
dial value changed):

1. **docs/DIAL-SHEET.md** — Addendum v16: a faithful human
   section per registry (values read from the modules'
   own source; the Canonical line of each section is the
   snapshot's own canonical string, filled mechanically,
   and the four sizes match the REGISTRY-EXPORTS probe
   exactly — PIGS 5108, DIAL 4005, FURNITURE 3326,
   SPRITEGEN 1373 chars), plus the snapshot re-captured
   with credits.js `canonical()` over the committed tree
   (the walk is `git ls-files`, script preserved at
   ~/workspace/skidz-sheetfour-scratch/recapture_four.mjs).
   For the four, the snapshot diff is exactly +4 lines:
   every pre-existing line byte-identical, no value drift
   anywhere.
2. **client/js/credits.js** — the door: four imports +
   four entries by object identity under their module
   keys (pigs, dial, furniture, spritegen), the U-045
   precedent.
3. **tools/dial_sheet_test.mjs** — the counts flipped
   (tree/door, see the fifth name below) with the pass
   recorded in the file's running header history. The gap
   expectation stays [] — the closure assertion outright.
4. **tools/credits_test.mjs** — its exact door key-list
   assertion superseded in place (the file's own
   convention) to include the new keys, plus one identity
   assertion per new key in the file's established style.

## The fifth name — CITY_RECORD_DIALS, disclosed scope growth

At this lane's baseline, systems/cityrecords.js
(RFC-004 001-020) was a sibling lane's UNCOMMITTED module;
the brief's counts (60 → 64) were written against that
tree. Mid-pass the module committed (425d7d1) unsheeted
and undoored, and the bell named it in this pass's own
runs: tree 65, snapshot short one name, door gap
missing=CITY_RECORD_DIALS. Its registry is two
reconciliation tolerances (washroomMatchM 150,
amenityMatchM 25) mirroring client/data/city-records.json's
own `tolerances` block. Leaving it red would have failed
this brief's own prove-bar (dial_sheet FULLY GREEN) and
handed a red test forward for the sake of a count written
before the module landed — so the same pass sheeted +
doored it too, in the same four files, disclosed here and
in Addendum v16, the test header, and the credits.js /
credits_test comments: snapshot +5 lines total (+4 the
brief's four, +1 the fifth), counts flipped 60 → 65
(tree) and 60 → 65 (door), door key `cityRecords`.

## Proof (this lane's runs)

| Run | Result |
|---|---|
| dial_sheet_test (baseline, lane start) | 190/198 — failures exactly the four + CITY_RECORD_DIALS (then uncommitted) |
| dial_sheet_test (after) | **203/203 checks pass — DIAL SHEET OK** (tree 65, snapshot 66/66 values equal, door 65 static + systems, gap []) |
| boot_test | BOOT OK (180 frames) |
| dialogue_ui_test | 39 checks, 0 failures (unchanged; it imports credits.js) |
| credits_test | fails **identically** to its pre-existing baseline — import crash in start-screen.js:124 (its harness stub lacks classList; the P0/start-screen lane's surface, recorded identically in DIAL-SHEET-BACKLOG and DEAD-FRAME-SWEEP); not worsened, not fixed (not this lane's file or failure) |

credits_test's new door assertions therefore could not be
executed through its own harness. They were verified
standalone instead (script preserved at
~/workspace/skidz-sheetfour-scratch/verify_door_keys.mjs,
dial-sheet stub set): the sorted key list matches the
superseded string exactly (66 keys incl. `systems`), and
all five new door entries are object-identical to their
modules' exports. dial_sheet_test's door checks assert
the same identities independently and pass.

## Files changed

- docs/DIAL-SHEET.md — Addendum v16 (5 human sections) +
  snapshot re-capture (+5 lines only: the four + CITY_RECORD_DIALS).
- client/js/credits.js — 5 imports, 5 door entries. No
  existing entry or value touched.
- tools/dial_sheet_test.mjs — counts 60 → 65 ×2 + header
  history paragraphs.
- tools/credits_test.mjs — door key list superseded in
  place + 5 identity assertions + 5 module imports.

Scratch (scripts, durable): ~/workspace/skidz-sheetfour-scratch/
(recapture_four.mjs, fill_canonicals.mjs, verify_door_keys.mjs,
export/ — the HEAD+this-pass export used for the mid-pass
committed-tree check).
