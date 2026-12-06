# SKIDZ ON THE BLOCK — THE MANUAL

SupDox manual, v0.1, assembled 2026-11-23 by the factory owner
from the validated feature dossiers (validator: PASS, 32/32).
Publisher: Cute City (skidZontheblock). World: the Downtown
Eastside at 32 px/m — 220,589 × 181,675 px, 6,893 × 5,677 m —
with 2,157 real building footprints and real Vancouver time.
(`docs/WORLD-SCALE.md` is the frame authority; the `8 px/m` in
the v0.1 masthead and in the older feature dossiers is the
superseded frozen-extract frame, re-stated here 2026-12-06.)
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

*Consolidation v1.1 (Lane D, Wave 4, 2026-11-23): the six
receipts that sat in GAPS at v1 — CHANCE-FIX, CREDITS-REPOST,
WO-004-wiring, WO-011-harness, WO-011-readiness, WO-X05 —
now have sections (§SLEEP-CHANCE, the §CREDITS addendum, the
§WEATHER + CLOCK addendum, §FULL-LIFE, §SAVES, §PERFORMANCE),
written as marked consolidation drafts from their receipts
and the module sources; where a receipt is silent on
something a section needs, the section says so. GAPS now
names only what is still owed, including the receipts
committed after the v1 census.*

*Consolidation v1.2 (Lane D, Wave 4, 2026-11-23): the Law
of Root re-cut (how-to + why + ELI25) has landed for seven
sections — §SLEEP, §SLEEP-CHANCE, §SAVES, §FULL-LIFE,
§PERFORMANCE, and the §WEATHER + CLOCK and §CREDITS
addenda. The sections still awaiting the same re-cut are
named in GAPS under Structure; that list is the follow-on
unit.*

*Consolidation v1.3 (Lane D, Wave 5, 2026-11-23): fresh
census at commit 3905fe8 — 42 committed receipts, every one
accounted for: 30 with their own section below, 6 covered
by an addendum inside another unit's section (TIP-FIX,
WO-004-wiring, U-010-integration, CREDITS-REPOST,
WO-X04-followthrough, DIAL-SHEET-ADDENDUM), 2 by an explicit
pointer (DEPOT-SWAP, U-014), 1 with no section by design
(WO-X03), and Lane D's 3 consolidation receipts embodied in
these intro notes. The post-census fold-in named at v1.1 is
closed: §CORNERS, §ZONE STATUS, §WHO STANDS WHERE and
§ENCOUNTERS are transcribed verbatim from Lane C's receipt
drafts; §ADAPTER, §GOVERNOR ONLINE, §BUNDLE and §ART PASS
are marked consolidation drafts from receipts that drafted
no section; DIAL-SHEET-ADDENDUM rides as an addendum under
§DIALS. Receipts landing after this census are named in
GAPS as the tail.*

*Consolidation v1.4 (Lane D, Wave 5, 2026-11-23): the Law
of Root re-cut is complete for the list named at v1.2 —
fifteen sections re-cut (§STATUS, §RESPECT, §JOBS,
§THE DEPOT, §HAUNTING, §SURVIVAL, §WEATHER + CLOCK,
§TRANSIT, §THE EXCHANGE, §THE BUFF, §DAWN SETTLEMENT,
§THE BOOKS, §CREDITS, §TELEMETRY, §ACCESSIBILITY — main
sections where a section carries addenda), with fact
preservation checked programmatically against the drafts.
§DIALS is excepted with its reason recorded in the section
and in GAPS. The sections still standing in verbatim draft
shape are named in GAPS under Structure.*

*Consolidation v1.5 (Lane D, Wave 6, 2026-11-23): fresh
census at commit e68c528 — 47 committed receipts, every one
accounted for: the 42 of the v1.3 census, the three receipts
that landed after it and were named as the tail
(HAUNTINGS-CURATED, TRANSIT-LIVE, TRANSIT-DWELL-FIX), and
Lane D's two Wave 5 consolidation receipts (MANUAL-CENSUS2,
MANUAL-ROOT2), embodied in these intro notes per the
MANUAL-V1 precedent. The tail is folded in here:
HAUNTINGS-CURATED's draft is transcribed as §THE SHIPPED
HAUNTS; TRANSIT-LIVE (a marked consolidation draft — its
receipt drafted no section) and TRANSIT-DWELL-FIX (its
coordinator receipt's draft, already in Law of Root shape)
ride as addenda under §TRANSIT. Work still in flight when
this census was taken is named in GAPS as the new tail.*

*Consolidation v1.6 (Lane D, Wave 6, 2026-11-23): the
final Law of Root re-cut has landed. The four v1.3
verbatim transcriptions (§CORNERS, §ZONE STATUS, §WHO
STANDS WHERE, §ENCOUNTERS), the v1.5 transcription of the
same class (§THE SHIPPED HAUNTS), and the three addenda
still standing in draft shape (the §JOBS TIP-FIX addendum,
the §TRANSIT U-010-integration addendum, the
§ACCESSIBILITY follow-through addendum) are re-cut into
how-to + why + ELI25, with fact preservation checked
programmatically against the drafts. The §TRANSIT addenda
added in v1.5 were written in the shape. Part V now stands
entirely in Law of Root shape, with one exception: §DIALS,
excepted by design with its reason recorded in the section
and in GAPS (§OFFLINE WEATHER was shaped inline in its v1
draft). The GAPS Structure entry is closed; what remains
in GAPS is WO-X03 (no section by design), the two pointers
(DEPOT-SWAP, U-014), and the live tail of receipts newer
than the v1.5 census.*

*Consolidation v1.7 (Lane D, Wave 7, 2026-11-23): fresh
census at commit 81cce9b — 54 committed receipts, every
one accounted for: the 47 of the v1.5 census, Lane D's two
Wave 6 consolidation receipts (MANUAL-CENSUS3,
MANUAL-ROOT3) embodied in these intro notes per the
standing precedent, and the five receipts the v1.5 tail
named or that landed beside them — WO-102, WO-103,
BUNDLE-REFRESH, WO-X07, U-030. The tail is folded in
here: WO-102's, WO-103's, U-030's and WO-X07's G4 drafts
are transcribed verbatim as §SYNC, §HAUNTING SERVICE,
§ZONE UI and §PRESS KIT; BUNDLE-REFRESH drafted no
section and rides as a marked consolidation addendum
under §BUNDLE. Three of the four transcriptions carry
their why and ELI25 inline, as drafted; §ZONE UI's draft
carries neither marker and stands in draft shape, named
in GAPS as the next pass's re-cut. Receipts landing after
this census are named in GAPS as the new tail.*

*Consolidation v1.8 (Lane D, Wave 9, 2026-11-23): fresh
census at commit 19b3cf7 — 67 committed receipts, every
one accounted for: the 54 of the v1.7 census and thirteen
more. Lane D's MANUAL-CENSUS4 is embodied in these intro
notes per the standing precedent. The rest are folded in
here: the G4 drafts of U-019, U-020, U-029b, U-031,
WO-104, WO-108 and STALL-RECONCILE are transcribed
verbatim as §DAY, §STALE WEATHER, §MERCH ZONES, §THE
PEOPLE, §NOTES, §MANUALS IN-WORLD and §THE TWO MAPS;
DEPOT-LIVE's and DAWN-LIVE's drafts ride as addenda
under §THE DEPOT and §DAWN SETTLEMENT; U-021 drafted no
section and is a marked consolidation draft (§BUS);
U-022 directed an addendum and has one, written as a
marked consolidation draft under §SAVES;
CREDITS-WEATHER-RECUT drafted no section and needs
none — a credits-wall maintenance receipt, accounted in
GAPS. §ZONE UI is re-cut into Law of Root shape: the
why the v1.7 pass named as missing stands in its
receipt's body (the plate only reads the feed's record,
one derivation home for every surface, never colour
alone), and fact preservation against the v1.7
transcription is checked in receipts/MANUAL-CENSUS5-
laneD.md. §THE TWO MAPS is this book's record of the
zone-frame defect: the geography sections describe the
zone systems as built and proven in the compiled frame
and do not claim playable-frame truth until Lane C's
Wave 10 reconciliation lands. The WO-108 snapshot is
regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v1.9 (Lane D, Wave 10, 2026-11-23): fresh
census at commit 4a05176 — 75 committed receipts, every
one accounted for: the 67 of the v1.8 census and eight
more. Lane D's MANUAL-CENSUS5 is embodied in these intro
notes per the standing precedent. The rest are folded in
here: WO-105's G4 draft is transcribed verbatim as
§PAPERS; U-023's and U-025's drafts are transcribed
verbatim as §PERSISTENT CLOCK and §OFFLINE CHAIN
(U-025's run also closes U-024 on evidence — the cache
layer's acceptance, recorded in that section);
FULL-LIFE-LIVE's draft rides as an addendum under
§FULL-LIFE; BUNDLE-REFRESH2's draft rides as an addendum
under §BUNDLE; PERF2 drafted no section and rides as a
marked consolidation addendum under §PERFORMANCE;
ZONE-FRAME's draft is transcribed under §THE TWO MAPS
as its resolution — Lane C's zone-frame reconciliation
has landed, the zones are recompiled in the playable
frame, and the v1.8 caution on the geography sections
is lifted: they now describe playable-frame truth,
re-proven on real geography by that receipt. §PAPERS
stands in draft shape (its receipt's draft carries no
Root markers) and joins the re-cut list named in GAPS.
The WO-108 snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.0 (Lane D, Wave 11, 2026-11-23): fresh
census at commit da4d96c — 82 committed receipts, every
one accounted for: the 75 of the v1.9 census and seven
more. Lane D's MANUAL-CENSUS6 is embodied in these intro
notes per the standing precedent. The rest are folded in
here: WO-106's and WO-107's G4 drafts are transcribed
verbatim as §WALLS and §COGNITION (both carry the Law of
Root shape as drafted); U-034's and U-035's drafts are
transcribed as §TINA'S ROUND and §RAIN ON THE BLOCK and
re-cut into the shape in this same pass; DIALS2 rides as
an addendum under §DIALS, as its receipt directs;
REGRESSION-REFRESH is accounted in GAPS — a harness
receipt of the WO-X03 class, its standing result
recorded there. The re-cut list named at v1.9 is closed:
§THE PEOPLE, §MERCH ZONES, §THE TWO MAPS and §PAPERS
are re-cut into how-to + why + ELI25, with fact
preservation checked programmatically against their
drafts (token sets and results in
receipts/MANUAL-CENSUS7-laneD.md). Part V's system
sections now stand entirely in Law of Root shape, with
the one standing exception: §DIALS, excepted by design
with its reason recorded in the section and in GAPS.
The WO-108 snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.1 (Lane D, Wave 12, 2026-11-23): fresh
census at commit 924ea59 — 88 committed receipts, every
one accounted for: the 82 of the v2.0 census and six
more. Lane D's MANUAL-CENSUS7 is embodied in these intro
notes per the standing precedent. The rest are folded in
here: U-033's draft is transcribed as §FRIDAY NIGHT
KIDS, SPEND's as §SPEND (its draft carries the Law of
Root layers inline, as drafted), and U-036's as §THE
BOOKS OF THE BLOCK; the two drafts that carry no Root
markers (§FRIDAY NIGHT KIDS, §THE BOOKS OF THE BLOCK)
are re-cut into the shape in this same pass, on the
v2.0 precedent, with fact preservation checked
programmatically (receipts/MANUAL-CENSUS8-laneD.md).
DIALS2's receipt was updated in place after the v2.0
census (the addendum's final state: 33 registries
sheeted, the door gap at 11, the checker at 104/104)
and the addendum under §DIALS is brought to that final
state here. WIRING-DETERMINISM and PLAYTEST-KIT drafted
no section and are accounted in GAPS. The WO-108
snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.2 (Lane D, Wave 13, 2026-11-23): fresh
census at commit 82f5db1 — 93 committed receipts, every
one accounted for: the 88 of the v2.1 census and five
more. Lane D's MANUAL-CENSUS8 is embodied in these intro
notes per the standing precedent, and its PHASE0-EXIT
sheet is accounted in GAPS (a docs deliverable; the
sheet is its own documentation, maintained on the
sheet). The rest are folded in here: U-038's draft is
transcribed as §THE ASK and re-cut into the shape in
this same pass, with fact preservation checked
programmatically (receipts/MANUAL-CENSUS9-laneD.md);
BUNDLE-REFRESH3 rides as the §BUNDLE addendum its draft
directed, transcribed verbatim; PERF3, which drafted no
section, rides as a marked consolidation addendum under
§PERFORMANCE. Lane B's diverged-chain resolution (Wave
8, Unit 2) has still not landed as a receipt — it is
named in GAPS as the tail again, not chased. The WO-108
snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.3 (Lane D, Wave 14, 2026-11-23): fresh
census at commit 65431dd — 102 committed receipts, every
one accounted for: the 93 of the v2.2 census and nine
more. Lane D's MANUAL-CENSUS9 is embodied in these intro
notes per the standing precedent, and its SESSION-ZERO
receipt is accounted in GAPS (a docs deliverable; its
documentation is the findings file it filled and the
exit sheet's Session Zero note). The rest are folded in
here: DIVERGENCE's G4 draft is transcribed as
§RESOLUTION and re-cut into the shape in this same pass,
with fact preservation checked programmatically
(receipts/MANUAL-CENSUS10-laneD.md) — the tail item the
v2.1 and v2.2 censuses carried is closed; WO-201's and
WO-202's drafts are transcribed verbatim as §THE LEDGER
OF THINGS YOU OWN and §DRESSED FOR THE HAUNTING (both
carry their Law of Root layers inline, as drafted);
MAP-RENDER's draft is transcribed verbatim as §MAP
RENDER (the shape as drafted); PERF4, which drafted no
section, rides as a marked consolidation addendum under
§PERFORMANCE; Lane A Wave 14's two acceptance harnesses
(ENTITIES-UPDATE-ACCEPTANCE, STALE-TRAFFIC-ACCEPTANCE)
are accounted in GAPS without sections, with their
standing results recorded there. §SPEND gains pointer
lines to §RESOLUTION — the settlement pair. The WO-108
snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.4 (Lane D, Wave 15, 2026-11-23): fresh
census at commit 533635a — 109 committed receipts, every
one accounted for: the 102 of the v2.3 census and seven
more. Lane D's MANUAL-CENSUS10 is embodied in these intro
notes per the standing precedent. Folded in here: Lane
C's population pass — ZONE-DERIVATION as §THE REST OF
THE BLOCK and POPULATION as §THE CENSUS, both
consolidation sections written in the Law of Root shape
in this pass (their receipts drafted no sections), with
fact preservation checked programmatically
(receipts/MANUAL-CENSUS11-laneD.md) — the tail the v2.2
and v2.3 censuses carried is closed; Lane B's WO-203
draft is transcribed verbatim as §THE BRIDGE FARE (its
layers inline, as drafted); PERF5, which drafted no
section, rides as a marked consolidation addendum under
§PERFORMANCE — the composed play-state baseline, the
integration pass's before-number. Two of the seven are
accounted in GAPS without sections: PLAYTEST-KIT2 and
PRESSKIT-TECH, both docs deliverables. The WO-108
snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.5 (Lane D, Wave 16, 2026-11-23): fresh
census at commit 10370c6 — 115 committed receipts, every
one accounted for: the 109 of the v2.4 census and six
more. Lane D's MANUAL-CENSUS11 is embodied in these intro
notes per the standing precedent. Folded in here:
CREDITS-DOOR's G4 draft is transcribed as §THE DOOR and
MERCH-DIALS' as §MERCH DIALS, both re-cut into Law of
Root shape in this same pass (their drafts carry no Root
markers), with fact preservation checked programmatically
(receipts/MANUAL-CENSUS12-laneD.md); DOOR2, which drafted
no section, rides as a marked consolidation addendum
under §THE DOOR — the follow-through that wires the
episodes registry the door fix named; BUNDLE-REFRESH4
rides as the §BUNDLE addendum its draft directed,
transcribed verbatim; REGRESSION-REFRESH2 is accounted
in GAPS — a harness receipt of the WO-X03 class, its
standing result recorded there. Lane B's WO-301 has
still not landed as a receipt — it is named in GAPS as
the tail again, not chased. The WO-108 snapshot is
regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.6 (Lane D, Wave 17, 2026-11-23): fresh
census at commit 5f7f07f — 124 committed receipts, every
one accounted for: the 115 of the v2.5 census and nine
more. Lane D's MANUAL-CENSUS12 is embodied in these
intro notes per the standing precedent. Folded in here:
WO-301's G4 draft is transcribed verbatim as §THE ZONE,
OCCUPIED and U-037's as §THE TRAIN VENDOR (both carry
their Law of Root layers inline, as drafted); U-039's
draft, which carries no Root markers, is re-cut into
Law of Root shape in this same pass as §THE TAX, and
POLLER's single-paragraph statement is re-cut the same
way as §TWO FEEDERS — both on the v2.0–v2.2 precedent,
with fact preservation checked programmatically
(receipts/MANUAL-CENSUS13-laneD.md). DOOR3's closure
draft and Lane A's two reconciliation drafts (DIALS3,
DIALS4) are transcribed verbatim as addenda under
§THE DOOR — the door's missing list now stands EMPTY,
and the manual says so in the section itself; DIALS4
also rides as a marked addendum under §DIALS, bringing
the pointer's state current (the checker at 122/122
against the closed door). EXIT-SHEET-REVERIFY is
accounted in GAPS — a docs deliverable of the
PHASE0-EXIT class. REGRESSION-REFRESH3 (this wave's
Unit 1) lands after this census by construction and
is named in GAPS as the tail, its standing result
recorded there. The WO-108 snapshot is regenerated in
this same commit (client/data/manual-index.json), per
the drift rule in receipts/WO-108-laneD.md. Receipts
landing after this census are named in GAPS as the
new tail.*

*Consolidation v2.7 (Lane D, Wave 18, 2026-11-23): fresh
census at commit 6ea2c35 — 129 committed receipts, every
one accounted for: the 124 of the v2.6 census and five
more. Lane D's MANUAL-CENSUS13 is embodied in these
intro notes per the standing precedent. Folded in here:
U-040's G4 draft is transcribed verbatim as §DUG WHILE
YOU WERE GONE (the draft carries the Law of Root shape
in bold-marker form, as drafted); Lane B's WO-302 and
WO-303 drafts, which carry no Root markers, are re-cut
into Law of Root shape in this same pass as §BLOCK
PARTY NIGHTS and §GIVING THINGS AWAY, on the v2.0–v2.2
precedent, with fact preservation checked
programmatically (receipts/MANUAL-CENSUS14-laneD.md).
REGRESSION-REFRESH3 is accounted in GAPS — a
test-harness receipt of the WO-X03 class; its standing
result is recorded there. This wave's manifest refresh
(REGRESSION-REFRESH4) lands after this census by
construction and is named in GAPS as the tail. The
WO-108 snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.8 (Lane D, Wave 19, 2026-11-23): fresh
census at commit d36dc8d — 138 committed receipts, every
one accounted for: the 129 of the v2.7 census and nine
more. Lane D's MANUAL-CENSUS14 is embodied in these
intro notes per the standing precedent. Folded in here:
the coordinator's integration pass, landed at last —
INTEGRATION-S1's G4 draft is transcribed verbatim as
§INTEGRATION and INTEGRATION-S2's as its addendum, both
carrying their Law of Root layers inline, as drafted;
this wave's acceptance pack is written in the Law of
Root shape at fold-in as §INTEGRATION VERIFICATION, a
consolidation draft on the v2.4 precedent, its standing
result 8/10 with the two reds named in the section
itself. Lane C's U-041 and U-042 drafts are transcribed
verbatim as §TALKING ON THE BLOCK and §REGISTERS,
carrying their layers inline, as drafted, and
Lane B's WO-401 draft as §THE OPERATOR, transcribed
and re-cut into Law of Root shape in this pass — the
draft carries no Root markers. DOOR4's draft
rides as the third addendum under §THE DOOR, transcribed
verbatim, and DIALS5 rides as a marked consolidation
addendum under §DIALS, written in the shape — the door
at 38, the DOOR3+PARTY set closed, the checker at
125/125, and FEDERATION_DIALS the one name in pencil.
REGRESSION-REFRESH4 is accounted in GAPS — a
test-harness receipt of the WO-X03 class; its standing
result is recorded there. The WO-108 snapshot is
regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v2.9 (Lane D, Wave 20, 2026-11-23): fresh
census at commit 2b9f7a8 — 143 committed receipts, every
one accounted for: the 138 of the v2.8 census and five
more (DIALS5's receipt was amended in place in the same
window — its §5 bundle-skip note — and its v2.8 addendum
stands). Lane D's MANUAL-CENSUS15 is embodied in these
intro notes per the standing precedent. Folded in here:
INTEGRATION-S3's G4 lines ride as a third addendum under
§INTEGRATION, re-cut into Law of Root shape in this pass;
§INTEGRATION VERIFICATION is brought to its final shape
— the pack's design and its 8/10 standing result, with
the two FAILs (f3 the jam purse, f4 the haunt pointer)
named as open items owned by the S4 micro-stream, not
smoothed over, and INTEGRATION-S3's decomposition of
both recorded beside them; Lane C's U-043 and U-044
drafts are transcribed verbatim as §THE WORD ON YOU and
§WHERE YOU'RE STANDING and U-045's as §THE BOX, all
carrying their Law of Root layers inline, as drafted;
Lane B's WO-402 draft is transcribed as §TRAVELLING and
re-cut into Law of Root shape in this pass — the draft
carries no Root markers. No S4 receipt, no U-043
v1-entities hookup receipt and no bundle v5 receipt
exists at this census; they are named in GAPS as the
new tail, not chased. The WO-108 snapshot is
regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v3.0 (Lane D, Wave 21, 2026-11-23): fresh
census at commit a7c779d — 150 committed receipts, every
one accounted for: the 143 of the v2.9 census and seven
more. Lane D's MANUAL-CENSUS16 is embodied in these
intro notes per the standing precedent. Folded in here:
Lane B's WO-403 draft is transcribed as §SYNDICATION
and re-cut into Law of Root shape in this pass — the
draft carries no Root markers, and Phase 4
(WO-401..403) stands complete with it; Lane C's
U-043-HOOKUP addendum draft is transcribed verbatim
under §THE WORD ON YOU (its layers inline, as
drafted) — the conversation now opens in the loop,
its condition met and its wiring landed; DIALS6 rides
as a marked consolidation addendum under §DIALS,
written in the shape — DIALOGUE_UI_DIALS sheeted, the
tree at 40 registries, the door at 39, the checker at
128/128, and FEDERATION_DIALS alone in pencil, its
door wiring still in flight (DIALS7's combined
conditional receipt confirms the key has not landed).
PRESSKIT2, SESSION-ONE and DIALS7-ITCHZIP5 are
accounted in GAPS — docs and conditional receipts
whose documentation is the deliverable and the
receipt. §INTEGRATION VERIFICATION gains a rider, not
its final shape: the S4 micro-stream's code has
landed in five commits, but no INTEGRATION-S4
receipt and no pack re-run is committed at this
census, so the section's standing verified table
remains the 8/10 of v2.9, f3 and f4 open — the final
shape waits on the receipt, and GAPS names it. The
WO-108 snapshot is regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v3.1 (Lane D, Wave 22, 2026-11-23): fresh
census at commit b953ece — 160 committed receipts, every
one accounted for: the 150 of the v3.0 census and ten
more. Lane D's MANUAL-CENSUS17 is embodied in these
intro notes per the standing precedent. Folded in here:
§INTEGRATION VERIFICATION takes its FINAL shape at
last — INTEGRATION-S4's pack table transcribed
verbatim (10/10, probes unedited), f3 and f4 closed
with the mechanisms and closes S4's receipt states,
and three runs cited (S4's own final run, the
coordinator's independent re-run, Lane A's run against
the bundled tree); INTEGRATION-S4's G4 lines ride as a
fourth addendum under §INTEGRATION, re-cut into Law of
Root shape in this pass, closing the disagreement the
INTEGRATION-S3 addendum left open; INTEGRATION-S5's
§THE BOX draft rides as the addendum under §THE BOX,
transcribed verbatim, its layers inline as drafted —
the box is driven by the host now; DOOR5's draft rides
as the addendum under §THE DOOR, transcribed verbatim —
FEDERATION_DIALS hangs on the door and the missing
list stands empty; DIALS7 rides as a marked
consolidation addendum under §DIALS, written in the
shape — the closure flip landed, EXPECTED_MISSING is
[] and the checker asserts closure outright at 128/128
with zero named gaps; U-046's draft is transcribed
verbatim as §THE ROSTER, its layers inline as drafted;
DEPLOY-PATH's draft is transcribed verbatim as
§THE DEPLOY PATH, carrying the root shape as drafted;
BUNDLE-REFRESH5's draft rides as the addendum under
§BUNDLE, transcribed verbatim — the bundle is the
integrated game, stamped skidz-bundle-v5-0ef791dc614e,
the Edge profiles excluded by rule. ITCH-ZIP5 and
SESSION-ONE-W21 are accounted in GAPS — a package
receipt and a docs deliverable whose documentation is
the deliverable and the receipt. This wave's Session
One run (against bundle v5) and regression manifest
refresh land after this census by construction and are
named in GAPS as the tail. The WO-108 snapshot is
regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipts landing after this
census are named in GAPS as the new tail.*

*Consolidation v3.2 (S6b, 2026-11-23): the closure wave
folded in. The seven CLOSURE receipts (lanes A–G) land
their G4 drafts here: §JOBS gains two addenda — THE FULL
BOARD (the six kinds of work) and THE LADDER MOVES
(promotion, the GAP-AUDIT's frozen ladder thawed) —
re-cut into Law of Root shape in this pass; Lane B's
§DEALING and §THE BAG CHECK are transcribed and re-cut
(the drafts carry no Root markers); Lane C's §FOOD,
§POWERUPS and §HOW YOU DIE are transcribed verbatim in
the shape as drafted; Lane G's §WITNESSES is
transcribed verbatim in the shape as drafted; Lane D's
§RIDES PHYSICS and §THE FARE drafts are re-cut as
§RIDES and §FARE; §THE FRONT DOOR (Closure F's account,
creation and settings surfaces) and §THE WAVES and
§THE STORY (Closure E's encounter sets and story
bible, docs/STORY-BIBLE.md) are written in the shape
in this pass from their receipts' facts; and
§INTEGRATION VERIFICATION gains the S6b addendum —
Session One's two findings (F1 the undiggable loop,
F2 the respawn death-loop) and their fixes, proven
against the shipped loop. The WO-108 snapshot is
regenerated in this same commit
(client/data/manual-index.json), per the drift rule in
receipts/WO-108-laneD.md. Receipt:
receipts/S6B-FIXES.md.*

Contents of Part V:

1. §STATUS (WO-005) [PREVIEW]
2. §RESPECT (WO-006) [PREVIEW]
3. §JOBS (WO-007, with the TIP-FIX, FULL BOARD and LADDER MOVES addenda)
4. §THE DEPOT (U-016, with the DEPOT-LIVE addendum)
5. §SLEEP (WO-009)
6. §SLEEP-CHANCE (CHANCE-FIX, consolidation draft)
7. §HAUNTING (WO-010, covering U-014)
8. §THE SHIPPED HAUNTS (HAUNTINGS-CURATED)
9. §SAVES (WO-011-readiness, consolidation draft, with the U-022 SAVE SCHEMA addendum)
10. §SURVIVAL (WO-008)
11. §WEATHER + CLOCK (WO-004, with the WO-004-wiring addendum)
12. §DAY (U-019)
13. §PERSISTENT CLOCK (U-023)
14. §OFFLINE WEATHER (U-018)
15. §STALE WEATHER (U-020)
16. §OFFLINE CHAIN (U-025, closing U-024 on evidence)
17. §TRANSIT (U-010 + U-010 integration, with the TRANSIT-LIVE and TRANSIT-DWELL-FIX addenda)
18. §CORNERS (U-026)
19. §ZONE STATUS (U-027)
20. §WHO STANDS WHERE (U-028)
21. §ENCOUNTERS (U-029)
22. §THE PEOPLE (U-031)
23. §MERCH ZONES (U-029b)
24. §THE TWO MAPS (STALL-RECONCILE, with the ZONE-FRAME resolution)
25. §THE EXCHANGE (U-015)
26. §THE BUFF (U-013)
27. §DAWN SETTLEMENT (U-011, with the DAWN-LIVE addendum)
28. §THE BOOKS (U-012)
29. §NOTES (WO-104)
30. §MANUALS IN-WORLD (WO-108)
31. §CREDITS (U-017, with the CREDITS-REPOST addendum)
32. §TELEMETRY (WO-X02)
33. §ACCESSIBILITY (WO-X04 + WO-X04 follow-through)
34. §DIALS (WO-X01, with the DIAL-SHEET-ADDENDUM, DIALS2, DIALS4, DIALS5, DIALS6 and DIALS7 addenda)
35. §FULL-LIFE (WO-011-harness, consolidation draft, with the FULL-LIFE-LIVE addendum)
36. §PERFORMANCE (WO-X05, consolidation draft, with the PERF2, PERF3, PERF4 and PERF5 addenda)
37. §ADAPTER (GAP-FIXES, consolidation draft)
38. §BUS (U-021, consolidation draft)
39. §GOVERNOR ONLINE (WO-101, consolidation draft)
40. §BUNDLE (WO-011-bundle, with the BUNDLE-REFRESH, BUNDLE-REFRESH2, BUNDLE-REFRESH3, BUNDLE-REFRESH4 and BUNDLE-REFRESH5 addenda)
41. §ART PASS (WO-X06, consolidation draft)
42. §SYNC (WO-102)
43. §HAUNTING SERVICE (WO-103)
44. §ZONE UI (U-030)
45. §PRESS KIT (WO-X07)
46. §PAPERS (WO-105)
47. §TINA'S ROUND (U-034)
48. §WALLS (WO-106)
49. §COGNITION (WO-107)
50. §RAIN ON THE BLOCK (U-035)
51. §FRIDAY NIGHT KIDS (U-033)
52. §SPEND (SPEND)
53. §THE BOOKS OF THE BLOCK (U-036)
54. §THE ASK (U-038)
55. §RESOLUTION (DIVERGENCE)
56. §THE LEDGER OF THINGS YOU OWN (WO-201)
57. §MAP RENDER (MAP-RENDER)
58. §DRESSED FOR THE HAUNTING (WO-202)
59. §THE REST OF THE BLOCK (ZONE-DERIVATION, consolidation draft)
60. §THE CENSUS (POPULATION, consolidation draft)
61. §THE BRIDGE FARE (WO-203)
62. §THE DOOR (CREDITS-DOOR, with the DOOR2, DOOR3, DIALS3, DIALS4, DOOR4 and DOOR5 addenda)
63. §MERCH DIALS (MERCH-DIALS)
64. §THE ZONE, OCCUPIED (WO-301)
65. §THE TAX (U-039)
66. §THE TRAIN VENDOR (U-037)
67. §TWO FEEDERS (POLLER)
68. §DUG WHILE YOU WERE GONE (U-040)
69. §BLOCK PARTY NIGHTS (WO-302)
70. §GIVING THINGS AWAY (WO-303)
71. §INTEGRATION (INTEGRATION-S1, with the INTEGRATION-S2, INTEGRATION-S3 and INTEGRATION-S4 addenda)
72. §INTEGRATION VERIFICATION (INT-ACCEPTANCE-PACK, consolidation draft, with the S6b addendum)
73. §TALKING ON THE BLOCK (U-041)
74. §REGISTERS (U-042)
75. §THE WORD ON YOU (U-043, with the U-043-HOOKUP addendum)
76. §WHERE YOU'RE STANDING (U-044)
77. §THE BOX (U-045, with the INTEGRATION-S5 addendum)
78. §THE OPERATOR (WO-401)
79. §TRAVELLING (WO-402)
80. §SYNDICATION (WO-403)
81. §THE ROSTER (U-046)
82. §THE DEPLOY PATH (DEPLOY-PATH)
83. §DEALING (Closure B)
84. §THE BAG CHECK (Closure B)
85. §FOOD (Closure C)
86. §POWERUPS (Closure C)
87. §HOW YOU DIE (Closure C)
88. §WITNESSES (Closure G)
89. §RIDES (U-047, Closure D)
90. §FARE (U-065, Closure D)
91. §THE FRONT DOOR (Closure F)
92. §THE WAVES (Closure E)
93. §THE STORY (Closure E)
94. GAPS

## §STATUS — how a nobody becomes Block Royalty

*Source: receipts/WO-005-laneB.md (WO-005, Lane B). Marked
[PREVIEW] in the draft — in the systems build, lands in-game
with the HUD wiring.*

**How.** Your account is forever; your character is not.
Rep lives on the account and survives death. Tier, faction
respect, and cash-handled belong to the character and die
with them. The ladder: T0 Green, T1 Known, T2 Connected, T3
Respected, T4 Block Royalty. Each step up needs three
things at once — enough rep, enough total cash handled, and
(from T2) enough respect with your best faction. All three
are counted from receipts by the governor, the game's
referee.

**Why.** Your client can claim anything it wants; the
governor only believes the receipt chain, and a forged or
edited receipt breaks the chain and freezes promotion until
it is resolved. Thresholds are dials the operator sets, not
numbers welded into the code — a tuned block can make
royalty harder or cheaper without a new build.

**ELI25.** Imagine the block keeps a notebook of everything
you ever did, written in pen, pages glued together. Getting
promoted is showing the notebook, not telling a story.

## §RESPECT — four meters, every action costs somebody

*Source: receipts/WO-006-laneB.md (WO-006, Lane B). Marked
[PREVIEW] in the draft — in the systems build, lands in-game
with the jobs wiring.*

