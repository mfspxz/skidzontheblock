# RFC004-CITY-RECORDS — City of Vancouver published records as world-compiler input

**Lane:** RFC-004 register advance, 2026-11-24.
**Register position:** subproject **001–020 (Geography and world
compiler)**, the §1 final item — *"Vancouver publishes public
washroom coordinates and sidewalk amenity records — inputs to
the world compiler."*
**Result: BUILT, TEST-VERIFIED in-tree. NOT deployed, NOT wired**
(the module is data + pure functions; the integration lane owns
wiring and any dealing of the gaps this input exposes).

## How the register was read (no guessing)

The 400-order package never arrived (docs/RFC-004.md says so);
the register is materialized from the §3 allocation, and
subproject 001–020's content is §1's six items in RFC order.
Audited against receipts before this lane took anything:

| §1 item | Discharged by |
|---|---|
| Pacific Central Station + Thornton Park geography | WO-2 (receipts/WO2-WATERFRONT.md) |
| Andy Livingstone Park in the expanded area | park register, client/js/parks.js (`andy-livingstone`, 1 of 11) |
| Millennium Gate as overhead structure | WO-3 |
| Waterfront / Stadium–Chinatown / Main St–Science World as functional nodes | WO-2, WO-7, transit suites |
| Ten NightBus routes, geometry + calendars imported | WO-1 (receipts/WO1-SCHEDULES.md) |
| Underground washrooms, Main & Hastings + Victory Square | WO-15 entries 1–2 (kind: underground) |
| **City washroom coordinates + sidewalk amenity records as compiler inputs** | **NOT BUILT — this lane.** WO-15's own provenance states the estate held no City dataset; its sites were hand-anchored from in-repo sources instead. |

## What was built

- **client/data/city-records.json** — the City's records,
  verbatim, clipped to the shipped frame (map.js: lon
  [−123.170, −123.075], lat [49.269, 49.320]) and projected
  with the world's one projection. Generator preserved at
  ~/workspace/skidz-cityrecords-scratch/build_city_records.mjs
  (fetches opendata.vancouver.ca explore API v2.1; retrieved
  2026-11-24; Open Government Licence — City of Vancouver).
- **client/js/systems/cityrecords.js** — the reader surface in
  the washrooms.js idiom: washroomRecords(), washroomGaps(),
  dealtPublicUnmatched(), amenityPoints(kind),
  amenitySummary(kind), washroomSummary(). Unknown kinds read
  null, never a forked guess.
- **tools/city_records_test.mjs** — 23 checks, ALL PASS: every
  projection, clip and match classification recomputed from
  washrooms.json + furniture.json + DTES_DATA.meta; nothing
  taken on the file's word. Neighbours unregressed:
  washrooms 247/247, waterline_correction 29/29, BOOT OK.

## The reconciliation (the point of the input)

- **Washrooms:** 161 citywide → **59 in frame**. **13** sit
  within 150 m of a dealt WO-15 site; **46 are gaps** — real
  City washrooms the game never dealt (Stanley Park
  fieldhouses, West End APTs, the Coopers' Park Portland Loo,
  downtown APTs at Powell & Main, Robson & Granville…).
  **7 dealt public sites have no City counterpart**,
  including BOTH underground washrooms — the City dataset
  carries no underground entries, so the RFC's underground
  pair remains canon-sourced. That asymmetry is pinned by
  test, not just noted here.
- **Drinking fountains (sidewalk amenity):** **106 City points
  in frame vs WO-16's 8 OSM anchors**; 6 City / 5 furniture
  points match within 25 m. The City's amenity record is an
  order of magnitude denser than the dealt furniture — the
  gap the compiler input exists to expose.
- **Bike racks (sidewalk amenity):** the City dataset
  publishes **no coordinates at all** — street number, street
  name and side only, 0 of 1,731 records carry geometry.
  Recorded in the data as an address-side inventory with the
  finding stated (geometryState: ABSENT); WO-16's 177 OSM
  anchors remain the only rack coordinates in the estate.
  Not smoothed into a fake zero-coverage claim.

## Honest edges

- **Match is a nearest-site candidate filter, not identity.**
  Two pairings show the tolerance's limits in the open:
  "Barnyard" (Stanley Park) matched stanley-park-lumbermens-
  arch at 139.9 m — the second City record to land on that
  one dealt site; and the City's "Victory Square" record
  matched new-amsterdam-cafe (47.7 m) while the dealt
  underground-victory-square stands in the unmatched list —
  the City point sits in the park, the dealt underground
  point is offset from it. Both are left as the data reports
  them; an integration lane dealing the gaps resolves
  identity per site.
- **City points are NOT dealt to open ground** (WO-15 deals
  its sites to the nearest open ground on the collision
  grid). A City point can stand inside a footprint; the
  dealt site remains the playable one.
- One City record's own location text ("West, caretaker
  house (actually in Kits)") disagrees with its coordinates,
  which fall inside the frame at Hadden Park. Carried
  verbatim — the City's words and the City's coordinates,
  flagged here, not corrected.

## Owed to integration (not this lane)

Deal the 46 washroom gaps + the fountain field as playable
sites (open-ground dealing, service windows, park register
joins), and wire cityrecords.js into the compiler path.
Until then this is an input layer with a proven
reconciliation, not playable content.

## Next register order

Subproject 001–020 is now discharged in full (§1 items 1–6).
**Next: subproject 021–040 (Bespoke architectural art)** —
first move per §2/§6: audit which named buildings still lack
bespoke art at the renderer's governed sizes (WO-4's list:
the 44, Save-On-Meats, Funky Winker Beans, Carnegie, the
Rickshaw, the Astoria, the Belmont, the Balmoral, + every
other named building the map carries) and take the first
unbuilt one.
