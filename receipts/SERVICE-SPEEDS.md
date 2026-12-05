# SERVICE SPEEDS — service-vehicle tempo restated at the life-size frame

**Lane:** traffic estate remainder (named in receipts/V13-INTEGRATION.md).
**Result:** the service fleet's speed literals, authored at the old
8 px/m frame, are replaced by named dials stated in metres/second
and converted at the shipped 32 px/m frame. Behaviour unchanged;
tempo fixed. TEST-VERIFIED in-tree; NOT deployed (dist/ untouched —
ships with the next integration).

## The defect

In `client/js/v1-entities.js` `init()`, the service vehicles
carried raw px/s literals from the old frame. At 32 px/m the
ambulance's 150 px/s reads as 4.7 m/s, and a cross-map re-base —
the ±0.65-width jump in `updateMedical`, ~143,000 px on the
220,589 px-wide world — took ~19 game-minutes at the return leg's
0.85× (150 × 0.85 = 127.5 px/s → ~1,124 s).

## The change (one file: client/js/v1-entities.js)

New exported dial table `SERVICE_SPEED_MPS` beside `CAR_TUNING`,
with the derivation in comments; `init()` now reads
`serviceSpeedPx(type)` = m/s × 32 (the shipped frame, map.js
PIXELS_PER_METER). Values from real urban operating speeds:

| vehicle | old px/s | old read @32px/m | dial (m/s) | km/h | new px/s |
|---|---|---|---|---|---|
| police | 125 | 3.9 m/s | 15 | 54 | 480 |
| ambulance | 150 | 4.7 m/s | 17 | 61 | 544 |
| fire | 135 | 4.2 m/s | 14 | 50 | 448 |
| garbage | 75 | 2.3 m/s | 9 | 32 | 288 |
| engineering | 85 | 2.7 m/s | 11 | 40 | 352 |
| sweeper | 60 | 1.9 m/s | 6 | 22 | 192 |

Derivations: ambulance 61 km/h = urban lights-and-sirens response;
fire 50 km/h = heavy apparatus in the city; police 54 km/h response
pace (patrol() cruises at 0.65× ≈ 35 km/h, the WO-006 LAW band's
patrolSpeedScale composes on top, untouched); garbage 32 km/h
collection route; engineering 40 km/h city traffic; sweeper 22 km/h
sweeping pace.

Cross-map re-base after the fix: ambulance return leg
143,383 px at 544 × 0.85 = 462 px/s → ~310 s (~5.2 game-minutes,
was ~18.7); fire ~376 s (was ~20.8).

## Proof (this tree, this run)

- boot_test: **BOOT OK** (180 frames, no throw)
- spawn_traffic_test: **52/52**
- stale_traffic_test: **10/10**
- live_defects_test: **16/16** (§A fire-truck jackknife banner
  discipline holds at the new tempo)

No test expectations pinned the old speeds; no test files changed.

## Scope notes

- General traffic's `baseSpeed` (60 + random × 75 px/s, same file)
  is the same old-frame class but was NOT named in this remainder
  and is unchanged — flagged here for a future traffic-estate call.
- Cybertruck's 170 px/s telegraph approach (updateCybertruck) is
  traffic, not service fleet; unchanged.
- v1-entities.js re-signed after the edit (wsign verify OK,
  sha256 1b1560e442d5d467…).
