# DIAL-SHEET ADDENDUM — A11Y layout dials + PERF_DIALS (Lane A, Wave 5, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Closes the flag in receipts/WO-X04-followthrough-laneA.md
("DIAL-SHEET.md needs these five added to the A11Y_DIALS
addendum") and puts the Wave-4 probe's PERF_DIALS on the
sheet.

## What changed in docs/DIAL-SHEET.md

1. **A11Y_DIALS addendum** — the five WO-X04 follow-through
   layout dials added to the existing A11Y_DIALS table:
   charWidthRatio 0.62, layoutGapPx 14, layoutRowGapPx 6,
   panelMarginPx 16, promptMaxLines 2.
2. **PERF_DIALS section** (new Wave-5 addendum) — the frame
   probe's registry from tools/perf_probe.mjs: frameBudgetMs
   16.7, warmupFrames 60, frameSamples 240,
   systemIterations 200, and the nine per-system budgetsMs
   entries. The section states plainly that PERF_DIALS lives
   in the harness, not the client — it tunes the measurement
   and the budgets, not play.
3. **Header numbering notes** — the coordinator's renumber
   rulings recorded in the sheet header: art pass = WO-X06,
   press kit = WO-X07 (the dev plan's WO-X05 press-kit slot
   was spent on the performance slice).

## Method — live capture, not transcription

Values were captured by importing the modules and reading
the exported objects, the same method the sheet was built
with (WO-X01):

- `A11Y_DIALS` imported from client/js/ui.js under the
  boot-test stub harness →
  {"textScale":1,"textScaleMin":0.8,"textScaleMax":1.6,
  "touchTargetMinPx":44,"charWidthRatio":0.62,
  "layoutGapPx":14,"layoutRowGapPx":6,"panelMarginPx":16,
  "promptMaxLines":2} — all five new values match the
  WO-X04 follow-through receipt exactly.
- `PERF_DIALS` imported from tools/perf_probe.mjs (the
  import runs the probe; it completed, PERF PROBE DONE) →
  {"frameBudgetMs":16.7,"warmupFrames":60,"frameSamples":240,
  "systemIterations":200,"budgetsMs":{"map.update":2,
  "map.draw":6,"player.update":0.5,"player.draw":1,
  "v1.draw":3,"juice.update":0.25,"juice.drawWorld":0.5,
  "juice.drawScreen":0.25,"ui.draw":2}} — matches the budget
  table in receipts/WO-X05-laneA.md.

No client code changed in this unit; docs only.

## Verification

- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after the edit.

## Chance doctrine

No randomness touched. Documentation of existing dials only.
