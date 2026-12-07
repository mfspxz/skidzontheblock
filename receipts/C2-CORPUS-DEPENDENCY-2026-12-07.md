# C2 survey-corpus dependency — blocker found, fixed, measured

Date: 2026-12-07 (UTC). Lane: ship-readiness pass over the uncommitted body.
Repo: skidzontheblock (PUBLIC). Host: Windows 10.0.26300 x64, Node v26.13.1,
Python 3.12. Live origin under test: http://127.0.0.1:8095 (`client/serve_demo.py`).

## What was checked

Every number the README's demo-surface table asserts about `/`, `/odin-viewer/`
and `/c2-dashboard/`, measured rather than quoted (AGENTS: "every claim about the
estate carries its source").

| Claim | Measured | How |
|---|---|---|
| 2,240 buildings | **2,240** — PASS | node import of `client/js/map.js`, `Map.buildings.length` (probe: `C:/Users/user/skidz-rc-scratch/map-2026-12-06/count-buildings.mjs`) |
| of those, named | 380 — PASS | same import, filter `name !== 'DTES building'` |
| 240 vehicles | 240 — PASS | `client/js/v1-entities.js:1233` — `traffic = Array.from({ length: 240 }, …)` |
| 13 layers / 1,411 features | 13 / 1,411 — PASS **on a host with the corpus** | per-file feature count of `geojson_raw` (crew_volunteer_stations 43, drone_deploy_20260708 394, fences 54, grid 414, heli_evac 1, hosts 4, installations 43, roads 293, shambhalodging_zones 23, sham_utilities_lines 19, smf_areas 18, smf_points 103, staging_areas 2) and live `/api/layers` |
| 18 tour nodes | 18 — PASS | `client/odin-viewer/c2.geojson` feature count |
| 23 zones | 23 — PASS (live `/zones`) | 23 features in `shambhalodging_zones.geojson`. **Not** the 25-entry RBAC `ALL_ZONES` vocabulary at `serve_c2.py:63` — two different things, see "Naming" below |
| 14 roles | 14 — PASS | keys of `ROLES` in `client/c2/serve_c2.py:82` (public, ga, vip, volunteer, vendor, talent, special, staff, crew, security, medical, owner, emergency, admin). Live: crew/volunteer/vendor/security/owner → 200, non-roles → 404 |
| 5 thresholds | 5 — PASS | live `GET /api/thresholds` → `thresholds.length === 5` |
| WebSocket | works — PASS | live `GET /ws` with an Upgrade handshake → 101, `Sec-WebSocket-Accept` recomputed with SHA-1 + `258EAFA5-E914-47DA-95CA-C5AB0DC85B11` and matched |
| hash-chained receipts | present | `client/c2/receipts.jsonl` (the only writable artifact of that server) |

`data/world.json` carries **2,157** buildings and `client/js/dtes-geometry.js`
carries 2,157 `DTES_BUILDINGS` footprints. That is the OSM extract, not the
running world; culling plus procedural west lots produce the 2,240 the game
builds. `client/docs/GAME.md:99-104` already states both numbers and says they
must not be swapped. This pass confirms that note is correct, not a discrepancy.

## The blocker (found here, not previously receipted)

`client/c2/serve_c2.py` resolved the survey corpus from one hardcoded absolute
path on the operator's machine, and built its layer index **at import time**:

```python
ROOT = r"C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala"
…
LAYERS = {}
for fn in sorted(os.listdir(GEOJSON)):   # import-time, unguarded
```

`client/serve_demo.py:24` imports that module at top level, with no try/except.
Therefore on any machine without that directory, `python client/serve_demo.py` —
the command the README gives for the demo — **died before binding a port**. Not a
degraded C2 tab: no game, no suite pages, nothing.

Proven by emulation (`probe-absent-root.py`: the repo's real source, only the path
literal redirected to a nonexistent directory):

```
serve_c2: IMPORT FAILED FileNotFoundError: [WinError 3] The system cannot find the
          path specified: 'C:\fresh-clone-sim\shambhala-restoration\extracted\shambhala\geojson_raw'
```

Two further unguarded call sites in the unified host surfaced only after the first
guard was in place (the emulator crashed on them):

- `client/serve_demo.py:116` — `/layers/<slug>.geojson` called `odin.stamped()`
  directly, bypassing `serve_odin`'s own handler, so the handler raised out of
  `do_GET` and dropped the connection (`http.client.RemoteDisconnected`).
- `client/serve_demo.py:124` — `/zones` did the same for `shambhalodging_zones`.

## The fix

1. `client/c2/serve_c2.py` — corpus resolution, explicit and overridable, with the
   literal kept visible:
   `$SKIDZ_SHAMBHALA_ROOT` (authoritative when set — a declared-absent run must not
   silently fall back and report layers) → `client/c2/shambhala/` (a vendored copy,
   if anyone chooses to vendor) → `OPERATOR_ROOT` (the existing host path) → absent.
   The import-time scan is guarded (`… if LAYERS_PRESENT else []`), so absence means
   zero layers, not zero host.
2. Honest responses instead of a crash or an empty-looking success:
   - `/api/layers` gained `source: "declared" | "vendored" | "host" | "absent"`;
   - `/geojson/<name>` 404 gained `layer_source`;
   - `/layers/<slug>` and `/zones` answer `503 survey-corpus-absent` naming the
     directory consulted and the two repairs, while `/layers/c2.geojson` (the
     committed 18-node tour) keeps serving;
   - the boot line prints `layer-source=…` next to the layer/feature counts.
3. `client/c2/serve_odin.py` — no longer repeats its own copy of the path; it
   imports `ROOT`/`LAYERS_PRESENT` from `serve_c2` so both pages speak about one
   corpus, and guards its own `/layers/` route.
4. `tools/tooling_status.mjs` — new `shambhala-corpus` row (needs: optional, like
   the other out-of-repo corpora). It reads `OPERATOR_ROOT` **out of
   `serve_c2.py`** rather than restating it, so the row cannot stay green after the
   path moves; an unreadable layer counts zero instead of crashing the probe.
   Also: the summary line no longer prints `ALL PRESENT` while optional
   dependencies are absent — it now names how many, and the exit-code comment
   records that optional absences exit 0 by design.

## Measurements after the fix

Absent corpus (`boot-without-corpus.py`, unified host on 127.0.0.1:8099 with
`SKIDZ_SHAMBHALA_ROOT` aimed at a nonexistent dir):

```
resolved: serve_c2.ROOT=C:\fresh-clone-sim\shambhala-restoration\extracted\shambhala
          LAYER_SOURCE=absent  LAYERS=0
  /                          -> 200 (16755 bytes)
  /api/layers                -> 200 (55 bytes)  source=absent, total_features=0
  /geojson/roads.geojson     -> 404  error,layer_source
  /layers/roads.geojson      -> 503  error,detail,still_served
  /layers/c2.geojson         -> 200 (3213 bytes) 18 features
  /zones                     -> 503
  /odin-viewer/              -> 200 (15040 bytes)
  /c2-dashboard/             -> 200 (22874 bytes)
BOOT-WITHOUT-CORPUS: PASS
```

Present corpus — the same host, unmodified environment, restarted on :8095
(no regression; the corpus still resolves to 13/1,411):

```
/api/layers -> layers=13 features=1411 source=host
/zones 200 (3567)   /layers/roads.geojson 200 (217929)   /geojson/hosts.geojson 200 (1397)
/c2-dashboard/ 200 (22874)   /odin-viewer/ 200 (15040)   /ws 101
node tools/tooling_status.mjs → ok  shambhala-corpus: 13 layers, 1411 features
SKIDZ_SHAMBHALA_ROOT=<missing> → opt shambhala-corpus: no geojson_raw under …   (row goes false as required)
```

Both servers byte-compile; `node --check tools/tooling_status.mjs` clean.

## Naming (why 23 and 25 are both true)

`serve_c2.py:63` `ALL_ZONES` is the **RBAC zone vocabulary** — 25 named access
zones for permissions. The README/HOST "23 zones" figure is the **survey lodging
zones** served by `/zones` from `shambhalodging_zones.geojson`. Separately, the
game's own `ALL_ZONES` in `client/js/` is a third thing again (79–80 entries per
`receipts/CORNERS-DRIFT.md:102`). Same identifier, three corpora. Nothing here was
renamed — that is a lane's own contract — but no receipt in this repo may use the
bare phrase "ALL_ZONES" without saying which one.

