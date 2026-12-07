# skidZontheblock

SkidZ on the Block — a 1:1 DTES twin survival game, and the
vanity press for the Cute City / Lucidota estate.

**Live demo:** one origin serves everything.
`python client/serve_demo.py` → http://127.0.0.1:8095/ (stdlib only, no pip).

- Design authority: `docs/RFC-001-VANITY-PRESS.md` (invariants),
  `docs/DESIGN-SPEC-2026-11-22.md` (full spec),
  `docs/WORLD-SCALE.md` (the running frame: **32 px per metre**,
  world 220,589 × 181,675 px — ordered 2026-11-23, so the
  `8 px/m` and `21,537 × 7,563 px` figures still quoted in the
  older feature specs are the superseded frame, not this one),
  `docs/KIMI-V1-SCOPE.md` (the V1 slice; shipped, no longer in flight).
- Work: `docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md` +
  `FACTORY-QUEUE.md` (live unit status).
- `client/` — the game and every demo surface. The east-van-web import
  landed 2026-11-23; see `client/IMPORT.md` for provenance.
- `data/` — frozen OSM extracts + provenance (ODbL).
- `tools/` — world compiler and build tooling.

## The demo surfaces

All served from `client/serve_demo.py` on one origin:

| Path | What it is |
|---|---|
| `/` | the game — 2,240 buildings, 240 vehicles (both counted, not estimated) |
| `/odin.html` | whole-city twin page |
| `/odin-viewer/` | tactical map — 18 tour nodes, 23 zones, 13 layers / 1,411 features |
| `/c2-dashboard/` | Shambhala C2 — 14 roles, 5 thresholds, hash-chained receipts, WebSocket |
| `/mind.html` | ESTATEMIND — local Qwen3.5-4B + estate LoRA |
| `/receipts.html` | the receipts ledger |
| `/estate.html` | directory of every main system |
| `/credits.html` | the suite annual report |

**Two of those numbers belong to material outside this repo.** The
13 layers / 1,411 features come from the ODIN survey corpus, and the
ESTATEMIND answer comes from a local `llama-server` on the port
`client/serve_demo.py` proxies to. `node tools/tooling_status.mjs` probes
both on your machine and names each one that is absent; with either gone the
host still boots, the routes answer a labelled 503/502, and the committed
18-node tour, the game and every other page keep working. The counts above
were measured on the host that froze this build, not asserted.

## Documentation

Standardized, receipted and validated under SupDox:

```
python client/tools/supdox.py
```

Index: [`client/docs/SUPDOX-INDEX.md`](client/docs/SUPDOX-INDEX.md).
Brand guide: [`client/docs/BRAND.md`](client/docs/BRAND.md), generated from
`client/data/cutecity-brand.json`.

## Public repo

https://github.com/mfspxz/skidzontheblock — public.

History: jam build Nov 21 2026 (skidzontheblock.itch.io);
Kimi production sprint Nov 22 (credits exhausted mid-run);
factory takeover Nov 22 on Zack's order;
V1 import Nov 23; hackathon demo build Dec 5 2026 — unified host,
C2 restoration, ODIN viewer, Salmo re-anchor, local model serving,
generated art pipeline, Adaption LoRA runs, SupDox documentation.
