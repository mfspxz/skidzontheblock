# DIAL-SHEET ADDENDUM v2 — G3 RE-AUDIT (Lane A, Wave 12, Unit 1)

Brief scope: re-audit the whole client tree for dial
registries (WO-X01 method — import the modules, read the
live objects, never hand-transcribe), sheet every registry
the original sheet + WO-X04/Wave-5 addenda missed, reconcile
tree vs sheet vs the credits door, report buried constants,
and make the audit re-runnable as a test.

## Deliverable — docs/DIAL-SHEET.md, "Addendum v2"

The tree now carries **33 registries** (32 named
`*_DIALS` / `*_CONFIG` / `*_TUNING` exports + the systems
`Dials` sheet). The addendum sheets the **18** the sheet
had never covered:

BOOKS_DIALS (rag.js), DEPOT_DIALS (depot.js), DAWN_DIALS
(dawn.js), DAY_DIALS (systems/day.js), SYNC_DIALS
(systems/sync.js), NOTE_DIALS (systems/notes-grammar.js),
PRESS_DIALS (systems/papers.js), WALL_DIALS
(systems/walls.js), COGNITION_DIALS (systems/cognition.js),
NPC_EXCHANGE_DIALS (npc-exchange.js), ENCOUNTER_DIALS
(minigames.js), NPC_SPAWN_DIALS + NPC_ROUTINE_DIALS +
NPC_WEATHER_DIALS + BAR_CROWD_DIALS (npc.js),
ZONE_STATUS_DIALS (v1-corners.js), ZONE_UI_DIALS
(ui.js), MERCH_ZONE_DIALS (v1-merch.js) — values
live-captured, meanings from the defining modules' own
comments.

**Mid-audit landings, caught by the checker — twice**:
the first run of tools/dial_sheet_test.mjs went red on
WALL_DIALS + COGNITION_DIALS (Lane B Wave 7's clients
landed *while this audit was running*); before the unit
closed, Lane C Wave 11's U-033/U-035 landed BAR_CROWD_DIALS
+ NPC_WEATHER_DIALS and the checker went red again. All
four were captured, sheeted, and scanned in this same
unit; the addendum's capture note tells that story so the
counts are never a mystery. The checker working as
designed, on live traffic, is the evidence the
re-runnable requirement is real.

## Reconciliation (the checker's three lists)

- **Tree**: 33 registries, enumerated by source scan +
  import in the test itself (not by this prose).
- **Sheet**: every tree registry is named in
  docs/DIAL-SHEET.md, and the addendum's machine-readable
  snapshot (canonical JSON, credits.js `canonical()`)
  equals the live values for all 33 — asserted per
  registry in the test.
- **Door** (credits.js DIAL_REGISTRIES): 22 entries (21
  static + the live `systems` getter). By object identity,
  **11 tree registries are NOT reachable through the door**:
  BAR_CROWD_DIALS, COGNITION_DIALS, DAY_DIALS, NOTE_DIALS,
  NPC_ROUTINE_DIALS, NPC_SPAWN_DIALS, NPC_WEATHER_DIALS,
  PRESS_DIALS, SYNC_DIALS, WALL_DIALS, ZONE_STATUS_DIALS.
  **FINDING for the door's owner (Lane C)** — credits.js
  not edited, per brief. Proposed door keys are named in
  the addendum (`day`, `sync`, `notes`, `press`,
  `npcSpawn`, `npcRoutines`, `zoneStatus`, `walls`,
  `cognition`, `barCrowd`, `npcWeather`). When the door
  closes the gap, dial_sheet_test goes red until the
  sheet + its expectation update — by design.

## Drift corrections (earlier sheet sections, re-captured)

- **JOBS_DIALS**: `fareTipChance` / `fareTipFrac` are gone
  (TIP FIX landed, Lane C Wave 4 — the sheet's "fix
  dispatched" note was stale). Tips are `computeTipCents`,
  a pure function of ride quality; new dials sheeted in
  the correction note: tipMaxFrac 0.30, tipWeightFast 1,
  tipWeightClean 2, tipWeightDirect 1,
  tipCollisionPenalty 0.34, tipHitPenalty 0.50.
- **BUFF_DIALS**: + dripJitterBase 0.7, dripJitterSpan
  0.6, dripMinPx 2 (Lane C Wave 5 dialled the WO-X01
  minor drip findings).
- **STAIN_DIALS**: + ghostAlphaGolden 0.85, ghostAlphaFlat
  0.6, ghostAlphaDrip 0.6, ghostAlphaClutch 0.6,
  ghostAlphaPale 0.5, ghostDripAlphaFactor 0.7,
  ghostScaleYFlat 0.25 (Lane C Wave 5 dialled the WO-X01
  ghost render findings).
- All other sheeted registries re-captured identical to
  their tables (incl. WEATHER_CONFIG post-U-020 and the
  systems `Dials` sheet). The stale CREDITS_DIALS note
  ("aggregates only 5 of the 13") is superseded in the
  addendum.

## Buried-constant scan (new modules, WO-X01 method)

Numeric-literal scan over logic lines, registry blocks
brace-skipped, comments/strings stripped, every hit
classified (structural = unit conversions, 0/1 identities,
hash constants, HTTP/protocol constants, scale bounds,
midday defaults).

- **v1-merch.js (Lane C) — FINDING**: INTERACT_RANGE 72
  (trade proximity — play tuning), SIDEWALK_OFFSET 16,
  MAX_SALES_RECORDS 120 in named head constants outside
  MERCH_ZONE_DIALS; render phase factor 0.73 in stall
  construction. Named, not anonymous — same class as the
  WO-X01 systems/economy.js finding. Report only.
- **npc.js (Lane C) — MINOR**: PLACEMENT_STEP_PX 16,
  STREET_SIDE_PX 16 (placement geometry in named
  constants; NPC_SPAWN_DIALS candidates). Rest structural.
- **systems/economy.js — WO-X01 finding stands**,
  restated in the addendum so the open list is complete
  in one place.
- **CLEAN**: minigames.js, v1-corners.js, rag.js,
  depot.js, dawn.js, npc-exchange.js (cast line
  thresholds are authored content), systems/day.js,
  sync.js, notes.js, notes-grammar.js, papers.js,
  haunting.js, manuals.js, bus.js, save.js, adapter.js,
  telemetry.js, walls.js, cognition.js.
- **Own files**: no fixes owed. systems/day.js's only
  hit is the 4000-day loop guard (a safety bound);
  ui.js's U-030 plate is fully dialled (ZONE_UI_DIALS);
  its file-head HUD geometry constants are the
  pre-existing named jam-baseline pattern.

## Tests

- `node tools/dial_sheet_test.mjs` — **104/104, DIAL
  SHEET OK** (run repeatedly; also red-proven four times
  during the build: the walls/cognition landing, the
  bar-crowd/weather landing, a snapshot gap, and a regex
  bug in the test's own enumeration — `\w+` could not
  match the bare name CONFIG; the test was fixed, the
  tree was never wrong on that one).
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws).

## G4 manual section

docs/DIAL-SHEET.md remains the manual's dial chapter; this
addendum is its current state — all 33 registries with
meaning + live value, the door gap, and the open buried-
constant findings. Fold at integration with the rest of
the sheet.
