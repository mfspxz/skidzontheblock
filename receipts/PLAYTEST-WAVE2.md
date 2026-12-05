# Receipt — SkidZ Playtest Wave 2 (2026-11-24)

Lane: playtest wave 2. Tests a FRESH dist build of HEAD `3121340`
(RFC004-ART-037) — everything since v13.1 (F-13, F-15, F-16, parks
integrations, death-cause wiring, ART-027..037) embodied-tested
in-tree. NOT deployed. The live host still serves v13.1.

## Build under test

- Build-Id `skidz-bundle-wave2-9bc0f1b59364`; 466 content files;
  inventory sha256
  `9bc0f1b59364e71517b02354f28e91f84bf8107e483df0cbda0cc20e329e958f`.
- Assembly = the repo's own way: `rm -rf dist && cp -a client/. dist/`,
  `*.sig` sidecars deleted, manifest written in the v13.1 format and
  labelled NOT DEPLOYED. `node tools/boot_test.mjs` on the wave build:
  BOOT OK (the Merch 404 stderr is the known pre-existing one).
- Budgets: F-15's derived budgets throughout (`tools/playtest/
  budget.mjs` — distance/speed × 3, floor 30 s, dwell 60 s). No flat
  session budgets anywhere in this wave.
- Session recordings: `~/workspace/skidz-playtest-scratch/runs/
  skidz-bundle-wave2-9bc0f1b59364/` (durable scratch). Scorecards also
  under `tools/playtest/runs/skidz-bundle-wave2-9bc0f1b59364/`
  (untracked run data, the P0 pattern).
- After the wave, `dist/` was restored from the pre-wave backup and
  re-verified: 403 files, inventory sha256
  `bdc2e00476f9516bc10a0e86bba297cd10c01acfd71ce61c77d9555dee1d0569`
  — byte-identical to the shipped v13.1 build. The repo tree has
  since advanced past the tested HEAD (ART-045..047 landed during
  the wave); nothing in this receipt claims anything about them.

## STEP 0 — browser state: SETTLED, the browser works

The reported conflict (F-15's lane ran a live harness smoke on
2026-11-24; F-16's receipt says Chromium is down with SIGTRAP) does
not reproduce today. Launch probe
(`~/workspace/skidz-playtest-scratch/wave2/probe.mjs`, playwright-core,
harness-identical launch args incl. the PLAYTEST_CHROME override
path):

- full chrome `~/.cache/ms-playwright/chromium-1255/chrome-linux64/
  chrome` (the harness default): launched + booted the wave build
  in 5,417 ms.
- headless shell `chromium_headless_shell-1255`: launched + booted
  in 1,095 ms.

All wave sessions ran on the harness default (full chrome). No
SIGTRAP observed in any session.

## (a) X1 explorer embodied re-run — F-13: PROVEN-FIXED

`node run.mjs --sessions X1-explorer-coverage` (SIM, seed 1, the
session's own derived plan + 12-minute dwell): **PASS**.

- waypointsVisited **45** of 811 (v13.1 as-run: **0** of 811;
  F-13's prediction: ≥30; its headless mirror proof: 35).
- The run's own plan: 666 waypoints routable, 145 named unreachable
  in principle. F-13's receipt counted a slightly different set
  (806 headless-countable; 529 under the shipped <160 px visit
  check) — both ceilings are stand-point/visit-check artefacts,
  reported here with their provenance, not merged.
- Zero deaths, zero crash-oracle hits. The 20 recorded console
  errors are resource noise (15× 404, 5× ERR_FAILED on blocked
  externals under SIM). Perf (this VM, loaded): p50 frame 99.9 ms.

The embodied pilot now visits real places (Hastings at Cambie,
Carnegie shelter spot, JJ's Restaurant, Seiffert Market, Java Cat,
The Permanent, …) instead of dying at the spawn frame.

## (b) F-10 recovery (S9) — PROVEN-FIXED on this build

`node run.mjs --sessions S9-recovery` (REAL clock, seed 1):
**PASS 3/3** (v13.1 as-run: UNREACHED — navigation race at the wipe
step under load; the race did not recur).

- Panel opened via cursor-to-account + E.
- Recovery code present, prefix `SKIDZ-KEY-1:`, length 614.
- Identity before: `acct-333b97ade22f3503`. Wipe minted
  `acct-ddafb55d4fa2d566`; restore returned the original account —
  `sameAccount=true`. Zero oracle hits, zero deaths.

## (c) F-02 traffic 5-spot probe — STILL-PRESENT, band-wide

Disclosure first: the committed `tools/playtest/traffic-probe.mjs`
cannot run as written — it calls `session.ctx()` and
`session.close()`, neither of which exists on the harness Session
(the live API is personas.mjs's makePilot + Session.finish). A
faithful port (identical spots, identical goto/dwell/measures) ran
instead: `~/workspace/skidz-playtest-scratch/wave2/traffic-driver.mjs`.
The claim is about the port's run, not the committed file's.

90-second dwells standing on the Hastings roadway, SIM seed 1:

| spot | dwelled at | hour | health start→min→end |
|---|---|---|---|
| s6-spot-cambie-centre | (139708, 137127) | 7 | 100 → 100 → 100 |
| main-centre | (149459, 137103) † | 9 | 100 → 100 → 100 |
| main-north-lane | (154662, 137065) | 10 | 100 → 100 → 100 |
| main-south-lane | (154662, 137175) | 11 | 100 → 100 → 100 |
| carter-cotton-x | (144235, 137116) † | 12 | 100 → 92.06 → 92.06 ‡ |

† The goto's F-15-derived leg budget expired short of the target
under this VM's frame clamp (the game accrues ≤0.05 game-s/frame);
the dwell happened where the pilot stood, recorded exactly.
‡ NOT traffic: hunger hit 0 at 22:27:07Z and health then drained in
a smooth continuous ramp (~0.024/s, no step) for the rest of the
dwell — starvation, attributed from the session's own snap trail.

**Zero vehicle contact at all five positions across game hours
7–12.** The discrimination the probe was built for: S6's no-contact
result is not one dead tile — no vehicle body crossed any of five
band positions (centre + both lanes at Main, centre at Cambie, the
Carter-Cotton crossing) in ~7.5 minutes of aggregate dwell. F-02
stands as a band/world truth in these hours, not a tile defect.
(Wave 1 observed traffic damage elsewhere in the world; nothing
here contradicts that.) Side-proof: post-F-16, the pilot could
stand ON the band centre at Cambie and in both Main lanes at all —
the street carve holds embodied.

## (d) 03:00 darkness capture — CAPTURED

The harness cannot set the game clock (SIM epoch is fixed at day 1
07:00); 03:00 was reached by playing through the night under the
frame clamp (~2.1 wall-min per game-hour on this VM), the way S5's
overnight run does it. Driver:
`~/workspace/skidz-playtest-scratch/wave2/night-driver.mjs`
(survivor, SIM seed 1, eat-on-hunger discipline per S11/S5).

- **001-night-0300.png** — sha256
  `9e49ea84e481abf7a4eb34354e2c9313f43bd88b81ca6b41877de4e0da0a23ca`.
  The in-frame HUD reads DAY 1 03:00; the tap snap at capture:
  day 1, hour 3, state `play`, at (139683, 137421), exposureBand
  `hidden`. The frame renders: near-black world beyond a small
  light radius around the player, HUD/minimap/dialogue all draw.
  Materially darker than the evening frame. Session verdict
  CAPTURED-0300; zero deaths, zero oracle hits across the night.
- 000-night-2100.png — sha256
  `66ffadec450579fac6665925e01c22756c3774d817d826862db3e94a3e80c400`.
  Named for its intent; its in-frame HUD reads **22:00** (the tap
  poll skipped hour 21 during a fast-accrual stretch). It evidences
  full night darkness at 22:00, not 21:00 — the label is the
  driver's, the HUD is the truth.
- Files live with the session recording:
  `~/workspace/skidz-playtest-scratch/runs/skidz-bundle-wave2-
  9bc0f1b59364/night-0300-capture/survivor/seed-1/shots/`.

Run history, all disclosed: run 1 (1280×800 viewport) crawled at
~3.2 wall-min/game-hour and its capture condition required
day ≥ 2 — the game's day counter rolls at dawn, not midnight, so
it passed 03:00 unshot (its jsonl records hour 3 in `play`, health
93, at 23:11:51Z — the game survived 03:00 there too); killed at
hour 4, evidence preserved as `night-0300-capture-run1/`. Run 2
(800×500) was killed by a runtime restart at 23:45:05Z, hour 2,
health 100 (preserved as `night-0300-capture-run2/`). Run 3
(800×500, capture condition corrected to S5's own semantics —
hour ≥ 3 after the 21:00 shot) completed in 40.2 wall-min.
The 800×500 viewport (vs the harness default 1280×800) was chosen
to cut render load so the frame-clamped clock accrues faster; SIM
clock throughout, and no frame-time testimony is taken from any
night run.

The v12-era renderer crashes around this capture did not recur:
three separate night sessions crossed or approached 03:00 with
zero crash-oracle hits.

## Verification boundary

TEST-VERIFIED in-tree on the wave build at HEAD `3121340`, embodied
through the repo's own harness. Nothing was deployed; the live
v13.1 is untouched, and OPERATIONALLY-VERIFIED for everything in
this wave still waits on a future deploy + Zack's reload.
