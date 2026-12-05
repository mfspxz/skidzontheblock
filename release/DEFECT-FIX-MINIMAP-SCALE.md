# DEFECT-FIX — MINIMAP TRACKING + SPRITE SCALE

Operator report, playing v18 (2026-12-05 ~09:26 MST): **"Minimap of the dtes doesnt track. Pigs and people are stupid sizes..."**

Worktree discipline held: all work on the v18 release line in `~/workspace/skidz-release-v16`, branch `defect-fix-minimap-scale` cut from the v18 freeze commit `3dbf7144`; `~/workspace/skidzontheblock` (ART-199 dirt) never touched. Diff confined to `client/js/ui.js` (minimap), `client/js/v1-entities.js` (`drawPerson`/`drawService` paint), `client/js/config.js` (BUILD_ID placeholder + SW_CACHE bump) — it composes with the in-flight EPIC2 packet; nothing else was refactored.

**Deploy verdict: DEPLOYED as v19 hotfix** — all three conditions held (confined diff; full gate suite green; both new proofs green). Build-Id `skidz-bundle-v19-01fcb86907`, deployment `aa490de4cc094f96b9c504bfa3a8f016`, rollback = v18. Receipt: `receipts/DEPLOY-V19.md`.

---

## Defect 1 — "Minimap of the DTES doesn't track"

### Mechanism (proven, not guessed)

`drawMinimap` (client/js/ui.js) drew a **static whole-world projection**: the entire world frame — `Map.width × Map.height` = **220,589 × 181,675 world px** (lon −123.170…−123.075, lat 49.320…49.269 at 32 px/m) — fitted into the minimap's 246×124 px inner box at **scale 0.000683**. Not a scrolling viewport, not a stale-coordinate bug: the player dot was drawn from the live `state.player` every frame, in the same world transform the game renders with.

The numbers are the verdict:

- The playable DTES slice (the dealt street network: x from 134,675, y from 126,460) occupied **~59 × 38 px** of the minimap.
- The player dot (r = 6 px) spanned **~550 m of world**; the stall marker sat in the same projection.
- A scripted **100 m walk moved the dot 2.2 px** — less than its own radius. A 25 m step moved it **0.5 px**. To a player, the marker is glued: "doesn't track" is the accurate description of correct code running a useless projection.

Measured on the v18 source with the new suite (`tools/minimap_scale_test.mjs`, recording-ctx through the real `UI.draw`): east 100 m → dot gain on the street anchors **2.2 px**; south 100 m → **2.2 px**; smallest 25 m step → **0.5 px**.

### Fix

The minimap now shows a **player-following window** of the DTES slice: 18,200 × 9,200 world px (**569 × 288 m** at 32 px/m, about five blocks across), projected with the **same world transform** (world px in, one linear projection — no separate lat/lon path, so the SKIDZ-DIFF non-uniform-compression question does not arise: the minimap reads the game's own dealt geometry, exactly as the world renderer does). The window centres on the player and clamps to the slice (derived from the map's own street data); off-slice, the dot edge-clamps inside the panel so the player is never lost. Map content is clipped to the ground rect (`ctx.clip`, typeof-guarded in the codebase's own stub idiom — hud_layout's stub has no clip and has no raster to protect). Zone label, stall marker, panel geometry and the recorded `minimap` layout box are unchanged.

### Proof (after)

Same suite, fixed source — **16/16 checks pass** (7 fail on v18):

- 100 m east → dot gains **43.1 px** on the Cambie anchor, 0.0 vertical. 100 m south → **43.1 px** on the Powell anchor, 0.0 horizontal. (A tracking minimap holds the dot near centre while the world scrolls; the asserted invariant is dot-minus-street-anchor, which is clamp-proof.)
- Continuous walk, 25 samples around a 200 m × 100 m loop: every 25 m step tracks (smallest on-axis gain **10.8 px**, expected ~10.8), worst cross-axis drift **0.0 px**, dot inside the panel at all 25 samples — tracking is continuous, not endpoint-only.
- Zone label still drawn.

