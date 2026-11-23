# FACT SHEET — SKIDZ ON THE BLOCK (WO-X07 press kit)

Status: DRAFT ONLY. Not published; the ship is the
principal's gate. Facts verified against the current build
(refreshed WO-011 offline bundle, 2026-11-23).

## What it is

A 16-bit top-down survival game set in a 1:1 digital twin
of Vancouver's Downtown Eastside, running at real
Vancouver time. You are broke on the block: hustle the
merch market, check every bag, talk carefully, ride real
buses, spray the walls — and when you die, the character
is gone for good while your reputation, outfits, and
locker persist, and your death stays in the world as a
replayable stain. Design pillars, in the principal's
frame: Dark Souls (multiplayer-as-haunting), GTA 2
(top-down city, factions), Realm of the Mad God
(permadeath that still pays), Vampire Survivors (the
night escalates to a pre-dawn peak).

## The build, in numbers

- Vanilla JavaScript, no framework, no build step:
  24,026 lines of client code.
- The twin: OpenStreetMap compiled offline — a
  21,537 × 7,563 px world at 8 px per metre, 2,157
  building footprints, 895 real places, the six corners
  of Main & Hastings modelled as zones.
- The offline bundle: 1,524 files, 113,397,024 bytes
  (~113 MB, mostly audio and art), inventory-verified
  byte-for-byte against the source tree. Build id:
  skidz-bundle-v3-8ae4ec15a878.
- Frame cost, measured headless (JavaScript-side, no
  raster): a composed play frame — population, transit,
  weather, survival, the zone plate, all live — runs
  1.241 ms best (1.770 ms in rain) against a 16.7 ms
  frame budget. The map layer at Main & Hastings draws
  in 396 canvas operations, down from 5,622.
- Every system ships with a headless test suite; a
  regression harness runs all 63 suites as one gate.
  Every deliverable is Ed25519-signed into the estate's
  proof-ledger manifest.

## The offline guarantee

The game is the print run: fully playable with the
network dead. Exactly two features use a connection when
one exists — live weather (Open-Meteo) and live transit
(TransLink GTFS-RT) — and both fall back to labelled
stand-ins the moment the network drops. Cached weather is
served with its true age printed on it. No accounts, no
analytics, no behavioural harvesting: the only telemetry
is the player's own receipts, on the player's machine,
exportable by the player as a file.

## Chance, dealt not diced

The game's law of chance: randomness deals the situation
before you commit — tonight's roster, routes, weather —
and outcomes then emerge from simulation, never from a
flat percentage rolled after the fact. What's left to
chance is dealt from finite bags without replacement;
any number the game shows you is the true number; and
every loss arrives with its cause named — who, where,
which hour, what exposure. No casino dice wearing a
simulation's clothes.

## The estate

SkidZ is the Cute City estate's business card, built from
its own organelles. In the game today: the Cute City RAG
(issue #1, readable in-game) and the estate's TransLink
repeater feeding transit — labelled SIMULATED until the
principal sets the live key, proven to flip to LIVE
against the repeater's real contract. The governor
service that keeps the game's books online is live;
its client sync is deployed and settling real
transitions against it. Further tie-ins (the VanCan
depot economics, Noter envelopes) exist as built, tested
modules awaiting the integration pass — they are not
claimed as in-game until they are wired.

## State of the build

Playable now: the block, the hustle, the dialogue, the
buses, the paint, the paper, death and haunting, offline.
Built and tested, entering integration: the governor and
status ladder, errands/trike/depot work, the dealt-night
sleep system, survival, dawn settlement, zone encounters.
Gates held for the principal: publication, and the live
TransLink key.

By Zachary Cameron. Imprint: skidZontheblock.
Data: OpenStreetMap contributors (ODbL), Open-Meteo,
TransLink GTFS-RT.
