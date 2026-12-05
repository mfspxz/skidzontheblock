# A1 — BYSTANDER ANCHOR DIVERGENCE: DIAGNOSIS + FIX

**Lane:** A1 anchor diagnosis, 2026-11-24.
**Result: the stale anchor was in the jam economy, not the
census record. FIXED in-tree, TEST-VERIFIED. NOT deployed.**
**Verification boundary: TEST-VERIFIED (headless).**

## The divergence, as named

receipts/V13-INTEGRATION.md recorded: "The A1 bystander
anchor divergence (dealt ~200,629 vs the stall's ~153,310)".
Both numbers are real, and neither is an anchor:

- **200,629 px** is the distance from the wave3 test's
  stall literal `{ x: 4694, y: 2714 }` — the OLD 8 px/m
  frame's stall point, still hardcoded in
  tools/wave3_cast_stock_test.mjs at HEAD — to dealt
  buyer-1 at (153310, 137492):
  hypot(148616, 134778) = 200,629. The test-side literal
  is the cast lane's file (in flight this session,
  restating its expectations off the record; not touched
  by this lane, per brief).
- **153,310** is dealt buyer-1's x-coordinate — where the
  cast actually stands.

Underneath the test literal sat a real client-side
divergence of the same kind, measured this session
(harness: ~/workspace/skidz-a1-scratch/measure.mjs,
booting map.js + systems/economy.js + npc.js headless):

| anchor | point | source |
|---|---|---|
| census record stall | (153438, 137316) | client/data/npc-routines.json `stallCrowds[0].stall` — dealStallCrowds deals the bystanders around this |
| runtime jam stall | (153306.9, 137416.6) | systems/economy.js: Map.stallAnchor + STALL_X/Y_OFFSET |

**Distance: 165.2 px = 5.16 m.** The dealt cast stood
around one point; the stall the player serves at stood
5.16 m away from it. (receipts/WORLD-SCALE.md named the
mechanism in advance: "the economy lane's offsets are
px constants to restate in metres.")

## Which point is the true place

The encounter names **Pigeon Park — the dealing stall**
(the record's `place`), standing off the Carrall ×
Hastings crossing at the ground point map.js names
`Map.stallAnchor` (PIGEON_PARK_BASE: 11.25 m east,
10.625 m south of the crossing — itself already restated
in metres from the old 90/85 px).

**The record is the true converted coordinate; the jam
offsets were the stale ones.** Three independent proofs:

1. The record's `stallSource` documents its construction:
   the old shipped-map stall measured at (4694, 2714).
   The record is that point converted at the rescale
   (cff6297, "converted exactly").
2. Record − Map.stallAnchor = (+175.1, −134.6) px. The
   old stall offsets (44, −34) px × 4 = (+176, −136).
   Residual ≤ 1.4 px — lat/lon reprojection rounding.
3. The record's queue geometry (dx −128, dy +176,
   spacing 100) is economy.js's queue constants
   (−32, +44, 25) × 4, **exactly**. Two separate
   components matching the ×4 restatement cannot be
   coincidence: the record carries the converted
   geometry, economy.js kept the unconverted originals.

## The fix (smallest targeted change)

client/js/systems/economy.js only — the five standing-
geometry constants restated in metres off the world's
one scale (`Map.pixelsPerMeter`, the PIGEON_PARK_BASE
pattern), no second constant:

- STALL_X_OFFSET 44 px → round(5.5 m) = 176
- STALL_Y_OFFSET −34 px → round(−4.25 m) = −136
- QUEUE_X_OFFSET −32 px → round(−4 m) = −128
- QUEUE_Y_OFFSET 44 px → round(5.5 m) = 176
- QUEUE_SPACING 25 px → round(3.125 m) = 100

The constants are module-private (grep: no other file
references them); their only uses are the stall
construction and the queue standing points in the same
file.

## Proof (this session's runs, assembled tree)

- Harness assertions, after the fix: runtime stall =
  (153438.9, 137314.6) — **1.66 px (5 cm) from the record
  anchor** (the conversion's own rounding); stall stands
  at stallAnchor + (176, −136) exactly; every dealt
  bystander (5 bodies at 20:00) within the restated
  witness range of the fixed stall (max 656 px ≤
  260 × 4 = 1040 px); dealt queue geometry byte-identical
  to the jam's restated queue geometry.
- **wave3_cast_stock_test (the encounter's suite):
  40 checks, 0 failures** — run with the cast lane's
  in-flight restated test file, unmodified by this lane.
- boot_test: **BOOT OK**. economy_core 71/71 ·
  dealing 47/47 · dealing_crime 31/31 ·
  dealing_supply 54/54.

## Out-of-scope observations (not this lane's, not smoothed)

- witness_test: 50 checks, 2 failures (noise-radius
  perception). The suite never imports economy.js
  (import graph: governor/factions/bus/witness/stealth);
  witness.js and dials.js carry other lanes' uncommitted
  edits in this tree. Not caused by, and not fixable by,
  this change.
- integration_closure_test crashes at the start-screen
  dismissal (`root.setAttribute is not a function`,
  start-screen.js onDismiss, the suite's DOM stub).
  **Reproduced identically with HEAD's economy.js
  swapped in** — pre-existing, in the P0/start-screen
  lane's surface, not this change.

## Flagged remainder (same class, not an anchor)

STALL_INTERACT_RADIUS = 88 in the same file is an
old-frame px value (11 m at 8 px/m; 2.75 m now). It is a
gameplay radius, not standing geometry, and its authored
intent is not provable from the record — left untouched,
named here for the economy estate.