**How.** The block keeps four opinions of you: DEALERS,
OUTREACH, SECURITY, LAW, each from −100 to +100. Almost
everything you do moves two of them in opposite directions.
Dealing makes the dealers warmer and the law colder.
Outreach work does the reverse trade with the dealers.
Respect is a key ring. Crew work opens at DEALERS 30. A
couch to sleep on — the good sleep, the safe sleep — is an
outreach favour at OUTREACH 30. Dealer prices literally get
better as their meter climbs and worse as it falls. And LAW
is not a wanted star: it is weather. The colder the law's
opinion, the harder patrols lean — faster cars, wider eyes,
a floor of suspicion you cannot wait out. Warm it back up
the slow way, or live like weather is coming.

**Why.** There is no action that pleases everyone; that is
the game. Every gain is a trade somebody else on the block
registers, and the doors are locked to the readings, not to
keys — so the meters are not a score, they are the map of
what your record opens and closes.

**ELI25.** Four thermometers, one pair of hands — every
time you warm one up, you cool another one down. Doors
around the block are locked to thermometer readings, not
keys.

## §JOBS

*Source: receipts/WO-007-laneC.md (WO-007, Lane C), with the
addendum from receipts/TIP-FIX-laneC.md (TIP-FIX, Lane C).*

**How.** Work is how the block learns your name. At T0 the
board and the depot are open: run errands for posted pay,
haul cans to the depot and get paid on the depot's count —
the split is 69/21/10 and the receipt shows every cent. If
more than a fifth of your haul is rejects, the depot holds
your share under review and you get nothing until it
clears. At T1 the trike shop puts you on shifts: three
fares a shift, chained corner to corner, and a tip computed
from the ride itself — the addendum below has the parts.

**Why.** Every cent you handle is receipted, and receipts
are what promotions are made of — nobody ever got to T2 on
a story. The original draft's "tips if the night likes you"
is superseded by the TIP-FIX addendum below: tips are
computed from the ride, never chanced
(docs/CHANCE-DOCTRINE.md).

**ELI25.** Jobs pay cash, cash leaves a paper trail, and
the paper trail is your reputation. The depot's math never
lies and never rounds in your favour.

### §JOBS addendum — why your tip is what it is (TIP-FIX)

**How.** Your tip is your driving, in three parts — fast
(get there on the routed time), clean (don't hit
anything), direct (don't wander). The fare receipt shows
the three parts in cents, and the ride numbers behind
them. Drive a clean, quick, straight fare and the tip is
the full 30%.

**Why.** Nobody rolls dice on your passenger: the tip is
composed from the ride itself, so the same ride pays the
same tip, every time — and if you bang the trike up and
dawdle, you'll watch each part shrink for the reason it
shrank.

**ELI25.** Your tip is a grade on the ride you just drove:
quick, clean, and straight pays in full, and the receipt
shows which part of the driving cost you when it doesn't.

### §JOBS addendum — the full board (Closure A)

*Source: receipts/CLOSURE-JOBS-laneA.md (Closure A, Lane A),
re-cut into Law of Root shape at v3.2 fold-in.*

**How.** Six kinds of work stand on the board now: errands
and depot runs from the first morning; trike shifts and the
paper route at T1; commissions at T2 — faction work dealt by
named givers, whose completion moves the giver's meters; and
crew jobs at T3, which additionally ask the dealers' respect
(≥ 30 on the meter) before the crew will ride with you.
Every offer is dealt face-up, every wage is the route's own
arithmetic, and every completion lands in the quest log with
its pay.

**Why.** Work is how a new character touches every
other system — money, meters, tiers — so the board had to be
complete before any of those could be honest. A gate that
cannot be checked does not stand open: no governor, no crew
job.

**ELI25.** The board is the block's want ads, except
every ad is real, the pay is printed on it, and the fancy
jobs check your reputation at the door.

### §JOBS addendum — the ladder moves (Closure A)

*Source: receipts/CLOSURE-JOBS-laneA.md (Closure A, Lane A),
re-cut into Law of Root shape at v3.2 fold-in.*

**How.** Every step, after the job receipts land, the loop
asks one question: does the governor's fold already meet the
next tier's dials — rep, cash handled, best faction meter?
If yes, the promotion is proposed through the same sync door
as every other earning, and the player is told in the prompt
and the journal exactly what opened. If no, nothing is
proposed and nothing is written.

**Why.** A ladder nobody can
climb is a poster, not a system. The check reads receipts,
not claims, so the climb is exactly as real as the work that
earned it — and because the proposal only fires on a met
fold, the governor's refusal path stays what it is: a proof
the numbers were never there.

**ELI25.** The books decide
when you've earned the next rung; the game just notices
before you do and says so out loud.

## §THE DEPOT

*Source: receipts/U-016-laneD.md (U-016, Lane D), with the
addendum from receipts/DEPOT-LIVE-laneD.md (DEPOT-LIVE,
Lane D).*

**How.** The depot counts what you haul and pays on ITS
count, never yours. Rejects come off first; the rest pays
ten cents a container, split 69/21/10 — most of it goes
back to the people who filled the bags, your share is the
21, the house keeps the remainder, and every cent of it is
written in the depot's book where anyone can check the
seals. Bring a dirty load — more than a fifth rejects —
and your share is held under review: nothing pays, nothing
counts, until the review clears or the house keeps it.

**Why.** The count is the depot's because the depot is the
one paying, and the book is open because the split is a
promise anyone can audit. The depot's math never lies and
never rounds in your favour.

**ELI25.** The depot is a scale, a ledger, and a judge, and
all three are the same machine.

### §THE DEPOT addendum — the book settles against the block's books (DEPOT-LIVE)

*Addendum source: receipts/DEPOT-LIVE-laneD.md (DEPOT-LIVE,
Lane D). Transcribed verbatim from the receipt's G4 draft
in consolidation v1.8.*

§THE DEPOT (addendum). The depot's book now settles
against the block's books, not just its own. Every paid
run's driver share travels as a signed receipt through
the sync queue (§SYNC) and lands in the governor's
server fold at exactly the cents the depot ledger
counted — all four payout vectors, proven cent-for-cent
against the live service. Money under review travels
nowhere: a held share mints no receipt, the server's
total is short exactly that share, and release — only
release — settles it, at exactly the held amount. A
forfeited share never leaves the book at all; it moves
to the house locally and the server total does not
blink. Why: the depot was always the game's bank; a
bank whose books disagree with the referee's by one
cent is two banks telling two stories. ELI25: the
depot writes its receipts, the block's referee keeps
the same receipts, and this test counted both piles —
same pile, every cent, even the cents still waiting
for an answer.

## §SLEEP

*Source: receipts/WO-009-laneC.md (WO-009, Lane C). Re-cut
into Law of Root shape by Lane D (Wave 4, consolidation
v1.2); every fact from the original draft and its v1
consolidation note is preserved. How a dig is decided was
reworked after the original draft — the full model is
§SLEEP-CHANCE.*

**How.** You sleep where you drop. Log off or collapse and
your body stays on the block, visible, holding whatever
cash you carried — and the block has diggers. A doorway is
better than open street, a squat better than a doorway, a
shelter bed better still; a couch someone owes you and the
trike cab are the safest beds in the game. Diggers take
10–90% of cash on hand, never the locker, never your name.
Wake up dug and a dream stain shows you who did it. Sleep
clean and the night's cash banks toward status. Whether a
digger reaches you is not a chance roll: the night is dealt
before you choose — roster, routes, windows, weather, sweep
(§SLEEP-CHANCE) — and your spot's physical properties
(concealment, light, noise, the barrier minutes a digger
must pay) decide what finding you costs.

**Why.** The body stays so logging off is not an escape
hatch: the night happens to you whether you are watching or
not, and the spot ladder is the nightly decision that prices
it. The locker and your name are exempt so exactly one thing
is forever; the risk lands on what you are carrying. The
original draft decided digs by flat chance rolls
(digChanceByTier and its kin); those were deleted under
docs/CHANCE-DOCTRINE.md because a loss no one can trace
reads as the game cheating — nights are now dealt input
resolved by simulated detection, and every dig names its
cause. The spot ladder and the stakes stand as written in
the original draft.

**ELI25.** Bed quality is armour, the box by your bed is
forever, and the street charges rent in blood.

## §SLEEP-CHANCE — the night is dealt, not rolled

*Source: receipts/CHANCE-FIX-laneC.md (CHANCE-FIX, Lane C).
Consolidation draft written by Lane D (Wave 4) from that
receipt and docs/CHANCE-DOCTRINE.md; the receipt drafted no
section of its own.*

**How.** Before you pick a spot, the night is dealt from
seeded bags and the whole deal is returned as scoutable
street knowledge: the weather (one card from a 7-card bag —
clear ×3, rain ×2, wind ×1, storm ×1), the digger roster
(3 draws from a 5-card bag — one card per digger plus 2
'empty street' blanks, without replacement), one route card
per route, one window-trim card per digger, and the sweep
(one card from a 4-card bag; if dealt, a route and an hour
between 1 and 5). The night then resolves in 10-minute
ticks. Diggers walk their routes at their speeds, only
inside their dealt windows. Reaching you is not a roll: a
spot is physical properties — concealment / light / noise /
barrier minutes (street .05/.90/.70/0, doorway .30/.70/.60/3,
squat .55/.40/.50/8, shelter .70/.50/.40/20, couch
.80/.30/.35/35, lockup .85/.25/.30/45) — and a digger at
your spot first pays the barrier minutes out of their nerve
budget (Shovel 120, Marla 45, Kid Gloves 10). If the budget
runs out first, they give up and walk on: Kid Gloves spends
exactly his 10 minutes against a shelter bed's 20-minute
barrier and never digs it — 0 Kid Gloves digs on shelter
across 200 dealt nights. Only then does detection
accumulate — rate × the digger's perception (Shovel 1.3,
Marla 1.15, Kid Gloves 0.85) × your spot's composed
visibility × the weather's multipliers — and visibility is
a true number the game exports, not a hidden percentage.
The sweep works its dealt route and hour and can move a
street or doorway sleeper on, cash untouched, with the
route, hour and exposure named. Every dig in the report
names its cause: digger, route, hour, exposure. Measured
across 100 dealt nights, average cash loss runs street
51.2% (dug 88 of 100) > shelter 28.9% (58) > couch 7.2%
(16) > lockup 4.1% (9) — the rough spot loses about 12×
the best, from physics alone; the locker was deep-equal
after every one of 400 nights and rep was never touched.
The dawn crew is dealt the same way: 3 draws from a 5-card
bag (the crew plus one 'short-handed' blank). Mik paints
his secret piece if and only if he is rostered — the roll
is never consulted — on the best piece on his route, and
Doreen's foreman notes arrive only when Doreen is rostered.
Across 60 dealt dawns Mik was on 41, off 19. The only
randomness left in a night is the dig's fraction itself
(10–90% of cash on hand, §SLEEP), and even that stream is
seeded from the night's seed by default: same dealt night,
same spot, byte-identical report. Deleted outright:
digChanceByTier, prowlChancePerHour, hazardChancePerHour,
sweepFindBonus, the diggers' findBonus, HAZARD_EVENTS, and
buff's secretPaintChance.

**Why.** The deleted dials were output randomness: a number
in a table deciding an outcome after you had already
committed, invisible, unpriceable, unplayable-against — a
slot machine wearing a simulation's clothes. The doctrine
moves chance to the input side: the deal happens before you
commit, resolution is earned by simulation, numbers shown
are true numbers, and every loss is traceable — an
unexplained loss at good odds reads as the game cheating,
and the fix is a cause you can see, not a fudged number.

**ELI25.** The night is a hand of cards dealt face-up:
who's out, where they walk, when, and what the sky is doing.
Your bed is physics, not a percentage — a shelter door
costs a digger twenty minutes he may not have. Lose your
cash and the report names exactly who took it, where, and
when. Nobody rolled anything.

## §HAUNTING

*Source: receipts/WO-010-laneC.md (WO-010, Lane C).*

**How.** Your account outlives you. Rep, cosmetics and the
4-slot locker persist; cash, gear and respect die with the
character, and death takes a 10% rep tithe. Every death
leaves a bloodstain holding your last 30 seconds as a
sealed input log — anyone who touches it watches the real
inputs, and a tampered log will not play. Sleepers can be
dug for 10–90% of cash on hand; the locker cannot be dug,
ever. Dream stains let the dug watch the digger's whole
lap.

**Why.** The stain is a sealed log so a haunting is
evidence, not a retelling: what a watcher sees is the real
inputs, and a log anyone edited refuses to play at all. The
locker is exempt from digging for the same reason it
survives death (§SLEEP) — exactly one thing is forever, so
the haunting costs you the night, not the box.

**ELI25.** Dying costs you a tenth of your name and
everything in your pockets, but the box by your bed is
forever.

*Consolidation note: U-014 (stain cinema,
receipts/U-014-laneC.md) drafted no separate section; its
receipt states this section covers the cinema: "the block
remembers what the block watches."*

## §THE SHIPPED HAUNTS

*Source: receipts/HAUNTINGS-CURATED-laneC.md
(HAUNTINGS-CURATED, Lane C). Transcribed verbatim from the
receipt's G4 draft in consolidation v1.5.*

**How.** A fresh copy of the game is already haunted. Six
deaths ship with it — the hero the bus got, the sleeper
who was dug, the old-timer whose stain turned gold — each
one a real fixture from the game's own testing, each one
labelled with where it came from. Your own stains join
the same ground the first time you die.

**Why.** They're the block's memory before you arrived —
and they are not yours: they never fade, they never
prune, and the game never counts them as your dead.

**ELI25.** The game arrives already haunted by six
strangers' deaths that stay forever. Yours join them when
you die — and yours are the ones the block can forget.

## §SAVES — your save carries a version stamp

*Source: receipts/WO-011-readiness-laneB.md (WO-011-readiness,
Lane B). Consolidation draft written by Lane D (Wave 4) from
that receipt; the receipt drafted no section of its own. The
receipt carries two halves — the save hygiene and the WO-011
offline audit — and both are here.*

**How.** Every save is now stamped: systems/save.js wraps
the game's storage adapter and writes an envelope —
{ saveVersion: 1, savedAt, data }. An old unversioned save
(a legacy version-0) loads by being wrapped: the payload
becomes `data` unchanged and the stamped envelope is written
back, so the next load is clean. A save that is corrupt, from
a future version, or missing a migration step is refused —
the loader returns null — never guessed at. The acceptance
test ran the game's real account key ('skidz.account.v1')
with the locker populated: the payload came through
deep-equal, locker included, 9/9. The same receipt audited
every network dependency in client/js: exactly two external
URLs exist — Open-Meteo (weather.js) and the TransLink
repeater (transit.js) — and both degrade to labelled
fallbacks (OFFLINE MODEL; SIMULATED TRANSIT). The
same-origin data files degrade labelled too: merch-block and
SRO data empty out with the player notified, and the RAG
falls back to its bundled issue. Media is bundle-relative;
a missing audio or image file is a silent no-op — stated
plainly in the receipt: its absence is not surfaced to the
player, and it is not a data dependency. Replay storage is
local (localStorage, memory fallback), not network. Audit
verdict: no unlabelled network dependency anywhere in the
client.

**Why.** The WO-011 bundle freezes the save format at the
Phase 0 exit, so the version stamp landed first: old saves
migrate forward instead of breaking, and future format steps
slot into the migration table without touching the loader.
Refused-not-guessed means a save the game cannot read can
never eat your locker. The audit exists because the exit
gate is a full life played with networking disabled — every
dependency had to prove its offline behaviour and its label
before the bundle froze.

**ELI25.** Your save wears a name tag with its version on
it. Old saves get the tag without changing a single thing
inside. A save too new or too broken is handed back unread —
the game would rather say "I can't read this" than guess at
your locker. And the whole client was searched for secret
phone-home calls: there are exactly two, both labelled, both
with an offline answer.

*Consolidation note: the source receipt does not say what
the player sees on screen when a save is refused — only
that the loader returns null and never guesses. That
surface is not specified in the receipt and is not invented
here.*

### §SAVES addendum — the player state has a contract (U-022)

*Addendum source: receipts/U-022-laneA.md (U-022, Lane A).
Consolidation draft written by Lane D (Wave 9) from that
receipt; the receipt drafted no section of its own and
directed this addendum.*

**How.** The player half of the save now has a closed
contract shape, registered in config.js as
PLAYER_STATE_SCHEMA ('skidz.player-state', version 1):
position and facing; status — health, sanity, sleep,
battery; and inventory — cash floored to whole cents and
items merged by id and sorted. Unknown fields do not
survive normalization, missing status fields take the
configured starting values, and two inventories holding
the same things normalize identically. The contract
state is written to canonical JSON — keys sorted at
every depth — so the same state produces the same bytes
whatever order the keys were inserted in, and those
bytes are what the player's own Ed25519 identity signs
(§SYNC). The payload rides inside the save envelope
above, stamped with the schema's own name and version
under the slot 'skidz.player-state.v1'; no second
envelope was invented. Refusals mirror the envelope's
honesty: corrupt JSON, a payload that is no player
state, and a schema version newer than this build all
load as null — refused, never guessed. An unstamped
legacy payload migrates: both the pre-stamp schema shape
and the raw live Player shape ({ x, y, facing, stats })
come back marked migratedFrom: 'legacy-plain', and the
envelope's write-forward re-stamps them on the next
save.

**Why.** A save the governor's world can verify has to
mean one thing byte-for-byte: canonical bytes are what
make a signature over a save checkable by anyone holding
the same state, and the closed shape is what stops a
save from quietly growing fields no system agreed to
read. The schema carries inventory even though the live
Player object does not — the economy layer owns
inventory, and the contract is position + inventory +
status, so the snapshot takes inventory from the
caller's economy surface.

**ELI25.** Your character sheet is now written on a
form with fixed boxes. Fill it in any order you like —
the form reads the same, folds to the same bytes, and
you sign the folded copy. A form from the future, or
one that isn't a character sheet at all, is handed back
unread rather than guessed at; a form from before the
boxes existed gets copied onto a new one, marked as
copied, with nothing inside changed.

## §SURVIVAL

*Source: receipts/WO-008-laneA.md (WO-008, Lane A).*

**How.** Three things are always eating you: hunger, the
wet cold, and being awake. Eat when you can. Rain is real
Vancouver rain; get under cover or get soaked, and a soaked
sleep barely counts as sleep. Stay awake too long and you
will collapse where you stand. And the night presses in:
from ten the block gets meaner, three to four in the
morning is the worst of it, and seven is when it breaks.

**Why.** Food costs money and the day resets nothing, so
eating is a spending decision, not a refill. Daylight is
when the block does business — be awake for that part; the
night's worst hours are priced into the curve whether you
are watching or not.

**ELI25.** Three hungers are always eating you: an empty
stomach, wet clothes, and no sleep. The night is worst
right before dawn and the day is for business — sleep dry,
eat when you can, and don't fall down in the street.

## §WEATHER + CLOCK

*Source: receipts/WO-004-laneA.md (WO-004, Lane A).*

**How.** The game's clock is Vancouver's clock and its
weather is Vancouver's weather, read from Open-Meteo. When
the network is down the game says OFFLINE MODEL and runs a
fixed rain prior. Rain and cold are survival pressures,
exposed as numbers to the survival model; every threshold
is an operator dial.

**Why.** It never invents a forecast: the numbers the
survival model eats are either the real reading or a
labelled stand-in, and the label is on screen — a sky the
game made up would be a lie the whole block then lives by.

**ELI25.** The game looks out a real Vancouver window. If
the window is shuttered it says so and runs on a fixed
stand-in rain — it never makes up a sunny day.

### §WEATHER + CLOCK addendum — one sky, one clock (WO-004-wiring)

*Addendum source: receipts/WO-004-wiring-laneB.md
(WO-004-wiring, Lane B). Consolidation draft written by
Lane D (Wave 4) from that receipt; the receipt drafted no
section of its own.*

