# SPEND — GOVERNOR SPEND TRANSITION (Lane B, Wave 8, Unit 1)

Status: DONE — built, tested (65/65 harness), DEPLOYED.
Closes the trust gap named in receipts/WO-105-laneB.md:
the press's print charge was the client's economy act,
enforced by nothing. It is now a governor transition
the server folds identically to the client.
Service: https://skidz-governor.cutecity.workers.dev
(same Worker/D1 as WO-101–107; bundle 215,190 B).

## What was built

- client/js/systems/governor.js — the fold changed
  exactly once, in the one module the backend hydrates
  (backend/src/core.js imports it; equivalence is by
  construction and the suite still proves it seal-for-
  seal). New transition 'spend' { amount, purpose }:
  a receipt on the LIFE chain (cash is life-scoped;
  cash-handled already lives there). totals() folds
  cashHandled as earnings minus spends. Validation, in
  order: amount must be a positive safe integer
  ('invalid-amount'); purpose must be a non-empty
  string naming what the cash bought ('invalid-
  purpose'); amount greater than the current folded
  cashHandled is refused ('insufficient-cash') — the
  fold can never go negative, and a refused spend
  leaves no receipt on either side. Spends touch
  neither rep nor tier.
- client/js/systems/sync.js — one accessor added:
  localTotals(), the local governor's fold, so other
  surfaces check affordability with the governor's own
  arithmetic instead of re-implementing it.
- client/js/systems/papers.js — the charge path. The
  papers client accepts an optional syncClient. With
  one attached and NO explicit pay hook passed:
  * Pre-flight: publish() reads the quote (the desk's
    dial math, suite-asserted equal to the registry's)
    against syncClient.localTotals(); a fold that
    cannot cover it is refused at the desk with the
    governor's code ('insufficient-cash') and the paper
    never enters the queue. Exemptions, both stated in
    the code: an explicit pay hook remains the caller's
    economy (the WO-105 call shape is unchanged), and
    an issue this desk already published fresh once
    skips the pre-flight — its re-publish is idempotent
    and the registry charges nothing for it.
  * The charge: on a fresh publish, flush() proposes
    { type:'spend', amount: printCost, purpose:'print' }
    through the sync client — applied to the local
    fold at once, queued for settlement like any
    transition. The publish result carries `payment`
    ({ ok, via:'governor-spend', amount, queued }).
  * The rule for the race the pre-flight cannot close
    (the fold drops between desk check and landing):
    the spend proposal's refusal is reported in the
    payment result with the governor's code; the issue
    stands published and the debit is owed in the open,
    never silently dropped. Offline rule (spec 6.7):
    the spend proposes against the provisional local
    fold (offline earnings count) and queues; a paper
    filed offline is charged when it lands on
    reconnect, and the spend settles behind it.

## Acceptance (tools/spend_test.mjs — 65/65)

- Lockstep parity over the raw WO-101 path: a script
  interleaving spends with earnings (rep 30, cash
  1000, spend 7 'print', dealing, spend 250
  'supplies', promotion T1, spend 743 'print') folds
  identically local vs server, receipt seals compared
  per step; the fold reaches exactly zero; rep 30 and
  tier T1 untouched by the spends.
- Refusals, both sides: overspend -> 'insufficient-
  cash' (422 on the wire; totals AND envelope head
  unmoved; the next honest envelope still chains);
  zero/negative -> 'invalid-amount'; missing/empty
  purpose -> 'invalid-purpose'. Refused spends leave
  no receipt.
- Sync path: earnings settle, a spend proposes +
  queues, the local fold debits provisionally, the
  spend settles, server fold carries 488 − 9 = 479,
  stored seals == local seals.
- Print flow end to end: earn through sync, publish
  a 2-page issue with NO pay hook — payment is a
  governor spend (9 = 5 + 2×2), the home box stocks
  the issue, settlement puts the debit on the server
  fold; an idempotent re-publish charges nothing
  (payment null, no second debit).
- Desk refusal: a publisher with 5 cash cannot file
  a 9-cost issue — refused locally, queue empty,
  the server never sees the paper (paperCount 0).
- Offline: earnings + publish queue with the link
  down; on reconnect the earnings settle, the paper
  lands, its spend proposes and settles; the server
  fold carries the offline print debit.
- Regressions at unit end: boot OK; WO-101 43/43,
  WO-102 50/50, WO-105 36/36, full-life 46/46,
  gap-fixes 27/27.

## Deploy

backend/build.sh (esbuild bundle, 215,190 B, carries
'insufficient-cash') -> cf-worker-deploy.py (script +
D1 binding DB). /health OK after deploy. The live
spend settle is proven by the wave's live smoke
(tools/wave8_live_smoke.mjs, Unit 2's receipt).
Process note, owned: the first deploy attempt in this
unit uploaded the previous bundle — build.sh is not
executable in this checkout, `./build.sh` failed, and
the pipe through `tail` masked the failure so the
deploy ran on the stale dist/. Caught by grepping the
fresh bundle for the new code before claiming the
deploy; rebuilt via `sh build.sh`, verified the
bundle carries the spend transition, redeployed.

## G4 — §SPEND manual draft (for Lane D consolidation)

§SPEND — Law of Root: earning is only half the books;
the other half is spending, and spending is a governor
transition like any other. A spend names its purpose
('print' is the first) and debits the same life-chain
fold your earnings credited — the governor refuses a
spend the fold cannot cover ('insufficient-cash'), so
the books can never go negative, and a refused spend
leaves no receipt: it didn't happen. Rep and tier are
not money and are never touched by a spend. The
press's print bill is the first customer: publishing
proposes the spend through your sync queue, so the
debit settles on the server's fold in the open — the
WO-105 arrangement, where the registry recorded the
charge and trusted the client to pay it, is closed.
Why a transition and not a balance edit: a balance can
be edited by anything that can reach it; a transition
is proposed, verified against the receipts, sealed
into the chain, and folded — the debit is history,
not a number someone set. ELI25: your notebook doesn't
let you cross out a line and write a smaller number —
you write a new line that says what you spent and
why, and anyone reading the book can add it up.

## Files

- client/js/systems/governor.js ('spend' transition
  + fold)
- client/js/systems/sync.js (localTotals accessor)
- client/js/systems/papers.js (syncClient charge
  path, desk pre-flight, published-issue record)
- tools/spend_test.mjs (new, 65/65)
- receipts/SPEND-laneB.md (this file)
