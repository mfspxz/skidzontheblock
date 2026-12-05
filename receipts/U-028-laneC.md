# U-028 ZONE-SPECIFIC NPC SPAWNING — Lane C, Wave 6, Unit 2

Production package U-028 [POPULATION]: files client/js/
npc.js, client/js/v1-native-block.js; deps U-026. Package
test: spawn NPCs in each zone and verify appropriate
character types appear (vendors in merch, outreach workers
in Native Block, dealers on benches). (Built entirely in
npc.js, my owned file; v1-native-block.js untouched — the
package's second file is a consumer, see wiring.)

## Built

client/js/npc.js — the 1-line stub is now the real spawner,
built on the U-026 corner runtime (zoneById, pointInPolygon):

- dealCast(zone, hour, governor, dials) — a PURE deal. The
  cast is composed from three dealt inputs (CHANCE-DOCTRINE:
  input, never output): the zone kind's cast table
  (NPC_SPAWN_DIALS.cast — vendors + crowd + night dealers on
  the merch blankets; smoke vendors + outreach on the Native
  Block with NO regular row, per the compiled rule; dealers
  + crowd on the benches; community + outreach + security at
  the Carnegie; smoke vendors + pharmacy security on the NW
  corner, again no crowd row), each row's hour window, and
  the faction state — DEALERS/OUTREACH meter bonuses past
  dial thresholds, patrol-pressure heat cutting dealers, and
  past the lawPatrolAt dial the law itself standing
  (level − 1) strong in every zone. A type with no row in a
  kind NEVER stands there; the table is the whole law.
  Every spec carries its `because`: the row, the window, and
  each modifier that moved its count, named.
- Names from the npc-exchange.js roster where a name exists
  (read, not edited): the first dealer in a zone is Vic,
  first outreach Ana, first security Doyle, the law is
  Sergeant Park — each with its exchange npcId for U-015
  dialogue. Later bodies of a type are unnamed street
  population (named: false).
- createZoneSpawner({ governor, dials }) — sync({ zone,
  hour }) deals and stands the cast: deterministic standing
  points inside the zone polygon (fixed grid scan, spawns
  spread evenly — same inputs, same bodies at the same
  spots). When the dealt cast changes (zone crossed, window
  opened/closed, heat rose) the old cast despawns and the
  new one stands; an unchanged deal is a no-op, so the host
  can sync every frame (G2, no polling). Open street (zone
  null) despawns everyone. Counts are dials throughout (G3),
  including maxPerZone and per-kind cast-table overrides.

## Acceptance — tools/npc_spawn_test.mjs, 674 checks, ALL PASS

- Package casts: merch 14:00 → 3 vendors + 3 regulars;
  Native Block 14:00 → 2 outreach (Ana first, roster id) +
  2 smoke vendors + ZERO regulars; benches 14:00 → 3 dealers
  (Vic first); NW corner → vendors + Doyle, zero crowd.
- Wrong-zone sweep: 144 dealt casts (3 governor states × 6
  zones × 8 hours) — every non-law type is in its kind's
  table; no crowd ever on the Native Block or NW corner; no
  dealers ever on the Native Block. (The law is the one
  state-dealt exception and names the heat in its because.)
- Despawn/re-deal: unchanged sync is a no-op; hour change
  14:00 → 03:00 empties the Native Block (windows closed);
  zone change re-deals on the benches; open street clears.
- Faction state composes, traceably: DEALERS 30 at pressure
  2 → meter +1 and heat −1 compose to base, both named in
  the because; pressure 3 → benches cut to 2 dealers and
  Sergeant Park stands 2 strong, his because naming the heat.
- Dials: cast-table override re-deals a zone; maxPerZone
  caps; dealCast and full spawner output are deterministic
  across identical inputs.

Regressions at unit end: boot OK (180 frames, zero throws);
full suite re-run for the wave report.

## Wiring notes (for the coordinator)

In main.js, beside the governor boot:

    import { createZoneSpawner } from './npc.js';
    game.spawner = createZoneSpawner({ governor });

per fixed step, fed by the corner tracker + world clock:

    const { active } = game.spawner.sync({
      zone: tracker.current(), hour: Math.floor(game.hour),
    });

`active` entries carry { x, y, faction, type, name, npcId } —
exactly the occupant shape U-027's status feed census eats,
so one loop feeds both: spawner.sync(...) then
zoneFeed.update(Player.x, Player.y, active). v1-native-block
needs no change; it already draws its own places. No main.js
or npc-exchange.js edits made, per lane rules.

## G4 manual section (draft)

§WHO STANDS WHERE — Nobody on the block is decoration. The
blankets have their vendors, the benches have their dealers,
the Native Block has its outreach workers and smoke sellers
and no hangout crowd at all — because that's how the corner
actually runs, and the game deals it that way. The cast
changes when the inputs change: night closes the vendors'
windows, a strong dealer reputation packs the benches
deeper, and when the heat climbs the dealers thin out and
Sergeant Park appears — not because a die said so, but
because the pressure did. Read the corner before you work
it; the corner is readable.