**How.** The entities module no longer keeps its own
weather. Its inline weather object, its private Open-Meteo
fetch and its own 'LIVE OPEN-METEO' label are deleted; in
their place is one weather.js client, and the HUD's weather
view is refreshed from that client on every update — the
mode string ('LIVE' / 'OFFLINE MODEL'), temperature and wind
read straight from survivalEffects(), with the full effects
object riding along for the survival model. The rain figure
keeps its 0..1 traffic normalization (live mm/5 clamped to
[0.08, 1]; offline, the client's offlineRain prior) — still
a deterministic function of the fetched weather, now
computed off the shared client instead of a private fetch.
The clock changed the same way: the local time derivation
is deleted and the HUD clock is vancouverNow()'s text,
verbatim, with hourFloat driving the game hour and the rush
logic. The baseline rush windows (07:00–09:30, 15:00–18:30)
are preserved and fed by hourFloat; weather.js's own rush
flag is not used here. weather.js throttles itself by its
refreshMs dial — the 10-minute floor — and the entities'
debug surface exposes the client itself next to the view.
The wiring test boots the real game with fetch forced to
fail: the mode comes out 'OFFLINE MODEL', verbatim, 8/8.

**Why.** Two fetches meant two skies that could disagree —
the HUD, the traffic and the survival model each reading a
different weather. One client means they cannot disagree,
and the mode label you see is the client's own word for its
state. The WO-011 readiness audit (§SAVES) records that this
wiring removed the one duplicate external fetch the audit
would otherwise have flagged.

**ELI25.** There used to be two weather reports in the game
and they could argue. Now there is one report, one clock,
and everything on the block reads the same sky.

## §DAY — one watch, set to Vancouver

*Source: receipts/U-019-laneA.md (U-019, Lane A).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.8.*

§DAY. One object owns the day. The loop asks it for the Vancouver
hour, the phase of the day, the weather's survival numbers, and —
once per day, at 07:00 — a rollover event that says the night is
over and names the day that ended and the day that began. The dawn
settlement consumes that event. How: the clock is re-derived from
real time on every call (no accumulator, no drift), the weather
rides weather.js's throttled client, and a game day is defined as
07:00 to 07:00 so the settlement break and the day break are the
same line. Why: sleep, dawn settlement, and the night curve all
keyed off their own private clocks would drift apart; one day
object means one break, seen by everyone. ELI25: the game wears
one watch, set to Vancouver; when it strikes 7 AM the day flips
and the game says so, once, out loud.

## §PERSISTENT CLOCK

*Source: receipts/U-023-laneA.md (U-023, Lane A).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.9.*

§PERSISTENT CLOCK. The game wears one watch, and the
watch is real Vancouver time — closing the game does
not pause it. How: the day cycle is seeded at boot with
the save's timestamp, so its first update reports
every 07:00 break that passed while you were gone, one
per day, in order; the dawn settlement consumes them
like any other dawn. Why: a day skipped silently is a
night the block never settled — debts, digs, and dawns
would vanish into the gap. ELI25: you left at 11:40 at
night and came back at 8:15 the next morning; the game
doesn't pretend no morning happened — it shows you the
morning, dated.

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

## §STALE WEATHER — yesterday's report, date still on it

*Source: receipts/U-020-laneA.md (U-020, Lane A).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.8.*

§STALE WEATHER. When the network dies, the game does not invent
a sky. The service worker hands back the last real Open-Meteo
reading it cached and says how old it is; the game believes the
numbers and prints the age — STALE 45M OLD — next to them. An
HTTP error from the API counts as dying, same as no network.
How: the worker labels the cached response in headers and a
body field; weather.js reads the label and surfaces a STALE
state with the true age; survival drinks the measured rain,
because old rain still gets you wet. Why: a labelled old truth
beats a fresh lie and beats a silent model — the player can
price the staleness themselves. ELI25: it's yesterday's weather
report read aloud with the date still on it — useful, and
nobody pretends it's today's.

## §OFFLINE CHAIN

*Source: receipts/U-025-laneA.md (U-025, Lane A).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.9. That receipt's run is also the
acceptance that closes U-024 (the weather cache layer:
U-018's service-worker envelope plus U-020's stale
consumption, re-pinned end to end in its Section A).*

§OFFLINE CHAIN. Pull the plug and the game keeps its
feet. How: the service worker serves the shell and the
last real weather, labelled with its age; saves live
on the device; transit falls back to the printed
schedule and calls itself SIMULATED; anything owed to
the server waits in a queue that says 'offline' out
loud; the clock is the city's real time and needs no
network at all. Why: the block does not stop existing
when the wifi dies, and a fallback that hides itself
is a lie the player pays for later. ELI25: every
crutch in this game has its name written on it in
marker — you always know which parts are real, which
are remembered, and which are waiting to be true.

## §TRANSIT

*Source: receipts/U-010-laneA.md (U-010, Lane A), with the
addendum from receipts/U-010-integration-laneA.md
(U-010 integration, Lane A).*

**How.** Transit runs on the real TransLink feed through
the estate repeater. When the repeater has no key or is
down, the game runs its bundled schedule simulation and the
HUD says SIMULATED TRANSIT with the reason. Vehicles are
interpolated from feed timestamps; boarding is wait, board,
ride, alight — for buses, SkyTrain and SeaBus alike.

**Why.** A simulated bus is a fine bus as long as nobody
pretends it is a real one: the fallback is bundled so the
block never empties, and the HUD label carries which world
you are in and why.

**ELI25.** The buses run on the real TransLink feed when
the repeater answers, and on a printed timetable when it
doesn't — and the screen tells you which one you're looking
at.

*Addendum (U-010 integration):*

**How.** Buses no longer teleport you. Stand at a stop,
wait, board, ride, get off at the next stop.

**Why.** The ride happens in the street, not in a menu —
and a moving bus in the street will still ruin your day
if you cross in front of it.

**ELI25.** You ride the bus the way you ride a bus: wait
for it, get on, get off. Step in front of one that's
moving and it hits you like one.

### §TRANSIT addendum — the flip is proven (TRANSIT-LIVE)

*Addendum source: receipts/TRANSIT-LIVE-laneA.md
(TRANSIT-LIVE, Lane A). Consolidation draft written by
Lane D (Wave 6) from that receipt; the receipt drafted no
section of its own.*

**How.** The live flip is proven end to end against a
fixture server speaking the deployed repeater's real
contract (tools/transit_live_test.mjs, 28 checks, stable
across repeated runs, driving the wired client over real
HTTP). With the fixture answering 503
key_not_configured — what the real repeater answers today
— the client sits in simulation and the HUD label reads,
verbatim, "SIMULATED TRANSIT — repeater:
key_not_configured". When the fixture starts serving
snapshots, the same client flips live through its own
refresh path, no caller action and no code change:
statusLine() and the HUD label read, verbatim, "LIVE —
TransLink GTFS-RT via repeater"; envelope fields land
(feed_ts, fetched_at), live records carry simulated:
false, trips enrichment applies (delay on the fixture
bus), the alerts feed loads, and positions interpolate
from the fixture's real fixes — chained prev fixes, exact
midpoint, dead-reckoning past the last fix along bearing
at reported speed. A full boarding cycle completes on
live-mode vehicles: wait at Hastings/Cambie, board the
dwelling live bus, rider pinned every riding frame,
alight at Hastings/Main — no hit while waiting or riding.

**Why.** Everything about the flip is proven except the
network hop itself — this VM to Cloudflare to TransLink,
and whether TransLink's gateway accepts the Worker's
egress. That hop goes live the moment the principal sets
the TRANSLINK_API_KEY secret on the translink-repeater
Worker; when the key lands, the shipped client flips on
its own first refresh, exactly as it does against the
fixture. Nothing else is outstanding.

**ELI25.** The game has already rehearsed going live
against a stand-in repeater and flipped by itself. The
only missing piece is the key in the real repeater's
lock.

### §TRANSIT addendum — the bus you rode will not hit you (TRANSIT-DWELL-FIX)

*Addendum source: receipts/TRANSIT-DWELL-FIX-coordinator.md
(TRANSIT-DWELL-FIX, coordinator). The receipt's G4 draft,
carried in consolidation v1.5; it was already in Law of
Root shape. The fix it documents was found by the
TRANSIT-LIVE proof above: on the alight frame a live bus
hit its own rider for 24 damage (health 100 → 76),
because the rect view's dwelling flag was only ever set
on simulated records.*

**How.** Buses you can board will not run you over — not
while they wait at the stop, and not on the step where
you climb off. The rect's dwelling flag now derives from
the record's reported speed against the transit module's
own dwell dial as well as from the sim flag, and the
hazard step is skipped on any step whose boarding events
include an alighting.

**Why.** A bus is only a hazard while it is moving
through you; the game reads "standing at the stop" off
the same speed the real feed reports, and stepping off a
bus is never the same frame as being hit by it.

**ELI25.** The hazard is a property of motion, not of
proximity — the fix names the two ways a bus is known to
be still (its own dwelling flag, its reported speed) and
the one frame where position alone would lie (the alight
frame).

## §CORNERS

*Source: receipts/U-026-laneC.md (U-026, Lane C).*

**How.** The twin's corners are zones, not vibes. Six
zones were compiled from the real block (U-004): two
merch-blanket stretches, the Native Block, the benches,
the Carnegie quadrant, and the NW pharmacy corner.
Standing somewhere is a geometric fact: the smallest zone
containing you is your zone, and the crossing at Main &
Hastings belongs to none of them. Each zone carries its
compiled rules (who sets up, who hangs out, who never
does).

**Why.** The zones are compiled from the real block rather
than invented, and each renders in its own style — checker
for the blankets, stripes for the Native Block, planks for
the benches — so the ground itself tells you where you are
before anyone says a word.

**ELI25.** The corner is cut into six named patches, each
with its own rules and its own look. The smallest patch
you're standing in is where you are — and the big crossing
in the middle belongs to none of them.

## §ZONE STATUS

*Source: receipts/U-027-laneC.md (U-027, Lane C).*

**How.** Every zone carries a standing cast — dealers
heavy on the benches, outreach holding the Native Block —
and your reputation walks in ahead of you: run your dealer
meter up and dealer presence thickens everywhere; let the
heat climb and the law's presence climbs with it, patrol
by patrol. Bodies count too — a zone full of outreach
workers reads outreach, whatever the meters say. The
status feed shows the levels and, underneath, the reasons.

**Why.** A corner announces itself before anyone talks —
and it can, because nothing on the block is atmosphere,
everything is accounted for.

**ELI25.** Before anyone says a word, the corner tells you
who's strong there — and the feed shows its working: your
meters, the heat, and the bodies standing in it.

## §WHO STANDS WHERE

*Source: receipts/U-028-laneC.md (U-028, Lane C).*

**How.** Nobody on the block is decoration. The blankets
have their vendors, the benches have their dealers, the
Native Block has its outreach workers and smoke sellers
and no hangout crowd at all. The cast changes when the
inputs change: night closes the vendors' windows, a strong
dealer reputation packs the benches deeper, and when the
heat climbs the dealers thin out and Sergeant Park appears.

**Why.** That's how the corner actually runs, and the game
deals it that way: Sergeant Park appears not because a die
said so, but because the pressure did. Read the corner
before you work it; the corner is readable.

**ELI25.** Who stands where is dealt from the time, your
reputation, and the heat — every body on the block is there
for a reason the game can name.

## §ENCOUNTERS

*Source: receipts/U-029-laneC.md (U-029, Lane C).*

**How.** Walk up to somebody and the corner decides what
kind of conversation it is. A vendor sells — what's on the
blanket, at the price on the blanket, first thing your cash
covers. Outreach talks, and what Ana can offer you depends
on the doors your reputation has opened: earn the block's
trust and the couch appears. A dealer negotiates, and the
negotiation is the bag check — you look at what's on offer,
and the price is the street price bent by your standing:
run the dealer meter up and the bands soften, fifty buys
you the audience rate.

**Why.** None of it is chance. The cast was dealt by the
corner, the price was composed by your record, and every
outcome will tell you exactly which inputs made it so.

**ELI25.** Talk to someone and you get the conversation
their corner deals: buy from vendors, talk with outreach,
haggle with dealers — and the price always shows the record
that bent it.

## §THE PEOPLE — the block has people, not just population

*Source: receipts/U-031-laneC.md (U-031, Lane C).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.8; re-cut into Law of Root shape in
consolidation v2.0, with fact preservation checked
against the v1.8 transcription (see
receipts/MANUAL-CENSUS7-laneD.md).*

**How.** Dusty has been dealing since 2023 and he keeps
a routine: half an hour selling on the blanket row,
half an hour loitering on the Native Block, back and
forth all night, because that is what Dusty does. June
works outreach and checks in at Carnegie on her own
offset — nobody on the block moves in lockstep. You can
learn their rounds the way you learn anyone's: by
watching what time it is and where they are in it.
Their names for things live in the block's own books —
when Dusty is selling his words are in the merch book,
and when he drifts to the Native Block he talks out of
that one.

**Why.** Nobody rolls to decide who someone is. They
are who they are, on schedule — so a person you met
yesterday is the same person, on the same round, today,
and the block can be learned the way a real block is
learned: by watching its people keep their habits.

**ELI25.** The block has regulars, not random spawns.
Dusty sells on the blanket row for half an hour, then
loiters on the Native Block for half an hour, all
night; June does her outreach on her own different
timing and checks in at Carnegie. Nobody's identity is
rolled when you meet them — watch the clock and where
someone is in their round, and you can find them again.

## §MERCH ZONES — a blanket prices by the ground it lies on

*Source: receipts/U-029b-laneC.md (U-029b, Lane C).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.8; re-cut into Law of Root shape in
consolidation v2.0, with fact preservation checked
against the v1.8 transcription (see
receipts/MANUAL-CENSUS7-laneD.md).*

**How.** A blanket prices by the ground it lies on.
Sell where the dealers hold the benches and they bid
your goods up; buy under the law's eye and vendors
soften — heat makes stock cheap and makes buybacks
impossible, because nobody takes goods while the law
is standing there watching. Every zone price comes
with its reasons attached: the stall names the zone
and the rule that moved the number. Off the corners,
on open street, the old prices hold exactly.

**Why.** The block only taxes ground that belongs to
somebody. A price here is a fact about place and
presence, stated with its reasons — the zone and the
rule that moved the number — so a price you are charged
is a price you can check, and ground nobody holds moves
no price at all.

**ELI25.** Where you stand changes what things cost.
Dealers holding the benches bid your goods up; buy
while the law watches and stock gets cheap, but nobody
will buy back from you under that eye. The stall tells
you which zone and which rule moved its price. Stand on
open street and it is the old prices, exactly — the
block only taxes ground that belongs to somebody.

## §THE TWO MAPS — the block keeps two maps of itself

*Source: receipts/STALL-RECONCILE-laneC.md
(STALL-RECONCILE, Lane C) and receipts/ZONE-FRAME-
laneC.md (ZONE-FRAME, Lane C). The defect draft was
transcribed verbatim in consolidation v1.8, the
resolution draft in v1.9; the whole section is re-cut
into Law of Root shape in consolidation v2.0, with
fact preservation checked against both drafts (see
receipts/MANUAL-CENSUS7-laneD.md).*

**How.** The block keeps two maps of itself. One was
drawn from the survey data, corner by corner, with the
blanket market laid along the south frontage of
Hastings. The other is the map you walk: its Hastings
runs a hundred and fifty pixels north of the survey's,
and its buildings stand in a third alignment again.
The blanket row stands on the walked map's sidewalk,
where the game's own rule puts street furniture —
sixteen pixels off the road's edge. The survey's
blanket zone, read on the walked map, fell inside the
Dawson Building, and the row traded at catalog outside
every zone. Neither map was lying; they were never
pinned to each other. They are pinned now: the zones
are recompiled in the playable frame at the source —
build-corners compiles from data/playable-anchors.json,
measured from the shipped streets, the mid-block lane,
and the row's own extent — with the compiler asserting
at build time that Carnegie stands in its quadrant,
the crossing belongs to no corner, and every stall
stands in its zone. The blanket row stands inside
merch_block_south and trades under zone rules again,
and the U-027 benches/Carnegie presences are re-proven
at points that stand on the real geography. The
geography sections (§CORNERS, §ZONE STATUS, §WHO
STANDS WHERE, §ENCOUNTERS, §MERCH ZONES, §ZONE UI)
now describe playable-frame truth.

**Why.** The fix was not to move the row — the row
stood where the game's own sidewalk rule puts it —
but to recompile the zones from the walked map: a zone
drawn on a map the player never walks is a rule that
fires inside the wrong building. The survey map is
kept in the record as what it is — a survey; the zones
you stand in are the walked map's.

**ELI25.** The game had two maps that did not line up:
the survey the corner zones were drawn from, and the
street you actually walk, a hundred and fifty pixels
apart. On the walked street the blanket market's zone
landed inside the Dawson Building, so the row traded
at catalog like it belonged to no corner. We redrew
the zones from the walked street, measured off the
shipped game itself, and made the compiler check its
own work — Carnegie in its quadrant, the crossing in
no zone, every stall in its zone — so the corner rules
now bite where you are really standing.

## §THE EXCHANGE — why people say what they say

*Source: receipts/U-015-laneC.md (U-015, Lane C).*

**How.** Nobody on the block talks by dice roll. What an
NPC offers you is read off who you are to them: your tier,
your standing with their faction, the hour. Earn the
dealers' respect and the prices and the offers change where
you can see them change. Every NPC also has a head full of
things to say — and a budget for saying them. While it
lasts, they speak from the state of the block. When it runs
dry, they fall back on the lines they have said a thousand
times.

**Why.** Offers are composed from your record, so getting a
better offer is something you did, not something the dice
did — and the change is visible where it happens. Speech is
budgeted so a state-driven line is a spent resource, not an
endless fountain. You can watch it happen, and the ledger
can prove it happened.

**ELI25.** People say what your record with them buys.
While their words last, they talk about the block as it is;
when the words run out, they go back to their old lines —
and the ledger remembers which was which.

## §THE BUFF

*Source: receipts/U-013-laneC.md (U-013, Lane C).*

**How.** Every dawn the city sends its saddest crew to
paint your work back into the wall. They work in order,
they only have so much beige in the truck, and a piece that
survives the nights earns its author a little name for
every hour it stood. Buff enough pieces and their foreman,
Doreen, starts leaving notes in your notebook rating what
she destroyed — sorry, it was beautiful, paint again. Rain
is a co-author: paint laid in a storm streaks as it dries,
and the streaked version is the one that's yours.

**Why.** A piece earns by surviving, not by being painted:
the crew's route and the truck's beige budget are the wall's
turnover, and the streaked version is the signed one
because the rain was really there when it dried.

**ELI25.** The wall belongs to everyone in turns, the crew
are people too, and one of them is definitely painting on
the side.

## §DAWN SETTLEMENT

*Source: receipts/U-011-laneD.md (U-011, Lane D), with the
addendum from receipts/DAWN-LIVE-laneD.md (DAWN-LIVE,
Lane D).*

**How.** At seven the block settles its books. Everything
the night did — every stain laid, every sleeper dug or left
sleeping, every can the depot counted, every wall the buff
crew took down — folds into one sealed settlement, printed
in the morning paper. The buff crew's longevity rep lands
at dawn and not before; depot money still held under review
stays held, in print, until the review resolves. A night
settles once.

**Why.** Settlement is all-or-nothing because a partial
settlement would let one bad book hide inside a good night:
if any book in the pile doesn't verify, nothing settles and
the paper says why.

**ELI25.** Night is when things happen; dawn is when they
become true.

### §DAWN SETTLEMENT addendum — the rite settles against the block's books (DAWN-LIVE)

*Addendum source: receipts/DAWN-LIVE-laneD.md (DAWN-LIVE,
Lane D). Transcribed verbatim from the receipt's G4 draft
in consolidation v1.8.*

§DAWN SETTLEMENT (addendum). The rite now settles
against the block's books, not just the local one. A
night composed from the real systems — the depot's
book, a dealt night's dig report, the dawn crew's real
pass — folds into the one sealed settlement receipt,
and the single move settlement owns, the buff crew's
longevity rep, travels the sync queue and lands in the
governor's server fold at exactly the rep the crew
earned, exactly once. Settle the same night twice and
the refusal happens before anything moves: the local
queue stays as it was, and a re-sync carries nothing
new across the wire — the envelope count does not
blink. The morning headline is read off the settled
receipt, so the RAG's front page and the server's
books are the same sentence. Why: dawn is when
offline play stops being provisional; if the rite
could land its rep twice, every dawn would print
money, and if it settled against a different fold
than the player's own book, the block would keep two
truths about the same night. ELI25: the night clerk
carries one page to the referee's office — the page
is stamped once, the office's copy and your copy show
the same numbers, and handing the clerk the same page
again gets it handed back, unstamped, with nothing
moved.

## §THE BOOKS

*Source: receipts/U-012-laneD.md (U-012, Lane D).*

**How.** Every morning the RAG prints the books — the
block's own ledger, folded from the governor's receipts:
what your account holds, what this life has handled, every
faction move, every burn, each line stamped with its seal.
If the chains verify, the paper says so. If they don't, the
paper says THAT, in the same size type.

**Why.** Nobody edits the books — not you, not the house,
not the paper — because a ledger anyone can edit is just a
story with numbers in it. The failure prints as big as the
success so a broken chain can't be buried in small type.

**ELI25.** The newspaper doesn't keep the score; it reads
the score out loud, and the score is receipts.

## §NOTES — fridge-magnet poetry of the apocalypse

*Source: receipts/WO-104-laneB.md (WO-104, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.8.*

§NOTES. You can leave a note anywhere on the block, but
only in the block's own phrases: pick from the word
racks — beware, seek, listen — a subject, a joiner, an
ending. The racks are the whole language; a note cannot
say anything the racks don't hold, so a note can warn,
point, joke, and grieve, and it cannot pitch you
anything. Other players rate the notes that helped
them, and every rating is worth a little rep to the
note's author — one point, no more, and a note can only
earn so much before the well runs dry. The rep doesn't
arrive by magic: it waits as a grant until your
notebook settles its books, and then it lands on your
own sealed chain like everything else you earn. Why
phrase racks and not free text: free text on a wall
nobody moderates becomes a billboard inside a week;
a rack of phrases stays a neighbourhood. ELI25: it's
the fridge-magnet poetry of the apocalypse — the words
are fixed, the meaning is yours, and nobody can spell
an advertisement with them.

## §MANUALS IN-WORLD — the game carries its own instruction book

*Source: receipts/WO-108-laneD.md (WO-108, Lane D).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.8.*

§MANUALS IN-WORLD. The manual you are reading exists
inside the game. A generator reads this book — the one
source — and cuts a snapshot of its structure: every
part, every section, and each section's how, why and
ELI25, verbatim. The snapshot ships in the offline
bundle, and a reader module in the client serves it:
list the sections, open one by name, search the titles.
Where the book carries no layers, the snapshot carries
nulls and says the section stands in draft shape; where
the book points elsewhere — the dial chapter — the
snapshot points too and duplicates nothing. Why: a
manual that lives only outside the game drifts from the
build it describes; a snapshot that is regenerated, not
retyped, cannot drift without the test turning red.
ELI25: the game carries its own instruction book on a
shelf by the door — same book as this one, copied by a
machine that copies exactly, and the copy is checked
against the original every time the factory runs its
tests.

## §CREDITS

*Source: receipts/U-017-laneC.md (U-017, Lane C).*

**How.** When you're done playing, walk the alley. It's
off Gastown, it takes four minutes, and everything this
game claims is on its walls: who built it, every organelle
with the hash of its signed code, every data source with
its licence — the map itself is OpenStreetMap, ODbL, and
the receipts are in the provenance file. On the RAG office
door you'll find the block's dials, posted and sealed: the
buff rate, the dig chances, the death tithe, all of it.
When the operator turns a dial, the posting changes within
the hour, new seal, no quiet edits.

**Why.** The claims are posted where they can be checked:
if a hash on that wall ever stops matching the ledger, the
wall is lying and the test suite will say so. The dials
ride the same rule — a tuning change is a new sealed
posting, never a quiet edit.

**ELI25.** The credits aren't a screen you skip. They're a
street you walk, and the street is the receipt.

*Consolidation note: "the dig chances" above predates the
chance-doctrine rework — digs are now dealt and simulated,
not chanced (docs/CHANCE-DOCTRINE.md;
receipts/CHANCE-FIX-laneC.md — see §SLEEP-CHANCE). The
dials-door claim itself stands: the door posts dials,
whatever the dials currently govern.*

### §CREDITS addendum — the wall, re-cut (CREDITS-REPOST)

*Addendum source: receipts/CREDITS-REPOST-laneC.md
(CREDITS-REPOST, Lane C). Consolidation draft written by
Lane D (Wave 4) from that receipt; the receipt drafted no
section of its own.*

**How.** The wall has been re-cut against the proof-ledger
manifest: all seven organelle panels now carry the latest
signed sha256 for their file, each verified equal to the
file on disk before cutting — stain 7dcdbf58…, sleep
d5de5bcd…, buff a8406319…, transit e7d8afbf…, weather
4c48250f…, jobs 2511b759…; replay's 1c35d06e… was already
current and is unchanged. The dials door on the RAG office
now aggregates ALL 19 exported client registries — the dial
sheet's 13, the WO-X04 pair (a11y, input), and books, depot,
dawn and npcExchange — up from the 5 it launched with; the
systems dial sheet enters through a live getter, so a
posting always carries the live sheet, resets included. The
credits test is repaired where it had gone stale: its
nested-dial fixture now turns sleep's
spotPhysics.street.concealment — a live dial — instead of
the deleted digChanceByTier, and its hash check derives
from the wall entry itself, so future re-cuts do not stale
it again. The suite stands at 41 checks, all pass; it had
been crashing at the stale fixture before any wall check
could complete. Two audit leftovers moved into dials with
their arithmetic identical: stain's ghost alphas and flat
ghost scale (STAIN_DIALS) and buff's drip jitter factors
and minimum drip length (BUFF_DIALS).

**Why.** This section claims the wall is the receipt: if a
hash on the wall ever stops matching the ledger, the wall
is lying and the test suite will say so. Files changed
after the wall was sealed — the chance fix, the tip fix,
the dial fixes — so the wall had stopped telling the truth
and the suite was red. The repost restores the property the
claim depends on, and the door now posts every dial the
game actually has, not five registries' worth.

**ELI25.** The alley wall lists the game's parts with
their fingerprints. The parts changed, so the fingerprints
were re-taken and re-posted — check one today and it
matches. The dial board beside it now shows all nineteen
sets of dials, not five.

## §TELEMETRY

*Source: receipts/WO-X02-laneB.md (WO-X02, Lane B).*

**How.** The game keeps a log of your own receipts — every
rep grant, every cent handled, every promotion — on your
own machine, in your own save. It is the same numbers the
game shows you, kept in order. If you want a copy, the game
exports it as a file, and the file is yours.

**Why.** Nothing is sent anywhere; there is no code in the
game that could send it. The log exists so your own record
is yours to audit — the same receipts the governor believes
(§STATUS), in your hands, not on a server.

**ELI25.** Your receipts live in your save, on your
machine. The game couldn't phone them home if it wanted
to — there's no code in it that can. Ask for a copy and it
hands you a file.

## §ACCESSIBILITY

*Source: receipts/WO-X04-laneA.md (WO-X04, Lane A), with
the addendum from receipts/WO-X04-followthrough-laneA.md
(WO-X04 follow-through, Lane A).*

**How.** Text size is a dial (UI.setTextScale, 0.8–1.6×,
default 1) applied to every HUD font. Factions are coded
three ways at once — colour (Okabe–Ito safe palette),
glyph, and label in text; shape markers on canvas. Touch
targets are at least 44 px (INPUT_DIALS.touchTargetMinPx),
enforced on every action button and the joystick zone at
bind time.

**Why.** No information rides on colour alone: a player who
can't separate the palette still gets the glyph, the label
and the shape. Targets are enforced where the button is
bound, not promised in a settings page — a target that
ships small is a door some thumbs can't open.

**ELI25.** Make the words bigger and everything grows.
Nothing is told by colour alone — every faction also has a
symbol and a name. Every button is big enough to hit with a
thumb.

*Addendum (WO-X04 follow-through):*

**How.** At large text sizes the HUD wraps onto extra rows
and menu panels grow to fit their titles. Prompts drawn on
the canvas are buttons too: any prompt that names an action
can be tapped, and its tap area is at least 44 px even when
the drawn box is smaller.

**Why.** Text never runs off the screen, and the 44 px
promise holds for every target the game draws — a prompt's
drawn box may be small, but the target it makes is
thumb-sized, like every other button's.

**ELI25.** Big text wraps instead of falling off the
screen, and even the little prompts drawn on the world are
big enough to tap.

## §DIALS

*Source: receipts/WO-X01-laneA.md (WO-X01, Lane A). The
unit's G4 section is a pointer, kept verbatim:*

docs/DIAL-SHEET.md is the manual's dial chapter (meaning +
current value for every dial, retune instructions at the
top). Fold into docs/manual/SKIDZ-MANUAL.md at integration.

*Consolidation note: in v1 the fold-in is this pointer —
the dial chapter itself lives at docs/DIAL-SHEET.md and is
not duplicated here, so the sheet stays the single source.*

*Consolidation note (v1.4): this section is EXCEPTED from
the Law of Root re-cut, by design. Its content is WO-X01's
verbatim pointer; the dial chapter it points at is the
single source, and re-cutting the pointer into How / Why /
ELI25 would either duplicate the sheet or replace the
pointer with a summary of it. The exception and its reason
are recorded here and in GAPS under Structure.*

### §DIALS addendum — the sheet grows (DIAL-SHEET-ADDENDUM)

*Addendum source: receipts/DIAL-SHEET-ADDENDUM-laneA.md
(DIAL-SHEET-ADDENDUM, Lane A). Consolidation draft written
by Lane D (Wave 5) from that receipt; the receipt drafted
no section of its own.*

**How.** The sheet at docs/DIAL-SHEET.md gained the five
WO-X04 follow-through layout dials in its A11Y_DIALS table
— charWidthRatio 0.62, layoutGapPx 14, layoutRowGapPx 6,
panelMarginPx 16, promptMaxLines 2 — and a new PERF_DIALS
section carrying the frame probe's registry:
frameBudgetMs 16.7, warmupFrames 60, frameSamples 240,
systemIterations 200, and the nine per-system budgetsMs
entries (§PERFORMANCE). The addendum states plainly that
PERF_DIALS lives in the harness (tools/perf_probe.mjs), not
the client — it tunes the measurement and the budgets, not
play. The sheet's header now also records the renumber
rulings: the art pass is WO-X06, the press kit WO-X07 (the
dev plan's WO-X05 press-kit slot was spent on the
performance slice). Values were live-captured by importing
the modules under the boot-test stub harness — the sheet's
own method since WO-X01 — and match the source receipts
exactly. No client code changed.

**Why.** A dial that exists but is not on the sheet is a
number welded into the code for anyone trying to tune the
block — the sheet is the single source, so new dials land
on it in the same wave that creates them, captured from the
live modules rather than transcribed from memory.

**ELI25.** The game's instruction sheet for its own knobs
gained the five new accessibility knobs and the stopwatch's
settings. The stopwatch's knobs are labelled as belonging
to the stopwatch, not the game.

### §DIALS addendum — the sheet re-audited (DIALS2)

*Addendum source: receipts/DIALS2-laneA.md (DIALS2,
Lane A, Wave 12). Consolidation draft written by Lane D
(Wave 11) from that receipt and brought to the
receipt's final state in consolidation v2.1 (the
receipt was updated in place after the v2.0 census);
the receipt's G4 note is a pointer in the §DIALS
manner — the sheet remains the chapter, this addendum
is its current state.*

**How.** The re-audit worked WO-X01's method — import
the modules, read the live objects, never hand-
transcribe — and made itself re-runnable as
tools/dial_sheet_test.mjs (104/104). The tree now
carries 33 registries, and the 18 the sheet had never
covered are sheeted with meaning and live value:
BOOKS_DIALS, DEPOT_DIALS, DAWN_DIALS, DAY_DIALS,
SYNC_DIALS, NOTE_DIALS, PRESS_DIALS, WALL_DIALS,
COGNITION_DIALS, NPC_EXCHANGE_DIALS, ENCOUNTER_DIALS,
NPC_SPAWN_DIALS, NPC_ROUTINE_DIALS, NPC_WEATHER_DIALS,
BAR_CROWD_DIALS, ZONE_STATUS_DIALS, ZONE_UI_DIALS,
MERCH_ZONE_DIALS. Drift was corrected where the tree
had moved: JOBS_DIALS lost fareTipChance and
fareTipFrac to the TIP FIX (tips are computeTipCents
now, and its dials are sheeted — tipMaxFrac 0.30,
tipWeightFast 1, tipWeightClean 2, tipWeightDirect 1,
tipCollisionPenalty 0.34, tipHitPenalty 0.50);
BUFF_DIALS gained dripJitterBase 0.7, dripJitterSpan
0.6, dripMinPx 2, and STAIN_DIALS its seven ghost
render dials (Lane C's Wave 5 dialling of the WO-X01
findings). The audit caught registries landing
mid-run, twice — Lane B's Wave 7 clients (WALL_DIALS,
COGNITION_DIALS) arrived while it ran, and before the
unit closed, Lane C's Wave 11 landing brought
NPC_WEATHER_DIALS and BAR_CROWD_DIALS and the checker
went red again; all four were captured, sheeted and
scanned in the same pass.

**Why.** The sheet is the single source, so the audit
reconciles three lists — tree, sheet, and the credits
door — and reports what does not reconcile instead of
papering over it. Eleven tree registries are not
reachable through the door (BAR_CROWD_DIALS,
COGNITION_DIALS, DAY_DIALS, NOTE_DIALS,
NPC_ROUTINE_DIALS, NPC_SPAWN_DIALS, NPC_WEATHER_DIALS,
PRESS_DIALS, SYNC_DIALS, WALL_DIALS, ZONE_STATUS_DIALS;
the door carries 22 entries) — a finding for the door's
owner, Lane C, with proposed door keys named in the
addendum at docs/DIAL-SHEET.md; credits.js was not
edited. The buried-constant findings stay open in one
list: v1-merch.js's named head constants
(INTERACT_RANGE 72, SIDEWALK_OFFSET 16,
MAX_SALES_RECORDS 120, a render phase factor 0.73),
npc.js's placement constants (PLACEMENT_STEP_PX 16,
STREET_SIDE_PX 16), and the standing systems/
economy.js finding from WO-X01. When the door closes
its gap, the checker goes red until the sheet and its
expectation update — by design.

**ELI25.** Somebody plugged into the game and read
every knob it actually has: 33 sets, all written on the
one sheet with what they mean and what they are set to.
Eleven sets cannot be reached from the credits wall's
dial door yet — that is written down as the wall
owner's fix, with the key names proposed, not hidden.
A few numbers still live as named constants in two
files; those are on the open list too.

### §DIALS addendum — the door closes (DIALS4)

*Addendum source: receipts/DIALS4-laneA.md (DIALS4,
Lane A, Wave 18). Marked consolidation addendum
written by Lane D in v2.6, in the §DIALS manner —
the sheet remains the chapter; this addendum is its
current state.*

**How.** The reconciliation the DIALS2 addendum
promised has run to its end: Lane C closed the
door's gap (DOOR3 — ZONE_DIALS wired as `zoneNet`,
the missing list empty), and the sheet's owner
flipped the checker to say so (DIALS3, then the
final flip in DIALS4). The sheet's snapshot covers
the whole tree again — 38 registry names captured
live — and the checker stands at 122/122 against
the closed door (door: 37 static entries plus the
live `systems` getter). One name stands in pencil
at the bottom of the sheet: PARTY_DIALS, Lane B's
WO-302 registry, sheeted by DIALS4 as the one named
gap until its module commits and joins the door.

**Why.** The pointer's state is recorded here
because the sheet is the single source and this
book does not re-derive it: the gap the DIALS2
addendum recorded at eleven is zero, and the bell
that guarded the roster now guards a living list —
it rings on change, never on silence.

**ELI25.** Every knob the game has is on the one
sheet, and every set on the sheet can be reached
from the credits door. The roster is complete —
and the next name to join it is already written
down, in pencil, with its reason.

### §DIALS addendum — the party closure, and the tree grew again (DIALS5)

*Addendum source: receipts/DIALS5-laneA.md (DIALS5,
Lane A, Wave 19). Marked consolidation addendum
written by Lane D in v2.8, in the §DIALS manner —
the sheet remains the chapter; this addendum is its
current state.*

**How.** The pencil name the DIALS4 addendum left
has turned to ink: DOOR4 wired PARTY_DIALS into the
door as `party`, and the sheet's owner flipped the
checker to close the whole DOOR3+PARTY set outright
— the door stands at 38 static entries plus the
live `systems` getter, its missing list empty for
the entire set, and the checker stands at 125/125
with credits_test 63/63 agreeing. The flip's
snapshot was re-captured live and diffed against
the sheet: zero existing values changed, and
PARTY_DIALS' committed values equal Addendum v5's
mid-flight capture exactly — the flag that capture
carried is resolved, verified not assumed. In the
same wave the tree grew again, to 39 registries:
FEDERATION_DIALS, from Lane B's WO-402 module,
stands in the tree uncommitted and is sheeted in
the sheet's Addendum v6 with its values captured
from the on-disk module (attestationTtlS 86400,
carrySource 'federation-carry', defederatedSource
'federation-defederated'); the checker's
EXPECTED_MISSING names it alone, with proposed door
key `federation` — if Lane B's values move before
the module commits, the snapshot check is the bell.

**Why.** The closure that is true is asserted in
full, and the closure that is not true yet is not
asserted at all. Forcing the missing list to empty
against a tree carrying an uncommitted registry
would have shipped a red checker and a false claim;
instead the new name rides the same designed bell
PARTY_DIALS rode the wave before — a gap named is
a gap owned, with its reason and its key written
down in advance.

**ELI25.** The roster is complete for everything
that has landed — and the moment the block grew a
new system, its name was already on the sheet, in
pencil, with the reason next to it. The bell does
not promise the list stops growing. It promises
nothing joins it silently.

### §DIALS addendum — the lag closes; one name left in pencil (DIALS6)

*Addendum source: receipts/DIALS6-laneA.md (DIALS6,
Lane A, Wave 21). Marked consolidation addendum
written by Lane D in v3.0, in the §DIALS manner —
the sheet remains the chapter; this addendum is its
current state.*

**How.** The sheet's one-registry lag is closed:
DIALOGUE_UI_DIALS — the dialogue box's numbers,
created and doored as `dialogueUi` by U-045 in its
own unit, so no door gap ever opened for it — is
now sheeted from a live capture printed through
the door's own canonical form (attributionPx 9,
bottomPx 24, dripLenMaxPx 14, dripMax 7,
maxTextLines 3, maxWidthPx 640, namePx 13,
optionPx 12, padPx 12, rowGapPx 6, tagPx 9,
textPx 13), equal to its receipt's table and its
module's inline comments. The snapshot gained
exactly one entry; zero existing values moved —
the checker's per-registry comparisons verify it,
and the sheet stands at 128/128 with credits_test
65/65 agreeing. The counts: the tree stands at 40
named registries (41 sheeted names with the
systems `Dials`), the door at 39 static entries
plus the live `systems` getter. And the pencil
name held through its landing: FEDERATION_DIALS'
committed values (attestationTtlS 86400,
carrySource 'federation-carry', defederatedSource
'federation-defederated') are identical to the
mid-flight capture the DIALS5 addendum recorded —
the bell stayed silent because there was nothing
to ring about; no snapshot change was needed or
made for it.

**Why.** A sheet that lags the tree by one
registry is a roster with a stranger on it: every
number the game runs on is supposed to be
captured, named, and checkable in one place, and
the lag is exactly the kind of small silence the
bell exists to prevent. The flip is kept narrow
on purpose — one entry added, nothing re-valued —
so the proof that nothing else moved is the run
itself, not a claim about it.

**ELI25.** The new kid's name is on the roster,
taken from his own papers, and nobody else's line
changed. One name is still in pencil —
FEDERATION_DIALS, whose numbers are already
sheeted and verified; what it waits on is its
door key, `federation`, and the flip that closes
the whole book is already specified for the
moment that key lands: EXPECTED_MISSING empties,
the door goes to 40, and the checker asserts
closure outright.

### §DIALS addendum — the book closes (DIALS7)

*Addendum source: receipts/DIALS7-laneA.md (DIALS7,
Lane A, Wave 24). Marked consolidation addendum
written by Lane D in v3.1, in the §DIALS manner —
the sheet remains the chapter; this addendum is its
current state.*

**How.** The flip the DIALS6 addendum specified has
landed, exactly as specified. DOOR5 wired
FEDERATION_DIALS into the credits door as
`federation` (identity + snapshot proof, credits
67/67), and the sheet's checker now reads the door
at 40 static entries plus the live `systems`
getter, with EXPECTED_MISSING set to [] — the gap
check is the pure closure assertion outright: it
passes iff the missing list is empty, with no
named remainder. The checker stands at DIAL SHEET
OK: 128/128 with zero named gaps — it opened the
flip at 126/128, red on exactly the two checks the
flip owns — and the sheet's Addendum v8 states
FULL CLOSURE: every registry in the tree is
sheeted AND doored, tree 40 named registries (41
sheeted names with the systems `Dials`), snapshot
equal to live values for every one. The flip
changed zero sheeted values: FEDERATION_DIALS'
committed values (attestationTtlS 86400,
carrySource 'federation-carry', defederatedSource
'federation-defederated') equal the DIALS5
mid-flight capture, as the DIALS6 addendum
recorded they already did.

**Why.** The dial programme's promise was never
that the roster stops changing — the block is
alive, and a future registry reopens the gap by
name the moment it lands, the way each of these
did. The promise is that it never changes
silently: sheet and door reconciled by one
checker, red in the open for exactly the lines a
named owner flips, and green only when the tree,
the sheet and the door are three views of the
same fact. With this flip the reconciliation
stands closed for the first time with nothing in
pencil: 40 registries, every one captured at its
shipped values and reachable by identity through
the one door a reader verifies.

**ELI25.** The roster book is closed and the
count comes out even: every name the block
employs is written in ink on the sheet, hangs on
the office door, and matches its papers. The bell
over the door still works — the next new hire
rings it by name until they're sheeted and doored
too — but tonight it names nobody missing, in
pencil or otherwise.

## §FULL-LIFE — one whole life, proven end to end

*Source: receipts/WO-011-harness-laneB.md (WO-011-harness,
Lane B). Consolidation draft written by Lane D (Wave 4) from
that receipt; the receipt drafted no section of its own.*

**How.** tools/full_life_test.mjs plays one scripted life
composed from the REAL modules — no module edited, the
composition happens in the harness — birth → earn → climb →
eat → the dealt night → collapse → death → the haunt →
closure, 46 checks, all pass. Earn: two errands pay 238¢ +
250¢, every governor transition proposed and accepted, and
the facade cash equals the governor's cashHandled cent for
cent (488). Climb: the promotion to T1 verifies from
receipts alone (rep 30 ≥ 25, cashHandled 488 ≥ 250) and
appears in the telemetry log, derived from its receipt.
Body: a live storm reading (weatherCode 95, −12 °C) drives
survival through survivalEffects() — wetRate 1, coldRate
1.5 — and eating restores hunger as a named event. Night:
seed 1 deals rain, and Kid Gloves digs on route-alleys at
hour 0; the same dealt night re-run on the real character
reproduces the dig exactly (digger, route, hour, fraction),
and the lockup control at the same coordinates loses 0
against the street's 203. Collapse: awake, unsheltered, in
the storm at the 3 AM hazard peak — collapse at tick 40,
damageByCause exposure 41.6 / exhaustion 1.6, death cause
'collapse'. Death: the stain is written before the character
clears, the locker is byte-identical across death, the
archived life chain audits clean, and the new life opens at
T0/0 with rep 30 persisting. Haunt: the new character walks
the 113 px to the stain, and the sealed replay ends on the
death frame at the exact fall position. Closure: telemetry,
derived from receipts alone, accounts for every governor
receipt issued across both lives — 5/5, seal for seal.

**Why.** Each module had passed its own suite alone; the
harness is the Phase 0 exit gate in code — proof the parts
compose into a life, not just into a parts list. It did the
other job too: it named five composition gaps exactly —
there is no single character object; jobs.js and depot.js
emit two different governor-transition shapes; tier truth is
split between the governor's fold and plain fields; two rep
ledgers (the governor's chain and stain's bare number)
diverge at the first death; the governor has no
archived-life count — plus one seam: no module owns a health
pool. Those are written in the receipt for the coordinator's
integration pass. At harness time they were named, not
fixed; the harness bridges them explicitly and asserts
around them rather than hiding them.

**ELI25.** Somebody played a whole life using only the real
parts of the game, no stand-ins: worked, got promoted, ate,
slept, got dug, collapsed, died, and haunted — and every
step left a receipt the next step could check. Where the
parts didn't quite fit together, the test wrote down the
exact gap instead of forcing it.

*Consolidation note (v1.3): two of the five gaps named
above have since been fixed — the transition-shape gap
(GAP-2) and the archived-life count (GAP-5), both in
receipts/GAP-FIXES-laneB.md; see §ADAPTER. The remaining
gaps and the health-pool seam stand as written.*

*Addendum (full-life live harness,
receipts/FULL-LIFE-LIVE-laneD.md, Lane D). Transcribed
verbatim from that receipt's G4 draft in consolidation
v1.9.*

§FULL-LIFE (addendum). One whole life, settled against
the block's books at every stage. The errands pay over
the wire and the referee's fold matches the player's
cent for cent; the promotion the receipts earned is
the promotion the server carries; the night and the
body move no money and the queue stays empty while
they pass. At death the tithe stops being one ledger's
private edit: the stain takes its tenth by the old
arithmetic, and the same tenth lands on the governor's
chain as a signed transition, so the two books read
one number. The life archives over the wire, dawn
settles the death night exactly once, and a second
device with the same key and an empty book of its own
pulls the same totals and the same count of finished
lives. Why: a life that only balances locally proves
the modules agree with themselves; a life that
balances against the server at every stage proves they
agree with the referee — and the stages in between are
where a quiet divergence would otherwise move in.
ELI25: play a whole life with the referee watching
every receipt as it is written, not just the final
page — the score matches at every checkpoint, the
death tax is on both books in the same ink, and your
other phone, which saw none of it, can ask the referee
and get the same score.

## §PERFORMANCE — the frame has a budget

*Source: receipts/WO-X05-laneA.md (WO-X05, Lane A).
Consolidation draft written by Lane D (Wave 4) from that
receipt; the receipt drafted no section of its own. The
receipt's naming note stands: the dev plan's WO-X05 slot
said "press kit"; this unit is the performance slice as
briefed.*

**How.** tools/perf_probe.mjs boots the real client through
the boot-test harness and times whole frames through the
real rAF loop, then times each system's update/draw directly
against the budget table in its exported PERF_DIALS (frame
budget 16.7 ms). Measured over two runs: whole frame 4.237 /
3.878 ms — roughly a quarter of the frame budget; map.draw
3.123 / 3.358 ms against its 6.00 ms budget; everything else
at or under 0.277 ms. v1.update cannot be called directly,
so it is reported as a labelled residual (whole frame minus
the directly measured systems): 0.754 / 0.464 ms. Nothing
was over budget, and no client files were changed — the
probe is measurement only.

**Why.** A ship decision needs measured cost against a
budget written down in advance, not a vibe. The numbers name
their own warning: map.draw is ~85–98% of the measured
system cost — the only system within sight of its budget,
and the obvious first target if a real-browser profile ever
pushes the frame over. The receipt states its limits
plainly: the headless canvas is a no-op stub, so these are
JS-side costs with no raster or GPU time; whole-frame timing
runs in boot/menu state; the probe ranks systems — it does
not certify 60 fps in a real browser.

**ELI25.** The game timed itself drawing a frame and
compared every part against a budget written down in
advance. The whole frame costs about a quarter of what it
is allowed. One part — drawing the map — does almost all of
that work, so if the game ever feels slow in a real browser,
that is the first place anyone looks.

*Addendum (perf baseline v2, receipts/PERF2-laneA.md,
Lane A; consolidation draft written by Lane D in v1.9 —
the receipt drafted no section of its own).*

