# Harness — how proof is made here

Last verified: 2026-12-06 by running the gates named below and by
reading `tools/rickshaw_robbery_test.mjs` (the most complete example)
and `tools/playtest/README.md`.

## Two layers

**1. Headless logic gates** — `tools/*_test.mjs`, **265 of them** as
of the stamp. No server, no browser, no network. Pattern:

- DOM stubs first: a 960×540 `canvasStub` with a Proxy 2D context
  (`createLinearGradient`/`measureText`/`getImageData` answered,
  every other property a no-op function), `elStub()` for everything
  `document.getElementById`/`querySelector` returns, `addEventListener`
  collected into a `Map` so the test can `dispatch('keydown', …)`
  itself, `localStorage` over a `Map`, `fetch` returning 404,
  `Audio`/`Image` stubs, `AudioContext` undefined, and
  `navigator.userAgent = 'rickshaw-test'`.
- Then dynamic `import()` of the real modules — `player.js`,
  `v1.js`, `map.js`, `systems/quests.js`, and finally `main.js`,
  which self-boots and publishes `window.__eastVanGame`.
- `requestAnimationFrame` is queued and **pumped**:
  `clock += 16.7` per frame, callbacks flushed, `setImmediate`
  between frames so timers land. Throughput ≈ 501 fps of game time
  on this machine, which is why a 734 m walk fits in a minute.
- Reads go through the shipped surfaces only: `V1.getDebugState()`
  (state, npcs, hud, rick…) and `game().governor.receipts(chain)`.
  Nothing is injected into game state.
- Reload/rollback proofs are **separate processes**: the parent
  captures `localStorage` to `C:/tmp/rickshaw-<mode>.json`, then
  spawns `node tools/…_test.mjs --refresh:returned`, `--kept`,
  `--torn`, `--refusal`. `C:\tmp` must exist or storage writes fail.

`check(name, cond, detail)` prints `PASS`/`FAIL — detail` and the
file exits non-zero on any failure. The detail string is required to
carry the evidence (numbers, ids), because a bare FAIL is
uninvestigable.

## The doctrine the gates encode

- **No teleports.** A mission leg is walked with keyed input
  (`KeyW/A/S/D`, `KeyE`, `Digit1/2`) along a planned route.
- **An unplottable leg is a failure**, not a skip (see geography).
- **Consequences are counted in the ledger**, not inferred from a
  purse delta: `ledgerFor('mission:…:…')` grouped by receipt type.
- **Refusal must be free**: a rejected advance spends nothing and
  writes no receipt.
- **A torn save fails closed** — fall back to a fresh jam, keep the
  sealed chains, never strand the player mid-ride.
