# MANIFEST REFRESH 5 — receipt (Lane D, Wave 22, Unit 3)

Date: 2026-11-23. Lane D, Wave 22, Unit 3: list the
unlisted committed suites in tools/replay_regression.mjs,
then run the full gate and report its honest standing.

## The delta, verified on disk

On-disk *_test.mjs: 98. Listed before this refresh: 74.
Delta: 24 files — **21 committed** (listed now) and **3
uncommitted** (appearance_test.mjs, lighting_test.mjs,
sro_interior_test.mjs — another lane's in-flight work,
not tracked by git). Per the manifest's standing rule
(Refresh 3's: the manifest tracks COMMITTED suites), the
3 uncommitted files are deliberately NOT listed; the
guard naming them in this tree is the guard working as
designed, and this receipt names them so the next
refresh lists them the day they commit.

The 21 listed, with owners (the committing unit, from
git log) — the brief's named seven (dialogue, dialogue_ui,
dialogue_loop, rides, wo401, wo402, wo403) and
dialogue_box_loop (INTEGRATION-S5's, named in manual
v3.1's gaps tail) are all inside this set; the closure
waves landed the rest after the brief was written:

| Suite | Owner | Gate |
|---|---|---|
| dealing_test.mjs (47) | Closure B (55decea) | PASS 47/47 |
| dealing_supply_test.mjs (54) | Closure B (55decea) | PASS 54/54 |
| dealing_crime_test.mjs (31) | Closure B (55decea) | PASS 31/31 |
| death_causes_test.mjs (21) | Closure C U3 (bed56d3) | PASS 21/21 |
| dialogue_test.mjs (76) | CLOSURE-STORY laneE (ca75f16) | PASS 76/76 |
| dialogue_box_loop_test.mjs (24) | integration S5 (25d5f8c) | PASS 24/24 |
| dialogue_loop_test.mjs (25) | Lane C W20, U-043 (57993d6) | PASS 25/25 |
| dialogue_ui_test.mjs (39) | Lane C W19, U-045 (2b9f7a8) | PASS 39/39 |
| food_effects_test.mjs (30) | Closure C U1/U2/U4 (b947225) | PASS 30/30 |
| identity_recovery_test.mjs (32) | Closure F U1 (188a397) | PASS 32/32 |
| jobs2_test.mjs (26) | Closure A U2 (9b68c0e) | PASS 26/26 |
| promotion_test.mjs (19) | Closure A U1 (21208e9) | PASS 19/19 |
| promotion_loop_test.mjs (8) | Closure A U1/U3 (6bd69cf) | PASS 8/8 |
| quests_test.mjs (35) | Closure A U3 (0891a01) | PASS 35/35 |
| rides_test.mjs (25) | Lane C W20, U-046 (ce1040a) | PASS 25/25 |
| rides_physics_test.mjs (12) | U-047 (fb4ba67) | PASS 12/12 |
| transit_fare_test.mjs (18) | U-065 (7b869c6) | PASS 18/18 |
| witness_test.mjs (50) | Closure G U4 (92cea64) | PASS 50/50 |
| wo401_operator_kit_test.mjs (21) | Lane B, WO-401 (cfb8a9e) | PASS 21/21 |
| wo402_federation_test.mjs (24) | Lane B, WO-402 (0d1daad) | PASS 24/24 |
| wo403_syndication_test.mjs (12) | Lane B, WO-403 (87a1b8f) | PASS 12/12 |

The manifest now lists **95 suites** (boot first, the
rest ASCII-alphabetical, the file's own convention);
the header comment carries the Refresh 5 entry per
convention. Missing on disk: none.

## The full gate, as it stands

Run in full on the current tree (output kept at
~/workspace/skidz-session-one-scratch/
gate-refresh5-output.txt):

**92/95 suites green — 4,465/4,485 checks; the gate's
own scenario checks 24/26; exit 1, FAILURES PRESENT.**
The manifest guard fails in this tree on exactly the
3 uncommitted names above — designed posture, stated.
Every suite this refresh listed is green (the table).
The three red suites, each with its root:

1. **credits_test — FAIL 0/5**, and the gate's own two
   wall checks with it (24/26): the credits wall's
   recorded hashes no longer match the tree for
   **client/js/stain.js** and **client/js/transit.js**
   (both files moved after the wall's last posting —
   transit.js under U-065 most recently). The wall
   needs a repost; the posting machinery is the game's
   own (the door repost path verified in dial_sheet's
   passing checks). Owner: the credits wall's line
   (Lane C's wall; a repost unit for the queue).
2. **dial_sheet_test — FAIL 132/140**: the closure
   waves grew the tree past the closed door — 42
   static entries now, and four registries stand
   undoored (**DEALING_DIALS, HEAT_DIALS, LIGHTING_DIALS,
   QUEST_DIALS**); the sealed snapshot's values are
   stale for SURVIVAL_DIALS and TRANSIT_CONFIG. The
   DIALS programme needs its next pass (a DIALS8:
   door + sheet the four, refresh the snapshot).
   Owner: the dial programme (Lane A's line), on the
   closure lanes' new registries.
3. **transit_live_test — FAIL 21/28**: the boarding
   half (boarded / pinned / tracked / alighted — 7
   checks). Re-run individually after the gate: **it
   fails the same 7 checks solo** — this is not the
   suite's known load flake; on the current tree the
   red is deterministic. The newest transit work is
   U-065's fare/boarding surface (7b869c6), whose own
   suite is green; the live suite's boarding path and
   the current boarding surface disagree somewhere.
   Owner: the transit line. Named here, not fixed —
   this lane is docs/tools and the failure is product
   behaviour.

## The boundary

The manifest is bookkeeping and it is now exact for
the committed tree (95 == 95, missing none). The gate
itself is NOT green: 92/95 with three named reds, two
of them bookkeeping lag of the same kind this refresh
fixes for suites (the wall, the door/sheet) and one a
deterministic product red (transit_live). Stated as
the run left it — TEST-VERIFIED, with the failures
present and owned above.
