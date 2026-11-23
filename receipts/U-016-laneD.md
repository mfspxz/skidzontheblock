# RECEIPT — U-016 DEPOT SIM (Lane D)

Date: 2026-11-23 · Builder: Lane D subagent (re-dispatched under
Zack's standing execution order, ledger 17579) · Status: DONE
Commit: ceaf59f

## Built

- `client/js/depot.js` (new) — the real depot accounting core
  that Lane C's WO-007 placeholder (`depotPayoutPlaceholder` in
  jobs.js) was explicitly bound against. Where the placeholder
  was one pure split function, the core is the ledger behind it:
  - `depotPayout(grossCents)` — the LOCKED split in basis
    points (integer math; 0.69 has no exact float form and
    float math pays 413¢ on the locked 600¢ vector).
    Customer/driver floor, house takes the remainder, split
    always sums to the gross. `is_simulated: true` always.
  - `countHaul({containers, rejects})` — rejects off first,
    gross = accepted × rate dial, review reads the counted
    reject share. Arithmetic on counted inputs; no rolls.
  - `createDepotLedger()` — every run is a hash-chained
    receipt in the governor's exact receipt shape (scope
    'depot'), so the book verifies with the governor's own
    `auditChain` (imported, not reimplemented). Paid runs
    carry the driver share as paid; runs over the 20% reject
    dial are `review`: driver share HELD, no payout, no
    governor transition. `resolveReview(runId, {outcome})`
    settles a held run exactly once — 'released' pays the
    held share and its receipt carries the governor
    transition; 'forfeited' moves the held share to the
    house. `governorTransitionFor(runId)` emits the
    `{type:'cash-handled', amount, source:'depot-payout',
    jobId}` transition in the shape governor.propose()
    actually consumes. `totals()` folds everything from
    receipts on read.
  - Earning side (the decision Lane C flagged for this
    core): the character who ran the route is credited the
    DRIVER share — the placeholder's decision, kept. The
    full split is on every receipt either way.
  - All numbers in the exported `DEPOT_DIALS` (G3).

## FLAGGED — split discrepancy (recorded, NOT changed)

The in-game split is the dev plan's LOCKED 69/21/10, per the
work order. The live VanCan split on record (MEMORY.md,
2026-10-26, live at the real launch) is **69/26/5** —
customer/driver/Canswer. The sim and the real business do
not match. The vectors were not changed here; reconciling
them is the principal's call.

## Acceptance — proven headless

`node tools/depot_test.mjs` → **33 checks, ALL PASS**:
- Locked vectors verbatim: 1000¢→690/210/100, 333¢→229/69/35,
  600¢→414/126/60, 10000¢→6900/2100/1000; split sums to the
  gross for 500 random grosses; every payout is_simulated.
- Count: rejects off first; exactly 20% rejects is NOT
  review (rule is over, not at); 21% is.
- Paid run: gross 1000¢, driver paid 210¢, totals fold.
- Review run (30% rejects): held 147¢ of 700¢ gross, NO
  governor transition while held; release pays 147¢ with
  its transition; a run resolves exactly once; forfeit
  moves the held share to the house.
- Refusals: duplicate runId, rejects over the haul,
  unknown run.
- The book verifies under the governor's `auditChain`; a
  tampered copy fails its seal; the emitted transition
  moves a real governor's cash-handled total by +210¢.

`node tools/boot_test.mjs` → BOOT OK, 180 frames, zero throws.

## Wiring notes (for the jobs.js / main.js owners — NOT done
here; jobs.js is Lane C's file)

1. Rebind: jobs.js's depot loop swaps its one
   `depotPayoutPlaceholder(grossCents, dials)` call for the
   ledger flow — `recordRun({runId: job.id, containers,
   rejects, characterId})` at the count dwell, credit the
   character from the receipt's paidCents, and propose
   `governorTransitionFor(job.id)` to the governor (replaces
   the hand-built transition in the job receipt).
2. Review runs: the held share sits in the depot book until
   the world resolves it — `resolveReview` is the only door,
   and a dawn settlement (U-011) reads held totals from the
   book's receipts.

## G4 manual section (draft — for the docs/manual owner)

SKIDZ MANUAL §THE DEPOT: The depot counts what you haul and
pays on ITS count, never yours. Rejects come off first; the
rest pays ten cents a container, split 69/21/10 — most of it
goes back to the people who filled the bags, your share is
the 21, the house keeps the remainder, and every cent of it
is written in the depot's book where anyone can check the
seals. Bring a dirty load — more than a fifth rejects — and
your share is held under review: nothing pays, nothing
counts, until the review clears or the house keeps it. The
depot's math never lies and never rounds in your favour.
ELI25: the depot is a scale, a ledger, and a judge, and all
three are the same machine.

## Gates

G1: offline-first, no press/network scope; is_simulated on
every figure (C-honesty). G2: zero polling, zero timers —
the ledger moves only when a run is recorded or a review
resolves. G3: every number is a dial in DEPOT_DIALS; the
split is locked config, not buried constants. G4: code +
tests here; manual section drafted above.
