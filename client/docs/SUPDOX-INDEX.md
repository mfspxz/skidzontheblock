---
product: supdox
node: index
status: +1
ninety_five: The index is generated from the front matter of every page. The 5 percent is the standard itself, which is authored here and enforced by the tool.
receipts: counted:front matter of every page in client/docs
owner: Cute City
updated: 2026-12-05
---

# SupDox index

Documentation that cannot lie. Every page standardized, every claim receipted,
every gap labelled.

## WHAT IT IS

The index of the Cute City documentation set for the SkidZ on the Block demo.
Every page in `client/docs/` carries the same front matter, the same five
sections, and a receipt for every number it prints. The standard is enforced
by `client/tools/supdox.py`, which exits non-zero on any violation.

## HOW TO RUN

```
python client/tools/supdox.py                 # validate every page
python client/tools/supdox.py client/docs/HOST.md   # validate one page
python client/tools/supdox.py --json          # machine-readable report
python client/tools/supdox.py --emit-index    # regenerate the table below
python client/tools/supdox.py --emit-brand --out client/docs/BRAND.md
python client/tools/supdox.py --check-routes http://127.0.0.1:8095
```

## PROOF

### The standard

A page passes when all of the following hold.

- It opens with a front-matter block carrying `product`, `node`, `status`,
  `ninety_five`, `receipts`, `owner` and `updated`.
- Its `status` is a ternary: `+1` pass, `0` skipped or not applicable, `-1`
  fail. Never smoothed into a binary. file:client/tools/supdox.py
- It carries the five sections, in order: WHAT IT IS, HOW TO RUN, PROOF,
  GAPS, RECEIPTS.
- Its GAPS section is not empty.
- Its RECEIPTS section names at least one receipt, log, API or file.
- **No unreceipted numbers.** Every paragraph, list item and table row that
  carries a digit must name its source on the same block, with one of
  `receipt:`, `log:`, `api:`, `counted:`, `measured:`, `file:` or `because[`.

Fenced code, headings, front matter and the RECEIPTS section are exempt: the
first is verbatim output, the second is structure, the third is metadata, and
the fourth is the receipt list itself.

### The pages

| Node | Page | Status | Product | Updated | Receipt |
|---|---|---|---|---|---|
| `adaption` | [Adaption training](ADAPTION.md) | `0` | `lucidota-core` | 2026-12-05 | api:adaption list_autoscientist_runs |
| `art` | [The generated art pipeline](ART-PIPELINE.md) | `+1` | `skidzontheblock` | 2026-12-05 | counted:entries in client/assets/drive/generated-art.json |
| `brand` | [Cute City brand guide](BRAND.md) | `+1` | `supdox` | 2026-12-05 | file:client/data/cutecity-brand.json |
| `c2` | [Shambhala C2 — the contracts](C2-SHAMBHALA.md) | `+1` | `c2-mapping` | 2026-12-05 | api:http://127.0.0.1:8095/api/thresholds |
| `game` | [SkidZ on the Block](GAME.md) | `+1` | `skidzontheblock` | 2026-12-05 | counted:node import of client/js/map.js, Map.buildings.length |
| `host` | [The unified host](HOST.md) | `+1` | `c2-mapping` | 2026-12-05 | api:http://127.0.0.1:8095/api/layers |
| `mind` | [ESTATEMIND and BONSAI — local model serving](ESTATEMIND.md) | `+1` | `lucidota-core` | 2026-12-05 | log:C:\Users\user\northstar\compression\llama-server.log |
| `odin` | [ODIN — the whole-city twin and the tactical viewer](ODIN.md) | `+1` | `c2-mapping` | 2026-12-05 | api:http://127.0.0.1:8095/odin.geojson |
| `percyphon` | [Percyphon — the street cast](PERCYPHON.md) | `+1` | `skidzontheblock` | 2026-12-05 | file:client/js/systems/percyphon-wire.js |
| `runbook` | [The demo runbook](DEMO-RUNBOOK.md) | `+1` | `cute-city` | 2026-12-05 | api:http://127.0.0.1:8095/ |
| `index` | [SupDox index](SUPDOX-INDEX.md) | `+1` | `supdox` | 2026-12-05 | counted:front matter of every page in client/docs |

### The tally

- Pages in this set: 11. counted:markdown files in file:client/docs
- Pages at `+1`: 10. counted:status field across the front matter of every page
- Pages at `0`: 1, the Adaption training page, because no run reached the
  win-rate target it was launched with. counted:status field across the front matter of every page
- Pages at `-1`: 0. counted:status field across the front matter of every page

## GAPS

- **The standard covers markdown only.** The HTML surfaces in this repo are
  owned elsewhere and are not validated by this tool.
- **Provenance tags are trusted, not resolved.** SupDox checks that a claim
  names a source; it does not fetch that source or re-derive the number.
- **A page can satisfy the rule with a weak tag.** `file:` is accepted for
  convenience and is only as strong as the file it names.
- **The index is regenerated, not hand-edited.** If a page's front matter
  changes and the index is not regenerated, the index is stale.

## RECEIPTS

- counted:markdown files in file:client/docs — 11 pages.
- counted:status field across every page's front matter — 10 at `+1`, 1 at
  `0`, 0 at `-1`.
- file:client/tools/supdox.py — the standard, the rule and the report.
- file:client/data/cutecity-brand.json — the brand source the brand guide is
  generated from.