**Blind replay** (real Chromium, real held keys, verdict from screenshot pixels only — cross-correlation of the minimap panel's non-ground mask before/after a **725 world-px southward walk**):

| build | pattern shift | correlation peak | at zero shift | prediction |
|---|---|---|---|---|
| v19 (fixed) | **13 px** | **0.89** | 0.28 | 13.0 px (tracking window) |
| v18 (control) | none | 0.41 (noise) | 0.36 | ~0.7 px (whole-frame fit) |

The v19 pattern moved exactly the amount the tracking projection predicts; on v18 the same walk left the pattern static. The player dot was present in the panel at every stop of every run.

---

## Defect 2 — "Pigs and people are stupid sizes"

### What the entities ARE (the decision the brief asked for)

- **"Pigs" #1 — pig-cops** are entries in the entities layer's `people` array with `role: 'pig-cop'` (e.g. PIGGY PATROL): **people** (police characters). → fixed at **person scale**.
- **"Pigs" #2 — PIGGY 6UP / 7UP / SASHAY** are `serviceVehicles` of `type: 'police'`, drawn by `drawService` and referred to in v1.js's own comment as "the PIGGY patrol cars": **cars**. → fixed at **car scale**.
- **"People"** — the legacy street people drawn by the same layer's `drawPerson` (neighbours, vendors, couriers, punks, …).

### Measurements (recording ctx through the real draw paths; world px at the shipped 32 px/m)

References first — the canon the estate already ships (docs/WORLD-SCALE.md, RENDERER-SPEC §4.2):

| reference | measured | implied |
|---|---|---|
| Player figure (player.js) | 67 px span (64 px figure + shadow) | 2.00 m person — the canon body |
| Population bodies (drawPopulationBody) | 50 px span (48 px figure + shadow) | standard body, 1.50 m |
| Dealt building doors (world_scale_test) | 32 × 67.2 px | 2.1 m door |
| Bus (BUS_TUNING.busHeight, across the road) | 96 px | 3.0 m |

The audit (median spans; the controls pass before and after — the audit discriminates):

| entity | BEFORE (v18) | implied | AFTER (v19) | implied |
|---|---|---|---|---|
| Legacy street people (standing, n=75) | **24.0 px** | **0.75 m** | **50.0 px** | 1.56 m |
| Pig-cop people (n=4) | **26.0 px** | 0.81 m | **50.0 px** | 1.56 m |
| PIGGY patrol cars (n=3) | **54 px long** | **1.69 m** | **150 px long** | 4.69 m |
| Ambulance / fire / garbage / engineering / sweeper | 54 px long | 1.69 m | 150 px long | 4.69 m |
| Traffic cars (report-only) | 30 px long | 0.94 m | — unchanged — | — |

One honesty note on the raw audit lines: PIGGY 6UP's individual bbox reads 184×126 because the audit attributes recorded rects to the nearest entity centre across layers and a bystander stands near the police base; the median across the three patrol cars is exactly 150×56, which is what the assertions key on.

### Mechanism

The entities layer's legacy draw paths were never restated when the world went LIFE-SIZE (32 px/m). Every other layer was — player (64 px), population/NPC standard body (48 px), buses (96 px across), doors (67.2 px) — but `drawPerson` kept a 24 px figure and `drawService` a 54×20 px body: half-size people and toy cars standing on the same ground as full-size ones. Nothing else was wrong with them; their update/interaction code is scale-independent (service interactions key on fixed distance radii — arrest 28 px, confiscation 28 px — never on the drawn box).

### Fix

- `drawPerson` restated at the standard body — same proportions as `drawPopulationBody`, feet line at `person.y + 10`, the legacy palette kept (person colour torso, skin head). The pig-cop keeps his read at the new scale: **gold cap, pink trousers**. Seated neighbours restated proportionally (~35 px seated figure). Vendor price label moved to y−50, above the taller head.
- `drawService` body restated to **150×56 px (4.7 × 1.75 m)** with all details at the same proportions — windshield, the fire truck's rail, and the police car's face (gold snout block, pink ears, pale eyes). Name label moved to y−50. Paint only; no behaviour moves.
- **Deliberately NOT changed:** traffic cars (30×18 px = 0.94 × 0.56 m — also off-canon, measured above). Their size definition (`vehicleSize`) is collision-coupled — the car-hit test reads `lengthPx`/`widthPx` — and their lane offsets (±18 px) are dealt against the toy width. Enlarging them is a gameplay change with its own geometry work, not a sprite restatement; it wants its own work order rather than a silent ride-along in a hotfix. The rides (bicycles/wheelchairs, ~28 px) are likewise pre-rescale art but were not in the operator's report.

---

## Gates (all on the deployed source/dist)

| gate | result |
|---|---|
| minimap_scale_test (NEW) | **16/16** (7 fail on v18 source) |
| hud_layout_test | 1269/1269 |
| bundle_test (this dist) | 63/63 |
| boot_test | BOOT OK |
| chromium83_boot_test | CHROMIUM83 BOOT OK |
| sw_guard_test | 937/937 |
| sw_cache_test | PASS |
| save_schema_test | 30/30 |
| npc_routines_test | 260/260 |
| corners_test | 45/45 |
| dialogue_test | 76/76 |
| eileen_run_test | PASS |
| eileen_findability_test | PASS |
| world_scale_test | OK |
| map_render_test | 18/18 |
| renderer_depth_test | 18/18 |
| live_defects_test | 16/16 |
| population_test | 34/34 |
| npc_spawn_test | ALL PASS |

One gate interaction worth recording: the first minimap cut crashed hud_layout_test — its headless ctx stub has no `clip()`. The fix guards the clip call with the same `typeof` idiom ui.js already uses for `measureText`; every real canvas clips, the stub has no raster to protect. hud_layout then passes 1269/1269 unmodified.

## Deploy

Conditions: (a) diff confined to minimap + sprite-scale definitions ✓ (ui.js minimap; v1-entities draw paint; config.js BUILD_ID/SW bump — the release discipline's own knob); (b) every gate green ✓; (c) both new proofs green ✓ (numeric suite + blind replay A/B). **Deployed as v19** via the v18 hybrid route (session + bucket upload under the session JWT, script PUT via the connector): 4 new assets, deployment `aa490de4cc094f96b9c504bfa3a8f016` (2026-12-05T17:35:23Z). Live /BUNDLE-MANIFEST.txt, /js/config.js, /js/ui.js, /js/v1-entities.js verified **byte-identical** to dist. Rollback = v18 bundle. SW_CACHE 8→9; **EPIC2's rebase over this line takes SW 10** (supersedes the "takes 9" note in DEPLOY-V18).

Environment note (extra step, labelled): /tmp on this VM is a 512 MB tmpfs and filled during the work; the v18 control copy for the blind A/B was extracted to a scratch dir on the home disk instead and removed after. No other workarounds.

— Muse (DEFECT-FIX lane, 2026-12-05)
