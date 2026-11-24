# LIVE-DEFECTS — 2026-11-23

Lane: SkidZ live-defect fixes, from Zack playing live bundle v12
(2026-11-23 20:06 PST, fourth defect added 20:09 PST).
Treatment standard applied throughout: reproduce → preserve
before-evidence → smallest targeted fix → prove the defect dead
and legitimate behaviour intact → broader suites → state the
verification boundary (below).

Before-evidence, embodied: the shipped dist bundle (Build-Id
`skidz-bundle-v12-d91039bb6da8`) driven through tools/playtest,
60 s idle at spawn, frames every 10 s —
`~/workspace/skidz-live-defect-scratch/runs/skidz-bundle-v12-d91039bb6da8/live-defect-before/idle-witness/seed-1/shots/`,
frame `002-idle-30s.png` sha256 b5cac4a244771ec318ca117c600dbe97ab98329094fc0bf099de24406bc96e42.
That one frame shows three of the four defects at once: the
notice banner occupied by a spam notify (a FIRE TRUCK jackknife
announcement at the moment of the shot), the floating label row
across the street (building names in a line, ELECTRIC WHEELCHAIR
hovering over the ride row), and the dealt ride row itself.
Before-counts below come from node probes driving the shipped
client/js (byte-identical to dist/js for the measured functions,
md5-verified at probe time). Overlap check against
docs/playtest/BASELINE-V11.md: none of F-01..F-13 covers these
four (F-02 is traffic-death reachability, F-09 is pause-menu
render overlap); no other lane's fix is duplicated here.

## Defect 1 — the banner is spammed (cybertruck, and its squatter)

Root causes, all in `client/js/v1-entities.js`:

- `updateCybertruck` telegraphed whenever ANY person stood
  within 240 px — on a populated block that is always — and
  called `notify()` unconditioned, with no cooldown. `notify()`
  writes the single `state.notice` slot, so the banner was
  permanently hijacked. After a swerve the truck could
  immediately re-telegraph, cruise had no world-edge wrap
  (regular traffic wraps at ±150), no lane to return to, and
  the swerve's `moveToward` ignored solids, driving through
  buildings.
- The fire truck's jackknife gag re-triggered itself: the
  timer-expiry check sat above the jackknife state, so the
  frame the 2.2 s gag expired it fired again — banner every
  2.2 s, truck sideways forever, never returning to duty.

Before (180 sim-seconds, shipped code): **402 notifies total;
323 CYBERTRUCK (107.7/min, 80% of all notifies); ~79 jackknife
(the entire remaining share, reconciling 323 + 79 = 402).**
Cybertruck active-time: telegraph + swerve = 55% (of 1,260
samples: cruise 561 / telegraph 220 / swerve 479); 24% of
samples off-road; trucks found at x = 24,781 and x = 28,926 in
a 21,494-wide world.

Fixes (marked `LIVE-DEFECT` in the file, lines 46, 1179, 1207,
1226, 1339): the warning fires only when the swerve target is
the Player and a module cooldown (`CYBER_WARNING_COOLDOWN_S =
8`, decremented in `updateTraffic`) has elapsed; the swerve
step is refused if it would land on solid ground from open
ground; after a swerve the truck rests in cruise (timer 3) and
cruise cannot telegraph until the timer elapses; cruise eases
back to its dealt lane (`laneOffset`, dealt per vehicle in the
traffic build; 40 px/s on the road band, 90 px/s off it) and
wraps at ±150 like the rest of traffic. The jackknife now
ends: state exits to return after 2.2 s with a 45 s quiet
timer, and its banner fires only within 900 px of the player —
a sight gag announced to someone who can see it.

After (same 180 s harness, `tools/live_defects_test.mjs` §A):
**cybertruck banners 0** (design bound ≈23); **jackknife
banners 0–1** (one proximity-gated pass in the shipped-geometry
run); telegraph + swerve share **21%**; samples inside a
building (off road band AND solid — the discriminator, since
~45% of road-band cells are footprint cells shared by all
traffic) **1.0%**, all transient lane returns; out-of-world
samples **0**; cruising trucks off their dealt lane **0**.

