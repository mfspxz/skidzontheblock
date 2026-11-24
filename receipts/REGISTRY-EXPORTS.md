# REGISTRY EXPORTS — the four unsheetable systems grow a *DIALS const

**Lane:** Registry exports, 2026-11-24.
**Result: PIGS_DIALS, DIAL_DIALS, FURNITURE_DIALS and
SPRITEGEN_DIALS added — each holding its system's existing
values BY REFERENCE, no copied literals, no behaviour
change.** TEST-VERIFIED in-tree. NOT deployed. This lane
did NOT touch credits.js or docs/DIAL-SHEET.md: the
follow-on lane sheets + doors the four now that the consts
exist.

## Why

receipts/DIAL-SHEET-BACKLOG.md sheeted + doored the eight
Wave B/C registries and closed dial_sheet at 188/188, but
named four systems it could not sheet: they export no const
matching the tree scan's contract in
tools/dial_sheet_test.mjs (`export const
*DIALS|CONFIG|TUNING`). Sheeting them required a
system-side change — this lane.

## What was added (one const per module, references only)

- **client/js/systems/pigs.js — PIGS_DIALS.** The module's
  parameters are the roster and the two behaviour machines;
  there are no loose tuning numbers. The registry holds
  `roster: PIGS`, `authorityStates` /
  `authorityTransitions`, `harasserStates` /
  `harasserTransitions` — the very objects the step
  functions walk.
- **client/js/systems/dial.js — DIAL_DIALS.** The dial is
  data (client/data/dial.json). The registry holds
  `levels: LEVELS` — the loaded array dialLevel() resolves
  from — plus `neutralLevel: NEUTRAL_DIAL_ID` and
  `baseRates: DIAL_DATA.baseRates`, the data's stated
  formulas. (The added source was checked against
  dial_test §E's scan list: no forbidden token appears.)
- **client/js/systems/furniture.js — FURNITURE_DIALS.**
  `rules` / `dealRules` / `types`, the data file's own
  tables the dealer and the placement law read, by
  reference. The anchors are placement data, not dials,
  and stay out — the registry is the dial-bearing slice.
- **client/js/systems/spritegen.js — SPRITEGEN_DIALS.**
  `builds: BUILDS`, `skinTones: SKIN_TONES`,
  `layerTable: SPRITE_LAYER_TABLE`,
  `articles: WO11_ARTICLES`, `cell: CELL`,
  `detailCell: DETAIL_CELL`, `sheetDirs: SHEET_DIRS`,
  `composeOrder: COMPOSE_ORDER` — the composition tables
  the dealer and composer read.

Each registry is Object.freeze'd like its siblings
(TEAMJERKS_DIALS precedent); the values inside were
already frozen or are the loaded data objects themselves.
No consumer was edited; no field name changed; no value
moved.

## Proof

Identity, asserted three ways:

1. **A pin in each system's own suite** (the suites are
   this lane's files): pigs_test §5 (registry === roster +
   both machines), dial_test §F (every registry level ===
   the record dialLevel(i) returns; the neutral id names
   the record an omitted dial resolves to; base rates are
   the data file's formulas), furniture_test §F (registry
   === FURNITURE_DATA's rules/dealRules/types; the type
   table the dealer built has exactly the registry's
   types), spritegen_test §8 (registry === all eight
   composition tables).
2. **A standalone probe** (preserved at
   ~/workspace/skidz-registry-scratch/probe_registry_identity.mjs):
   strict identity for every registry member against the
   module's live exports, through the modules' own APIs
   (authorityStep walks the registry's transition table;
   listDialLevels' copies are proven NOT the registry's
   originals), plus a canonical round-trip per registry —
   all four are plain-data clean (no Maps, no functions,
   no undefined), so the follow-on lane can snapshot them
   with credits.js canonical(). Canonical sizes: PIGS_DIALS
   5108 chars, DIAL_DIALS 4005, FURNITURE_DIALS 3326,
   SPRITEGEN_DIALS 1373.
3. **The suites, before → after** (baselines taken on the
   untouched tree):

| Suite | Baseline | After |
|---|---|---|
| pigs_test | 28/0 | **29 passed, 0 failed** |
| dial_test | 47/0 | **50 checks, 0 failures** |
| furniture_test | 44/0 | **46 checks, 0 failures** |
| spritegen_test | 50/0 | **51 passed, 0 failed** |
| boot_test | BOOT OK | **BOOT OK** (180 frames) |

## The designed bell — dial_sheet is red, on exactly these four

dial_sheet_test now reports 189/196 with 7 failures, every
one naming only the new registries: the tree count (64
found vs 60 expected), the four "sheet names …" checks,
snapshot coverage (61 vs 65), and the door gap
(missing=DIAL_DIALS, FURNITURE_DIALS, PIGS_DIALS,
SPRITEGEN_DIALS). No pre-existing check moved — no value
drift anywhere in the 61 sheeted names. This is the test's
own documented design ("If a future module grows a new
registry, this test goes red until the sheet + door + this
expectation are updated — by design"). The follow-on
lane's work is exactly: sheet the four in
docs/DIAL-SHEET.md, re-capture the snapshot (61 → 65
names), door them in credits.js DIAL_REGISTRIES, flip the
counts 60 → 64 in tools/dial_sheet_test.mjs, and supersede
the door key list in tools/credits_test.mjs.

## Files changed

- client/js/systems/pigs.js — PIGS_DIALS added.
- client/js/systems/dial.js — DIAL_DIALS added.
- client/js/systems/furniture.js — FURNITURE_DIALS added.
- client/js/systems/spritegen.js — SPRITEGEN_DIALS added.
- tools/pigs_test.mjs — §5 registry pin.
- tools/dial_test.mjs — §F registry pin.
- tools/furniture_test.mjs — §F registry pin.
- tools/spritegen_test.mjs — §8 registry pin.

Scratch (probe, durable): ~/workspace/skidz-registry-scratch/
(probe_registry_identity.mjs).
