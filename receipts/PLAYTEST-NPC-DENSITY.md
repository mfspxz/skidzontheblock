# PLAYTEST-NPC-DENSITY — "barely any people; where my pigs / weapons / hoes / pedicabs at"

Zack, phone playtest of the live build (2026-11-24): the world feels
empty and four expected entity classes are not visibly present —
police, weapons, street NPCs, pedicabs. Diagnosed embodied per the
treatment standard: reproduce → smallest fix at the true location →
prove embodied. All numbers below are from the real boot path
(`client/js/main.js` pumped headless, DOM-stub idiom of
`tools/boot_test.mjs`), not module suites.

## Reproduction (HEAD 2c9d7be, before the fix)

Census probe: player teleported to spawn0 / Main & Hastings /
spawn1 / spawn2 at 08:00, 14:00, 18:00, 21:00, 00:30 Vancouver time,
240 frames pumped per sample. Full logs:
`~/workspace/skidz-npc-scratch/probe-before.log` / `probe-after.log`.

Three defects, one class of gap (the F-02 lesson: simulated ≠ seen):

### Defect A — the entities module's world was never drawn

`Entities.draw(` had **zero callers** in `client/` and `dist/`
(grep-verified). It is the only draw path for traffic vehicles,
service vehicles and the legacy street people. The shipped loop
(`main.js` → `V1.draw`) called `Entities.drawPopulation(ctx)` only.
Everything in that layer simulated — collided, arrested, offered —
**invisibly**:

- traffic: 33–78 active vehicles by hour, incl. **5–7 pedicabs**,
  nearest pedicab to any core spot 4,273–13,277 px away in samples
  and unseen even when adjacent (nearest vehicle to the player at
  Main & Hastings, 21:00: **18 px** — a car on top of the player,
  not drawn);
- service vehicles: 8, incl. **3 PIGGY patrol cars** (arrests worked;
  the cars were never painted);
- legacy people: 202 bodies (see Defect B), none painted, and
  `Entities.nearestTarget/prompt/interact` also uncalled — the
  layer's talk/buy system unreachable.

Corroboration: the v12 playtest screenshot
(`skidz-bundle-v12-…/000-spawn-dawn.png`) shows a "CYBERTRUCK
SWERVING" banner over a street with no truck on it.

### Defect B — the legacy people were dealt across the world frame

Same shape as F-02 (avenue vehicles dealt over the 220,589 px world
frame while the dealt network spans 85,914 px):

- batch 1 (96, the Hastings band): x dealt over `Map.width` → most
  stood west of the dealt slice, on undealt ground;
- batch 2 (52, the roster scatter): x/y dealt over the whole
  frame — most stood west of the slice or far north/south of
  every dealt street.

Measured: **106 of 202 in the slice; pig-cops 1 of 4 in-slice;
sex-workers 2 of 4 in-slice; 0 legacy people within 600 px of the
spawn corner at every sampled hour.** The roster's only pig-cop
pedestrians and sex-worker street NPCs live in this layer
(`PEOPLE_ROLES`, v1-entities.js).

### Defect C — four dealt census layers missing from the draw list

`drawPopulation` drew population, bar crowds, street corners,
service doors, conga and street-life bodies — but **not**
`stallCrowdBodies`, `grandmotherBodies`, `courtBodies`,
`tribeBodies`. Those bodies were in the census
(`populationBodies()`), targetable and summonable (the court
summons finds grandmothers in `game.npcBodies`), and invisible:
stall crowds 5, grandmothers 1–3, tribes 2–6 at sampled hours.

### What was NOT broken

- The zone population spawner is wired and drawn; its casts are
  the documented design (`NPC_SPAWN_DIALS`, density bands,
  `receipts/DENSITY.md`). Main & Hastings carries 13–17 bodies
  within 600 px at 08:00 / 21:00 / 00:30. No dial was touched —
  the complaint's weight sat on the invisible layers, not the
  cast sizes.
- `law` bodies deal embodied when the governor's patrol pressure
  is ≥ 2 (`dealCast` heat row) and were drawn: up to 5 within
  600 px of Main & Hastings at 00:30.
- Bar crowds deal exactly one record (Lamplighter, Friday
  23:00–01:00, 2 bodies) — data as designed, not a defect.

## The fix (smallest change at the true location)

`client/js/v1-entities.js`, `client/js/v1.js` — no dials, no new
behaviour:

1. **`Entities.drawWorld(ctx)`** (new export): `draw()` minus the
   parked rides — traffic, service vehicles, legacy people. The
   rides stay v1.js's own `drawRides` pass (U-047: dealt angles
   and name labels `drawRide` doesn't carry; calling `draw()`
   whole would double-draw them — the same reason U-047 drew
   rides in v1.js). `v1.js draw()` calls it immediately before
   `Entities.drawPopulation(ctx)`. `draw()` itself refactored to
   ride loop + `drawWorld`, so the two paths cannot drift.