- The block has a night: a body walked long enough sleeps
  (`main.js`'s survival gate refuses movement while it does) and can
  die. The walker waits nights out (`throughNight`) and reports how
  many it cost; a death is reported with `game().lastDeathCause`
  instead of grinding to a stall.

## Measured now (2026-12-06, this tree, one shell loop)

| gate | result |
| --- | --- |
| `boot_test` | BOOT OK — main.js imported, 180 frames pumped |
| `quests_test` | 35 checks, ALL PASS |
| `rides_test` | 30 checks, ALL PASS |
| `dial_sheet_test` | 206/206 |
| `tip_test` | 24 checks, ALL PASS |
| `death_cause_surface_test` | 24 checks, ALL PASS |
| `touch_gating_test` | 8 checks, ALL PASS |
| `eileen_run_test` | 12/12 |
| `eileen_findability_test` | 10/10 |
| `save_schema_test` | 30 checks, ALL PASS |
| `offline_chain_test` | 20 checks, ALL PASS |

399 checks across 11 gates, plus the rickshaw gate's own modes
(40+ checks in the parent, and separate boots for the reload, torn
and refusal proofs). Re-run them with:

```sh
for t in boot quests rides dial_sheet tip death_cause_surface touch_gating \
         eileen_run eileen_findability save_schema offline_chain; do
  node tools/${t}_test.mjs 2>&1 | tail -1
done
```

## Known env noise

`Merch Block initialization failed: Error: Merch data HTTP 404`
(`client/js/v1-merch.js:297`) in every headless boot — the fetch
stub has no server. Harmless in every gate here; do not chase it.

## Debugging a leg

`RICK_TRACE=1 node tools/rickshaw_robbery_test.mjs` prints one line
per walker tick: target, distance, position, velocity, mounted ride,
and the input actually held. That is how a "stuck" ride gets
attributed to steering versus geometry versus budget.

## Layer 2 — embodied playtest (`tools/playtest/`)

Persona bots play the **real shipped `dist/` bundle** in a real
Chromium through real keyboard/mouse input; state is read through a
defensive tap on `window.__eastVanGame` that never writes.
`cd tools/playtest && npm install` (playwright-core; Chromium comes
from the machine's Playwright cache, chromium-1255) then
`node run.mjs` (`--sessions S1-first-fifteen,S6-death-and-after`,
`--soak-minutes 480`) and `node gate.mjs --build <Build-Id>`. The
bundle lane is supposed to run both **before** any play-host swap;
a non-zero gate exit blocks it. Design:
`docs/SOTA-AGENT-PLAYTESTING.md` (§P0–P7).

## Freeze and shell manifest (DEPLOY-V20 additions)

- `node tools/freeze.mjs --version N --title "…" --gate "…"
  --provenance "…"` **is** the freeze: rebuilds `dist/` from
  `client/`, drops `*.sig` + `.edge-v1-*`, hashes with the single v18
  normalization (`js/config.js` hashed with
  `BUILD_ID = skidz-bundle-vN-0000000000`), derives the Build-Id
  suffix from the first 10 hex of the inventory, stamps the served
  copy, writes `dist/BUNDLE-MANIFEST.txt`, and verifies that
  un-stamping the served config reproduces the source. `--check`
  rebuilds and compares without writing. Run it after every client
  change, then `node tools/bundle_test.mjs`.
- `node tools/shell_manifest.mjs` regenerates
  `client/js/shell-modules.js` from the import graph rooted at
  `index.html`; `--check` exits 1 on drift (findings F-08). Any new
  client module needs this run or the offline graph breaks.
- **Exit codes**: 0 pass, 1 something broke, **2 the suite could not
  run a leg it claims**. Only 0s belong in a manifest `Gate:` line; a
  2 is reported as a named GAP.

## Tooling status — run this before believing any red

`node tools/tooling_status.mjs` probes every dependency outside this
repo and prints, per row, the lane that degrades without it, the
consequence, the repair, and the path it actually checked. Exit **0**
= every required row present, **2** = a required row is a named GAP,
**1** = a probe itself broke (a bug in that file).

`tools/freeze.mjs` runs it at assembly and writes the result into
`dist/BUNDLE-MANIFEST.txt` under `Tooling at assembly`, so a manifest
always says which legs were real on the host that froze it — the
`suite failed` / `dependency absent` confusion that produced findings
F-10 and F-12 is the reason this exists. Rules for new rows:

- Probe live. `where.exe` for PATH names (it **refuses** an absolute
  path — check those with `existsSync` and run them directly), plus a
  real `--version` so a stale install is not counted as a fix.
- Record where a repair actually put the tool (`skidz-rc-scratch/bin`),
  or the ledger reports a gap that the last ten minutes closed.
- A row whose expression can never go false is a lie with a checkmark;
  `tooling-status-selftest` exists to catch exactly that.
- Never print a secret value. Presence + byte size only.

## Gate sweep of 2026-12-06

Full headless sweep against the frozen tree — program-recorded, not
hand-counted — with causes and repairs in
`receipts/GATE-SWEEP-2026-12-06.md`: 335 suites, 326 at exit 0, 9
non-zero, ≥10,974 checks, 604.1 s. Six of the nine were the baked
`/home/hatch/…` roots and the `file://` slice idiom (findings F-10,
F-11), repaired and re-verified green: sw_guard 1046, furniture 46,
integration_closure 21, live_defects 16, port 52, spawn_traffic 52,
last_remainders 39, wave4_cast 28, wave3_cast_stock 40,
wave4_census_determinism 6, promotion_loop 8, journal_open 15.
Remaining: rickshaw 35/51 (F-07 ride leg), transit_live (F-13),
zone_derivation at exit 2 (F-12).

Browser verification of this RC (desktop, touch viewport, oldest
supported profile, day/night, pause, offline, screenshots from
actual play) is **still open** — the headless layer cannot stand in
for it, and this page should not be read as if it had.
