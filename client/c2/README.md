# SHAMBHALA C2 (restored demo)

Run: `python serve_c2.py` → http://127.0.0.1:8090 (stdlib only, no pip).

- Static root: restoration `ui-dashboard/out` (read-only source: `C:\Users\user\northstar\data\shambhala-restoration\extracted\shambhala`)
- Real layers: `/geojson/<name>.geojson` (13 layers, 1,411 features); index at `/api/layers`
- API: `/api/v1/permissions/{role}` (14 roles + aliases; crew verbatim from docs, others marked `derived-demo`), `/api/thresholds`, `/incidents` GET/POST, `/incidents/{id}` PATCH, `/receipts`, `/shifts`, WebSocket `/ws`
- Incidents seeded from docs demo (fire + medical, full sha256 ids). POST bucket: 10 burst, 0.5/s refill.
- Hash-chained receipts append to `receipts.jsonl` in this folder (only writable artifact).
- ODIN page link: `client/odin.html` top-right "SHAMBHALA C2 →".