# U-015 DIEGETIC EXCHANGE — Lane C, Wave 4, Unit 2

Built: client/js/npc-exchange.js (new) — the Phase 0 slice of
NPC cognition: the accounting + selection layer that Phase 1's
WO-107 cognition will drive. No backend, no LLM calls.

## How it works

- Selection reads LIVE STATE through the real interfaces (read,
  never edited): governor.totals() (rep / tier / faction meters /
  burned factions) and Factions.checkGate / priceMultiplier from
  client/js/systems/. Line conditions: faction meter bands
  (min/max), WO-006 gate ids, minTier, Vancouver hour windows
  (wrap midnight). Priority order among eligible lines; ties by
  definition order. Deterministic — same state in, same line out.
- Token budget: each NPC carries a budget (per-NPC def or the
  defaultTokenBudget dial, 1200). A state-driven serve charges
  exactly tokenCount(line) — the Phase 0 word tokenizer (one
  token per whitespace-separated word; the single swap point for
  WO-107's real tokenizer). The budget is never overdrawn: a
  line that doesn't fit the remainder is not served.
- Fallback: at zero budget (or when nothing eligible fits), the
  NPC's scripted fallback lines engage at zero cost, rotating by
  a per-NPC counter. Every serve — state or fallback — lands in
  the exchange ledger {seq, npcId, kind, mode, lineId, cost,
  budgetAfter}; spent(npcId) + budgetOf(npcId) reconciles to the
  initial budget to the token.
- Traceability (doctrine rule 5): every serve returns its
  reasons — the meter value vs its band, the open gate, the hour
  window — and fallbacks name their cause (budget exhausted /
  unaffordable / no state line matched). Dealer serves also
  carry the live Factions.priceMultiplier.
- Shipped cast: Vic (DEALERS — standard/night/regulars/audience
  offers, heat bark keyed to LAW ≤ −20), Ana (OUTREACH — couch
  offer behind the spot:couch gate, kitchen at OUTREACH 10,
  night bark), Doyle (SECURITY — shift/pass offers, corner-work
  warning bark), Sergeant Park (LAW — T3 audience offer, respect
  and heat barks on the LAW meter).

## Tests — tools/npc_exchange_test.mjs: 35 checks, ALL PASS

- Budget accounting exact: a 4-token line against a 12-token
  budget serves state-driven three times (12→8→4→0), the serve
  landing exactly on zero is still state-driven, the next serve
  is the scripted fallback at zero cost; ledger + remaining
  reconciles exactly; budget never negative.
- Overspend: a 4-token line against 3 remaining tokens is not
  served; budget untouched; fallback names the budget.
- State changes offers: Vic at DEALERS 0 → standard offer, price
  band 1.1; 23:00 → night offer; DEALERS 30 → regulars offer;
  DEALERS 50 → audience-gate offer, price band 0.9; LAW −50 →
  heat bark. Ana: standard → kitchen (OUTREACH 10) → couch
  (gate at 30). Sergeant Park offers a T0 nobody nothing —
  fallback, honestly labelled.
- Determinism: two fresh exchanges serve identical lines/costs.

## Regression

Full suite green after the change: boot OK (180 frames, zero
throws), jobs 46/46, tip 24/24, stain 38/38, sleep 53/53,
buff 35/35, transit OK, transit integration OK, weather OK,
survival OK, WO-005 PASS, WO-006 PASS, npc-exchange 35/35.

## Wiring notes (coordinator)

- Construct once at boot: createNpcExchange({ governor }) with
  the WO-005 governor instance Lane B wired; call
  serve(npcId, { hour: game.hour, kind }) on player interact
  events (G2 — no polling). Render result.text; when
  result.mode === 'fallback', render it plainly (the NPC is
  scripted now — that IS the fiction: they have nothing generated
  left to say).
- WO-107 swap points, all single-function: tokenCount → the
  serving model's tokenizer; SHIPPED_NPCS line pools → generated
  line candidates, still gated/accounted by this layer;
  budgets refilled by whatever economy Phase 1 sets (resetBudget
  is the hook).

## G4 manual section (draft)

### §THE EXCHANGE — Why people say what they say

Nobody on the block talks by dice roll. What an NPC offers you
is read off who you are to them: your tier, your standing with
their faction, the hour. Earn the dealers' respect and the
prices and the offers change where you can see them change.
Every NPC also has a head full of things to say — and a budget
for saying them. While it lasts, they speak from the state of
the block. When it runs dry, they fall back on the lines they
have said a thousand times. You can watch it happen, and the
ledger can prove it happened.
