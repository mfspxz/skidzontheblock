# Receipt — WO-P: Embodied Playtest Pipeline (implemented + baseline run)

Date: 2026-11-24 · Lane: playtest pipeline (new files under
`tools/playtest/` only; no `client/` or `dist/` product code
was edited by this lane — defects found are filed, not fixed,
in `docs/playtest/BASELINE-V11.md`).

## What was built (WO-P units, per docs/SOTA-AGENT-PLAYTESTING.md)

- **P0 Harness** (`tools/playtest/harness.mjs`): serves the
  real `dist/` locally; drives it with **Playwright
  (playwright-core 1.65.1) + the machine's cached Chromium**
  — no substitution was needed or made. Actions are real
  keyboard/mouse input only; game state is READ through a
  defensive tap on `window.__eastVanGame` (missing fields are
  reported, never invented) and never written. Three labelled
  clocks: REAL (no overrides), SIM (harness-owned virtual
  `Date`, fixed epoch per seed, for deterministic dealt
  seeds; never testifies about frame times), WALL (live
  network allowed). Oracles: crash / stuck / invariant /
  distribution. Per-run recordings (session.jsonl at 4 Hz,
  screenshots, summary.json) on durable disk under
  `~/workspace/skidz-playtest-scratch/runs/<build>/`.
- **P1 Pilot + personas** (`pilot.mjs`, `personas.mjs`): a
  skill-profiled driver (reaction, misclick, read-pause) and
  the 7 utility personas (stranger, hustler, survivor,
  dealer, completionist, monkey, explorer) with shared
  re-planning goal routines (jobs, talk, eat, sleep, bus).
- **P2 Sessions** (`sessions.mjs`): the 10 gating session
  scripts S1–S10 plus the X1 explorer coverage run. Steps
  record ok / failed / UNREACHED with reasons — nothing is
  silently skipped.
- **P3 Scorecards** (`scorecards.mjs`, `visual.mjs`): the
  22-system scorecard derived only from session evidence,
  UNPLAYED where unreached; death-cause distribution;
  funnel vs `targets.json`; screenshot luminance/bright-
  fraction and pixel-diff (system ffmpeg — the Playwright-
  bundled ffmpeg cannot decode PNG, proven on this box).
- **P4 Ship gate** (`gate.mjs`): standalone callable,
  `node tools/playtest/gate.mjs --build <Build-Id>`, exit 1
  on any FAIL. **Hook point (designed, not wired — the
  bundle lane owns its scripts):** after assembling `dist/`
  and before `deploy.py` / the play-host swap, the bundle
  lane runs `node tools/playtest/run.mjs` then
  `node tools/playtest/gate.mjs --build <Build-Id>`. Also
  documented in `tools/playtest/README.md`.
- **P5 Baseline** (`docs/playtest/BASELINE-V11.md`): the
  full run-set against the current bundle, findings
  F-01…F-13 with reproductions, screenshots and telemetry
  references; run data committed under
  `tools/playtest/runs/skidz-bundle-v12-d91039bb6da8/`
  (scorecards + runs index); visual baselines captured in
  `tools/playtest/baselines/`.

## Baseline headline (build skidz-bundle-v12-d91039bb6da8)

Commissioned against v11; the traffic lane shipped v12 into
`dist/` during the build window, so the baseline measures
v12 as it stands (provenance stated in the baseline doc).
Sessions: **S8 PASS, S9 PASS**; S1/S2/S4/S5/S10 FAIL with
partial steps; S3/S6/S7 FAIL. Gate as-run: **FAIL (12)**.
Proven through the player's own surfaces: jobs pay, food
works at Mira, offline play completes work, the full
account-recovery loop restores the original account.
Filed defects include: transit boarding unreachable in
three protocols (F-01), stationary roadway death
unreachable on v12 terms with health flooring at ~30
(F-02), the first objective's target invisible to the
state tap (F-03), sleep not starting at a shelter spot
(F-05), the job rotation silently stopping after ~2
completions (F-06), and corrupted-account reload not
completing within 30 s (F-12).

## Known gaps in this lane's own work (named, not hidden)

- Baseline runs are **1 seed per session**; the gate's
  ≥3-seed requirement for most P2 sessions is unmet by the
  baseline run-set (the gate reports exactly that).
- S10 ran the **bounded 15-minute** soak, not the spec's
  8 h SIM + 1 h REAL.
- The **03:00 darkness measurement was not captured**: the
  embodied clock on this VM reaches ~15:00 inside session
  windows (S5). Lighting's 03:00 verdict is owed by a
  longer-window run.
- S3's serve step is an **evidence step by design** (queue
  recorded, no input serve attempted).
- The gate's death-distribution rows **pass vacuously**
  when zero deaths are recorded; the baseline doc states
  this rather than letting the green rows speak alone.
- REAL-clock perf on this VM (p95 ≈ 233 ms) is an
  environment measurement; the gate compares it anyway and
  the baseline doc carries the caveat.

## Verification

- Every session verdict above traces to a `summary.json`
  written by the runner from live play (paths in the
  baseline doc); scorecards regenerate deterministically
  from those summaries via `node tools/playtest/run.mjs
  --only-scorecards` (runner's accumulation path).
- Gate executed standalone against the baseline run-set:
  exit 1, FAIL (12) — output reproduced in the baseline doc.
- Commits (selective adds, per unit): 17b3227 (pipeline),
  3f65755 (offline/boot-crash/S6 fixes), 01b2085 (S9/S8
  oracle corrections), f4da4e5 (food/bus/sleep pilot fixes),
  30d7217 (oracle honesty), 5a43a36 (S7 restructure),
  584c21c (purse tap), cc4553f (visual + gate repairs),
  plus the baseline commit carrying this receipt.
