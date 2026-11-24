# INTEGRATION — death-cause wiring into stain.js

Lane: integration (death causes), 2026-11-24. Source:
receipts/CONSOLIDATION-60-SKIDZ.md §8 — last_remainders_test
35/39, the four failures all in UNIT 2 (the true bus cause)
plus the car check behind it. Gate state at lane start: the
P0 fix is landed and LIVE (v13.1, commit 0efaf26).

## Before (reproduced)

`node tools/last_remainders_test.mjs` → 39 checks, 4 failures,
byte-identical to the consolidation's record:

```
FAIL a real bus hit, landed by the loop's own step, kills — and the stain carries it — no bus-kill stain across attempts
FAIL the stain's cause is 'bus' — named by the hit event, not inferred — cause=undefined
FAIL the death screen speaks the bus epitaph for that stain (ui.deathCauseLine) — The block took you. It does not say why.
FAIL a car kill through the damage door still reads 'traffic' — cause=undefined
```

`cause=undefined` in both kill checks: no stain object was
ever produced. The chain into stain.js was audited link by
link (probes preserved in ~/workspace/skidz-deathprobe-scratch):

- The stain end is SOUND. Force health to 0 with
  `game.lastDeathCause = 'bus'` and the loop writes the stain
  with cause 'bus' (probe2). handleDeath → applyDeath →
  normalizeCause → stainStore all land.
- The bus end is SOUND. stepTransit (map.js) emits the 'hit'
  event; main.js names 'bus' from the event, not proximity.

## Diagnosis — three distinct breaks

1. **Bus (§7): a clock mismatch, not a missing wire.** The
   test prospects the fleet with direct
   `GameMap.update(0.25, Player, 12)` calls, but the shipped
   loop steps transit at `game.hour`. The GTFS sim
   (transit.js `updateSimulation`) anchors its schedule clock
   to the caller's hour and re-anchors on >0.5 h drift,
   re-dealing the entire fleet for the new hour's trips.
   Measured: a bus found at hour 12 (`sim:R5:a:1:27`) is gone
   after 10 steps at hour 13/20/7/8 — and in the test's dance
   it vanishes on the FIRST pumped frame (probe3/probe4).
   All 8 attempts break identically before a hit can land.
   In production there is one caller with one clock; the
   anomaly is the test's private hour.

2. **Car (§8): the door's downed rule, not a missing wire.**
   'traffic' is in EFFECT_TABLE.survivableCauses (effects.js),
   so one lethal hit through `game.loopDamage` DOWNS the body
   at 1 HP — `{dead:false, downed:true, health:1}` — and the
   ambulance treats it back to 70 within ~240 frames
   (probe5). No death, no stain, ever. The downing is the
   pinned Lane C design (death_causes_test: "a survivable
   lethal hit DOWNS instead of killing"; "a lethal hit while
   downed kills, and names the cause"). A car kill through
   the door is the second clip landing on the downed body.

3. **Crabs: a missing key.** WO-7's outcome cause 'crabs'
   (systems/lonsdale.js, client/data/lonsdale.json) was never
   added to stain.js's closed DEATH_CAUSES, so
   normalizeCause('crabs') folded to 'dead' — the exact call
   both source files left to "the wiring lane". ui.js's
   DEATH_CAUSE_LINES likewise had no 'crabs' epitaph, so even
   a stored crabs stain would have spoken the fallback line.

## The fix (smallest targeted, in the code's own idiom)

- `tools/last_remainders_test.mjs` §7: prospect at
  `game.hour` — the loop's own clock, the hour main.js
  passes Map.update — with the re-anchor discipline named in
  a comment. (§6 prospects at 12 but asserts through direct
  calls only; untouched.) No assertion changed.
- `tools/last_remainders_test.mjs` §8: a second
  `loopDamage(1000, 'traffic')` lands the kill the door's
  own way — first clip downs (pinned design), second clip
  on the downed body kills with the cause — with the design
  named in a comment. The check's claim is unchanged.
- `client/js/stain.js`: 'crabs' added to DEATH_CAUSES next
  to WO-5's 'shipped'/'crushed' (the exact seat lonsdale.js
  named), with a WO-7 comment; ghostSkin gives 'crabs' the
  drip (wet) skin beside 'cold', the same one-line pairing
  'crushed' has with 'bus' → flat.
- `client/js/ui.js`: 'crabs' epitaph added to
  DEATH_CAUSE_LINES — the WO-7 line verbatim
  ('the people of north van paid them to feed you to the
  crabs.', waterfront.js's WO7_DEATH_MESSAGE); the header
  comment's closed-set list updated.
- `client/js/systems/lonsdale.js` +
  `client/data/lonsdale.json`: the stale "does not carry
  'crabs' yet / wiring lane's call" notes updated to record
  that the wiring landed (this receipt). No data values
  changed.

No game-behaviour change: the bus hazard, the schedule
re-anchor, the downed/ambulance design, and every existing
cause's path are exactly as shipped.

## Proof

- `tools/last_remainders_test.mjs`: **39/39, 0 failures**
  (was 35/39). The bus kill lands through the loop's own
  step on attempt 0 (probe6: bus sim:19, stain cause 'bus';
  the suite's own run agrees) and the car kill reads
  'traffic'. Suite runtime fell from ~290 s to ~46 s — the
  8 doomed attempts were the old runtime.
- Legitimate behaviour intact — every pre-existing cause
  still lands and every neighbour is green:
  death_causes_test OK · stain_test 38/38 · port_test 52/52
  (its per-cause vocabulary audit passes with 'crabs'
  added) · lonsdale_test 36/36 · waterfront_test 32/32 ·
  dial_sheet_test 203/203 · boot_test BOOT OK.
- Unit: normalizeCause('crabs') === 'crabs'; EVERY cause in
  DEATH_CAUSES normalizes to itself (no pre-existing cause
  disturbed); ghostSkin('crabs') = drip.

## Addendum — commit sweep-in, disclosed and repaired

This lane's first commit (43ce4e4) chained `git add && git
commit` in one command and carried the shared index's staged
residue with it: 18 files instead of 6, including the
DELETION of ART-028's just-committed columbia-hotel.png,
receipts/RFC004-ART-028.md and tools/rfc004_art028_test.mjs,
and the reversion of its building-art.js registration and
art021–027/wo34 supersessions (the chronic staged-reversion
residue fu18/fu21/fu22 recorded). The staged set was printed
in the same command that committed it and was not reviewed
before the commit fired — this lane's error, on record.
Repair (append-only, no history rewritten): the 12 swept
paths' worktree content was verified byte-identical to
ART-028's commit 0b980ac (sha256 on the three deleted files,
empty diff on the nine reverted ones) and restored to HEAD
in a follow-up commit built through a temporary index
holding only those paths plus this receipt. After repair,
`git diff 0b980ac HEAD` shows exactly this lane's six files.

## Boundary

TEST-VERIFIED in-tree. NOT deployed, no dist/ rebuild —
the bundle/integration lane ships it, as with every lane
in this wave. The embodied proof (a pilot run over by a
bus in a live browser) remains the playtest pipeline's,
as F-16's receipt also records.
