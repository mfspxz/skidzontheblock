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
