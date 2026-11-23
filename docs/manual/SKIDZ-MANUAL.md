# SKIDZ ON THE BLOCK — THE MANUAL

SupDox manual, v0.1, assembled 2026-11-23 by the factory owner
from the validated feature dossiers (validator: PASS, 32/32).
Publisher: Cute City (skidZontheblock). World: the Downtown
Eastside at 8 px/m, 2,157 real buildings, real Vancouver time.
Status key: shipped facts are stated plainly; anything the spec
promises but the build has not proven is marked [PREVIEW].

---

# PART I — PLAYER GUIDE

# SKIDZ ON THE BLOCK — PLAYER GUIDE

Draft for the SupDox manual, player-facing half. Status tags:
anything marked [PREVIEW] is designed and specified but not yet
in the build you can play today. Everything else is in the game
or in the V1 ship scope.

## What this is

SkidZ on the Block is a top-down game set on one real corner:
Main & Hastings, Vancouver, and the Downtown Eastside blocks
around it, built at real scale (8 pixels = 1 metre) from real
map data — 2,157 real building footprints, real streets, real
businesses. The world runs on real Vancouver time. When it is
3 a.m. where the corner is, it is 3 a.m. on the corner, and the
corner at 3 a.m. is a different job than the corner at noon.

You are broke, on the block, working it: running handoffs,
buying and selling off blankets, riding whatever you can get
under you, sleeping where you can, and trying to climb from
nobody to somebody without getting dug, busted, or killed.

