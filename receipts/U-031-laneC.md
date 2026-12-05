# U-031 NPC IDENTITIES + CORE ROUTINES — Lane C, Wave 9, Unit 2

Status: DONE — built, tested, signed, committed.

Production package U-031 [POPULATION] NPC identities + core
routines — files: client/js/npc.js, data/native-block.json,
data/merch-block.json — test: spawn a dealer NPC at 12:00 AM
on Hastings Main and verify they rotate between "selling"
(merch-block.json) and "loitering" (native-block.json)
every 30 minutes, with unique dialogue tags tied to their
id and role (id "dusty_2023", role "dealer", dialogue
"native-block.json#dusty").

## Built

client/data/npc-routines.json (new) — the identity table.
An identity is a person: a stable id, a slug, a name, a
role, a faction, and a CIRCUIT of stops { activity, zone,
anchor }. The shipped table carries the package's own
example — dusty_2023, dealer, selling on merch_block_south
(anchor merch-block.json) ↔ loitering on native_block
(anchor native-block.json) — plus june_2019, outreach,
outreach on native_block ↔ checking-in on carnegie_sw,
so the table is proven data-driven, not a special case.
(The package names native-block.json / merch-block.json
as the unit's data files; those files are other modules'
content data, so the routine table lives in its own file
and ANCHORS into them by name — the anchor is the tie.)

client/js/npc.js — the identity layer on the U-028
spawner:
- routineStateAt(identity, minuteOfDay) is pure: the stop
  is dealt from the minute — phase = floor(minute /
  cycleMinutes), offset by the identity's place in the
  table so the block's people are not synchronized — and
  the dialogue tag for a stop is `anchor#slug`
  (merch-block.json#dusty while selling,
  native-block.json#dusty while loitering: the package's
  exact tag). Every state carries its because: circuit
  stop, phase, and "schedule, not a roll".
- dealIdentities(minute) deals every identity's state;
  identitiesInZone(zoneId, minute) filters to a zone,
  capped by dial. All routine numbers are dials
  (NPC_ROUTINE_DIALS: cycleMinutes 30 — the package's
  cycle — and maxIdentitiesPerZone 4).
- The spawner takes the layer opt-in:
  createZoneSpawner({ routines: true }) plus a
  minuteOfDay on sync (default hour × 60). Identity
  bodies stand alongside the cast in the zone their
  circuit assigns, carrying identityId, role (also as
  type, cast-shape compatible), activity, dialogueTag,
  and the because. They are their OWN bodies, not claims
  on cast bodies: the exchange principals (Vic, Ana,
  Doyle, Sergeant Park) are different people from the
  routine identities — the block has more than one
  dealer. With routines off (the default), the spawner
  is exactly U-028: same cast, same positions, no
  identity bodies.
- Identities are schedule, not cast: a governor swing
  that re-deals the benches never moves a person; the
  same minute puts the same person on the same stop
  across re-deals and across fresh spawners; a routine
  flip despawns the person from one zone and stands
  them in the other under the same id and name — the
  same person, not a re-roll. No Math.random anywhere
  in npc.js (asserted by the test, chance doctrine).

## Acceptance — tools/npc_routines_test.mjs, 162 checks, ALL PASS

- The shipped table matches the package example verbatim
  in shape: dusty_2023 / dealer / the two stops / the two
  anchors; ids unique; cycle dial is 30.
- Rotation: minute 0 selling on merch_block_south with
  tag merch-block.json#dusty; minute 29 still selling;
  minute 30 loitering on native_block with the package's
  exact tag native-block.json#dusty; minute 59 still
  loitering; minute 60 selling again; the day wraps.
- Spawner: at midnight Dusty stands inside the merch
  polygon selling; at minute 30 he despawns there and
  stands inside the Native Block polygon loitering —
  same id, same name; identical re-sync is a no-op.
- Stability: calm vs dealing-hot governors deal identical
  identity placements; two fresh spawners deal identical
  bodies; the default spawner deals exactly the U-028
  cast with no identity bodies.
- Generality: June rotates on her own offset (at minute
  0 she is on her second stop, carnegie_sw — the table
  offset is the design; the test asserts the composed
  truth), and no identity ever appears in a zone its
  circuit doesn't touch.
- Two test expectations of mine were wrong during
  development (tag uniqueness is per identity+anchor —
  June's stops share one anchor file, so she carries one
  tag by design; and June's minute-0 stop is her second,
  per the offset). The module was right both times; the
  test now asserts the composed truth.

Regressions at unit end: boot OK, npc spawn ALL PASS,
corners 43/43, zone status ALL PASS, zone UI 27/27,
merch zones 36/36, zone encounters 27/27, stain 38/38,
hauntings curated 22/22, npc exchange 35/35, a11y ALL
PASS. (credits_test was red on the weather panel only —
Lane A's U-020 changed weather.js after the wall was
cut; re-cut as this wave's Unit 3, see
receipts/CREDITS-WEATHER-RECUT-laneC.md.)

## Wiring notes (for the coordinator)

In main.js, the spawner the integration pass builds
gets the identity layer with two lines:

    const spawner = createZoneSpawner({ governor, routines: true });
    // per step: spawner.sync({ zone, hour, minuteOfDay });

minuteOfDay comes from the same clock that feeds hour
(weather.js vancouverNow / systems/day.js when U-019
lands). Until then the cast stands as it always has and
nobody rotates — correct baseline behaviour. Note the
identities stand in zone polygons as compiled; the
frame question in receipts/STALL-RECONCILE-laneC.md
applies to their placement exactly as it does to the
cast's.

## G4 manual section (draft)

§THE PEOPLE — The block has people, not just population.
Dusty has been dealing since 2023 and he keeps a routine:
half an hour selling on the blanket row, half an hour
loitering on the Native Block, back and forth all night,
because that is what Dusty does. June works outreach and
checks in at Carnegie on her own offset — nobody on the
block moves in lockstep. You can learn their rounds the
way you learn anyone's: by watching what time it is and
where they are in it. Their names for things live in the
block's own books — when Dusty is selling his words are
in the merch book, and when he drifts to the Native
Block he talks out of that one. Nobody rolls to decide
who someone is. They are who they are, on schedule.