## Optional dependencies named absent on this host

From the same ledger run, unrelated to C2 but recorded because the ledger is now
the authority for them:

- `build-corners-binary`: not built → `tools/rust` release binary absent; the
  coverage measure still checks corners.json against its own stamp.
- `bundle-dist`: no `dist/` in this tree → `tools/bundle_test.mjs` cannot run; it
  is untested here, not failing.
- `proof-ledger-sibling`: `../../proof-ledger/signatures/manifest.jsonl` does not
  exist → the credits wall's hashes are self-consistent but **not** reconciled
  against the sealed ledger on this host. No receipt may claim the wall is
  ledger-verified from this machine.

## Operator decisions left open (not taken here)

1. **Vendor the corpus or not.** `geojson_raw` is 842 KB (13 files). Vendoring it
   as `client/c2/shambhala/geojson_raw` makes the public repo self-sufficient for
   the C2/ODIN numbers. It originates from `Shambhala.zip` in
   `C:/Users/user/northstar/data/shambhala-restoration/` — an extraction, and this
   repo is public. The code supports either choice; the licence/provenance call is
   the operator's, so nothing was copied in.
2. **Absolute host paths in tracked files**: `git grep -c "Users[\\/]user"` finds 26
   occurrences across 14 committed files (pre-existing, e.g. `client/IMPORT.md`,
   `client/c2/REANCHOR.md:27`, `client/tools/*.py`, three `godot/` tests). They
   disclose the operator's username and layout in a public repo. Left as-is; a
   sweep should be its own receipted lane.
3. `.gitattributes` + renormalisation timing (class E) — unchanged decision.
