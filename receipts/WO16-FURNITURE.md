# WO-16 — SATELLITE FURNITURE: the street-furniture layer

**Lane:** WO-16 (Wave B), 2026-11-24.
**Result: the furniture layer is built and proven over the real map. NOT wired into map.js/main.js — wiring is a later integration.**
**Verification boundary: TEST-VERIFIED** (headless deal over the real Map data; no in-browser appearance claim).

## Deliverables (new files only)

- `client/data/furniture.json` — the data: 15 types with footprints + interaction hooks as data, the dealing rules, and **373 real-coordinate anchors**.
- `client/js/systems/furniture.js` — the one deterministic dealer: `dealFurniture(ground)` → `{ items, report }`. FNV-1a hash-seeded; no Math.random, no clock; same ground in, same furniture out byte for byte.
- `tools/furniture_test.mjs` — **44 checks, 0 failures** over the real Map. Boot test still OK; no existing file modified.

## Where the real coordinates come from

The estate-held OpenStreetMap extract `data/osm-dtes-core-raw.json` — the same source `client/js/dtes-places.js` was generated from (© OpenStreetMap contributors, ODbL). It holds **372 furniture nodes**, extracted with OSM ids kept on every item:

| type | anchors | OSM source |
|---|---|---|
| bike-rack | 177 | amenity=bicycle_parking |
| bench | 106 | amenity=bench |
| trash-can | 42 | amenity=waste_basket |
| post-box | 22 | amenity=post_box |
| washroom | 14 | amenity=toilets |
| drinking-fountain | 8 | amenity=drinking_water |
| dumpster | 2 | amenity=waste_disposal |
| bus-shelter | 1 | amenity=shelter, shelter_type=public_transport |

Plus one named anchor carried by hand with its source on the record: the **VANDU sharps drop** at 380 E Hastings (49.28162, −123.09435 — the WO-10 record in map.js).

**What does not exist, stated plainly:** the City of Vancouver open-data catalogue publishes no street-furniture point layer that the estate holds, and no hydrant / pay-phone / newspaper-box / planter / memorial coordinates exist in any estate-held source (both OSM extracts were searched). Those types are **dealt** on the street network and every dealt item carries `source: "dealt"` — game placement, never dressed as surveyed fact. The generator is preserved at `~/workspace/skidz-wo16-scratch/build_furniture_json.mjs`.

## Placement law — proven, 0 violations (test §C)

Every one of the **946 dealt items** was tested against the real map data by an independent point-in-polygon in the test:

- **0** items inside a building footprint (centre + all four footprint corners vs the real footprint polygons)
- **0** spawn collisions (centre ≥ 4 m from every spawn point)
- **0** items on the asphalt, **0** on solid ground (the collision grid's own word)
- **0** stacked items (same-type ≥ 1.5 m, cross-type never sharing a point)

Anchor accounting (§B) — every anchor accounted for, nothing vanished:

- **190 placed exactly** on their surveyed coordinates
- **168 nudged** to the nearest legal ground within 26 m, distance recorded per item (`nudgedFromM`). This is the data's nature, not dealer error: OSM maps bike corrals on the asphalt and racks against/inside building outlines — bike racks are 87 of the 168 nudges. The law moves them; it does not break for them.
- **1 deduped** (same-type stack), **14 dropped** — all 14 inside building footprints with no legal ground within reach; the drop reason is counted in the deal report.

## What stands where (946 items)

Dealt under the rules in the data file: supplemental benches + planters + needle drops along the sidewalk bands, hydrants/pay phones/newspaper boxes at corners, bus shelters at the map's five Hastings stops (4/5 sheltered within 15 m; the fifth stop's shelter was refused by the placement law — footprint at the stop — and the refusal stands rather than an illegal placement), one shelter per park ground (11/11), memorials at Ashtray Alley (**REST IN PAINT — Trey Helten**, from the map's own WO-10 record), Pigeon Park and Oppenheimer Park.

| type | items | | type | items |
|---|---|---|---|---|
| bench | 523 | | trash-can | 42 |
| bike-rack | 167 | | post-box | 22 |
| hydrant | 97 | | needle-drop | 21 |
| shelter | 11 | | newspaper-box | 16 |
| washroom | 14 | | drinking-fountain | 8 |
| planter | 8 | | bus-shelter | 6 |
| pay-phone | 6 | | memorial | 3 |
| dumpster | 2 | | **total** | **946** |

Newspaper boxes carry the vanity-press hooks as data — `read` + `publish` (Zack's 2026-11-22 ruling: anyone can publish an entire paper of their own). Every item carries its type's interaction hooks verbatim (test §C).

## Density follows the zone model (test §E)

Dealt spacing is a function of the sourced population model's peak people-present per zone (systems/density.js): spacing = base / (0.3 + 0.7 × zoneFactor). Mechanism proven (Gastown 60 m < Oppenheimer 172 m ≤ off-model 172 m) and outcome proven (15 zone pairs with ≥25% peak difference compared on dealt-bench density, 0 inverted). One design correction made during the lane: off-model ground originally took a flat 0.12 factor, which dealt it *denser* than Oppenheimer — the quietest zone the model actually counted. Off-model is **unknown**, so its factor is now the minimum modelled factor by construction.

Zone totals: Chinatown 113 · dtes-core 93 · hastings-corridor 76 · gastown 62 · main-hastings-crossroads 19 · oppenheimer 19 · off-model (dealt network outside the model's zones) 564.

## Honest boundaries

- **Coverage is the dealt street network** — the DTES slice (Cambie→Clark, Powell→Prior/Terminal). West and north of the slice the world frame is open territory with no dealt streets yet (WO-2 compiler work, per docs/WORLD-SCALE.md §5); there is no street network there to furnish.
- The WO-16 work order also names **fire halls** in their real spots and an **urban-decay pass**: fire halls are buildings/places, not furniture items, and no fire-hall point source exists in the estate-held extracts (the one "Firehall" hit is the Firehall Arts Centre place, already a place in the game). The decay pass is art/rendering work; this lane is data + placement. Both are named here as **not done by this lane**, not silently absorbed.
- Washroom *placement* is here; the washroom system (out-of-service, occupation) is WO-15's, and its lane's data (`client/data/washrooms.json`, in flight concurrently) is untouched.
- No wiring: `dealFurniture(ground)` takes the Map's geometry as an argument; the integration lane wires it when it assembles the next bundle.