**How.** The probe re-ran against the current tree, same
method, three runs tabled on a shared box (load ~9–10,
stated in the receipt; the best run is the headline, none
cherry-picked away). Whole frame best 2.843 ms against the
16.7 ms budget — 17% of budget, and every one of the three
runs (3.247 / 3.091 / 2.843) beats Wave 4's best (3.878).
Nothing over budget in any run. map.draw is cheaper in
absolute terms than at Wave 4 (1.971–2.535 vs 3.123–3.358)
despite gaining the zone layer and the dwell fix, and its
share is unchanged: ~94–97% of the measured system sum,
still the only system within sight of its budget. ui.draw
is the one system that grew in absolute terms across all
three runs (0.033–0.116 vs Wave 4's 0.022–0.026),
consistent with the U-030 zone plate's added draw work
(ui.js 26,066 → 30,669 bytes since Wave 4); the worst
observation is still 17× under its 2.00 ms budget, and the
run-3 spike did not reproduce — recorded as a watch item,
not a regression.

**Why.** This is the before-integration picture: the
baseline the coordinator's integration pass is measured
against. The receipt names its own limit — the probe runs
in boot/menu state by construction, so the Phase 1 systems
(governor, sync, encounters, day cycle) are not in the
frame loop yet; their per-frame cost is unmeasured, not
zero. The pass that wires them owes a perf run in play
state before anyone claims the frame still fits, and a
re-measure of ui.draw once the plate reads the live zone
feed instead of the standing derivation.

**ELI25.** The game re-timed itself before its new organs
are sewn in: the whole frame costs about a sixth of what
it's allowed, the map still does nearly all the work, and
the one part that got heavier — drawing the zone plate —
is written down as a thing to watch, with the re-measure
owed, not waved through.

*Addendum (perf baseline v3, receipts/PERF3-laneA.md,
Lane A; consolidation draft written by Lane D in v2.2 —
the receipt drafted no section of its own).*

**How.** The probe re-ran against the v3 bundle tree,
same method, three runs tabled on a shared box under
load ~23 — more than double v2's ~9–10, stated in the
receipt. Whole frame best 1.820 ms — 11% of the 16.7 ms
budget, better than v2's best (2.843) — and nothing
over budget in any run, including the load-polluted
first run (10.905 ms whole frame, 65% of budget; its
7.463 ms residual is the scheduler's wait, not the
systems' cost — the direct timings totalled 3.443 ms).
The receipt claims no trend from the whole-frame number
at this load; the per-system timings are the
comparison, and they say the tree did not get slower —
map.draw's best (1.609) beats every v2 run, its worst
(4.014) is a load observation still 1.5× under its
6.00 ms budget, and its share is unchanged at 87–99%
of the measured sum. ui.draw is back inside v2's
observed band in two runs (0.026 / 0.031) with the same
one-off spike pattern in the third (0.375), its worst
still 5× under its 2.00 ms budget; the watch stands
until the zone plate reads the live feed.

**Why.** The baseline is only worth keeping if it
keeps being re-taken against the tree that ships, and
reported with its weather attached — the load-polluted
run is printed, not buried. What did not change is
stated as plainly: this is still boot/menu state by
construction, the Phase 1 systems are still not in the
frame loop, and the play-state run is still the
integration pass's debt — restated in the receipt, not
reached for.

**ELI25.** The game timed itself again on a busier
computer and spent about a ninth of its allowance on
its best run, with nothing over budget even when the
machine made it wait. The map still does nearly all
the drawing work. The honest footnote stands: this is
the game idling at its menu, not playing — the playing
measurement is still owed by the pass that wires the
new systems in.

*Addendum (perf baseline v4, receipts/PERF4-laneA.md,
Lane A; consolidation draft written by Lane D in v2.3 —
the receipt drafted no section of its own).*

**How.** The probe re-ran after the Wave 15 map render
cut (§MAP RENDER), same method, three runs tabled on a
shared box (load ~18–24, stated in the receipt).
map.draw's best falls from 1.609 ms to 0.109 ms — about
fifteen times cheaper — and its worst from 4.014 to
0.371, putting it 16–55× under its 6.00 ms budget. A
new play-adjacent scenario, map.draw with the camera on
Main & Hastings over the full place set, runs a best of
0.118 ms against the 7.291 ms per call the pre-cut
measurement recorded at that camera (op stream 5,622 →
396). The whole frame's best is 0.739 ms, 4% of the
16.7 ms budget, and nothing is over budget in any run.

**Why.** The three-wave finding is closed: map.draw's
share of the measured system sum falls from 87–99% to
12–27%, and no system stands within sight of its
budget. What did not change is stated as plainly: the
probe still runs in boot/menu state with the map-layer
scenario beside it — the zone plate is ui.draw fed by
integration wiring and is not expressible here — and
ui.draw's standing watch (re-measure when the plate
reads the live feed) carries to the integration pass
unchanged. The true play-state run is still that pass's
debt.

**ELI25.** The game timed itself after the map learned
to draw only what the camera sees: the map's cost fell
about fifteen-fold, the whole frame costs a
twenty-fifth of its allowance on the best run, and
nothing is over budget. The footnote stands, unchanged:
this is still the game at its menu with a map scenario
beside it — the playing measurement is still owed by
the pass that wires the new systems in.

*Addendum (perf baseline v5 — composed play-state,
receipts/PERF5-laneA.md, Lane A; consolidation draft
written by Lane D in v2.4 — the receipt drafted no
section of its own).*

**How.** The play-state run the earlier baselines owed
is composed headlessly from the real modules
(tools/perf_composed.mjs, a sibling of the probe): the
player stands on the merch blanket at Main & Hastings
on Friday at 23:00, and each frame runs map update and
draw with transit stepping, Entities.update driven
exactly as the Wave 14 acceptance drives it, the
population dealt (spawner sync with routines, plus the
Friday bar crowds), the zone plate fed live from a
real governor fold, and the weather-to-survival tick.
Two weather variants, sources stated: the client's own
OFFLINE MODEL, and a rain-pinned LIVE-shaped fixture
(2.5 mm). Sixty warmup frames, 240 timed frames, three
runs per variant, on a shared box at load ~25 — heavier
weather than v4's runs, stated in the receipt. Best
composed frame: 1.241 ms dry, 1.770 ms in rain — 7–11%
of the 16.7 ms budget. The biggest composed surfaces
are entities.update (0.31–0.51 ms) and ui.draw with
the plate fed live (0.31–0.33 ms, inside its 2.00 ms
budget): the standing ui watch gets its composed
reading here and does not become a finding. The
population-deal line (0.22–0.30 ms) is a ceiling — the
deal is minute-keyed by construction, so an integrated
loop that deals on minute change pays a fraction of
it.

**Why.** This number is a floor with named exclusions,
not the play-state run itself: input, save-envelope
writes, governor sync traffic, Entities.draw (no
caller exists in the shipped client — if integration
wires it, its cost adds here, unmeasured), the loop's
own glue, and raster/GPU time are all outside it, each
named in the receipt. What it settles is the question
the debt actually asked: at these magnitudes there is
no perf obstacle to the integration pass — the
composed play frame costs roughly the v4 boot frame
plus the play surfaces. The pass still owes its own
play-state run on the wired loop; this is the BEFORE
number it will be read against.

**ELI25.** Instead of waiting for the wired game to
time a real playing frame, Lane A sewed the organs
together on the bench and timed that: standing on the
blanket at 11 PM on a Friday, with the crowd dealt,
the buses stepping and the rain on, a full frame costs
about a tenth of the allowance. The few things the
bench can't include — your keys, your saves, the
network — are listed by name, so nobody mistakes the
bench number for the shipped one.

## §ADAPTER — one shape for every transition

*Source: receipts/GAP-FIXES-laneB.md (GAP-FIXES, Lane B).
Consolidation draft written by Lane D (Wave 5) from that
receipt; the receipt drafted no section of its own.*

**How.** Two of the composition gaps the full-life harness
named (§FULL-LIFE) are fixed, both inside
client/js/systems/ — no emitter was edited. GAP-5: the
governor gained archivedLivesCount() and archivedLives() —
a deep-cloned read of every archived life chain, in archive
order, archivedLives()[i] equal to archivedLife(i); caller
mutation cannot reach the archive. GAP-2: the game's two
money modules spoke two shapes — jobs.js nests its governor
transition ({type, data:{…}} on the job receipt), depot.js
emits it flat (and nests it under .data on its own
review-release receipts) — while the governor's propose()
reads the flat shape only. systems/adapter.js is the one
bridge: normalizeTransition() flattens either shape (flat
fields win, canonical type-first order, a flat input passes
through byte-stable, depot's explicit null for unpaid runs
stays null), and transitionFromReceipt() finds the
transition wherever a receipt carries it. Proven against
the real emitters, 27 checks: a raw nested jobs transition
is rejected by the governor (invalid-amount — the gap was
real), the adapted one folds the exact posted pay; the
governor folds 210 + 147 = 357 across both depot paths;
archive counts run 0→1→2 and the archived chain audits
clean.

**Why.** The harness bridged the shape gap by hand and
asserted around it; the adapter makes the bridge a module
the integration pass can call instead of a trick every
consumer would have to re-learn. Emitters keep their own
shapes — the seam is shared, the modules are untouched.

**ELI25.** Two parts of the game wrote the same note in two
different layouts, and the referee only reads one. The
adapter is a translator that sits between them: whatever
layout a note arrives in, the referee gets it in the layout
he reads, word for word.

## §BUS — everything that happens, announced once

*Source: receipts/U-021-laneA.md (U-021, Lane A).
Consolidation draft written by Lane D (Wave 9) from that
receipt; the receipt drafted no section of its own.*

**How.** The game now has one announcement channel.
systems/bus.js makes a bus — on, off, emit — and
config.js registers the canonical vocabulary beside
SW_CACHE: BUS_EVENTS, movement, collision, time-tick.
Every emission becomes a record { seq, type, payload }:
the sequence number climbs per bus and is never reused,
the payload is deep-cloned on the way in and the record
frozen, so no subscriber can rewrite what later
subscribers — or the history the bus keeps — will see.
Delivery is synchronous and in registration order: the
event's own subscribers first, then the wildcard
subscribers who hear everything. A subscriber that
throws does not break the loop or starve the rest: the
failure is caught and kept on the bus's error list with
the record's sequence and type, in the open. The bus is
call-driven only — no timers, no polling, no clock of
its own, and no network surface at all. A shared
instance, gameBus, waits for the loop. Which call sites
emit what — the time tick once per fixed step, movement
beside the recorder's per-frame record, collision inside
the player's own movement where the blocked axis is
known — is specified in the receipt for the coordinator's
integration pass; until that pass wires them, the bus is
built and proven but the loop does not yet speak through
it, and this section does not claim otherwise.

**Why.** Systems that need to react to the same event —
the recorder, the telemetry log, the haunting layer —
used to each need their own hook into the loop, and
every new listener meant new wiring in the thing being
listened to. One bus with frozen, sequenced records
means a listener can trust what it heard, in the order
it happened, and the emitter never learns who is
listening.

**ELI25.** The block has a town crier now. Anything that
happens gets called out once, in order, written down
exactly as called — nobody gets to edit the call after
the fact, and a listener who falls over doesn't stop
the crying. Whoever wants to hear the news signs up;
the crier doesn't keep a list of who cares, he just
calls.

## §GOVERNOR ONLINE — the referee has an office now

*Source: receipts/WO-101-laneB.md (WO-101, Lane B).
Consolidation draft written by Lane D (Wave 5) from that
receipt; the receipt drafted no section of its own.*

**How.** The governor (§STATUS) now also runs as a service:
Worker skidz-governor at
https://skidz-governor.cutecity.workers.dev, backed by D1
skidz-governor-db (accounts, receipts, archived_lives,
rate_counters), answering GET /health, POST /v1/propose and
GET /v1/totals. The server does not re-implement the
governor — it hydrates the actual client governor module
from the account's stored chains and lets it judge: same
module, same dials, same seals, the fold ported zero times.
Submissions ride as signed envelopes {accountId,
transition, prevSeal, seal}, each chained to the account's
last accepted envelope, so an edited envelope breaks its
seal and a replayed one breaks the head. The start-life
control rides the same endpoint: the life chain archives
whole, the account chain is untouched, rep persists. Each
account is rate-limited per window, the bounds carried as
configuration, never constants (deployed: 120 submissions
per 60 s). The service touches its database only while
answering a request — nothing polls. Acceptance: 43 harness
checks against the real fetch handler — local and server
folds identical seal-for-seal across six transitions,
tampered envelope 401 envelope-seal-mismatch, stale head
401 envelope-stale-head, the governor's own rejections
travelling the wire as 422s, the rate limit tripping at
exactly its bound — plus a 5/5 live smoke against
production. The receipt states the scope honestly: the
envelope seal is integrity and ordering, NOT identity
authentication — account-key auth is WO-102 sync territory,
and the client was not touched this wave. The haunting
index and paper registry surfaces belong to WO-103/WO-105.

**Why.** Phase 1 needs the block's referee reachable from
anywhere the game runs, with one semantics — so the same
module judges on both sides of the wire instead of two
implementations drifting apart. What the seal proves and
what it does not prove is written down, not implied.

**ELI25.** The notebook (§STATUS) now has a copy at the
office. You mail in a page glued to the last page the
office accepted; if someone rewrites a page or mails an old
one twice, the glue tears and the office refuses it. The
office reads with the same referee, the same rules — there
is only one referee, he just works two desks now.

## §BUNDLE — the whole game in one folder

*Source: receipts/WO-011-bundle-laneA.md (WO-011-bundle,
Lane A). Consolidation draft written by Lane D (Wave 5)
from that receipt; the receipt drafted no section of its
own.*

**How.** dist/ at the repo root is the Phase 0 exit
artifact: the client tree copied whole, minus the signature
sidecar files, inventory-verified by diff against client/ —
1,513 files, 112,903,881 bytes (~111 MB, mostly the
baseline's audio and assets). The service worker inside is
the U-018 worker (§OFFLINE WEATHER, config-stamped caches,
stale weather labelled with its true age), not the baseline
shell — the assemble-without-it fallback was not needed.
dist/BUNDLE-MANIFEST.txt records the assembly command,
timestamp, file count and provenance; dist/ itself is
gitignored, so the bundle is an on-disk deliverable and the
commit carries the test and the receipt. The bundle test
(15/15, two identical runs) serves dist/ locally and gates
the client's fetch — same-origin served, bundle files read
from disk, every external request recorded and rejected
before any real network sees it — and proves the page-level
contract: the game boots from the bundle (240 frames, zero
throws), weather lands on its labelled OFFLINE MODEL,
transit on 'SIMULATED TRANSIT — repeater: unreachable'
(statusLine() verbatim), and the whole attempt log is three
fetches: the bundle's own RAG issue served locally, and the
two known externals blocked. Not emulated: a real browser's
service-worker path — that is U-018's own acceptance
(sw_cache_test 14/14); this test proves what the page does
when the network is simply not there.

**Why.** The exit gate is a stranger playing a full life
with networking disabled (§SAVES). The bundle is that gate
made into a folder: everything the game needs, nothing it
phones home for, and a test that counts the phone-home
attempts instead of trusting that there are none.

**ELI25.** The game, packed in a box with everything it
needs and nothing it doesn't. The test opens the box with
the internet unplugged and counts what tries to call out:
two known numbers, both blocked, both announced on screen.
The box itself is the deliverable; putting it on the store
shelf (the itch page) is the principal's gate, and the
receipt says so.

*Addendum (bundle refresh, receipts/BUNDLE-REFRESH-laneA.md,
Lane A; consolidation draft written by Lane D in v1.7 —
the receipt drafted no section of its own).*

**How.** The bundle has been refreshed against the current
tree: a full rebuild, not an overlay copy, so removals
would land too — there were none. The new dist/ is
sha256-identical to client/ minus the signature sidecars:
1,515 content files, 112,964,240 bytes (+60,359 over the
Wave 5 bundle). The delta is 3 added, 8 changed, 0
removed. Added: data/hauntings-curated.json (§THE SHIPPED
HAUNTS — the file this refresh was briefed to carry, so
the shipped haunt layer now rides in the bundle), and
js/systems/sync.js and js/systems/haunting.js (§SYNC,
§HAUNTING SERVICE), which stood uncommitted in the working
tree at assembly time — the bundle snapshots the working
tree, the same rule the Wave 5 assembly applied, named in
the receipt so the provenance is exact. Changed: the art
pass's ui.js and juice.js, the map.js dwell fix, stain.js
and credits.js (the curated layer and its wall re-cut),
and the zone-encounters family (minigames.js, npc.js,
v1-corners.js). The bundle test grew four curated-hauntings
checks on top of the fifteen above — the file is in the
bundle, it parses with its 6 stains flagged and sourced,
the bundle's own stain.js loads the layer offline (the
JSON is an ES import, no fetch, so the network gate never
sees it), and the sampler draws pigeon-park's 3 shipped
ghosts, flagged — 19/19, two runs, the fetch log still
exactly three. Still not published: the itch page update
remains the principal's gate.

**Why.** A bundle is a snapshot, and snapshots go stale
the day the tree moves. The refresh re-proves the whole
contract — inventory, offline boot, labelled fallbacks —
against the tree as it stands, and the delta is computed
by hash over both trees, not recalled.

**ELI25.** The box got repacked with everything the game
gained since: the shipped ghosts are in it now. The test
unplugged the internet again, counted the calls out
(still three, still blocked, still announced), and opened
the ghost layer from inside the box to prove it travelled.

*Addendum (bundle refresh v2,
receipts/BUNDLE-REFRESH2-laneA.md, Lane A). Transcribed
verbatim from that receipt's G4 draft in consolidation
v1.9.*

§BUNDLE (addendum). The offline bundle is current
again. How: dist/ is a byte copy of the whole client
tree, hash-verified against it, and the bundle test
now proves the new systems from inside the bundle —
manuals resolve, the bus emits, notes compose, papers
quote, and the offline chain (weather, clock, save,
sync queue) runs labelled with the network dead. Why:
a bundle that lags the tree ships yesterday's game to
exactly the players with no network to fix it. ELI25:
the lifeboat gets the same cargo as the ship, checked
crate by crate, or it isn't a lifeboat.

*Addendum (bundle refresh v3,
receipts/BUNDLE-REFRESH3-laneA.md, Lane A). Transcribed
verbatim from that receipt's G4 draft in consolidation
v2.2.*

§BUNDLE (addendum). The offline bundle is current
again, and it now carries a name. How: dist/ is a byte
copy of the whole client tree, hash-verified against
it, stamped with a build id derived from its own
inventory hash; the bundle test proves the post-Wave-10
game from inside the bundle — Friday's Lamplighter pair
deals, rain at 14:00 moves the population by rule, and
the offline chain runs labelled with the network dead.
Why: the playtest kit judges a stranger's session
against the current game, and a bundle without an
identity can't be judged at all — the run sheet records
the build id before the player sits down. ELI25: the
lifeboat gets a hull number stamped from its own cargo
manifest, checked crate by crate, so nobody ever tests
last week's boat by mistake.

*Addendum (bundle refresh v4,
receipts/BUNDLE-REFRESH4-laneA.md, Lane A). Transcribed
verbatim from that receipt's G4 draft in consolidation
v2.5.*

§BUNDLE (addendum). The offline bundle is current
again, under a new hull number. How: dist/ is a byte
copy of the whole client tree, hash-verified against
it, stamped with a build id derived from its own
inventory hash under a derivation stated byte-exact
in the manifest; the bundle test now proves the
post-population game from inside the bundle — the
derived map deals its casts by the same row law as
the corner, the store catalog audits clean, and
Gastown's gate refuses and opens from bundle modules
alone, with the network dead. Why: the playtest kit
judges a stranger's session against the current game,
and the game a stranger meets now includes the rest
of the DTES — a bundle from before the population
pass would judge a city that no longer exists. ELI25:
the lifeboat got restocked with the whole city and a
new hull number stamped from its own cargo manifest,
so the next stranger tests this boat, not last
month's.

*Addendum (bundle refresh v5,
receipts/BUNDLE-REFRESH5-laneA.md, Lane A).
Transcribed verbatim from that receipt's G4 draft
in consolidation v3.1. The same tree's itch package
(receipts/ITCH-ZIP5-laneA.md) is accounted in GAPS;
since this fold-in, the profiles the draft names
have been quarantined out of the source tree
(queue commit d157d9c) — the exclusion the bundle
applies by rule is now also the tree's own state.*

§BUNDLE (addendum). The bundle is the integrated game now.
How: dist/ is a hash-verified copy of the client tree under
two exclusion rules — no signature sidecars, and no browser
profiles: five full Edge profiles that had been sitting in
the source tree's root, 1,303 files of browsing history and
login stores, are named in the manifest and left out; the
build id is stamped from the cleaned inventory's own hash.
Why: a bundle is the game a stranger meets — everything in
it should be the game, and a player's browser profile is not
the game, whoever's machine it was captured on. ELI25: the
suitcase got packed for the trip and somebody's whole filing
cabinet was in it; v5 is the first packing list that names
the cabinet, leaves it behind, and stamps the case with a
number computed from what is actually inside.

## §ART PASS — one palette, everywhere

*Source: receipts/WO-X06-laneA.md (WO-X06, Lane A).
Consolidation draft written by Lane D (Wave 5) from that
receipt; the receipt drafted no section of its own.*

**How.** The draw paths of ui.js and juice.js now speak one
palette. juice.js exports PALETTE — the canonical identity
values, each commented with its style.css :root source
(ink #07060b, panel #12101c, paper #f3ecd9, paper-dim
#cfc5a5, pink #ff2e9a, pink-hot #ff5fb4, phosphor green
#46ff7d, danger #ef1e50, and the spray neons cyan #28d6dc,
orange #ff941f, yellow #f5e84a; the identity is U-008's CRT
phosphor + newsprint + graffiti halftone, spec §9.4's
Chinatown neon against rain-dark streets) — and ui.js
imports that same PALETTE; neither module keeps a private
colour set anymore. Off-identity colours are out (the bone
#f1f0d8 splatter, the lavender product text, the blue-grey
panel), replaced from the rack. Panels and the HUD gained
the graffiti-print treatment from the CSS frame — hard
offset shadows, no blur, pink dropped low-right, phosphor
high-left, the pink rule with its phosphor hairline — with
no geometry changed: every recorded layout box is
byte-identical in position and size. Faction coding is
untouched: Okabe–Ito colour + glyph + shape, never
colour-only (§ACCESSIBILITY). One change was reverted
inside the pass: the canvas font stack briefly switched to
the identity's Courier stack, the accessibility suite pins
the exact font strings the canvas sets, the suite went
2-red, and the change was reverted the same session — a
comment in ui.js records why the canvas font stays bare.
Acceptance: boot green before and after, the accessibility
suite 56/56, the whole frame inside its 16.7 ms budget in
every probe run with the touched systems far inside their
lines (§PERFORMANCE); map.draw's swings in the same runs
are the pre-existing load noise on a file this pass did not
touch.

**Why.** Two modules keeping private colour sets is how a
game drifts off its own identity one literal at a time. One
exported rack, sourced from the stylesheet that defined the
identity, makes drift a thing a test can catch.

**ELI25.** The game had two paint boxes and they'd started
to disagree. Now there's one box, labelled with where every
colour came from, and both painters use it. One colour
change got taken back the same day because a test guards
the lettering — the note about why is written in the code.

## §SYNC — the key page settles the books

*Source: receipts/WO-102-laneB.md (WO-102, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.7.*

§SYNC. Your notebook has a key page. It is yours, it lives
on your device, and it is how the block knows your
receipts are yours when you come back from offline. Play
offline all week: everything you do queues in order, and
when you reconnect the block settles its books — the
governor checks every queued action against the receipts,
in order, and anything it refuses comes back to you with
the reason written on it. The server's books are the ones
other players see. Lose the key page and the block cannot
know you — your game on this device still plays, but it
cannot settle as you. Why a key and not a password: a
password can be guessed or phished off a server that
holds it; your key never leaves your device, so there is
nothing on the server worth stealing. ELI25: it's a
wax-seal stamp you keep in your pocket — the block checks
the stamp, and nobody can copy a stamp they've never
held.

## §HAUNTING SERVICE — the block keeps the stain

*Source: receipts/WO-103-laneB.md (WO-103, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.7; the receipt titles its draft
§HAUNTING — it stands here as §HAUNTING SERVICE, §HAUNTING
above being WO-010's section.*

§HAUNTING. When you die, the block keeps the stain: where
you fell, what got you, and the last seconds of the life,
sealed so nobody can retouch them. Other players find it
in their world and can watch the death play out. Watching
is remembering — a stain the block has watched does not
fade; a stain nobody ever looks at washes away when the
zone fills up, oldest first. Your ghosts drift the same
way: other players' minutes, looping, untouchable. Why
sealed replays: a death you can edit is a story, not a
haunting — the seal is what makes it evidence, and the
registry checks the seal before it serves the stain to
anyone. Playing offline? Your dead stay on your device,
labelled as yours alone, and publish when you reconnect;
the game never waits on the network. ELI25: it's
chalk outlines that remember how the body fell — and the
chalk only washes off the ones nobody stopped to look
at.

## §ZONE UI — the block tells you where you are

*Source: receipts/U-030-laneC.md (U-030, Lane C).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.7; re-cut into Law of Root shape in
consolidation v1.8 from the draft and the receipt's body,
with fact preservation checked against the v1.7
transcription (see receipts/MANUAL-CENSUS5-laneD.md).*

**How.** Stand somewhere that matters and the block tells
you where you are. The corner's name goes up under your
gauges with who's holding it: dealers heavy on the benches,
outreach present on the Native Block, the law's presence
climbing with the heat — every faction shown as a symbol, a
name, and a plain word for how strong they are, never just
a colour, and absent factions reported, not hidden. The
plate only reads: a status record the host put on the draw
state wins, then the status feed's own current record, then
— with no feed wired — a standing derivation in the feed's
exact shape, flagged standing on the record. On open street
there is no plate — the crossing belongs to nobody, and the
game says so by silence.

**Why.** The readout is the status feed's own record; the
screen invents nothing. The presence composition lives in
one home, read by the feed, this plate, the Native Block's
markers and the merch pricing alike, so the surfaces
cannot drift into disagreeing about whose ground you are
on — the plate can only move when the feed does. Symbol,
name and plain word, never colour alone, is the block's
accessibility discipline (§ACCESSIBILITY): a presence you
can only tell by hue is a presence some players cannot
read at all. And the silence on open street is the same
honesty: a plate there would claim ground nobody holds.

**ELI25.** Walk onto a corner and a sign goes up over your
gauges: the corner's name, and who holds it, spelled out
in symbols and words — never just a colour you might not
be able to tell from the next one. The sign copies the
corner's own ledger word for word; it has no opinion of
its own, and it only changes when the ledger does. Stand
where nobody holds anything and there is no sign at all,
because there is nothing true to put on one.

## §PRESS KIT — we advertise the game we have

*Source: receipts/WO-X07-laneA.md (WO-X07, Lane A).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.7.*

§PRESS KIT. The game has a press kit and it is not
published. It says only what the build can prove today:
the block, the hustle, the buses, the haunting, the
offline guarantee — and it names, in its own receipt,
every claim that was cut or softened because the module
exists but the wiring doesn't yet. Why: a kit that
claims the spec instead of the build is a lie with good
graphic design. ELI25: we advertise the game we have,
and we keep a list of what we refused to advertise.

## §PAPERS

*Source: receipts/WO-105-laneB.md (WO-105, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v1.9; re-cut into Law of Root shape in
consolidation v2.0, with fact preservation checked
against the v1.9 transcription (see
receipts/MANUAL-CENSUS7-laneD.md).*

**How.** A paper is a signed manifest (masthead,
publisher key, issue number, pages) appended to the
press ledger; an issue number, once published, can
never be rewritten. Boxes are a view, not a store: the
latest issue of every paper stocked in the zone,
flagship boxes stocking all zones. Reach is earned:
below T3 a paper lives in its home zone; T3+ unlocks
declared distribution. Printing costs (base + per
page, dials); the registry records the charge, your
economy pays it. Readers verify every issue against
the publisher's pinned key before a box shows it.
Offline, your notebook is your box.

**Why.** Distribution is decided by the server's fold
of your chain, not by anything the paper claims — so
reach cannot be talked into existence by the paper
itself. Anything that fails verification is withheld,
not displayed, so a box never shows a paper its
publisher cannot prove. And the RAG is first among
equals by presentation rule only — it publishes
through the same flow as everyone, because a house
paper exempt from the press rules would make the rules
theatre.

**ELI25.** Anyone can start a paper: you sign the
issue, the press ledger keeps it, and that issue
number can never be quietly rewritten. The boxes just
show the newest issue each paper has stocked in the
zone. Low standing, your paper stays in its home zone;
earn T3 and it travels — the server checks your chain,
not your say-so. Every issue is verified against the
publisher's key before it is shown, and one that fails
never appears. No signal? Your notebook is your box.

## §TINA'S ROUND

*Source: receipts/U-034-laneC.md (U-034, Lane C).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.0, with
fact preservation checked against the draft (see
receipts/MANUAL-CENSUS7-laneD.md).*

**How.** Tina works the blanket on a quarter-hour
round, the fastest clock on the block. At the top of
her cycle she takes the whole crate out onto the
blanket and sells; fifteen minutes later she is in the
lane behind the stalls, settling what sold, carrying
the unsold back, and refilling the crate from the
alley supply; fifteen after that she is on the
benches, sitting, the crate full beside her. Her
ledger — every hold-out, sale, return, and refill, in
the same shape the economy keeps its history — shows
its work.

**Why.** Nothing about her round is rolled: the same
minute of the day finds her on the same stop with the
same stock, so her round can be learned and her stock
accounted to the unit. Her line is not in the
economy's catalog, so for now the ledger lives with
her routine; the day the catalog admits it, the ledger
folds into the economy's own books without changing a
number.

**ELI25.** Tina runs the tightest schedule on the
block: sell on the blanket, fifteen minutes restocking
in the lane behind the stalls, fifteen minutes sitting
on the benches with the full crate beside her, repeat.
Same minute, same stop, same stock — and her record of
what sold, what came back, and what refilled balances
to the unit.

## §WALLS

*Source: receipts/WO-106-laneB.md (WO-106, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.0.*

**How.** Every paintable surface in the compiled world
has an id (`surf-b…` buildings, `surf-r…` streets) in
the surface registry. A piece is a signed stroke set:
strokes, the drips the rain made while painting
(computed from precipitation at signing), the surface,
the zone, the author. File it through the walls
client; it lands locally at once and settles to the
registry when the link allows. Read a wall by surface
or a whole zone; every piece you are served is verified
against its author's key before it is shown. Painting
over someone requires covering strokes — your piece's
bounding box must contain theirs. When your piece is
covered, a letter arrives in your letters and the rep
your piece earned for staying up is minted as a grant;
collect it and it settles onto your governor chain.
The buff crew removes pieces on the dawn route, at the
operator's per-dawn rate.

**Why.** A wall anyone can paint is a publication
surface, and publication is free (RFC-001) — so the
registry's job is not permission, it is proof: whose
strokes, on which real surface, in what weather,
covered by whom, removed by whom. Strokes are the
moderation boundary (there are no image uploads to
moderate), the signed drips make the weather part of
the evidence, and the cover rule makes painting over a
person a deliberate, recorded act that notifies them —
the street's etiquette, enforced by geometry.

**ELI25.** The wall keeps receipts. You sign your piece
the way you'd sign a tag, the rain's streaks are baked
into the signature so nobody can fake a rainy-night
piece on a dry day, and if someone buffs or covers you,
the wall tells you and pays you for the time you were
up.

## §COGNITION

*Source: receipts/WO-107-laneB.md (WO-107, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.0.*

**How.** When the game needs an NPC line, the cognition
client signs a call naming the NPC and the moment, and
the service answers from the server's own fold of your
governor chain — never from anything the client claims.
The answer carries a receipt: the exact model,
provider, and tokenizer that produced it, and the token
cost, charged against that NPC's budget dial. If the
service cannot think — offline, the exchange is down,
the call times out, or the budget is spent — the NPC
falls back to its authored scripted lines, and the
result is labelled degraded with the reason. Nothing
about the fallback is hidden: the world can see the NPC
got dumber, and why.

**Why.** NPC brains are an exchange capability
(RFC-002), which means they are rented cognition with
receipts, not a black box. Folding server-side means a
client cannot talk an NPC into believing a richer
player than the chain proves; binding the exact model
in the receipt means a silent model swap is detectable;
labelling degradation means an outage reads as an
outage, not as the game getting worse. The scripted
banks are the floor the design guarantees — cognition
is the ceiling it can rent.

**ELI25.** The NPCs phone a brain and pay per thought
out of a budget, and the phone bill names the exact
brain that answered. If the line is dead they read from
their script cards instead — and they tell you they're
reading from cards.

## §RAIN ON THE BLOCK

*Source: receipts/U-035-laneC.md (U-035, Lane C).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.0, with
fact preservation checked against the draft (see
receipts/MANUAL-CENSUS7-laneD.md).*

**How.** When the sky opens, the block moves indoors
by rule, the way it does on the real corner. The
dealers don't vanish — they huddle on the benches,
close together, still working. The vendors and the
crowd go under Carnegie's roof. Nobody stands in the
lane in the rain. And the pharmacy corner stands
exactly as it stood, because the pharmacy remains open
and its corner stands with it. When the rain stops,
everyone is back on their dealt corner.

**Why.** None of it is rolled: the weather is on the
board before anyone commits, so the same rain at the
same minute moves the same people to the same doors,
and every person who moved can say where they went and
why. The rain was a layer on the day, never a new deal
— it overrides the round; it does not re-deal it.

**ELI25.** Rain does not scatter the block at random —
it moves it by rule, the way the real corner moves.
Dealers squeeze together on the benches and keep
working, vendors and the crowd duck under Carnegie's
roof, the lane empties, and the pharmacy corner does
not move because the pharmacy is open. You could have
read the sky and known all of it before it happened;
when the rain stops, everyone is back where their
round put them.

## §FRIDAY NIGHT KIDS

*Source: receipts/U-033-laneC.md (U-033, Lane C).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.1, with
fact preservation checked against the draft (see
receipts/MANUAL-CENSUS8-laneD.md).*

**How.** Every Friday at eleven, two uni kids appear
at the Lamplighter's door, down from the university to
drink somewhere authentic. They stay together, and
they finish each other's sentences — they share one
set of lines between them, the way a pair that came
together talks. By one they're gone, back up the hill
before the night gets honest.

**Why.** They're not rolled and they're not random:
it's Friday, it's eleven, they're at the door — the
day and the hour deal them, the way the dealt rounds
deal everyone on this block. Tuesday there is nobody,
and the door is just a door.

**ELI25.** On Friday nights at eleven, two university
kids show up at the Lamplighter's door to drink
somewhere authentic. They stick together and share
one set of lines, finishing each other's sentences
like a pair that came together, and at one they head
back up the hill before the night gets honest. It
happens because it's Friday at eleven — nothing is
rolled to decide it — and on Tuesday the door is just
a door, with nobody at it.

## §SPEND

*Source: receipts/SPEND-laneB.md (SPEND, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.1; the draft carries its Law of Root
layers inline, as drafted.*

§SPEND — Law of Root: earning is only half the books;
the other half is spending, and spending is a governor
transition like any other. A spend names its purpose
('print' is the first) and debits the same life-chain
fold your earnings credited — the governor refuses a
spend the fold cannot cover ('insufficient-cash'), so
the books can never go negative, and a refused spend
leaves no receipt: it didn't happen. Rep and tier are
not money and are never touched by a spend. The
press's print bill is the first customer: publishing
proposes the spend through your sync queue, so the
debit settles on the server's fold in the open — the
WO-105 arrangement, where the registry recorded the
charge and trusted the client to pay it, is closed.
Why a transition and not a balance edit: a balance can
be edited by anything that can reach it; a transition
is proposed, verified against the receipts, sealed
into the chain, and folded — the debit is history,
not a number someone set. ELI25: your notebook doesn't
let you cross out a line and write a smaller number —
you write a new line that says what you spent and
why, and anyone reading the book can add it up.

*The queue this debit rides is §SYNC's. When two
devices settle against one account and their books
fork, the debit is not edited back into line —
§RESOLUTION is how the two books become one again:
deliberately, with nothing dropped.*

## §THE BOOKS OF THE BLOCK

*Source: receipts/U-036-laneC.md (U-036, Lane C).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.1, with
fact preservation checked against the draft (see
receipts/MANUAL-CENSUS8-laneD.md).*

**How.** The block keeps two books and both are
sealed. The economy's history — every buy, sell,
grant and upgrade that moves through the economy
itself — is hash-chained: change a number in an old
entry and the chain breaks at that entry and says
which one. The stalls keep their own book the same
way, every sale signed with the cash it moved. The
two books are built to be read together: a trade
settles in exactly one of them, and the two together
account for every dollar in your pocket. Over both
books sits the registry, the block's table of what
everything is: which goods the economy itself
carries, which live only on the blankets, what the
blanket discount is, and the street tax rate.

**Why.** Two books, one truth. Because a trade
settles in exactly one of them, nothing is counted
twice and nothing slips between them — the pair
together account for every dollar. And because both
chains are sealed, a doctored entry announces itself:
the chain breaks at that entry and says which one.
The registry sits over both so what everything is —
the goods, the discount, the tax rate — is read from
one table, not remembered stall by stall.

**ELI25.** Your money moves through two notebooks and
both are sealed shut. The economy writes down every
buy, sell, grant and upgrade in a chain that breaks
and names the entry if anyone changes an old number,
and the stalls keep their own book the same way,
every sale signed with the cash it moved. A trade
lands in exactly one book, and together they account
for every dollar in your pocket. Above both sits the
registry — the block's table of what everything is:
which goods the economy itself carries, which live
only on the blankets, what the blanket discount is,
and the street tax rate, written down at ten percent.
In this chapter the tax is only written down. Nobody
collects it yet.

## §THE ASK

*Source: receipts/U-038-laneC.md (U-038, Lane C).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.2, with
fact preservation checked against the draft (see
receipts/MANUAL-CENSUS9-laneD.md).*

**How.** A dealer quotes the ground he stands on. The
block has a benchmark good — the bundle everyone calls
Black Market — and its price is written in the
registry: twelve dollars, the catalog ask, anywhere on
open street. Stand on the blanket, though, and the
blanket's own terms take a quarter off: nine dollars.
The dealer standing next to you carries that number on
him — ask him on the benches and it's twelve, walk him
onto the blanket and it's nine, and his reasons say
which ground priced it.

**Why.** Blanket ground moves product, and everybody
on it knows the price of the ground is in the price of
the goods. There is no haggling roll and no hidden
modifier: the registry is the price, the zone is the
reason, and the number he shows you is the number that
settles.

**ELI25.** The dealer's price comes from where he's
standing, not from a dice roll. The registry says the
Black Market bundle costs twelve dollars on open
street; on the blanket it's nine, because the
blanket's terms take a quarter off. Ask the same
dealer on the benches and he says twelve — on the
blanket, nine — and he tells you which ground set the
price. The number he shows you is the number that
settles.

## §RESOLUTION — when your two lives disagree

*Source: receipts/DIVERGENCE-laneB.md (DIVERGENCE,
Lane B). Transcribed from the receipt's G4 draft and
re-cut into Law of Root shape in consolidation v2.3,
with fact preservation checked against the draft (see
receipts/MANUAL-CENSUS10-laneD.md).*

**How.** Play on two devices against one name and the
books will fork: whatever the second device earned
alone, the street's ledger (the server) may have
already spent differently. Sync tells you in the
open — your fold, the street's fold, and the word
`diverged`. Resolution is a deliberate act, never a
silent one: the queue drains first (a death still in
your outbox rides to the street before anything is
compared), then your device takes the street's chains
as canonical and re-reads its whole life from them.
Run it twice and the second run does nothing — a
resolved book stays resolved.

**Why.** Nothing of yours vanishes: every refused
transition stays on your rejected list with the
governor's reason, and any life you lived that the
street's books don't hold is kept verbatim on the
device, named in the resolution record. What changes
is only whose receipts your meters fold from.

**ELI25.** Two notebooks about the same life disagree.
The game shows you both totals and says the word —
diverged — out loud. Settling it is something you do
on purpose: first, everything still unsent rides to
the street; then your device copies the street's
chains as the true book and re-reads its whole life
from them. Nothing you did is thrown away — the
refused lines stay on your rejected list with their
reasons, and a life the street's books don't hold
stays on your device word for word, named in the
record of the settlement. Settle it again and nothing
happens: a resolved book stays resolved.

## §THE LEDGER OF THINGS YOU OWN

*Source: receipts/WO-201-laneB.md (WO-201, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.3; the draft carries its Law of Root
layers inline, as drafted.*

§THE LEDGER OF THINGS YOU OWN. What you own in SkidZ
is not a flag on your account; it is a chain of
receipts, sealed one to the next, that anyone can add
up. A grant writes an entry; a refund writes another
entry that names the first — nothing is ever erased,
so the book always shows both the buying and the
giving-back. The governor's books (your rep, your
cash-handled, your deaths) are a different ledger
entirely, and the store cannot touch them: refunding a
coat does not un-earn a single night. Why a chain and
not a database flag: a flag can be flipped by anything
that reaches it; a chain has to be forged link by
link, and the fold is recomputed from the links on
every read — here, on the server, and in a stranger's
client before your ghost is allowed to wear the coat.
ELI25: your stuff is a receipt book, not a sticker —
tear out a page and the page numbers stop adding up,
and everyone can see it.

## §MAP RENDER

*Source: receipts/MAP-RENDER-laneA.md (MAP-RENDER,
Lane A). Transcribed verbatim from the receipt's G4
draft in consolidation v2.3; the draft carries the
Law of Root shape as drafted.*

**How.** The map draws only what the camera can see.
Roads are drawn piece by piece — shoulder, body,
centre dashes — and each piece is emitted only if its
own rectangle touches the view (expanded by the
MAP_RENDER_DIALS cull margin, shipped zero). Dashes
are still laid on the world's 64-pixel grid, so they
never shift phase as the camera moves; the loop simply
starts at the first dash that can be seen and stops at
the last. Alley bounds, once recomputed from raw
points on every frame for all 1,794 alleys, are
computed once when the world loads.

**Why.** The road layer ignored the camera: at Main &
Hastings a frame emitted 5,622 canvas operations,
5,160 of them centre dashes for roads up to 21,494
pixels long — 92% of the work drew pixels nobody could
see, and a 1×1 view still cost 81% of a full frame.
After the cut the same scene emits 396 operations, and
a recording harness proves the surviving stream is the
old stream minus exactly the off-screen road ops, in
order — pixel-identical by construction, not by eye.

**ELI25.** Imagine painting every street line in the
whole city before opening the window blinds. Now the
painter only paints the block outside your window —
and a checker with the old painting's full instruction
list verifies that everything left out was outside the
window, and everything inside is stroke-for-stroke the
same.

## §DRESSED FOR THE HAUNTING

*Source: receipts/WO-202-laneB.md (WO-202, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.3; the draft carries its Law of Root
layers inline, as drafted.*

§DRESSED FOR THE HAUNTING. The shop window is not a
screen; it is other people's worlds. What you buy is
worn by your ghost — the stain you leave, the sleeper
someone finds — and every client that renders you
reads your entitlement chain and folds it themselves
before dressing you, so a coat you refunded comes off
in strangers' games too, and a coat you never owned
cannot be drawn on you by a lying server. Slots work
the same way: your locker's size is arithmetic over
receipts (base four, plus four per copy, capped by
dial), not a number stored somewhere. Why render from
the fold and not a profile field: a profile field says
what a server claims; the fold is what the receipts
prove — and in this game the receipts are the only
witnesses that never blink. ELI25: you don't carry a
photo of your coat; you carry the receipt book, and
every world you haunt adds it up before it lets you
wear anything.

## §THE REST OF THE BLOCK — the corner was a rule book

*Source: receipts/ZONE-DERIVATION-laneC.md
(ZONE-DERIVATION, Lane C). Consolidation section
written by Lane D (Wave 15) from that receipt — the
receipt drafted no section of its own; fact
preservation checked programmatically
(receipts/MANUAL-CENSUS11-laneD.md).*

**How.** The six corners the principal filled out from
memory are set pieces, and this unit treats them as a
rule book, not a boundary. The measuring tool,
tools/measure-derived-frame.mjs, measures the
playable frame from the shipped modules — map.js's
own snapped places are the ground truth — and writes
data/derived-anchors.json: 895
snapped places, the 7 SRO positions from
client/data/sros.json, the avenue/cross-street grid,
and every derivation threshold as a dial. The corner
compiler builds every block face of the grid — avenue
faces and cross faces, each running from its street
edge to the block's midline; across an open-lands gap
a face caps at 512 px deep and the interior stays
open, on the fringe a face extends 1,024 px, and
corner squares are claimed through roadway-span
extensions on both axes, so a place snapped to a
sidewalk over a crossing street stands on zoned
ground (Owl Drugs at Main × Hastings is the named
case) — while the crossing centre itself belongs to
no face. Every place and SRO is dealt to its nearest
face within a 384 px band; beyond the band it is open
street, reason isolated. Set pieces win: derived
pieces are clipped against the six set-piece rects
first, and the compiler asserts zero overlap and
exact accounting — covered + open == 895 — on every
run. A piece holding no member place and no SRO is
not emitted; an SRO alone keeps its piece (the
Astoria). Classification is the set pieces'
vocabulary, generalized, in priority order: R1 a
pharmacy makes anchored-retail (the NW corner's
rule); R2 pubs make bar-frontage (the Lamplighter
pattern); R3 an SRO fronting makes doorway-ground; R4
services+civic makes service-ground (Carnegie
generalized); R5 and R5b food+convenience makes
retail-frontage (the blanket generalized, full and
mixed strips); R6 a park/square-flagged member or a
generic cluster makes bench-ground. Every derived
zone's rules text is the compiler's one sentence for
the rule that fired, starting "derived:" — compiler
sentences never masquerade as the principal's words.
The result: 324 faces built, 74 classified, 73
emitted — bar-frontage 20 zones / 180 members,
retail-frontage 17 / 258, anchored-retail 14 / 159,
bench-ground 9 / 58, service-ground 8 / 34,
doorway-ground 5 / 9. The member counts reproduce
exactly against the shipped record; the face count
does not, because the 32 px/m conversion merged one
Pender-north face (two pieces of 3 and 5 members into
one piece of 8, same classification — see
receipts/WORLD-SCALE.md). 711 of 895 places (79.4%)
stand in a zone, and that figure is now re-measured
rather than quoted: 9 inside the authored set pieces
plus 702 inside the derived rects, by
`tools/measure_zone_coverage.mjs`, exit 0
(`receipts/A3-ZONE-COVERAGE-2026-12-06.md`). Coverage is
the compiler's own test — a place is covered when its
point falls inside a rect — so it is not the sum of the
`derived.members` lists, which count the dealing band
(698 entries, 669 distinct names) and answer a different
question. The other 184
are listed in the record's openStreets, each with its
reason — isolated 48, below-minimum 40, no-cluster
60, dealt-but-outside 36 (these four reproduce, sum to
184, and 711 + 184 = 895 exact). All 7 SROs stand in zones:
Regent in carnegie_sw and Maple in nw_corner (set
pieces); Portland, Afton, Hazelwood, Orwell and
Astoria in derived zones. The six set pieces in the
regenerated record are deep-equal to the pre-change
record value for value, and data/corners.json is
byte-identical. At runtime DERIVED_ZONES, ALL_ZONES
and OPEN_STREETS load from the same record; zoneById
resolves both layers, set pieces first;
zoneAtAll/zonesAtAll resolve across both layers with
the same smallest-wins rule; zoneAt and drawCorners
keep their set-piece meaning exactly; the §ZONE
STATUS census now resolves through zoneAtAll, and
ZONE_STATUS_DIALS.basePresence gains the six derived
kinds, each row read off its set-piece analogue.

**Why.** One corner of many is not a map. The set
pieces encode the principal's judgment about what
kind of ground deals what kind of crowd — the
compiler's job is to apply that judgment to the real
895 anchor places — 907 in the shipped game, counted
2026-12-06 — instead of asking him to author seventy
more corners from memory, and instead of inventing a
new taxonomy. The honesty rules are the same as
everywhere else in this book: membership is dealt,
never rolled; a place the data cannot support a zone
for is named open street with its reason, not
silently zoned; and the data's own limits are stated
— DTES_DATA carries no park POIs (no Oppenheimer, no
Pigeon Park among the 895 anchors, nor among the 907
places the game ships — checked by name 2026-12-06), so bench ground derives
from generic-place clusters plus the one flagged
place (Maple Tree Square), which is what the data
supports. Set-piece supremacy means his hand-authored
ground can never be overwritten by the generalization
of it.

**ELI25.** The six corners Zack drew from memory
became the rule book, and the compiler read the whole
map with it: every block face in the DTES gets judged
by the same rules — a pharmacy anchors a corner, pubs
make a bar strip, an SRO makes a doorway — and three
quarters of the real places on the map now stand in a
zone with a kind and a reason. The places that got no
zone aren't hidden; they're listed as open street,
each with why. His six corners didn't move a pixel.

## §THE CENSUS — the whole map, counted at four hours

*Source: receipts/POPULATION-laneC.md (POPULATION,
Lane C). Consolidation section written by Lane D
(Wave 15) from that receipt — the receipt drafted no
section of its own; fact preservation checked
programmatically (receipts/MANUAL-CENSUS11-laneD.md).*

**How.** NPC_SPAWN_DIALS gains cast tables for the
six derived kinds, in the same row shape as the
set-piece tables (§WHO STANDS WHERE): a type with no
row in a kind never stands in that kind.
Retail-frontage: vendor 2 (7–22), regular 3 (7–23),
dealer 1 (18–6) — the blanket's vendors and crowd
plus its night dealers. Bar-frontage: regular 3
(17–2), security 1 (18–2), dealer 1 (20–4) — the
Lamplighter pattern: the crowd gathers at opening,
the door is kept, trade runs late. Service-ground:
regular 3 (7–12, the morning queue), outreach 2
(8–20), security 1 (8–18) — Carnegie's table with its
queue made explicit; this ground works days.
Anchored-retail takes the NW corner's own table
verbatim — vendor 2 (7–23), security 1 (0–24), no
regular row, no hanging-out crowd. Doorway-ground:
regular 2 (6–24), outreach 1 (10–18), dealer 1
(20–6) — residents all day, outreach on its rounds,
trade after dark. Bench-ground: dealer 2 and regular
3, all hours — the benches' law on thinner ground,
one dealer fewer than the benches deal, because a
derived cluster is not the benches. Density is data:
a derived zone's record carries memberCount, and
densityBands deals a row's count as floor(base ×
mult) — ×1 at 0 member places, ×1.5 at 5, ×2 at 10,
×2.5 at 18 — applied after the window check and named
in every affected row's because. Set-piece records
carry no memberCount, the branch never fires for
them, and their casts are byte-identical (npc_spawn's
674 checks, unedited, ALL PASS). The census, all 80
zones dealt with no governor: 376 bodies at 08:00
(service-ground 52 at its peak, retail 157, bar 0),
356 at 14:00 (retail 157, service 26 — the queue
gone, workers remain, bar still 0), 486 at 21:00 —
the day's peak (bar-frontage 138 arrives, retail 174,
service 0) — and 264 at 00:30 (bar 138 still standing,
retail thinned to its 27 night dealers, service 0).
The sweep generalizes the set-piece proof: every body
dealCast produces for every zone in ALL_ZONES at
every hour 0–23 — 7,909 bodies, zero wrong-kind. The
spawner, the §ZONE STATUS feed and the §RAIN ON THE
BLOCK weather overrides consume derived zones with no
code forks: rain sends a derived retail strip's crowd
to cover and its dealers to the huddle, and an
anchored-retail cast stands via stay-open-anchor off
its own compiled rules text.

**Why.** A zone that deals nobody is a spreadsheet,
not a place. The cast tables are the set pieces'
social law stated a second time, over the derived
kinds — pubs peak late, services peak in the morning,
retail peaks by day, doorways peak in the evening —
and the density rule makes a busy strip busier than a
quiet one because the record's own member count says
so, dealt, never rolled. The wrong-kind sweep is the
point of the whole construction: because casts key on
zone records alone, the surfaces the set pieces proved
now answer for the whole map without a single new
code path — when the loop asks, every surface it
already uses answers from the records.

**ELI25.** Every zone on the map now deals its crowd
the way the six corners always did: lineups outside
the services in the morning, the bars filling after
nine, dealers on the benches all night. Busy blocks
deal more people than quiet ones because the map
counted their real storefronts. And a checker walked
all 7,909 people the system dealt across a full day
and found nobody standing somewhere their kind never
stands.

## §THE BRIDGE FARE

*Source: receipts/WO-203-laneB.md (WO-203, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.4; the draft carries its Law of Root
layers inline, as drafted.*

§THE BRIDGE FARE. Gastown is not locked; it is owed.
At the edge of the episode districts stands a keeper,
and the fare he collects is not cash — it is a line
in your entitlement book, the same receipt chain that
dresses your ghost. Show him the line and you cross:
the district loads, its streets and storefronts
resolved out of the same world record as the free
block. Without the line he is polite about it — he
tells you the fare, what it costs, and where fares are
paid — and the block stays closed the way a door is
closed, not the way a wall is built. Offline, your
last verified book speaks for you and says so on its
face; a book whose seals do not add up speaks for no
one, and the keeper keeps the bridge. Why a fare and
not a lock screen: the base box is free forever, and
what is sold is a place, so the selling is done by
the world — a man at a bridge, reading a book of
receipts. ELI25: the keeper doesn't want your money.
He wants to see the receipt that says you already
paid it, somewhere else, and receipts can be checked
by anyone.

## §THE DOOR — the posting had a hole in it

*Source: receipts/CREDITS-DOOR-laneC.md (CREDITS-DOOR,
Lane C). The receipt's G4 draft is transcribed and
re-cut into Law of Root shape in consolidation v2.5,
on the v2.0–v2.2 precedent (drafts carrying no Root
markers are re-cut at fold-in); fact preservation is
checked programmatically
(receipts/MANUAL-CENSUS12-laneD.md).*

**How.** The RAG office door (credits.js) posts the
block's dials, sealed, and re-posts within the hour
when any dial turns. The door now aggregates every
registry the audits could find: the thirteen the
WO-X01/DIALS2 audits found unreachable through
DIAL_REGISTRIES are wired in under the exact keys
the dial sheet proposed — the day cycle, the sync
layer, the press, the walls, the NPC casts (spawn,
routines, weather), the zone status feed, the map
renderer and the store. The door imports each
registry from the module that owns it and holds the
object itself, not a copy — proven by object
identity in the test — so the snapshot seals what
the systems actually run on, all thirteen alongside
the rest (the door stands at 35 keys: 34 static
plus the live `systems` getter; credits_test
55/55). A fourteenth registry (episodes) was
caught by the checker the same way the earlier ones
were — named in the receipt, wired when its module
lands (the follow-through addendum below).

**Why.** For a stretch the posting had a hole in
it: thirteen systems kept their dials in registries
the door never aggregated, so the sealed snapshot a
reader verified was complete-looking and wasn't.
The fix is aggregation, not origination — the door
holds the registries themselves, imported from the
modules that own them, so what the snapshot seals
is what the systems actually run on, and a reader
verifying the posting is verifying the game's real
settings, not a partial copy of them.

**ELI25.** The office door is the corkboard where
every system's settings are pinned under a seal, so
anyone can check the settings and tell if a pin
moved. Thirteen systems had theirs pinned in their
own drawers instead — the board looked complete and
wasn't. Now the drawers empty onto the board, and
the board holds the originals, not photocopies. The
door's rule stands: if a module grows a registry,
it joins the door, and the reconciliation test is
the bell that rings when one hasn't.

*Addendum (door follow-through,
receipts/DOOR2-laneC.md, Lane C). Marked
consolidation addendum written by Lane D in v2.5 —
the receipt drafted no section of its own.*

**How.** The fourteenth registry has landed:
episodes.js committed with WO-203, and the door
wires EPISODE_DIALS under the key the Wave 14
receipt proposed, `episodes` — the door stands at
37 keys (36 static plus the live `systems` getter),
identity-proven, the snapshot sealing the episodes
registry alongside the rest (credits_test 59/59).
The door's missing list is now exactly one name:
ZONE_DIALS, in Lane B's client/js/systems/
zone-net.js — uncommitted WO-301 work at this
writing, so named, not wired, per the same
precedent that held episodes back a wave. The
proposed door key stands ready for its commit:
`zoneNet`.

*Addendum (door closure, receipts/DOOR3-laneC.md,
Lane C). Transcribed verbatim from the receipt's G4
draft (§THE DOOR (closure)) in consolidation v2.6.*

The roster is complete. How: the last name outside
the RAG office door — the zone netcode's dials, tick
rate, event budget, resume lifetime — is wired in
under its proposed key, proven the registry itself
and not a copy, and sealed into the snapshot with
the rest. Why the door waited: the module was
another crew's uncommitted work, and a door that
points at a moving file verifies a fiction; so the
gap stood named, alone, with its reason, until the
module landed — then the wiring was one import, one
entry, one proof pair. The door's missing list is
now empty, and the checker that guarded it goes red
on exactly the two lines its owner flips to say so.
ELI25: the bell over the door rings true and names
nobody missing — everyone the block employs is on
the posted roster, in ink.

*Addendum (the sheet reconciles,
receipts/DIALS3-laneA.md, Lane A). Transcribed
verbatim from the receipt's G4 draft (§THE DOOR
(addendum)) in consolidation v2.6.*

The door is whole. How: the reconciliation test now
reads the way the block actually stands — every
registry the audits ever found unreachable is wired
into the RAG office door under the key the sheet
proposed for it, the sheet's sealed snapshot covers
the whole tree again, and the one name still
outside the door is outside for a stated reason:
its module hasn't landed yet, and the test names it
alone instead of a crowd. Why: a snapshot that
silently omits systems is worse than no snapshot —
it verifies a fiction — so the checker was built to
go red the moment the door and the tree disagreed,
and it stayed red, on the record, until the door's
owner closed the gap and the sheet caught up in the
same motion. ELI25: the bell over the door finally
rings true — everyone the block employs is on the
posted roster, except one name written in pencil
with the reason next to it, and the bell will say
so until the pencil turns to ink.

*Addendum (the bell rings twice,
receipts/DIALS4-laneA.md, Lane A). Transcribed
verbatim from the receipt's G4 draft (§THE DOOR
(second addendum)) in consolidation v2.6.*

The bell rang twice in one motion: once for the
last name of the old roster taking its place in
ink, and once for a new name appearing in pencil at
the bottom. Both are the bell working. The roster
is a living list because the block is alive; what
the reconciliation promises is not that the list
stops changing, but that it never changes silently.

*Addendum (the roster completes again,
receipts/DOOR4-laneC.md, Lane C). Transcribed
verbatim from the receipt's G4 draft (§THE DOOR
(third addendum)) in consolidation v2.8.*

The roster is complete
again, and the way it completed is the lesson the
door keeps teaching. How: the block-party night's
dials — doors at 21:00, scoring closed at the 07:00
dawn, a hundred entrants at most — took their place
on the RAG office door under their proposed key,
proven the registry itself and sealed into the
snapshot with the rest; the door's missing list,
which named exactly one registry when this wave
opened, is empty. Why the wait, once more: the
module was another crew's uncommitted work, and a
door that points at a moving file verifies a
fiction. The same run caught a second truth the
door exists to tell: a module changed by the
integration stream had outrun its signature, and
the wall said so in one red line until the re-sign
and the re-cut landed. ELI25: the bell over the
door rings for two things — a name missing from
the roster, and a face that no longer matches its
photograph — and this week it rang for both, and
both were answered in the open.

*Addendum (the last name takes its place,
receipts/DOOR5-laneC.md, Lane C). Transcribed
verbatim from the receipt's G4 draft (§THE DOOR —
addendum (DOOR5)) in consolidation v3.1.*

The door's last named gap is closed: the federation registry —
how long a home block's word stands abroad, and
the source names a carried locker and a
defederated one travel under — now hangs on the
credits door beside every other dial in the game,
by identity, sealed in the snapshot at the values
it shipped with. The door's missing list stands
empty; the next registry any module grows reopens
it by name, the way each of these did.

## §MERCH DIALS — a stall's manners are numbers

*Source: receipts/MERCH-DIALS-laneC.md (MERCH-DIALS,
Lane C). The receipt's G4 draft is transcribed and
re-cut into Law of Root shape in consolidation v2.5,
on the v2.0–v2.2 precedent; fact preservation is
checked programmatically
(receipts/MANUAL-CENSUS12-laneD.md).*

**How.** Six of the merch block's tuning numbers
now live in a registry on the module, MERCH_DIALS,
at the values the game shipped with:
interactRangePx 72 (how close you must stand to
trade), sidewalkOffsetPx 16 (how far off the road
edge a stall sets up), maxSalesRecords 120 (how
many sales the sealed book remembers before its
window slides), phaseStep 0.73, bobRatePerSec 2 and
browseNotifySec 2.5 (the small render numbers that
stagger and bob the stalls' labels). They were
named constants at the head of v1-merch.js and
literals in its draw; the module now reads a
working copy in its own MERCH_ZONE_DIALS pattern
(hosts override through Merch.setMerchDials), and
the registry is registered at the credits door
under the key `merch`, proven by object identity
(credits_test 57/57).

**Why.** Numbers belong in dials (G3): they were
named constants at the head of the file and
literals in the draw — visible, but outside the
registry system, so the door couldn't post them
and a host couldn't turn them. The relocation
changes who can see and turn them, not what they
do: the move is proven a non-move by the merch,
pricing, and economy suites passing unedited
(merch_zones 48/48, blanket_pricing 37/37,
economy_core 65/65).

**ELI25.** A stall's manners are numbers, and
numbers belong in dials. Six of the stall's were
written on the stall itself — readable, but not
turnable without repainting. They sit on the board
now, at the same settings they always had. What
stayed behind is the picture itself — the sprite
geometry is art, not tuning — and the seal's hash
constants, which are the algorithm, not a setting.

## §THE ZONE, OCCUPIED

*Source: receipts/WO-301-laneB.md (WO-301, Lane B).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.6; the draft carries its Law of
Root layers inline, as drafted.*

A zone is a room with one keeper: a Durable Object
that holds who is standing in it right now, and
nothing else. Ten times a second it speaks the room
aloud — everyone in it, where they stand, how fast
they are moving — and between speakings your client
walks the other players forward by arithmetic, the
way you track a man crossing a street with your own
eyes: part memory, part momentum. The keeper is a
miser by doctrine: it counts every message it
handles against a budget written in the dials, it
writes one line of memory per speaking and no more,
and when the room empties it turns its own clock
off and sleeps — an empty zone costs the estate
nothing, which is the only kind of city the estate
can afford to run forever. Leave mid-stride and
come back inside the token's life and the keeper
sets you down where the room last saw you: not
where you pretended to be, where you were
witnessed. Why a keeper per zone and not one for
the city: a crowd is a local fact. Fifty strangers
digging a sleeper together is a thing that happens
on ONE corner, and the corner's own book is the
only one that has to agree about it. ELI25: every
corner has a man with a notebook. He writes down
who is there, ten times a second, and he does not
care about any other corner. If you leave and come
back quick, he puts you back where he last wrote
your name.

## §THE TAX

*Source: receipts/U-039-laneC.md (U-039, Lane C).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.6, on
the v2.0–v2.2 precedent (drafts carrying no Root
markers are re-cut at fold-in); fact preservation
is checked programmatically
(receipts/MANUAL-CENSUS13-laneD.md).*

**How.** Sell on taxed ground — the south side of
Hastings is the rated ground, ten percent, written
in the registry — and the sale settles in full:
every dollar of the price lands in your pocket, and
the ledger writes the tax you now owe beside the
sale, sealed, with the rate and the ground named.
Debts fold, they don't hide: owe more than fifteen
dollars and the City white trucks are ten minutes
out, and the next deal you close under them isn't
yours — a fifth of it goes to the City, the rest
stays with the dealer, and you get the learning
experience and a tax notice in the book, itemized.
What the trucks took discharges that much of the
debt and sends them away; the rest of the debt
still stands, and a fresh accrual over the trigger
calls them again.

**Why.** The block's street tax is a debt, not a
deduction — nothing is skimmed or rounded behind
your back. The rate is data, the trigger is
arithmetic over your own receipts, and every figure
the City ever takes from you is written in your
ledger with its reason: the one honest institution
on the block is the book that taxes you.

**ELI25.** You sell something, you get all the
money — and a note in the book saying what you owe.
Owe too much and the City trucks roll up ten
minutes later and take their cut of your next sale,
in writing, with the split named. The taxman on
this block shows his math.

## §THE TRAIN VENDOR

*Source: receipts/U-037-laneC.md (U-037, Lane C).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.6; the draft carries its Law of
Root layers inline, as drafted.*

Eli works the benches, and the train keeps his
books. How: he starts the day with an empty slot;
when a SkyTrain dwells at Main Street-Science World
and he is short, his slot fills to par — five Black
Market at the twelve-dollar ask, three Snacks at
three — and at each selling stop one unit comes off
the top. His state is read off the ledger: empty is
hungry, and the state carries the blinking stomach
to prove it; stocked is supplied, and the state
names the train that filled him. Why no dice: the
package once rolled for his hunger — thirty percent
hungry, eighty percent supplied — and a vendor whose
stomach is decided by a number in a table is a slot
machine wearing a simulation's clothes. As built,
you can scout him: read his slot, read the
timetable the transit layer deals, and know before
he does when he eats. Every movement in his ledger
names its cause, and the same dealt day deals the
same Eli, every run. ELI25: Eli doesn't roll to be
hungry. He's hungry because his box is empty, and
he's supplied because the train came — and both
facts are written in his book for anyone to check.

## §TWO FEEDERS

*Source: receipts/POLLER-laneA.md (POLLER, Lane A).
The receipt's G4 draft is a single prose statement;
it is re-cut into Law of Root shape in
consolidation v2.6, on the v2.0–v2.2 precedent,
from the draft's own facts alone; fact
preservation is checked programmatically
(receipts/MANUAL-CENSUS13-laneD.md).*

**How.** Transit has two feeders and one voice. The
repeater Worker polls TransLink itself when the
gateway lets it; if the gateway refuses
Cloudflare's addresses, a small Rust poller on a
residential connection polls instead and writes the
same snapshots to the same store — byte for byte
the same, proven against the Worker's own decoder
on a live feed.

**Why.** The feed cannot hang on one network path:
the gateway may refuse Cloudflare's addresses, and
the buses still have to arrive. So the fallback
feeder was built before it was needed, speaking the
repeater's exact snapshot format — whichever path
is open, the store fills the same way.

**ELI25.** The game cannot tell which feeder wrote
its buses, and neither can anyone reading the
snapshots. Two mailmen, same letters.

## §DUG WHILE YOU WERE GONE

*Source: receipts/U-040-laneC.md (U-040, Lane C).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.7; the draft carries the Law of
Root shape in bold-marker form, as drafted.*

**How.** Log off and the block keeps your body where you
left it. On return, the game deals the nights you missed
and simulates them exactly as if you had slept through
them at the keyboard: the diggers dealt onto their routes
search your spot, and whether they find you is exposure,
time, weather and the spot's barrier — never a dice roll
against your wallet. Each dig that lands takes what a dig
takes (a dealt fraction of the cash ON HAND) and writes
its name, route and hour into the night report and into
the economy book as a sealed entry. Whatever cash
survives on your body is swept into your account's
safe-cash vault before you take control again: you come
back with empty pockets, a vault balance, and a named
accounting of the difference.

**Why.** The old text rolled 70% because a flat number is
easy to write and impossible to argue with — which is
precisely the dishonesty the chance doctrine exists to
kill. A loss you cannot trace teaches nothing and trusts
no one. Dealing the away night through the same
simulation as every other night means logging off is a
DECISION with knowable shape: leave your body in a
lockup-tier spot with a real barrier and the dealt
diggers mostly cannot reach you in time; collapse in the
open on Hastings and Shovel's route is a fact about the
world you chose to sleep in. The vault exists so the
lesson is not total: the locker principle — the account
endures, the character is mortal — applied to cash.
What the street cannot reach, it cannot take; what it
takes, it signs for.

**ELI25.** You left your guy sleeping on the block with
$50 in his pocket and went to bed in real life. The game
does not roll dice to rob you. It deals the night like a
hand of cards — who is out prowling, which routes they
walk, what the weather is — and plays it through. If
Shovel's route passes your spot and he searches long
enough to beat the spot's barrier, he digs you, and the
report says "Shovel, Hastings route, hour 0" — a loss
with a return address. Whatever he did not take is not
left in the pocket for tomorrow's digger: it goes into
your safe-cash vault, which lives on your account, where
no digger and not even your own death can reach it. Log
off somewhere with a door that locks and the same night
usually takes nothing. The danger was never a
percentage. It was an address.

## §BLOCK PARTY NIGHTS

*Source: receipts/WO-302-laneB.md (WO-302, Lane B).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.7, on
the v2.0–v2.2 precedent (drafts carrying no Root
markers are re-cut at fold-in); fact preservation
is checked programmatically
(receipts/MANUAL-CENSUS14-laneD.md).*

**How.** A block party is a scheduled night in one
zone. A host creates it ahead of time for a night —
the Vancouver date of the evening; doors open at
21:00 and scoring closes at 07:00 — dawn. While the
night runs, the zone is in party mode: everyone
present is fully present, bodies not phantoms.
Entering is your baseline: the moment you enter, the
server records where your receipt chain stands, and
only cash handled after that point counts — and cash
you spend counts against you. When the night ends,
the first person to look fixes the result: every
entrant's chain head is recorded, each window is
folded (cash in minus cash out), the highest fold
wins — ties share the win — and the result never
changes afterwards.

**Why.** The anchor is what makes the night a
contest instead of a savings account: money you made
before you entered is last night's business, and you
cannot re-enter to reset a bad start — your first
anchor stands. The result is not a claim you have to
trust, because the window is bounded by the anchors
on the chains themselves: anyone can read the
party's record and the players' public receipt
chains and re-run the fold. The winner is provable
from the receipts alone.

**ELI25.** Somebody books the corner for the night.
From nine to dawn everyone in the zone is really
there, solid. When you walk in, the book writes down
where your page stands; from then on what you earn
counts and what you spend counts against you. At
dawn the first person who checks slams the book
shut: every page is folded, in minus out, and the
biggest number wins, ties split it. Nobody argues
with the result, because the book is public and the
math re-runs for anyone who asks.

## §GIVING THINGS AWAY

*Source: receipts/WO-303-laneB.md (WO-303, Lane B).
Transcribed from the receipt's G4 draft and re-cut
into Law of Root shape in consolidation v2.7, on
the v2.0–v2.2 precedent (drafts carrying no Root
markers are re-cut at fold-in); fact preservation
is checked programmatically
(receipts/MANUAL-CENSUS14-laneD.md).*

**How.** Anything in your locker that you hold under
a ref can be given to another player. Giving is a
ledger operation, not a handshake: your chain
records the gift-out, the receiver's chain records
the grant, and the ref they receive it under names
you — gift:<your account>:<the ref you held>. It
leaves your locker the moment it lands in theirs.
Sending the same gift twice changes nothing — the
second send finds the transfer already standing.
Gifts can be passed on: when the receiver gives the
item onward, the next ref nests the whole path, so
the chain of custody is readable from the refs
alone.

**Why.** A gift can be refused, and a refused gift
writes nothing anywhere: you cannot give what you do
not hold, cannot give to yourself, and cannot give a
one-of-one item to someone who already owns it — so
a gift can never mint a copy the store itself would
refuse to sell. And nobody has to take the game's
word for any of it: both chains are public reads,
and the transfer re-verifies end-to-end from them —
seals, order, and all.

**ELI25.** You hand a guy your jacket. The book
writes out on your page and in on his, under a name
that says it came from you. If he hands it on, the
name grows the whole road it travelled. Try to give
something you don't have and the book just says no —
nothing written, nothing moved. Trade — two-way,
simultaneous exchange — is not in this build. It
waits on the O3 review, by design.

## §INTEGRATION — the loop and the ledger are the same game

*Source: receipts/INTEGRATION-S1.md (Integration
Stream 1, the coordinator's integration pass).
Transcribed verbatim from the receipt's G4 draft in
consolidation v2.8; the draft carries its Law of
Root layers inline, as drafted.*

The loop and the ledger are the same game
now. How: at boot the governor's receipt chains are
restored from the save envelope, the sync client resolves
any divergence against the server's canonical chains, and
the day cycle is seeded with the save's timestamp so
dawns that passed while the game was closed are settled,
in order, before play resumes. Every value-bearing act in
the loop — a job's pay, a death's tithe, dawn's longevity
grant — is a governor transition, proposed through the
sync client, applied locally at once and queued for the
wire. The HUD's standing is the governor's fold read at
the same step: the rep on screen is the rep in the
receipts, and the status line prints tier, rep, and
cash-handled beside the purse so the two quantities are
never confused. Sleep is physical: exhaustion collapses
the character where they lie (or at the spot they chose),
the night is dealt face-up from its seed, diggers pay
barriers and accumulate exposure, and every dig's cause
is printed with the loss. Dawn settles the night once —
stains, digs, the depot book, the buff crew's rep — and
refuses a second settling of the same night before
anything moves. Why: Session Zero showed a jam loop whose
numbers answered to nothing, a night that could not
occur, and a death that silently took $10; integration is
the pass that makes the shipped loop be the game the
modules already proved — one set of books, one night,
one death, all receipted. ELI25: before, the game kept
its diary in pencil in a drawer nobody opened; now the
diary is the game — what the screen says happened is
what the receipts say happened, and the morning clerk
stamps each night exactly once.

### §INTEGRATION addendum — Stream 2: the loop drives what it used to only init (INTEGRATION-S2)

*Addendum source: receipts/INTEGRATION-S2.md
(Integration Stream 2, the coordinator's integration
pass). Transcribed verbatim from the receipt's G4
draft in consolidation v2.8; the draft carries its
Law of Root layers inline, as drafted.*

How: the loop now drives what it used to only init.
V1.update calls Entities.update with v1's own state, so
the entities clock follows Vancouver time on its
one-second cadence and the weather view re-syncs every
frame; STALE weather counts as the measurement it is.
The dealt population stands in the loop: each update,
the spawner syncs the cast and identities for the zone
under your feet — set pieces and derived ground alike —
with rain overrides applied, bar crowds dealt from the
same clock, and walking up to any of them runs the
zone encounter the corner dealt. Police read the law
band: the governor's patrol pressure sets a suspicion
floor, a patrol speed and an aggro radius that blend
with the moment.

Why: every one of these modules was proven in
isolation and inert in the shipped game — the clock
froze at boot, STALE rain fell back to a guess, and the
block's dealt population stood in test harnesses
instead of on the corner. Integration is the pass
where proven parts become the game.

ELI25: the parts all worked on the bench. Now they're
bolted into the car: the dashboard clock runs, the
rain gauge reads real rain even when the reading is
old, the corner is populated by the people the rules
deal, and the cops patrol at the pressure your record
earns.

### §INTEGRATION addendum — Stream 3: death has no silent hands (INTEGRATION-S3)

*Addendum source: receipts/INTEGRATION-S3.md
(Integration Stream 3, the micro-stream that took the
last named seams). The receipt's G4 addendum lines
are re-cut into Law of Root shape in consolidation
v2.9; their facts are preserved.*

**How.** Death is free of silent hands: the jam
build's respawn once kept a $10 'sidewalk service
charge' for itself — Math.min(10, state.cash) at
v1.js's respawn() — and that skim is deleted; respawn
now takes no cash at all, and the only money death
moves is what applyDeath and the governor's receipts
say it moves. The bus hears collisions where they
happen: when the body is refused by a wall,
Player.update emits the collision on the game bus
with the axis and the spot — the third of U-021's
three emissions, at the site its receipt named (the
stream's probe: 47 records pressing into a wall, 0
with no input, the body never entering the wall). And
a sleeping body does not walk: Player.update refuses
movement while the host's sleep flag stands on the
player — the gate is built and proven at the
player.js seam (asleep Δx = 0 with velocity zeroed;
awake and resumed Δx = 90.00) — and the host raises
the flag when the dealt night begins and lowers it at
recovery: two publisher lines in main.js, spec'd to
the line in the stream's receipt, because the flag
they publish is a main.js module-local today. Until
they land the gate fails open, never shut.

**Why.** Each of the three is a place where the
shipped loop acted without a witness: a charge no
receipt named, a collision no system heard, a sleeper
free to wander a night that was supposed to hold
them. The micro-stream applies the integration pass's
rule at smaller scale — every act in the loop is
receipted, announced, or gated — and where the wiring
crosses a file the stream does not own, the gate is
built whole on its own side and the remaining lines
are spec'd exactly rather than guessed at: a precise
spec is a deliverable, a forced wire is not.

**ELI25.** The last quiet hands are off the till:
dying costs only what the books say it costs, bumping
into a wall is announced where it happens, and once
the night takes you, your feet stay where the night
put them. (The ambulance still charges its $5 when it
finishes treating you — that is a price, posted by a
notify, charged to the living and the dying alike.
The acceptance pack's f3 still counts it unexplained,
because it is neither applyDeath nor a governor
transition; §INTEGRATION VERIFICATION names that
disagreement in full rather than settling it here.)

### §INTEGRATION addendum — Stream 4: death owns its window, the pointer is painted (INTEGRATION-S4)

*Addendum source: receipts/INTEGRATION-S4.md
(Integration Stream 4, the micro-stream that closed
the acceptance pack's two FAILs). The receipt's G4
addendum lines are re-cut into Law of Root shape in
consolidation v3.1; their facts are preserved.*

**How.** Three landings, all in the death path's own
files (main.js, v1.js; v1-entities.js untouched).
Death owns its window: the `health <= 0` check now
stands at the top of V1.update as well as at the
bottom where it always stood — a body the death path
owns is not treated, billed, or revived by a service
later in the same step (the medical completion also
sets health to 70, so a same-step revival of a corpse
was the other half of the hazard) — and respawn()
stands down any ambulance or fire vehicle still in
'responding' or 'medical' to 'return' with timer 0,
the exact state a completed treatment leaves behind,
and clears state.downed with the body: a treatment in
flight at death never completes against the new life,
and no new dispatch can start against a body at
health 100 with downed false. The pointer is
painted, not prompted: handleDeath stores a canvas
record { stainId, x, y, drawnFrames, text, untilMs }
with S1's text verbatim, and main.js's draw() renders
it every frame — screen-space banner under the HUD's
standing lines, in the stain's red — until the named
dial HAUNT_POINTER_SECONDS = 20 (single-sited with
main.js's other timing constants beside FIXED_DT; a
module constant, not a *_DIALS registry) expires, or
the player reaches the stain; the arrival-clear lives
in draw() and requires drawnFrames >= 1, because a
player who dies where they stand respawns inside
their own stain's 28px touch radius, and the first
fix's update-side clear killed the pointer in the
death step, before its first frame. And the night
holds the body: main.js raises Player.sleeping beside
its own sleep flag in beginNightSleep() and lowers it
in endNightSleep() — the two publisher lines
INTEGRATION-S3 spec'd to the line — so S3's
player-side gate works end to end in the shipped
loop: a dealt night arrests movement (sleep 53/53,
boot OK).

**Why.** The two FAILs were one lesson at two
surfaces: an act the loop performed outside the
death's own accounting (a service fee collected
across a death, neither applyDeath nor a governor
transition), and a message issued onto a surface
another writer overwrote in the same step. The
closes keep each fact on the surface that owns it —
death's accounting in the death path's step order,
the pointer on the canvas the draw owns — instead of
teaching the verification to look away. This
addendum closes the disagreement the INTEGRATION-S3
addendum left open in its final parenthesis: the
ambulance fee remains a designed, notified price for
the living, and it can no longer land across a death,
so the pack's rule and the game's books now agree —
the pack reads 10/10 (§INTEGRATION VERIFICATION, at
its final shape).

**ELI25.** Dying used to come with two quiet extras:
a five-dollar ambulance bill slipped onto your next
life, and a signpost to your grave that got painted
over before anyone saw it. Now death is handled
first, before anything else in the step can touch
the body; the ambulance still answering the dead
body's call is waved off at the respawn; and the
signpost is painted on the glass itself, where it
stays for twenty seconds or until you reach your
stain — and it cannot be cleared before it has been
drawn at least once, not even by dying where you
stand. When the night takes you, your feet stay
where the night put them, end to end.

## §INTEGRATION VERIFICATION — one run, the whole landing

*Source: receipts/INT-ACCEPTANCE-PACK-laneD.md
(Lane D, Wave 19), with the follow-up runs recorded in
receipts/INTEGRATION-S3.md and receipts/INTEGRATION-S4.md.
Consolidation section written by Lane D in v2.8, brought
to its then-final shape in v2.9 (8/10, the two FAILs
named open), given a rider in v3.0, and brought to its
FINAL shape in v3.1 from INTEGRATION-S4's reported pack
table — verbatim numbers, as the rider promised. The
standing result is 10/10.*

**How.** One runner — tools/integration_acceptance.mjs —
executes the integration landing's whole verification
in a single pass: the two acceptances the pass was
built to flip (entities_update 12/12, stale_traffic
10/10), the full-life pair (46/46 composed, 119/119
against the live server), the boot test, and then the
Session Zero findings as scripted probes against the
shipped loop itself. The probes drive the real loop
headlessly: a day-rollover walked across the real
Vancouver 07:00 break until dawn settles the ended
night exactly once (f1); a scripted errand (the J key
through the loop's own input handlers) whose drawn
status line must equal the governor's fold to the cent
(f2); a scripted death whose every cent of cash delta
must be explained by applyDeath or by a governor
receipt across all chains, archived lives included
(f3); and a search of every frame drawn after the death
for the pointer to the player's stain (f4). The
composed play-state frame closes the run, measured
against the PERF5 baseline (1.241 ms dry) with the
delta printed — the gate is the 16.70 ms frame budget,
not the delta, because composed cost moves with machine
load (every run sits far under it). The pack has now
been run whole at 10/10 three times on the record: by
the S4 micro-stream against the shipped loop (its
final run, transcribed verbatim below — the run before
it read 9/10, f3 already green, f4 still red on the
first fix's geometry); by the coordinator, re-run
independently (FACTORY-QUEUE.md, queue commit 2025bee:
"INTEGRATION ACCEPTANCE 10/10, COORDINATOR-RE-RUN");
and by Lane A against the bundled tree of bundle v5
(receipts/BUNDLE-REFRESH5-laneA.md — dry 2.468 ms at
harness load 10.15). The table, verbatim from
INTEGRATION-S4:

```
INTEGRATION ACCEPTANCE: 10/10 items PASS
  PASS  (a)    entities_update_test — 12/12 (expect 12/12), exit 0
  PASS  (b)    stale_traffic_test — 10/10 (expect 10/10), exit 0
  PASS  (c)    full_life_test — 46/46 (expect 46/46), exit 0
  PASS  (d)    full_life_live_test — 119/119 (expect 119/119), exit 0
  PASS  (e)    boot_test — BOOT OK, 180 frames, exit 0
  PASS  (f1)   F-NIGHT rollover + dawn settlement — day 2026-11-22 → 2026-11-23; settlements for 2026-11-22: 1; ledger total 1
  PASS  (f2)   F-HUD shown totals == governor fold after earn — shown "T0 · REP 0 · HANDLED 360¢ · PURSE 360¢" vs fold rep=0 handled=360¢ purse=360¢ (job receipts: 1)
  PASS  (f3)   F-SKIM death cash delta fully receipted — jam purse $5 → $5; character purse 360¢ → 0¢; unexplained 0¢
  PASS  (f4)   F-HAUNT returning player pointed at their stain — pointer drawn: "You died. Your stain waits at (1255, 2663) — go and meet yourself." across 13781 post-death drawn texts; stain s_0c02bab9 in game.stainList: true
  PASS  (g)    perf_composed vs PERF5 baseline — dry 2.897 ms vs baseline 1.241 ms (+133.4%); rain 3.074 ms; frame budget 16.70 ms
```

**f3, closed.** The mechanism, as INTEGRATION-S3
root-caused it by isolation: the unexplained −500¢ was
the ambulance's medical-completion fee at
v1-entities.js:471 — changeCash(-Math.min(5, cash))
when a treatment timer expires. A treatment dispatched
for the dying body (health < 45 is the dispatch
condition, and the probe kills at health 0) completed
during the post-death frames and billed the NEXT life's
jam purse. The fee itself is a designed, notified price
for the living — S3 proved by isolation that a living
player at health 40 pays it identically ($40 → $35,
health restored to 70, the 'AMBULANCE: medical
complete' notify on the state) — the defect was that
it could land ACROSS a death, outside applyDeath and
the governor's accounting. The close (INTEGRATION-S4,
from the death path's own files; v1-entities.js NOT
touched): the `health <= 0` check now also stands at
the top of V1.update, before Entities.update — a body
the death path owns is not treated, billed, or revived
later in the same step (the completion also sets health
to 70, so a same-step revival of a corpse was the other
half of the hazard) — while the check also stands at
the step's end, where it always stood, so a body
killed mid-step is processed in the step that killed
it, exactly as shipped, and death is processed exactly
once either way; and respawn() stands down any
ambulance/fire vehicle in 'responding' or 'medical' to
'return' with timer 0 — the exact state a completed
treatment leaves behind — and clears state.downed, so
a treatment in flight at death never completes against
the new life and no new dispatch can start against a
body at health 100 with downed false. Probe result,
unedited: jam purse $5 → $5 across the scripted death;
character purse 360¢ → 0¢ explained by applyDeath's
purse-zeroing; governor Δ 0¢; unexplained 0¢. The
boundary, stated as S4 stated it: in-life jam prices
(the ambulance fee for the living, the police
processing fee, vendor offers) remain jam-pool
mechanics, notified and journaled as designed; what
closed is the death window, which is what the probe
measures and what Session Zero F4 named. **f4,
closed.** The mechanism (the pack's own forensics,
confirmed by S4): handleDeath issued the pointer via
UI.showPrompt inside V1.update's death check, and
v1.js's per-step UI.showPrompt(currentPrompt())
overwrote it in the SAME step — 0 of 13,780 post-death
drawn texts carried it in the W19 run. The close
removes the pointer from the prompt surface entirely:
it is now a canvas record owned by main.js — handleDeath
stores { stainId, x, y, drawnFrames, text, untilMs }
with S1's text verbatim ("You died. Your stain waits at
(x, y) — go and meet yourself."), and draw() renders it
every frame — screen-space banner under the HUD's
standing lines, in the stain's red — until the named
dial HAUNT_POINTER_SECONDS = 20 (single-sited with
main.js's other timing constants beside FIXED_DT; a
module constant, not a *_DIALS registry — credits 65/65
and dial_sheet 128/128 at the time confirmed the door
untouched) expires, or the player reaches the stain.
The first fix failed honestly, and the failure is on
the record: its arrival-clear sat in update()'s
stain-touch branch, and the probe's player dies where
it stands and respawns at the same spawn point, INSIDE
the 28px touch radius of its own stain, so the clear
fired in the death step, before the first draw; the
clear now lives in draw() and requires drawnFrames >= 1,
so the pointer is guaranteed at least one drawn frame
in every geometry, arrival still clears it (from the
second frame on), and expiry bounds it regardless.
Probe result, unedited: pointer drawn — "You died. Your
stain waits at (1255, 2663) — go and meet yourself." —
across 13781 post-death drawn texts; stain s_0c02bab9
listed in game.stainList. Session Zero's F5 is
answered. The same stream's Unit 0 landed the sleep
gate's publisher: Player.sleeping is raised beside
main.js's own flag in beginNightSleep() and lowered in
endNightSleep() — the two lines INTEGRATION-S3 spec'd —
so a dealt night now arrests movement in the shipped
loop, end to end (sleep 53/53). Neighbour suites after
both fixes, per S4's receipt: credits 65/65, dial_sheet
128/128, bus 40/40, stain 38/38, dialogue_loop 25/25,
wo004_wiring 9/9, boot OK after every commit.

**Why.** The integration pass touched every surface at
once, and a gate per suite would let each stream grade
its own homework. One run and one table means the
landing is a single fact, not five claims — and the
pack was built to run red. It stayed red in ink through
three consolidations (8/10 at v2.8, v2.9 and the v3.0
rider) rather than being smoothed into green, with
both mechanisms decomposed to the cent and to the
surface while they stood open; the final shape is not
one run but three independent runs of the same
unedited spec agreeing — the stream that fixed the
defects, the coordinator who fixed none of them, and a
lane running it against the packaged bundle a stranger
will actually download. The closes were made in the
death path's own files and on the canvas the draw owns,
not by teaching the probes to look away: the probes are
unedited, and the section keeps the failures' full
mechanisms on the record so the closes can be checked
against them. The boundary stands where S4 put it:
TEST-VERIFIED against the real shipped loop, headless —
not OPERATIONALLY VERIFIED. No human playtest has yet
confirmed the pointer's readability at 20 seconds or
the death window's feel; that gate is the stranger
playtest's, and it stands where it stood.

**ELI25.** One inspector with one checklist walked the
whole house the morning after the builders left, and
wrote two rooms down in red ink, with the exact wall
and the exact reason: a five-dollar ambulance bill the
books didn't receipt, slipped onto the next life, and
a signpost to your own grave that got painted over in
the same breath it was hung. The red stayed on the
page, with a named owner, through three editions of
this book. Then the builders fixed the rooms — death
is handled before anything else can bill the body,
the ambulance still coming for the corpse is waved
off, and the signpost is painted on the glass where
nothing overwrites it and it cannot be wiped before
it has been seen once — and three different walkers,
the fixing crew, the foreman, and the packer checking
the shipped box, walked the same checklist and signed
the same table: ten for ten. The red ink is still in
this section, underneath, because a house whose
report hides its repairs is a house you should not
buy.

### §INTEGRATION VERIFICATION addendum — S6b: Session One's two findings, closed

*Source: receipts/SESSION-ONE-W22-laneD.md (Session One,
Lane D) and receipts/S6B-FIXES.md (the fixes, this
consolidation). Written in Law of Root shape at fold-in.*

**How.** Session One ran the playtest kit against the
shipped loop (bundle v6) and filed two findings no module
suite had caught. F1 — diggers could never dig: sleep.js's
routes live in a 1000×920 route frame while the loop's
placements live in map.js's world pixels (21,494 × 13,804),
over a thousand pixels from any route point; the session's
probe dealt 2,400 nights and recorded zero digs, zero
moved-ons, zero exposure. The fix is a seam, not a
retune: beginNightSleep now projects the placement into
route space (uniform scale, letterboxed — a search radius
stays a radius and the dig math is untouched) for the
simulation only, while the sleeper's rendered record keeps
world coordinates. Proven by
tools/night_loop_space_test.mjs against the loop's own
spots: 665 digs across 3,600 dealt nights, exposure
records on 1,036 nights, the unprojected control arm
still at zero, and the same dealt night replaying to the
same report. F2 — survival was a boot singleton never
reset at respawn, so a body that died starving, soaked,
frozen and spent woke the next character with the same
loads and death-looped at the spawn. handleDeath now ends
any sleep the death interrupted and calls resetSurvival:
the new life starts with a fresh body (loads cleared,
hunger at its spawn value, sanity whole, no overdose
carried) while the account — stains, rep, the governor's
chain — persists untouched. Proven by
tools/respawn_body_test.mjs, which drives the shipped
loop through two wrecked-body deaths and samples the
second life's first minutes at the Carnegie stand: no
survival-damage gate is ever approached.

**Why.** Both defects lived in the joins, not the parts:
a coordinate seam between two honest modules, and a
lifecycle seam between a singleton and a respawn. Every
module suite passed because every module was telling the
truth in its own frame. Session One — a stranger's-eye
run over the assembled game — exists to catch exactly
this class, and did.

**ELI25.** The parts all worked; the game didn't, in two
places where two systems shake hands. Now the diggers can
reach your bed, and a new life wakes up in a new body.

## §TALKING ON THE BLOCK

*Source: receipts/U-041-U-042-laneC.md (U-041,
Lane C). Transcribed verbatim from the receipt's
G4 draft in consolidation v2.8; the draft carries
its Law of Root layers inline, as drafted.*

How: a conversation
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

## §REGISTERS

*Source: receipts/U-041-U-042-laneC.md (U-042,
Lane C). Transcribed verbatim from the receipt's
G4 draft in consolidation v2.8; the draft carries
its Law of Root layers inline, as drafted.*

How: every line the block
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

## §THE WORD ON YOU

*Source: receipts/U-043-U-044-laneC.md (U-043,
Lane C). Transcribed verbatim from the receipt's
G4 draft in consolidation v2.9; the draft carries
its Law of Root layers inline, as drafted.*

How: what the block says
about you is a read of your standing, not a roll.
Your faction meters — the governor's fold of
everything you've done — band into solid, known,
neutral, rookie, and a dealer whose line carries
faction variants speaks the one authored for your
band, or the nearest one on the road to neutral,
or the plain line. Why bands and a pivot: because
reputation on this block is directional — praise
from the dealers is earned upward and warnings are
earned downward, and a system that let a burned
player hear the boss's greeting (or a solid player
hear the rookie warning) would be lying about the
only currency that matters here. The pivot rule is
the honesty: nobody speaks above your standing,
and nobody warns you like a stranger once you're
known. ELI25: the block keeps a word on you, and
the word has four temperatures; what a dealer says
when you walk up is the temperature read out loud,
and you can check the thermometer — it's your own
receipt chain, folded.

### §THE WORD ON YOU addendum — the conversation in the loop (U-043-HOOKUP)

*Addendum source: receipts/U-043-HOOKUP-laneC.md
(U-043 hookup, Lane C, Wave 20). Transcribed
verbatim from the receipt's G4 addendum draft in
consolidation v3.0; the draft carries its Law of
Root layers inline, as drafted.*

How: the word is now spoken in the game, not just
resolved in the engine. Walk up to a dealer on the
blanket and press E: instead of a priced quote, the
conversation opens, and its first line is the one
authored for your standing — the boss's greeting if
the dealers' meter says solid, the rookie warning
if it says burned, the plain blanket line if it
says nothing yet. The price negotiation still
exists, one choice inside the talk ("Yeah — what
are you holding?" → "I'll take it"), and taking it
closes the same deal the old quote priced, through
the same runner, in the same ledger. Why a
conversation in front of the price: because the
package's order is the block's order — who you are
to them is read before what's in the bag, and a
dealer who quoted a stranger and a solid the same
flat line would be lying about the only currency
that matters here. ELI25: the dealer sizes you up
out loud now. What he says first is your reputation
read back to you; the deal comes after, inside the
talk, at the price your standing already earned.

## §WHERE YOU'RE STANDING

*Source: receipts/U-043-U-044-laneC.md (U-044,
Lane C). Transcribed verbatim from the receipt's
G4 draft in consolidation v2.9; the draft carries
its Law of Root layers inline, as drafted.*

How: the same NPC
says different lines on different ground because
lines carry zone variants — an exact text for a
named zone, or one for the kind of ground (the
merch blanket, the Native Block) — and resolution
takes the exact zone first, then the kind, then
falls through to register and base. Why: because
the corner's rules are not Vancouver's rules; the
Native Block is not the blanket with different
paint, and a dialogue system that can't hear the
difference teaches the player the map is wallpaper.
Ground is a fact the body already knows — where it
is standing — so the context costs nothing and
rolls nothing; it is read, like the meter, like
the tier. ELI25: talk is local. Stand on the
blanket, hear blanket rules; stand on the Block,
hear how the Block expects to be spoken to — the
sentence changes because the soil does, and the
game never has to roll a die to know which soil
you're on.

## §THE BOX

*Source: receipts/U-045-laneC.md (U-045, Lane C).
Transcribed verbatim from the receipt's G4 draft
in consolidation v2.9; the draft carries its Law
of Root layers inline, as drafted.*

How: when somebody talks, the block
answers in a box at the bottom of the screen — the
speaker's name stencilled in yellow, the line itself,
your numbered answers, and a small credit at the
bottom naming OpenStreetMap. The box is painted, not
printed: hard shadows dropped pink and green like the
menus, and drips under the top edge that come from
the words themselves — the same sentence deals the
same drips every time, because the paint is a hash of
what was said. Why a box at all: because a conversation
is a place you stand in, not a subtitle — it has to
hold still while you decide, survive the network
dying (the words were never on the network; the bank
is in the bundle and the engine is local, so offline
changes nothing but the label that says so), and it
has to carry its attribution, because the street names
in those lines are real streets taken from
OpenStreetMap's survey of the actual corner, and the
licence rides with the words, not just the map. Your
answers are real buttons: number keys or a thumb, and
the rows are honestly thumb-sized — a target that
outgrows its row would let a tap choose the
neighbour's answer, so the rows themselves are built
to the touch size. ELI25: talk happens in a painted
box that stays put, works with the internet dead,
credits the mapmakers in the corner, and never lets
your finger pick the wrong reply by accident.

### §THE BOX addendum — the host glue (INTEGRATION-S5)

*Addendum source: receipts/INTEGRATION-S5.md
(Integration Stream S5). Transcribed verbatim from
the receipt's G4 draft (§4) in consolidation v3.1;
the draft carries its Law of Root layers inline, as
drafted.*

How: the
conversation now has a face. When a dealer's talk
opens, the words land in the dialogue box at the
bottom of the screen — the speaker's name stencilled
over the line your standing earned, the choices
numbered under it, the map's OSM credit in the
footer — and they stay there, frame after frame,
until the talk moves or ends. The host wiring is
three lines of posture in main.js: the loop listens
to the conversation's own bus (a new node paints the
box, the end clears it), the box's choice keys and
tap rows call the same choice seam the tests drive,
and the box's offline flag is set every step from
the weather client's mode — the loop's real
connectivity, not a guess. Why a box in front of a
working prompt: the jam prompt is one line among
many, overwritten by the next step's news; a
conversation is a scene, and a scene needs a stage
that holds still — who is speaking, what your
reputation just bought you, and what you can say
back, all on the glass at once. Offline changes
nothing but the label: the words are local data, so
the box renders identically with the network gone
and says so — OFFLINE, LOCAL WORDS — because in
this game a fallback is named, never silent.
ELI25: talking to a dealer used to be a subtitle.
Now it's a panel that stays up while you decide,
shows the exact line your reputation unlocked, and
takes your answer from the number keys or a tap —
and if the internet is dead it tells you that on
the panel and keeps talking anyway, because the
block's words were never on a server.

## §THE OPERATOR

*Source: receipts/WO-401-laneB.md (WO-401,
Lane B). Transcribed from the receipt's G4 draft
and re-cut into Law of Root shape in consolidation
v2.8 — the draft carries no Root markers.*

**How.** Every block has a human behind it, and
the human has a key. The key is the block's voice:
when a block says "this player earned this much, and
here is their locker," the saying is a signed envelope
any stranger can check and nobody can forge. Running a
block is five unglamorous steps — make a key, compile
your streets, create a database, deploy the server,
prove it answers.

**Why.** And then one interesting decision
repeated forever: whom do you trust, and how much is
their word worth on your corner? The kit's answer is
that the question is yours. The protocol brings the
till, the ledger, and the press; the dials, the peers,
and the door are the operator's, set with their key,
in public, forever.

**ELI25.** A block is a corner store,
not a franchise. Head office ships the cash register.
What you stock, whom you credit, and when you lock up
are your calls — and your name is on the sign.

## §TRAVELLING

*Source: receipts/WO-402-laneB.md (WO-402,
Lane B). Transcribed from the receipt's G4 draft
and re-cut into Law of Root shape in consolidation
v2.9 — the draft carries no Root markers.*

**How.** Your rep is yours, but it is only worth
what the block you are standing on says it is worth.
To travel, your home block writes you a letter — an
attestation: a Noter envelope signed by the home
block's operator key, not by you — and it says only
what the block's own books say: your rep, your tier,
the cash your hands have moved, the lives you have
already lost, and what is in your locker, item by
item. You cannot edit the letter. You carry it
yourself; no block phones another block on your
behalf. The block you arrive at reads the letter its
own way: it checks the signature against the key it
already trusts for your home, checks the letter is
addressed to it or to anywhere, and checks it has
not expired — a letter is good for a day (the
attestation TTL dial, 86400 seconds). Then it weighs
your rep by how much IT trusts your home: a block
that half-trusts yours counts your 30 as 15 — the
flagship and gastown stand at exactly that weight,
0.5, in production, and an unstated weight is 0,
never 1. The letter still says 30. Both numbers are
on the arrival record, and anyone can re-derive
them: the third-party proof re-folds the home block's
public chains and catches an operator-signed lie on
the folds, not the signature. Your locker travels as
custody, not copies: each item lands in the new
block's books under a name that carries the whole
road it took — home block, letter, the name it had
at home (source federation-carry) — so the chain of
hands is never in doubt. What the new block does not
stock, it does not carry, and it tells you which
items those were (skipped-unknown-sku). Your home
locker is untouched; travelling moves nothing out of
it. And a block can cut another block: defederation
is the operator's signed act, effective on the next
arrival and shown in the peer view as a stated fact,
not a silent absence; with revokeCarried, every
still-held carried grant from that peer is revoked by
an appended entry (source federation-defederated) —
history kept, fold changed. The switch is proven in
the harness (24/24) and against production (10/10);
it has NOT been flipped in production — cutting the
only live peer link as a side effect of a smoke is
the operator's act to choose, not the factory's.

**Why.** Because standing is local even when the
facts travel. Rep is a judgement a block makes about
you, and a foreign block that imported the judgement
whole would be trusting a stranger's referee with its
own corner; a block that ignored the letter entirely
would make the road pointless. The weighting splits
the difference honestly: the facts arrive unscaled —
tier and cash travel as facts — and the standing they
buy is the receiving block's own call, set by its
operator's dial, in public. Custody-not-copies is the
same honesty for things: an item that stands in two
lockers at once is a forgery with good paperwork, so
the carried grant names its whole road, and the home
locker keeps its own books untouched.

**ELI25.** Your home block writes you a reference
letter it signs and you can't forge, good for a day,
and you carry it yourself — no block phones another
block for you. The new block reads it, decides how
much it trusts your home, and honours your standing
at that rate — your 30 counts as 15 at a
half-trusting block — while the letter itself still
says 30 for anyone to check. Your stuff crosses as a
signed chain of custody, not a photocopy, and what
the new block doesn't stock it names and leaves
behind. A cut between blocks is signed, public and
written in new lines, never erasures. What you
earned at home stays earned at home. The road is
what closes.

## §SYNDICATION

*Source: receipts/WO-403-laneB.md (WO-403,
Lane B). Transcribed from the receipt's G4 draft
and re-cut into Law of Root shape in consolidation
v3.0 — the draft carries no Root markers. With
this section, Phase 4 (WO-401..403) stands
complete.*

**How.** A paper does not have to stay on the
block that printed it — but it only travels by a
signed act. Carrying is a Noter envelope of kind
paper-carry on the carrier's own papers stream
(POST /v1/papers/carry), naming the paper, the
block it was born on, and the zone it is carried
into. Whether a block's papers may be carried at
all is that block's operator's choice: the source
peer's carry flag in the carrying block's own
FEDERATION_PEERS dials. A block that has not
opened the road refuses carry-not-enabled; an
unknown peer refuses peer-unknown; carrying your
own block's paper refuses carry-of-own-block. The
carrying block then goes and looks for itself —
once, at carry time, server-side; readers never
go fetching (G2). It takes the paper record from
the home block's own shelf (GET /v1/papers?paper=)
and the author's key pin from the home block's
own registry (GET /v1/identity?account=), because
a key is only worth what its home block says it
is. A submitted envelope may stand in for the
paper read, never for the key pin; if neither
path yields record and pin, the answer is 502
source-unreachable. Before it endorses anything,
the block checks the paper the way a careful
reader does: the content hash (a mismatch refuses
content-hash-mismatch), the manifest naming the
source-pinned key (paper-publisher-mismatch), the
id being the id its contents compute
(paper-id-mismatch), and the author's Ed25519
signature against the source pin
(identity-signature-mismatch). A paper doctored
on its home shelf after publication does not
travel — it refuses on its hash, proven in the
harness. Then this block puts its own name under
it: the endorsement is an envelope of kind
paper-endorsement signed by the block's operator
key, naming the source block, the paper, its
content hash, its author, its masthead and issue,
who carried it, into which zone, and when; a
block with no operator key refuses
operator-key-unavailable rather than carrying
unendorsed. The record stands in press_carries,
unique on (source block, paper) — a re-carry
returns the standing record (already: true) — and
the carry's id is car_<seal(sourceBlock|paperId)>.
Boxes stock carried papers whole, under the
author's key, after the natives: in their carry
zone, and in flagship boxes regardless of zone,
newest carry first, each entry labelled with its
carried record — where it was born and who
vouches for the road it took; a carried record's
key pin is never overwritten by the local
registry's answer. And a reader checks a carried
paper on two signatures before it is shown
(verifyCarriedRecord): the author's, against the
source pin — hash, manifest-key match,
record↔manifest consistency, signature — and the
carrying block's endorsement, bound to this
paper, this source, and this envelope's hash (a
failure refuses endorsement-binding-mismatch).
Either failure withholds the paper, counted,
never shown — the WO-105 discipline, extended;
if the block's own introduction cannot be
fetched, carried papers are withheld, because
there is no one whose endorsement could be
checked. Both live blocks run it (production
smoke 6/6): SMOKE GAZETTE #1 (p_740e7915c0cb54a5),
published on gastown by a test identity, stands
carried in the flagship's main-hastings box as
car_0f7e7df039ddc2eb, labelled
carried.fromBlock = 'gastown', verified and
displayed by the flagship's own papers client —
and the road there runs over gastown's own
domain (https://gastown.cutecity.cc), because a
Worker's subrequest to another script's
workers.dev host does not complete, proven live.
Two press_carries SQL defects survived the
harness and only real D1 caught them — the
WO-106 lesson, second verse; both are fixed and
the harness re-run stands at 12/12. The named
boundaries stand: ratings on a carried paper are
not a federation act in this unit, and
syndication is pull, not push — a source block
learns its paper travelled only when a traveller
or reader shows it the endorsement; no callback
exists (G2).

**Why.** Because republication is not editing,
and trust is not transferable by assertion. The
author's words travel untouched, under the
author's key, because the words are theirs; the
carrying block's endorsement travels beside them,
under the block's key, because the road is the
block's to vouch for. Splitting the two signatures
is the whole design: a reader never has to take
one party's word for both the writing and the
journey, and a block that wants no part of the
road closes its gate with the gatekeeper's name
on it — the refusal is the answer, not a wall.
Resolution happens once, at carry time, for the
same reason the attestation does (§TRAVELLING):
a shelf that fetched on every read would be a
polling loop wearing a newspaper's clothes, and
G2 forbids it.

**ELI25.** Somebody picks up a paper on one block
and carries it to another. The new block checks
the paper is exactly the paper its author signed
— it fetches the author's key from the author's
own block, not from the carrier's say-so — then
signs its own name underneath: we vouch for the
road, not the words. The paper stocks whole,
wearing a label that says where it was born and
who carried it, and anyone can check both
signatures. If the home block never opened the
road, the gate stays shut and the refusal says
whose gate it is. News travels the way the RAG
always said it travels: by hand, with names on it.

## §THE ROSTER

*Source: receipts/U-046-laneC.md (U-046, Lane C).
Transcribed verbatim from the receipt's G4 draft in
consolidation v3.1; the draft carries its Law of
Root layers inline, as drafted.*

How: everything on the block
that moves you is written down in one table — the
wheelchair, the BMX, the e-bike, the dog with a
skateboard — each with two numbers: how fast it
goes at full tilt, and how hard it gets there.
When you get on one, the game makes you a copy of
its row; the numbers you ride by are the numbers
in the table, converted once from metres to pixels
at the same scale the whole map was compiled at.
Why a table, and why these numbers: because a
wheelchair on this block is slow — half a metre a
second, slower than walking, and that is the
truth of the ground it crosses — while a BMX is
the fastest honest thing out here, and a system
that let the chair keep up would be lying about
whose block this is. The numbers are the design:
they are stated once, in the open, where the
physics that spends them (and anyone checking)
can read them. ELI25: there's a list of every
ride and how fast it really goes. Getting on one
copies its row onto you. The chair is slow
because the street is rough; the bike is fast
because it's a bike; and nobody's numbers change
because a scene needed them to.

## §THE DEPLOY PATH

*Source: receipts/DEPLOY-PATH-laneB.md (DEPLOY-PATH,
Lane B, Wave 13). Transcribed verbatim from the
receipt's G4 draft in consolidation v3.1; the draft
carries its Law of Root layers in bold-marker form,
as drafted.*

**How.** A block's server is one Worker, and its
deploy is one command: `sh backend/deploy.sh`. The
script builds the bundle, then runs the estate
deploy helper once, declaring the Worker's whole
settings surface in that single run — the D1
binding, the zone Durable Object binding, the
object migration, every configuration var, and the
operator secret by name. The helper prints the
surface it sent; notes about anything it skipped
or preserved go to stderr, where a human reads
them.

**Why.** The first zone deploy taught the estate
what a partial surface costs: the old helper
carried only KV and D1, so the Durable Object
binding rode a one-off upload — and any later
deploy through the standard path would have
silently stripped it, because an upload replaces
the binding set with exactly what it declares.
Declaring everything in one place, in one run,
makes the deploy reproducible by whoever holds
the repo, and makes "what is this Worker bound
to" a question with a file for an answer.
Migrations follow the same rule: the command
declares the migration forever, and the helper
applies it exactly once — it checks the live
namespaces, and a class that already has one
under this script is skipped by name and id.
Secrets never travel at all: the deploy names
the secret, verifies it is live, and omits it
from the upload, which the platform preserves —
the value is set once, through the secret tool,
and no deploy can leak what it never holds.

**ELI25.** Deploying used to be two trips: the
normal one, plus a hand-carried suitcase for the
piece the normal trip couldn't hold — and
forgetting the suitcase meant the piece vanished.
Now the packing list is written on the suitcase
itself, the truck checks the list before it
leaves, and the one thing that must never be
packed — the key — is verified to already be in
the house before the truck rolls.

## §DEALING

*Source: receipts/CLOSURE-DEALING-laneB.md (Closure B,
Lane B), re-cut into Law of Root shape at v3.2 fold-in —
the draft carries no Root markers.*

**How.** Dealing is the block's core verb, and it runs on dealt
content end to end. A bag is dealt — product, purity card,
true weight — before anyone touches it: the purity bags
are finite and their composition is public (DEALING_DIALS),
and the fentanyl card exists only in the down and rock
bags, never in side. You hold bags in dealing holdings, a
sealed ledger of everything you have held, sold, burned
and lost. Buyers queue at the stall from the jam engine;
serving one is gated on standing — the governor's fold
must read T2 (the job:dealing gate) or the queue refuses
you by name. A served sale pays the faction-band price
into the economy book, moves the governor's cash-handled
by the same dollars in cents, and fires the dealing
action: DEALERS +10, LAW −10. Sell on taxed ground and
the street tax accrues inside the sale's own sealed
entry. Sell a fake the buyer detects and the burn fires:
DEALERS −30, rep −10, and a burn-note on your account
that never comes off. Supply is the street itself:
dealers' asks, two stalls stocking Green Label and Black
Market, Eli's train-stocked goods, Tina's circuit stock —
each finite, each dealt, each refusable when it is gone.

**Why.** Nothing about a sale is rolled at the moment it
happens: the bag was dealt before anyone touched it, its
composition is public knowledge, the buyer's detection is
a physical read (§THE BAG CHECK), and every consequence —
the faction moves, the tax, the burn — lands in books
that keep it forever. Dealing is where the game's
doctrine is tested hardest, because dealing is where a
less honest game would reach for the dice.

**ELI25.** The bag was packed before you saw it, the
price is the band you're standing in, and if you sell a
fake, the block remembers longer than you will.

## §THE BAG CHECK

*Source: receipts/CLOSURE-DEALING-laneB.md (Closure B,
Lane B), re-cut into Law of Root shape at v3.2 fold-in —
the draft carries no Root markers.*

**How.** Before money moves — buying
from a dealer, or weighing what you are about to serve —
you put the bag on the scale and read it: the TRUE grams
against the nominal, and the tells the contents carry. A
parmesan fake smells of cheese rind and crumbles wrong,
and it weighs light; a fentanyl cut shows a chemical blue
sheen on the crystals and weighs true, which is exactly
what makes it dangerous. At
handoff the buyer runs the same check you did: parmesan
is read on the smell, every time, and that detection —
not a die — is what burns you.

**Why.** The bag check is the game's signature act of attention,
and it never lies to you. The check shows you everything
the bag physically is; what it never does is decide for
you. Trust the bag or walk — the outcome of that choice
is the same dealt bag, every time, for every player.

**ELI25.** The scale never lies and never chooses.
Parmesan smells like cheese and weighs light; the cut
weighs true and shines blue. Read it, then decide who
you are.

## §FOOD

*Source: receipts/CLOSURE-BODY-laneC.md (Closure C,
Lane C), transcribed verbatim at v3.2 fold-in.*

**How.** Eating is a verb now: hold food — from a vendor, a
till, Mira, or the line — and use it, and the item's effect,
written as data in the effects table, folds into the body:
hunger up, loads down, health by the amount on the receipt.
The block also feeds people itself: every food place and
food bank deals a finite number of meals a day, dealt from
the day itself, free at the services and the missions.

**Why.** Hunger was a clock with no hands: it drained,
starved, and killed, and the one function that could feed
it had never been called by the game. A pressure with no
remedy is not a system, it is a timer on dying.

**ELI25.** Soup works now. So does the food bank — go early,
the line is dealt and it runs out.

## §POWERUPS

*Source: receipts/CLOSURE-BODY-laneC.md (Closure C,
Lane C), transcribed verbatim at v3.2 fold-in.*

**How.** Every consumable carries its effect as data:
coffee's restedness and wired window, weed's calm (faces
and prices soften, measurably), acid's window where the
night's hazard cannot raise your exposure at all. The
hazard curve — the Night Presses In — is finally read: it
multiplies exposure, the thing diggers and detection run
on, and the buffs bend that number, never a dice roll.

**Why.** Powerups that are numbers in a table anyone can
audit cannot quietly become slot machines; and a hazard
nobody consumes is decoration. Exposure is the honest
currency: shown, derived, traceable.

**ELI25.** Coffee wakes you, weed calms the block, acid
makes the night blind — for exactly as long as the tin
says, and the tin is data.

## §HOW YOU DIE

*Source: receipts/CLOSURE-BODY-laneC.md (Closure C,
Lane C), transcribed verbatim at v3.2 fold-in.*

**How.** Deaths carry their causes now: the killing system
names it — bus, cold, starved, dug, rival, od — the stain
stores it, and the ghost wears it (flat for the bus, drip
for the cold, ashen for the overdose, thin for the
starved). Lethal damage that an ambulance can still answer
leaves the body downed instead of dead; cut product
overdoses, and naloxone — free at the pharmacy and the
OPS, as it should be — stands the body back up.

**Why.** A haunting system whose every ghost is identical
teaches the player nothing about the block that killed
them. The cause is the lesson, and the downed window is
the difference between a death and a story about almost.

**ELI25.** Die by the bus, haunt flat. Die cold, haunt
dripping. Get cut product, go down — and hope somebody
nearby is carrying the kit.

## §WITNESSES

*Source: receipts/CLOSURE-WITNESS-laneG.md (Closure G,
Lane G), transcribed verbatim at v3.2 fold-in.*

**How.** Every body on the block has eyes and a facing.
When a flagged act happens — a sale, a dig, a piece
going up, a burn, a swing — the witness system asks, for
every body present: was it inside your noise radius
(heard), and was it inside your vision cone long enough
(exposure × time × their perception, scaled by how
visible you were standing there). Whoever saw decides
what to do from a printed table — by who they are and
what you did: grandmothers confront, security reports a
sale, dealers mind their business until you burn
someone. A report is not instant: the witness walks it
to a phone, or radios it if the law is standing there,
and it only counts when it arrives — unless you reach
them first. When it lands, the law's meter moves, and
the patrols lean harder, through the same books as
everything else.

**Why.** A crime nobody sees is a menu choice; a crime
somebody sees is a story. The genre learned this from
Party Hard's phone run and Monaco's warning civilians:
the witness is what turns stealth from a stat into a
social game — who is standing where, facing which way,
in what light, becomes the player's real opponent. And
because perception is geometry, never dice, a report
against you always has a name, a route, and a number of
seconds attached. You were not unlucky. Marla was
standing right there.

**ELI25.** Stealth game perception, minus the casino:
cones and noise radii are dealt numbers you can read
before you commit (the noise radius is a dial the act
itself carries), visibility is arithmetic on light,
speed, and what's in your hand — stand still in the
dark and the math says exactly how much harder you are
to see. The reaction table is data, so new casts (Lane
E's waves) change who reacts without touching the
machine. Reports ride the governor's existing LAW path
— one suspicion economy, two feeders (dealing heat,
witnesses), no forked pools to reconcile later.

## §RIDES — physics

*Source: receipts/CLOSURE-WORLD-laneD.md (Closure D,
Lane D — its §RIDES PHYSICS draft), re-cut into Law of
Root shape at v3.2 fold-in.*

**How.** Walk up to any ride parked west of spawn and press E. The
ride's name and top speed are on the prompt. E again steps off; the
ride stays where you left it.

**Why.** A wheelchair and a BMX are not
the same vehicle with different paint — each ride carries its real
top speed and acceleration, and your body obeys them: the BMX takes
over four seconds to reach full speed, and braking costs the same.
Rain slows anything with wheels; crutches don't care.

**ELI25.** You
don't teleport onto a bike at full speed — you push off, gather
speed, and slow down before the corner, because the numbers are
the ride's, not a costume.

## §FARE

*Source: receipts/CLOSURE-WORLD-laneD.md (Closure D,
Lane D — its §THE FARE draft), re-cut into Law of Root
shape at v3.2 fold-in.*

**How.** At any Hastings stop, E waits. The prompt shows the fare
(310¢). Space before the bus comes chooses: pay it like a citizen,
or ride free and take +25 heat when you board.

**Why.** The fare is a
price you can read before you commit, not a dice roll at the door.
Paying settles through your books like any other spend; evading is
a decision with a named, fixed cost — the driver writes something
down, and the street notices. No fare, no ride: a refused bus
leaves without you, and the next one asks again.

**ELI25.** The bus
costs what the sign says. Sneaking on always works and always
costs the same heat. Nothing about it is luck.

## §THE FRONT DOOR

*Source: receipts/CLOSURE-SHELL-laneF.md (Closure F,
Lane F), written in Law of Root shape at v3.2 fold-in
from the receipt's facts.*

**How.** The front door is three surfaces, and all three
are real now. The account: your identity is an Ed25519
key minted in this browser — the pause menu's ACCOUNT +
RECOVERY CODE row shows the account id and a recovery
code (614 characters, copy button beside it), and the
title screen's restore line ("4 · HAVE A CODE? RESTORE
YOUR ACCOUNT") takes a pasted code and reloads the game
under the restored identity, its totals read off the
governor's fold identical. A refused import writes
nothing. You are told once, on the title and creation
surfaces, that the account lives in this browser and
where its key page is; the pause surface carries the
standing line after. Creation: the CHOOSE YOUR RUNNER
screen is a working picker — twelve street names and six
looks, cycled live, the figure repainted as you choose,
worn cosmetics showing on it; the name you pick is the
name your stains carry. Settings: the pause menu is the
settings surface — SOUND on/off, VOLUME, TEXT SIZE,
persisted across sessions, with rows onward to the field
manuals, the credits wall and the street journal.

**Why.** The gap audit's shell findings were all one
finding: the game's front door was theatre. An account
the player never knew existed, in storage a browser can
wipe, is an account designed to be lost; a creation
screen offering no choices teaches the player their
choices are fake; settings that don't persist are a
promise the game breaks every morning. The recovery
code makes the identity portable with no server account
and no password — the code is the key, and the game
says so where the player can act on it.

**ELI25.** Your account is a code, not a password: save
it somewhere, paste it anywhere, you're you again. The
name you pick is the name on your grave, and the volume
you set is the volume you get tomorrow.

## §THE WAVES

*Source: receipts/CLOSURE-STORY-laneE.md (Closure E,
Lane E), written in Law of Root shape at v3.2 fold-in
from the receipt's facts.*

**How.** Three dealt threats ride the block's encounter
sets (client/data/encounters-waves.json), and none of
them rolls dice. The grandmothers: a summons and the
standing — they sit at the top of the witness table
(§WITNESSES), confronting what they see, and their
court is the goof economy's endgame: the escalation
order runs blankets close → court convenes → physical,
or Sergeant Park's arrest-as-rescue. The CPS
searchlight: a chase that is an exposure cone, not a
stat roll — be taken and it costs one day and your
carried illegals, never your name; three takings
escalate the block's protection. The grey car: a
predator whose whole rule is distance to witnesses —
safety is standing where people can see you, computed,
not chanced.

**Why.** The pitch promised waves — grandmothers, CPS,
the grey car — and the shipped game had none of them:
sprite names and dead dialogue lines. The waves are the
block's immune system, the part of the street that
answers back, and they had to run on the same doctrine
as everything else: geometry, standing and printed
escalation orders, so a taking always has a cause the
player can read and a counter they can choose.

**ELI25.** Grandmothers see everything and forgive
selectively. The searchlight takes your day, not your
name. The grey car only hunts empty sidewalks — stay
witnessed.

## §THE STORY

*Source: docs/STORY-BIBLE.md (Closure E, Lane E) — the
book of the story, kept there in full; this section is
its brief. Written in Law of Root shape at v3.2
fold-in.*

**How.** The story is the ladder, told in five acts —
each act carries a want, a price, a betrayal and a set
piece, and the full text lives in the story bible.
Act I, T0, THE NEW FACE: errands and depot runs; the
want is to be greeted by name; the set piece is the
first dawn settlement. Act II, T1, THE KNOWN FACE:
trike shifts and paper routes; you become somebody the
block can file. Act III, T2, THE WEIGHT: dealing
unlocks, and the commissions run — the light bag, the
hot batch, the grey car; the betrayal is yours,
probably. Act IV, T3, THE COURT: crew jobs, and the
grandmothers' court sits (§THE WAVES). Act V, T4, THE
NAME: the golden ghost, the paper leading its box with
your round — and the Night Depot endgame behind the
lost-property office by Clark & Georgia: help people,
be seen helping, ask the clerk about the phrase, talk
to Jo, knock twice at the crooked cyan door. Both
endings stand in the bible: Keeper, and the light left
on. In the game, nine story missions (paper routes ×3,
commissions ×3, crew jobs ×3) and four act beats keyed
to promotions carry the arc through the job book
(§JOBS).

**Why.** The gap audit found no story arc because the
spine was a ladder nobody could climb — plot and
progression were the same missing staircase. The bible
writes the climb as the story itself: each tier is an
act with something wanted and something it costs, so
when promotion was wired (§JOBS — the ladder moves),
the plot started moving with it. The ending was never
hidden behind a boss; it is behind being the kind of
neighbour the block remembers, and every rung of it is
something you actually did.

**ELI25.** Five acts, and the stairs are the story: new
face, known face, the weight, the court, the name. Do
the small things for the same people, more than once,
and one night a door you've walked past a hundred times
is open — because you knocked twice, and because it was
you knocking.

## GAPS

Committed receipts whose units drafted no G4 manual section.
Each is named here instead of being silently absent. (The
six gaps named at v1 — CHANCE-FIX, CREDITS-REPOST,
WO-004-wiring, WO-011-harness, WO-011-readiness, WO-X05 —
closed in consolidation v1.1; their sections are in Part V
above.)

- **WO-X03** (receipts/WO-X03-laneD.md, Lane D) — no manual
  section by design, per its own receipt: a test harness
  has no player-facing surface; its documentation is the
  receipt and the header comment in the file.
- **Committed after the v1 census** — CLOSED in
  consolidation v1.3 (Lane D, Wave 5). Every receipt the
  v1.1 version of this entry named is folded in: U-026,
  U-027, U-028 and U-029's drafts are transcribed
  (§CORNERS, §ZONE STATUS, §WHO STANDS WHERE, §ENCOUNTERS);
  GAP-FIXES, WO-101, WO-011-bundle and WO-X06 have marked
  consolidation drafts (§ADAPTER, §GOVERNOR ONLINE,
  §BUNDLE, §ART PASS); DIAL-SHEET-ADDENDUM rides as an
  addendum under §DIALS. Lane D's own consolidation
  receipts (MANUAL-V1, MANUAL-GAPS, MANUAL-ROOT, and this
  wave's pair) are embodied in Part V's intro notes, per
  the MANUAL-V1 precedent.
- **Committed after the v1.3 census** — CLOSED in
  consolidation v1.5 (Lane D, Wave 6). The three receipts
  this entry named are folded in: HAUNTINGS-CURATED's
  draft is transcribed as §THE SHIPPED HAUNTS;
  TRANSIT-LIVE and TRANSIT-DWELL-FIX ride as addenda
  under §TRANSIT. Lane D's own MANUAL-CENSUS2 and
  MANUAL-ROOT2 join the embodied consolidation receipts.
- **Committed after the v1.5 census** — CLOSED in
  consolidation v1.7 (Lane D, Wave 7). The v1.5 census
  was taken at commit e68c528: 47 committed receipts, all
  accounted for. MANUAL-CENSUS3 and MANUAL-ROOT3 joined
  the embodied consolidation receipts. The work this
  entry named as in flight has landed and is folded in:
  Lane B's WO-102 and WO-103 (§SYNC, §HAUNTING SERVICE,
  transcribed verbatim), Lane A's bundle-refresh (the
  §BUNDLE addendum) and press-kit wave (§PRESS KIT,
  transcribed verbatim), and Lane C's U-030, which landed
  in the same window (§ZONE UI, transcribed verbatim).
- **Committed after the v1.7 census** — CLOSED in
  consolidation v1.8 (Lane D, Wave 9). The v1.7 census
  was taken at commit 81cce9b: 54 committed receipts, all
  accounted for. MANUAL-CENSUS4 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: DEPOT-LIVE as the §THE
  DEPOT addendum its receipt directed; Lane A's Wave 8
  (U-019 as §DAY, U-020 as §STALE WEATHER); Lane C's
  U-029b as §MERCH ZONES. Landed beside them and folded
  in the same pass: Lane A's Wave 9 (U-021 as §BUS, a
  consolidation draft — the receipt drafted no section;
  U-022 as the §SAVES addendum its receipt directed),
  Lane C's U-031 (§THE PEOPLE) and STALL-RECONCILE
  (§THE TWO MAPS, this book's record of the zone-frame
  defect), Lane B's WO-104 (§NOTES), and Lane D's own
  Wave 8 pair (WO-108 as §MANUALS IN-WORLD; DAWN-LIVE as
  the §DAWN SETTLEMENT addendum). One receipt of the
  thirteen is accounted without a section:
  CREDITS-WEATHER-RECUT (Lane C, Wave 9, Unit 3) drafted
  no G4 section and needs none — it re-cut the credits
  wall's weather panel to weather.js's current hash;
  §CREDITS already describes the wall it maintains, and
  the re-cut's record is its receipt. The shape
  remainder that rode with this tail — §ZONE UI in
  draft shape — is re-cut in v1.8; see the Structure
  entry's v1.8 rider.
- **Committed after the v1.8 census** — CLOSED in
  consolidation v1.9 (Lane D, Wave 10). The v1.8 census
  was taken at commit 19b3cf7: 67 committed receipts,
  all accounted for. MANUAL-CENSUS5 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: FULL-LIFE-LIVE as the
  §FULL-LIFE addendum its receipt directed; WO-105 as
  §PAPERS, transcribed verbatim from its G4 draft; Lane
  C's Wave 10 Unit 1 (ZONE-FRAME) as the resolution
  under §THE TWO MAPS — the playable-frame caution the
  v1.8 pass recorded is lifted on its evidence. Landed
  beside them and folded in the same pass: Lane A's
  Wave 10 (U-023 as §PERSISTENT CLOCK; U-025 as
  §OFFLINE CHAIN, its run also closing U-024 on
  evidence) and Wave 11 (BUNDLE-REFRESH2 as the
  §BUNDLE addendum its draft directed; PERF2, which
  drafted no section, as a marked consolidation
  addendum under §PERFORMANCE).
- **Committed after the v1.9 census** — CLOSED in
  consolidation v2.0 (Lane D, Wave 11). The v1.9 census
  was taken at commit 4a05176: 75 committed receipts,
  all accounted for. MANUAL-CENSUS6 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: Lane B's Wave 7 (WO-106
  as §WALLS, WO-107 as §COGNITION, both transcribed
  verbatim — their drafts carry the Law of Root shape)
  and Lane C's Wave 10 Unit 2 (U-034 as §TINA'S ROUND,
  transcribed and re-cut in the same pass). Landed
  beside them and folded in the same pass: Lane C's
  Wave 11 Unit 1 (U-035 as §RAIN ON THE BLOCK,
  transcribed and re-cut) and Lane A's Wave 12 Unit 1
  (DIALS2 as the addendum under §DIALS its receipt
  directed). One receipt of the seven is accounted
  without a section: REGRESSION-REFRESH (Lane D, Wave
  10, Unit 2 — the replay-regression manifest refresh)
  is a test-harness receipt of the WO-X03 class — no
  player-facing surface; its documentation is the
  receipt and the harness header in
  tools/replay_regression.mjs. Its standing result is
  recorded here so the gate's state is on the book:
  the manifest now enumerates all 54 suites under
  tools/ and fails loudly, naming any test file present
  but unlisted (proven with a planted probe); the full
  gate stands at 54/54 suites green, 2,795/2,795
  checks, ALL PASS.
- **Committed after the v2.0 census** — CLOSED in
  consolidation v2.1 (Lane D, Wave 12). The v2.0 census
  was taken at commit da4d96c: 82 committed receipts,
  all accounted for. MANUAL-CENSUS7 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: Lane C's Wave 11 Unit 2
  (U-033 as §FRIDAY NIGHT KIDS, transcribed and re-cut
  in the same pass) and Lane A Wave 12 Unit 2
  (WIRING-DETERMINISM, accounted below without a
  section). Landed beside them and folded in the same
  pass: Lane B's Wave 8 Unit 1 (SPEND as §SPEND,
  transcribed verbatim — its draft carries the Law of
  Root layers inline), Lane C's Wave 12 Unit 1 (U-036
  as §THE BOOKS OF THE BLOCK, transcribed and re-cut),
  and Lane A's DIALS2 receipt, updated in place after
  the census (the §DIALS addendum is brought to its
  final state: 33 registries sheeted, the door gap at
  11, the checker at 104/104). Two receipts of the six
  are accounted without a section:
  WIRING-DETERMINISM (Lane A, Wave 12, Unit 2) drafted
  no G4 section and needs none — a test-determinism
  receipt; its documentation is the receipt and the
  test it fixed. Its standing result is recorded here:
  the WO-004 wiring flake's mechanism is PROVEN, and
  it is not the suspected one — nothing in the client
  calls Entities.update, so the entities clock is
  frozen at init, and the old test's sample raced real
  minute boundaries (the one-minute-stale signature
  reproduced 3 times in 30 runs of the preserved
  original); the test now brackets the clock at init
  and condition-waits the settle, deterministic
  without a weakened assertion. PLAYTEST-KIT (Lane D,
  Wave 11, Unit 2) drafted no G4 section — a docs
  deliverable whose documentation is the kit itself
  (docs/playtest-kit/, derived strictly from the
  WO-X02 protocol) and its receipt; the kit's state
  rides the Phase 0 exit sheet
  (docs/PHASE0-EXIT-STATUS.md), not a system section.
- **Committed after the v2.1 census** — CLOSED in
  consolidation v2.2 (Lane D, Wave 13). The v2.1 census
  was taken at commit 924ea59: 88 committed receipts,
  all accounted for. MANUAL-CENSUS8 joined the embodied
  consolidation receipts. Everything this entry named
  that has landed is folded in: Lane C's Wave 12 Unit 2
  (U-038 as §THE ASK, transcribed and re-cut in the
  same pass) and Lane A's Wave 13 (BUNDLE-REFRESH3 as
  the §BUNDLE addendum its draft directed, transcribed
  verbatim; PERF3, which drafted no section, as a
  marked consolidation addendum under §PERFORMANCE).
  One receipt of the five is accounted without a
  section: PHASE0-EXIT (Lane D, Wave 12, Unit 2)
  drafted no G4 section — a docs deliverable whose
  documentation is the sheet itself
  (docs/PHASE0-EXIT-STATUS.md) and its receipt; the
  sheet's state is maintained on the sheet, not in a
  system section. One item this entry named has NOT
  landed: Lane B's Wave 8 Unit 2 (diverged-chain
  resolution) still has no committed receipt at this
  census — its working-tree changes (the governor/sync
  surfaces, the backend, an uncommitted
  tools/divergence_test.mjs) stood in the tree at
  census. It is carried into the new tail below, named
  again, not chased.
