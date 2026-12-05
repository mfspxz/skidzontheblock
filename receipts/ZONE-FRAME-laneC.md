# ZONE FRAME RECONCILIATION — Lane C, Wave 10, Unit 1

Status: DONE. The six corner zones were recompiled in the
playable frame — the projection the shipped client actually
plays in — at the source: `build-corners` now compiles from
`data/playable-anchors.json`, measured from the shipped
modules by `tools/measure-playable-frame.mjs`. The blanket
row stands inside merch_block_south and trades under zone
rules; the U-027 benches/Carnegie presences are re-proven
at points that stand on the real benches and in the real
Carnegie quadrant. All zone suites green; every changed
expectation is named below with its evidence.

## The frame facts (measured this session)

- Playable projection (client/js/map.js via DTES_DATA meta):
  origin 49.2845, −123.112 at 8 px/m. Main × Hastings centre
  = px (6983, 2663); Hastings rect y 2623–2703; Main rect
  x 6943–7023; Pender centreline y 3295.
- Compiled frame (data/world.json): origin lat 49.276;
  intersection (7180, 2811). Δ ≈ +197 x, +148 y at the
  corner — and not a pure translation: the compiled
  Hastings road gap is 208 px (assumed 13 m half-widths)
  vs the playable road height of 80 px.
- The mid-block alley east of Main: compiled x 7626
  (along-fraction 0.352 of Main→Gore); playable mean x 7337
  (DTES_ALLEYS, along-fraction 0.245). The blanket row runs
  to along 0.49 — so the compiled zone's alley east edge
  NEVER contained the shipped row, in either frame. The
  row and the zone were authored against different extents;
  that, not just the frame shift, is what this unit fixes.
- The playable building layer is a third alignment and
  crosses street lines (The Salvation Army – Harbour Light
  spans y 2460–2768, over Hastings' road; stalls
  blanket-main-01/02 stand inside building polygons by
  point-in-polygon). Zones therefore anchor on the street
  grid and the snapped places — the game's street-side
  ground truth — not on building fronts. The building
  layer's alignment is out of this unit's scope (map.js
  and the generated dtes-geometry.js are not Lane C files).

## Per-zone evidence

Derivation: the compiler's own semantics, unchanged —
16 m frontage depth (128 px), benches 8 m deep (64 px),
60 m / 90 m west spans — re-anchored on the playable
street rects. Two adjustments, both forced by the
measurements above and documented in the compiler header:

1. merch_block_south's east edge is the blanket row's
   defined east limit (merch-block.json hastings-south
   maximumAlong 0.5 of Main→Gore = px 7703), not the
   mid-block alley (see frame facts). The alley remains
   native_block's east edge, as compiled.
