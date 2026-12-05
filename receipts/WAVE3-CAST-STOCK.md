# WAVE-3 RECEIPT — CAST, STOCK & THE MOVE-ON QUESTION

SkidZ on the Block, Wave-3. The closure campaign's named remainders
(receipts/S6A-INTEGRATION.md gaps 1, 5, 3 + Session Two F1's second
half). Treatment standard per unit: reproduce → smallest fix →
prove → receipt. Verification boundary: **TEST-VERIFIED** (headless
suites + dealt distributions; no live deploy, no human playtest in
this wave).

Proof suite for Units 1–3: `tools/wave3_cast_stock_test.mjs`
(40 checks, in the replay_regression manifest). Unit 4's proofs live
in `tools/sleep_test.mjs` (Wave-3 block) + the probe re-run.

---

## UNIT 1 — Witnessed serves made possible (the cast, not the math)

**Defect (S6a gap 1, reproduced):** a witnessed serve at the jam
dealing stall (Pigeon Park, 4694, 2714) was geometrically
impossible. The stall is open street (`zoneAtAll` = NONE), the
census is zone-scoped, so nobody was ever dealt within the witness
system's 260px vision of a serve; the only standing crowd (bar
crowds) is 2,448px away on Friday nights.

**Fix (commit 806c744):** the cast, dealt by the census's own
rules. `client/data/npc-routines.json` gained `stallCrowds`:
at the jam stall, window 17:00–05:00 — 2 buyers queued at the
jam queue's own offsets facing the stall, 1 DEALERS lookout at
(+130, −85) facing the stall, and 2 passers-by rotating by dealt
30-minute phases through [security (SECURITY, faces the stall),
regular-1, regular-2, outreach] until 02:00. `npc.js
dealStallCrowds` deals them like `dealBarCrowds` (no new
population system, no new dial registry — tuning lives in the
data); `v1-entities.js` merges them into the census as
`populationSource: 'stall-crowd'`; `main.js sleeperNear()` skips
`standing` bodies so dealt presences are never dig "sleepers".

**Proof (suite Parts A–C, C5):** at 20:00 ≥5 dealt bodies stand
≤260px from the stall at the exact queue/lookout offsets with
SECURITY on post; the witness system against the dealt cast —
a serve is seen, SECURITY reports, the report lands (LAW −10,
receipted `witness-report`); in the loop, a serve with the cast
present moves a bystander's awareness off `unaware` and a report
lands; the empty-hour control (12:30, cast gone) produces
nothing — every body misses the same act.

## UNIT 2 — Stall product data (the data is the stock source of truth)

**Defect (S6a gap 5, second half):** shipped
`client/data/merch-block.json` listed no product, while Lane B's
`PRODUCT_STOCK` table inside `v1-merch.js` stocked Green
Label / Black Market keyed by stall id, in code — two stock
truths, and the data wasn't one of them.

**Fix (commit 7e55b09):** the lines moved into the data —
`bag-main-03`: Green Label ×6; `bag-main-pender-09`: Green
Label ×4 + Black Market ×3, at the catalog's exact prices
(green_label 5/7, black_market 12/8, equal to v1-economy's
ITEMS). `PRODUCT_STOCK` and its install-append loop are
DELETED from `v1-merch.js`; stalls read stock from the data
like every other line.

**Proof (suite Part D):** the data carries the lines at prices
equal to ITEMS to the cent, and no `PRODUCT_STOCK` remains in
v1-merch.js; a loop buy at bag-main-03 lands Green Label in the
jam inventory for exactly $5 and decrements the stall 6→5;
`loopBridgeProduct()` carries the unit into the book unchanged;
`bagFromCatalog` converts it (clean seed dealt deliberately —
a parmesan bag burns instead of selling, which is the game's
own law, staged around, not fixed); a serve consumes THAT bag —
the sale ledger names its bag id.

*Staging note (honest):* Part D re-stages the T2 facilitator
arrangement before its serve (`ensureT2()`). Between Part C's
witness pump and Part D, ambient Hastings traffic beat the
parked body and the governor fold decayed T2→T0 (deaths write
receipts) — Session Two F3's lethality, honest loop behaviour,
not a Wave-3 defect.

## UNIT 3 — Grandmother bodies + the bench-sight summons

**Defect (S6a gap 3):** the waves data and Lane E's
grandmother-court tree existed, but no grandmother bodies stood
in the cast — the bench-sight trigger and the reaction table's
grandmother row had nobody to attach to.

**Fix (commit 8206528):** `npc-routines.json grandmothers`
records + `npc.js dealGrandmothers` (the place-anchored idiom):
two grandmothers at the **bench corners** — the ends of the
benches_south strip (centroid ±230), facing along the benches
so the whole strip is inside their sight — and one on the
Carnegie ground (carnegie_sw, +40 south of centroid, facing
it). Daytime-weighted windows in the data: 07–11 ×1, 11–17 ×2
(benches) / ×1 (Carnegie), 17–21 ×1, night ×0 — the thinning
is the data's, not a roll. Role AND type `grandmother`;
`standing: true`. `v1-entities.js` merges them as
`populationSource: 'grandmother'`.

The summons trigger is wired in `main.js`'s observe loop: a
grandmother who **sees** a dealing act stands the summons,
named (`waves.summons.benchSight`) — the waves data's standing,
"selling within sight of the benches". `loopCourt()` now
convenes at a live grandmother's own body when one stands near
(her id/name, not the synthetic anchor body; the anchor remains
the empty-hours fallback), and the summons prompt answers near
her too.