- **Committed after the v2.2 census** — CLOSED in
  consolidation v2.3 (Lane D, Wave 14). The v2.2 census
  was taken at commit 82f5db1: 93 committed receipts,
  all accounted for. MANUAL-CENSUS9 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: Lane B's Wave 8 Unit 2
  (DIVERGENCE as §RESOLUTION, transcribed from its G4
  draft and re-cut in the same pass — the tail item
  carried since v2.1 is closed) and Lane D's own Wave
  13 Unit 2 (SESSION-ZERO, accounted below without a
  section). Landed beside them and folded in the same
  pass: Lane B's Wave 9 (WO-201 as §THE LEDGER OF
  THINGS YOU OWN and WO-202 as §DRESSED FOR THE
  HAUNTING, both transcribed verbatim — their drafts
  carry the Law of Root layers inline) and Lane A's
  Waves 14–15 (MAP-RENDER as §MAP RENDER, transcribed
  verbatim — its draft carries the shape; PERF4, which
  drafted no section, as a marked consolidation
  addendum under §PERFORMANCE). Three receipts of the
  nine are accounted without a section: SESSION-ZERO
  (Lane D, Wave 13, Unit 2) drafted no G4 section — a
  docs deliverable whose documentation is the findings
  file it filled (docs/playtest-kit/
  SESSION-ZERO-FINDINGS.md) and the Session Zero note
  on the exit sheet (docs/PHASE0-EXIT-STATUS.md); the
  kit's state rides the exit sheet, per the
  PLAYTEST-KIT precedent. ENTITIES-UPDATE-ACCEPTANCE
  and STALE-TRAFFIC-ACCEPTANCE (Lane A, Wave 14)
  drafted no G4 sections and need none — failing-first
  acceptance harnesses for the coordinator's
  integration pass, of the WIRING-DETERMINISM class;
  their documentation is the receipts and the suites.
  Their standing results are recorded here so the
  pass's entry conditions are on the book:
  entities_update_test stands at 10/12 with 2
  expected-red (the shipped loop's frozen clock and
  weather view) and exit 1 by design until
  Entities.update is wired into V1.update;
  stale_traffic_test stands at 7/10 with 3 expected-red
  and exit 1 by design until the weatherView predicate
  in v1-entities.js widens to LIVE || STALE. One item
  this entry named has still NOT landed as a receipt:
  Lane C's Wave 13 population pass — its derivation
  work stood uncommitted in the tree at the v2.2 census
  and stands uncommitted still (client/data/
  corners.json, client/js/v1-corners.js and the
  build-corners compiler modified;
  data/derived-anchors.json,
  tools/measure-derived-frame.mjs and
  tools/zone_derivation_test.mjs untracked). It is
  carried into the new tail below, named again, not
  chased.
