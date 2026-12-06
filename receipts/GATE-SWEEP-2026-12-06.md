# GATE SWEEP — 2026-12-06, full `tools/` sweep on this machine

Run: `bash` loop over `tools/*_test.mjs`, one `node` process each,
`timeout 180`, program-recorded to
`C:\Users\user\skidz-rc-scratch\gate-sweep-v20\results.jsonl`
(one JSON line per suite: test, exit, ms, last non-blank line).
Numbers below are read back out of that file, not from notes.

Tree swept: `rc/qwen4-release` at HEAD `c1bb68d` + the dirty tree
described in `docs/wiki/provenance.md`. Node v26.13.1, Windows 11.

## Headline

| | |
| --- | --- |
| suites run | **335** |
| exit 0 | **326** |
| non-zero | **9** |
| wall clock | 604.1 s |
| checks inside the passing suites | ≥ 10,974 (sum of the `N checks` totals the suites print) |

## The nine, and what each one actually was

| suite | cause | status after this session |
| --- | --- | --- |
| `bundle_test` | no `dist/` on this machine (`dist/` is gitignored and had never been built here) | resolved by the v20 freeze (`node tools/freeze.mjs --version 20`) |
| `last_remainders_test` | hardcoded `/home/hatch/workspace/skidzontheblock/client/` | **FIXED** — 39 checks, 0 failures |
| `promotion_loop_test` | assertion pinned `missions.defs().length === 2`; the rickshaw chain made the data 3 | **FIXED** — 8/8; now compares the book to the data file it loads |
| `wave3_cast_stock_test` | `file://` URLs converted with `path.slice(7)` | **FIXED** — 40/40 |
| `wave4_cast_test` | hardcoded root | **FIXED** — 28/28 |
| `wave4_census_determinism_test` | hardcoded root + `new URL(import.meta.url).pathname` as a spawn arg + an absolute dynamic-import specifier + the `file://` slice bug | **FIXED** — 6/6 |
| `zone_derivation_test` | runs `tools/rust/target/release/build-corners`, which is a build product and is not committed | resolved by `cargo build --release` in `tools/rust` (cargo is present here; the gate should say so instead of reporting a failure) |
| `transit_live_test` | **flaky**: 1 check failed in the sweep, then 0 FAIL, 0 FAIL, 0 FAIL on three clean re-runs | OPEN — a nondeterministic gate undermines the 95/5 determinism claim; needs a root cause, not a re-run |
| `rickshaw_robbery_test` | 35/51 on the `returned` journey; the mounted leg `cab to the corner` never arrives (`arrived:false, minDist:136, hopIndex:8, hopDist:351`) | OPEN — the story lead. Everything downstream of that leg (fare settlement, receipts, mission closure, the WINGS line) fails as a consequence of it |

## Two systemic findings, worth more than the nine individually

1. **Nine gates were dead on any machine but the one that wrote them.**
   `furniture`, `integration_closure`, `last_remainders`, `live_defects`,
   `port`, `spawn_traffic`, `wave3_cast_stock`, `wave4_cast`,
   `wave4_census_determinism` each hardcoded
   `/home/hatch/workspace/skidzontheblock/client/`. Five of them still
   *passed* in the sweep because the baked path sat on a fetch-fallback
   branch that their own fixtures never exercise — a green line that
   proves nothing. `journal_open_test` and `credits_test` had the same
   disease and could not run at all. Patch script:
   `skidz-rc-scratch/gate-sweep-v20/fix_gate_roots.py`.
   Rule taken: a gate that cannot run must fail loudly with a named
   blocker (that is what `credits_test` now does for the proof ledger).

2. **The `file://` → path idiom is wrong on Windows in ten harnesses.**
   `path.slice(7)` turns `file:///C:/x` into `/C:/x`, which Node resolves
   as `C:\C:\x` — the stub then falls through to its own 404 handler.
   The game's modules build asset/data URLs with `new URL(…, import.meta.url)`
   (`client/js/v1-merch.js:7`), so every harness using the idiom silently
   tested its no-data path while believing it had loaded the file.
   Replaced with `decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, ''))`,
   correct for both `file:///C:/…` and `file:///home/…`.
   `boot_test` is deliberately all-404 (it boots with no data at all) and
   was left alone.

## Reproduce

```
cd C:/Users/user/skidz-rc-scratch/skidz-rc
for f in tools/*_test.mjs; do timeout 180 node "$f" >/dev/null 2>&1; echo "$f $?"; done
```
