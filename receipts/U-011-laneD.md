# RECEIPT — U-011 DAWN SETTLEMENT (Lane D)

Date: 2026-11-23 · Builder: Lane D subagent · Status: DONE
Commit: dc6335e

## Built

- `client/js/dawn.js` (new) — the 07:00 settlement rite,
  spec §6.7 in code: "the block settles its books."
  - `createDawnLedger()` — settlements are hash-chained
    receipts (scope 'dawn') in the governor's receipt
    shape; the dawn book verifies with the governor's
    `auditChain`.
  - `settleDawn({night, at, stains, digReports, buffResult,
    depotLedger, depotRunIds, governor})` folds the night
    into ONE settlement receipt:
    - stains: count + ids, from applyDeath results;
    - digs: folded from sleep.js simulateNight-shaped
      reports — dig count, total stolen, cash banked
      toward status by sleepers who were NOT dug;
    - depot: folded from the U-016 depot book's receipts —
      gross, driver paid, driver still held — after the
      book's chain is audited;
    - buffs: pieces, notes, and longevity rep from the
      buff.js runDawnBuff result.
  - Settlement owns exactly ONE governor move: the buff
    longevity rep-grant (`source: 'buff-longevity'`), and
    the settlement receipt names the governor receipt it
    made. Everything else it verifies and records — depot
    cash was already proposed at the count, digs already
    moved cash in the sleeper's hands. No double-counting.
  - Fails closed, always: a night settles once
    (`already-settled`), a depot run settles once across
    all dawns (`run-already-settled`), and a depot book
    whose chain does not verify settles NOTHING
    (`depot-chain-broken` — no settlement receipt, no rep).
    A governor refusal likewise settles nothing.
  - `settlementHeadline(settlement)` — the one-line dawn
    headline for the RAG front page, read straight off the
    receipt. `isSettlementHour(hourFloat)` + `DAWN_DIALS`
    (settleHour 7, G3) tell the host when the rite belongs.
  - Deterministic throughout: no dice, no chances, no
    timers (G2). Settlement is arithmetic over the night's
    recorded receipts — outcomes were decided by the
    systems that recorded them, never re-rolled at dawn.

## Acceptance — proven headless

`node tools/dawn_test.mjs` → **15 checks, ALL PASS**:
- A full night (2 stains, 2 sleep reports, a paid depot
  run + a held review run, a 2-piece buff with notes)
  settles into one receipt whose figures match the sources
  to the cent: depot gross 1700¢ / paid 210¢ / held 147¢;
  digs 1 / 140¢ taken / 500¢ banked; buffs 12 rep.
- The buff rep lands on a real governor exactly once; the
  settlement names the governor receipt.
- Same night twice → `already-settled`, rep unchanged.
  Same depot run on a second dawn ledger →
  `run-already-settled`.
- Tampered depot book → `depot-chain-broken`, zero
  settlement receipts written, governor rep untouched.
- The dawn ledger verifies under `auditChain`; a tampered
  settlement fails its seal. A quiet night settles as an
  honest zero. Headline reads the settlement verbatim.

`node tools/boot_test.mjs` → BOOT OK, 180 frames, zero throws.

## Wiring notes (for the main.js owner — NOT done here)

1. At the 07:00 crossing (the host already watches the
   world clock for WO-009's dawn trigger): collect the
   night's stains (stain store writes since dusk), the
   sleep reports, the depot ledger, and the runDawnBuff
   result; call `dawnLedger.settleDawn({night, ...,
   governor})`; on success, print `settlementHeadline(...)`
   and refresh the paper with `Rag.setBooks(governor)`
   (U-012) so the morning RAG carries the settled books.
2. Persist the dawn ledger beside the account (same
   storage adapter pattern as the stain/sleeper stores) so
   already-settled nights and runs survive reloads.

## G4 manual section (draft — for the docs/manual owner)

SKIDZ MANUAL §DAWN SETTLEMENT: At seven the block settles
its books. Everything the night did — every stain laid,
every sleeper dug or left sleeping, every can the depot
counted, every wall the buff crew took down — folds into
one sealed settlement, printed in the morning paper. The
buff crew's longevity rep lands at dawn and not before;
depot money still held under review stays held, in print,
until the review resolves. A night settles once. If any
book in the pile doesn't verify, nothing settles and the
paper says why. ELI25: night is when things happen; dawn
is when they become true.

## Gates

G1: offline-complete, no network (C3 — this IS the §6.7
print-run settlement). G2: host-driven, zero timers. G3:
the settle hour is a dial. G4: code + tests here; manual
drafted above.

## Full-suite note (coordinator visibility)

End-of-wave sweep by this lane: boot, stain (38), sleep
(53), buff (35), jobs (46), survival, transit, transit
integration, weather, wo005, wo006, depot (33), books (16),
dawn (15) all green. `credits_test` is RED — NOT a Lane D
regression: it compares the U-017 credits wall's signed
hashes against files on disk, and sleep.js / buff.js /
transit.js / weather.js / jobs.js are modified in the
working tree right now by lanes still in flight (their
on-disk content is ahead of their last signatures). It
goes green when those lanes sign their current state.
Lane D's three commits touched only depot.js, dawn.js,
rag.js and Lane D's own tests.
