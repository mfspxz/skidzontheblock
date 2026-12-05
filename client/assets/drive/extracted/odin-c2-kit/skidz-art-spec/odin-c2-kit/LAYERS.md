# Odin C2 — the 17-layer table

Every overlay in the shipped `odin-map-city.html`, with its assigned palette
colour (the layers panel carries a colour dot in this colour beside each
toggle). Sources: `SKIDZ-DESIGN-SYSTEM.md` §5.15 and
`~/workspace/odin-map/build/CITY-BUILD-NOTE.md`. 8 of the 17 are default-on in
the shipped file (verified headless); business licences are off by default.

| # | Layer | Colour | Token | Coverage / count | Notes |
|---|---|---|---|---|---|
| 1 | City boundary | `#f3ecd9` dashed | paper | city | line, not a filled mask |
| 2 | Footprints 1999 | `#cfc5a5` | paper-dim | downtown peninsula | oldest municipal vintage |
| 3 | Footprints 2009 | `#d9a066` | tan | DTES capture only | |
| 4 | Footprints 2015 | `#ff941f` | orange | DTES capture only | newest municipal vintage that exists (verified 2026-12-05) |
| 5 | Buildings — OSM-conflated current | `#ff5fb4` | pink-hot | DTES only, 1,289 | CoV 2015 ⨝ OSM Overpass |
| 6 | DIFF — new (candidate) | `#46ff7d` | green | DTES pilot, 27 candidates | permit corroboration 0/27 — candidate, unverified |
| 7 | DIFF — demolished (candidate) | `#ef1e50` | danger | DTES pilot, 84 candidates | precision low — candidate, unverified |
| 8 | Lanes / alleyways | `#28d6dc` | neon | city-wide, 7,859 | |
| 9 | Streets | `#77717b` | grey | city-wide, 17,073 | |
| 10 | Contours 10 m | `#a8965c` | contours-derived | city-wide, 811 | the one derived colour: paper-dim, HSL lightness −22 |
| 11 | Parcels | `#1fae52` | green-dim | DTES only, 1,293 | city-wide source not embeddable at this fidelity |
| 12 | Bridges + viaducts + guideways | `#ff2e9a` | pink | city extent, 975 | cut at the boundary per-structure |
| 13 | Tunnels | `#e927a9` dashed | magenta | city extent, 258 | |
| 14 | Business licences | `#f5e84a` | yellow | city-wide, 58,280 plotted | CoV live export 2026-12-05; canvas-rendered; off by default |
| 15 | Port terminals | `#28d6dc` | neon | point markers | |
| 16 | Wreck Beach | `#28d6dc` | neon | point marker | UBC lands — outside the boundary, included by operator order, labelled |
| 17a | X-Files locations | `#f3ecd9` | paper | 60 points | sourced subset; total coverage UNKNOWN |
| 17b | X-Files — Scully points | `#ff5fb4` | pink-hot | 11 of the 60 | the source names Scully or the location is hers |
| 17c | THUG spots | `#46ff7d` | green | 5 points | per-point sources in popups; one counterpart UNVERIFIED |

Basemaps (not overlays): OSM / Esri street-class and Esri satellite, treated
per `BASEMAP.md`. Click anywhere → popup with a live Google Maps "businesses
near here" link (no embeddable Google layer exists; it was not faked).

— Muse, 2026-12-05
