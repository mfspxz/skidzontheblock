# DEAD-FRAME SWEEP — 8 px/m assumptions after the 32 px/m recompile

**Lane:** Dead-frame sweep, 2026-11-24.
**Result: the jobs lane's "last holder" claim is DISPROVEN.** jobs.js was
not the last holder of the dead frame. Four more live defects found and
fixed (witness vision + noise radii, LAW lawBands aggro radii, the goof
earshot, a stale `|| 8` fallback), all restated the jobs.js way — metres ×
`DTES_DATA.meta.pixelsPerMeter`, the world's one scale, never a second
constant. Everything else swept is classified below with its evidence.
**Verification boundary: TEST-VERIFIED in-tree. NOT deployed** — the live
bundle still serves the old-frame witness/aggro values until an
integration lane ships the tree.

## The frame facts

- The world's one scale: `DTES_DATA.meta.pixelsPerMeter = 32`
  (client/js/dtes-places.js, generated data). Rescale commit `cff6297`
  (2026-11-24 06:22 UTC) quadrupled the world from the old 8 px/m frame.
- Every convicted value below was authored 2026-11-23, before the
  rescale, against the 8 px/m world (git blame on each line), and was
  never restated by the scale or integration lanes.

## LIVE DEFECTS — fixed

| # | Site | Was (authored @ 8 px/m) | Now | Evidence |
|---|---|---|---|---|
| 1 | `systems/witness.js` `WITNESS_DIALS.visionRangePx` | 260 px = 32.5 m authored; 8.1 m shipped | `32.5 * PPM` = 1040 | Blame ce38aa3 (2026-11-23, pre-rescale). Cast lane's own comment, tools/wave3_cast_stock_test.mjs: "WITNESS_DIALS' shipped defaults are old-frame px (vision 260 = 8.1 m here)", and its lookout "stands 19 m off, facing the stall — authored to be seen seeing": at 260 px the shipped loop's lookout (608 px away) could never see the stall. |
| 2 | `systems/witness.js` `WITNESS_DIALS.noiseRadiusPx` | quiet 40 / street 90 / loud 180 / crash 320 px = 5 / 11.25 / 22.5 / 40 m authored; 1.25 / 2.8 / 5.6 / 10 m shipped | `5 / 11.25 / 22.5 / 40 * PPM` = 160 / 360 / 720 / 1280 | Same provenance. The comments name real-world sounds ("a shout, a scuffle", "a fall, a bus, breaking glass") — a coherent real-world family at 8 px/m, an incoherent one at 32 (a shout heard at 5.6 m, a bus crash at 10 m). Same cast-lane comment convicts the shipped defaults. |
| 3 | `systems/dials.js` `factions.lawBands[].aggroRadiusPx` | 150 / 220 / 300 px = 18.75 / 27.5 / 37.5 m authored; 4.7 / 6.9 / 9.4 m shipped | `18.75 / 27.5 / 37.5 * DTES_DATA.meta.pixelsPerMeter` = 600 / 880 / 1200 (level 0 stays 0) | Blame ffe72da (2026-11-23 13:04 UTC, pre-rescale). CRIME-SIM-SYSTEMS.md: the LAW bands' designed levers are "patrol speed, radius and the arrest price" — at 4.7 m the radius lever was effectively deleted. Consumed via factions.js `patrolPressure` → v1-entities patrols. |
| 4 | `main.js` `GOOF_EARSHOT_PX` | literal 180 — a second copy of witness `loud`, frozen at the old frame (5.6 m shipped) | `WITNESS_DIALS.noiseRadiusPx.loud` (= 720), read from the source dial so the pair can never drift again | Its own comment defines it as "Lane G's loud noise radius". The wave4 cast suite already derives its EARSHOT from `WITNESS_DIALS.noiseRadiusPx.loud` (line 163) — the same source this fix now reads. |
| 5 | `v1-merch.js` `openGround` bound | `24 * (Map.pixelsPerMeter \|\| 8)` — dead-frame literal as the fallback | `24 * Map.pixelsPerMeter` | Behaviour-identical today (Map.pixelsPerMeter is always 32), but the fallback contradicted the function's own comment ("so the search covers the same ground whatever scale the world is compiled at") and was the last literal `8` tied to pixelsPerMeter in client/js. |

