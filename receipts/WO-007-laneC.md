# RECEIPT — WO-007 JOBS v1: TRIKE + DEPOT + ERRANDS (Lane C)

Date: 2026-11-23 · Builder: Lane C subagent · Status: DONE

Deps WO-005 (character/status) + WO-006 (factions) were already
landed by Lane B; this unit builds against their verified state.

## Built

- `client/js/jobs.js` (new) — the three Phase 0 work loops as state
  machines riding a street graph of the twin:
  - `createStreetGraph` / `findRoute` — nodes + undirected street
    edges, Dijkstra routing; the loops ride routes, not teleports.
  - **Errand board** — dial-sized board of postings (item, from/to
    named places, posted pay = base + per-metre on the carry leg).
    Loop: ride to pickup → carry → paid on delivery. Open at T0
    (spec §3.2).
  - **Trike shift** — the whole shift is generated up front:
    `faresPerShift` fares (dial), each chaining from the previous
    dropoff corner (ride to pickup → boarding dwell → ride → fare
    = flag fall + per-metre, tip by dial chance). Open at T1.
  - **Depot run** — route over bin/alley collect stops (dwell loads
    a dial-ranged count, capacity-capped), ride to the depot, count
    dwell, payout on the depot's verified count: rejects come off
    first, gross = accepted × deposit rate, split by the locked
    math; rejects over the 20% dial → status `review`, the driver
    share is HELD (paid 0, `heldCents` on the receipt), nothing is
    cash-handled while under review.
  - **Cash-handled accounting to receipts**: every completion
    receipt carries `governorTransition` in the exact shape the
    WO-005 governor folds — `{ type:'cash-handled', data:{ amount,
    source, jobId } }` — plus full job detail (route distance,
    counts, split). `cashHandledTotal()` folds the job book.
  - ALL numbers in the exported `JOBS_DIALS` (G3), including the
    §3.2 unlock tiers { errand T0, depot T0, trike T1 }.

## The depot boundary (binding statement)

`depotPayoutPlaceholder` in jobs.js is the **explicitly-marked
placeholder binding for Lane D's U-016 depot accounting core**. It
is one pure function with one call site — no ledger, no state, not
a second accounting system. It implements only the dev plan's
locked split: customer/driver shares floor, house takes the
remainder, `is_simulated: true` on every payout and receipt.

Two decisions the placeholder makes, both flagged for U-016:
1. **Earning side**: the character runs the route, so the character
   is credited the DRIVER share (21%). The receipt carries the full
   split and the gross, so re-deciding costs no archaeology.
2. **Exact math**: shares are computed in basis points (integer
   math). 0.69 has no exact float form — float math pays 413¢ on
   the locked 600¢ vector. The vectors are decimal-exact; the
   placeholder is too.

## Acceptance — proven headless

`node tools/jobs_test.mjs` → **46 checks, ALL PASS**:
- Locked vectors verbatim: 1000¢→690/210/100, 333¢→229/69/35,
  600¢→414/126/60, 10000¢→6900/2100/1000; split sums to the gross
  for 500 random grosses; every payout `is_simulated`.
- Errand loop end-to-end at T0: pays the posted price, cash lands,
  governor transition shape asserted, board refills.
- Tier gates: trike refused at T0 (`tier-locked`, need T1); depot
  open at T0.
- Trike shift end-to-end at T1: 3 fares, one receipt per fare,
  fare+tip arithmetic, character cash == shift take == cash-handled
  total, distance travelled > 0.
- Depot paid run: count reconciles (accepted + rejects = hauled),
  gross == accepted × rate, character credited the driver share.
- Depot review run (30% rejects): held, paid 0, cash-handled 0.
- Capacity: a 7-stop run hauls exactly the 240 dial cap, never more.

`node tools/boot_test.mjs` → BOOT OK, 180 frames, zero throws.
Full suite, no regressions: stain 38, sleep 21, buff 25, transit
OK, weather OK, wo005 PASS, wo006 PASS.

## Wiring notes (for the main.js owner — NOT done here by design;
Lane A holds main.js this wave)

1. Build the street graph from the compiled world (WO-001
   `data/world.json` streets → nodes/edges) and pass it to
   `createJobSystem({ graph, places, rng })`. Places come from the
   compiled POIs (depot corner, Carnegie, corners from U-004). The
   test fixture grid is a stand-in, not world data.
2. Character bridge (same pattern as the WO-010 wiring): the loops
   take a facade `{ name, cash, tier }` — map tier from governor
   totals, write cash back to the live economy at phase ends, or
   drive the facade from v1-economy state directly.
3. On each `job-done` event from `update(dt)`, propose every new
   receipt's `governorTransition` to the governor
   (`governor.propose(...)`) — that is what makes job money count
   toward the §3.2 cash-handled promotion condition.
4. Rendering: while a job is active, `job.pos` is the rider's world
   position each frame; the board UI reads `system.board`; job
   starts hang off the depot / trike shop / errand board locations.
5. `update(dt)` must be called from the fixed update — it is the
   only driver (G2: no timers, no polling in this module).

## G4 manual section (draft — for the docs/manual owner to place)

SKIDZ MANUAL §JOBS: Work is how the block learns your name. At T0
the board and the depot are open: run errands for posted pay, haul
cans to the depot and get paid on the depot's count — the split is
69/21/10 and the receipt shows every cent. If more than a fifth of
your haul is rejects, the depot holds your share under review and
you get nothing until it clears. At T1 the trike shop puts you on
shifts: three fares a shift, chained corner to corner, tips if the
night likes you. Every cent you handle is receipted, and receipts
are what promotions are made of — nobody ever got to T2 on a story.
ELI25: jobs pay cash, cash leaves a paper trail, and the paper
trail is your reputation. The depot's math never lies and never
rounds in your favour.

## Gates

G1: no press/network scope; offline-first (C3) — all loops run on
an injected graph with networking disabled. G2: zero polling, zero
timers; `update(dt)` is host-driven. G3: every number is a dial in
JOBS_DIALS. G4: code + tests here; manual section drafted above.
