# Receipt — PLAYTEST SESSION ZERO (Lane D, Wave 13, Unit 2)

Status: DONE — kit shakedown run against bundle v3,
findings log filled truthfully, stranger-impact list
appended to the exit sheet, committed, signed.

**SESSION ZERO, labelled everywhere it appears: a
facilitator dry run by the kit's author. NOT a stranger
session, NOT the exit playtest, no exit-gate claim.**
docs/PHASE0-EXIT-STATUS.md element 4 stands OPEN,
untouched.

## The run

- Artifact: dist/ at build **skidz-bundle-v3-8ae4ec15a878**
  (receipts/BUNDLE-REFRESH3-laneA.md).
- Conditions: the kit's run sheet followed with two
  named deviations, recorded on the findings log
  itself — D1: headless Node harness (the bundle_test
  stub surface + a recording canvas ctx + synthetic
  keyboard dispatched through the loop's own key
  handlers) instead of a clean physical machine and a
  human; D2: the bundle_test fetch gate instead of an
  OS-level networking toggle (every external attempt
  blocked and logged; the real stack saw 127.0.0.1
  only). Observation surfaces: `V1.getDebugState()`,
  `window.__eastVanGame` (the game's own account and
  stain store), and the HUD text the canvas draws.
- Two runs of the same driver. Run 1 completed but its
  output was truncated by the driver's own reporting
  pipe (and its death detection keyed on observed
  health only, which respawn-in-the-same-frame defeats);
  the driver was fixed (account death counter; output
  to file) and **run 2 is the recorded session, in
  full**. Run 1's one divergent observation is carried
  as finding F7, not smoothed over.
- Run 2 totals: ≈12,400 frames pumped, 1.26 wall-clock
  minutes, zero throws, zero server 404s.

## What the loop allowed, task by task

- **T1 EARN — REACHED (jam loop only).** Cash $40 → dig
  the phone spot by spawn (Space) → phone 1 → Mira
  (Space) → "Mira bought the phone for $10" → cash $50.
  Steering legs: 19 and 13 frames. The Phase 0 earn
  loops are not in the shipped loop (F3).
- **T2 READ YOURSELF — BLOCKED.** HUD draws CASH $50,
  GLOBAL REP 0, HEALTH/SANITY/SLEEP/BATTERY, DAY 1
  07:00; shown cash equalled the loop's cash state.
  No governor is booted in the shipped main.js and no
  receipts exist in the loop, so the ◆ gate's
  comparison (shown == governor receipts) cannot be
  made. Blocker: exit sheet element #2 (governor boot
  + HUD status view).
- **T3 SLEEP — BLOCKED.** 600 idle frames: sleep stat
  100 → 100, hour 7, day 1, no sleep surface. Blocker:
  element #2 (sleep trigger + spots + dawn).
- **T4 THE NIGHT — BLOCKED.** No night can occur; the
  ◆ gate is unattemptable. Blocker: element #2.
- **T5 DIE AND RETURN — REACHED mechanically; the
  card's pass condition BLOCKED.** 3,600 frames standing
  on the Hastings road: no observed bus damage (health
  100 at all 12 samples). Puddle oscillation: 4/hit,
  health 100 → 12 → death (account deaths 0 → 1). Stain
  `s_43b0caa1` written at (1337.0, 2679.4), zone `core`,
  replayRef `r_27deed09`, before respawn at spawn with
  health 100. Carry-over happened in module state only
  (rep 0, locker 4 empty slots, deaths 1) — no
  player-facing surface, no receipts. And the respawn
  silently took $10 (cash $50 → $40; the jam penalty,
  `Math.min(10, cash)` in v1.js) — logged as F4, a
  chance-doctrine blocker in its own right.
- **T6 THE HAUNT — BLOCKED for the card as written;
  module chain exercised.** The loop's own stain store
  lists the T5 stain; playback constructs from the
  bundle's stain.js over the loop's storage
  (replayRef `r_27deed09`). The find-it/watch-it/
  recognise-it test is a canvas moment a headless run
  cannot exercise, and nothing in the loop points a
  returning player at their stain (F5).
- **T7 FREE PLAY — data recorded.** The facilitator's
  retelling stands in the findings log, labelled as a
  facilitator's.

## Network (the kit's §1 table)

6 fetch attempts in run 2: Open-Meteo ×1 blocked →
OFFLINE MODEL (labelled); repeater /v1/vehicles ×4
blocked → "SIMULATED TRANSIT — repeater: unreachable"
(labelled, all run); the bundle's own
data/rag/issue-001.json served locally (200). No
unlabelled reach. The transit client's retries over a
long session are kit finding K9.

## Deliverables

- **docs/playtest-kit/SESSION-ZERO-FINDINGS.md** — the
  kit's FINDINGS-LOG form filled for SESSION ZERO:
  session table with deviations D1/D2 named, task
  table with a BLOCKED verdict state the kit doesn't
  have (K3), T5/T6 in detail, quote slots standing
  empty by design (K8), network + crash tables,
  findings F1–F7 (3 blockers: the missing night, the
  unholdable T2 gate, the silent $10), **kit friction
  K1–K9** (no launch path; no "it plays" criterion; no
  BLOCKED state; build-id location unstated; no
  sanctioned dry-run networking equivalent; T2
  unscorable from the kit; T5 timing uncalibrated; no
  dry-run fill conventions; retry-counting unstated),
  the facilitator's T7 retelling, and an explicit
  no-gate-verdict close.
- **docs/PHASE0-EXIT-STATUS.md** — a dated Session Zero
  note appended: the ranked stranger-impact list
  (night missing → standing unverifiable → earning
  teaches the wrong game → death's cost untraceable →
  haunt unpointed → what holds, holds), each item tied
  to element #2 (or #3 for what holds). No element's
  state was changed by the note; element 4 stands OPEN.

## Verification

- The run itself is the evidence; its full machine
  record (run 2) is summarised above and transcribed
  into the findings log without rounding: cash $40 →
  $50 → $40, health trail as tabled, stain id and
  position, attempt counts.
- `node tools/boot_test.mjs` at wave end — BOOT OK
  (180 frames, zero throws). [Run for this receipt.]

## Files

- docs/playtest-kit/SESSION-ZERO-FINDINGS.md (new)
- docs/PHASE0-EXIT-STATUS.md (Session Zero note appended)
- receipts/SESSION-ZERO-laneD.md (this file)
