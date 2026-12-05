# F16 — Sleep-and-get-dug

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **actual answering model: `poolside/laguna-xs-2.1`
> (router failover substitution — recorded, not hidden).** Draft
> folded in below; dossier text is the owner's synthesis against
> the spec. Date: 2026-11-22.

## What it is

The Souls mechanic in persistent form (DESIGN-SPEC §3.6, binding).
A character must sleep. Log off — or collapse from exhaustion —
and the character **sleeps where they lie** (or at a chosen sleep
spot), body visible in the world for the whole sleep. Sleepers
can be **DUG**: robbed of **10–90% of cash on hand** — never of
locker contents, never of rep. **Sleep-spot quality is the defence
stat:** open street (worst) < doorway < squat < shelter bed <
couch (faction favour) < locker room / trike cab (best). A dug
sleeper leaves a **dream stain** (§4.2) the owner can touch to
watch who did it. And sleep is also the save: sleep safely and
the day's cash-handled banks toward status. Logging off is not
an exit from the world; it's a bet you place on your spot, your
faction favours, and the block's mood at 3 a.m.

## Done right

- **Rust** — the literal ancestor: Rust's *sleepers* are your
  body, in the world, lootable, while you're offline. It made
  base-building, locks, and sleeping bags into a whole defensive
  meta. The lesson isn't cruelty — it's that **logout became a
  place in the game** instead of a door out of it.
- **Realm of the Mad God** — our locker model (spec §3.7): the
  vault is absolute, death/sleep takes only what you carry, so
  the risk decision is always *what do I carry*, never *do I
  play*. Stakes with a floor.
- **Dark Souls** — loss with a *receipt*: the bloodstain tells
  you exactly where and how you lost it, and gives you the run
  back to recover it. Our dream stain is the same contract —
  you watch the dig, you learn the block.
- Router draft adds: EVE's insurance-style proportionality —
  losses scaled to exposure, never total ruin for a normal day.

## Done wrong

- **Rust's offline-raid churn** (the same game's shadow) —
  unbounded offline loss teaches casual players that logging
  off is quitting. Our caps are the refusal: 10–90% of *carried
  cash only*, locker immune, rep immune, and spot quality +
  faction favours move the odds. Dug is a story, not a wipe.
- **Combat logging (DayZ's inverse failure)** — when logout is
  instant safety, players vanish mid-fight and the world's
  causality breaks. Our logout *creates* vulnerability instead
  of erasing it; there is no escape hatch to abuse.
- **Log-and-forget safety (router draft's early-WoW point)** —
  perfect offline safety makes banks, spots, and favours
  meaningless: if nothing can be lost, nothing banked matters.
- **Offline-progress gacha** — risk theatre where "losses" are
  scripted and recoverable by payment. Selling back a player's
  own safety would also break our never-sell-power invariant.

## The golden standard

**EV Nova:** consequences proportional and *legible in advance*.
Nova tells you the jump's fuel cost and the system's pirate risk
before you commit. SkidZ copies the honesty: the sleep UI shows
the spot's tier, the cash at risk, and the dial range — you place
the bet with open eyes, and the RNG (U-081) resolves inside the
governor's receipt, not behind a curtain.

**Hotline Miami:** failure feedback must be instant and total.
Waking to a dig gives you the dream stain immediately — who,
where, how much, in one replay — no mystery deduction discovered
three sessions later. Legible loss is a lesson; vague loss is
just a tax.

## Suite it proves (or breaks)

- **proof-ledger** — sleep is the save, and the locker is
  *ledger-verified* (spec §3.7/§408): the one thing that can
  never be dug is guaranteed by the same hash-chained ledger
  that signs the estate's work. If a dig ever touches locker
  contents, the ledger's promise — not just the game's — is
  broken. F16 is where players learn whether our receipts mean
  anything.
- **Wreck governor pattern** — a dig is a value transition
  between two players, resolved while one is offline. The
  governor must verify amount, range, and immunity rules
  deterministically, and THE BOOKS (F23) print the night's dig
  aggregates. Offline theft is the hardest receipt we issue.
- **Federation envelopes + offline sync (WO-29)** — a sleeper
  on a sovereign federated block must resolve identically when
  the block reconnects: version vectors decide which dig
  happened first. Sleep is federation's hardest consistency
  case, arriving in V1 clothing.
- **eventd doctrine** — sleep/wake/dig are events on the bus;
  nothing polls sleepers to check on them. The night resolves
  from the event stream or not at all.

## Implementation plan

Files: `client/js/player.js` (sleep state, cash-on-hand, logoff
hook), `client/js/systems/day.js` (exhaustion + night curve —
sleep danger rides U-086), `client/js/systems/economy.js`
(locker — immune store, banking on safe sleep), `client/js/
npc.js` (NPC diggers + sleeper rendering; players dig via the
interaction verb), `client/js/systems/trust.js` (sleep-spot
favours: OUTREACH +40 unlocks safe sleep, U-079/U-085).

Units: **U-081** (sleep-in-place logoff, 10–90% carried-cash
RNG, locker untouched), **U-085** (locker immunity + safe-sleep
locations), **U-082** (death tithe — the neighbouring mechanic
that shares the carried-vs-banked split), **U-086** (night curve
the dig odds ride on), **U-079** (faction-gated safe-sleep
dialogue).

Steps:
1. Sleep transition in player.js: logoff/exhaustion → sleeper
   entity at current coords (or set spot), tier recorded from
   the surface/zone; carried cash snapshot sealed.
2. Dig resolution: a waking player (or night NPC) interacts
   with a sleeper → governor-checked roll inside the tier's
   dial range → transfer, receipt, dream-stain record (§4.2
   replay of the digger's approach inputs).
3. Wake: owner gets the stain + a one-line ledger of the night
   (slept safe / dug for $X by an unknown hand / spot held).
   Safe sleep banks cash-handled toward status (U-076).
4. Immunity enforcement as a property test, not a hope: the
   dig path has no code route to locker or rep structures.

**Acceptance test:** log off on a Hastings sidewalk carrying
$500 with $1,000 in the locker: reload next morning at the same
coords, cash reduced within the 10–90% band for an open-street
tier, locker exactly $1,000, rep unchanged, and a dream stain
at the sleep spot replays the dig. Repeat at Carnegie with
OUTREACH +40 (safe sleep): 0% loss, day's cash-handled banked
toward status, wake ledger shows a clean night.
