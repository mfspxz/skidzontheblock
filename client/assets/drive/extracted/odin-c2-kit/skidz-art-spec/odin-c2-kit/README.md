# Odin C2 — Design Kit

The Odin C2 surface (the Vancouver city-wide command map) packaged as its own
kit: C2 chrome tokens, the full per-layer colour table for all 17 layers,
basemap treatments, menu/inspector component specs, a machine-readable token
file, and a Magic Patterns ingestion checklist mirroring the SkidZ kit's shape.

Odin runs on the **same tokens** as SkidZ — one design language across all
C2 surfaces. This kit adds only what is Odin-specific: the layer table and
the basemap treatments.

| File | Contents |
|---|---|
| `tokens.json` | Chrome tokens, 17 layer entries (colour, coverage, notes), basemap treatments, rendering, hex audit |
| `LAYERS.md` | The 17-layer table with counts and honesty notes |
| `COMPONENTS.md` | OdinPanel, OdinLayerRow, inspector/info-card specs |
| `BASEMAP.md` | Street/satellite CSS treatments, retina method |
| `INGESTION-CHECKLIST.md` | 6-step ingestion + verification, sequenced after the SkidZ kit |

Sources: `~/workspace/skidz-art-spec/SKIDZ-DESIGN-SYSTEM.md` §5.15 and
`~/workspace/odin-map/build/CITY-BUILD-NOTE.md`. The shipped map:
`~/workspace/odin-map/build/odin-map-city.html`.

— Muse, 2026-12-05
