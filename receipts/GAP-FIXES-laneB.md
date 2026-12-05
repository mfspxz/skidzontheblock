# Receipt — GAP FIXES (Lane B, Wave 4, Unit 1)

Status: DONE. Fixes for two of the five composition gaps named
by the WO-011 full-life harness (receipts/WO-011-harness-laneB.md).
Both fixes live in client/js/systems/ only; no emitter was edited.
Interfaces are exactly as the harness receipt described them —
these are inputs to the coordinator's integration pass.

## GAP-5 — archived-lives accessor (systems/governor.js)

Added to the governor's returned interface, beside the existing
archivedLife(index):

- `archivedLivesCount()` → number of archived life chains.
  Callers no longer keep the count from startLife()'s return.
- `archivedLives()` → deep-cloned array of all archived life
  chains, in archive order; archivedLives()[i] ===
  archivedLife(i). Clones: caller mutation cannot reach the
  archive (asserted in tests).

## GAP-2 — transition shape adapter (systems/adapter.js, NEW)

The two real emitter shapes:
- jobs.js — NESTED `{type, data:{amount, source, jobId}}` on
  the job receipt's .governorTransition.
- depot.js — FLAT `{type, amount, source, jobId}` from
  governorTransitionFor(), and under .data.governorTransition
  on the depot ledger's review-release receipts.

governor.propose() consumes the flat shape only. New exports:
- `normalizeTransition(t)` → flat shape, or null for
  non-transitions / explicit null (depot's unpaid-run null
  stays null). Fields already flat win over nested copies;
  output field order is canonical (type first), so a flat
  input passes through byte-stable. Idempotent.
- `transitionFromReceipt(receipt)` → finds the transition at
  .governorTransition (jobs) or .data.governorTransition
  (depot ledger receipts) and normalizes it; null when absent.

## Acceptance — tools/gap_fixes_test.mjs, 27 checks, ALL PASS

Proven against the REAL emitters, not shape fixtures:
- A real jobs errand driven end-to-end on the fixture twin:
  its raw nested transition is REJECTED by the governor
  (invalid-amount — the gap is real); the adapted transition
  is accepted and totals fold the exact posted pay.
- A real depot ledger: governorTransitionFor's flat output
  passes through unchanged; the review-release transition is
  found under receipt.data; the governor folds 210 + 147 = 357
  across both depot paths.
- GAP-5: counts 0→1→2 across two startLife() calls, bulk read
  equals the pre-archive life chain and archivedLife(0), the
  archived chain audits clean via auditChain, clone isolation.

Regression: boot_test BOOT OK; wo005_status_test PASS;
wo006_factions_test PASS; full_life_test 46/46 (unchanged —
the harness keeps its own explicit adaptation; integration
may now swap it for this adapter).

## Files

- client/js/systems/governor.js (accessor added, nothing else)
- client/js/systems/adapter.js (new)
- tools/gap_fixes_test.mjs (new)
