# SPAWN & TRAFFIC — RECEIPT (written after the fact)

Work: Zack's three rulings of 2026-11-23 (docs/HALL-OF-FAME-DUMBEST-SHIT.md
#1) — spawn on the sidewalk, buses on the real TransLink schedule,
cars run you over too — plus the phantom-hit defect the proofs caught.

**This receipt was NOT written by the lane.** The work shipped as
bundle v12 on 2026-11-23 and was coordinator-verified off the live
manifest at the time (FACTORY-QUEUE.md, "SPAWN & TRAFFIC LANDED"
entry, which names this file as the receipt gap). It is written now,
2026-11-24, from the four commits and a fresh suite re-run.

Verification boundary: **TEST-VERIFIED** at the v13 frame (below);
v12 live state was coordinator-verified off the live manifest
(Build-Id skidz-bundle-v12-d91039bb6da8).

## The four commits

1. **`7a720de` — sidewalk-corner spawns.** All five spawn points
   moved off the intersection centres: dealt deterministically to a
   sidewalk corner (name hash), first corner whose ground the body
   fits; where Main & Hastings' footprints cover all four corners
   the search walks both streets' sidewalk bands; Pigeon Park takes
   nearest open park ground. Fresh spawn (player.js) and respawn
   (v1.js) both read `Map.spawnPoints` — one fix covers both.
   No grace/invulnerability added: the sidewalk is the fix.
   (`client/js/map.js`, +100/−11.)

2. **`4263107` — buses on the real published schedule.** The
   repeater serves GTFS-RT snapshots only (no schedule endpoint;
   feed was 503 key_not_configured when probed), so the bundled
   simulation departs on the real published weekday headways:
   `client/js/bus-schedule.js` carries the table as data (TransLink
   published GTFS via Canada Transit Atlas for R5/19; TransLink's
   route 3 timetable + Moovit ranges for the 3 — sources cited in
   the file). transit.js gained a departure model: buses leave the
   termini at scheduled times and run the path once; the constant
   45 s cadence deck survives only for unscheduled routes. Proven
   at the commit: R5 midday arrivals gap exactly **9.0 min
   eastbound / 12.0 min westbound** (the published values); at
   03:30 every route is past its last trip and the street carries
   **zero buses**. Live mode unchanged — real vehicles are the
   schedule by construction.

3. **`c0a37ad` — cars run you over at the full 20.** Verified first
   that traffic already damaged through the loopDamage funnel with
   cause 'traffic' — but only a 5 pt centre-distance clip, so a car
   at full speed could not actually run anyone over. A moving
   vehicle whose body (drawn size = hit size, one table) reaches
   the player's body now connects at `CAR_TUNING.hitDamage` **20**
   through the same funnel, same cause; the clip stands as the
   near-miss tier. The cybertruck's targeted swerve (12) is its own
   tuning, untouched by this commit. CAR_TUNING doored in
   credits.js + sheeted (DIAL-SHEET Addendum v11).

4. **`f222ecd` — the proofs, and the phantom-hit defect they
   caught.** `tools/spawn_traffic_test.mjs` (36 checks at the time):
   §A sidewalk geometry for all five spawn points; §B R5 gaps at
   the published 9/12 min, zero buses at 03:30, a body in the road
   between buses takes contact 1.0% of seconds (longest clear
   stretch 535 s); §C in the shipped loop — 600 frames at spawn
   with zero damage, a dealt car connecting at the full 20, a car
   kill staining 'traffic', respawn back on the sidewalk.
   **The §C spawn stand caught the F3 mechanism:** the cybertruck
   swerved at the nearest *person* (pedestrians included) but
   billed its 12 damage to the player from anywhere on the block —
   the phantom hits behind Sessions One/Two's "ambient lethality."
   The swerve now bills only when the body it connects with is the
   player's. The same proofs caught the clip tier shadowing the
   run-over (graze is now a pass beside the body; head-on, the car
   connects).

## Fresh re-run, 2026-11-24, HEAD 1c49aa6 (v13 frame, 32 px/m)

Run by the receipt writer, this session:

- `tools/spawn_traffic_test.mjs` — **52 checks, 0 failures**
  (the suite grew 36 → 52 with the v13 frame restatement; §C
  confirms the stain's cause is 'traffic' and the respawned body
  stands at the sidewalk spawn).
- `tools/boot_test.mjs` — **BOOT OK** (180 frames, no throw).

## State

Shipped in bundle v12 (2026-11-23), carried through v13 at the
life-size frame; suite green today. No remainder is carried by
this receipt — the transit board-radius and service-vehicle tempo
items named in receipts/V13-INTEGRATION.md belong to the transit
and traffic estates respectively and are recorded there.
