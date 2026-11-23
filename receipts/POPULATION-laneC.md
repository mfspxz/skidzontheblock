# POPULATION — Lane C, Wave 13, Unit 2 (casts map-wide)

Unit 1 derived the zones; this unit populates them. The
principal's rule book, generalized a second time: the cast
tables that U-028 wrote for five set-piece kinds now exist
for the six derived kinds, in the same row shape, under the
same law — a type with no row in a kind NEVER stands in that
kind. dealCast, createZoneSpawner, the U-027 status feed and
the U-035 weather overrides consume derived zones with no
code forks: they already keyed on zone records, and this
unit is the proof. The only npc.js changes are data (the
tables, the density bands) and one dealt modifier
(density, below).

## The derived cast tables (NPC_SPAWN_DIALS.cast)

Hour windows by kind, per the brief: pubs peak late,
services peak morning, retail peaks day, doorways peak
evening.

| Kind | Rows (type / faction / base / hours) | Generalized from |
|---|---|---|
| retail-frontage | vendor DEALERS 2 · 7–22; regular 3 · 7–23; dealer DEALERS 1 · 18–6 | the blanket's vendors + crowd, plus its night dealers |
| bar-frontage | regular 3 · 17–2; security SECURITY 1 · 18–2; dealer DEALERS 1 · 20–4 | the Lamplighter pattern (U-033): the crowd gathers at opening, the door is kept, trade runs late |
| service-ground | regular 3 · 7–12 (the morning queue); outreach OUTREACH 2 · 8–20; security SECURITY 1 · 8–18 | Carnegie's table with its queue made explicit: this ground works days |
| anchored-retail | vendor 2 · 7–23; security SECURITY 1 · 0–24 | the NW corner's own table, verbatim — including its compiled rule: no regular row, no hanging-out crowd |
| doorway-ground | regular 2 · 6–24; outreach OUTREACH 1 · 10–18; dealer DEALERS 1 · 20–6 | the doorway as a lived-in threshold: residents all day, outreach on its rounds, trade after dark |
| bench-ground | dealer DEALERS 2 · 0–24; regular 3 · 0–24 | the benches' law on thinner ground — one dealer fewer than THE benches deal, because a derived cluster is not the benches |

## The density rule (stated, as data)

A derived zone's record carries `memberCount` — the
compiler's count of the real places standing on its face.
NPC_SPAWN_DIALS.densityBands deals a row's count as
**floor(base × mult)**, where mult comes from the last band
whose minPlaces the count reaches:

| member places | ≥ 0 | ≥ 5 | ≥ 10 | ≥ 18 |
|---|---|---|---|---|
| mult | ×1 | ×1.5 | ×2 | ×2.5 |

Applied inside rowCount after the window check, before the
meter and heat modifiers, and named in every affected row's
because (`density: 58 member places → band ×2.5 (≥ 18
places) → base 2 dealt as 5`). A 14-place food strip is
busier than a 2-place one because the data says so — dealt,
never rolled (CHANCE DOCTRINE). Set-piece records carry no
memberCount, the branch never fires for them, and their
casts are byte-identical to U-028's (npc_spawn's 674 checks,
unedited, ALL PASS; the test also pins merch_block_south's
14:00 cast at exactly 3 vendors + 3 regulars with no
density line anywhere).

## The census (tools/population_test.mjs, printed)

The whole map — 6 set pieces + 74 derived zones — dealt at
four hours, no governor:

| Hour | Bodies | The shape |
|---|---|---|
| 08:00 | 376 | service-ground 52 (its peak: the queues), retail 157, bar 0 |
| 14:00 | 356 | retail 157, service 26 (queue gone, workers remain), bar 0 |
| 21:00 | 486 | the day's peak: bar-frontage 138 arrives, retail 174 (vendors + night dealers), service 0 |
| 00:30 | 264 | bar 138 still standing, retail thinned to its 27 night dealers, service 0 |

Asserted sane: night ≠ noon; evening is the peak; bar
ground deals nobody by day and peaks late; service ground
peaks in the morning and is empty at night; retail peaks by
day. (Casts deal by the hour — 00:30 is hour 0's deal.)

## The sweep, generalized

Every body dealCast produces for every zone in ALL_ZONES at
every hour 0–23: **7,909 bodies, zero wrong-kind** — every
type is a row of its zone kind's table. The named claims,
derived from the tables and asserted individually: no
dealer on service ground at any sampled hour; bar ground
deals nothing at 09:00; no service-ground queue (regulars)
at 23:00, and the queue exists at 09:00; anchored retail
never deals a regular or a dealer; retail frontage deals no
outreach or security.

## Consumption without forks

- **Spawner**: sync on a derived zone id stands its dealt
  cast, every body inside the derived polygon
  (pointInPolygon over the shipped record).
- **Status feed**: statusFor(derivedId) composes presence
  from the kind's basePresence row with sources naming it;
  a census body standing on derived ground counts toward
  that zone's occupants (the Unit 1 census change).
- **Weather**: rain at 14:00 sends a derived retail strip's
  vendors and crowd to cover (standsHere false) and its
  21:00 dealers to the huddle — the U-035 law verbatim; an
  anchored-retail zone's cast stands with stay-open-anchor,
  because its compiled rules sentence names the pharmacy
  (the zoneStaysOpen read works off the derived rules text
  exactly as it does off the NW corner's).

## Verification

- tools/population_test.mjs — **34/34 ALL PASS**.
- Unedited and green: boot OK; npc_spawn ALL PASS (674),
  zone_encounters 27/27, npc_routines 212/212,
  weather_overrides 61/61, bar_crowds 55/55, corners 45/45,
  zone_status 61/61, merch_zones 48/48, zone_ui 27/27,
  vendor_cycles 47/47, credits 41/41, zone_derivation
  42/42, dial_sheet 110/110 (NPC_SPAWN_DIALS snapshot
  re-captured from the live value; prose tables extended
  with the derived rows and the density bands).

## Verification boundary

TEST-VERIFIED headless. The game loop does not yet sync
derived zones or draw their boundaries — drawCorners stays
set-piece by design and the loop hookup is the integration
pass's work, as it was for U-028's set-piece casts. What is
proven here is that when the loop asks, every surface it
already uses answers for the whole map from the records
alone.

## Flag for the coordinator

Same as Unit 1: tools/replay_regression.mjs's manifest
guard will name tools/population_test.mjs as unlisted
until the manifest's owner adds it (and
zone_derivation_test.mjs) — the guard working as designed.
