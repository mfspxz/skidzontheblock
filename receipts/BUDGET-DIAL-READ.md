# BUDGET-DIAL-READ — playtest budget derives the job leg speed from the tested tree's dial

**Lane:** SkidZ budget dial-read completion (audit-first),
2026-11-24.
**Source defect:** routed by receipts/JOBS-DIALS-FRAME.md,
finding 1: tools/playtest/budget.mjs hardcoded
`JOB_LEG_SPEED_PX_S = 111` citing dist/js/jobs.js — true only
of the shipped bundle, silently stale the moment dist is
assembled from client (whose dial is 44.44 since 48d3fe4).
**Result: FIXED, TEST-VERIFIED in-tree. No dist/ change, no
deploy.**

## Inherited state

A prior lane implemented the fix and died before receipt and
commit. Its work was found uncommitted in the worktree
(` M tools/playtest/budget.mjs`, ` M tools/playtest/
budget_test.mjs`, nothing else). This lane audited that diff
rather than redoing it; the audit verdict is **sound as
inherited — no repair was needed or made**.

## Audit of the inherited diff

- **budget.mjs** gains one import —
  `import { JOBS_DIALS } from '../../dist/js/jobs.js'` — and
  the constant becomes a derivation:
  `export const JOB_LEG_SPEED_PX_S = JOBS_DIALS.walkPxPerSec`.
- **Tree named: dist.** That is the correct tree. The harness
  tests the shipped bundle in dist/, and budget.mjs already
  derives its scale from the same tree
  (`DTES_DATA.meta.pixelsPerMeter` out of
  dist/js/dtes-places.js). Reading the client module instead
  would budget today's runs against a dial the tested game
  does not carry.
- **The dial exists where the import points:**
  dist/js/jobs.js line 49 `export const JOBS_DIALS`, with
  `walkPxPerSec: 111` at line 54 — the shipped truth.
  client/js/jobs.js carries 44.44 (commit 48d3fe4, §3.4's
  5 km/h in the 32 px/m frame). Both verified by grep this
  lane.
- **budget_test.mjs**: the old pinned check
  (`JOB_LEG_SPEED_PX_S === 111`) is replaced by an identity
  check against the tested tree's own dial
  (`=== JOBS_DIALS.walkPxPerSec`, itself imported from
  dist/js/jobs.js). The suite now proves *derivation*, not a
  number — a future restated dial cannot make it lie.
- **Blast radius:** `JOB_LEG_SPEED_PX_S` is consumed only by
  budget.mjs's own phaseBudgetMs and by budget_test.mjs
  (grep, whole repo). personas.mjs, sessions.mjs and pilot.mjs
  are untouched, and the suite's own checks confirm they
  still derive via budget.mjs. No pilot/persona/session
  behaviour changed beyond the derived numbers — and at the
  shipped dial those numbers are bit-identical to before
  (111 = 111).

## Proof — the derivation follows the tree

- **Shipped dist (dial 111):** `node tools/playtest/
  budget_test.mjs` → **26/26 PASS**. JOB_LEG_SPEED_PX_S reads
  111 px/s; longest-phase pure ride 444 s; phase budget
  1391 s — exactly the pre-fix figures, now derived.
- **Scratch assembly (dial 44.44):** a full copy of dist/ at
  ~/workspace/skidz-budgetdial-scratch/assembly with the
  single edit `walkPxPerSec: 111 → 44.44` in its
  dist/js/jobs.js, plus the worktree budget.mjs/budget_test
  .mjs → **26/26 PASS**. JOB_LEG_SPEED_PX_S reads 44.44 px/s;
  longest-phase pure ride 444 s → **1108 s**; phase budget
  1391 s → **3384 s**. Nothing in the harness was restated by
  hand; the numbers moved because the tree moved.
  (First scratch attempt failed on a missing dist/data JSON
  in my partial copy — a defect of the copy, not of the diff;
  the full-tree copy above is the run of record.)
- **Neighbours:** tools/jobs_test.mjs 47/47,
  tools/jobs2_test.mjs 26/26, tools/boot_test.mjs **BOOT OK**.

## Verification boundary

TEST-VERIFIED in-tree, harness tooling only. When integration
next assembles dist/ from client, the harness budgets against
44.44 on its own — no restatement owed by that lane, which is
the point of the fix. The shipped game is unchanged by this
lane; F-15's budgets against the as-shipped bundle remain
exactly as measured.
