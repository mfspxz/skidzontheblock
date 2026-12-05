# F02 — Persistent Real Clock

> Comparative draft: ai-router call requested
> `nim/nvidia/nemotron-3-ultra-550b-a55b`; actually answered by
> **poolside/laguna-xs-2.1** (router failover substitution,
> recorded honestly). Draft mined for usable points (EVE's
> persistence, energy-timer failure mode); its generic MMO filler
> discarded. This dossier is the synthesis, not raw model output.

## What it is

The world clock **is** America/Vancouver time (DESIGN-SPEC §2.5,
RFC decision D2). No compressed day cycle, no fast-forward, no
sleep-to-skip: 1 real second = 1 game second, forever, for every
player. Shops open on real hours (KIMI scope: "day business is
real"), the Night Presses In scales hazard from 22:00, peaks
03:00–04:00, breaks 07:00 (§3.5), and the N19 NightBus's real
schedule defines safe movement at night. Time is not a backdrop —
in a 1:1 world where crossing the box on foot takes ~25 real
minutes (§3.4), the clock is the economy's heartbeat: it prices
transit, gates jobs, and decides whether sleeping rough is a plan
or a mistake. Cute: the game keeps Vancouver's hours like the
corner does. Shitty: if it's 3 a.m. and raining, the game says
so and doesn't care about your feelings. Working: one `Date`
source, one timezone, zero drift mechanics to exploit or break.

## Done right

- **Animal Crossing (GameCube onward):** the real clock as a
  gentle contract — shops keep hours, villagers sleep, events
  land on real holidays. It proved mainstream players accept real
  time when the world *acknowledges* it honestly and every hour
  has its own texture. Our version is the same contract with
  DTES stakes instead of turnips.
- **EVE Online:** the persistent universe never pauses; time
  passing is content (markets move, wars resolve). Lesson: a
  world that keeps its own time earns player planning — people
  schedule around the N19 the way EVE players schedule around
  fleet ops.
- **Boktai (2003):** a real sunlight sensor drove the game —
  real-world conditions as input, decades before "live data" was
  a pitch. Proof the gimmick is a mechanic when the system is
  built around it end-to-end.
- **Escape Velocity Nova (golden standard):** time as cost.
  Delivery missions carry real deadlines; every jump burns days
  against the clock while prices and story bits move. Time
  pressure in Nova is never a loading bar — it's arithmetic the
  player does with dread. Our clock does the same at street
  scale: fare money vs. a 25-minute walk vs. the 22:00 hazard
  ramp is a Nova jump calculation wearing a hoodie.

## Done wrong

- **Mobile energy timers (the freemium standard):** real time
  weaponised as a paywall — wait 4 hours or pay. The failure mode
  is precise: **time as extortion**. Our invariant (never sell
  power; RFC-001 C2) plus a clock that gates nothing behind money
  is the refusal, in writing.
- **Time-travel cheating in Animal Crossing's own community**
  (and every real-clock game since): the moment rewards key off
  the *device* clock, players set the clock. Failure mode:
  **trusting the client**. Our governor doctrine (DESIGN-SPEC
  §6.3) exists for this: value-bearing transitions verify
  server-side from receipts, never from client claims — a faked
  clock can change your light, not your ledger.
- **Rust/DayZ-style real-time decay without protection:** log off,
  lose everything to a timer. Punishes having a life. Our
  sleep-and-get-dug is the deliberate inversion: logging off has
  *bounded, knowable* risk (10–90% of carried cash, dial-set;
  the locker is never touched), stated up front like a price tag.
- **Compressed cycles pretending to be real:** games that claim
  "live" worlds on a 10-minute day teach players to ignore the
  clock entirely. Failure mode: **the clock as wallpaper** — the
  exact thing D2 was decided against.

## The golden standard

- **Hotline Miami — respect the player's minute absolutely.**
  HM's whole feel is zero waiting: death → restart in under a
  second, no menus between intent and action. A real-clock game
  survives on the same rule inverted: since we *can't* compress
  time, we must never waste it — every real minute on the block
  contains a decision (hustle, shelter, ride, deal, dig). Waiting
  for a bus is gameplay only because the corner is alive around
  you; the moment a player is staring at a timer, we've failed
  HM's test.
- **EV Nova — deadlines are content, not gates.** Nova's mission
  bits fire on date conditions; the calendar *generates* story.
  Ours: schedules (shop hours, SRO cast rotations, bar crowds,
  NightBus windows) are data tables keyed to the real clock, so
  content authors write "at 02:00 the benches change" the way
  Nova authors wrote a mission bit.
- **EV Nova — one clock, everywhere.** Nova's date is a single
  source every system reads. Ours: `ref-time-oracle` discipline —
  one Vancouver-time source module; NPC routines, weather sync,
  transit, and hazard curves all read it; nothing keeps a private
  timer.
- **Hotline Miami — state is always legible.** The player always
  knows what time it is in the fiction: light, crowd density,
  who's awake. The HUD clock plus world state must agree at a
  glance.

## Suite it proves (or breaks)

**ref-time-oracle** — the estate organelle the DESIGN-SPEC (§6)
names for "world clock discipline" — and behind it the estate's
save/sync contracts (WO-05). Every other suite in the game
(routines, transit, weather, federation sync, haunting
timestamps) inherits this clock; if the oracle's discipline is
soft — drift, per-system timers, client-trusted timestamps — the
corruption propagates into receipts, bloodstain replays, and
federation version vectors simultaneously. F02 is the load-
bearing proof that the estate can keep one honest time across a
shipped product. Break mode: a single value-bearing transition
accepted on a client-claimed timestamp.

## Implementation plan

Units: **U-016** (persistent clock), **U-019** (time-weather
synchronization), saves/contracts **U-021..U-025** (WO-05).

1. `client/js/systems/day.js` (jam stub → real): single
   `now()` source — `Intl` with `timeZone: 'America/Vancouver'`;
   exports Vancouver hour/minute/day-phase; no other module
   calls `Date` for game logic (grep-enforced).
2. `client/js/config.js`: schedule tables as data (shop hours,
   hazard ramp 22:00→03:00–04:00 peak→07:00 break, NightBus
   windows) — dials, not constants buried in systems.
3. `client/js/main.js`: the fixed-step loop reads the oracle
   once per frame and passes `game.hour` down (already the
   shape: `Map.update?.(dt, Player, game.hour)`); state machine
   never advances time artificially.
4. Consumers key off the oracle: NPC routines (U-031/U-032),
   weather sync (U-019), transit (F04) — each reads, none owns.
5. Persistence (WO-05): saves store wall-clock timestamps;
   offline elapsed time resolves on load through the
   sleep-and-get-dug rules — bounded, dialled, receipted —
   never a decay surprise.
6. Anti-cheat posture: client clock drives presentation only;
   any transition that moves value waits for governor
   verification from receipts (§6.3), so a spoofed clock buys
   cosmetics of light, not money.

Acceptance test: the U-016 test — load the game, verify the
displayed clock matches America/Vancouver system time, play
(simulated via boot harness + a mocked `Date` offset) and
confirm no compression ever occurs (game hour advances exactly
with wall time), and shop/hazard state flips at the configured
real hours; `node tools/boot_test.mjs` stays green throughout.