The game is complete offline. Live layers (weather, transit,
other players' traces) add to it when you are connected; they
are never required.

## Controls

| Input | What it does |
|---|---|
| WASD | Move |
| E | Interact — talk, buy, pick up, use |
| Space | Action |
| Shift | Sprint |
| J | Street Journal (open/close) |
| R | Read the paper (THE CUTE CITY RAG) |
| G | Spray — near a wall, starts a piece |
| C | Cycle spray colour (while spraying) |
| M | Mute / unmute |
| Esc | Pause |

On mobile there are touch buttons for interact, action,
journal, and spray.

The bottom of the screen always shows the current prompt —
what the game thinks you can do where you are standing. When
in doubt, read it.

### The HUD

Top bar, left to right:

- **CASH** — money on your person. Carried cash can be lost.
  Banked and lockered value cannot (see Sleep, death, the
  locker).
- **PRODUCT** — what you are carrying, shown as count/cap.
  Product is how the corner economy moves; it is also what
  makes you interesting to the pigs.
- **DAY + clock** — the day count and the real Vancouver time.
- **GLOBAL REP** — your overall standing, with three local
  reputations under it: **ROCK**, **DOWN**, and **SIDE**.

Four bars under that: **HEALTH**, **SANITY**, **SLEEP**,
**BATTERY**. Let any of them empty and your options narrow
fast. Health at zero is death (see below). Sleep is not
optional; it is a resource you spend all day and buy back at
night, at a price.

The minimap shows the blocks around you. The Street Journal
(J) records your handoffs — the legit ones and the burns —
and is the closest thing you have to a quest log.

## Your first hour on the corner

1. **Learn the four corners of Main & Hastings.** Southwest
   is Carnegie. South side of Hastings, Main to the alley, is
   the merch block. North side, eastward, is the Native Block.
   Northwest is quiet: a big pharmacy and nobody hanging out.
   Everything in the game orients off this corner.
2. **Read the paper.** Press R. THE CUTE CITY RAG tells you
   what the block thinks is happening, and it is free — if
   somebody charges you for it, they are a landlord or a cop.
3. **Get a journal entry.** Take a handoff mission. Complete
   it and it lands in your Street Journal as a legit handoff.
   Fail or get played and it lands as a burn. Both teach you
   the map; only one pays.
4. **Work one blanket.** Buy low off a merch-block blanket,
   sell where it is wanted. Your PRODUCT count and the vendor
   prices are the whole lesson.
5. **Get wheels before dark.** Walking everywhere is how you
   spend your first night exposed. A bicycle changes what the
   map means (see Rides).
6. **Watch the clock, not a timer.** Shops keep real hours.
   The bars fill at night. The night shift is when the money
   and the danger both show up — and your SLEEP bar is
   spending the whole time.

## The corner economy

The merch block — south side of Hastings from Main to the
alley halfway to Gore, and down the east side of Main to
Pender — is blankets, cardboard, and bags of real, purchasable
merch. Prices on the corner are pay-what-you-want more often
than they are fixed: a vendor names a number, you offer what
you have, and your reputation decides how the haggle lands.
The Native Block (north side of Hastings, eastward) is smoke
vendors. Shops and services — convenience stores, pharmacies,
the pubs — open and close on their real hours.

Rules that will save you:

- Carried product plus carried cash is your total exposure.
  The more of both you walk with, the more the block notices.
- Reputation is local. ROCK, DOWN, and SIDE standing do not
  move together; a favour on one side of the corner can cost
  you on another.
- City trucks confiscate merch. When the white trucks roll
  the merch block, blankets get swept. Do not be holding your
  whole net worth in product when they come.
- Ambulances stop for people who are ODing. Fire trucks
  respond and go back to base. The street's services are
  systems, not scenery — learn their patterns like you learn
  the pigs'.

## Rides

Everything with wheels (and some things without) is a ride,
on shared mount logic with its own speed and handling:

wheelchair · e-wheelchair · mobility scooter · scooter ·
trick scooter · e-scooter · BMX · bicycle · e-bike ·
skateboard · e-skate · crutches · skateboard towed by a dog ·
rollerblades

Faster is not always better: speed costs battery on the
electric rides, draws eyes, and handles worse in the alleys.
The alleys are traversable and they are where the block's
real traffic moves.

Transit is the other way across the map: buses, and the
SkyTrain at the map edge, running on real time. There is no
other fast travel. When the live transit feed is connected,
bus positions are the real ones [PREVIEW — live feed pending
the feed key]; offline, transit runs on the modelled
schedule, and the game tells you which you are looking at.

## The pigs

Every cop on the block is a literal pig: big, fat,
anthropomorphic, glamorous, femme, in drag and fishnets —
and competent. Do not let the look fool you into
underestimating the AI. Pigs patrol, hold the corner, move
in packs, observe, and chase. Get caught in a chase and you
go to jail. Padiwagons are the pack showing up with
somewhere to put you.

You can hear them coming. Cop radio carries, and the
vocabulary is the block's own:

- **Goop Badger** — a cop unit on the move.
- **Breeki** — trouble, or somebody making it.
- **6up** — pigs nearby; eyes up.
- **"7 up yo check yo sprite"** — check your surroundings,
  now.
- **"SODA! SODA!"** — the chase is on. Run or don't; those
  are the options.

Breaking line of sight and knowing the alleys beats raw
speed. A sprint you spend early is a sprint you do not have
when the radio pops.

## Sleep, death, the locker

Your SLEEP bar drains as the real hours pass. Sleep restores
it — and sleep is when you are dug: logging off means your
character sleeps where they stand, and the block helps
itself to a cut of your **carried** cash while you are out —
anywhere from a tenth to nearly all of it, depending on where
you chose to sleep. Choose your sleeping spot like it
matters, because it is the whole mechanic. [PREVIEW — the
log-off dig is specified; the in-build sleep system is the
SLEEP bar and resting.]

Death is not a reload. Dying costs a tithe, and what you keep
is what you secured: your **locker** — base 4 slots — is never
touched, by digging, death, or confiscation. Outfits, kept
items, and anything you truly cannot afford to lose go in the
locker. Everything else you own is only yours while you are
awake, alive, and holding it. [PREVIEW — tithe and locker
slots are the specified design; treat exact numbers as
subject to the shipping build.]

Your standing survives you. The ladder runs from Green (T0)
to Block Royalty (T4), and reputation — with the dealers, with
outreach, with security, with the law — is tracked in opposed
pairs: raising one side can lower the other. Death resets
your pockets, not your name.

## The RAG and publishing

THE CUTE CITY RAG is the block's paper, published by Cute
City, and it is a game object, not a menu: newspaper boxes
stand in the world, and R reads the current issue wherever
you are. Articles report the block — including, in THE
BOOKS column, the real receipt aggregates of the game's own
economy. The paper is signed; provenance is verifiable; the
block argues about it on the corner.

Publishing is open. That is the whole policy:

- **The boxes** — anyone can publish an entire paper of their
  own — their masthead, their pages — and stock it in the
  boxes beside the RAG. No permission, no editor, no prior
  review. [PREVIEW]
- **The walls** — spray paint is publishing too. G near any
  wall, paint over whatever is there, C to change colour.
  A piece persists until it is buffed or painted over;
  longevity is reputation.
- **The letters page** — notes left in the world, in template
  form. [PREVIEW — arrives with the haunting layer.]

Everything published carries its author's signature. Anonymous
by default; attributable on verified malice. Each block's
operator sets their own dials for buff rates and box policy.

## Haunting [PREVIEW]

The block remembers the dead. This layer is specified and in
production; it is not in the current build.

- **Bloodstains.** Where a player died, a stain stays. Touch
  it and you watch a replay of their last moments — the real
  inputs, hash-sealed, not a cutscene. Your own stain waits
  where you fell.
- **Ghosts.** Dead characters linger as traces: a stain, a
  note, a presence on the corner they worked. The dead can
  leave template notes for the living — that is the letters
  page above.
- **Your past life is content.** What you did on the block
  becomes part of the block everyone else plays. Play like
  somebody will watch the replay, because somebody will.

## The secret

No spoilers. Three things, and that is all this guide will
say:

1. The pay phones on the block are not props.
2. If one rings, answering it is a decision, not an
   interaction prompt. Decisions in that chain do not
   un-happen.
3. The chain ends in a choice, and the game considers a
   release without the full Fairy Phone chain a preview of
   itself. [PREVIEW — the chain is mandatory V1 scope; its
   final beats ship with the full build.]

## Offline play

Offline is the print run: the single-player game is complete
with no connection at all.

- The world, the corner, the economy, the pigs, the paper —
  all of it runs locally.
- Weather falls back to a bundled snapshot, and says so.
  Live weather comes from Open-Meteo when you are connected.
- Transit falls back to the modelled schedule, labelled as
  modelled.
- The haunting layer degrades to a bundled, curated edition
  of traces instead of the live one. [PREVIEW]
- Federation — other operators' blocks, visiting, carrying
  your signed identity between blocks — is an enhancement
  when connected, never a prerequisite. [PREVIEW]

Nothing essential requires a server, an account, or a
payment. The shop, when it opens, sells outfits and
convenience — extra locker and character slots, titles,
episodes. It never sells power: no survival, no stats, no
cash. In a game about being broke, purchasable survival would
be a lie, and the block detects lies at range. [PREVIEW —
the shop is Phase 2 scope.]

---

*Guide draft — assembled from client/js/ui.js, the V1 ship
scope, RFC-001, and the feature dossiers index. Voice pass
and implementation-status re-check owed before this ships
in the SupDox manual proper.*


---

# PART II — THE GOLDEN STANDARD (WHAT WE STEAL)

Escape Velocity Nova and Hotline Miami are the house standard
for development done right. The full sourced brief is
docs/features/GOLDEN-STANDARD.md; the steals, verbatim from it:

## What SkidZ steals
gainst the
   RAG. → **F26 federation (sovereign blocks), F22 open
   publishing, F27 offline-first + sync**
4. **përs: NPCs are named persons with grudges.** A përs has
   a name, a ship, hail lines and a memory of what you did.
   SkidZ's regulars and named cop pigs are person records:
   they remember being robbed, dug, or dissed, and they
   respawn with the grudge. → **F06 NPC population +
   routines, F13 cop pigs + cop radio, F18 haunting**
5. **Publish the Bible.** Ambrosia gave away the format spec
   and got 20 years of content. SkidZ ships its data formats
   and its manual in the open (SupDox), with the credits
   alley as the in-game index of who built what. → **F24
   credits alley, F28 signed ownership ledger**
6. **Death is cheap; information is the reward.** HM's
   instant restart lets lethality be total. SkidZ's death
   loop (tithe + locker) respawns you fast and close, and
   the bloodstain replay shows you exactly the run that
   killed you — your own ghost is the tutorial. → **F17
   death, tithe + locker, F18 haunting (bloodstain replays),
   F29 juice/feedback layer**
7. **One-rule modifiers, earned not bought.** Masks change
   one rule and are unlocked by performance. SkidZ's rides
   are its masks — each ride changes exactly one rule of
   movement or risk — and the shop sells cosmetics and
   slots only, never power (RFC-001 C2). → **F11 rides
   roster, F20 shop, F10 respect/status ladder**
8. **Score the run and print the grade.** HM shows the
   arithmetic of every kill and grades every chapter. SkidZ
   prints its receipts: governor-verified numbers in THE
   BOOKS, your night's take graded in the RAG. If a number
   exists, the player can read it. → **F23 THE BOOKS, F09
   merch economy, F21 the RAG + newspaper boxes**
9. **Found music is the identity.** Dennaton licensed a
   soundtrack bigger than their team. SkidZ's sound is the
   estate's own audio corpus and the city's nightlife —
   tracks carry across death (the corner doesn't stop
   because you did), and venues are content, not ambience.
   → **F30 sound, F08 SROs + nightlife, F03 live weather**
   (rain you can hear is a mix decision)
10. **Ship with the tool you can finish in.** Two people,
    GameMaker, nine months — versus Nova's one programmer
    plus fans. SkidZ stays on its boring, shippable stack
    (vanilla JS client, compiled data, estate organelles for
    brains) and treats every suite it touches as prove-or-
    break: if the game breaks an organelle, the organelle
    gets fixed, not worked around (RFC-002 D6). → **F31
    mobile/touch/performance, F25 exchange NPC brains,
    F27 offline-first + sync**

### The one-sentence version

EV Nova proves a tiny team wins by making **content data
and the state language public**; Hotline Miami proves a tiny
team wins by making **failure instant, legible and fun to
retry**. SkidZ is both: a real city's data, gated by bits,
where you die cute, die shitty, and get back up before the
song changes.


---

# PART III — FEATURE REGISTER (ALL 32, WITH THE SUITE EACH ONE PROVES OR BREAKS)

- **F01 — Real OSM World** — **The estate's data-pipeline discipline — the typed-traits graph + world compiler (and the proof-ledger signing over its outputs).** This feature is the graph d
- **F02 — Persistent Real Clock** — **ref-time-oracle** — the estate organelle the DESIGN-SPEC (§6) names for "world clock discipline" — and behind it the estate's save/sync contracts (WO-05). Eve
- **F03 — Live Weather + Offline Fallback** — **The estate's feed-worker pattern — the same contract the translink-repeater ships under** (cache + timeout + attribution + labelled offline fallback, reads on
- **F04 — Live Transit (GTFS-RT)** — **translink-repeater — a shipped estate product, on trial in public.** The Worker, its protobuf decoder (`~/workspace/translink-repeater/gtfsrt.js`, live-verifi
- **F05 — Corner Zones** — **The world pipeline + ref-geo-point.** Zones are compiled data (`tools/build_corners.py` → `data/corners.json`) consumed by point-in-polygon zone math — the sa
- **F06 — NPC Population + Routines** — **The exchange (ref-model-call) + event discipline.** Named NPCs spend per-NPC token budgets through the exchange with scripted fallback when it's unreachable (
- **F07 — Dialogue + Street Writing** — **Noter + ref-text-transform.** The notebook IS Noter (§5.5): papers taken, notes left, letters received all render through the same text pipeline the estate's 
- **F08 — SROs + Nightlife** — **The governor (Wreck) + the world pipeline.** Sleep is a value-bearing transition: where you sleep sets dig risk (10–90% of carried cash) and banks cash-handle
- **F09 — Merch Economy** — **VanCan** — the bottle-depot payout suite. F09 is VanCan's payout math (69/21/10 split, floor/remainder rules) wearing a blanket: if the game's street ledger c
- **F10 — Respect / Status Ladder** — **The Wreck governor** — the deterministic state-transition verifier. F10 is its hardest public test: a promotion is exactly a Wreck transition (proposed state 
- **F11 — Rides Roster** — **Tricycle GIS (Cute City Tricycles).** The roster's handling/route model is the game's version of the trike fleet's real routing problem: vehicle class → legal
- **F12 — Traffic Fleet** — **TransLink repeater + Tricycle GIS.** The fleet is the repeater's mirror discipline: the repeater serves *real* vehicle positions with feed timestamps and labe
- **F13 — Cop pigs + cop radio** — - **The Exchange** — pig radio chatter and smart-tier pig brains are exchange calls on token budgets (F25). If the exchange stalls or substitutes badly, the pig
- **F14 — Service vehicles** — - **Tricycle GIS router** — service vehicles route on the same real-OSM pathfinding the Cute City trike work uses. If the router can't get an ambulance down a 1
- **F15 — Spray/paint system** — - **proof-ledger (pl wsign)** — every stroke set is Ed25519- signed with the author's key and verifiable against the published WSIG public key. F15 is wsign at 
- **F16 — Sleep-and-get-dug** — - **proof-ledger** — sleep is the save, and the locker is *ledger-verified* (spec §3.7/§408): the one thing that can never be dug is guaranteed by the same hash
- **F17 — Death, Tithe + Locker** — **Wreck's governor + proof-ledger.** Death is the highest-stakes state transition in the game: cash destroyed, respect zeroed, tithe deducted, locker contents p
- **F18 — Haunting (bloodstain replays, ghosts, dream stains)** — **proof-ledger (ref-hash-seal) + the event-driven haunting store (D1 index / R2 blobs).** Every replay a player watches is a sealed input log whose hash must ve
- **F19 — Fairy Phone (the secret ending)** — **Noter.** The reveal is that the block's hidden social network *is* a signed-envelope graph — and the player's own notebook is Noter (§5.5), syncing through No
- **F20 — Shop (cosmetics + slots, never power)** — **proof-ledger entitlements + Wreck's governor.** §7.4 makes every entitlement a ledger entry keyed to the account, verified server-side against itch purchase r
- **F21 — The RAG + newspaper boxes** — - **proof-ledger** — every issue is signed and hash-chained (RFC-001 §4.2); clients verify before display. A tampered issue that still renders breaks the suite'
- **F22 — Open publishing (boxes + walls)** — - **Noter** — player papers travel between blocks as Noter signed envelopes with version vectors (the federation protocol, RFC-001 §5). If envelopes can't carry
- **F23 — THE BOOKS (governor receipts in print)** — - **Wreck (governor)** — this is the governor's public proof (RFC-001 §3.1): every economic transition verified before it commits, receipts hash-chained. If THE
- **F24 — Credits alley** — - **proof-ledger** — the alley is only honest if the manifest is: hashes on the walls come from the signed manifest (manifest.jsonl), and a player with the publ
- **F25 — Exchange NPC Brains (smart tier)** — **The exchange** (lucidota-exchange: capability registry, exact-model binding, per-call receipts) and the **ai-router**. This feature is the exchange's first re
- **F26 — Federation (sovereign blocks)** — **Noter** — its signed-envelope federation protocol (envelope schema, version vectors, Merkle checks) gets its first adversarial multi-operator workload here: e
- **F27 — Offline-first + sync** — **eventd** — the estate's event bus and its doctrine (events primary, reads on player events, NEVER polling; the D1 row-read burn is the paid-for counterexample
- **F28 — Signed ownership ledger** — **The proof-ledger** — pl wsign, the WSIG key, and the hash-chained signature manifest get their first PUBLIC, third-party verification workload: strangers chec
- **F29 — Juice / Feedback Layer** — **The event doctrine (eventd pattern, in-client).** Juice is a pure consumer of the event bus (F32 / U-021): it owns no state worth saving and polls nothing. If
- **F30 — Sound** — **The offline bundle discipline (the print run) + the ai-router.** Audio is the fattest part of the offline bundle — 88 files before WO-20 adds stems and barks 
- **F31 — Mobile / Touch / Performance** — **The world-data pipeline (compile_world → chunks → collision grid), the same GIS discipline as the Tricycle GIS stack.** F31 is where that pipeline meets a hos
- **F32 — Saves + Event-Bus Contracts** — **The proof-ledger (wsign) + Noter federation envelopes.** U-022 requires the save to be Ed25519-signable JSON — the same canonical- JSON + detached-signature d

Full dossiers: docs/features/F01..F32. Implementation plans in
each dossier map to docs/production-package/PRODUCTION-PACKAGE.md
(U-001..U-150).

---

# PART IV — PROVE-OR-BREAK REGISTER

Findings where building this game broke another suite. Per
RFC-002 D6, a broken suite gets fixed to 10/10 itself; the game
never ships a workaround that hides it.

1. **ai-router model binding — BROKEN (found 2026-11-23).**
   32 comparative calls + 2 owner probes requested
   nim/nvidia/nemotron-3-ultra-550b-a55b; the 550B answered
   ZERO. Failover pool answered instead (poolside/laguna-xs-2.1
   x25, ministral-8b-2512 x7) with no signal in the response
   that a substitution occurred beyond the model field.
   Substitute drafts fabricated facts about both golden games
   (EV Nova "online sync", Hotline Miami "multiplayer", wrong
   dates) — all caught and discarded by the dossier agents.
   Fix lane: determine whether the 550B is down at NIM or
   mis-bound in the router pool; make substitution LOUD.
   Status: RESOLVED 2026-11-23. Root cause proven in the
   router source: body.model was never used for routing (the
   nim/ prefix convention was never implemented), efficiency
   lane ordering let Mistral answer before the NVIDIA lane
   was attempted, and the NVIDIA lane picked models by
   prompt size. NIM itself was never down — the 550B answers
   direct probes in 1.7–3.8 s. Fix deployed to the live
   router: "<lane>/<model>" requests are now hard pins (one
   lane, one model, loud 502 on failure) and every response
   carries x-model-requested / x-model-served /
   x-model-substituted headers. Live proof post-deploy:
   pinned 550B request served by nvidia/nemotron-3-ultra-
   550b-a55b itself in ~4 s, no substitution header; QA
   harness 47/47. Remaining knowns: gemma-4-31b-it hangs at
   NVIDIA's end (upstream), and the router's Gemini lane key
   appears dead (0/28) — both recorded, neither hidden.
2. **Production package path erratum — FIXED 2026-11-23.**
   WO-20 units cited client/audio.js; the real path is
   client/js/audio.js. Caught by dossier agent H, fixed in
   PRODUCTION-PACKAGE.md (5 occurrences), package re-signed.
3. **Validator header check — FIXED 2026-11-23.** The first
   validator run FAILED 16 dossiers whose headers recorded the
   substitution as requested-vs-answered IDs without the word
   "model". The check was wrong, not the dossiers; the rule now
   verifies the actual invariant (requested 550B named, or a
   FAILED record). Rust validator re-run: PASS.

---

---

# PART V — G4 SYSTEM SECTIONS (CONSOLIDATION v1, 2026-11-23)

*Assembled by Lane D from the G4 manual sections drafted inside
the committed lane receipts (receipts/*.md). Every section below
is its unit's draft, verbatim, attributed to its source receipt;
nothing was rewritten and nothing was invented. Where a later
committed receipt supersedes a line in an earlier draft, a marked
consolidation note says so and cites it. Receipts whose units
drafted no section are named in GAPS at the end. Census: 30
committed receipts — 21 with their own section below, 2 covered
by an explicit pointer to another unit's section, 7 in GAPS.*

Contents of Part V:

1. §STATUS (WO-005) [PREVIEW]
2. §RESPECT (WO-006) [PREVIEW]
3. §JOBS (WO-007, with the TIP-FIX addendum)
4. §THE DEPOT (U-016)
5. §SLEEP (WO-009)
6. §HAUNTING (WO-010, covering U-014)
7. §SURVIVAL (WO-008)
8. §WEATHER + CLOCK (WO-004)
9. §OFFLINE WEATHER (U-018)
10. §TRANSIT (U-010 + U-010 integration)
11. §THE EXCHANGE (U-015)
12. §THE BUFF (U-013)
13. §DAWN SETTLEMENT (U-011)
14. §THE BOOKS (U-012)
15. §CREDITS (U-017)
16. §TELEMETRY (WO-X02)
17. §ACCESSIBILITY (WO-X04 + WO-X04 follow-through)
18. §DIALS (WO-X01)
19. GAPS

## §STATUS — how a nobody becomes Block Royalty

*Source: receipts/WO-005-laneB.md (WO-005, Lane B). Marked
[PREVIEW] in the draft — in the systems build, lands in-game
with the HUD wiring.*

Your account is forever; your character is not. Rep lives on
the account and survives death. Tier, faction respect, and
cash-handled belong to the character and die with them.

The ladder: T0 Green, T1 Known, T2 Connected, T3 Respected,
T4 Block Royalty. Each step up needs three things at once —
enough rep, enough total cash handled, and (from T2) enough
respect with your best faction. All three are counted from
receipts by the governor, the game's referee. Your client
can claim anything it wants; the governor only believes the
receipt chain, and a forged or edited receipt breaks the
chain and freezes promotion until it is resolved. Thresholds
are dials the operator sets, not numbers welded into the
code — a tuned block can make royalty harder or cheaper
without a new build.

ELI25: imagine the block keeps a notebook of everything you
ever did, written in pen, pages glued together. Getting
promoted is showing the notebook, not telling a story.

## §RESPECT — four meters, every action costs somebody

*Source: receipts/WO-006-laneB.md (WO-006, Lane B). Marked
[PREVIEW] in the draft — in the systems build, lands in-game
with the jobs wiring.*

The block keeps four opinions of you: DEALERS, OUTREACH,
SECURITY, LAW, each from −100 to +100. Almost everything
you do moves two of them in opposite directions. Dealing
makes the dealers warmer and the law colder. Outreach work
does the reverse trade with the dealers. There is no action
that pleases everyone; that is the game.

Respect is a key ring. Crew work opens at DEALERS 30. A
couch to sleep on — the good sleep, the safe sleep — is an
outreach favour at OUTREACH 30. Dealer prices literally get
better as their meter climbs and worse as it falls. And LAW
is not a wanted star: it is weather. The colder the law's
opinion, the harder patrols lean — faster cars, wider eyes,
a floor of suspicion you cannot wait out. Warm it back up
the slow way, or live like weather is coming.

ELI25: four thermometers, one pair of hands — every time
you warm one up, you cool another one down. Doors around
the block are locked to thermometer readings, not keys.

## §JOBS

*Source: receipts/WO-007-laneC.md (WO-007, Lane C), with the
addendum from receipts/TIP-FIX-laneC.md (TIP-FIX, Lane C).*

Work is how the block learns your name. At T0 the board and
the depot are open: run errands for posted pay, haul cans to
the depot and get paid on the depot's count — the split is
69/21/10 and the receipt shows every cent. If more than a
fifth of your haul is rejects, the depot holds your share
under review and you get nothing until it clears. At T1 the
trike shop puts you on shifts: three fares a shift, chained
corner to corner, tips if the night likes you. Every cent
you handle is receipted, and receipts are what promotions
are made of — nobody ever got to T2 on a story. ELI25: jobs
pay cash, cash leaves a paper trail, and the paper trail is
your reputation. The depot's math never lies and never
rounds in your favour.

*Consolidation note: the "tips if the night likes you" line
above is superseded by the TIP-FIX addendum below — tips are
computed from the ride, never chanced (docs/CHANCE-DOCTRINE.md).*

### §JOBS addendum — why your tip is what it is (TIP-FIX)

Nobody rolls dice on your passenger. Your tip is your
driving: get there on the routed time, don't hit anything,
don't wander. The fare receipt shows the three parts —
fast, clean, direct — in cents, and the ride numbers behind
them. Drive a clean, quick, straight fare and the tip is
the full 30%. Bang the trike up and dawdle, and you'll watch
each part shrink for the reason it shrank. Same ride, same
tip, every time.

## §THE DEPOT

*Source: receipts/U-016-laneD.md (U-016, Lane D).*

The depot counts what you haul and pays on ITS count, never
yours. Rejects come off first; the rest pays ten cents a
container, split 69/21/10 — most of it goes back to the
people who filled the bags, your share is the 21, the house
keeps the remainder, and every cent of it is written in the
depot's book where anyone can check the seals. Bring a
dirty load — more than a fifth rejects — and your share is
held under review: nothing pays, nothing counts, until the
review clears or the house keeps it. The depot's math never
lies and never rounds in your favour. ELI25: the depot is a
scale, a ledger, and a judge, and all three are the same
machine.

## §SLEEP

*Source: receipts/WO-009-laneC.md (WO-009, Lane C).*

You sleep where you drop. Log off or collapse and your body
stays on the block, visible, holding whatever cash you
carried — and the block has diggers. A doorway is better
than open street, a squat better than a doorway, a shelter
bed better still; a couch someone owes you and the trike
cab are the safest beds in the game. Diggers take 10–90% of
cash on hand, never the locker, never your name. Wake up
dug and a dream stain shows you who did it. Sleep clean and
the night's cash banks toward status. ELI25: bed quality is
armour, the box by your bed is forever, and the street
charges rent in blood.

*Consolidation note: how a dig is decided was reworked
after this draft — flat chance rolls were deleted and
nights are now dealt input resolved by simulated detection
(docs/CHANCE-DOCTRINE.md; receipts/CHANCE-FIX-laneC.md,
which drafted no manual section of its own — see GAPS).
The spot ladder and the stakes above stand as written.*

## §HAUNTING

*Source: receipts/WO-010-laneC.md (WO-010, Lane C).*

Your account outlives you. Rep, cosmetics and the 4-slot
locker persist; cash, gear and respect die with the
character, and death takes a 10% rep tithe. Every death
leaves a bloodstain holding your last 30 seconds as a
sealed input log — anyone who touches it watches the real
inputs, and a tampered log will not play. Sleepers can be
dug for 10–90% of cash on hand; the locker cannot be dug,
ever. Dream stains let the dug watch the digger's whole
lap. ELI25: dying costs you a tenth of your name and
everything in your pockets, but the box by your bed is
forever.

*Consolidation note: U-014 (stain cinema,
receipts/U-014-laneC.md) drafted no separate section; its
receipt states this section covers the cinema: "the block
remembers what the block watches."*

## §SURVIVAL

*Source: receipts/WO-008-laneA.md (WO-008, Lane A).*

Three things are always eating you: hunger, the wet cold,
and being awake. Eat when you can — food costs money and
the day resets nothing. Rain is real Vancouver rain; get
under cover or get soaked, and a soaked sleep barely counts
as sleep. Stay awake too long and you will collapse where
you stand. And the night presses in: from ten the block
gets meaner, three to four in the morning is the worst of
it, and seven is when it breaks. Daylight is when the block
does business — be awake for that part.

## §WEATHER + CLOCK

*Source: receipts/WO-004-laneA.md (WO-004, Lane A).*

The game's clock is Vancouver's clock and its weather is
Vancouver's weather, read from Open-Meteo. When the network
is down the game says OFFLINE MODEL and runs a fixed rain
prior — it never invents a forecast. Rain and cold are
survival pressures, exposed as numbers to the survival
model; every threshold is an operator dial.

## §OFFLINE WEATHER

*Source: receipts/U-018-laneD.md (U-018, Lane D).*

The block keeps its last weather. When the network dies,
the game serves the most recent real Open-Meteo reading it
cached and labels it with its true age — headers and a
skidzCache field say exactly how stale it is. If no reading
was ever cached, the request fails and the game's OFFLINE
MODEL label shows instead; nothing is fabricated. Cache
versions are stamped from config (SW_CACHE.version): bump
the dial and every old cache is deleted on the next
activate. How: network-first on fetch events only. Why:
WO-011's exit gate is a full life played with networking
disabled, and a stale-but-labelled sky beats a silent fake
one. ELI25: the game remembers the last real weather report
like a note on the fridge — it tells you when the note was
written, and if there is no note it says so.

## §TRANSIT

*Source: receipts/U-010-laneA.md (U-010, Lane A), with the
addendum from receipts/U-010-integration-laneA.md
(U-010 integration, Lane A).*

Transit runs on the real TransLink feed through the estate
repeater. When the repeater has no key or is down, the game
runs its bundled schedule simulation and the HUD says
SIMULATED TRANSIT with the reason. Vehicles are
interpolated from feed timestamps; boarding is wait, board,
ride, alight — for buses, SkyTrain and SeaBus alike.

*Addendum (U-010 integration):* Buses no longer teleport
you. Stand at a stop, wait, board, ride, get off at the
next stop — and a moving bus in the street will still ruin
your day if you cross in front of it.

## §THE EXCHANGE — why people say what they say

*Source: receipts/U-015-laneC.md (U-015, Lane C).*

Nobody on the block talks by dice roll. What an NPC offers
you is read off who you are to them: your tier, your
standing with their faction, the hour. Earn the dealers'
respect and the prices and the offers change where you can
see them change. Every NPC also has a head full of things
to say — and a budget for saying them. While it lasts, they
speak from the state of the block. When it runs dry, they
fall back on the lines they have said a thousand times. You
can watch it happen, and the ledger can prove it happened.

## §THE BUFF

*Source: receipts/U-013-laneC.md (U-013, Lane C).*

Every dawn the city sends its saddest crew to paint your
work back into the wall. They work in order, they only have
so much beige in the truck, and a piece that survives the
nights earns its author a little name for every hour it
stood. Buff enough pieces and their foreman, Doreen, starts
leaving notes in your notebook rating what she destroyed —
sorry, it was beautiful, paint again. Rain is a co-author:
paint laid in a storm streaks as it dries, and the streaked
version is the one that's yours. ELI25: the wall belongs to
everyone in turns, the crew are people too, and one of them
is definitely painting on the side.

## §DAWN SETTLEMENT

*Source: receipts/U-011-laneD.md (U-011, Lane D).*

At seven the block settles its books. Everything the night
did — every stain laid, every sleeper dug or left sleeping,
every can the depot counted, every wall the buff crew took
down — folds into one sealed settlement, printed in the
morning paper. The buff crew's longevity rep lands at dawn
and not before; depot money still held under review stays
held, in print, until the review resolves. A night settles
once. If any book in the pile doesn't verify, nothing
settles and the paper says why. ELI25: night is when things
happen; dawn is when they become true.

## §THE BOOKS

*Source: receipts/U-012-laneD.md (U-012, Lane D).*

Every morning the RAG prints the books — the block's own
ledger, folded from the governor's receipts: what your
account holds, what this life has handled, every faction
move, every burn, each line stamped with its seal. If the
chains verify, the paper says so. If they don't, the paper
says THAT, in the same size type. Nobody edits the books —
not you, not the house, not the paper. ELI25: the newspaper
doesn't keep the score; it reads the score out loud, and
the score is receipts.

## §CREDITS

*Source: receipts/U-017-laneC.md (U-017, Lane C).*

When you're done playing, walk the alley. It's off Gastown,
it takes four minutes, and everything this game claims is
on its walls: who built it, every organelle with the hash
of its signed code, every data source with its licence —
the map itself is OpenStreetMap, ODbL, and the receipts are
in the provenance file. If a hash on that wall ever stops
matching the ledger, the wall is lying and the test suite
will say so. On the RAG office door you'll find the block's
dials, posted and sealed: the buff rate, the dig chances,
the death tithe, all of it. When the operator turns a dial,
the posting changes within the hour, new seal, no quiet
edits. ELI25: the credits aren't a screen you skip. They're
a street you walk, and the street is the receipt.

*Consolidation note: "the dig chances" above predates the
chance-doctrine rework — digs are now dealt and simulated,
not chanced (docs/CHANCE-DOCTRINE.md;
receipts/CHANCE-FIX-laneC.md — see GAPS). The dials-door
claim itself stands: the door posts dials, whatever the
dials currently govern.*

## §TELEMETRY

*Source: receipts/WO-X02-laneB.md (WO-X02, Lane B).*

The game keeps a log of your own receipts — every rep
grant, every cent handled, every promotion — on your own
machine, in your own save. It is the same numbers the game
shows you, kept in order. Nothing is sent anywhere; there
is no code in the game that could send it. If you want a
copy, the game exports it as a file, and the file is yours.

## §ACCESSIBILITY

*Source: receipts/WO-X04-laneA.md (WO-X04, Lane A), with
the addendum from receipts/WO-X04-followthrough-laneA.md
(WO-X04 follow-through, Lane A).*

Text size is a dial (UI.setTextScale, 0.8–1.6×, default 1)
applied to every HUD font. Factions are coded three ways at
once — colour (Okabe–Ito safe palette), glyph, and label in
text; shape markers on canvas — so no information rides on
colour alone. Touch targets are at least 44 px
(INPUT_DIALS.touchTargetMinPx), enforced on every action
button and the joystick zone at bind time.

*Addendum (WO-X04 follow-through):* At large text sizes the
HUD wraps onto extra rows and menu panels grow to fit their
titles — text never runs off the screen. Prompts drawn on
the canvas are buttons too: any prompt that names an action
can be tapped, and its tap area is at least 44 px even when
the drawn box is smaller.

## §DIALS

*Source: receipts/WO-X01-laneA.md (WO-X01, Lane A). The
unit's G4 section is a pointer, kept verbatim:*

docs/DIAL-SHEET.md is the manual's dial chapter (meaning +
current value for every dial, retune instructions at the
top). Fold into docs/manual/SKIDZ-MANUAL.md at integration.

*Consolidation note: in v1 the fold-in is this pointer —
the dial chapter itself lives at docs/DIAL-SHEET.md and is
not duplicated here, so the sheet stays the single source.*

## GAPS

Committed receipts whose units drafted no G4 manual section.
Each is named here instead of being silently absent:

- **CHANCE-FIX** (receipts/CHANCE-FIX-laneC.md, Lane C) —
  no manual section drafted. The unit deleted the flat
  chance rolls from sleep and buff under
  docs/CHANCE-DOCTRINE.md; its player-facing consequences
  are carried by the consolidation notes on §SLEEP and
  §CREDITS above, but no §CHANCE section exists.
- **CREDITS-REPOST** (receipts/CREDITS-REPOST-laneC.md,
  Lane C) — no manual section drafted; credits-wall data
  maintenance for §CREDITS (U-017's section, above).
- **WO-004-wiring** (receipts/WO-004-wiring-laneB.md,
  Lane B) — no manual section drafted; a wiring unit, and
  §WEATHER + CLOCK (WO-004, Lane A) stands for the system.
- **WO-011-harness** (receipts/WO-011-harness-laneB.md,
  Lane B) — no manual section drafted; the full-life
  acceptance harness has no player-facing surface.
- **WO-011-readiness** (receipts/WO-011-readiness-laneB.md,
  Lane B) — no manual section drafted; offline audit + save
  hygiene for the WO-011 exit gate.
- **WO-X03** (receipts/WO-X03-laneD.md, Lane D) — no manual
  section by design, per its own receipt: a test harness
  has no player-facing surface; its documentation is the
  receipt and the header comment in the file.
- **WO-X05** (receipts/WO-X05-laneA.md, Lane A) — no manual
  section drafted; a frame-budget performance probe that
  changed no client files.
- **DEPOT-SWAP** (receipts/DEPOT-SWAP-laneD.md, Lane D) —
  NOT a gap: its receipt states the manual section is
  unaffected and points at the §JOBS depot paragraph
  (WO-007), which is included above; the swap proof shows
  the behaviour the paragraph describes does not change.
- **U-014** (receipts/U-014-laneC.md, Lane C) — NOT a gap:
  covered by §HAUNTING per its own receipt (see the note
  under §HAUNTING above).
- **Structure** — the drafts arrived as single prose blocks,
  several with an explicit ELI25 line. The SupDox Law of
  Root target shape is how-to + why + ELI25 per system; v1
  preserves the drafts verbatim rather than rewriting them,
  so the re-cut into that shape is open editorial work,
  named here instead of silently done.
- **Uncommitted receipts** — receipts/GAP-FIXES-laneB.md
  exists in the working tree but is not committed; it is
  outside this consolidation's committed-receipt census and
  folds in when it lands.

---

*Manual ends. The game is cute, the game is shitty, the game
works — and where it doesn't, this register says so.*
