# F13 — Cop pigs + cop radio

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **actual answering model: `poolside/laguna-xs-2.1`
> (router failover substitution — recorded, not hidden).** Draft
> folded in below; dossier text is the owner's synthesis against
> the spec. Date: 2026-11-22.

## What it is

The LAW faction made flesh: literal big fat anthropomorphic pigs —
glamorous, femme, drag, fishnets, queer, and **competent** (KIMI-V1-
SCOPE, binding). Pigs patrol solo, pair into packs, and chase →
jail as the night danger curve rises (DESIGN-SPEC §3: LAW attention
is a meter-driven patrol pressure, **not a wanted-star script**).
On foot they are NPCs with identities and routines; in cars they
ride the service-vehicle layer (F14) including padiwagons. Their
radio is a gameplay channel, not flavour: the vocab is canon —
**Goop Badger, Breeki, 6up, "7 up yo check yo sprite", "SODA!
SODA!"** — and a player who learns to listen can hear a posture
shift coming before they see it. Respect cuts both ways: at high
LAW respect the pigs wave open carry through (U-078); at low
respect, SECURITY and LAW attention compound. The pigs are the
block's pressure gauge wearing heels.

## Done right

- **Escape Velocity Nova** — enforcement as a *system of record*:
  government ships scan you for contraband, your legal status is
  per-government and earned by your history, and being caught is a
  consequence with a paper trail, not a cutscene. Police behaviour
  is data (government records, AI behaviour flags), so it is
  consistent everywhere in the galaxy.
- **Hotline Miami** — enemy pressure as readability: every enemy
  type is silhouette-legible at a glance, lethality is symmetric
  (one hit kills them, one hit kills you), and instant restart
  makes enforcement a teacher instead of a punishment. You always
  know *why* you got caught.
- **GTA 2** (this scope's own ancestor) — top-down cops as a pure
  system: a wanted meter, escalating vehicle response, no story
  gating. The chase is the content.
- Router draft adds: GTA's later wanted tiers escalate *logically*
  (new vehicle classes, roadblocks) — escalation you can read.

## Done wrong

- **Cyberpunk 2077 (launch)** — police teleport-spawning behind
  the player. The most infamous enforcer failure of the decade:
  no patrol, no approach, no fairness — the system confessed it
  was a script. We refuse spawn-in-view, full stop.
- **Early GTA** (router draft) — cops disconnected from the act:
  response felt random, arrival felt teleported, behaviour
  inconsistent between identical crimes.
- **Psychic-guard syndrome** (Skyrim and heirs) — guards who know
  your crimes telepathically across the map. Kills the fantasy
  that *witnesses* matter. Our pigs react to what is witnessed,
  in-zone, or it didn't happen.
- **Bounty-as-plot-device RPGs** (router draft) — enforcement that
  only exists inside quests teaches players the open world is
  lawless between missions. Our LAW meter runs always.

## The golden standard

**EV Nova:** enforcement is bookkeeping. Legal record, contraband
scan, per-faction standing — consequences are *computed from your
history*, so they feel earned. SkidZ copies the shape: LAW
attention is a ledger of witnessed faction events (dealing,
painting in progress, digging), decaying by dial, never a star
that appears because a script said so.

**Hotline Miami:** lethality + legibility + instant recovery.
Pigs must be readable at 8 px/m — silhouette, heels, radio blip —
and a bust must resolve *fast*: chase → jail → back on the block,
no ten-minute punishment cutscene. The fear is in the approach
(the radio getting closer), not in the penalty screen.

## Suite it proves (or breaks)

- **The Exchange** — pig radio chatter and smart-tier pig brains
  are exchange calls on token budgets (F25). If the exchange
  stalls or substitutes badly, the pigs visibly dumb down and
  complain in character (RFC-002 D4) — F13 is the exchange's
  most public stress test.
- **eventd doctrine** — patrol pressure is driven by *player
  events* (a witnessed deal, a witnessed stroke), never by
  polling. The D1 read-burn is the paid-for counterexample;
  F13 done wrong re-opens that wound.
- **Wreck governor pattern** — every LAW-attention transition is
  a value transition the governor verifies and receipts; THE
  BOOKS (F23) print the aggregates. If pig pressure can't be
  receipted, it can't be trusted — and neither can Wreck.

## Implementation plan

Files: `client/js/npc.js` (pig personas, patrol/pack/chase
states), `client/js/systems/stealth.js` (LAW attention meter —
currently a stub), `client/js/systems/trust.js` (LAW respect
track, opposed pairs), `client/js/systems/dialogue.js` (radio
vocab table + chatter lines), `client/js/v1-entities.js`
(padiwagon + cop cars ride F14's layer).

Units: **U-089** (posture shift patrol→pack→chase on the night
curve), **U-056** (dispatcher sends a pig unit to a witnessed
event), **U-077** (faction respect tracks), **U-078** (LAW-gated
behaviour: high LAW respect = waved through), **U-031** (NPC
identity/routine substrate the personas hang on), **U-054**
(dispatch plumbing shared with F14).

Steps:
1. LAW attention meter in stealth.js: witnessed-event inputs,
   dial-set decay, zone-scoped (no psychic knowledge).
2. Pig persona table in npc.js: patrol solo → pack of two →
   chase group, gated by U-086 night-curve level via U-089.
3. Radio: dialogue.js vocab table keyed to state transitions
   (patrol idle → 6up on suspicion → "SODA! SODA!" on chase);
   every transition also fires the exchange smart-tier hook
   with a scripted fallback line (labelled, RFC-002 D2).
4. Chase resolution: cornered/caught → jail → release on the
   block with carried-cash fine per governor receipt; never a
   game-over screen.

**Acceptance test:** at danger level 3 (02:00 real time), deal
in view of a patrol on Hastings: radio escalates 6up → "SODA!
SODA!", a 2-pig pack converges from in-zone (no spawns in view),
capture resolves to jail and back to the block in under 60
seconds, and the LAW-attention change appears as a governor
receipt with the witnessed event as its cause.
