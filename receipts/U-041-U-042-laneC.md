# U-041 DIALOGUE EVENT BUS + U-042 STREET WRITING STYLE ENGINE — Lane C, Wave 17, Unit 2

Status: DONE — built, tested, signed, committed (5faba94).
tools/dialogue_test.mjs: **46 checks, ALL PASS** (new
suite — unlisted in the regression manifest; the guard
will name it for Lane D, the designed posture).
Regressions at unit end: boot OK; bus 40/40; npc_spawn
ALL PASS; zone_encounters 27/27; credits 63/63.

## 1. What shipped

Both units live in client/js/systems/dialogue.js over
client/data/dialogue-street.json — the files the
package names (U-041 also names main.js: the loop
hookup, spec'd in §4, is the integration stream's —
this unit does not touch main.js). The jam-era LINES
table and its `Dialogue` lookup are preserved
verbatim at the top of the module; the test pins two
of its lines so a future edit that rewrites shipped
jam text fails loudly.

**U-042 — the style engine** (createStyleEngine):
- The bank gains a `registers` section: for each tier
  T0–T4, the forms of address the block uses for a
  player of that standing, and the pattern in words.
- A bank line may carry authored per-tier variants.
  `styled(lineId, tier)` resolves by a named chain —
  **exact** (a variant authored for this tier) →
  **floor** (the nearest LOWER authored variant) →
  **base** (the line as authored). No line is ever
  invented or assembled from fragments.
- `addressFor(tier, seedKey)` deals a form of address
  by a stable FNV-1a hash of the seed: same NPC, same
  tier, same form, on every machine.
- `audit()` mechanizes the package's acceptance —
  every line resolves non-empty text at every tier:
  **42 lines × 5 tiers, all resolving**.
- An unrecognized tier reads as T0: a stranger until
  proven known; status is never granted by a typo.

**U-041 — the dialogue engine** (createDialogueEngine):
- Conversations are walks over authored **trees**
  (bank `trees` section). The bank gains
  `dealer-approach` — the package's own scene: a
  dealer on the Hastings sidewalk, root line dlg-039
  ("Hey, you need a fix?"), exactly **3 response
  options** (holding / good / word), each path walked
  and proven in the suite.
- Every step is reported on the real event bus
  (systems/bus.js): `dialogue-started`,
  `dialogue-node` (the rendered view: speaker role,
  register-resolved text, option ids + labels),
  `dialogue-chose`, `dialogue-ended`. Event names are
  exported as DIALOGUE_EVENTS from dialogue.js;
  canonicalizing them into config.js BUS_EVENTS is
  the config owner's follow-up, named here.
- **Effects are data, never executed**: an option may
  carry `{ kind, verb }` (the buy option carries
  encounter/buy; the word option carries
  reputation/vouch); the engine surfaces them on the
  chose/ended records for their consumer — the
  encounter runner at integration.
- A choice landing on a terminal node shows that
  node's line first (a node event), then ends the
  session (reason 'node-end') — a brush-off is spoken,
  not swallowed.
- Session discipline: one active session per engine;
  a second start is refused by name
  ('session-active'), as are unknown trees, unknown
  options, and choose/end with nothing open. Nothing
  is silently discarded.
- `validateTrees()` proves tree data structurally
  (starts and nexts resolve, lines exist, option ids
  unique per node, every node offers options or
  declares its end) — and the suite proves it catches
  a broken tree by name.

## 2. The writing (U-042's authored content)

Four new bank lines (dlg-039..042, dealer, merch
block) carry the register variants; the 38 authored
street lines are untouched and resolve at base at
every tier. The register doing its work, one line at
three standings:

- T0: "Hey, you need a fix?"
- T2: "{name}. You holding, or buying?"
- T3: "Boss. Holding, if you need — your price, not
  the corner's."

And the vouch reply (dlg-042) floors the other way:
at T2 it still resolves to the T0 text — "For you? I
don't know you. Earn the word first." — because no
warmer variant was authored below T4. The floor chain
is conservative by construction: a line is only ever
as warm as the warmest variant authored at or below
the player's actual standing.

## 3. Chance doctrine

No randomness exists in the module — the suite greps
the source for Math.random (and for fetch/timers)
and fails if any appear. Tree walks are authored
order; register resolution is the named chain;
address forms are dealt by stable hash. The replay
proof: the same tree + tier + choice script on two
engines emits byte-identical bus records.

## 4. Integration hookup (spec'd, not built here)

main.js/input.js belong to the integration stream;
the wiring, from the module header: construct
`createDialogueEngine({ bus: gameBus })`; on the
interact key within range of an NPC body, `start(
treeFor(npc), { npcId, zoneId, tier:
governor.totals().tier })` with treeFor mapping role
→ tree (dealer → 'dealer-approach'); the UI renders
dialogue-node payloads (that box is U-045's unit);
option keys call `choose(optionId)`; chose/ended
effects route to the encounter runner (minigames.js).

## 5. What this unit deliberately did NOT do

- **U-043** (faction reputation dialogue tags) names
  client/js/v1-entities.js, which the integration
  stream holds in flight — not touched, not started.
  Its dialogue.js half (faction-conditioned line
  selection over governor/faction state) is the
  natural next unit once that file is free.
- No new dial registry: the engine carries no tuning
  numbers (content is data, structure is code), so
  the credits door's missing list stays EMPTY after
  this unit — stated here so Lane A's flip needs no
  exception for it.

## 6. G4 manual sections (drafts)

§TALKING ON THE BLOCK (U-041). How: a conversation
is a walk over an authored tree, and every step of
the walk is announced on the block's event bus —
started, node, chose, ended — so the renderer, the
telemetry, and any future system all hear the same
conversation the player is having. The tree for a
dealer approach opens with the oldest question on
the sidewalk and offers exactly three ways to
answer it; where an answer has a consequence, the
consequence rides the record as data and the
encounter runner — not the dialogue — carries it
out. Why a bus and not a function call: because on
this block, talking is an event other systems have
a legitimate interest in — the governor, the
haunting, the dawn settlement — and a conversation
nobody can hear is a conversation the world can't
answer. ELI25: the dialogue system is a stage with
the house lights wired to the same switchboard as
everything else: the actors speak their authored
lines, the audience hears every word through the
bus, and nothing that happens in a conversation
happens in secret.

§REGISTERS (U-042). How: every line the block
speaks resolves through one chain — the variant
authored for your exact standing if there is one,
the nearest warmer-down variant below it if not,
the line as written if there is nothing else — and
the forms of address are dealt by a stable hash, so
the block greets you the same way every day at the
same standing. Why: because status on this block is
not a number in a menu, it is how people talk to
you — a stranger gets sized up, a regular gets
their name, a boss gets the good stuff held back
off the blanket — and if that difference were left
to each writer's habit it would drift into noise;
as a chain, it is one rule every line obeys.
ELI25: the block has five ways of talking to you
and which one you hear is your reputation, worn on
other people's tongues; the chain guarantees nobody
speaks above your standing and every line you hear
was actually written by somebody.