- **Committed after the v2.3 census** — CLOSED in
  consolidation v2.4 (Lane D, Wave 15). The v2.3 census
  was taken at commit 65431dd: 102 committed receipts,
  all accounted for. MANUAL-CENSUS10 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: Lane C's Wave 13
  population pass (ZONE-DERIVATION as §THE REST OF THE
  BLOCK and POPULATION as §THE CENSUS — consolidation
  sections written in the Law of Root shape in this
  pass, their receipts having drafted none; fact
  preservation checked programmatically,
  receipts/MANUAL-CENSUS11-laneD.md) and Lane D's own
  Wave 14 Unit 2 (PLAYTEST-KIT2, accounted below
  without a section). Landed beside them and folded in
  the same pass: Lane B's Wave 10 Unit 1 (WO-203 as
  §THE BRIDGE FARE, transcribed verbatim — its draft
  carries the Law of Root layers inline) and Lane A's
  Wave 16 Unit 1 (PERF5, which drafted no section, as
  a marked consolidation addendum under §PERFORMANCE).
  Two receipts of the seven are accounted without a
  section: PLAYTEST-KIT2 (Lane D, Wave 14, Unit 2)
  drafted no G4 section — a docs deliverable whose
  documentation is the kit itself (docs/playtest-kit/,
  now at v2, answering Session Zero's K1–K9) and its
  receipt, per the PLAYTEST-KIT precedent;
  PRESSKIT-TECH (Lane A, Wave 16, Unit 2) drafted no
  G4 section — a docs deliverable whose documentation
  is the refreshed fact sheet (docs/press-kit/
  FACT-SHEET.md) and its receipt; the sheet's state is
  maintained on the sheet, per the PHASE0-EXIT
  precedent. One item this entry named has still NOT
  landed as a receipt: the coordinator's integration
  pass (in flight, no receipt at this census). It is
  carried into the new tail below.
- **Committed after the v2.4 census** — CLOSED in
  consolidation v2.5 (Lane D, Wave 16). The v2.4 census
  was taken at commit 533635a: 109 committed receipts,
  all accounted for. MANUAL-CENSUS11 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: Lane C's Wave 14 pair
  (CREDITS-DOOR as §THE DOOR and MERCH-DIALS as
  §MERCH DIALS — both transcribed from their G4 drafts
  and re-cut into Law of Root shape in this pass, fact
  preservation checked programmatically,
  receipts/MANUAL-CENSUS12-laneD.md) and Lane D's own
  Wave 15 Unit 1 (REGRESSION-REFRESH2, accounted in
  this entry without a section: a test-harness receipt
  of the WO-X03 class, per the REGRESSION-REFRESH
  precedent; its documentation is the receipt and the
  harness header in tools/replay_regression.mjs. Its
  standing result stands here so the gate's state is
  on the book: the manifest enumerates all 68 suites
  under tools/ — the population pair and Lane A's two
  integration acceptances listed, the guard passing —
  and the full gate stands at 65/68 suites green,
  3,445/3,456 checks; the reds are entities_update
  (10/12) and stale_traffic (7/10), both red by design
  until the integration pass lands its wiring, and
  dial_sheet (108/114), not by design — the dial sheet
  and the credits door lagged two landed registries
  (EPISODE_DIALS, ZONE_DIALS); the door half has since
  closed (§THE DOOR's follow-through addendum), the
  sheet half is Lane A's reconciliation, in flight).
  Landed beside them and folded in the same pass:
  Lane C's Wave 15 Unit 1 (DOOR2, as the marked
  consolidation addendum under §THE DOOR — the receipt
  drafted no section) and Lane A's Wave 17 Unit 1
  (BUNDLE-REFRESH4, as the §BUNDLE addendum its draft
  directed, transcribed verbatim). One item this entry
  named has still NOT landed as a receipt: Lane B's
  WO-301 — its code stands uncommitted in the tree
  still. It is carried into the new tail below.
- **Committed after the v2.5 census** — CLOSED in
  consolidation v2.6 (Lane D, Wave 17). The v2.5
  census was taken at commit 10370c6: 115 committed
  receipts, all accounted for. MANUAL-CENSUS12 joined
  the embodied consolidation receipts. Everything
  this entry named has landed and is folded in: Lane
  B's WO-301 (as §THE ZONE, OCCUPIED, transcribed
  verbatim — its draft carries the Law of Root
  layers inline; its module's commit also landed
  ZONE_DIALS, which joined the credits door as
  `zoneNet` exactly as §THE DOOR's addendum
  promised), Lane C's Wave 15 Unit 2 (U-039 as §THE
  TAX, transcribed from its G4 draft and re-cut in
  the same pass — the draft carries no Root
  markers), and Lane A's Wave 17 Unit 2 (DIALS3, as
  an addendum under §THE DOOR, transcribed verbatim
  from its G4 draft). Landed beside them and folded
  in the same pass: Lane C's Wave 16 (DOOR3 as the
  closure addendum under §THE DOOR, transcribed
  verbatim — the door's missing list now stands
  EMPTY, and the section says so; U-037 as §THE
  TRAIN VENDOR, transcribed verbatim, its layers
  inline as drafted), Lane A's Wave 18 (POLLER as
  §TWO FEEDERS, re-cut in the same pass from the
  receipt statement's own facts; DIALS4 as an
  addendum under §THE DOOR and a marked addendum
  under §DIALS, the pointer's state brought
  current). One receipt of the nine is accounted
  without a section: EXIT-SHEET-REVERIFY (Lane D,
  Wave 16, Unit 2) drafted no G4 section — a docs
  deliverable whose documentation is the re-verified
  sheet itself (docs/PHASE0-EXIT-STATUS.md) and its
  receipt, per the PHASE0-EXIT precedent. Its
  headline results stand here so the sheet's state
  is on the book: all 11 elements re-checked with
  fresh evidence at settled HEAD e1af06b (full gate
  re-run 65/69 suites, 3,527/3,535 checks; bundle v4
  PROVEN on a 63/63 re-run; element 7, itch publish,
  tagged not-re-checked — no factory-side evidence
  exists). One item this entry named has still NOT
  landed as a receipt: the coordinator's integration
  pass. It is carried into the new tail below.
