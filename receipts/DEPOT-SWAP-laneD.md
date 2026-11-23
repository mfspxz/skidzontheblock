# RECEIPT — DEPOT SWAP PROOF: WO-007 loop × U-016 core (Lane D, Wave 2)

Date: 2026-11-23 · Builder: Lane D subagent · Status: DONE

Unit 1 of Lane D Wave 2. Proves the coordinator's integration
pass can rebind the WO-007 depot loop from Lane C's placeholder
to the U-016 accounting core with zero behaviour change.
jobs.js was read READ-ONLY; nothing in client/js was edited.

## Built

- `tools/depot_swap_test.mjs` (new) — composes the WO-007 depot
  loop's exact call pattern (fixture street graph, seeded rng,
  `startDepotRun` → pump → receipt, the same pattern as
  tools/jobs_test.mjs) against `client/js/depot.js` and a REAL
  `client/js/systems/governor.js`. **36 checks, ALL PASS.**

## What is proven

1. **Identical payouts.** `depotPayoutPlaceholder` (jobs.js) and
   `depotPayout` (depot.js) agree cent-for-cent on all four
   locked vectors (1000¢→690/210/100, 333¢→229/69/35,
   600¢→414/126/60, 10000¢→6900/2100/1000), on 500 random
   grosses, and `is_simulated` is true on both. Dial parity is
   asserted across the boundary: container rate 10¢,
   rejectReviewFrac 0.20, split 6900/2100 bp.
2. **Loop run ↔ core ledger.** A paid loop run (seed 31, 5%
   rejects) and a review loop run (seed 37, 30% rejects) were
   re-run through `createDepotLedger().recordRun` on the loop
   receipt's own counted numbers, under the loop's own jobId:
   identical accepted/gross, identical split, identical
   status, identical paid/held cents. The core book verifies
   under the governor's own `auditChain`.
3. **Governor-transition parity through a real governor.** The
   core's `governorTransitionFor(runId)` and the loop receipt's
   `governorTransition` carry the identical payload —
   type `cash-handled`, same amount, same source
   (`depot-payout`), same jobId. Proposed into two fresh real
   governors, both fold to the identical cash-handled total
   (the loop's paid cents, to the cent). Envelope note, stated
   plainly: the loop wraps the payload as
   `{ type, data: { amount, source, jobId } }`; the core emits
   it flat as `{ type, amount, source, jobId }` — the exact
   shape `governor.propose` consumes verbatim. The payload is
   identical; only the wrapping differs, and the core's is the
   governor-ready one.
4. **Review-hold at the boundary, both sides.** Core count:
   exactly 20% rejects is NOT review (rule is over, not at);
   21% is. The test scanned real loop runs at the dial's own
   0.20 until it found one counted at exactly 20% and one just
   over: the loop pays the first and holds the second, and the
   core pays/holds the identical cents on the identical counts.
   Held money emits NO governor transition on either side (loop
   receipt carries none and its cash-handled total stays 0;
   core `governorTransitionFor` returns null). A core
   `resolveReview(..., 'released')` then pays exactly the share
   the loop held, and a real governor folds it to the cent.

## The exact one-call rebind (for the coordinator's integration pass)

In `client/js/jobs.js`, the depot loop's count dwell `onDone`
holds the placeholder's ONLY call site:

```js
const split = depotPayoutPlaceholder(grossCents, dials);
```

Rebind = change that one call to the core, and the import:

```js
import { depotPayout } from './depot.js';
const split = depotPayout(grossCents);
```

`depotPayout` defaults to `DEPOT_DIALS`, whose rate/review/split
values this test proves identical to the loop's dials, and its
return shape `{ customer, driver, house, is_simulated }` is the
shape the loop already consumes — no other line in the loop
changes. (`depotPayoutPlaceholder` and its header note can then
be deleted; the fuller adoption — `recordRun` per run so the
depot book itself chains — is a separate integration step this
proof also covers: parity for it is proven in §2/§4 above.)

## The placeholder's two flagged decisions — both PRESERVED

From receipts/WO-007-laneC.md, the two decisions Lane C flagged
for U-016:

1. **Driver-share crediting — PRESERVED.** The character who ran
   the route is credited the DRIVER share (21%). The core pays
   exactly that: `recordRun` sets `paidCents = split.driver` on
   paid runs, holds `split.driver` under review, and
   `governorTransitionFor` / review-release carry the driver
   share. The full split stays on every receipt, so re-deciding
   still costs no archaeology.
2. **Basis-point math — PRESERVED.** Shares are computed in
   integer basis points (customer/driver floor at 6900/2100 bp,
   house takes the remainder). The placeholder reached the same
   arithmetic by converting its fraction dials with
   `Math.round(frac * 10000)`; the core carries the bp dials
   natively. No float ever touches the money on either side —
   which is why 600¢ pays 414, not 413.

Neither decision needed re-deciding: the core was built to the
placeholder's flagged terms, and this test is the proof they
match in code, not just in prose.

## Regression

`node tools/boot_test.mjs` → BOOT OK after this unit (run with
the wave's final sweep; see receipts/WO-X03-laneD.md for the
full manifest table). No client/js file was touched, so the
loop's own suites are unaffected by construction; jobs_test and
depot_test both run inside the WO-X03 harness manifest.

## Gates

G1: no invariant touched (offline, single-player, is_simulated
everywhere). G2: zero polling, zero timers — the test pumps the
loop's own `update(dt)`. G3: every number asserted here is a
dial on one side or the other; parity is checked, not assumed.
G4: code + tests here; the manual section is unaffected (the
§JOBS depot paragraph in receipts/WO-007-laneC.md describes the
behaviour this proof shows does not change).

Signed: tools/depot_swap_test.mjs (pl wsign, key d452a6b7…).
Commit: e2fd37f.
