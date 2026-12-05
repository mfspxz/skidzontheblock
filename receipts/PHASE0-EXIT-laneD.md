# Receipt — PHASE 0 EXIT STATUS (Lane D, Wave 12, Unit 2)

Status: DONE — docs/PHASE0-EXIT-STATUS.md written,
committed, signed.

## What was built

The principal's ship-call sheet: the Phase 0 exit gate
(dev plan, Phase 0 header + WO-011 acceptance, quoted
verbatim) decomposed into 11 checkable elements, each
with a state from the brief's vocabulary (PROVEN /
BUILT-UNWIRED / PRINCIPAL-GATE / OPEN), the evidence
pointer (receipt + suite + commit) or the named owner
of the gap:

1. Full life at module level — PROVEN (full_life 46/46,
   full_life_live 119/119, regression gate 54/54 /
   2,795/2,795).
2. Full life wired in the shipped loop — BUILT-UNWIRED.
   Wired: death→stain (3569b65), transit (621c7a6),
   weather (8ca69dd). Unwired, each from its owning
   receipt's wiring notes: sleep trigger + dawn
   consumption, governor boot/HUD, the six Phase 1
   service clients, zone feed/spawner/encounters,
   transition A/V, the depot rebind, SW registration,
   resumeFromMs, bus emissions, manuals shelf, bar-crowd
   hookup, STALE-traffic call. Bounded independently by
   the WO-X07 press-kit audit (7 claims cut against the
   live loop). Owner: the coordinator's integration
   pass, in flight.
3. Offline bundle for the current tree — OPEN. Last
   verified bundle is v2 (4e4d80e; 1,522 files /
   113,252,456 B; bundle_test 40/40); client commits
   since (zone frame, U-033/034/035/036/038, WO-106/107,
   SPEND, manual snapshots) are not in it. On-disk dist/
   at writing: 1,526 files / 113,399,382 B, matching no
   verified manifest; bundle_test modified in tree —
   refresh v3 is Lane A's in-flight work.
4. Stranger playtest — OPEN (no session receipt exists;
   depends on 2 and 3, in that order).
5. Playtest kit — PROVEN ready (fa94d94).
6. Press kit — BUILT, drafts only (3c45f4d); a claims
   re-audit after integration is flagged as judgement
   following the audit's own method.
7. Itch publish — PRINCIPAL-GATE (WO-011: "the
   principal plays it before it ships").
8. LICENSE — PRINCIPAL-GATE (no LICENSE* at repo root,
   confirmed at writing; WO-X07 finding).
9. TRANSLINK_API_KEY — PRINCIPAL-GATE, non-blocking on
   WO-003's own acceptance text (sim + honest label is
   the specified fallback). Live check at writing:
   repeater /health answers key_configured:false,
   /v1/vehicles answers key_not_configured. Mechanism
   proven (TRANSIT-LIVE 28/28 + the dwell fix).
10. WO-109 first issue — PRINCIPAL-GATE (WO-105: the
    real issue-001 was filed by a test identity only).
11. Play-state perf run — OPEN (PERF2's scope note:
    boot/menu only; the run is the integration pass's
    named owe).

## Method / honesty notes

- Two claims rest on checks run at writing rather than
  on receipts, and the sheet says so in place: the
  jobs.js `depotPayout(` grep (0 hits) and the
  main.js/index.html `serviceWorker` grep (0 hits),
  both dated 2026-11-23; and the repeater live check.
- Two statements are flagged JUDGEMENT in the sheet:
  the playtest's dependency order (why it is not
  scheduled against the current tree) and the press-kit
  re-audit. No other claim in the sheet is judgement;
  the rest trace to the receipts named beside them.
- No new claims about the loop: the sheet asserts
  nothing about loop behaviour that the harness
  receipts (module level) and the wiring receipts /
  WO-X07 audit (loop level) do not carry separately,
  and it keeps those two levels distinct throughout —
  that distinction is the sheet's central point.

## Note on Unit 1's commit

MANUAL v2.1's four files were swept into a coordinator
queue commit during an index.lock contention window
(the factory's known git-crossing pattern); the content
is verified in HEAD (git show HEAD: manual carries the
v2.1 sections; manuals_test 300/300 was re-confirmed
from the committed tree in this unit's verification).
The v2.1 receipt's "committed" stands; the carrying
commit message is the coordinator's, not the unit's.

## Verification

- `node tools/boot_test.mjs` — BOOT OK (180 frames,
  zero throws), run after this unit's work.
- `node tools/manuals_test.mjs` — 300 checks, ALL PASS
  (from the committed Unit 1 tree).
- Every receipt, suite count and commit cited in the
  sheet was read or run in this session (dev plan gate
  text, FACTORY-QUEUE.md, the WO-011-harness /
  FULL-LIFE-LIVE / REGRESSION-REFRESH / BUNDLE-REFRESH2
  / WO-X07 / U-018 / DEPOT-SWAP / TRANSIT-LIVE /
  WO-105 receipts via the queue's verified summaries
  and the receipts themselves, SESSION-VERDICT.md).

## Files

- docs/PHASE0-EXIT-STATUS.md (new)
- receipts/PHASE0-EXIT-laneD.md (this file)
