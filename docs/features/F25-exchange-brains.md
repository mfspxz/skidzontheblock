# F25 — Exchange NPC Brains (smart tier)

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; ACTUAL answering model: **ministral-8b-2512**
> (router failover substitution — recorded, not hidden).
> Draft quality note: the router draft invented examples (a Sims 4
> "AI dialogue system", a KOTOR II "AI Director", Cyberpunk 2077
> "AI dialogue overload"). Those were discarded. The comparisons
> below are grounded; the draft contributed only the framing that
> fallback-safe scoping is the whole game — which our spec already
> holds as doctrine (RFC-002 D2/D4).

## What it is

Most NPCs run on scripted dialogue (client/js/systems/dialogue.js,
data/dialogue-street.json — 38 grounded street lines and counting).
A small smart tier — barkers, the RAG editor, a few corner
personalities — can spend REAL inference: chat completions routed
through the Lucidota exchange (656 capabilities, exact-model
binding, a signed receipt per call) via the ai-router. Every
smart line is bounded: typed prompt built from game state (zone,
hour, respect tier, what the NPC is selling), token budget per
NPC, cache-first, and the moment the exchange is unreachable the
NPC degrades to scripted lines AND complains about it in
character — "the voices in the payphone went quiet again"
(RFC-002 D4: integration failure is content, not silence). The
estate demo already proved the call path live: one barker line,
HTTP 200, raw response saved (tools/estate-demo/RESULTS.md §3).
Cute and shitty and working: the smartest person on the block is
a blanket vendor whose brain is a receipted API call, and when
the API dies he gets dumber and tells you so.

## Done right

- **Façade (2005)** — natural-language input parsed into a tight
  beat structure. The lesson isn't the NLP; it's that the
  generative surface was fenced inside hand-authored dramatic
  beats, so the AI could improvise texture but never plot.
- **Event[0] (2016)** — one NPC (Kaizen), one room, typed
  conversation as the whole game. Scope so small the AI's
  weirdness became the aesthetic instead of a bug list.
- **Skyrim/Fallout mod experiments (e.g. Mantella, 2023–)** —
  community LLM-NPC mods work because they bolt generation onto
  a fully scripted game: the underlying NPC still has a schedule,
  a faction, a shop. Generation is garnish on a simulation that
  already functions with the model unplugged.
- **AI Dungeon (2019, early)** — proved players will meet a raw
  model more than halfway when the framing is honest about what
  it is. (Its later history is under Done wrong.)

## Done wrong

- **AI Dungeon (2021 moderation collapse)** — unbounded
  generation + no in-world containment meant the model's failure
  modes became the product's reputation. Unscoped generation is
  a liability engine.
- **Watch Dogs: Legion (2020) "play as anyone"** — procedurally
  generated NPCs with generated voices and two-line biographies:
  infinite NPCs, zero memorable ones. Generation used as a
  substitute for authored identity produces mush — our NPCs have
  names, corners, and routines FIRST (WO-07), brains second.
- **Oblivion's Radiant AI conversations (2006)** — NPCs chatting
  to each other from generic topic pools became the era's
  defining jank meme ("I saw a mudcrab the other day"). Two
  generated systems talking to each other with no authorial hand
  = comedy the devs didn't intend and can't tune.
- **Every "ChatGPT NPC" tech demo (2023–)** — 4-second latency,
  no game-state grounding, NPCs who'll discuss cryptocurrency
  in a medieval inn. A brain that doesn't know what corner it's
  standing on is worse than a script.

## The golden standard

**Escape Velocity Nova:** Nova has no AI conversation at all —
and its bars feel alive, because përs resources (named NPCs with
authored descriptions, opinions, and cargo) and mission bits do
the work with pure data. The Nova lesson for F25: identity is a
data problem before it's a model problem. Our smart tier spends
tokens only on NPCs who already have a përs-style authored card;
the model improvises INSIDE the card, never instead of it.
**Hotline Miami:** Jacket says essentially nothing. The game's
voice lives in answering-machine messages — pre-recorded,
perfectly timed, zero generation — and it's more menacing than
any chatbot. The Miami lesson: a brain is a budget. Every smart
call must buy a line a script couldn't have produced (reaction
to THIS player's actual recent actions), or the script wins and
we save the tokens.

## Suite it proves (or breaks)

**The exchange** (lucidota-exchange: capability registry,
exact-model binding, per-call receipts) and the **ai-router**.
This feature is the exchange's first real consumer workload with
adversarial shape: bursty, latency-sensitive, player-triggered.
It stresses the known weak point — the F10 claim-path transport
fault (claim POSTs dropping while health GETs stay green) — and
exact-model binding under failover (tonight's demo asked for a
NIM model and got ministral, twice, across two separate runs).
If the exchange can't bind models honestly and receipt calls
under game load, F25 exposes it in public, in character. That's
the point: the NPCs going dumb is the exchange's status page.

## Implementation plan

1. `client/js/systems/dialogue.js` — add the tier contract:
   every line request resolves scripted-first; smart tier is an
   async garnish that may replace a line only before it's shown.
2. `client/js/npc.js` (stub → real) — përs-style identity cards
   per smart NPC: zone, role, inventory, grudges; the card is
   the prompt's ground truth, serialized from game state.
3. New `client/js/systems/brains.js` — exchange client: bounded
   request (max tokens, timeout, cache by state-hash), receipt
   capture, failure → in-character complaint lines from
   dialogue-street.json's `exchange_down` set (to be written).
4. `client/js/main.js` — brains init behind V1.init; reads fire
   on player interaction events only, never polling (eventd
   doctrine, DIGEST invariants).
5. Package units: U-031..U-035 (WO-07 NPC identities/routines)
   for the cards, U-041..U-045 (WO-09 dialogue) for the tier
   contract, U-106..U-110 (WO-22 organelle tie-ins) for the
   exchange wiring + receipt logging (U-109).

Acceptance test: with the router reachable, trigger a barker —
a smart line renders AND a signed receipt for the call exists in
the demo log. Kill the router and trigger again within the same
session: the barker falls back to a scripted line plus an
in-character complaint, boot test (tools/boot_test.mjs) still
green, zero unhandled promise rejections in console.
