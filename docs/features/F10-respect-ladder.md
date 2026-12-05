# F10 — Respect / Status Ladder

> Batch C comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **answered by `ministral-8b-2512` (router failover
> substitution — recorded, not hidden)**. The draft's structure was used;
> its factual errors (release dates, invented EV Nova factions) were
> discarded; specifics below are owner-verified.

## What it is

The spine of the game (DESIGN-SPEC §3.2–3.3). A five-tier status ladder —
**T0 Green → T1 Known → T2 Connected → T3 Respected → T4 Block Royalty** —
crossed with four faction respect meters (**DEALERS / OUTREACH / SECURITY /
LAW**, −100..+100, GTA 2 model). Actions move two meters in opposite
directions (dealing: DEALERS +, LAW −). Respect gates jobs, prices, sleep
spots, and danger: LAW attention is meter-driven patrol pressure, not a
wanted-star script. Promotion is a **governor-verified transition**: rep
threshold + faction condition + cash-handled total, all three, checked from
receipts — never from client claims (spec §3.2). Thresholds are operator
dials, not hard-coded values. Production package U-076..U-080;
`client/js/systems/trust.js` is the home system.

## Done right

- **GTA 2 (the direct ancestor).** Three gangs, one meter each, helping
  one tanks another. Respect is *spent attention*: every job is a choice
  about who hates you. SkidZ's opposed-pair movement is GTA 2's design
  with the fourth meter (LAW) turning heat into a gradient instead of a
  binary wanted state.
- **Escape Velocity Nova (legal rating + mission bits).** Nova's standing
  is per-government, visible, and *narratively load-bearing*: ratings gate
  which of the six storylines will even talk to you, and mission bits —
  data flags, not scripts — make the whole web of gates auditable. The
  lesson: standing must unlock *different content*, not +5% discounts.
- **Kingdom Come / Kenshi-style world reaction (honourable mention).**
  NPCs greet, flee, or serve you based on standing — the meter is visible
  in behaviour before it's visible in any UI.

## Done wrong

- **Opaque buried meters (GTA Online's business rep).** A number in a
  submenu that decays for reasons never shown teaches players to ignore
  the system. Refused: every respect change in SkidZ fires a street-level
  signal (dialogue tag, price flip, patrol shift) the same tick it lands.
- **Grind-to-max-all (generic RPG faction rep).** Repeatable fetch quests
  until every faction loves you destroys the opposed-pair tension — if
  everyone can love you, respect means nothing. Our meters are zero-sum
  by construction: the pair moves together or not at all.
- **Client-claimed progression (exploitable web games).** If the client
  says "I earned T3," cheaters are T4 by lunch. Spec §3.2 exists because
  of this failure mode: promotion is recomputed from receipts by the
  governor, full stop.

## The golden standard

**EV Nova:** standing as *data*. Nova's mission bits are the cleanest
progression technology of their era — 128 flags, set/tested by missions,
driving six mutually exclusive storylines with zero bespoke scripting per
gate. SkidZ's ladder copies it: tier gates are data rows (threshold,
faction condition, cash-handled) evaluated by `trust.js`, so a new tier
perk is a data edit, and the SupDox manual can print the whole ladder from
the same table the game reads. **Hotline Miami:** *pressure you can feel*.
HM's letter grades work because the score is on screen, ticking, while you
play — evaluation is ambient, not a report card. Respect gets the same
treatment: the corner itself reports your standing (who nods, who crosses
the street, which blankets wave you over) continuously, in-world, before
any menu confirms it.

## Suite it proves (or breaks)

**The Wreck governor** — the deterministic state-transition verifier.
F10 is its hardest public test: a promotion is exactly a Wreck transition
(proposed state + receipts → verified or rejected). If the governor can
be fooled here — by a forged cash-handled total or a skipped faction
condition — it can be fooled anywhere in the estate. Secondarily
**Noter**: reputation and tier history are the player's portable record;
the ladder's receipt chain is the shape Noter envelopes must carry when
federation (F26) exports a player's standing to another block.

## Implementation plan

1. **Meters + ladder core (U-076):** `client/js/systems/trust.js` owns
   the four meters and tier state; thresholds/conditions as dials in
   `client/js/config.js` launch config.
2. **Opposed-pair actions (U-077):** every respect-bearing action declares
   its pair (+X faction A, −Y faction B) in data; `trust.js` applies both
   sides atomically — no single-sided grants anywhere in the codebase.
3. **Gating (U-078):** prices and premium stock read tier+respect via
   `systems/economy.js`; LAW pressure feeds cop patrol density (F13).
4. **Behavioural readout (U-079):** `npc.js` + `systems/dialogue.js`
   reaction modifiers per meter band (follow, greet, refuse, offer) —
   the in-world feedback layer, shipped with the meters, not after.
5. **Persistence (U-080):** ladder + meters in the save contract (F32);
   character death zeroes them (spec §3.1) while account reputation
   persists at a reduced rate.
6. **Governor check:** promotion requests are replays — the governor
   recomputes all three inputs from the transaction/action receipts and
   rejects any promotion whose receipts don't sum.
7. **Acceptance test:** from T0, deal until DEALERS crosses the T2 pair
   condition; verify LAW fell by the paired amount, T2 unlocks (dealing
   jobs, commissions) appear, a forged promotion request with an inflated
   cash-handled total is rejected by the governor, and save/reload
   preserves tier and all four meters exactly.