- **Committed after the v2.6 census** — CLOSED in
  consolidation v2.7 (Lane D, Wave 18). The v2.6
  census was taken at commit 5f7f07f: 124 committed
  receipts, all accounted for. MANUAL-CENSUS13
  joined the embodied consolidation receipts.
  Everything this entry named has landed and is
  folded in: Lane C's U-040 (as §DUG WHILE YOU WERE
  GONE, transcribed verbatim — its draft carries
  the Law of Root shape in bold-marker form) and
  Lane B's Wave 11 pair (WO-302 as §BLOCK PARTY
  NIGHTS and WO-303 as §GIVING THINGS AWAY — both
  drafts carry no Root markers and are re-cut into
  Law of Root shape in this pass, fact preservation
  checked programmatically,
  receipts/MANUAL-CENSUS14-laneD.md). One receipt of
  the five is accounted in this entry without a
  section: Lane D's own Wave 17 Unit 1
  (REGRESSION-REFRESH3 — a test-harness receipt of
  the WO-X03 class, per the REGRESSION-REFRESH
  precedent; it lands after this census by
  construction. Its standing result stands here so
  the gate's state is on the book: the manifest
  enumerates 71 committed suites (street_tax and
  vendor_train listed); the full gate stands at
  69/71 suites green, 3,666/3,671 checks — the reds
  are entities_update (10/12) and stale_traffic
  (7/10), both red by design until the integration
  pass lands its wiring, and the manifest guard
  naming Lane B's uncommitted wo302_party_test.mjs,
  the guard working as designed; dial_sheet stands
  green in the gate at 122/122, the reconciliation
  the v2.4/v2.5 entries carried now closed on both
  sides, door and sheet). One item this entry named
  has still NOT landed as a receipt: the
  coordinator's integration pass. It is carried
  into the new tail below. One door item rides with
  the WO-302 fold: PARTY_DIALS is sheeted in
  docs/DIAL-SHEET.md and its module
  (client/js/systems/party.js) committed with
  WO-302 (d4d6ab0), but the credits door does not
  carry the registry yet — proposed key `party`,
  per the sheet; it is named in the new tail.
