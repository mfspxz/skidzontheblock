---
product: c2-mapping
node: host
status: +1
ninety_five: The routing table is deterministic. The only non-deterministic surface is the upstream model, which is outside this host and reported as an honest 502 when absent.
receipts: api:http://127.0.0.1:8095/api/layers
owner: Cute City
updated: 2026-12-05
---

# The unified host

One origin, one command, stdlib only. Every surface of the demo is served from
`client/serve_demo.py`; nothing is opened from `file://`.

## WHAT IT IS

A single Python standard-library HTTP server that composes three real servers
into one origin so the browser never needs CORS:

- the static playable client root — file:client/serve_demo.py
- the Shambhala C2 API and WebSocket — file:client/c2/serve_c2.py
- the ODIN survey layers and scout tour — file:client/c2/serve_odin.py

It listens on one port and serves the game, the whole-city map, the tactical
viewer, the C2 dashboard, the estate chat, the receipts ledger, the estate
directory and the credits page. counted:8 top-level HTML surfaces, each probed
live and returning 200. api:http://127.0.0.1:8095/

## HOW TO RUN

```
cd client
python serve_demo.py
```

Banner printed on start:

```
unified playable host: http://127.0.0.1:8095/  (C2 /c2-dashboard/, map /odin-viewer/, AI /llama/*)
```

Nothing to install. No pip, no npm, no build step.

## PROOF

### Routes — probed live

Every row below was probed with curl against the running host and returned the
status shown. measured:curl on http://127.0.0.1:8095, status code per path

| Route | Status | What it is |
|---|---|---|
| `/` | 200 | the game — api:http://127.0.0.1:8095/ |
| `/odin.html` | 200 | whole-city twin page — api:http://127.0.0.1:8095/odin.html |
| `/odin-viewer/` | 200 | tactical Leaflet viewer — api:http://127.0.0.1:8095/odin-viewer/ |
| `/c2-dashboard/` | 200 | Shambhala C2 console — api:http://127.0.0.1:8095/c2-dashboard/ |
| `/mind.html` | 200 | ESTATEMIND chat — api:http://127.0.0.1:8095/mind.html |
| `/receipts.html` | 200 | receipts ledger — api:http://127.0.0.1:8095/receipts.html |
| `/estate.html` | 200 | estate directory — api:http://127.0.0.1:8095/estate.html |
| `/credits.html` | 200 | suite annual report — api:http://127.0.0.1:8095/credits.html |

### C2 API surface

| Route | Method | What it returns |
|---|---|---|
| `/api/layers` | GET | layer index — api:http://127.0.0.1:8095/api/layers |
| `/api/thresholds` | GET | threshold definitions — api:http://127.0.0.1:8095/api/thresholds |
| `/api/v1/permissions/{role}` | GET | RBAC payload — api:http://127.0.0.1:8095/api/v1/permissions/crew |
| `/geojson/{layer}.geojson` | GET | one survey layer — api:http://127.0.0.1:8095/geojson/roads.geojson |
| `/layers/{slug}.geojson` | GET | same layer, layer-stamped — api:http://127.0.0.1:8095/layers/roads.geojson |
| `/odin.geojson` | GET | the scout tour — api:http://127.0.0.1:8095/odin.geojson |
| `/zones` | GET | lodging zones as live items — api:http://127.0.0.1:8095/zones |
| `/incidents` | GET / POST | incident feed and create — api:http://127.0.0.1:8095/incidents |
| `/incidents/{id}` | PATCH | status transition — api:http://127.0.0.1:8095/incidents |
| `/receipts` | GET | hash-chained ledger — api:http://127.0.0.1:8095/receipts |
| `/shifts` | GET | shift feed — api:http://127.0.0.1:8095/shifts |
| `/drone_tiles_manifest.json` | GET | drone tile manifest — api:http://127.0.0.1:8095/drone_tiles_manifest.json |
| `/ws` | UPGRADE | RFC6455 broadcast — measured:handshake returned 101 Switching Protocols |

### The model proxy

`/llama/*` is a same-origin reverse proxy to the local model server on port
8081, so the browser never talks cross-origin.
measured:serve_demo.py urllib timeout is 600 seconds, read at
file:client/serve_demo.py

When the model server is absent the proxy does not pretend. It answers with an
HTTP 502 carrying the reason. file:client/serve_demo.py

```
{"error":"llama-server offline at 127.0.0.1:8081","detail":"..."}
```

measured:live probe of api:http://127.0.0.1:8095/llama/v1/models returned 502
while the model server was down, and the game and C2 kept working.

### Numbers this host publishes

- Survey layers: 13 — api:http://127.0.0.1:8095/api/layers
- Survey features across those layers: 1,411 — api:http://127.0.0.1:8095/api/layers
- Layers reachable at `/layers/{slug}.geojson`: 11 — counted:serve_odin.SLUGS
- Lodging zones: 23 — api:http://127.0.0.1:8095/zones
- Scout-tour nodes: 18 — api:http://127.0.0.1:8095/odin.geojson

## GAPS

- **The unified host does not seed demo incidents.** `seed()` is called from
  the `__main__` block of the C2 server, which never runs when the host imports
  it as a module. A freshly started host answers `/incidents` with zero items.
  file:client/c2/serve_c2.py
- **The unified host does not load the receipts file.** The ledger is appended
  to `receipts.jsonl` but never read back at boot, so `/receipts` is empty
  until the first action in that process. file:client/c2/serve_c2.py
- **Two layers are unreachable at `/layers/`.** `hosts` and `installations`
  are in the C2 layer index and served at `/geojson/`, but are absent from the
  viewer's slug table. counted:serve_odin.SLUGS
- **`/shifts` is an empty stub.** It answers with a zero-length list.
  api:http://127.0.0.1:8095/shifts
- **The survey source is an absolute path.** Layers are read from a restoration
  directory outside this repo; on a machine without it, the layer routes fail.
  file:client/c2/serve_c2.py
- **Thresholds are read-only.** There is no write route for them.
  api:http://127.0.0.1:8095/api/thresholds

## RECEIPTS

- api:http://127.0.0.1:8095/api/layers — 13 layers, 1,411 features, live.
- api:http://127.0.0.1:8095/odin.geojson — 18 scout-tour nodes, live.
- api:http://127.0.0.1:8095/zones — 23 lodging zones, live.
- measured:curl status probe of all 8 HTML surfaces plus the API routes, run
  against the host started by `python client/serve_demo.py`.
- measured:WebSocket handshake on `/ws` returned 101, and a subsequent
  `POST /incidents` was broadcast to the open socket.
- file:client/serve_demo.py — the route table, the 600-second proxy timeout,
  and the honest 502 body.
- file:client/c2/serve_odin.py — the 11-slug layer table and the gap above.
