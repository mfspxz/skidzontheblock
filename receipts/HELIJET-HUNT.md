# HELIJET HUNT — the heliport is placed; the shoreline stays UNKNOWN

**Lane:** HELIJET + Coal Harbour shoreline hunt, 2026-11-24.
**Result: SPLIT.** (1) The Helijet base is **FOUND and placed**
from a published source — `client/data/helijet.json`, proven by
`tools/helijet_test.mjs` (**28 checks, ALL PASS**; waterfront
32/32 and boot still green). (2) The true Coal Harbour
shoreline curve is **still UNKNOWN** — every source in the
standing search order was checked and what each held is
recorded below. No coordinates were invented for either item.
**Verification boundary: TEST-VERIFIED (headless), NOT wired**
— `waterfront.js` is untouched per the brief; the integration
lane applies the data.

## 1. The heliport — FOUND (published)

**Nav Canada, Canada Flight Supplement**, BC Aerodrome/Facility
Directory, entry **BCCBC7 — VANCOUVER / HARBOUR (PUBLIC)
(Heli)**, effective 0901Z 16 May 2024 – 11 Jul 2024 (GPH 205),
read in full via the fltplan.com CFS mirror:

- **REF N49 17 13 W123 06 22 Adj N** → **49.2869444,
  −123.1061111**, elevation 2 ft.
- Operator: **Pacific Heliport Services** — Helijet
  International Inc.'s heliport subsidiary (helijet.com's own
  press release), so this published heliport IS WO-2's
  "Helijet base". Its own site gives the address: **455 West
  Waterfront Road, Vancouver, BC V6B 5E8** — the same address
  as the Vancouver Fraser Port Authority's 2021 floating-
  helipad ramp-replacement project for this facility.
- HELI DATA as published: FATO/TLOF CENTRE 90' × 90' CONC
  (safety area 120' × 120', 20,000 lbs); FATO WEST and FATO
  EAST each 149' × 149' non-supporting (safety areas 198');
  PAD-1..4 (52', 52', 52', 44' dia). Procedures note hover
  areas over water immediately E & W of the helipad — a
  floating deck, which the 2 ft elevation confirms.
- Corroboration: Wikipedia's *List of airports in the Lower
  Mainland* lists the identical reference point (49°17′13″N
  123°06′22″W), citing the CFS and Nav Canada's Water
  Aerodrome Supplement.

**Placement:** the point projects with the waterfront module's
own formula (32 px/m, origin 49.320/−123.170 — the formula
first re-proven against Waterfront Station's known projection,
(135202, 122231)) to **world (148349, 117752)** — east of
Waterfront Station, inside the compiled world. Plausible
ground, three independent answers: the waterfront module's
waterline says water; PORT_GEO's water rect contains it; the
NRCan HRDEM grid reads **0.1 m** there through the game's own
`heightAtLatLon`. The deck intersects **none** of PORT_GEO's
land footprints (yard, promenade, dock, Crab Park, rail strip,
shore corridor all checked).

**What is published vs derived, stated in the data itself:**
only the point and the CFS heli data are published. The deck
outline (100 × 50 m centred on the REF point) is **derived**
— sized from the CFS FATO dimensions; no source gives a deck
outline. The shore corridor (deck's south edge due south to
the module's waterline) is **derived** — a game-space
connector for the integration lane; the real ramps' geometry
is in no source found. The "294.4 m offshore" figure in the
data is measured against the game's flat port waterline
(PORT_DIALS.shoreLat 49.28430), NOT surveyed — the true
shoreline at that longitude is item 2, still UNKNOWN.

## 2. The Coal Harbour shoreline — UNKNOWN stands

The search, in the standing order (hypertimeline → Drive →
estate → web), for BOTH items:

- **Ledger / hypertimeline:** no entry concerns the heliport
  or the shoreline. (Literal `CBC7` grep hits are the hex
  substring inside sha256/md5 fields of chat-mining records —
  false positives, checked and dismissed.)
- **Drive:** the full inventory
  (`~/workspace/spec-reconciliation/drive-full-inventory.csv`,
  97,132 rows) searched on the name field: `helijet` /
  `heliport` = **0 hits**; `shoreline` / `coastline` = **0
  hits**. The only OSM-named files in Drive are `osm_ssi_*`
  (Salt Spring Island arts, parks, protected areas) — the
  wrong geography entirely.
- **Estate:** ripgrep over the geo trees (coal-harbour-cute-
  city, cute-city-geospatial, vancan-10-10,
  vancan-tricycle-150, vancouver-surveillance,
  translink-repeater) plus a full-workspace sweep: **no geo
  source holds the heliport or a Coal Harbour shoreline
  polyline.** Hits were prose only (a Gemini-haul chat
  mentioning Helijet; agent tool-output caches). `harbour-
  green-geo.json` holds Harbour Green Park points (1199 W
  Cordova St), no shoreline geometry. In the skidz repo: GTFS
  stops, dtes-places, data/world.json — as the WO-2 receipt
  already recorded, re-confirmed.
  - **The one real candidate in-estate: `elevation.json`**
    (NRCan HRDEM Mosaic DTM, the topography lane's grid).
    Tested through the game's own `heightAtLatLon`: its
    orientation is proven (Main × Hastings reads 11.9 m vs
    the topography receipt's 11.7; mid-inlet −1.9 m), and it
    corroborates the heliport (above). **As a shoreline
    source it fails, on evidence:** it is a smoothed 20 m DTM
    with SRTM-class fill over the inlet, so near the water's
    edge it is a ramp, not a line — Waterfront Station reads
    11.0 m, the floating SeaBus berths ~4 m, Victory Square
    9.6 m against the published 18.8 m the topography lane
    recorded. A 0.5 m-threshold boundary scan of the
    Granville→Cambie span produces a flickering noise band
    (rows 151–166, lat ≈ 49.2927–49.2902 — hundreds of metres
    north of the feed-verified waterline at 49.2861), and the
    "boundary" moves with the threshold chosen. A polyline
    extracted from it would be a threshold choice dressed as
    geometry. **Not used.** (Extraction probes are preserved
    at `~/workspace/skidz-helijet-scratch/`.)
- **Web:** the CFS gave the heliport (above). For the
  shoreline: the City of Vancouver Open Data Portal has **no
  shoreline/coastline dataset** (its coastal dataset is the
  designated floodplain — a flood boundary, not the
  shoreline curve). OpenStreetMap holds the true coastline,
  but no OSM extract exists in the estate and the geometry
  could not be retrieved as data through this lane's tools
  (search surfaced transit-stop nodes; OSM coastline geometry
  is served via the API/Overpass, not as readable page text).

**What unblocks the shoreline:** an OSM extract landed in the
estate (a Geofabrik BC .pbf, or an Overpass pull of the
Burrard Inlet `natural=coastline` way for the Granville→
Cambie span) — from there the patch is a mechanical
extraction into `client/data/coal-harbour-shore.json`, and
this receipt's search record is the provenance header it
should carry. Until then the WO-2 waterline's Granville foot
stays 'derived', honestly.

## Remainders (named, not this lane's)

- **Integration:** wire `helijet.json` (deck solidity, the
  corridor, a Helijet departure board if WO-7 wants one) and
  flip `waterfront.json`'s meta `helijet` note — it still
  reads UNKNOWN there; this lane did not edit WO-2's files.
- **Shoreline patch:** waits on an OSM extract, above.
