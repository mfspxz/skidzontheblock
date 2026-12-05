# WO-107 NPC COGNITION — Receipt (Lane B, Wave 7, Unit 2)

The server-side cognition service behind npc-exchange.js's documented
swap point, per dev plan WO-107 + DESIGN-SPEC §6.5 + RFC-002 (exchange
NPC brains: ref-model-call, exact-model binding, receipts; D2/D4 —
degradation is labelled, NPCs visibly dumb down when the exchange is
down). Same Worker/D1 as WO-101–106, deployed and live-smoked.

## What was built

- **Backend** (`backend/src/cognition.js`, route `POST /v1/cognition`
  in `backend/src/worker.js`, SQL in `backend/src/core.js`, DDL
  `cognition_calls` in `backend/schema.sql`, applied live from
  schema.sql only): a cognition call is an identity-signed Noter
  envelope (`cognition-call` on the `<account>:cognition` stream)
  naming an NPC + kind + hour. The service:
  - **Folds its own chain.** The caller's governor chain is hydrated
    from D1 (`loadAccount` + `hydrateGovernor` — the actual client
    governor module) and line selection runs against THAT fold.
    Claimed state in the envelope is never read (see Evidence: the
    forgery test).
  - **Serves through ref-model-call.** The provider receives
    {model, npc, kind, hour, state, budget:{remaining}} and returns a
    line + usage. Every settled call writes a `cognition_calls`
    receipt binding the EXACT model, provider, and tokenizer, the
    line id, and the charged cost, sealed.
  - **Charges by the provider tokenizer.** `providerTokenCount`
    (tokenizer id `word-plus-punct-1`: word runs with internal
    apostrophes + one token per punctuation mark) replaces the Phase 0
    word count at npc-exchange.js's documented swap point. The
    per-NPC token budget is the exchange layer's dial
    (`NPC_EXCHANGE_DIALS.defaultTokenBudget`, 1200), folded per
    account+NPC from the cognition receipts themselves. At zero, the
    settled verdict is mode `fallback` at zero cost — the budget
    running out is a receipt, not an error.
- **Providers** (the swap point): `cognitionConfig(env)` reads
  `COGNITION_PROVIDER` / `COGNITION_MODEL` / `COGNITION_EXCHANGE_URL` /
  `COGNITION_TOKEN_BUDGET`.
  - `local-deterministic` (default): selection over the authored
    npc-exchange banks through the model-call interface, driven by the
    server fold. Its model id says exactly what it is:
    `skidz-local-deterministic-1`. No invented LLM calls — wiring the
    live exchange (ai-router) is configuration at this point, nothing
    else changes.
  - `exchange`: POSTs the model-call to `COGNITION_EXCHANGE_URL`;
    cost comes from the response's `usage.output_tokens`; the receipt
    binds `COGNITION_MODEL` verbatim. ANY failure (unreachable, bad
    status, malformed body) returns 503 `exchange-unreachable` and
    settles NOTHING — no receipt, no stream position consumed.
- **Client** (`client/js/systems/cognition.js`): wraps the Phase 0
  scripted exchange. A serve asks the service first (timeout =
  `timeoutMs` dial, default 1500ms — a hung exchange degrades, never
  stalls); mode `cognition` returns the service's line with its
  receipt; every other outcome serves scripted through the local
  exchange and is LABELLED: `servedBy: 'scripted'`, `degraded: true`,
  `degradeReason` ∈ offline / exchange-unreachable /
  cognition-timeout / the service's own fallback reason (e.g. token
  budget exhausted). RFC-002 D2/D4: the dumbing-down is on the record,
  never silent.

## The two budgets (read this — it is the accounting contract)

- The **server budget** (the dial, folded from `cognition_calls`)
  governs COGNITION serves: what the service may spend thinking.
- The **local exchange budget** (npc-exchange's own per-NPC dial
  accounting) governs SCRIPTED serves: what a degraded NPC may say
  from its authored banks.
Neither substitutes for the other; a degraded serve does not touch
the server budget, and a cognition serve does not touch the local one.

## Evidence

- Harness `tools/wo107_cognition_test.mjs`: **23/23** — binding
  agreement client/server; a cognition serve with the receipt binding
  model/provider/tokenizer verbatim and the charge equal to the
  provider tokenizer's count (≠ the Phase 0 count it replaced);
  **forged state ignored** (local-only transitions + a claimed
  T4/9999-rep envelope still serve the fresh-fold line; after the real
  transitions sync, the same NPC serves the earned state line);
  budget dial at 12 tokens buys exactly one 11-token line, then the
  settled fallback verdict degrades the client to scripted, labelled;
  **kill the exchange mid-session** (a localhost stub provider serves,
  dies, and returns): 60 serves during the outage all degrade labelled
  `exchange-unreachable` in ~0.5s total (frame budget), zero stream
  positions consumed, zero receipts written, and cognition resumes at
  the same position when the stub returns; offline and timeout degrade
  labelled; unknown NPC refused 404.
- Live smoke (`tools/wo106_wo107_live_smoke.mjs`, production): WO-107
  portion 5/5 — Vic serves through the live service with the exact
  model bound; the served state equals the server fold (rep 10, from
  the WO-106 wall grant — the two units compose live); a forged claim
  buys nothing; a second account's NPC thinks against its own budget.
- Regression at wave end: boot OK; replay_regression 21/21 suites,
  473/473; WO-101 43/43, WO-102 50/50, WO-103 31/31, WO-104 43/43,
  WO-105 36/36, WO-106 44/44.

## G4 manual draft — §COGNITION (for Lane D consolidation)

**How.** When the game needs an NPC line, the cognition client signs
a call naming the NPC and the moment, and the service answers from
the server's own fold of your governor chain — never from anything
the client claims. The answer carries a receipt: the exact model,
provider, and tokenizer that produced it, and the token cost, charged
against that NPC's budget dial. If the service cannot think — offline,
the exchange is down, the call times out, or the budget is spent —
the NPC falls back to its authored scripted lines, and the result is
labelled degraded with the reason. Nothing about the fallback is
hidden: the world can see the NPC got dumber, and why.

**Why.** NPC brains are an exchange capability (RFC-002), which means
they are rented cognition with receipts, not a black box. Folding
server-side means a client cannot talk an NPC into believing a richer
player than the chain proves; binding the exact model in the receipt
means a silent model swap is detectable; labelling degradation means
an outage reads as an outage, not as the game getting worse. The
scripted banks are the floor the design guarantees — cognition is the
ceiling it can rent.

**ELI25.** The NPCs phone a brain and pay per thought out of a
budget, and the phone bill names the exact brain that answered. If
the line is dead they read from their script cards instead — and
they tell you they're reading from cards.

## Files

backend/src/cognition.js (new), backend/src/core.js (cognition SQL +
identity counter — landed with the WO-106 commit as shared plumbing),
backend/src/worker.js (cognition route — same), backend/schema.sql
(cognition_calls — same), backend/test/fake-d1.mjs (cognition state —
same), client/js/systems/cognition.js (new),
tools/wo107_cognition_test.mjs (new). All signed with `pl wsign`
(key d452a6b7bdefd1ac); signatures in the proof-ledger manifest.