2. **People re-dealt onto the dealt network** (the F-02 fix
   shape): batch 1 on Hastings' own extent
   (`hastings.x + random × hastings.width`, band unchanged);
   batch 2 onto avenues/cross streets in the traffic deal's own
   rotation (`index % 4`), standing in each road's edge band.
   Counts unchanged (96 + 52 + convenience pairs).
3. **`drawPopulation` draws the four missing layers**, with
   palette entries in the table's own idiom (grandmother gold,
   tribe earth, the Connection's pale suit).

## Proof, embodied (after)

- Census probe, same script: **people 202/202 in-slice;
  pig-cops 4/4; sex-workers 4/4**; legacy people within 600 px of
  spawn0: 0 → 2 at every sampled hour, and the layer now stands
  along every dealt street instead of two clusters.
- Draw-boundary census (recording ctx, real module boot,
  `~/workspace/skidz-npc-scratch/draw-proof.mjs`): `drawWorld`
  paints **604 fillRects** per pass, incl. **7 MOTUS pedicab
  labels (one per active pedicab)** and **3 PIGGY labels (every
  patrol car)**; `drawPopulation` paints 2,030 fillRects over
  145 census bodies.
- Chromium, current client tree served locally, zero page errors
  (`~/workspace/skidz-npc-scratch/shots/`): spawn frame shows
  named character sprites standing on Cambie St and a vehicle
  glyph on the road; Main & Hastings frames catch a bus's side
  filling the frame edge mid-passage. (The shipped camera sits
  north-offset of the teleported player, so the corner itself is
  at the frame's bottom edge — camera behaviour is a sibling
  lane's item, untouched here.)
- Suites: boot OK; live_defects 16/16; population 34/34;
  npc_spawn ALL PASS; spawn_traffic 52/52; stale_traffic 10/10;
  bar_crowds 55/55; density 18/18; integration_closure 21/21;
  last_remainders 39/39; credits 91/91; dial_sheet 206/206;
  wo10_street 48/48; npc_routines 260/260; bundle 63/63;
  unwired_world_loop 8/8. Full sweep after the fix: all
  **185 `tools/*_test.mjs` suites green, 0 red** (transit_live
  included — its recorded live-feed variance did not fire this
  run; log `~/workspace/skidz-npc-scratch/sweep-after.log`).
- Pre-existing red, proven not this lane: `integration_acceptance`
  F-probes crash at pristine HEAD (`start-screen.js` dismiss vs
  the harness elStub's missing `setAttribute` — the latent stub
  gap), identical before and after this change.

## The four named classes, one by one

- **Pedicabs — FIXED.** Dealt (7 active at peak hours), simulated,
  collidable — and invisible under Defect A. Now drawn by
  `drawWorld` (7/7 labels painted in the draw census).
- **Pigs — street presence FIXED; the Pig Powers remain WO-9.**
  What the game already embodied now shows: 3 PIGGY patrol cars
  (drawn, labels painted), 4 pig-cop pedestrians (re-dealt
  in-slice, drawn — `drawPerson`'s pig-cop costume branch), and
  heat-dealt `law` cast bodies (already drawn). What does not
  exist embodied, by the record: the eight Pig Powers and the
  chauvinist-pig harassment machines (`systems/pigs.js`,
  `systems/gender.js`) have **no consumer in the game loop** —
  only `credits.js` and their own suites import them. Embodying
  them is WO-9's in-world behaviour work (docs/WORK-ORDER-WORLD-
  EXPANSION.md §WO-9; docs/ENEMY-ROSTER.md) — behaviour design,
  not a spawn-path wire; named here, not silently skipped.
- **Street NPCs ("hoes") — FIXED.** The legacy roster's 4
  sex-workers (and the whole 202-body street crowd: vendors who
  walk up with offers, neighbours, couriers, shopkeepers) were
  scattered off-slice and invisible; now dealt on the network
  and drawn. Named remainder: their talk/buy interaction
  (`Entities.nearestTarget/prompt/interact`) is still not in
  v1.js's target space — presence fixed, conversation is a
  separate wiring call.
- **Weapons — intentionally absent at v1, per canon.** No player
  attack verb exists; docs/CRIME-SIM-SYSTEMS.md §E: "Weapons as
  pickups stay Wave 3; fists first, because the systems around
  the verb matter more than the verb" — weapons are designed as
  dealt ground pickups that trap the carrier once the verb
  exists. docs/GAP-AUDIT-ECONOMY.md §4.2 records "Weapons —
  ABSENT (the trap has nothing to trap)". Not a spawn defect;
  nothing built here.

## Verification boundary

TEST-VERIFIED in-tree: module censuses, the draw-boundary census,
headless Chromium against the local client tree, and the suites
above. NOT deployed — dist/ untouched; the fix reaches the live
bundle at the next deploy integration. Phone-frame perf of the
added draw passes (~290 extra glyph routines/frame, unculled —
the same shape `drawPopulation` already shipped) is a watch item
for that integration, not measured here.
