# Receipt — DEPOT LIVE-SETTLEMENT PARITY (Lane D, Wave 7, Unit 2)

Status: DONE — built, tested (harness + live production
smoke), committed, signed. **No divergence found** — the
finding line this unit was briefed to write if the folds
disagreed is not needed; parity held everywhere, stated
with the numbers below.

## What was proven

The swap proof (receipts/DEPOT-SWAP-laneD.md, 36/36)
settled depot receipts against a LOCAL governor. This
unit settles them against the live service's fold:
depot.js's real governor transitions, extracted from the
depot ledger (`governorTransitionFor` for paid runs,
`transitionFromReceipt` for the review-release receipt),
normalized through systems/adapter.js, proposed through
the REAL WO-102 sync client (provisional local apply +
persisted outbox + Noter-envelope settlement). depot.js,
adapter.js and sync.js were consumed READ-ONLY; nothing
in client/ or backend/ was edited.

New: tools/depot_live_test.mjs — **56 checks, ALL PASS.**

## The numbers

- **Locked vectors through recordRun**: 1000¢ → driver
  210, 600¢ → 126, 10000¢ → 2100 at the 10¢ rate dial;
  333¢ → 69 through a rate-1¢ dial variant (only
  containerRateCents differs; split/review dials asserted
  DEPOT_DIALS verbatim — gross is accepted × rate, and
  333 is not a multiple of 10¢, so the full recordRun
  path cannot reach it at the shipped rate). depotPayout
  itself re-asserted on all four vectors (690/210/100,
  229/69/35, 414/126/60, 6900/2100/1000).
- **Harness settlement** (real Worker + FakeD1): the four
  paid transitions settle; server fold == local depot
  fold == local governor fold at **2505¢**, diverged:
  false, raw /v1/totals agrees (2505¢, 4 envelopes) —
  while 220¢ sat held by two review runs and settled
  NOTHING.
- **Release**: review-hold (gross 700, 147 held) released;
  the receipt's transition, extracted via the adapter,
  is exactly {cash-handled, 147, depot-payout, runId};
  server fold moves to **2652¢**, == local fold.
- **Forfeit**: review-forfeit (gross 350, 73 held)
  forfeited; its receipt carries no transition, a sync
  with an empty outbox moves nothing, server stays
  2652¢; locally the 73¢ lands in the house fold.
  Final parity: server == governor == depot at 2652¢.
- **Live smoke** (production, fresh identity
  acct-96c35362b24d32ab — remains as a smoke artifact,
  WO-101 pattern): paid run settles at 210¢ with a review
  run held; release settles exactly +147 → **357¢**,
  == the local depot fold; raw /v1/totals agrees
  (357¢, 2 envelopes).

## Method notes

- The sync client's conflict rule is untouched and
  untriggered here: single-device, in-order settlement,
  no divergence — the two-device divergence behaviour
  remains WO-102's own proof.
- Held money emits no transition on either side of the
  wire, exactly as the swap proof showed locally; the
  server never sees a held cent until release mints the
  transition in the local book.
- Regression: depot_test 33/33, depot_swap_test 36/36,
  boot OK after the unit. No client files touched, so
  the suites are unaffected by construction; they were
  re-run anyway.

## G4 manual section (draft, for the SupDox fold-in)

§THE DEPOT (addendum). The depot's book now settles
against the block's books, not just its own. Every paid
run's driver share travels as a signed receipt through
the sync queue (§SYNC) and lands in the governor's
server fold at exactly the cents the depot ledger
counted — all four payout vectors, proven cent-for-cent
against the live service. Money under review travels
nowhere: a held share mints no receipt, the server's
total is short exactly that share, and release — only
release — settles it, at exactly the held amount. A
forfeited share never leaves the book at all; it moves
to the house locally and the server total does not
blink. Why: the depot was always the game's bank; a
bank whose books disagree with the referee's by one
cent is two banks telling two stories. ELI25: the
depot writes its receipts, the block's referee keeps
the same receipts, and this test counted both piles —
same pile, every cent, even the cents still waiting
for an answer.