2. merch_block_main_east starts at the south band's south
   edge (y 2831), not at Hastings' centreline: in the
   playable frame the strip (128 × 464) is smaller than
   the south zone (720 × 128), so U-026's
   smallest-zone-wins precedence would have handed
   blanket-main-01 (Hastings' south sidewalk) to the Main
   strip. The compiled record resolved the corner square
   to the south zone (its overlap test asserted exactly
   that); starting the strip where the south band ends
   keeps that ownership and removes the overlap.

| zone | old poly (compiled frame) | new poly (playable frame) | playable ground it covers | anchors inside / notes |
|---|---|---|---|---|
| merch_block_south | [7180,2915]–[7626,3043] | [6983,2703]–[7703,2831] | Hastings' south sidewalk band, Main centreline → row east limit | all 5 row stalls (y 2718.77); The Corners place (7295,2719); the E–W lane (y 2737–2801) crosses it |
| merch_block_main_east | [7268,2811]–[7396,3653] | [7023,2831]–[7151,3295] | Main's east sidewalk, south band's edge → Pender centreline | stalls 07 (7039,2916), 08 (7039,3061), 09 (7039,3194) |
| native_block | [7180,2579]–[7626,2707] | [6983,2495]–[7337,2623] | Hastings' north frontage band, Main centreline → mid-block alley | Aboriginal Front Door Society (7341,2607) sits 4 px east of the alley edge — outside, as the compiled record also bounded this block at its alley |
| benches_south | [6700,2915]–[7180,2979] | [6503,2703]–[6983,2767] | the bench band on Hastings' south edge, 60 m west of Main | measured building fronts in this stretch start at y ≥ 2793 — the band is clear street-side ground; the E–W lane runs behind it |
| carnegie_sw | [6372,2915]–[7092,3653] | [6223,2703]–[6943,3295] | the SW quadrant, Hastings' south edge → Pender centreline | Carnegie Community Centre (6927,3007 — compiler-asserted), VPL Carnegie Branch (6927,3067), Carnegie Library place (6927,3016) |
| nw_corner | [6372,2579]–[7092,2707] | [6223,2495]–[6943,2623] | Hastings' north frontage west of Main | Insite (6244,2607), Overdose Prevention Society (6315,2607), Washington Community Market (6676,2607). No pharmacy place falls inside in the playable frame: the compiled frame's nearest-NW pharmacy was Owl Drugs (26 m, world frame); its playable position is (7039,2659), Main's east sidewalk. The zone's rules text is the verbatim corner description and is unchanged |

Stall → zone, resolved by the compiler at build time
(asserted, printed): the five row stalls →
merch_block_south; bag-main-pender-06 → merch_block_south
(the corner square, adjustment 2 — same kind, same
presence as the Main strip); stalls 07/08/09 →
merch_block_main_east. No stall stands in benches_south or
carnegie_sw — the benches have dealers, not stalls.

## Changed test expectations (each with its evidence)

- tools/corners_test.mjs (43 → 45 checks): meta anchor
  7180,2811 → 6983,2663 + a frame-declaration check; every
  sample point moved to playable geography (the old merch
  centre (7403,2979) is inside the Dawson Building in
  playable coords — Wave 9 receipt); the old overlap
  assertion (south × main-east → smaller zone) replaced by
  the corner-square assertion (blanket-main-01's ground →
  merch_block_south, zonesAt length exactly 1 — the strips
  now share an edge, adjustment 2).
- tools/zone_status_test.mjs (61 checks, count unchanged):
  POINTS, OPEN_STREET, and the census body coordinates
  moved to the real zones. NO presence fact changed — the
  baseline facts (benches DEALERS heavy; Native Block
  OUTREACH present / DEALERS absent; merch DEALERS
  present; Carnegie OUTREACH present / SECURITY light)
  now stand proven at (6743,2735) on the actual bench band
  and (7160,2559) on the actual Native Block, instead of
  at compiled-frame points inside buildings. The old
  carnegie census body (6500,3300) stood on Pender's
  roadway (Pender rect y 3263–3327); it is now (6500,3200).
- tools/zone_ui_test.mjs (27 checks, count unchanged): the
  four standing points moved; every assertion unchanged.
- tools/merch_zones_test.mjs (36 → 48 checks), rewritten
  geography:
  - assignments: blanket-main-01 was asserted open street
    ("north-side row" — the Wave 9 finding already
    corrected the premise); the whole row is now asserted
    in merch_block_south, 06 on the corner square, 07/08/09
    in merch_block_main_east, and NO stall in benches_south
    or carnegie_sw (the Wave 8 assignments of 07 → benches
    and 08 → carnegie were frame accidents: 07 stands on
    Main's east side at (7039,2916), not west on the
    benches; 08 at (7039,3061), not in the SW quadrant).
  - the byte-identical legacy path moved to a synthetic
    stall the suite deals east of the blanket ground
    (along 0.97 in a copy of the data; (8380,2719), zoneId
    null) — after the fix every shipped stall stands in a
    zone, so the null path needs a dealt stall. All legacy
    assertions (prompt string, result keys, $8/$4) are the
    original ones, verbatim.
  - the benches standing case (DEALERS heavy → sell +15%,
    $6) rested on stall 07 standing in benches_south. On
    blanket ground DEALERS stands PRESENT (kind base 2),
    so the standing cases now assert +5%: stall 01 sell
    round($4 × 1.05) = $4 with sellAdj = the present dial;
    stall 07 sell round($5 × 1.05) = $5 (was $6).
  - the carnegie no-rule-bites case rested on stall 08
    standing in carnegie_sw. It now runs on blanket-main-01
    under a live feed after 6× outreach-work: DEALERS
    light (2 − 1 meter), OUTREACH light (0 + 1), LAW
    light — no rule bites, the zone is named, standing is
    false. Same assertion shape, true ground.
  - the composed LAW case keeps its exact arithmetic —
    base 1 − meter 1 (LAW −30) + patrol 1 (level 2)
    + 3 bodies = 4 → heavy, buy round($10 × 0.90) = $9,
    buyback refused — with the bodies standing on stall
    07's real ground (7039,2916) in its real zone
    (merch_block_main_east) instead of at (6940,2947) in
    benches_south.
  - the dial case (sellBonusDealersHeavy 0.5 → sell $8)
    now reaches DEALERS heavy through the feed (base 2
    + meter 1) instead of the benches kind's standing
    base 3; amounts unchanged ($8, cash $98).
- Unchanged and green with NO edits, because they derive
  positions from the polygons: npc_spawn_test (674),
  zone_encounters_test (27), npc_routines_test (162).
  U-027's feed, U-028's casts, U-030's plate, and U-031's
  circuits all read the same zones — they now read true
  geography.

## For the coordinator

- client/js/v1-corners.js (not Lane C's file) still says
  "Main × Hastings at px 7180,2811" in its header comment.
  The data record now declares frame: "playable" with the
  true anchor; the comment is stale, flagged here rather
  than edited across lanes.
- data/world.json and the U-003 compiled world are now
  historical for the corners only — build-corners no
  longer reads world.json. The pre-change compiler
  reproduced the old data/corners.json byte-identically
  (verified this session before the rewrite); the old
  record stands in git history.

## G4 manual section (draft)

§THE TWO MAPS, PINNED — The block keeps two maps of
itself. One was drawn from the survey data, corner by
corner; the other is the map you walk, and its Hastings
runs a hundred and fifty pixels north of the survey's.
Wave 9 found the blanket zone drawn on the survey map
falling inside the Dawson Building on the walked one,
and the blanket row trading at catalog outside every
zone. The fix was not to move the row — the row stood
where the game's own sidewalk rule puts it — but to
recompile the zones from the walked map: measured from
the shipped streets, the mid-block lane, and the row's
own extent, with the compiler asserting at build time
that Carnegie stands in its quadrant, the crossing
belongs to no corner, and every stall stands in its
zone. The survey map is kept in the record as what it
is — a survey. The zones you stand in are the walked
map's, and the row trades under zone rules again.