## Defect 2 — placement: bodies and services piled up / inside buildings

Root causes, `client/js/v1-entities.js`:

- `nearestWalkable` probed 8 rays at 16 px steps out to 96 px;
  bodies dealt a few px from open ground fell between the rays
  and the fallback teleported them to `spawnPoints[0]`.
- The two convenience-store bodies are dealt 22 px apart
  INSIDE the store's own footprint; both snapped to the same
  open edge point and stood 2.0 px apart.
- Service-vehicle bases were raw spawn-relative offsets, never
  checked against geometry; their patrol line is the base's y,
  so they patrolled through blocks.

Before (init, shipped code): **124 people-pairs closer than
12 px; 8 of the 96 Hastings-loop dealers (indices 7, 11, 46,
56, 58, 63, 73, 91) standing exactly on the player's spawn
point** — the pile the player spawns into; **6 of 8 service
bases inside solid geometry** (PIGGY 7UP, PIGGY SASHAY,
AMBULANCE, FIRE TRUCK, WHITE CITY ENGINEERING, STREET
SWEEPER).

Fixes (lines 772, 801, 815, and `settleUncrowded` at
`addPerson`): `nearestWalkable` is now a dense expanding
lattice returning the CLOSEST open ground, bounded at 60 m
(`Map.pixelsPerMeter`-scaled, so the bound is in ground, not
pixels); the last-resort fallback is the nearest dealt spawn
corner, not always the player's own. `addPerson` settles each
body ≥14 px from every existing body (search ≤16 m).
`snapServiceBase` puts every service base on an avenue lane
(±18 px by side, walked to open ground), applied to all six
bases, both PIGGY start points, and the medical base
relocation in `updateMedical`.

After (init, both world geometries — see boundary):
**pairs < 12 px: 0; bodies on the player's spawn point: 0;
service bases/starts inside solid: 0 of 8.**

## Defect 3 — the merch block is janky

Root cause, `client/js/v1-merch.js`: the layout formula stands
every stall the same 16 px off the road edge, but the building
faces on the west half of the block run solid well past that
line (Hastings road band y 2622.77–2702.77; faces solid until
y ≈ 2784). **Before: 3 of 9 stalls inside buildings** —
blanket-main-01 (7098, 2719), cardboard-main-02 (7271, 2719),
bag-main-pender-06 (7039, 2777).

Fix (line 156): `openGround()` settles each stall on the
closest open ground to its dealt spot (ring search ≤24 m,
metre-bounded); the stall's zone is computed from the settled
position. **After: 0 of 9 stalls inside solid geometry** (both
geometries); the displaced stalls stand on the frontage where
it clears and at the Piss Alley mouth where it doesn't.

## Defect 4 — name labels float permanently, all in a line

Zack's rule: no always-on floating label field. Fix, in
`client/js/map.js` (working tree — see boundary): exported
`labelAlpha(x, y, view)` + `LABEL_DIALS` (lines 1084–1092) —
alpha 1 within the near distance of the view centre, 0 beyond
the far distance, linear between. Gated call sites: park names
in `drawParkArt` (anchored to the nearest point of the park
rect, so standing in the park keeps it lit, line 1122), BOTH
building-name passes (lines 857, 930), place names in
`drawPlaces` (line 1207 — the $/+ ground marker stays as the
anchor; only the name is gated), and storefront cards (line
1180). Street/road names are deliberately NOT gated: they are
painted on the asphalt — the road's own surface, not a
floating label. Dials were set at 300/540 px at the shipped
8 px/m; the world-scale lane has since re-expressed them in
metres (37.5 m / 67.5 m), same ground distances.

After (`tools/live_defects_test.mjs` §C + final-state probe):
labelAlpha = 1 at view centre, 0 beyond the fade, 0.50 at the
midpoint; **PIGEON PARK drawn (2 draws, alpha 1.00) with the
camera on the park, and 0 draws with the camera far away**
(3,000 px in-suite; +20,000 px in the final probe at the new
frame).

## Regression runs (current working tree unless noted)

