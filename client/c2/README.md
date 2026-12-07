# SHAMBHALA C2 (restored demo)

Run standalone: `python serve_c2.py` → http://127.0.0.1:8090 (stdlib only, no pip).

**In the demo this server is not started on its own.** It is imported by
`client/serve_demo.py` and served from the unified origin at
http://127.0.0.1:8095. Start that instead: `python client/serve_demo.py`.
See `client/docs/HOST.md` and `client/docs/C2-SHAMBHALA.md`.

- Static root: restoration `ui-dashboard/out` (read-only source: `C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala`)
- Real layers: `/geojson/<name>.geojson` (13 layers, 1,411 features); index at `/api/layers`
- **The layer corpus is NOT in this repo.** `geojson_raw` is read from a corpus
  outside the tree, resolved in this order: `$SKIDZ_SHAMBHALA_ROOT` (authoritative
  when set) → `client/c2/shambhala/geojson_raw` (a vendored copy) → the host path
  named by `OPERATOR_ROOT` in `serve_c2.py`. With none of them the host **still
  boots**: `/api/layers` reports `source: "absent"` with 0 features, `/layers/*`
  and `/zones` answer `503 survey-corpus-absent`, and the committed 18-node scout
  tour at `/layers/c2.geojson` serves as normal. `tools/tooling_status.mjs` carries
  this as the `shambhala-corpus` row. The 13-layer / 1,411-feature figures below
  are true only on a host where that corpus resolves.
- API: `/api/v1/permissions/{role}` (14 roles + aliases; crew verbatim from docs, others marked `derived-demo`), `/api/thresholds`, `/incidents` GET/POST, `/incidents/{id}` PATCH, `/receipts`, `/shifts`, WebSocket `/ws`
- Incidents seeded from docs demo (fire + medical, full sha256 ids). POST bucket: 10 burst, 0.5/s refill.
- Hash-chained receipts append to `receipts.jsonl` in this folder (only writable artifact).
- ODIN page link: `client/odin.html` top-right "SHAMBHALA C2 →".

## Live caveats (verified 2026-12-05)

- **Under the unified host the demo incidents are NOT seeded.** `seed()` runs
  from this file's `__main__` block, which never executes when `serve_demo.py`
  imports this module as a library. A freshly started unified host answers
  `GET /incidents` with `{"incidents": 0, "items": []}`. Create one incident
  live to populate the feed.
- **`/receipts` starts empty under the unified host.** The chain is appended
  to `receipts.jsonl` but never read back at boot, so receipts written by a
  previous process are not served until new ones are minted.
- **`/layers/<slug>.geojson` covers 11 of the 13 layers.** `hosts` and
  `installations` are in `/api/layers` and served at `/geojson/`, but are
  absent from `serve_odin.SLUGS`, so they 404 at `/layers/`.
- **`/shifts` is an empty stub** (`{"shifts": 0, "items": []}`).
- **Thresholds are read-only** — there is no write route.
- **Max `visible_layers` across the 14 roles is 5** (role `emergency`, level 12).
  Every other role sees 2 to 4.