*Geometry note:* the first placement (quarter points, ±120)
failed its own proof — grandmothers facing along the strip had
the dealers standing *beside* them, outside the ±55° cone. The
corners fix is the brief's own words ("the bench corners") and
puts every bench dealer inside a grandmother's sight.

**Proof (suite Parts A4 + E):** the deal (counts by window,
corners exact, night empty); the loop census carries 3
grandmother bodies at 12:30; `reactionFor` reads `confront`
on a census grandmother; a bench-dealer commit inside her cone
alerts her awareness, the summons stands bench-sight, and
`loopCourt()` opens the grandmother-court tree at her body.

## UNIT 4 — The move-on question: DEFECT (two causes), repaired

**Question (Session Two F1):** move-ons stood at 0 across
7,200+ dealt nights while digs dealt 607/3,600. Honest rarity,
or F1's coordinate disease?

**Investigation** (probe: Session Two's instrument family, 6
placements × 600 dealt nights, loop-projected placements):
**defect, twice over.**

1. **Reach.** The sweep always entered its route at position
   0 at its dealt hour and covered ≤350px in that hour
   (420 px/h, last tick at hour+5/6), while sleepers lie where
   the projection puts them, hundreds of px along their
   routes. Over 600 nights the sweep **never once** came
   within its 110px radius of any loop placement — best
   approach 184px, 0/129 dealt sweeps in radius, every
   placement.
2. **Threshold.** At `sweepDetectionPerHour` 3.2, a doorway
   sleeper's best possible pass peaked at **0.718** exposure
   (clear) / 0.854 (storm) against the 1.0 threshold — the
   doorway tier could not be moved on at *any* placement.
   (Street on-route fired in synthetic tests: the mechanism
   worked where geometry and tier allowed.)

**Fix (commit 21b5381):** both halves, smallest size.
(a) The sweep's start is now **dealt**: a finite bag of
route-length fractions — eighths, `[0, .125, …, .875]` —
drawn in `dealNight`, face-up on the night card as
`sweep.startPx`; `simulateNight` and dealing.js's
`computeDigExposure` mirror both enter at
`startPx + speed × elapsed`. Pre-repair cards without
`startPx` read 0 — the old deal, kept honest. (Eighths, not
quarters: at quarter starts the loop's doorway placement
drew at most 2 in-radius ticks on any pass, the third
missing the window's edge by <2px at both ends.)
(b) `sweepDetectionPerHour` 3.2 → **5.6**, calibrated
against the sweep's 6-tick hour: per-tick exposure is
rate × visibility / 6; at 5.6 street crosses at 2 ticks in
radius (1.36), doorway at 3 (1.20), and a one-tick glance —
ten minutes inside the lamp — stays under for both (0.68 /
0.40). `docs/DIAL-SHEET.md` re-captured (dial_sheet 146/146).
Follow-up (commit 7895e26): the credits wall's sleep.js
sha256 re-captured from the signed manifest (credits 73/73).
No manual sentence: §THE NIGHT gets no "honest rarity" line,
because it wasn't honest — it was a defect.

**Proof** (sleep_test Wave-3 block, 59/59; probe re-run on the
same seed families): every dealt sweep carries a `startPx`
from the bag; a doorway sleeper dead-centre on the sweep's
path is moved on, the record naming route, hour and dealt
start; across 600 dealt nights at the loop's own placements —
**street@spawn0: 20 moved on, doorway@spawn1: 11** (probe
families; sleep_test's families read 22 and 9) — against 0 in
7,200+ before. Shelter/couch/squat controls stay **0** (the
rough-tiers law untouched), and digs still deal in kind
(doorway 166/600, street 132/600, squat 118/600 in the probe
run). Legitimate behaviour intact.

---

## GATES (as run, Mon 2026-11-23 ~11:56–12:05 PST)

- wave3_cast_stock_test: **40/40**
- sleep_test: **59/59** · dial_sheet: **146/146**
- population 34/34 · npc_routines 260 · witness OK · bar_crowds
  55 · zone_encounters 27 · dialogue_loop 25 · secret_loop 21 ·
  entities_update 12/12 · merch_zones 48/48 · dealing 47 ·
  dealing_crime 31 · dealing_supply 54 · credits 73/73
- Boot: **OK** after every unit.
- Acceptance pack (integration_acceptance): **10/10 PASS**
- Full gate (replay_regression, 105 suites): **104/105 suites,
  4850/4852 checks**. The one failing suite is
  integration_closure (19/21): its §4b witness-staging checks
  (`travelling=0`) fail **identically on the pre-wave tree**
  (commit 946de37, `git archive` comparison run at the same
  hour) — the Session Two F2 hour/cast fragility in that
  suite's own staging, **not a Wave-3 regression**. The same
  witness chain is proven green in this wave's suite against
  the dealt cast (Unit 1), which is the F2 diagnosis itself:
  the closure suite stages against the wall-clock hour's
  ambient cast. (One earlier full-gate run also failed the
  live-feed transit suite, 102/105; it passed on both re-runs
  — it reads the live TransLink repeater.)

## COMMITS

- `806c744` Unit 1 — stall crowds: witnessed serves made possible
- `7e55b09` Unit 2 — stall product stock: the data is the source of truth
- `8206528` Unit 3 — grandmother bodies + the bench-sight summons
- `21b5381` Unit 4 — the move-on repair
- `7895e26` Unit 4 follow-up — credits wall hash re-capture

All deliverables Ed25519-signed via `pl wsign` (manifest:
~/workspace/proof-ledger/signatures/manifest.jsonl).
