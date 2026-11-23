# U-027 ZONE STATUS TRACKING — Lane C, Wave 6, Unit 1

Production package U-027 [WORLD STATE]: files client/js/
v1-corners.js, client/js/main.js; deps U-026. Package test:
enter each corner zone and verify status indicators update
in UI showing current faction presence levels. (The main.js
half is the coordinator's integration pass — see wiring.)

## Built

client/js/v1-corners.js (extended; U-026 surface untouched) —
createZoneStatusFeed({ governor, dials }) on the U-026
tracker:

- Per-zone status is DERIVED, never rolled (CHANCE-DOCTRINE).
  For each of the four factions (WO-005 governor FACTION_IDS),
  a presence score composed from named parts: the zone kind's
  standing affinity (ZONE_STATUS_DIALS.basePresence, from the
  compiled zone rules), the governor's faction meter banded
  by dials (±1 past meterHigh/meterLow), LAW's patrol-
  pressure shift (WO-006 patrolPressure level − 1), and the
  occupant census — bodies physically inside the zone,
  counted from positions the host feeds in, capped per
  faction by the occupantCap dial. Score bands into a level:
  absent / light / present / heavy. Every component is named
  in the record's `sources` — any level on screen traces to
  its causes.
- Exported state: statusFor(zoneId), snapshot() (all six
  zones), current() (the zone under the player's feet, null
  on open street). Reads are live derivations over the last
  fed census + current governor state.
- Change events: update(x, y, occupants) returns
  { current, events } and pushes the same events to
  subscribe() listeners — zone-enter, zone-exit,
  presence-change (faction, from → to), occupancy-change.
  First feed sets the baseline silently; leaving a zone and
  its occupants leaving returns every zone to the dealt
  baseline exactly (proven by snapshot equality).
- systems/factions.js is read through its public surface
  only (Factions.meters, Factions.patrolPressure) — not
  edited. No governor → meters neutral, named in sources.
- G2: zero polling — the feed derives when the host feeds it
  a position. G3: every number in ZONE_STATUS_DIALS.

## Acceptance — tools/zone_status_test.mjs, 61 checks, ALL PASS

- Enter each of the six zones: the feed reports that zone,
  playerHere set, zone-enter event fired, all four factions
  carry score + level + named sources.
- Baseline facts at neutral meters: benches DEALERS heavy
  (dealer concentration), Native Block OUTREACH present /
  DEALERS absent, merch DEALERS present, Carnegie OUTREACH
  present / SECURITY light.
- Leaving to open street: current null, zone-exit fires,
  snapshot deep-equals the pre-entry baseline once the
  occupants leave too.
- Governor: 3× dealing (DEALERS 30) raises Native Block
  DEALERS presence absent → light with the meter named in
  sources and a presence-change event; 5× dealing drives
  patrol pressure to level 3 and LAW presence on the benches
  climbs, patrol named in sources.
- Occupants: 5 outreach bodies in the Native Block add
  exactly occupantCap (3) — the cap is a dial, and a dial
  override (cap 1) re-deals it.
- Subscribers hear events; unsubscribing works; two feeds
  over identical dealt state produce identical snapshots.

Regressions at unit end: corners_test 43/43, boot OK
(180 frames, zero throws).

## Wiring notes (for the coordinator)

One-line feed hookup for the integration pass — in main.js,
next to the governor boot:

    import { createZoneStatusFeed } from './v1-corners.js';
    game.zoneFeed = createZoneStatusFeed({ governor });

and per fixed step, beside the corner tracker feed:

    const { current } = game.zoneFeed.update(Player.x, Player.y, npcBodies);

where npcBodies is [{ x, y, faction }] for live NPCs (U-028's
spawner output carries exactly those fields). The UI reads
game.zoneFeed.current() — presence[faction].level is the
indicator, presence[faction].sources is the tooltip-grade
"why". No main.js edits made, per lane rules.

## G4 manual section (draft)

§ZONE STATUS — A corner announces itself before anyone talks.
Every zone carries a standing cast — dealers heavy on the
benches, outreach holding the Native Block — and your
reputation walks in ahead of you: run your dealer meter up
and dealer presence thickens everywhere; let the heat climb
and the law's presence climbs with it, patrol by patrol.
Bodies count too — a zone full of outreach workers reads
outreach, whatever the meters say. The status feed shows the
levels and, underneath, the reasons: nothing on the block is
atmosphere, everything is accounted for.
