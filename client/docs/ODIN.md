---
product: c2-mapping
node: odin
status: +1
ninety_five: The map is real survey data plus one rigid translation. The only authored element is the scout tour, and its honesty note says so in the file that carries it.
receipts: api:http://127.0.0.1:8095/odin.geojson
owner: Cute City
updated: 2026-12-05
---

# ODIN — the whole-city twin and the tactical viewer

Two pages, one origin. The city page flips you from the game to the whole
map; the tactical viewer is the command map the C2 console embeds.
api:http://127.0.0.1:8095/odin.html

## WHAT IT IS

**`/odin.html`** — the whole-city twin page. A Leaflet map of Vancouver
carrying the estate twin overlay, live twin statistics, a layer list, and the
ESTATEMIND chat drawer. api:http://127.0.0.1:8095/odin.html

**`/odin-viewer/`** — the tactical command map. It carries the scout tour, the
live lodging zones, the live incident feed, the survey reference layers and
the drone tile groups. api:http://127.0.0.1:8095/odin-viewer/

The viewer is the iframe behind the C2 dashboard's MAP tab, served same-origin
so it needs no CORS. file:client/c2/serve_odin.py

## HOW TO RUN

Both pages are served by the unified host; there is nothing extra to start.

```
cd client
python serve_demo.py
```

Open the city page, or the viewer directly. The standalone viewer server
exists for development on its own port. file:client/c2/serve_odin.py

## PROOF

### The Salmo re-anchor

The scout tour began as demo placeholders clustered near the wrong ground. It
was moved by a single rigid translation so its centroid lands on the real
restored survey centroid at Salmo River Ranch.
file:client/c2/REANCHOR.md

- Tour nodes moved: 18, all Point geometry.
  api:http://127.0.0.1:8095/odin.geojson
- Original tour centroid: 49.17938888888888, -117.28013888888889.
  file:client/c2/REANCHOR.md
- Target survey centroid: 49.10110020463766, -117.27216503755231.
  file:client/c2/REANCHOR.md
- Live centroid served today: 49.1011002046, -117.2721650376.
  measured:mean of the 18 Point coordinates from api:http://127.0.0.1:8095/odin.geojson
- Survey points the centroid was computed from: 103.
  counted:features in the restored `smf_points` layer, via api:http://127.0.0.1:8095/api/layers
- Node types in the tour: 17 venues and 1 festival node.
  counted:node_type property across api:http://127.0.0.1:8095/odin.geojson

Relative layout, feature count, geometry types and every property were left
untouched by the move. No node was invented, removed or relabelled.
file:client/c2/REANCHOR.md

The translation is honest about what it is: the group centroid is
survey-accurate, the individual node positions are the original demo layout
shifted as a block. file:client/c2/REANCHOR.md

### The tactical viewer

- Reference layer toggles: 11. counted:REFERENCE_LAYER_DEFS in file:client/odin-viewer/index.html
- Survey layers behind them: 13, carrying 1,411 features.
  api:http://127.0.0.1:8095/api/layers
- Lodging zones drawn live: 23. api:http://127.0.0.1:8095/zones
- Scout-tour nodes drawn live: 18. api:http://127.0.0.1:8095/odin.geojson
- Live layers on by default: the tour, the zones and the incidents.
  file:client/odin-viewer/index.html

### The city page

- Twin-overlay features: 2,186 — 1,374 roads, 759 buildings, 17 parks,
  36 landmarks. counted:feature properties in file:client/twin-overlay.json
- The page reports the OSM extract count and the overlay count side by side
  rather than merging them. file:client/odin.html
- The chat drawer posts to the local model with a 160-token budget and a
  temperature of 0.3. counted:max_tokens in file:client/odin.html
- The drawer carries the same grounded system prompt as ESTATEMIND, including
  the real C2 contract and the worked threshold example.
  file:client/odin.html

## GAPS

- **The viewer's hard-coded view centre is stale.** `SALMO` in the viewer is
  still the pre-re-anchor centroid, and its comment still calls that value the
  verified centroid. The map corrects itself once the tour loads, because the
  tour layer calls `fitBounds` on load, so the picture is right even though
  the constant is wrong. file:client/odin-viewer/index.html
- **Two survey layers have no viewer toggle.** `hosts` and `installations`
  are in the C2 layer index but absent from the viewer's slug table, so they
  are served at `/geojson/` and unreachable at `/layers/`.
  counted:serve_odin.SLUGS
- **The city page's basemap and the viewer's basemap are both remote.** The
  viewer needs Stadia tiles and the city page needs Leaflet from a CDN; both
  go blank offline. file:client/odin-viewer/index.html
- **The city page's device markers are mock.** The eight CoT device markers
  are a demonstration overlay, not a live feed. file:client/odin.html
- **The tour is not a survey.** Only the group centroid is survey-accurate.
  file:client/c2/REANCHOR.md

## RECEIPTS

- api:http://127.0.0.1:8095/odin.geojson — 18 Point features, live; centroid
  measured at 49.1011002046, -117.2721650376.
- api:http://127.0.0.1:8095/api/layers — 13 layers, 1,411 features, live.
- api:http://127.0.0.1:8095/zones — 23 lodging zones, live.
- file:client/c2/REANCHOR.md — the translation delta, the because[] chain and
  the verification block.
- file:client/odin-viewer/index.html — the 11 reference toggles, the
  fitBounds correction, and the stale SALMO constant.
- file:client/twin-overlay.json — 2,186 overlay features.
- file:client/odin.html — the 160-token chat budget and the grounded prompt.
