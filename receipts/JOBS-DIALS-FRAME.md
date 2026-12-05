# JOBS-DIALS-FRAME — jobs walk dial restated to the shipped frame

**Lane:** SkidZ jobs dials frame fix, 2026-11-24.
**Source defect:** routed by receipts/F15-BUDGETS.md ("Noticed,
out of scope, NOT fixed here (game-side)"): dist/js/jobs.js's
dials read the dead 8 px/m frame.
**Result: FIXED in the source (client/js/jobs.js), TEST-VERIFIED.
NOT deployed** (no dist/ assembly, no deploy — the bundle ships
at integration, as with every lane).

## State found (two halves, two different ages)

- **pixelsPerMeter was already fixed in the source** by the
  JOBS-SCALE-FIX lane (commit d2d485c, receipts/JOBS-SCALE-FIX.md):
  client/js/jobs.js reads `DTES_DATA.meta.pixelsPerMeter` (32),
  pinned by tools/jobs_test.mjs. F-15's note predates / addresses
  the shipped bundle, whose copy still carried the literal 8 at
  this lane's start (grep + client↔dist diff evidence, 8 lines).
  Mid-lane the dist copy was found byte-identical to client
  (md5 331dd8f2…, clean vs HEAD) — a sibling process re-synced
  it; the mechanism was not observed and is not claimed. This
  lane did not touch dist/.
- **walkPxPerSec: 111 was live in both copies** — the remaining
  defect. JOBS-SCALE-FIX had deliberately kept the value and
  restated its comment ("≈3.5 m/s at the world scale"), holding
  that speeds are px/s dials. This lane's brief and the canon
  (§3.4 + DIAL-SHEET's walkMetersPerSec) say otherwise; the
  dial's own original comment cited §3.4.

## The intent, and the arithmetic

Design intent is documented twice in canon: DESIGN-SPEC-2026-11-22
§3.4 "Walk 5 km/h", and docs/DIAL-SHEET.md's CREDITS_DIALS row
`walkMetersPerSec | 1.389 | §3.4 walk, 5 km/h`.

- 5 km/h = 5000 m / 3600 s = 25/18 m/s = 1.38888… m/s
- × 32 px/m (DTES_DATA.meta.pixelsPerMeter) = 44.4444… px/s
  = exactly 400/9 px/s. The dial carries **44.44** (the file's
  literal idiom; −0.01% rounding, stated).
- The old value in the shipped frame: 111 ÷ 32 = 3.46875 m/s
  = 12.4875 km/h ≈ 12.5 km/h — 2.4975× the intent.
- Recorded oddity: 111 was never 5 km/h in *any* frame — at the
  old 8 px/m it is 13.875 m/s ≈ 50 km/h, and 5 km/h at 8 px/m
  would have been 11.11 px/s. The value reads as a ×10 slip
  from its own comment, preserved through two restatements.

## Reproduce (before-evidence preserved)

Probe: ~/workspace/skidz-jobsdials-scratch/probe.mjs (output in
before.txt / after.txt) — the live wiring's own graph
(Map.spawnPoints, the graph main.js hands createJobSystem),
seeded rng (lcg 42), one errand pumped on the job machine's
own clock. Errand: "a prescription", Hastings at Main →
Hastings at Cambie; routes toPickup 22,864 px + carry 22,864 px
= 45,727 px total.

| | before (111) | after (44.44) |
| --- | --- | --- |
| marker measured | 110.99 px/s = 3.468 m/s = **12.49 km/h** | 44.44 px/s = 1.389 m/s = **5.00 km/h** |
| job completion | 412.00 game-s | 1,029.00 game-s |
| carry distance | 714.5 m (true) | 714.5 m (true) |
| posting pay | 507¢ = 150¢ base + 357¢ distance | 507¢ (unchanged) |

Pricing was already true in the source (the JOBS-SCALE-FIX
half) and this lane changed no rate: fare 1.2¢/m, errand 0.5¢/m,
commission 1.0¢/m, crew 0.8¢/m, all bases untouched. (The
receipt `distanceM` the probe prints, 1,429, is whole-job
metres — 45,727 px ÷ 32 — not the carry leg alone.)

## The fix (smallest targeted change)

- `client/js/jobs.js`: `walkPxPerSec: 111` → `44.44`, comment
  restated with the arithmetic above and a pointer here. Only
  the errand and commission legs ride this dial (jobs.js lines
  400–401, 625–626); trike/depot/paper/crew legs ride
  trikePxPerSec (200), untouched — so fare timing and the tip
  math (CHANCE-DOCTRINE) are exactly as before.
- `docs/DIAL-SHEET.md`: the walkPxPerSec row and the canonical
  JSON snapshot restated in place (111 → 44.44) — the sheet
  test reconciles sheet == live values exactly, so a dial move
  re-captures the sheet in the same change, per its designed
  workflow (the test's own header history).
- `client/js/credits.js`: the jobs organelle's wall hash
  re-captured to the signed new file (sha256 0a12c560…) — the
  signing ceremony's own update step (see Proof).

## Tests that pinned the old value — adjudicated

- **tools/playtest/budget_test.mjs** pins
  `JOB_LEG_SPEED_PX_S === 111`. Adjudicated, NOT edited: that
  constant lives in tools/playtest/budget.mjs, hardcoded with a
  citation to **dist**/js/jobs.js — it does not read the dial.
  The suite stays green (26/26, verified after this change)
  and stays truthful about the bundle as shipped today (111).
  **Finding, routed to the bundle-integration lane:** when dist
  is next assembled from client, dist's dial becomes 44.44 and
  budget.mjs's hardcoded 111 goes stale — phase budgets would
  then be computed at 2.4975× the true marker speed; the ride
  allowance (distPx/111 × MARGIN 3 = 0.02703 s/px) still covers
  the true ride (0.02250 s/px) at an effective 1.20× margin,
  so nothing false-kills, but the constant must be restated
  (or budget.mjs taught to read JOBS_DIALS) in that assembly.
  Per this lane's brief: reported, not forced.
- **tools/jobs_test.mjs**'s scale pin (pixelsPerMeter ===
  DTES_DATA.meta.pixelsPerMeter === 32) — unaffected, green.
- **tools/jobs2_test.mjs** derives its commission expectation
  from JOBS_DIALS — followed the dial, green.
- No test was silently edited. The only expectation surfaces
  changed are DIAL-SHEET.md and the credits wall — both are
  re-capture-by-design surfaces, changed in the open with this
  receipt as the citation.

## Proof

Baseline before the edit (all green): jobs 47, jobs2 26,
tip 24, depot_swap 36, economy_core 71, promotion 19,
gap_fixes 27, full_life 46, full_life_live 119, dial_sheet
203/203, budget_test 26/26, boot OK.

After the edit — identical counts, all green: jobs 47/47,
jobs2 26/26, tip 24/24, depot_swap 36/36, economy_core 71/71,
promotion 19/19, gap_fixes 27/27, full_life 46/46,
full_life_live 119/119, dial_sheet 203/203, manuals 586/586,
death_causes OK, stain 38/38, budget_test 26/26, BOOT OK.
Probe after: marker 44.44 px/s = 5.00 km/h (table above).

**credits_test:** the jobs wall lines failed on my edit until
the file was signed (`pl wsign`, sha256 0a12c560…) and the
wall re-captured — now green. The suite's remaining failures
are pre-existing and not this lane's: `stain` wall vs manifest
+ vs disk, and `sleep` wall vs disk — both files are clean vs
HEAD and untouched here; their staleness is their own lanes'
signing debt (stain's dates from the death-cause wiring),
named here, not repaired under this brief.

**Full-suite spot check** (all 163 suites in tools/ +
tools/playtest/, sequential, exit-code sweep; log at
~/workspace/skidz-jobsdials-scratch/full_sweep.txt):
**154 green, 9 red, zero attributable to this lane** —
bundle_test 61/63 (corners.json derived zones 73 vs 74, dist
world data), credits_test (above), integration_closure /
respawn_body / secret_loop / unwired_world_loop (the
start-screen `root.setAttribute` crash — CONSOLIDATION-60's
baseline reds), zone_derivation (corner compiler anchors —
the same corners drift as bundle), explorer_route_test 12/14
(F-13's pinned reachability counts superseded by F-16's
street carve: unreachable dealt points 277 → 145, reachable
661 — strictly better coverage; the suite's expectations are
the F-13/F-16 owners' to restate, routed here).

## Boundary

TEST-VERIFIED in-tree: the source dial now expresses §3.4's
5 km/h in the shipped 32 px/m frame, proven on the job
machine's own clock. The shipped bundle picks the value up at
the next dist assembly (dist/ untouched by this lane, per
brief); the budget.mjs restatement rides with that assembly
(finding above). Files: client/js/jobs.js, client/js/credits.js
(wall hash), docs/DIAL-SHEET.md, this receipt. Sibling lanes'
tree state (building art in flight, playtest harness, tools/
rust, playtest docs/runs) left exactly as found.
