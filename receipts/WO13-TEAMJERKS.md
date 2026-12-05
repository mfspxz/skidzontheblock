# WO-13 TEAMJERKS — the jerk crews as dealt street actors

**Lane:** Wave C, WO-13 (coordinator brief: crew system).
**Result: BUILT + TEST-VERIFIED in-tree. NOT wired into
main.js/entities, NOT deployed.** Verification boundary:
TEST-VERIFIED — the suite below, run by this lane on the
tree as left. Nothing here claims the system is *played*;
that verdict belongs to the integration + playtest waves.

## Scope note (flagged, not smoothed)

The coordinator's brief specified TEAMJERKS as **the jerk
crews**: dealt street actors with territory, routines,
escalation/de-escalation, and player/resident
interactions. That is what this lane built. The WO-13
text in docs/WORK-ORDER-WORLD-EXPANSION.md specifies a
different unit under the same name — the TEAMJERKS
bathhouse on Pender (heal/refusal/all-genders-day
mechanics). **That unit is NOT covered by this receipt
and remains open**; the coordinator reconciles the two.

## What was built

- `client/data/teamjerks.json` — the roster as data:
  5 crews (The Main Event, The Benchwarmers, The Carrall
  Callers, The Pigeon Park Posse, The Umpires), each with
  a territory anchored on a real corner in the v13
  32 px/m frame (the streetlife anchors), a named roster
  with behaviour roles (captain/loudmouth/muscle/lookout/
  runner/hanger-on), a routine tiling 0–24 (lurking →
  gathering → holding → loud → drifting), authored
  temperament, the escalation ladder + event weights +
  decay + goodwill window, and the player/resident
  interaction tables per heat level. Crew and member
  names are invented fiction in the RFC-004 parody
  register; no identity field exists in the data.
- `client/js/systems/teamjerks.js` — data + pure
  functions in the streetlife/density discipline:
  hash-dealt casts and interactions (no runtime rolls),
  heat as a pure fold over recorded event history
  (`heatAfter`/`applyEvent`/`escalationLevel`/
  `goodwillOf`), set-piece captains always dealt, derived
  members scaled by routine presence × the host-supplied
  density factor (null ⇒ unscaled, the density model's
  dateless doctrine), positions settled against the
  host's ground (pixel-space `solidAt` + spawn
  clearance), witness acts in the streetlife vocabulary.
  Resident descriptors are read for `role` and nothing
  else (`dealResidentInteraction`) — there is no identity
  parameter to abuse, per the RFC-004 governing addendum.
- `tools/teamjerks_test.mjs` — the proof suite.

## Proof (this lane's own run)

`node tools/teamjerks_test.mjs` — **30/30 checks passed**:

- **A determinism:** identical input ⇒ byte-identical
  street; a different day deals differently.
- **B territory legality:** 14 days × 10 hours sweep —
  **2,700 dealt bodies, 0 violations** (inside territory
  radius, off the Map collision grid — no footprints,
  clear of every spawn point); every crew's captain dealt
  at every probed hour, 03:00 included.
- **C density scaling:** the real model at the crossing
  ebbs at 03:00 vs 13:00 and the cast follows it; a
  near-floor factor (0.05) deals each cast down to its
  set-pieces alone; no factor ⇒ exactly the factor-1 cast.
- **D escalation:** 3 fights in an hour ⇒ war; tribute +
  help ×2 + backing down walk it back below hands; a
  200-hour-old provocation decays to cold; `applyEvent`
  never mutates its input.
- **E counterfactual cast:** two resident casts differing
  in every identity field but sharing a role deal
  **byte-identical interactions across 420 deals**; cold
  vs war crews offer the player disjoint interaction
  sets; goodwill at threshold deals the friendly table
  even at war heat; a heated crew raises witness acts.
- **F data integrity:** routines tile 0–24, rosters field
  the largest dealt size, one set-piece per crew, all
  anchors inside the world, levels ascend.

## Defects found en route (in this lane's own work)

1. First run dealt **zero bodies** whenever a ground was
   supplied: the module called `Map.isSolid` as a
   pixel-space check, but it is TILE-space (map.js:558 —
   `worldX = tx * TILE`), so every candidate read solid
   and every member went undealt. Fixed by making the
   ground contract explicitly pixel-space (`solidAt`),
   with the host-side adaptation (divide by
   `Map.tileSize`) written into the suite and the module
   header. The suite's legality sweep now runs against
   the real collision grid.
2. The first heat scenario in the suite was
   mis-calibrated against the authored weights (a −4.5
   kindness sequence does not, and should not, erase a
   capped three-fight brawl); the scenario was extended
   to the full de-escalation vocabulary rather than
   weakening any assertion about the module.

## Remainders (named, not this lane's)

- Wiring into the loop (feeding real histories from
  player/resident events; consuming bodies/acts beside
  streetlife's) — integration lane.
- The doc's WO-13 bathhouse unit — open, see scope note.
- In-browser appearance of the crews — unproven, rides
  the next bundle + playtest wave like every system.
