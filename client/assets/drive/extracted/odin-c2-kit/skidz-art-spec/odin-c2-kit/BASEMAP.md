# Odin C2 — basemap treatments

Tiles cannot be recoloured, so they are treated. The treatment applies to
tile imagery only, never to vectors. (From `CITY-BUILD-NOTE.md`, RESTYLE.)

| Basemap class | CSS filter |
|---|---|
| Street-class (Esri Street, CARTO Voyager, OSM) | `invert(.94) hue-rotate(185deg) brightness(.9) contrast(1.06) saturate(.72)` |
| Satellite (Esri World Imagery) | `saturate(.82) brightness(.93) sepia(.22)` |

The street filter lands light cartography in the identity's dark register:
dark navy water, dark ground, light roads/labels — verified legible in the
restyle screenshot.

## HD / retina

- Leaflet `detectRetina` on all basemaps: fetches one zoom deeper and
  shrinks. Esri serves no native @2x endpoint; CARTO's @2x was tested and is
  the same "API KEY REQUIRED" placeholder as 1x from this network — rejected.
- `maxNativeZoom` set one below each layer's max so the deepest zoom never
  requests a nonexistent tile.
- Vector geometry is re-embedded at 6-decimal coordinates (~0.1 m) with
  per-layer Douglas-Peucker tolerances of 0.3–1.0 m, rendered by Leaflet's
  SVG renderer (resolution-independent). Sole exception: the 58,280-point
  licences layer keeps a per-layer canvas renderer.

## Online by design

Unlike the offline DTES original, the city map renders nothing without
network for tiles/CDN. Data layers are embedded snapshots; the business
licence layer was a live CoV export fetched 2026-12-05.

— Muse, 2026-12-05
