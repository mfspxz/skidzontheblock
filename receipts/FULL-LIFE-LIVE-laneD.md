# Receipt — FULL-LIFE LIVE HARNESS (Lane D, Wave 9, Unit 2)

Status: DONE — built, tested (harness + live production
smoke), committed, signed. **No divergence found** — at
every stage the server fold equals the local fold as a
whole totals object, the tithe lands as its governor
transition, dawn settles exactly once, and a second
client with the same identity reads the same truth from
an empty local governor.

## What was proven

Lane B's WO-011 harness (46/46) composed one scripted
life against a LOCAL governor. This unit runs the same
life — same fixture twin, same rng, same dealt-night
seed scan, composed from the same real modules, none
edited — with every governor move routed through the
real WO-102 sync client (the DAWN-LIVE composition: a
facade governor whose propose is the sync client's
propose; reads hit the local governor). New:
tools/full_life_live_test.mjs — **119 checks, ALL PASS**,
run against the WO-102 harness service (real Worker +
FakeD1) and as a live smoke against production.

- **Earn**: rep-grant 30 + outreach faction-action + the
  two errand payouts (238¢ + 250¢ = 488¢, facade cash ==
  governor cash-handled cent for cent) settle; server
  fold == local fold.
- **Climb**: promotion proposed through the facade rides
  the queue; the server fold carries tier T1.
- **Body + night**: survival and the dealt night make no
  governor moves — asserted, not assumed: the outbox
  stays empty across both stages. The night reproduces
  Lane B's outcome-for-outcome determinism (same digger,
  same fraction, causes named).
- **Death**: stain.js's account is first brought to the
  governor's rep (30) so its own tithe arithmetic is
  exercised on the real figure (Lane B kept it at 0,
  where a tithe is invisible). applyDeath tithes it to
  27 by STAIN_DIALS.deathTithe floor arithmetic; the
  tithe then lands as its governor transition — a
  rep-grant of −3, source 'death-tithe' (rep-grant
  accepts any non-zero integer; the fold clamps at 0) —
  and both ledgers read 27. That is the GAP-4 ruling
  executed: the governor account chain is canonical,
  and the tithe is a transition on it, not a second
  ledger's private edit. startLife() rides the queue
  behind the tithe; the server counts 1 archived life.
- **Dawn**: the death night settles from its own
  artifacts (the death stain, the dealt dig report, an
  empty real depot book, a real dawn buff pass at the
  rep cap 10). Its one governor move lands server-side;
  final rep 37 = 27 tithed + 10 dawn, both folds. A
  second settle refuses already-settled before anything
  moves; a re-sync settles 0 — the wire total stays at
  **8 envelopes** (4 earn + 1 promotion + tithe +
  start-life + 1 dawn grant), raw /v1/totals agreeing.
- **Second client**: same identity, fresh empty
  governor — pullTotals returns the identical totals
  object and archivedLives 1, in the harness run and
  the live run. It read the server's truth; its own
  fold was empty.
- **Closure**: telemetry derived from the local
  governor's receipts accounts for every receipt across
  both lives (tithe and dawn grant included), seal for
  seal; live + archived chains verify.

Live smoke account: acct-258fa32c742f5a28 (remains as a
smoke artifact, WO-101 pattern).

## Method notes

- The facade is the whole trick and it is small:
  `{ propose: client.propose, totals/receipts:
  governor's, startLife: client.startLife }` satisfies
  jobs (via the adapter's transitionFromReceipt),
  character.js's requestPromotion, and dawn.js's
  settleDawn unchanged. This is the composition the
  integration pass should wire into the loop.
- No composed module was edited: governor, character,
  jobs, sleep, stain, survival, weather, replay,
  telemetry, adapter, sync, depot, dawn, buff — all
  consumed read-only. No fix spec is owed to any lane.
- Regression after the unit: boot OK, full_life_test
  46/46, manuals_test 233/233.

## G4 manual section (draft, for the SupDox fold-in)

§FULL-LIFE (addendum). One whole life, settled against
the block's books at every stage. The errands pay over
the wire and the referee's fold matches the player's
cent for cent; the promotion the receipts earned is the
promotion the server carries; the night and the body
move no money and the queue stays empty while they
pass. At death the tithe stops being one ledger's
private edit: the stain takes its tenth by the old
arithmetic, and the same tenth lands on the governor's
chain as a signed transition, so the two books read one
number. The life archives over the wire, dawn settles
the death night exactly once, and a second device with
the same key and an empty book of its own pulls the
same totals and the same count of finished lives.
Why: a life that only balances locally proves the
modules agree with themselves; a life that balances
against the server at every stage proves they agree
with the referee — and the stages in between are where
a quiet divergence would otherwise move in. ELI25:
play a whole life with the referee watching every
receipt as it is written, not just the final page —
the score matches at every checkpoint, the death tax
is on both books in the same ink, and your other phone,
which saw none of it, can ask the referee and get the
same score.
