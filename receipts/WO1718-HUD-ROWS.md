# WO-17 HUD + WO-18 RIDE PARKING — RECEIPT (written after the fact)

Work orders: docs/WORK-ORDER-WORLD-EXPANSION.md WO-17 ("HUD: unfuck
the status bars") and WO-18 ("Kill the sprite-sheet rows").

**This receipt was NOT written by the lane.** The work shipped in
Nov 2026 and was coordinator-verified at v13 integration
(receipts/V13-INTEGRATION.md names this file as owed by the WO-18
lane). It is written now, 2026-11-24, from the git evidence and a
fresh suite re-run — not from the lane's own notes, which don't
exist. Anything the evidence doesn't carry is marked as such.

Verification boundary: **TEST-VERIFIED** at the v13 frame (below).
The WO-17 acceptance bar — a stranger reading the HUD in the First
Fifteen session — is a human playtest verdict and remains
**UNPLAYED/UNPROVEN**; no suite result here substitutes for it.

## WO-18 — dealt ride parking (commit 5e296f8)

Commit `5e296f8a292539f1c9af9b330475ccc35ffafc07` — "WO-18: kill the
sprite-sheet rows — dealt ride parking on block frontages"
(2026-11-24 01:17 UTC).

Before: pickable rides stood in one straight row west of spawn, same
baseline, 40 px apart, colours cycling — a showroom line.

After (per the commit, files `client/js/v1-entities.js`,
`client/js/v1.js`, proof `tools/ride_parking_test.mjs`):
- Placement dealt onto block-edge lock-up anchors ≥170 px apart.
- Ones and twos only; a pair never shares pose family or colour;
  no two rides within 130 px share a colour.
- Every ride leans at a dealt angle off its frontage and clears
  building footprints; parked glyphs draw at their angle.
- Proof at commit time: ride_parking_test **149/149** (old frame).

Park Send Wreck tie-in: this dealt placement is the first in-game
surface of the pw-grid placement pattern (see
docs/FIND-PERCYPHON-PARKSEND.md).

## WO-17 — HUD layout (the "HUD half")

The lane brief cited a commit `b9b1457b` for the HUD half.
**That hash does not resolve in this repo** (`git cat-file`:
not a valid object name; no file in the tree cites it). Stated
plainly rather than repeated as fact.

What the evidence does show: the HUD rework was held uncommitted
in the working tree and landed inside the v13 integration —
`client/js/ui.js` reworked in `2f5f5cf` ("v13 integration: the
assembled life-size tree") and its proof suite
`tools/hud_layout_test.mjs` (189 lines) committed in `99127c8`.
The integration gate recorded **hud_layout 1269/1269** on the
assembled tree (receipts/V13-INTEGRATION.md). Which individual
edits were the WO-17 lane's versus the integration lane's cannot
be separated from the record — **UNKNOWN**, not reconstructed here.

## Fresh re-run, 2026-11-24, HEAD 1c49aa6 (v13 frame, 32 px/m)

Run by the receipt writer, this session:

- `tools/hud_layout_test.mjs` — **1269 checks, ALL PASS.**
- `tools/ride_parking_test.mjs` — **149 checks, 1 FAILURE:**
  "skateboard: not inside a building footprint." This is the same
  single failure named in receipts/V13-INTEGRATION.md (owner:
  WO-18 lane); it appeared with the world-scale conversion — at
  the WO-18 commit's own frame the suite was 149/149. **The defect
  is open, not fixed by this receipt.**
- `tools/boot_test.mjs` — **BOOT OK** (180 frames, no throw).

## State of the work orders

- WO-18: shipped and live since bundle v13; one open test failure
  (skateboard footprint, above) — remainder, owner WO-18/rides.
- WO-17: HUD layout shipped and suite-green; the work order's own
  acceptance (stranger HUD comprehension, First Fifteen) is still
  owed by the playtest programme.