- `tools/boot_test.mjs` — **BOOT OK** (180 frames). The "Merch
  data HTTP 404" line is the harness fetch stub on the
  untouched load path, not a regression.
- `tools/npc_spawn_test.mjs` — **674 checks, ALL PASS**.
- `tools/stale_traffic_test.mjs` — **10/10**.
- `tools/renderer_depth_test.mjs` — **18/18**.
- `tools/live_defects_test.mjs` — 16 checks; proof matrix in
  the boundary below.
- `tools/merch_zones_test.mjs` — 8 of 48 FAIL, **pre-existing**:
  the identical 8 failures occur with HEAD `v1-merch.js`
  substituted (LAW/census composition — another lane's
  in-flight surface). My change adds zero.
- `tools/map_render_test.mjs` — 8/18; the op-sequence golden
  predates WO-3/4/8/10 map work, the world-scale frame change,
  and this lane's label gating. NOT re-captured here — the
  owning lane re-captures at integration.
- `tools/spawn_traffic_test.mjs` — did not print its summary
  within a 280 s cap at the new frame; every emitted line in
  the tail was PASS (§C/§D). Not counted green; integrator
  re-runs when the world lands.

## Verification boundary

**TEST-VERIFIED, source level. Not deployed** — dist/ is
untouched by this lane; these fixes ship in bundle v13 at
Wave A integration.

Proof matrix for `tools/live_defects_test.mjs` (16 checks),
because the tree moved mid-lane: while this lane ran, the
world-scale lane regenerated `client/js/dtes-places.js`
(8 px/m, origin 49.2845/−123.112 → 32 px/m, origin
49.32/−123.17) and re-framed `client/js/map.js` (CELL =
pixelsPerMeter) under it — Zack's "world bigger, life size"
order, a sibling lane. All search bounds in these fixes were
therefore written in metres. Results:

- Shipped geometry (8 px/m), HEAD worktree + this lane's final
  `v1-entities.js`/`v1-merch.js`: **§A + §B, 10/10 PASS**
  (§C skipped there — HEAD map.js predates the gating).
- New frame (32 px/m), current working tree: **§B init probe
  all-green** (spawn 0, pairs 0, services 0/8, stalls 0/9);
  **§C final-state probe all-green** (alphas 1/0/0.50, PIGEON
  PARK 2 near / 0 far); §A green on 32 px/m data in an earlier
  full run (banners 0, jackknife 0, busy share 1%, in-building
  0.0%, off-lane 0/7).
- A single 16/16 run against the current tree state did not
  complete: the 180 s sim at the new frame exceeded 9 minutes
  wall under load (street data not yet re-dealt at the new
  scale — the world lane's open work). The integrator re-runs
  the whole suite when the world lands, before v13.

Commit state: `client/js/v1-merch.js`,
`tools/live_defects_test.mjs` and this receipt are committed
by this lane. `client/js/v1-entities.js` and `client/js/map.js`
are **held in the working tree for wave integration**: both
carry other lanes' uncommitted work (the v1-entities diff vs
HEAD is 442 lines; this lane's hunks are the `LIVE-DEFECT`-
marked regions at lines 46, 772, 801, 815, 1179, 1207, 1226,
1339 plus the `snapServiceBase` applications in `init` and
`laneOffset` in the traffic build; map.js hunks at lines 857,
930, 1084–1092, 1122, 1180, 1207, 1454–1455).

Adjacent flags for the integrator / parent:

1. HEAD is internally incoherent on its own: committed
   `v1-entities.js` imports `dealCongaLines` (and siblings)
   from `npc.js`, whose exports are still uncommitted WO-10
   work — a pristine HEAD checkout cannot import the module
   (proven by the worktree crash). npc.js must be committed
   with the entities work at integration.
2. `init`'s third people loop deals 52 bodies uniformly across
   the whole frame; at the new frame most of that territory is
   not dealt ground yet (docs/WORLD-SCALE.md §5 — WO-2's
   compiler work), so until it is dealt those bodies land on
   spawn corners via the new fallback — visible, spread out,
   and nobody piles on the player, but the world lane owns
   the real fix.
