# STUB-FAMILY-CLOSURE — per-suite DOM stub copies brought to the canonical contract

Date: 2026-11-24. Lane: start-screen stub family closure.
Boundary: TEST-VERIFIED in-tree. No game code touched. No dist/, no deploy.

## Problem

Per-suite DOM stub copies (`elStub` and kin) across `tools/` lagged the
canonical stub contract in `tools/boot_test.mjs`. Item 120 (start-screen
red family repair) fixed 5 suites and landed the canonical contract, but
~38 further copies stayed latent. The soundtrack lane then hit another
instance on pristine HEAD: `integration_acceptance` crashed in
`client/js/start-screen.js` `onDismiss` — `root.setAttribute(...)` at
start-screen.js:108 — because its own `elStub` copy lacked
`setAttribute`/`getAttribute`. Stub-side, not game code (reproduced at
baseline before any edit: crash trace ends in the suite's dispatch, game
code unchanged).

## Audit method

Deterministic audit script (scratch: `~/workspace/skidz-stubfix-scratch/audit.mjs`):
extracts every `elStub` body in `tools/*.mjs` by balanced-paren scan and
diffs it against the canonical member set from `tools/boot_test.mjs`
(classList{add,remove,toggle,contains}, style, dataset, children,
textContent, innerHTML, addEventListener, removeEventListener,
appendChild, remove, focus, querySelector, querySelectorAll,
getBoundingClientRect, setAttribute, getAttribute, setPointerCapture).
The classList object is stripped before the top-level member check so
`classList.remove` cannot mask a missing top-level `remove()` (that
masking hid one real gap on the first pass — ride_parking).

Baseline audit: 210 suite files scanned, 50 carry an `elStub` def,
**43 deficient**. Repo-wide grep confirms no `elStub` copies exist
outside `tools/`.

## Fixes applied (44 files, additions only — no existing member changed)

1. **39 standard copies** — inserted exactly the item-120 lines before
   `setPointerCapture() {},` in each copy:
   `// every real Element carries these; start-screen's boot entry uses them`
   + `setAttribute() {}, getAttribute: () => null,`
   (38 multi-line inserts; `wave4_census_determinism_test.mjs` is a
   one-line def and got the inline form.)
   Files: aggro_fallback, appearance, blanket_pricing, bundle,
   clock_continuity, dialogue_box_loop, dialogue_loop, dialogue_ui,
   economy_core, entities_update, furniture, hud_layout,
   integration_acceptance, last_remainders, lighting, live_defects,
   locker_dug, map_render, merch_zones, offline_chain, perf_composed,
   perf_probe, port, promotion_loop, renderer_depth, rides_physics,
   rides, save_schema, spawn_traffic, sro_interior, stale_traffic,
   transit_integration, transit_live, wave3_cast_stock, wave4_cast,
   wave4_census_determinism, wo004_wiring, wo_x04_a11y, zone_ui
   (all `tools/*_test.mjs` except integration_acceptance.mjs / perf_*).
2. **ride_parking_test.mjs** — the one bigger gap: also missing
   `children`, `innerHTML`, top-level `remove`, `focus`,
   `setPointerCapture`. All seven members added in canonical order;
   its deliberate `querySelector: () => null` semantics untouched.
3. **4 kin-shape copies** — `dealing_test`, `dealing_crime_test`,
   `dealing_supply_test`, `weed_supply_test` define no `elStub`; their
   `document.createElement` returns an inline minimal object
   (`{style, classList{add,remove,toggle}, addEventListener, appendChild}`).
   Expanded that one line per file to the full canonical member set,
   keeping the file family's own `querySelector: () => null` idiom.

Canonical contract **not extended**: no suite's stub needed more than
`boot_test.mjs` already carries; every gap was copies lagging the
contract. `wo_x04_a11y_test.mjs`'s `fakeEl` is a purpose-built size
fixture (style + getBoundingClientRect only, by design), not an
element-root stub — left as-is deliberately.

## Fenced remainder (3 files, NOT touched — live other-lane files)

Post-fix audit: 211 files scanned, 50 `elStub` defs, **3 deficient**,
all three owned by lanes in flight in this tree at fix time:

- `tools/dial_sheet_test.mjs` (HUD-readability lane dirt, uncommitted)
- `tools/hud_readability_test.mjs` (HUD-readability lane, untracked)
- `tools/mobile_controls_test.mjs` (mobile-controls lane, untracked)

Each needs exactly the standard 2-line insert above before its
`setPointerCapture() {},`. Named here so the owning lanes / a follow-up
pass close them when those files land; touching them mid-flight was
outside this lane's fence.

## Proof

- Baseline sweep (all `tools/*_test.mjs` + `integration_acceptance.mjs`,
  same dirty tree): **185 suites, 1 red — integration_acceptance**
  (the stub crash above). transit_live green.
- Post-fix sweep: **186 suites** (ART lane's `rfc004_art059_test.mjs`
  landed mid-sweep, green), **1 red — transit_live_test**. That red is
  the known live-feed variance, not this delta: transit_live's only
  change here is the additive stub insert, and on immediate re-run it
  passes end-to-end (`TRANSIT LIVE OK`, exit 0).
- `integration_acceptance`: red → **green**.
- `node tools/boot_test.mjs`: **BOOT OK** (180 frames, no throw).
- Post-fix audit re-run: deficient count 43 → 3 (the fenced files only).
- Every edited file passes `node --check`; per-file diffs are exactly
  the stub inserts (44 files, +86/−7).

## Verification boundary

TEST-VERIFIED in-tree. Suites exercise the client headlessly; nothing
deployed, no dist assembled by this lane.
