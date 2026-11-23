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

*Manual ends. The game is cute, the game is shitty, the game
works — and where it doesn't, this register says so.*
