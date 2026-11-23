# F06 — NPC Population + Routines

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via ai-router; **answered by `poolside/laguna-xs-2.1`** (router
failover substitution — recorded, not hidden).
Package: WO-07 (U-031..U-035), with U-028 (zone spawning) and
U-032/U-033 (SRO casts, bar crowds). Status: `npc.js` is a
comment-only stub; `v1-entities.js` has real generated
pedestrians. QUEUED.

## What it is

A population with identities and routines on the REAL clock
(America/Vancouver, no compressed day — RFC decision D2):
vendors who work the merch block, dealers concentrated at the
benches, SRO residents on rotating casts, uni kids at the bars
at night, crowds on Hastings. People generator per Kimi scope:
roles, routines, silhouettes — deterministic variety. Named NPCs
(faction figures, shopkeepers, the RAG desk) think through the
exchange (§6.5); ambient residents are scripted. Cute: the block
recognises you back — faces repeat, regulars have spots. Shitty:
routines include the real economy of the corner — dealing,
digging, getting moved along — not a sanitised crowd. Working:
routines are schedule data evaluated against the real clock, so
03:00 and 15:00 are provably different blocks.

## Done right

- **Skyrim / Radiant schedules** — the Nemotron draft's strongest
  pick: location-based scheduling (home, work, social venue per
  NPC) makes a town legible. You learn where the blacksmith IS.
  Our version is smaller and stricter: every routine is a data
  row (role, zone, hours), auditable in JSON.
- **RDR2** — persistent identities + reaction to weather/time;
  the world feels populated because individuals persist. We
  steal the persistence, not the budget: our cast is dozens of
  named + hundreds of ambient, seeded deterministically.
- **GTA 2** — crowd as faction surface: who fills a street tells
  you whose block it is before any UI does.

## Done wrong

- **Cyberpunk 2077 (launch)** — crowds as spawn-point wallpaper:
  identical loops, no schedules, vendors frozen in place
  regardless of hour. The canonical failure our real-clock
  design refuses: density without routine is mannequins.
- **Assassin's Creed Unity** — persistence sacrificed for crowd
  count; a thousand ghosts, nobody home. Our dial is the
  opposite: fewer people, each with a name, a spot, and hours.
- **Jam-build failure (ours)** — `v1-entities.js` generates
  pedestrians with no identity persistence: cross the street
  and the cast re-rolls. F06 exists to kill exactly that.

## The golden standard

- **EV Nova** — population as system output: traders exist
  because trade routes do; përs (person resources) are named
  individuals with ships, governments, and behaviour — identity
  as DATA. Our named cast ships as data rows with routines and
  faction tags, expandable by content packs without code —
  the plug-in lesson applied to people.
- **Hotline Miami** — density of feedback over simulation depth:
  every character on screen serves the moment. Ambient NPCs get
  exactly the behaviours that read at 8 px/m (walk, sit, sell,
  argue, scatter) and nothing that doesn't. Ruthless editing of
  the behaviour list is the performance budget AND the design.

## Suite it proves (or breaks)

**The exchange (ref-model-call) + event discipline.** Named
NPCs spend per-NPC token budgets through the exchange with
scripted fallback when it's unreachable (§6.5) — F06 is where
the exchange's exact-model binding and its D1-burn history get
stress-tested by a game: cognition requests fire on player
events only, never on a polling loop. If the factory gets this
wrong, we re-live the 5.3M-rows/day death inside a game loop.
Secondarily **organelle-host**: routines run as data-driven
modules in the shell, proposing state the governor disposes.

## Implementation plan

1. Identity + routine core (U-031): fill `client/js/npc.js` —
   NPC record { id (sha256-stable), role, homeZone, routine:
   [{ hours, zone, activity }], factionTags }; deterministic
   seed from id so the cast is identical across sessions.
2. Zone-driven spawning (U-028, with F05): spawn/despawn on
   zone entry + clock ticks (event-driven), population caps
   per zone from `data/corners.json` rules.
3. Rotating casts (U-032) + bar crowds (U-033): SRO casts from
   `client/data/sros.json`; uni-kid night crowds keyed to
   verified venues (Funky Winker Beans, Metropole, Lamplighter,
   Greta YVR, The West Pub) from F08's data.
4. Vendor routines (U-034): merch-block vendors open/close
   with real shop hours; stock cycles through
   `client/js/systems/economy.js`.
5. Weather overrides (U-035): rain (Open-Meteo via F03) thins
   crowds, moves routines under cover — survival pressure,
   not decoration.
6. Exchange tier: named NPCs route dialogue cognition through
   ref-model-call with a token-budget dial; offline = scripted
   lines from F07's tables, labelled in code as fallback.
7. Acceptance test: deterministic headless run — fixed seed,
   simulated clock at 03:00 and 15:00; assert cast lists differ
   per routines, are byte-identical across two runs with the
   same seed, named NPCs persist across a save/load, and zero
   exchange calls fire without a player event in the log.
