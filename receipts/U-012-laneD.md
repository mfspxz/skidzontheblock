# RECEIPT — U-012 THE BOOKS (Lane D)

Date: 2026-11-23 · Builder: Lane D subagent · Status: DONE
Commit: 0c6f403

## Built

- `client/js/rag.js` (extended) — THE CUTE CITY RAG now
  prints THE BOOKS: the block's governor receipts as a
  ledger page inside the paper.
  - `foldBooks(source)` — pure fold (no DOM) over the
    governor's chains. Accepts a governor instance (anything
    with `receipts()`) or a plain `{account, life}` snapshot.
    Totals fold exactly as the governor folds them — rep
    from account rep-grants, cash-handled from the life
    chain, standing from promotions, faction meters with
    the governor's own per-step dial clamping (Dials) and
    all four factions in governor order — and verification
    is the governor's own `auditChain` over both chains.
  - Every receipt becomes one readable line carrying its
    short seal: `#L2 cash handled 210¢ (depot-payout) ·
    seal 1a2b3c4d`, `#A4 burn remembered: LAW`, promotions,
    faction actions with their effect pairs.
  - `Rag.setBooks(source)` stores the fold and re-renders;
    `Rag.booksSummary()` / `Rag.booksLines()` expose it.
    The render adds a THE BOOKS section after the
    classifieds: verification line, totals line, receipt
    lines (latest `BOOKS_DIALS.maxLines`, a dial — G3).
  - Honesty rule (RFC-002 D2, same as the fallback front
    page): a chain that does not verify prints as "THE
    CHAINS DO NOT VERIFY. Somebody has been at the books."
    The paper prints what the ledger says; it invents
    nothing and papers over nothing.

## Acceptance — proven headless

`node tools/books_test.mjs` → **16 checks, ALL PASS**:
- A scripted governor life (rep-grant, two cash-handled,
  two faction actions, a burn) folds to totals that match
  `governor.totals()` exactly — rep, cash-handled, tier,
  and the full meter object.
- Every receipt becomes exactly one line; every line
  carries its seal; the depot payout and the burn are
  readable in the books.
- A plain `{account, life}` snapshot folds identically to
  the live governor.
- A tampered chain does NOT verify.
- Empty chains verify and print nothing invented.
- `Rag.setBooks` / `booksSummary` / `booksLines` work with
  no DOM present.

`node tools/boot_test.mjs` → BOOT OK, 180 frames, zero
throws (rag.js now imports systems/governor.js +
systems/dials.js; both load clean in the boot harness).

## Wiring notes (for the main.js owner — NOT done here)

1. Once per dawn (or on paper open): `Rag.setBooks(governor)`
   with the live WO-005 governor — the books then print the
   current life + account. The dawn settlement (U-011)
   headline pairs with this: settle first, then setBooks, so
   the morning paper carries the settled night.
2. No CSS was touched; the section uses new classes
   (`rag-books-status`, `rag-books-totals`, `rag-books-line`)
   that inherit until the art pass styles them.

## G4 manual section (draft — for the docs/manual owner)

SKIDZ MANUAL §THE BOOKS: Every morning the RAG prints the
books — the block's own ledger, folded from the governor's
receipts: what your account holds, what this life has
handled, every faction move, every burn, each line stamped
with its seal. If the chains verify, the paper says so. If
they don't, the paper says THAT, in the same size type.
Nobody edits the books — not you, not the house, not the
paper. ELI25: the newspaper doesn't keep the score; it
reads the score out loud, and the score is receipts.

## Gates

G1: the RAG stays the principal's paper (RFC-001); the
books are game data, not a press feature. G2: the fold runs
only when setBooks is called — no polling. G3: the line cap
is BOOKS_DIALS. G4: code + tests here; manual drafted above.
