# FACT SHEET — SKIDZ ON THE BLOCK (WO-X07 press kit)

Status: DRAFT ONLY. Not published; the ship is the
principal's gate. Facts verified against the current build
(technical numbers refreshed 2026-11-23, Lane A Wave 20,
at HEAD 2b9f7a8; the bundle line awaits the v5 refresh —
see below).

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

- Vanilla JavaScript for the game: `client/js` is 56,144 lines
  across 105 files (`wc -l`, 2026-12-06), no framework and no
  bundler step in the game path. Beside it, not inside it:
  9,570 lines of backend service code (`backend/src`) and the
  C2 deck's Next.js static export (`client/_next`), which is
  built — the game is not.
- The twin: OpenStreetMap compiled offline. The running frame
  is 220,589 × 181,675 px at 32 px per metre (6,893 × 5,677 m),
  computed from `client/js/map.js:60-77` over the datum in
  `client/js/dtes-places.js`; over an extract of 2,157 building
  footprints and 907 real places (counted 2026-12-06). The
  shipped zone record `client/data/corners.json` carries six
  authored corner zones at Main & Hastings plus 73 the compiler
  derived from the real place data — 79 zones, not the 80 older
  lines say; one derived face merged in the 32 px/m conversion
  (receipts/WORLD-SCALE.md). Coverage re-derived from the shipped
  geometry on 2026-12-06 by `tools/measure_zone_coverage.mjs`
  (exit 0): **711 of the 895 places in its own anchor file stand
  in a zone** — 9 inside the authored set pieces, 702 inside the
  derived rects — with 184 named as open street, each with its
  reason, and 711 + 184 = 895 exact. One honest seam remains:
  895 is the anchor file the record was compiled from, and the
  game now ships 907 places, so the record covers 711 of a
  907-place world; the 12 extra are the places the frame
  conversion added after the last corner compile.
- The offline bundle: **875 content files, 381.2 MB**, build id
  `skidz-bundle-v20-d54b7f42fd`, assembled 2026-12-06 by
  `tools/freeze.mjs --version 20` and inventory-verified by
  construction (the manifest derives its sha from the sorted
  path+sha256 list of exactly those files). Measured in the
  release-candidate tree, not this one: this repo commits no
  `dist/`, so the figures above are quotable here but not
  re-runnable from a clone of it. The earlier v4 line
  (1,528 files / 113.7 MB) described a pre-integration bundle
  and is superseded.
- Test surface, same sweep: 335 suites, 326 exit 0, at least
  10,974 checks (receipts/GATE-SWEEP-2026-12-06.md in the RC
  tree). One suite is still red and says so: `rickshaw_robbery`
  35/51 — the cab-return walk leg stops 136.45 px short of its
  target and the failure is tolerance-independent.
- Frame cost, measured headless (JavaScript-side, no
  raster): a composed play frame — population, transit,
  weather, survival, the zone plate, all live — runs
  1.546 ms best in rain (1.808 ms on the offline model)
  against a 16.7 ms frame budget. The map layer at
  Main & Hastings draws in 396 canvas operations, down
  from 5,622.
- Every system ships with a headless test suite; a
  regression harness runs all 74 suites as one gate —
  latest full run 72 of 74 green (3,828 of 3,833
  checks), the two reds a documented load flake and
  the dial sheet lagging two registries landed the
  same day. Every deliverable is Ed25519-signed into
  the estate's proof-ledger manifest.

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
transitions against it. The VanCan depot economics and
the Noter-envelope sync are wired into the shipped
loop: work settles through the real depot ledger, and
every standing change rides a signed envelope to the
live service.

## State of the build

Playable now, in the shipped loop: the block, the
hustle, the dialogue, the buses, the paint, the paper,
death and haunting, offline — and, wired in by the
integration pass, the governor and status ladder behind
the HUD, errands/trike/depot work, the dealt-night
sleep system, survival, dawn settlement, zone
encounters, and a standing population across all 80
zones. In fix now: two death-path defects the
integration acceptance pack caught after wiring (a
silent purse zeroing on one death path; the haunt
pointer not drawn) — a dedicated micro-stream owns
them, and the pack re-runs when it lands.
Gates held for the principal: publication, and the live
TransLink key.

By Zachary Cameron. Imprint: skidZontheblock.
Data: OpenStreetMap contributors (ODbL), Open-Meteo,
TransLink GTFS-RT.
