# V13 INTEGRATION — the life-size world, assembled and live

**Lane:** v13 integration (assembly + full gate + deploy), 2026-11-24.
**Result: bundle v13 is LIVE on https://play.cutecity.cc/.**
**Build-Id: `skidz-bundle-v13-2644e596ab25`** — inventory sha256
`2644e596ab25fb6597fd5420582b327965aba5325afcb966fe49b2d85643eee2`
(403 content files, 91 MB dist). Commits: `2f5f5cf` (the assembled
client tree) + `99127c8` (suites, dial sheet, regression manifest) on
top of `cff6297` / `64633f5` / `6835bc3`. Verification boundary:
**TEST-VERIFIED in-tree + OPERATIONALLY VERIFIED live** (the deployed
bundle serves byte-identical assets, below). Nothing in this receipt
claims the game is *fun* — that verdict belongs to the playtest wave
and the $20 bar, not to this lane.

## What was assembled

Every lane's held working-tree work landed as one coherent tree: the
32 px/m world (WORLD-SCALE), topography (TOPOGRAPHY), the live-defect
fixes (LIVE-DEFECTS), the WO-8 parks wiring (incl. the estate bug that
left `Sprites.load()` uncalled and the whole art system dark), the
WO-START Machine 001 start screen **plus its in-world draw call** (the
sprite now stands at BC Place, Stadium District — map.js
`drawMachine001`, labelled under the same labelAlpha gate as the
storefront cards), WO-1 schedules, WO-3/4 gate + buildings, WO-5 port,
WO-10 street life, and the density model (below).

## Cross-lane defects fixed in this pass

1. **spawn_traffic crash (topography remainder).** `topo.js`
   `buildRelief` read `.data` of the node harness's undefined
   `createImageData`. Guarded: no canvas API → no relief canvas →
   `drawRelief` no-ops. spawn_traffic now runs to completion.
2. **transit board radius (world-scale remainder).** Was
   `boardRadiusPx: 56` (7 m at 8 px/m = 1.75 m at the life-size
   frame). Now `boardRadiusM: 7` in TRANSIT_CONFIG, resolved against
   the frame by the exported `boardRadiusPx(cfg)` (explicit px still
   wins for fixtures); the wired client carries the resolved 224 px.
   TRANSIT_CONFIG's defaults also restated to the compiled world
   (origin 49.320 / −123.170, 32 px/m) — its comment already claimed
   they were. The one pre-existing transit_live failure is closed:
   **TRANSIT LIVE OK**.
3. **Derived-zone merge accepted (world-scale recommendation).**
   `dialogue_test` count 74 → 73 with the receipt cited in the test.
   The merge is provably the same ground (3+5 = 8 members, same
   classification); nothing referenced the retired id.
4. **WO-5 port + WO-10 street life converted to 32 px/m.**
   Port: every placement dial/geography offset in port.js restated
   in metres (the geography itself self-converted from latitudes);
   draw-detail paint constants deliberately left. Street life:
   street-life.json converted with the *exact* rescale affine
   (crossing lands within 1 px of the exact anchor 162586,137111);
   streetlife.js/npc.js/v1-entities.js px dials restated ×4 (conga
   speed by the true kx). **Proof the conversion preserved the dealt
   street: wo10_street_test's idle watch log is byte-identical to
   the WO-10 lane's own** (od 3, fight 4, arrest 2, hustle 7,
   congaMax 13, minCensus 37).
