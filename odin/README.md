# Odin — Vancouver C2 Map

`odin-map-city.html` is the full city-wide Odin map of Vancouver: one
self-contained HTML file (~12 MB) with every data layer embedded in it.

## Opening it

Open `odin-map-city.html` in any modern browser — double-click it, or drag it
into a browser window. There is no server to run and nothing to install.

One requirement: **an internet connection**. The data layers are embedded in
the file, but the basemap tiles and the Leaflet library load live from the
web, so the map stays blank offline.

## The controls

- **Layers panel** (top right): radio buttons switch the basemap; checkboxes
  toggle the 17 data layers. Each layer has a colour dot matching its colour
  on the map. The list scrolls — it is taller than a phone screen.
- **Click anywhere on the map**: a popup opens with a live Google Maps
  "businesses near here" search link for that exact point. (There is no
  embedded Google layer — this click-to-lookup is the delivered form.)
- **Popups**: most features are clickable and describe themselves — bridges
  and tunnels name the structure, licence points name the business, X-Files
  points name the episode.

## Basemaps

| Basemap | Notes |
|---|---|
| Esri World Street Map | **Default.** Real street cartography, dark-treated to the Cute City palette. |
| Esri World Imagery | Satellite. |
| CARTO Voyager | Light street map. Serves placeholder tiles on some networks. |
| OpenStreetMap | Standard OSM. Its tile policy may block use from a local file. |

## The 17 layers

On by default (8): city boundary, footprints 2015, lanes, bridges, tunnels,
port terminals + Wreck Beach, X-Files locations, THUG spots. The other 9 are
one checkbox away.

| Layer | What it shows | Count | Default |
|---|---|---|---|
| City boundary | The municipal boundary of the City of Vancouver (dashed line) | 1 | **on** |
| Footprints 1999 (CoV) | Building footprints, 1999 vintage — downtown peninsula only | 3,259 | off |
| Footprints 2009 (CoV, DTES capture) | Building footprints, 2009 — DTES capture only | 1,310 | off |
| Footprints 2015 (CoV, DTES capture) | Building footprints, 2015 — DTES capture only | 1,116 | **on** |
| Buildings — OSM-conflated current (DTES) | Current buildings, CoV 2015 conflated with OpenStreetMap | 1,290 | off |
| DIFF candidate NEW (post-2015, unverified) | Buildings in current OSM with no 2015 match — candidates only, unverified | 27 | off |
| DIFF candidate DEMOLISHED (unverified, low precision) | 2015 buildings with no current OSM match — low precision, treat as leads | 84 | off |
| Lanes / alleyways (city-wide) | Every lane and alleyway in the city | 7,859 | **on** |
| Streets (city-wide) | The full public street network | 17,073 | off |
| Contours 10 m (city-wide) | Elevation contours at 10 m spacing | 811 | off |
| Parcels (DTES only) | Property parcels — DTES only (see limits) | 1,294 | off |
| Bridges + viaducts + guideways | Bridges, the Georgia/Dunsmuir viaducts, Granville/Burrard/Cambie bridges, SkyTrain guideways — cut at the city boundary | 975 | **on** |
| Tunnels | Canada Line, Expo Line downtown, Cassiar Tunnel, Dunsmuir rail tunnel — OSM centrelines, approximate | 258 | **on** |
| Business licences — LIVE CoV export, issued 2025/26 (city-wide) | Licensed businesses as points. Heavy layer (58k points) — give it a moment | 58,280 | off |
| Port terminals + Wreck Beach | Port terminal markers, plus Wreck Beach (on UBC lands, outside the boundary, included deliberately) | 4 | **on** |
| X-Files locations (episode-tagged) | Filming locations from the Vancouver-shot seasons, episode-tagged where the source allows; pink points are Scully scenes | 60 | **on** |
| Tony Hawk's Underground — Vancouver spots | Real-world counterparts of spots in the game's Vancouver level, sourced per point | 5 | **on** |

## Where the data comes from

- **City of Vancouver Open Data**: city boundary, building footprints
  (1999 / 2009 / 2015), lanes, streets, 10 m contours, parcels.
- **Business licences**: City of Vancouver Open Data live export, fetched
  2026-12-05, filtered to status = Issued, folder years 2025/2026. This is
  CoV licence data — it is **not** Google data.
- **Current buildings**: CoV 2015 footprints conflated with OpenStreetMap
  (Overpass extract, 2026-11-23), DTES only.
- **Bridges and tunnels**: OpenStreetMap via Overpass, live extract
  2026-12-05.
- **X-Files locations**: Boggsfiles season location pages + Fangirl Quest
  (revival seasons), geocoded via Nominatim.
- **THUG spots**: per-point sources, named in each popup.

## Known limits

- **Parcels are DTES only.** A city-wide parcel layer (~90k polygons) cannot
  be embedded in a single HTML file at this fidelity.
- **Footprint vintages are partial**: 1999 covers the downtown peninsula
  only; 2009 and 2015 are DTES captures. No municipal footprint vintage newer
  than 2015 exists in the City of Vancouver Open Data catalogue (checked live
  2026-12-05) — 2015 is the newest the city publishes.
- **Licences plotted: 58,280 of 112,919.** The rest of the issued licences
  have no geometry in the export and are not plotted.
- **The DIFF layers are candidates, not facts.** They come from a DTES-only
  vector comparison (2015 CoV vs current OSM). Candidate-DEMOLISHED precision
  is low; none of the 27 candidate-NEW buildings was corroborated by a
  building permit within 40 m.
- **The boundary is a line, not a mask** — outside it you see basemap only,
  no data. Bridges leaving the city are cut at the boundary.
- **Tunnel geometry is approximate** — OSM centrelines, portal-to-portal
  where unsurveyed.
- **X-Files coverage is the sourced, geocodable subset** (60 points), not
  every location from eleven seasons. Out-of-city locations (Riverview
  Hospital, SFU, UBC lands) are excluded by the extent rule.
- Snapshot layers inherit their sources' vintages: footprints as labelled,
  OSM-derived layers as of their extracts, licences as of the 2026-12-05
  fetch.

---

Part of SkidZ on the Block / Cute City. Styling follows the game's own
palette (ink `#07060b`, paper `#f3ecd9`, pink `#ff2e9a`, green `#46ff7d`,
neon `#28d6dc`).

— Muse
