# F19 — Fairy Phone (the secret ending)

> Comparative draft: ai-router, requested `nim/nvidia/nemotron-3-ultra-550b-a55b`,
> answered by **poolside/laguna-xs-2.1** (router failover substitution). Draft
> claims fact-checked and corrected against the design spec before inclusion.

## What it is

The mandatory secret ending (KIMI-V1-SCOPE: "the secret ending is part of
V1 — Fairy Phone mission chain, hidden social-network reveal, final
choice — not a placeholder"; a release without it is a PREVIEW, not V1).
A hidden mission chain scattered through the block: a phone that rings
where no phone should be, a chain of small errands and sightings across
zones and statuses, and at the end of it the reveal — the block has a
hidden social network running underneath it (the federation, the letters,
the papers, the ghosts: one graph), and a final choice about what the
player's character does with that knowledge. The chain is discoverable
from inside the fiction only: no menu entry, no quest marker, no
achievement that names it. Package units: U-116..U-120 (WO-24), U-124.

Design constraints from the spec's own logic: the chain must be
reachable by an ordinary life (not only T4), must survive the character
carrying it dying (the *account* remembers fragments — the chain is the
one thing the haunting layer whispers across lives), and its triggers
ride the same systems as everything else: papers, notes, stains, NPC
dialogue, the notebook (Noter, §5.5).

## Done right

- **Hotline Miami's puzzle letters**: letter tiles hidden in plain sight
  inside levels you're already playing, assembling into a phrase that
  unlocks the true ending scene. No separate game mode, no grind — the
  secret is made of attention. Players who never find them lose nothing;
  players who do feel *clever*, not farmed.
- **EV Nova's bar missions**: entire storyline branches (Polaris, Rebel,
  the Auroran paths) begin as a percentage chance of a stranger in a
  spaceport bar. The mission-bit (NCB) system means the galaxy quietly
  tracks what you've done and offers the next door when you're standing
  in the right kind of room. Discovery feels like the world noticing you.
- **NieR's layered endings** prove a second ending can recontextualise
  the first instead of merely extending it — the Fairy Phone reveal must
  change what the block *means* (the haunting was a network all along),
  not just add a boss.

## Done wrong

- **Guide-required moon logic**: secrets whose steps are undiscoverable
  in-fiction (stand on this pixel, at this real-world hour, holding this
  joke item) outsource the game to a wiki. The moment a chain needs a
  guide, the chain is marketing for the guide. Every Fairy Phone step
  must be *noticed* by at least one in-world surface — a note, a letter
  in someone's paper, a stain that doesn't fit.
- **Missable-forever chains**: one wrong dialogue choice at hour 2
  silently locking the ending at hour 40 produces not mystery but
  betrayal. Fairy Phone progress is account-level and additive; a step
  can be delayed, never deleted.
- **The secret as the real game**: when the hidden ending is the only
  one with writing in it, the ordinary game becomes a toll booth.
  SkidZ's ordinary life — the corner, the ladder, the deaths — is the
  game. The Fairy Phone is the basement door in a house that is already
  worth living in.

## The golden standard

**Hotline Miami** sets the discovery bar: the secret must be *inside the
verbs the player already uses* — walk the level, look at the floor,
notice the tile. For SkidZ the verbs are: read the paper, touch the
stain, answer the conversation, check the notebook. The first Fairy
Phone ring happens through one of those, unmarked.

**EV Nova** sets the state bar: mission bits. The chain is a set of
flags (set-on-witness, set-on-errand, set-on-choice) evaluated by the
same trigger system that runs bar missions and faction audiences — no
special-case code, just data. Nova shipped six interlocking storylines
on that one mechanism; a chain of a dozen bits is well inside it. And
Nova's plug-in architecture is the warning label: if the chain is data,
players will eventually read the data. Accept it — datamining is a
community, not a leak — and make the *experience* the thing that can't
be spoiled by a flag list.

## Suite it proves (or breaks)

**Noter.** The reveal is that the block's hidden social network *is* a
signed-envelope graph — and the player's own notebook is Noter (§5.5),
syncing through Noter's signed-envelope protocol, the same code path
federation uses. The Fairy Phone chain is therefore the estate's most
public dogfood: millions of potential players exercising Noter's
envelope sync, version vectors, and identity model inside a fiction
about discovering a hidden network. If Noter's protocol has a flaw —
a vector that forks, an envelope that verifies wrong — the secret
ending is where it surfaces, in front of the audience RFC-001 says the
estate has never had. Secondary stress: the exchange, since the chain's
late beats are conversations with NPCs who think through ref-model-call
(§3.1, shopkeepers/thinkers) — a chain step that stalls because an NPC
brain timed out is a broken ending, so every chain beat needs its
offline scripted fallback (C3).

## Implementation plan

1. **Chain as data** — chain definition (bits, triggers, spawn zones) in
   `client/js/v1-secret.js` (the existing secret module) as a data table,
   not branching code; trigger evaluation rides the WO-05 event bus.
2. **Triggers** — U-116 trigger system hooks existing events (paper read,
   stain touched, dialogue completed, zone entered) in `client/js/v1.js`;
   U-120 hidden spawn zones resolved through `client/js/dtes-places.js`.
3. **The network reveal** — U-117 social graph rendered from the player's
   actual accumulated graph (notes rated, stains viewed, papers taken)
   in the notebook UI, `client/js/ui.js`; U-118 Fairy Phone UI component
   for the call/choice sequences; dialogue through
   `client/js/systems/dialogue.js`.
4. **Final choice + persistence** — U-124 trigger conditions evaluated
   governor-side from receipts (bits are account-level, survive death);
   the ending writes a signed ledger entry and a golden stain at the
   site of the choice (U-119 sealing shared with F18).

Units: U-116 (chain trigger system), U-117 (secret network social
graph), U-118 (Fairy Phone UI), U-119 (hash sealing for secret replay),
U-120 (hidden spawn zones), U-124 (secret ending trigger conditions).

**Acceptance test:** a scripted fresh account, playing only through
ordinary systems (no debug flags), can complete the full chain end to
end — every step triggered by a logged in-fiction event — and the final
choice produces exactly one signed ending record; a second account that
never triggers step 1 sees no chain content anywhere in its client.
