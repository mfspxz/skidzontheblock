# Production-package digest (grounding for generation calls)

SkidZ on the Block: a living-neighborhood simulation of Vancouver's
DTES in the browser (Canvas 2D, vanilla JS modules, itch.io HTML5).
The game is a simulation of a real neighborhood, not objects on a
background map: geography drives movement/placement, time drives
schedules, NPCs have identities/routines/relationships, vehicles have
distinct behaviors, missions emerge from systems.

INVARIANTS (non-negotiable): persistent real Vancouver time (no
compressed day cycle); never sell power — cosmetics + convenience
only; offline-first, the offline bundle is the print run; everything
published is Ed25519-signed; no crypto on storefront surfaces; player
data minimal + local-first; spray paint = stroke data on registered
surfaces, never image uploads; external reads on player events only,
never polling; every external API has cache, timeout, attribution,
offline fallback.

GROUND TRUTH (done — build on it, never re-plan as new):
- data/world.json compiled from real OpenStreetMap at 8 px/metre:
  world 21,537x7,563 px (2,692x945 m), 2,157 buildings, 2,490 roads
  (100 alleys), 1,489 POIs, 4,647 registered surfaces
  (surf-b<building>, surf-r<road>), data/collision.bin = 1 m grid,
  buildings solid, alleys walkable. ODbL attribution ships in-game.
- data/corners.json: 6 zones at Main & Hastings — merch blankets
  (south side Hastings Main→alley, east side Main→Pender), Native
  Block (north side), benches/dealers (south), Carnegie SW, NW
  corner (no hangout crowd; smoke vendors + Owl Drugs pharmacy 26 m).
- client/ = imported jam-era baseline. Real modules: map.js,
  minigames-extra.js, ui.js, systems/economy.js, input.js,
  systems/dialogue.js, player.js, assets.js, main.js, config.js.
  Comment-only stubs to fill: audio.js, npc.js, juice.js, minigames.js,
  select.js, systems/day.js, systems/stealth.js, systems/trust.js.
- Viewport 960x540 at 8 px/m sees 120x67.5 m — the map needs spatial
  chunks, never one giant canvas.
- SRO/nightlife: verified OSM venues (Funky Winker Beans, Metropole,
  Lamplighter, Greta YVR, The West Pub, Carnegie CC, 30+ SRO hotels);
  merge gated on owner approval — plan the system, not the merge.

V1 SCOPE ESSENTIALS: rides roster (wheelchair, e-wheelchair, mobility
scooter, scooters, BMX, bicycle, e-bike, skateboard, e-skate, crutches,
skate-towed-by-dog, rollerblades; transit = buses + SkyTrain via the
live GTFS-RT repeater, never faked); traffic fleet with distinct
behaviors (yellow/orange/black cabs, Cybertrucks, UPS/FedEx/Amazon/
Canada Post, MOTUS pedicabs, white vans, spray-painted box trucks;
rush-hour + weather effects); service vehicles with separate logic
(cop patrols/packs/chase→jail incl. padiwagons — ALL cops are literal
big fat anthropomorphic pigs, glamorous/femme/drag, competent;
ambulances stop for ODing people; fire trucks return to base;
white City trucks confiscate merch); people generator (vendors,
dealers, crowds on Hastings + merch block, uni kids at bars, SRO
rotating casts); status ladder T0 Green → T4 Block Royalty with
opposed faction respect (DEALERS/OUTREACH/SECURITY/LAW); sleep-and-
get-dug (log-off = sleep in place, lose 10–90% carried cash, locker
never touched); death tithe + bloodstains as hash-sealed input-log
replays; papers + newspaper boxes (The Cute City RAG is the owner's
paper; anyone can publish their own paper into boxes); mandatory
secret ending (Fairy Phone chain, hidden social-network reveal) —
a release without it is a PREVIEW, not V1; writing = maximum jank,
belligerent, contradictory politics; live weather via Open-Meteo
with offline fallback; TransLink GTFS static + GTFS-RT via repeater
only with key, never faked.

STRUCTURE (fixed by the integration owner): 30 work orders in 6 waves.
Wave 1 Playable real map: WO-01 world data pipeline/chunking, WO-02
rendering/camera, WO-03 movement+collision, WO-04 persistent clock+
weather, WO-05 event bus + save contracts.
Wave 2 The corner: WO-06 corner zones runtime, WO-07 NPC identities+
routines, WO-08 economy/merch/vendors, WO-09 dialogue, WO-10 rides.
Wave 3 Street life: WO-11 traffic fleet, WO-12 service vehicles,
WO-13 transit, WO-14 spray system, WO-15 SRO interiors/nightlife.
Wave 4 Game loop: WO-16 status ladder/factions, WO-17 sleep-and-dug+
permadeath/bloodstains, WO-18 night danger curve, WO-19 minigames,
WO-20 audio+voice.
Wave 5 The press: WO-21 papers/boxes/RAG, WO-22 organelle tie-ins
(Noter notebook, VanCan depot job), WO-23 shop (cosmetics+locker
slots), WO-24 secret ending, WO-25 haunting/async traces.
Wave 6 Ship: WO-26 mobile/performance, WO-27 itch package+attribution,
WO-28 test harness, WO-29 federation envelopes/offline sync,
WO-30 final QA + SupDox manual + release.
