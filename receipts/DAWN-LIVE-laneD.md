# Receipt — DAWN LIVE-SETTLEMENT PARITY (Lane D, Wave 8, Unit 2)

Status: DONE — built, tested (harness + live production
smoke), committed, signed. **No divergence found** — the
rep-grant settles server-side exactly once, the folds
agree whole-object, and the already-settled refusal
moves nothing on either side of the wire.

## What was proven

The U-011 dawn test proved the 07:00 rite against a
LOCAL governor. This unit composes one full night the
real way and settles it against the live service's fold:

- the night is composed from its own systems: a real
  depot book (paid run 210¢, review run holding 147¢),
  a real dealt simulateNight report (seed 42, street
  sleeper — the night dug him twice, 715¢ taken; the
  report replays byte-identical), a real runDawnBuff
  result (one piece signed 72h before dawn, longevity
  rep at the dial cap, 10);
- settleDawn's ONE governor move — the buff-longevity
  rep-grant — is routed through the REAL WO-102 sync
  client: settleDawn is handed a governor whose
  propose() is the sync client's propose, so the grant
  applies provisionally to the local governor and
  queues in the persisted outbox in the same call. That
  adapter is the composition the integration pass
  should wire; nothing in dawn.js or sync.js needed
  changing to allow it;
- the depot's paid share is proposed first, in
  production order (job wiring at the count, dawn at
  07:00), so the wire carries [cash-handled 210,
  rep-grant 10] in order.

New: tools/dawn_live_test.mjs — **44 checks, ALL PASS.**

## The numbers

- **Settlement fold == sources**: stains 2 (ids named);
  digs fold equals the dealt report's own counts (2
  digs, 715¢ taken, 0 banked, 1 sleeper); depot gross
  1700¢ / paid 210¢ / held 147¢; buffs 1 piece / 10 rep;
  the settlement names its governor receipt (account
  chain seq 2, source 'buff-longevity'); the dawn
  ledger verifies under the governor auditChain.
- **Headline off the settled receipt**: "THE BOOKS ARE
  SETTLED — 2 stains laid, 2 digs (715¢ taken), depot
  paid 210¢ / held 147¢, buff crew earned the block 10
  rep."
- **Harness settlement** (real Worker + FakeD1): sync
  settles both transitions; server fold == local fold
  as whole totals objects (rep 10, cashHandled 210);
  raw /v1/totals agrees (2 envelopes).
- **Exactly once**: a second settle of the same night
  refuses 'already-settled' BEFORE anything moves —
  locally (outbox pending and governor totals provably
  untouched) and on the wire (after the first sync, a
  further refusal + re-sync settles 0 new envelopes;
  the count stays 2, rep stays 10).
- **Live smoke** (production, fresh identity
  acct-7fee4cb0441ea669 — remains as a smoke artifact,
  WO-101 pattern): the same composition end to end;
  server fold == local fold (rep 10, 210¢), raw
  /v1/totals agrees after a no-op re-sync.

## Method notes

- dawn.js owns exactly one governor move and this test
  moves exactly that one over the wire; the depot cash
  rides the depot path already proven by DEPOT-LIVE.
  Held money (147¢) appears in the settlement receipt
  as a figure and settles nothing — consistent with
  both prior proofs.
- Regression: dawn_test 15/15, manuals_test 186/186,
  boot OK after the unit. No client or backend files
  touched — dawn.js, depot.js, sleep.js, buff.js,
  adapter.js, sync.js all consumed read-only.

## G4 manual section (draft, for the SupDox fold-in)

§DAWN SETTLEMENT (addendum). The rite now settles
against the block's books, not just the local one. A
night composed from the real systems — the depot's
book, a dealt night's dig report, the dawn crew's real
pass — folds into the one sealed settlement receipt,
and the single move settlement owns, the buff crew's
longevity rep, travels the sync queue and lands in the
governor's server fold at exactly the rep the crew
earned, exactly once. Settle the same night twice and
the refusal happens before anything moves: the local
queue stays as it was, and a re-sync carries nothing
new across the wire — the envelope count does not
blink. The morning headline is read off the settled
receipt, so the RAG's front page and the server's
books are the same sentence. Why: dawn is when
offline play stops being provisional; if the rite
could land its rep twice, every dawn would print
money, and if it settled against a different fold
than the player's own book, the block would keep two
truths about the same night. ELI25: the night clerk
carries one page to the referee's office — the page
is stamped once, the office's copy and your copy show
the same numbers, and handing the clerk the same page
again gets it handed back, unstamped, with nothing
moved.
