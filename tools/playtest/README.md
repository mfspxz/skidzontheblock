# WO-P — Embodied Playtest Pipeline

Persona bots play the **real shipped bundle** (`dist/`) in a real
Chromium, through **real keyboard/mouse input only**. State is read
through a defensive tap on `window.__eastVanGame` — the tap never
writes game state. Design: `docs/SOTA-AGENT-PLAYTESTING.md` (§P0–P7).

## Run it

```sh
cd tools/playtest
npm install            # playwright-core; Chromium comes from the
                       # machine's Playwright cache (chromium-1255)
node run.mjs           # full run-set against dist/ as it stands
node run.mjs --sessions S1-first-fifteen,S6-death-and-after
node run.mjs --soak-minutes 480   # the real soak (overnight)
node gate.mjs          # ship gate for the current dist/ Build-Id
```

Recordings (session.jsonl, screenshots, summary.json per run) land
in `~/workspace/skidz-playtest-scratch/runs/<build>/`. Scorecards +
run index are written to `tools/playtest/runs/<build>/` as data.

## Clocks (labelled, never mixed)

- **REAL** — no overrides. Frame/input truth *for this machine*.
- **SIM** — harness-owned virtual `Date` (fixed epoch per seed) so
  Date-derived dealt seeds are deterministic. rAF stays real; SIM
  results never testify about frame times.
- **WALL** — real browser, real schedule, live network allowed.

## Ship gate hook point (bundle lane)

After assembling `dist/` and **before** `deploy.py` / the play-host
swap, the bundle lane runs:

```sh
node tools/playtest/run.mjs
node tools/playtest/gate.mjs --build <Build-Id>   # non-zero = do not ship
```

`gate.mjs` is a standalone callable by design; wiring those two
lines into the bundle lane's own checklist is the bundle lane's
edit, not this pipeline's.

## Oracles

Wuji's four, translated: **crash** (page error / loop halt),
**stuck** (inputs continue, no state change), **invariant**
(session-registered state claims), **distribution** (death causes,
funnel, coverage — run level, in the scorecards). A system no
persona reached is reported **UNPLAYED**. Fun is not measured;
friction and pacing proxies are, and are named as proxies.

## Targets

`targets.json` holds the funnel/death/perf/visual dials. Changed
only by a committed, signed edit — never mid-run.