- **Committed after the v2.7 census** — CLOSED in
  consolidation v2.8 (Lane D, Wave 19). The v2.7
  census was taken at commit 6ea2c35: 129 committed
  receipts, all accounted for. MANUAL-CENSUS14
  joined the embodied consolidation receipts.
  Everything this entry named has landed and is
  folded in: PARTY_DIALS' door wiring (DOOR4, as
  the third addendum under §THE DOOR — the door's
  missing list empty again, credits 63/63) and the
  coordinator's integration pass, the tail item
  carried since v2.2 (INTEGRATION-S1 as
  §INTEGRATION and INTEGRATION-S2 as its addendum,
  both transcribed verbatim, their layers inline as
  drafted). Landed beside them and folded in the
  same pass: Lane A's DIALS5 (as the marked
  consolidation addendum under §DIALS — the flip
  that closed the DOOR3+PARTY set: door 38, checker
  125/125, snapshot re-captured with zero existing
  values changed), Lane C's Wave 17 Unit 2
  (U-041-U-042 as §TALKING ON THE BLOCK and
  §REGISTERS, transcribed verbatim, their layers
  inline as drafted), Lane B's Wave 12 Unit 1
  (WO-401 as §THE OPERATOR, transcribed and re-cut
  in the same pass — the draft carries no Root
  markers), and Lane D's own
  Wave 19 Unit 1 (INT-ACCEPTANCE-PACK as
  §INTEGRATION VERIFICATION, a consolidation
  section written in the Law of Root shape at
  fold-in — the pack's standing result, 8/10 with
  the F-SKIM and F-HAUNT reds named with their
  mechanisms, stands in that section). One receipt
  of the nine is accounted without a section:
  REGRESSION-REFRESH4 (Lane D, Wave 18, Unit 2) is
  a test-harness receipt of the WO-X03 class, per
  the REGRESSION-REFRESH precedent; its
  documentation is the receipt and the harness
  header in tools/replay_regression.mjs. Its
  standing result stands here so the gate's state
  is on the book: the manifest enumerates all 74
  suites under tools/ (locker_dug, wo302_party and
  wo303_gift listed, the guard passing clean) and
  the full gate stands at 72/74 suites green,
  3,783/3,788 checks — the only reds the two
  red-by-design integration acceptances, which have
  since flipped green with the integration pass
  (§INTEGRATION VERIFICATION records the flip:
  entities_update 12/12, stale_traffic 10/10).
- **Committed after the v2.8 census** — CLOSED in
  consolidation v2.9 (Lane D, Wave 20). The v2.8
  census was taken at commit d36dc8d: 138 committed
  receipts, all accounted for. MANUAL-CENSUS15
  joined the embodied consolidation receipts.
  Everything this entry named has landed: Lane B's
  WO-402 committed with its receipt and is folded in
  as §TRAVELLING, transcribed from its G4 draft and
  re-cut in this pass — the draft carries no Root
  markers; the two defects the acceptance pack named
  were taken by the INTEGRATION-S3 micro-stream,
  whose receipt is folded in as the third addendum
  under §INTEGRATION and whose decomposition stands
  in §INTEGRATION VERIFICATION at its final shape:
  the respawn skim (Session Zero's F4) is DELETED,
  and the pack's f3 still FAILs on the ambulance's
  unreceipted medical-completion fee the skim's
  removal exposed in the accounting; the death
  pointer (Session Zero's F5) still FAILs as f4,
  its mechanism disputed between two named
  candidates. Both FAILs are open items owned by
  the S4 micro-stream — they are carried into the
  new tail below, named again, not smoothed over.
  Landed beside them and folded in the same pass:
  Lane C's Wave 18 pair (U-043 as §THE WORD ON YOU
  and U-044 as §WHERE YOU'RE STANDING, transcribed
  verbatim — their drafts carry the Law of Root
  layers inline) and Wave 19 Unit 1 (U-045 as §THE
  BOX, transcribed verbatim, its layers inline as
  drafted). DIALS5's receipt was amended in place in
  this window (its §5 records Bundle v5 skipped on
  its condition); the addendum the v2.8 pass folded
  stands, and the amendment is accounted here — a
  unit disposition, no section owed.
- **Committed after the v2.9 census** — CLOSED in
  consolidation v3.0 (Lane D, Wave 21). The v2.9
  census was taken at commit 2b9f7a8: 143 committed
  receipts, all accounted for. MANUAL-CENSUS16
  joined the embodied consolidation receipts.
  Everything this entry named has landed and is
  folded in or accounted here: Lane B's WO-403
  (committed with its receipt, as §SYNDICATION,
  transcribed from its G4 draft and re-cut in this
  pass — Phase 4 stands complete); Lane C's U-043
  v1-entities hookup (U-043-HOOKUP, committed with
  its receipt — the §3 wiring executed as spec'd,
  the conversation opening in the loop on the
  shared gameBus; its G4 addendum draft rides
  under §THE WORD ON YOU, transcribed verbatim);
  and Lane A's DIALS6 (DIALOGUE_UI_DIALS sheeted —
  the bell this entry rung — as the marked
  consolidation addendum under §DIALS). Three
  receipts of the seven are accounted without a
  section: PRESSKIT2 (Lane A, Wave 20, Unit 2)
  drafted no G4 section — a docs deliverable whose
  documentation is the refreshed fact sheet
  (docs/press-kit/FACT-SHEET.md) and its receipt,
  per the PRESSKIT-TECH precedent; its standing
  numbers stand here so the kit's state is on the
  book: client code 27,379 lines with backend
  service code 9,570; the twin at six authored +
  74 derived = 80 zones covering 711 of 895
  places; the bundle line at the on-disk v4 truth
  (1,528 files, 113,673,749 B, build id
  skidz-bundle-v4-1df41524bbdc), explicitly
  awaiting the v5 refresh; the composed frame at
  1.546 ms best rain-pinned / 1.808 ms offline;
  the gate at 72/74 suites, 3,828/3,833 checks,
  replay scenarios 24/26, its two reds named
  (transit_live, the documented load flake;
  dial_sheet, the lag DIALS6 has since closed);
  and its "In fix now" line naming S4's two
  death-path defects, which §INTEGRATION
  VERIFICATION carries. That paragraph is a snapshot
  of the kit at 2b9f7a8 and is left as written. Read
  2026-12-06, the same book says: `client/js` is
  56,144 lines across 105 files (`wc -l`), `backend/src`
  still 9,570; six authored + 73 derived = 79 zones,
  covering 711 of the 895 anchor places — 711 reproduced
  from the shipped geometry by `tools/measure_zone_coverage.mjs`,
  exit 0 — in a world whose shipped place list has since
  grown to 907; the bundle at v20 (875 content files,
  381.2 MB, skidz-bundle-v20-d54b7f42fd), assembled in
  the release-candidate tree, superseding the v4 line and
  the awaited v5; and the gate at 335 suites, 326 exit 0,
  at least 10,974 checks, its one red named (rickshaw_robbery
  35/51, the cab-return leg stopping 136.45 px short). SESSION-ONE (Lane D, Wave
  20, Unit 2) drafted no G4 section — a docs
  deliverable of the SESSION-ZERO class; its
  documentation is its skip receipt: bundle v5
  had not landed, so Session One was not run and
  the exit sheet was not touched. DIALS7-ITCHZIP5
  (Lane A, Wave 22) drafted no G4 section — a
  combined conditional receipt of the same class;
  its record stands here: both its conditions
  unmet at its wave (the `federation` door key not
  in HEAD; the bundle still v4), both units
  skipped without waiting, the stale jam-era itch
  zip named as not the current build and not to
  be uploaded as it. Two items this entry named
  have NOT landed as receipts: the S4
  micro-stream's receipt (its code has landed —
  §INTEGRATION VERIFICATION carries the rider) and
  the federation door wiring (FEDERATION_DIALS
  still waits at the credits door under `federation`;
  DIALS7 confirms the key has not landed). Both
  are carried into the new tail below, named
  again, not chased.
- **Committed after the v3.0 census** — CLOSED in
  consolidation v3.1 (Lane D, Wave 22). The v3.0 census
  was taken at commit a7c779d: 150 committed receipts,
  all accounted for. MANUAL-CENSUS17 joined the embodied
  consolidation receipts. Everything this entry named
  has landed and is folded in: the S4 micro-stream's
  receipt (INTEGRATION-S4 — §INTEGRATION VERIFICATION
  takes its FINAL shape from it in this pass: the pack
  table transcribed verbatim at 10/10, f3 and f4 closed
  with their mechanisms, three runs cited; its G4 lines
  ride as the fourth addendum under §INTEGRATION,
  re-cut at fold-in, closing the disagreement the
  INTEGRATION-S3 addendum left open); the federation
  door wiring (DOOR5 — FEDERATION_DIALS wired as
  `federation`, credits 67/67, the door's missing list
  EMPTY; its draft rides as the addendum under §THE
  DOOR, transcribed verbatim) and the closure flip that
  waited on it (DIALS7 — EXPECTED_MISSING [], door 40,
  Addendum v8 stating FULL CLOSURE, the checker at
  128/128 with zero named gaps; it rides as the marked
  consolidation addendum under §DIALS); and Bundle v5
  (BUNDLE-REFRESH5 — the integrated bundle,
  skidz-bundle-v5-0ef791dc614e, 229 files /
  47,189,949 B, the Edge profiles excluded by rule;
  its draft rides as the addendum under §BUNDLE,
  transcribed verbatim). Landed beside them and folded
  in the same pass: Lane C's U-046 (as §THE ROSTER,
  transcribed verbatim — its layers inline as drafted),
  the coordinator stream's INTEGRATION-S5 (its §THE BOX
  draft rides as the addendum under §THE BOX,
  transcribed verbatim — the U-045 box's host glue the
  v3.0 tail named is BUILT: UI.setDialogueView is
  subscribed to the dialogue-node records and the box's
  choice handler is routed to Entities.dialogueChoose;
  its new suite dialogue_box_loop_test is unlisted in
  the regression manifest at this census, the guard's
  designed posture), and Lane B's Wave 13 DEPLOY-PATH
  (as §THE DEPLOY PATH, transcribed verbatim — its
  layers in bold-marker form as drafted). Two receipts
  of the ten are accounted without a section:
  ITCH-ZIP5 (Lane A, Wave 23, Unit 2) drafted no G4
  section — the itch package of the same v5 tree, of
  the BUNDLE class; its documentation is the receipt,
  and its standing facts stand here: ~/workspace/
  skidz-upload/skidz-current.zip replaced at 27,383,006
  bytes, sha256 090ca002519a0fa47c49b446a86d57bcf47f67fb
  96ce64d09f31a9970a803f1c, index.html at the zip root,
  zero *.sig and zero .edge-v1-* entries, the zipped
  manifest reading Build-Id skidz-bundle-v5-0ef791dc614e;
  the upload itself remains the principal's browser
  step (the Turnstile gate). SESSION-ONE-W21 (Lane D,
  Wave 21, Unit 2) drafted no G4 section — a docs
  deliverable of the SESSION-ZERO class; its
  documentation is its skip receipt (bundle v5 had not
  landed at its wave, so Session One was not run and
  the exit sheet was not touched), superseding the Wave
  20 skip by reference; the run itself is this wave's
  Unit 2 and is named in the new tail. One item this
  entry named has still NOT landed: the reputation/
  vouch effect's consumer (a governor-transition unit,
  named in U-043-HOOKUP §4 and again in INTEGRATION-S5
  §3 — the effect rides the chose/ended bus records as
  data, never executed). It is carried into the new
  tail below, named again, not chased. The profiles
  the §BUNDLE addendum names have since been
  quarantined out of the source tree (queue commit
  d157d9c, gitignore added) — the exclusion is now the
  tree's own state, recorded here because no receipt
  carries it.
- **Committed after the v3.1 census** — the v3.1
  census was taken at commit b953ece: 160 committed
  receipts, all accounted for. Named here so the tail
  stays honest: this wave's own Unit 2 (SESSION-ONE —
  the playtest kit's procedure run against bundle v5,
  findings at docs/playtest-kit/SESSION-ONE-FINDINGS.md
  and the dated re-score on docs/PHASE0-EXIT-STATUS.md;
  its receipt, receipts/SESSION-ONE-W22-laneD.md,
  supersedes the W21 skip by reference) and Unit 3
  (REGRESSION-REFRESH5 — the regression manifest
  refresh listing dialogue_test, dialogue_ui_test,
  dialogue_loop_test, rides_test,
  wo401_operator_kit_test, wo402_federation_test and
  wo403_syndication_test, with the full gate's standing
  in its receipt) land after this census by
  construction; INTEGRATION-S5's new suite
  (dialogue_box_loop_test) is likewise unlisted in the
  manifest at this census and is named for the same
  refresh's delta check; the reputation/vouch effect's
  consumer (a governor-transition unit) remains
  unbuilt, named in INTEGRATION-S5 §3, not chased;
  U-047 (rides physics — input.js + v1-rides.js against
  the U-046 roster) is the next package unit, unbuilt;
  and this census's own receipt (MANUAL-CENSUS18),
  embodied by construction. Whatever else lands after
  this census is named here so the tail stays honest.
- **DEPOT-SWAP** (receipts/DEPOT-SWAP-laneD.md, Lane D) —
  NOT a gap: its receipt states the manual section is
  unaffected and points at the §JOBS depot paragraph
  (WO-007), which is included above; the swap proof shows
  the behaviour the paragraph describes does not change.
- **U-014** (receipts/U-014-laneC.md, Lane C) — NOT a gap:
  covered by §HAUNTING per its own receipt (see the note
  under §HAUNTING above).
- **Structure** — CLOSED in full in consolidation v1.6
  (Lane D, Wave 6); the v1.4 version of this entry closed
  it with one exception and one named remainder, and the
  remainder has now landed. The Law of Root re-cut
  (how-to + why + ELI25 per system) stands for every Part
  V section: the seven of v1.2 (§SLEEP, §SLEEP-CHANCE,
  §SAVES, §FULL-LIFE, §PERFORMANCE, and the §WEATHER +
  CLOCK and §CREDITS addenda), §OFFLINE WEATHER (already
  shaped inline in its v1 draft), the v1.3 consolidation
  drafts (written in the shape: §ADAPTER, §GOVERNOR
  ONLINE, §BUNDLE, §ART PASS, the §DIALS addendum), the
  fifteen re-cut in v1.4 (§STATUS, §RESPECT, §JOBS,
  §THE DEPOT, §HAUNTING, §SURVIVAL, §WEATHER + CLOCK,
  §TRANSIT, §THE EXCHANGE, §THE BUFF, §DAWN SETTLEMENT,
  §THE BOOKS, §CREDITS, §TELEMETRY, §ACCESSIBILITY — main
  sections where a section carries addenda), the §TRANSIT
  addenda added in v1.5 (written in the shape), and the
  final set re-cut in v1.6: the four v1.3 verbatim
  transcriptions (§CORNERS, §ZONE STATUS, §WHO STANDS
  WHERE, §ENCOUNTERS), the v1.5 transcription (§THE
  SHIPPED HAUNTS), and the §JOBS, §TRANSIT and
  §ACCESSIBILITY addenda. Fact preservation was checked
  programmatically at each pass (shape markers + fact
  tokens per section, whitespace-normalized): all kept.
  THE ONE EXCEPTION, standing by design: §DIALS is
  WO-X01's verbatim pointer, excepted with the reason
  recorded in the section — the sheet it points at is the
  single source, and re-cutting the pointer would
  duplicate or replace it. What remains in GAPS is not
  structure: WO-X03 (no section by design), the two
  pointers (DEPOT-SWAP, U-014), and the live tail of
  receipts newer than the latest census. (v1.7 rider: of
  the four sections transcribed in v1.7, three carry the
  shape inline as drafted; §ZONE UI does not and is named
  in the v1.7 tail entry as the next pass's re-cut — the
  standing exception list is §DIALS by design, §ZONE UI
  by draft.) (v1.8 rider: §ZONE UI is re-cut — the why
  stood in its receipt's body all along (the plate only
  reads the feed's record; one derivation home, so the
  surfaces cannot drift; never colour alone, per
  §ACCESSIBILITY) — and fact preservation against the
  v1.7 transcription is checked in receipts/
  MANUAL-CENSUS5-laneD.md. The standing exception list
  is §DIALS by design, alone. Of the sections
  transcribed in v1.8, §DAY, §STALE WEATHER, §NOTES and
  §MANUALS IN-WORLD carry the shape inline as drafted,
  as do the §THE DEPOT and §DAWN SETTLEMENT addenda;
  three stand in draft shape because their receipts'
  drafts carry no Root markers: §THE PEOPLE, §MERCH
  ZONES and §THE TWO MAPS. Those three are the next
  re-cut list, on the same precedent.) (v1.9 rider:
  the §THE TWO MAPS playable-frame caution the v1.8
  rider carried is lifted — ZONE-FRAME landed and its
  resolution stands in that section. Of the sections
  transcribed in v1.9, §PERSISTENT CLOCK and §OFFLINE
  CHAIN carry the shape inline as drafted, as do the
  §FULL-LIFE and §BUNDLE addenda; the §PERFORMANCE
  addendum is a consolidation draft written in the
  shape. §PAPERS' source draft carries no Root
  markers, so §PAPERS stands in draft shape and joins
  the re-cut list: §THE PEOPLE, §MERCH ZONES, §THE TWO
  MAPS, §PAPERS.) (v2.0 rider: the re-cut list is
  CLOSED — §THE PEOPLE, §MERCH ZONES, §THE TWO MAPS
  and §PAPERS are re-cut into how-to + why + ELI25,
  and the two v2.0 transcriptions whose drafts carried
  no markers (§TINA'S ROUND, §RAIN ON THE BLOCK) are
  re-cut at fold-in, in the same pass; §WALLS and
  §COGNITION carry the shape as drafted. Fact
  preservation was checked programmatically (fact
  tokens per section, whitespace-normalized): all kept,
  token sets and counts in receipts/MANUAL-CENSUS7-
  laneD.md. Every Part V system section now stands in
  Law of Root shape; the standing exception list is
  §DIALS by design, alone.) (v2.1 rider: the three
  sections folded in v2.1 stand in the shape — §SPEND
  carries its layers inline, as drafted; §FRIDAY NIGHT
  KIDS and §THE BOOKS OF THE BLOCK, whose drafts
  carried no markers, are re-cut at fold-in on the
  v2.0 precedent, fact preservation checked
  programmatically (receipts/MANUAL-CENSUS8-laneD.md).
  The §DIALS addendum under the pointer is brought to
  its receipt's final state (33 registries, door gap
  11) — the pointer itself is untouched, as designed.)
  (v2.2 rider: §THE ASK, whose source draft carried no
  Root markers, is re-cut at fold-in on the v2.0/v2.1
  precedent, fact preservation checked programmatically
  (receipts/MANUAL-CENSUS9-laneD.md). The §BUNDLE and
  §PERFORMANCE addenda added in v2.2 ride inside
  sections already in the shape. The standing exception
  list is §DIALS by design, alone.) (v2.3 rider: of the
  sections folded in v2.3, §MAP RENDER carries the
  shape as drafted and §RESOLUTION — whose source draft
  carried no Root markers — is re-cut at fold-in on the
  v2.0–v2.2 precedent, fact preservation checked
  programmatically (receipts/MANUAL-CENSUS10-laneD.md);
  §THE LEDGER OF THINGS YOU OWN and §DRESSED FOR THE
  HAUNTING carry their layers inline, as drafted; the
  PERF4 addendum added in v2.3 rides inside a section
  already in the shape. The standing exception list is
  §DIALS by design, alone.) (v2.4 rider: of the
  sections folded in v2.4, §THE BRIDGE FARE carries
  its layers inline, as drafted; §THE REST OF THE
  BLOCK and §THE CENSUS are consolidation sections
  written in the shape at fold-in, their source
  receipts having drafted none — on the v1.3 precedent
  (the consolidation drafts written in the shape) —
  with fact preservation checked programmatically
  against the receipts' facts
  (receipts/MANUAL-CENSUS11-laneD.md). The PERF5
  addendum added in v2.4 rides inside a section
  already in the shape. The standing exception list
  is §DIALS by design, alone.) (v2.5 rider: the two
  sections folded in v2.5 stand in the shape —
  §THE DOOR and §MERCH DIALS, whose source drafts
  carried no Root markers, are re-cut at fold-in on
  the v2.0–v2.2 precedent, fact preservation checked
  programmatically (receipts/MANUAL-CENSUS12-
  laneD.md); the DOOR2 follow-through addendum and
  the BUNDLE-REFRESH4 addendum added in v2.5 ride
  inside sections already in the shape. The standing
  exception list is §DIALS by design, alone.)
  (v2.6 rider: of the four sections folded in v2.6,
  §THE ZONE, OCCUPIED and §THE TRAIN VENDOR carry
  their layers inline, as drafted; §THE TAX and
  §TWO FEEDERS — whose source drafts carried no Root
  markers (a markerless draft; a single prose
  statement) — are re-cut at fold-in on the
  v2.0–v2.2 precedent, fact preservation checked
  programmatically (receipts/MANUAL-CENSUS13-
  laneD.md). The DOOR3, DIALS3 and DIALS4 addenda
  added in v2.6 ride inside §THE DOOR, already in
  the shape, and the DIALS4 addendum under §DIALS
  is a consolidation draft written in the shape.
  The standing exception list is §DIALS by design,
  alone.) (v2.7 rider: of the three sections folded
  in v2.7, §DUG WHILE YOU WERE GONE carries the Law
  of Root shape in bold-marker form, as drafted;
  §BLOCK PARTY NIGHTS and §GIVING THINGS AWAY —
  whose source drafts carried no Root markers — are
  re-cut at fold-in on the v2.0–v2.2 precedent, fact
  preservation checked programmatically
  (receipts/MANUAL-CENSUS14-laneD.md). The standing
  exception list is §DIALS by design, alone.)
  (v2.8 rider: of the five sections folded in v2.8,
  §INTEGRATION and its INTEGRATION-S2 addendum,
  §TALKING ON THE BLOCK and §REGISTERS carry their
  layers inline, as drafted; §THE OPERATOR — whose
  source draft carried no Root markers — is re-cut
  at fold-in on the v2.0–v2.2 precedent;
  §INTEGRATION VERIFICATION is a consolidation
  section written in the shape at fold-in, on the
  v2.4 precedent, fact preservation checked
  programmatically against its receipt
  (receipts/MANUAL-CENSUS15-laneD.md). The DOOR4
  addendum added in v2.8 rides inside §THE DOOR,
  already in the shape; the DIALS5 addendum under
  §DIALS is a marked consolidation addendum written
  in the shape. The standing exception list is
  §DIALS by design, alone.) (v2.9 rider: of the
  sections folded in v2.9, §THE WORD ON YOU,
  §WHERE YOU'RE STANDING and §THE BOX carry their
  layers inline, as drafted; §TRAVELLING — whose
  source draft carried no Root markers — is re-cut
  at fold-in on the v2.0–v2.2 precedent, as is the
  INTEGRATION-S3 addendum under §INTEGRATION, whose
  source is three G4 lines; §INTEGRATION
  VERIFICATION, a consolidation section, is brought
  to its final shape in this pass, fact preservation
  checked programmatically (receipts/MANUAL-
  CENSUS16-laneD.md). The standing exception list
  is §DIALS by design, alone.) (v3.0 rider: of the
  sections folded in v3.0, §SYNDICATION — whose
  source draft carried no Root markers — is re-cut
  at fold-in on the v2.0–v2.2 precedent, as
  §TRAVELLING was in v2.9; the U-043-HOOKUP
  addendum under §THE WORD ON YOU carries its
  layers inline, as drafted; the DIALS6 addendum
  under §DIALS is a marked consolidation addendum
  written in the shape. §INTEGRATION VERIFICATION
  gains a rider only — its final shape is expressly
  NOT taken in this pass, because the S4 receipt it
  must be taken from has not landed; the section's
  standing 8/10 shape is unchanged. Fact
  preservation checked programmatically
  (receipts/MANUAL-CENSUS17-laneD.md). The standing
  exception list is §DIALS by design, alone.)
  (v3.1 rider: of the sections and addenda folded in
  v3.1, §THE DEPLOY PATH carries the root shape as
  drafted and §THE ROSTER its layers inline, as
  drafted; the INTEGRATION-S4 addendum under
  §INTEGRATION is re-cut at fold-in and the DIALS7
  addendum under §DIALS is a marked consolidation
  addendum, both in the root shape; the
  INTEGRATION-S5 addendum under §THE BOX carries its
  layers inline, as drafted; the DOOR5 and
  BUNDLE-REFRESH5 addenda ride inside sections
  already in the shape; §INTEGRATION VERIFICATION, a
  consolidation section, takes its final shape in
  this pass — S4's pack table verbatim at 10/10 —
  fact preservation checked programmatically
  (receipts/MANUAL-CENSUS18-laneD.md). The standing
  exception list is §DIALS by design, alone.)
- **Uncommitted receipts** — none at v3.1 either: no
  receipt files sit uncommitted in the working tree
  at this census (160 receipt files on disk, 160
  committed). The uncommitted files in the tree
  (Rust tooling edits under tools/rust/, an
  operator-kit cache directory) are code and caches,
  not receipts. The in-flight work named in the tail
  entry (this wave's Session One run and manifest
  refresh) writes its receipts after this census by
  construction.
  (At v1 this entry named
  receipts/GAP-FIXES-laneB.md; it has since been committed
  and its section is §ADAPTER above.)

---

*Manual ends. The game is cute, the game is shitty, the game
works — and where it doesn't, this register says so.*
