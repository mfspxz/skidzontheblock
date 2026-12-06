# skidzontheblock — Repomix One-Pager

Snapshot: 2026-11-23 04:58 PST · Repo: `~/workspace/skidzontheblock`

> **Re-measured 2026-12-06** against this tree, because the table below
> is a thirteen-day-old snapshot and the tree moved: `client/js` is
> **56,144 lines across 105 files** (`wc -l`), not ~11,900 — v1-entities
> 2,698, ui 2,090, map 1,952, v1 1,627, dtes-places 5,456, main.js 2,141,
> v1-economy 591, v1-secret 452, minigames-extra 436, juice 348, rag 223.
> `dtes-places.js` carries **907 places**, not 895 (the 895 is
> `data/derived-anchors.json`, which the zone record was compiled from —
> `tools/measure_zone_coverage.mjs`). `data/*.json` is 6 files / 5.33 MB.
> `godot/` + `godot-assets/` together are 41.0 MB across 387 files, not
> ~139 MB. `tools/` is not "100% Rust": the ten compilers named below are
> Rust (`tools/rust/src/bin/*.rs`), and the 354 `.mjs` files beside them
> are the test and measurement harness. `data/world.json` is unchanged and
> still correct as written — 21,537×7,563 px at 8 px/m, 2,157 buildings,
> 4,647 surfaces — but that is the frozen extract; the running render frame
> is 32 px/m (`docs/WORLD-SCALE.md`). `docs/repomix-pack.md` still holds
> the 2026-11-23 bytes and has not been regenerated.
Full LLM pack: **`docs/repomix-pack.md`** (1,122,670 bytes, markdown
style) — client JS + index/style + all top-level docs + factory queue
+ README, packed with Repomix. Feed that file to a model and it has
the whole shipping surface. Regenerate:

```
npx repomix --include "client/js/**,client/index.html,client/style.css,docs/*.md,FACTORY-QUEUE.md,README.md" \
  --style markdown --output docs/repomix-pack.md --no-file-summary
```

(Excluded on purpose: `godot/` + `godot-assets/` — the imported
desktop project, ~139 MB of assets; `data/*.json` — frozen OSM
extracts, 4.2 MB raw; `incoming/`, screenshots, `.sig` files.)

## What it is

1:1 DTES (Vancouver) digital-twin survival game + vanity press /
business card for the Cute City estate. Browser build ships first;
Godot is the desktop foundation. Design authority: RFC-001
(invariants) → DESIGN-SPEC-2026-11-22 → DEV-PLAN-WORK-ORDERS
(WO-001…403) → FACTORY-QUEUE.md (live board). Engineering contract:
RFC-003.

## Layout

```
client/            THE GAME — vanilla JS ES modules, Canvas 2D, no build step
  index.html       entry → js/main.js (bootstrap + frame loop, 131 ln)
  js/              ~11,900 ln. Weight: dtes-places.js 5,384 (GENERATED —
                   895 real places), v1-entities 664, v1 639, map 541,
                   minigames-extra 428, ui 400, v1-economy 376,
                   v1-secret 452, juice 320, rag 96 (the newspaper)
  js/systems/      TRAP: mostly 1-line stubs. Real systems live in v1-*.
data/              frozen OSM extracts + compiled world (21,537×7,563 px,
                   2,157 buildings, 4,647 surfaces) + PROVENANCE.md (ODbL)
tools/             100% Rust (skidz-tools): compile-world, build-corners,
                   build-dtes-places, fetch-osm, fetch-sro, nim-*,
                   validate-features. Python retired to python-legacy/.
  boot_test.mjs    THE GATE: headless import of main.js, 180 frames,
                   zero throws or the unit isn't done
docs/              RFC-001/002/003, spec, dev plan, brainstorm,
                   production-package/ (canon: 150 units, U-001…U-150)
godot/             imported desktop project (57 GDScript, 33 scenes)
FACTORY-QUEUE.md   the live board — unit status lives here only
```

## Run / verify

```
node tools/boot_test.mjs        # must print BOOT OK (180 frames, 0 throws)
# play: serve client/ statically, open index.html
```

## State at snapshot

- DONE (receipts in FACTORY-QUEUE.md): world data + compiler +
  corners (U-001/003/004), Kimi baseline imported & playable
  (U-002a/b), Godot import (U-002c), dtes-places repair (U-007),
  visual identity + juice wired (U-008/009), RAG #1 in-game,
  tooling 100% Rust verified byte-identical.
- IN FLIGHT (wave dispatched 2026-11-23 04:54 PST, 4 lanes):
  A — U-010 live transit (repeater GTFS-RT, sim fallback) → WO-004
  weather/clock. B — WO-005 status ladder → WO-006 factions.
  C — WO-010 death/locker/first hauntings → U-014 stain cinema.
  D — U-016 depot sim → U-012 THE BOOKS → U-011 dawn settlement.
- BLOCKED / WAITING ON THE PRINCIPAL:
  - TRANSLINK_API_KEY Worker secret (dashboard) — repeater 503s;
    game ships on labelled simulation until set. Blocks nothing.
  - U-006 SRO/nightlife merge — needs Zack's approval of
    data/SRO-NIGHTLIFE-REVIEW.md.
  - Workers Paid upgrade — assumed from Phase 1, Zack's call.

## Rules an engineer breaks once

No framework in the client. No D1 polling (G2). Dials are config,
never buried constants (G3). Commit per unit, selective adds only —
never git reset/stash/clean/force. Sign every deliverable
(`pl wsign op=sign`). A unit is DONE only when its acceptance
receipt exists.
