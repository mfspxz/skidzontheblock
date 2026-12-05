# Receipt — INTEGRATION ACCEPTANCE PACK (Lane D, Wave 19, Unit 1)

Status: DONE — tools/integration_acceptance.mjs built
and run against the tree as it stands (HEAD ed5b6fb
plus the integration streams' landed chunks). The
pack changes no product code and no existing suite.
Standing result: **8/10 items PASS.** The two reds
are the integration pass's own remaining defects,
each with its mechanism named below — the pack's
honesty against today's tree is the deliverable.

## The pack

One runner, three parts: (1) the five suites as
subprocesses, read by their own summary lines —
entities_update (expect 12/12), stale_traffic
(10/10), full_life (46/46), full_life_live (119/119),
boot (BOOT OK); (2) the Session Zero F-probes scripted
against the shipped loop itself — main.js imported
headlessly on the bundle_test surface, extended with
a recording canvas ctx (the HUD read off the glass),
registered input handlers (synthetic keys through the
loop's own handlers, the Session Zero method), and a
controllable Date.now, because systems/day.js binds
the game day to the real Vancouver wall clock
(07:00→07:00): the probe finds its scripted morning
with the game's own vancouverNow() and walks the loop
across the break; (3) perf_composed against the PERF5
baseline (1.241 ms dry): the delta is printed, the
gate is the 16.70 ms frame budget (PERF5's own runs
ranged 0.494–1.770 ms on identical code — a baseline
delta cannot be a gate at these loads).

## Today's table (run 2, host load ~9.7 at start)

| Item | Result | Numbers |
|---|---|---|
| (a) entities_update | PASS | 12/12, exit 0 |
| (b) stale_traffic | PASS | 10/10, exit 0 |
| (c) full_life | PASS | 46/46, ALL PASS |
| (d) full_life_live | PASS | 119/119, ALL PASS |
| (e) boot | PASS | BOOT OK, 180 frames |
| (f1) F-NIGHT | PASS | day 2026-11-22 → 2026-11-23; exactly 1 settlement for the ended night; dawn ledger 0 → 1; game.lastSettlement set (night=2026-11-22) |
| (f2) F-HUD | PASS | scripted errand through the loop (J → jobs → collectJobReceipts → governor): shown "T0 · REP 0 · HANDLED 360¢ · PURSE 360¢" == governor fold rep 0 / handled 360¢ / purse 360¢ |
| (f3) F-SKIM | **FAIL** | unexplained **−500¢** (below) |
| (f4) F-HAUNT | **FAIL** | pointer never drawn (below) |
| (g) perf_composed | PASS | dry 1.139 ms (−8.2% vs baseline) in run 1; 2.495 ms (+101.0%) in run 2 at load 6.3 — both far under the 16.70 ms budget; rain 1.286 / 2.541 ms |

## The two reds, with mechanisms

**F-SKIM (Session Zero F4 — still standing).** The
death's accounting, decomposed by the probe: total
Δ −860¢ = character purse −360¢ (360 → 0: applyDeath's
own purse-zeroing, stain.js — the mortal purse dies
with the character, explained) + jam purse −500¢
($5 → $0). The governor's cash record across ALL
chains (account + life + archived — the earn receipt
archived whole at startLife, Δ 0) explains none of
the jam purse's loss. The −500¢ is exactly
`Math.min(10, state.cash)` at v1.js's respawn()
(lines 410–412): the jam respawn penalty, still in
the integrated tree. main.js's handleDeath comment
names this line as the cross-call Stream 2 was to
remove; INTEGRATION-S2's three chunks (entities,
stale traffic, population) did not touch it. It is
journaled by the jam loop ("Sidewalk service
charge") but it is not a governor transition and
not applyDeath — an unreceipted cash loss inside
the death system, Session Zero's F4 verbatim,
sized by the purse at hand ($5 here; $10 on a full
purse). Fix owner: the integration pass (v1.js).

**F-HAUNT (Session Zero F5 — the pointer half).**
The machinery is wired: the stain is written
(s_0c02bab9) and listed (game.stainList contains
it). The pointer is not: handleDeath sets it via
UI.showPrompt at main.js:595–598 — inside V1.update's
death check (v1.js:136) — and v1.js:139 runs
`UI.showPrompt(currentPrompt())` later in the SAME
step, overwriting the pointer before the first draw
that could show it. The probe sampled 13,780 drawn
texts after the death: the pointer text in none of
them. A returning player is still not pointed at
their stain — not for absence of the pointer code,
but because the jam loop's per-step prompt owns the
surface. Fix owner: the integration pass (the
per-step overwrite and the death pointer need one
prompt discipline).

## Observations recorded, not adjudicated

- The pre-death jam purse was $5 of the $40 start:
  during the long scripted earn (thousands of
  frames standing at spawn) the jam loop's ambient
  entity economy (v1-entities changeCash traffic —
  finds, digs, purchases) moved it −$35 net, and
  survival/jam hazards took health 100 → 34 over
  the same window. The probe's verdicts are
  delta-based and do not depend on starting values;
  the ambient rates are the jam loop's own, flagged
  here for whoever balances the integrated loop.
- Perf variance across the pack's two runs
  (1.139 → 2.495 ms dry) tracks host load on this
  shared box; both runs sit at ≤15% of the frame
  budget. The composed frame is not a perf risk
  to the integration pass at these numbers.

## Verification boundary

One pack run in full per harness revision (two runs
total; the table above is the second, whose only
code difference from the first is the probe's own
accounting). The F-probes drive the real loop —
real governor, real jobs, real death path (health
set to 0; the puddle fallback stands behind it) —
headless, so everything a human would *see* is
asserted from the canvas text the loop draws, the
Session Zero standard. When the two fixes land,
this pack is the single run that proves it:
expect 10/10.

## Files

- tools/integration_acceptance.mjs (new)
- receipts/INT-ACCEPTANCE-PACK-laneD.md (this file)