Fix shape (all five): the value is now an authored-metres number
multiplied by the one scale read from `DTES_DATA.meta` (witness.js,
dials.js), by reference to the owning dial (main.js), or by deleting the
stale fallback (v1-merch.js). No field names changed; no consumer was
edited. `dtes-places.js` is pure data with no imports — no cycle risk
(jobs.js already imports it the same way).

### Test-side restatement (this lane, witness's own suite)

`tools/witness_test.mjs` scene geometry was itself authored at the old
frame (Dusty 100 px from the act = "just past" the old 90 px street
radius; the empty-alley bodies at 600/300 px). Two checks failed on the
fixed dials for exactly that reason. Every scene offset was restated ×4
around the act point — the same authored metres, facing angles
scale-invariant — with the restatement commented in the file. This is
the witness system's own suite, not a cast/dialogue file. Result:
50 checks, 0 failures (baseline pre-fix: 50/0 on the broken dials).

### Sheet maintenance (docs/DIAL-SHEET.md, disclosed)

Changing dial values without re-capturing the sheet would break the
dial-sheet reconciliation by design. Re-captured with credits.js
`canonical()` (the function the test compares with), script preserved at
~/workspace/skidz-deadframe-scratch/recapture_sheet.mjs:

- Snapshot lines for `WITNESS_DIALS` and `Dials` (this sweep's fixes).
- Snapshot line for `JOBS_DIALS` — left stale by the jobs fix (snapshot
  still held `"pixelsPerMeter":8`); re-captured as the same maintenance.
- The WITNESS_DIALS prose `Canonical:` line, regenerated the same way.
- Human rows: visionRangePx 260 → 1040, noise radii, lawBands aggro
  150/220/300 → 600/880/1200, JOBS pixelsPerMeter 8 → 32 and its
  walkPxPerSec gloss (mirrors jobs.js's restated comment), and the
  TRANSIT_CONFIG human row pixelsPerMeter 8 → 32 (its snapshot was
  already 32; the human row was stale from the v13 transit fix).

dial_sheet_test: 168/180 baseline → **169/180** after. The JOBS_DIALS
snapshot failure is closed; no new failures. The remaining 11 are the
pre-existing integration backlog (8 Wave B/C registries —
BATHHOUSE/GENDER/LONSDALE/SEWER/TEAMJERKS/TRAIN/WASHROOM/WATERFRONT
— not yet sheeted or doored, plus the tree-count, snapshot-coverage and
door-gap checks that follow from them). Not this lane's work.

## DESIGN VALUES — swept, not defects (evidence per row)

| Site | Why it stands |
|---|---|
| `map.js` CELL / PIXELS_PER_METER; `getPlaceAt` 8.75 m default; LABEL_DIALS 37.5/67.5 m; standOffPx 2 m | All read `DTES_DATA.meta.pixelsPerMeter` or are stated in metres × it. Correct by construction. |
| `map.js` capClipPx 46 | Comment: "body-derived, never scales" — a sprite-body clip, not a world distance. |
| `systems/streetlife.js` fightSwingPx 28, arrestLedPx 360 | Converted at v13 integration with the conversion written in the comments ("7 px at the old frame = 0.875 m → 28"; "90 px at the old frame = 11.25 m → 360"). Proven converted. |
| `transit.js` pixelsPerMeter 32 default + fallback 32; boardRadiusM 7 | Restated at v13 integration (its comment carries the old-frame note: "56 px at the old 8 px/m frame"). Correct value; config default, overridable. |
| `systems/{port,density,waterfront,trainyards,furniture,lonsdale}.js`, `systems/sewers.js`, `systems/washrooms.js`, `topo.js`, `elevation.js`, data metas (sewers/washrooms/waterfront/elevation JSON) | All read the scale from DTES_DATA.meta or their data meta (32). Post-rescale modules, correct by construction. |
| `systems/teamjerks.js`, `systems/bathhouse.js` dial default `pixelsPerMeter: 32`; spawnClearPx 64 (2 m) | Post-rescale modules; the value is RIGHT (32). Recorded nit, not a defect: a literal second constant where the doctrine prefers reading DTES_DATA.meta — the dials are host-overridable and no wrong behaviour follows. Left to their lanes. |
| `sleep.js` DIGGERS searchRadiusPx 95/85/80, sweepRadiusPx 110, sweepSpeedPxPerHour 420, digger speedPxPerHour 230–260; consumed identically by `systems/dealing.js` | Authored pre-rescale, and flagged here honestly as the sweep's one genuinely ambiguous family. Classification DESIGN on this evidence: these are dealt-simulation constants (an abstract route-advance rate — 230 px/h is a walking speed at NO frame), and the post-rescale sleep-projection lane measured the system in the current frame and proved its designed outcomes with these values (652 digs / 3,600 nights, exposure tiers parting as the calibration comment designs; night_loop_space 12/12 and sleep_test 59/59 re-run green by this lane). No metre claim is made by any comment in the file. If a future lane wants the authored-metre reading (≈12 m search), it must re-derive the exposure calibration with it — not a silent ×4. |
| `systems/stealth.js` walkSpeedPxS 90 | A px/s motion-factor threshold. Speeds are frame-independent game dials by the rescale's own design (foot speed stayed 180 px/s across it — now 5.625 m/s, the sprint baseline the topography lane wired slopes against). |
| `config.js` PLAYER speed 180; `jobs.js` walkPxPerSec 111 / trikePxPerSec 200 / arriveRadiusPx 4 | px/s dials and a px snap tolerance; jobs.js's own receipt adjudicated them ("speeds are px/s dials, never fed the distance math"). arriveRadiusPx is a leg-endpoint snap, not a distance claim. |
| `v1-merch.js` MERCH_DIALS interactRangePx 72 | 2.25 m at the current frame — body-scale trade proximity, correct now. (At the old frame it was 9 m; the jam's px reach reads right at life size.) |
| `main.js` bare thresholds: court grandmother ≤130, anchor ≤110, grey-car ≤46, sleep-spot ≤30, sleeper-near ≤60, haunt <28, touch 28/44 | Body-scale interaction reaches: 0.9–4.1 m at 32 px/m — standing-on-it, at-the-car, beside-a-sleeper distances. They read correctly at the current frame; none carries a metre claim from the old frame. |
| `v1-secret.js` office discovery <110 | 3.4 m discovery reach — body scale at the current frame. |
| `npc.js` lingerSpreadPx 16 / lingerDropPx 14 / PLACEMENT_STEP_PX 16 / STREET_SIDE_PX 16; congaSpacingPx 120 / congaSpeedPxPerMin 4797 | Body-offset and placement-step px (0.5 m). The conga pair was authored/restated in the v13 integration commit (2f5f5cf): 3.75 m spacing, ≈2.5 m/s amble — coherent at 32 px/m. |
| `ui.js` lampSpacingPx 170 / lampRadiusPx 64 / playerRadiusPx 46; font/padding dials | Drawn-light and layout px — the renderer's own vocabulary, not world-distance claims. (Lamp pools read small at life size; that is a lighting-art call, not a scale error this lane can prove.) |
| `input.js` touchTargetMinPx 44 | WCAG 2.5.8 AA floor — a UI standard, frame-independent. |
| `buff.js` dripMinPx/dripMaxPx; `landmarks.js` basePx 136; `minigames-extra.js` SKYTRAIN_TUNING (interactionRadius 56, platform 58×18) | Rendering/minigame-local px vocabularies; SKYTRAIN_TUNING's radius is sibling to its own drawn platform size and claims no metres. |
| `data/corners.json` edgeWidthPx / patternStepPx | Draw-pattern px. |
| `data/npc-routines.json` cast offsets (dx to ±640, queue spacing 100) | Converted-frame dealt geometry under the cast lanes' stewardship; internally consistent with the dealt world (their suites read the same data). Spacing 100 px = 3.1 m queue at 32 px/m. |
| `systems/pigs.js`, `systems/gender.js`, `systems/dealing.js` (own dials), `systems/{haunting,party,federation,zone-net,episodes,quests,papers,store,effects,cognition,bus,travel,day}.js`, `v1.js` | Swept: no px distance/radius dials of their own (gender/dealing consume WITNESS_DIALS / sleep dials rather than forking them). |

## TEST-ONLY — not touched (other lanes' files)

| File | What it holds |
|---|---|
| `tools/wave3_cast_stock_test.mjs` | The FRAME_SCALE compensation: it multiplies WITNESS_DIALS by `GameMap.pixelsPerMeter / 8` for its unit proof, because the shipped defaults were old-frame. Its comment (quoted above) is this sweep's conviction evidence. After this fix its FRAME_DIALS over-scale (×16 effective) — its assertions as written today still pass (see proof table), but the compensation is now dead weight the cast lane can retire. NOT edited by this lane. |
| `tools/wave4_cast_test.mjs` | Derives EARSHOT from `WITNESS_DIALS.noiseRadiusPx.loud` (already the structural shape this fix gives main.js). Its comments still describe the old shipped earshot ("360 px", "reaches 5.6 m") — stale prose in their file, theirs to restate. NOT edited. |
| `tools/wo006_factions_test.mjs` | Asserts aggroRadiusPx === 0 at LAW level 0 only — unaffected by the band restatement (level 0 stays 0). Re-run green. |

## Named remainder (not touched — another lane's file)

- `client/js/v1-entities.js` lines 210/236: the no-governor fallback
  `patrolPressureNow.aggroRadiusPx: 150` mirrors lawBands level 1's OLD
  value. factions.js delivers the fixed 600 whenever the governor path
  runs; the fallback only speaks when there is no governor. v1-entities.js
  is the traffic lane's file (in its hands during this sweep) — the
  fallback should be restated to 600 or read from the dials by that lane.
  This sweep also spot-checked v1-entities' bare thresholds (anchor
  spacing ≥170, colour-forbid ≤130, crowded <14, target ≤70): 5.3 / 4.1 /
  0.44 / 2.2 m at the current frame — body-scale, no defect claimed.

## Proof (this lane's runs, assembled tree)

Baseline (pre-fix): witness 50/0 · wo006 PASS · dial_sheet 168/180 ·
wave3_cast_stock 40 checks / 3 failures · wave4_cast 28 / 2 (both cast
suites mid-restatement under their lane; counts taken minutes before the
fix) · credits_test crashes at import in start-screen.js:124 (DOM stub
TypeError; start-screen.js imports nothing this lane touched — pre-
existing, the P0 lane's surface, not addressed here).

After the fix:

| Suite | Result |
|---|---|
| boot_test | BOOT OK |
| witness_test | 50 checks, 0 failures (after the fixture restatement above) |
| wo006_factions_test | PASS |
| dial_test (WO-19) | 47 checks, 0 failures |
| merch_zones_test | 48 checks, ALL PASS |
| wo10_street_test | 48 checks, 0 failures |
| sleep_test | 59 checks, ALL PASS |
| night_loop_space_test | 12 checks, ALL PASS |
| jobs_test / jobs2_test | 47/47 · 26/26 ALL PASS |
| gender_test | 34 passed, 0 failed |
| dial_sheet_test | 169/180 — strictly better than baseline, no new failures |
| wave3_cast_stock_test | 40 checks, 0 failures (was 3) |
| wave4_cast_test | 28 checks, 0 failures (was 2) |

The cast suites going green on the fixed defaults — after being red on
their own restatements against the broken ones — is the independent
corroboration: three lanes' geometry now agrees at 32 px/m.

## Files changed

- client/js/systems/witness.js — vision + noise radii restated in metres × PPM.
- client/js/systems/dials.js — lawBands aggro radii restated in metres × the one scale.
- client/js/main.js — GOOF_EARSHOT_PX reads WITNESS_DIALS.noiseRadiusPx.loud.
- client/js/v1-merch.js — stale `|| 8` fallback removed.
- tools/witness_test.mjs — scene geometry restated ×4 (authored metres preserved).
- docs/DIAL-SHEET.md — snapshot re-capture (WITNESS_DIALS, Dials, JOBS_DIALS) + human rows.

Scratch (generator scripts, durable): ~/workspace/skidz-deadframe-scratch/
(recapture_sheet.mjs, recapture_witness_canonical.mjs).
