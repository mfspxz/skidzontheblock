---
product: cute-city
node: runbook
status: +1
ninety_five: The runbook is a fixed sequence of probes. The only judgement call is what to say when a probe fails, and each of those is written down.
receipts: api:http://127.0.0.1:8095/
owner: Cute City
updated: 2026-12-05
---

# The demo runbook

Five beats, one origin, one command. Everything below was probed against the
running host before this page was written.

## WHAT IT IS

The talk track for the suite. One host serves the game, the whole-city map,
the tactical viewer, the C2 console, the estate chat, the receipts ledger, the
estate directory and the credits page. api:http://127.0.0.1:8095/

## HOW TO RUN

```
cd client
python serve_demo.py
```

For the chat beats, start the model server first, in a second terminal:

```
cd C:\Users\user\northstar\compression
llama\llama-server.exe -m Qwen3.5-4B-Q4_K_M.gguf --lora full_estate_lora.gguf \
  --host 127.0.0.1 --port 8081 -c 4096 -t 4 \
  --chat-template-kwargs "{\"enable_thinking\":false}"
```

The host proxies `/llama/*` to port 8081. If the model server is down the
proxy answers 502 and says why; the game and the C2 console keep working.
file:client/serve_demo.py

### The one external dependency

The survey layers are read from an absolute path outside this repo:
`C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala`.
Without it, `/layers/*.geojson`, `/zones` and the ODIN survey layers fail.
Everything else is self-contained in `client/`. file:client/c2/serve_c2.py

## PROOF

### Pre-flight

1. The host prints its banner and the root path answers 200.
   api:http://127.0.0.1:8095/
2. The survey directory exists. file:client/c2/serve_odin.py
3. The model server answers on port 8081.
   api:http://127.0.0.1:8095/llama/v1/models
4. The WebSocket upgrades. measured:101 Switching Protocols on `/ws`

### Beat 1 — play the block

Root path. api:http://127.0.0.1:8095/

```
WASD / arrows   move
E               talk
Space           act / interact
+ / -           zoom
mouse wheel     zoom out to the whole-block god view
```

Talk track: a top-down block on real footprints, original art, an
offline-first PWA, no engine. 2,240 buildings and 240 vehicles are the two
numbers worth saying out loud. counted:node import of `client/js/map.js`

### Beat 2 — ODIN, the whole-city twin

The top-right ODIN button in the game HUD.
api:http://127.0.0.1:8095/odin.html

Talk track: 2,186 twin-overlay features on the city page, 13 survey layers
carrying 1,411 features behind the tactical viewer, 18 scout-tour nodes
re-anchored to the survey centroid at 49.1011, -117.2722.
api:http://127.0.0.1:8095/api/layers

### Beat 3 — Shambhala C2

The SHAMBHALA C2 link on the ODIN page.
api:http://127.0.0.1:8095/c2-dashboard/

Talk track: 14 roles on the permissions tab, 5 thresholds on the config tab,
the MAP tab iframing the tactical viewer same-origin. Acknowledge an incident
in one window and watch the second window update over the WebSocket. That is
the demo moment. counted:ROLES and THRESHOLDS in file:client/c2/serve_c2.py

### Beat 4 — ESTATEMIND

api:http://127.0.0.1:8095/mind.html

Talk track: the model is local, the adapter is the one trained on the estate,
and the page says plainly that its model chips are labels for one server.
Ask it something estate-specific live. Generation runs at roughly 3 to 6.5
tokens per second on this machine.
log:C:\Users\user\northstar\compression\llama-server.log

### Beat 5 — receipts

api:http://127.0.0.1:8095/receipts.html

Talk track: every C2 action appends a receipt, each entry chains to the
previous hash, and the ledger is append-only. The close is that the city
keeps its own receipts. file:client/c2/serve_c2.py

### The close

The estate directory is the last page: api:http://127.0.0.1:8095/estate.html

### What ships

- The final archive is `SKIDZONTHEBLOCK-FINAL-DEC5.zip` at 395,906,460
  bytes. counted:file size on disk
- It contains 4,455 files, all of them files rather than directory entries.
  counted:zipfile infolist, zero directory entries
- The repository is public.
  api:https://github.com/mfspxz/skidzontheblock

## GAPS

- **The model server is not running right now.** The chat beats need it
  started first; the proxy answers 502 until then.
  measured:api:http://127.0.0.1:8095/llama/v1/models
- **A freshly started host has no incidents and no receipts.** The demo
  incidents are seeded only when the C2 server is started directly, and the
  ledger is not reloaded at boot. Create one incident live to populate both.
  file:client/c2/serve_c2.py
- **Incidents are not role-scoped.** Any session sees the whole feed.
  file:client/c2/serve_c2.py
- **Thresholds are static.** They are served and displayed; there is no write
  route. api:http://127.0.0.1:8095/api/thresholds
- **The shifts feed is an empty stub.**
  api:http://127.0.0.1:8095/shifts
- **The tactical viewer's hard-coded centre is stale.** It corrects itself on
  load, but the constant is the pre-re-anchor centroid.
  file:client/odin-viewer/index.html
- **Both maps need the network.** The basemap tiles and the map library load
  from remote hosts; offline, the maps go blank.
  file:client/odin-viewer/index.html

## RECEIPTS

- api:http://127.0.0.1:8095/ and every route in the host page — probed live,
  all 200.
- measured:WebSocket handshake on `/ws` returned 101.
- api:http://127.0.0.1:8095/api/layers — 13 layers, 1,411 features.
- api:http://127.0.0.1:8095/odin.geojson — 18 nodes, centroid 49.1011,
  -117.2722.
- counted:zipfile infolist on the final archive — 4,455 files, 395,906,460
  bytes.
- api:https://github.com/mfspxz/skidzontheblock — public.
- log:C:\Users\user\northstar\compression\llama-server.log — the throughput
  figures quoted in beat 4.