5. **Density wired into the dealing (DENSITY remainder).** New
   `client/js/systems/density.js`: the model's six zones placed on
   the real geography (precedence: crossroads → Oppenheimer →
   Chinatown → Gastown → DTES core → Hastings band), hourly curves,
   cheque-day pulse (last Wednesday = payment, +1/+2 = following,
   computed by walking back from the reading's date), Gastown summer
   modifier. Events/festivals modifiers are **not** applied — the
   model gives them no multiplier; flagged, not faked. The npc.js
   spawner scales derived-zone casts by the factor when the host
   supplies the calendar (the loop now passes `date` at both sync
   sites); dateless syncs deal *exactly* dealCast's cast, so the
   surfaces cannot drift. Set-piece casts are untouched by
   construction. Proven by the new `tools/density_test.mjs` (18/18).
6. **The slow-frame pathology, killed (found by this lane).**
   port_test could not finish: a CPU profile put **94% of all loop
   CPU in `nearestWalkable`** (v1-entities.js), called from
   `snapServiceBase ← updateMedical`. Mechanism: the medical/fire
   re-base target `base.x ± 0.65 × Map.width` lands up to ~143,000 px
   off-world at the life-size frame; the snap's fallback returned a
   spawn corner beside the vehicle; the vehicle "arrived" within
   frames and re-snapped — each cycle exhausting a 60 m lattice
   search that rescanned the full square per ring (~37M probes).
   Fixes: the lattice now walks ring perimeters in the same order
   (**identical winners**, ~40× less work), and the re-base target
   is clamped into the world (intent unchanged: far side of the
   map). Measured: harness pump(30) 10,000–55,000 ms → ~200 ms;
   live_defects_test went from >600 s (unfinished) to **16/16 in
   3.3 s**; spawn_traffic from >280 s to **52/52 in 24 s**.
7. **Dial sheet + door closure (world-scale remainder: "registry
   count 52 vs 50").** LABEL_DIALS (live-defects) and
   START_SCREEN_DIALS (WO-START) sheeted in Addendum v14, doored in
   credits.js (`label` / `startScreen`), counts flipped 50 → 52,
   snapshot re-captured from the live tree (53 registries incl.
   Dials). The five snapshot values this integration legitimately
   moved (BUS_TUNING, PORT_DIALS, STREETLIFE_DIALS,
   STREET_LIFE_DIALS, TRANSIT_CONFIG) refreshed by the re-capture.
   credits.js's transit wall hash refreshed after re-signing
   transit.js (sha `c0a524e6…`).
8. **Regression manifest completed.** Six lane suites stood
   unlisted (world_scale, topo, live_defects, wo34_art,
   start_screen, density); all registered — **120 suites** — so
   the guard is green on the committed tree.
9. **WO-34 assets at the registry contract.** The rescale grew the
   draw rects ~4×; the nine building assets were below even 1× of
   them. They are resized to exactly 2× their draw rects (Lanczos,
   from the shipped assets — in-game rendering is identical, the
   draw already scaled to the rect). **Disclosure: resized, not
   regenerated.** The generation masters exist
   (`~/workspace/skidz-wo34-scratch/prod/`, 1120–1920 px) but are
   themselves below several 2× targets; true regeneration at the
   life-size rects remains owed — **owner: art lane**. The test's
   own stale constants (Pender band, 20 px tolerance = 2.5 m → 80)
   restated on the new frame. wo34_art_test 37/37.

## Collection notes for receipt-less work (per the lane brief)

- **WO-5 (port): no WO-5 receipt existed.** Verified by this lane:
  `tools/port_test.mjs` run end-to-end on the assembled tree —
  **52 checks, 0 failures** (module: date-dealt field, blocked
  slots never dealt, crane cycle receipted, hazard bag at rate
  over 2,000 nights; map: yard/park/dock walkable, water solid,
  Main Street corridor to the shore; loop: the yard sleep spot —
  a quiet card lives, a death card ships the body with the port's
  own stain cause). WO-5 is TEST-VERIFIED as of this receipt.
- **WO-10 (street life):** its receipt existed untracked
  (receipts/WO10-STREET.md, now committed). The lane's data was
  old-frame; this pass converted it (item 4) and re-ran its suite:
  **48/48, watch log byte-identical**. TEST-VERIFIED at the
  life-size frame as of this receipt.
- **WO-START remainder closed:** the sprite's in-world draw call
  (named as the hook lane's remainder) is in map.js and live.

## Gate results (assembled tree, run sequentially by this lane)

| Suite | Result |
|---|---|
| boot_test | OK (180 frames, no throw) |
| spawn_traffic_test | **52/52** |
| map_render_test | **18/18** |
| renderer_depth_test | **18/18** |
| live_defects_test | **16/16** |
| topo_test | OK |
| world_scale_test | OK (spawn → Stanley Park BFS reachable) |
| port_test | **52/52** |
| wo10_street_test | **48/48** (watch log byte-identical) |
| start_screen_test | **24/24** |
| npc_spawn_test | **674, ALL PASS** |
| stale_traffic_test | **10/10** |
| merch_zones_test | **48/48** (the 8 LAW/census failures the live-defects lane saw pre-integration are gone) |
| dialogue_loop_test | **25/25** |
| dialogue_test | **76/76** |
| transit_test / transit_live_test / transit_integration_test | **OK / OK / OK** |
| population_test | **34/34** |
| density_test | **18/18** |
| dial_sheet_test | **164/164** |
| credits_test | **78/78** |
| hud_layout_test | **1269/1269** |
| appearance_test | **30/30** |
| wo34_art_test | **37/37** |

The full 120-suite regression table was *not* re-run end-to-end in
this lane (the named gate above + the spot checks below were); the
manifest now lists every suite, and the playtest wave runs the
table against this Build-Id next.

## Gate-draw proof (owed since WO-3/4) — CAPTURED

Five stands against the built dist/ in the playtest harness
(placement only, WO-8 photo-pass method), recorded in
`receipts/wo34/proof.json`: centre behind / under / in-front, plus
the decisive pillar pair — at the west pillar column (148389),
north of the ground line the pillar + lion masonry **fully
occludes** the body; south of it the same column shows the body
fully. The depth flip happens at the gate's ground line (139820),
as designed. Screenshots live under
`~/workspace/skidz-playtest-scratch/runs/skidz-bundle-v13-2644e596ab25/`.

## Deploy + live verification

- `deploy.py --payload dist` → UPLOAD_DONE (179 files), SCRIPT
  success, domain bound. `verify.py` first run reported
  VERIFY_FAILED on one transient fetch through this VM's egress
  proxy; **the clean re-run is VERIFY_OK** (all sampled assets
  byte-identical, exclusion check 404).
- **Cache-busted live manifest fetch (the decider):**
  `https://play.cutecity.cc/BUNDLE-MANIFEST.txt?cb=…` returns
  **Build-Id skidz-bundle-v13-2644e596ab25**.
- Spot-checked byte-identical live: data/population-density.json,
  js/systems/density.js, assets/machine-001/sprite.jpg,
  assets/buildings/carnegie-portico.png, data/street-life.json.
- Itch zip refreshed from the v13 bundle:
  `~/workspace/skidz-upload/skidz-current.zip` (71.6 MB, index.html
  at root, manifest included). **The upload itself still waits on
  Zack's Turnstile click — unchanged, principal-gated.**

## Remainders, named with owners

- **wave3_cast_stock_test: 40 checks, 10 failures; wave4_cast_test:
  28 checks, 9 failures** — cast-lane test offsets/earshot still in
  old-frame px (proven test-side in at least one check: the benches
  pair is dealt at the correctly converted ±919 while the test
  expects ±230; wave4's earshot is still 180 px = 5.6 m). The A1
  bystander anchor divergence (dealt ~200,629 vs the stall's
  ~153,310) rides with the same restatement. **Owner: wave3/wave4
  cast lanes** (named in receipts/WORLD-SCALE.md before this lane).
- **blanket_pricing_test: 37 checks, 2 failures** — the probe point
  sits 0.19 px inside the merch zone's south edge (y 139,639.8 vs
  poly maxY 139,640). **Owner: corners/merch lanes** (move the
  probe 1 m south, per the world-scale receipt).
- **ride_parking_test: 149 checks, 1 failure** ("skateboard: not
  inside a building footprint"). **Owner: WO-18 lane.** Also still
  owed by that lane: **receipts/WO1718-HUD-ROWS.md does not exist**
  (the HUD half is proven green here — hud_layout 1269/1269 — but
  the lane's own receipt was never written).
- **night_loop_space_test: 12 checks, 3 failures** — sleep
  placement constants at the old frame (rough spots no longer dug).
  **Owner: sleep lane** (named in receipts/WORLD-SCALE.md).
- **Rides estate constants:** rides_test / rides_physics_test still
  hardcode 8 px/m, and the BMX inversion stands (foot 180 px/s >
  BMX 96 px/s). **Owner: rides estate** (named in
  receipts/RFC4-RENDERER-SCALE.md).
- **Service-vehicle speeds** are old-frame px values (ambulance
  150, fire 135 px/s ≈ 4.7 m/s at 32 px/m): across a life-size map
  a re-base crossing takes ~19 game-minutes. Behaviour is correct,
  tempo is the traffic estate's dial call. **Owner: traffic
  estate.**
- **WO-34 regeneration:** building assets are resized to contract,
  not regenerated (item 9). **Owner: art lane.**
- **receipts/SPAWN-TRAFFIC.md still does not exist** — referenced
  by the v12 manifest and the regression comments; the spawn &
  traffic proofs are green in this gate (52/52) but the lane's own
  receipt was never written. **Owner: spawn & traffic lane.**
- **Playtest re-run on v13** (scorecards, zero UNPLAYED, the
  03:00 darkness capture owed since the v12 baseline, $20-bar
  verdict): **the next wave's work, not this lane's.**
