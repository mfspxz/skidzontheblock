# Embodied Playtest Baseline — the v11 commission, measured on v12

**Build measured:** `skidz-bundle-v12-d91039bb6da8` (the current `dist/`).
**Commissioned against:** bundle v11. During the pipeline build
window, the spawn & traffic lane shipped v12 into `dist/` (two
v12 builds were observed: `b7a3373a8ab6`, then `d91039bb6da8`;
the manifest was verified stable across a 90-second check
before the run-set started). Every result below is embodied
evidence against **v12-d91039bb6da8** — persona bots driving the
real shipped bundle in a real Chromium, through real keyboard/
mouse input only, state read (never written) through the tap on
`window.__eastVanGame`. Method: `docs/SOTA-AGENT-PLAYTESTING.md`;
pipeline: `tools/playtest/`; receipt: `receipts/PLAYTEST-PIPELINE.md`.

**Headline:** of the report's $20-bar conditions — P-gates green
on the shipped Build-Id: **no** (gate FAIL, 12 rows); scorecard
with zero UNPLAYED systems: **no** (10 UNPLAYED); funnel targets
for the Stranger: **2 of 3** (first food never landed); one human
stranger life: still owed (E4, not this lane). What the baseline
did prove, through the player's own surfaces: jobs pay, food
works at Mira, the offline doctrine holds, and the full
account-recovery loop works end-to-end. What it disproved or
could not reach is filed below as findings F-01…F-13, each with
its reproduction.

## Environment (measured, this VM — read before quoting numbers)

Shared 1.5-CPU VM, software-rendered Chromium (SwiftShader).
REAL-clock frame times across the baseline's REAL runs: p50
≈ 83–100 ms, p95 183–367 ms (≈ 12 fps). The game clock in SIM
sessions advanced from 07:00 to ~15:00 in a 25-minute window
(S5 hour trail) — night content sits outside embodied session
windows on this hardware. The sandbox browser has **no egress**:
the game's calls to open-meteo, the governor Worker, and the
TransLink repeater fail with tunnel errors while gameplay
continues (S8 recorded 14–25 failed external attempts per run).
Perf and clock numbers testify about **this machine**, and the
gate reports them anyway — the caveat lives here, not in a
waiver.

## Session verdicts (seed 1 each, as-run)

| Session | Persona · Clock | Verdict | Steps |
|---|---|---|---|
| S1-first-fifteen | stranger · REAL | FAIL | 2/4 |
| S2-full-life | hustler · SIM | FAIL | 2/3 |
| S3-the-deal | dealer · SIM | FAIL | 0/4 |
| S4-eat-or-die | survivor · SIM | FAIL | 2/4 |
| S5-the-night | survivor · SIM | FAIL | 1/3 |
| S6-death-and-after | survivor · SIM | FAIL | 0/2 |
| S7-the-courts | completionist · SIM | FAIL | 0/5 |
| S8-offline | stranger · REAL | **PASS** | 2/2 |
| S9-recovery | stranger · REAL | **PASS** | 3/3 |
| S10-soak (bounded 15 min) | monkey · SIM | FAIL | 1/3 |
| X1-explorer-coverage | explorer · SIM | coverage only | 3/492 waypoints (0.6%) |

Full per-system scorecards: `tools/playtest/runs/skidz-bundle-v12-d91039bb6da8/scorecards.md`
(jobs, food, economy/governor, identity/recovery, save/load =
WORKED; promotion, dealing, courts/waves, dialogue, survival/
dawn = reached, not worked; 10 systems UNPLAYED — listed in
the gate table below). Recordings (session.jsonl, screenshots,
summary.json per run) live under
`~/workspace/skidz-playtest-scratch/runs/skidz-bundle-v12-d91039bb6da8/`.

## Funnel (Stranger, REAL — the $20-bar proxy)

| Measure | Result | Target | |
|---|---|---|---|
| First verb | 6–8 s | ≤ 60 s | PASS |
| First pay | 294 s (rerun; 316 s first run) | ≤ 300 s | PASS |
| First food | never, in either S1 run | ≤ 480 s | FAIL |

## Findings

### F-01 — Transit boarding is unreachable through the stop surface
Three protocols, two purse states, zero boardings:
- **Fresh body (purse 0¢):** probe stood on the exact Cambie
  stop point (1254, 2686), pressed E every ~10 s for 6 minutes
  (game hours 7→11): `ride` never set.
- **Funded body (purse 366¢ ≥ the 310¢ fare, job completed
  first):** S7 transit step — one E at the stop, then a 6-minute
  watch: `ride` stayed null and the purse was never charged
  (366 → 366).
- **Repeated E over ~5 minutes** (S7's first attempt): no
  boarding.
Side effect: the first E at the stop **displaces the player
~22–45 px into the roadway** (the "wait" snap puts the waiting
player in the traffic lane — measured twice: probe ended at
(1283, 2656); S7 `stopSnapPx=22`).
Buses themselves run and hit (F-02). The boarding half of
transit does not work through the surface the game documents
("E wait for the bus · 14 / R5 · fare 310¢").
*Repro: stand on the Cambie stop point, press E, wait 6 min.
Evidence: S7 summary + metrics; `~/workspace/skidz-playtest-scratch/probe/probe-bus.log`.*

### F-02 — A stationary body in the roadway does not die (v12 terms)
S6, two runs: 7 minutes at the Hastings apron and 12 minutes
at road centre (y 2662, the Hastings band centre). Bus hits
landed in both (health fell in steps); health **floored at
~30 both times** and recovered between hits (run 1 ended at
70). In run 2 hunger also reached 0 and stayed there — still
no death by hour ~15. Schedule-spaced 24-damage hits plus
health regeneration outpace each other; the stationary
traffic death the session was built to observe does not occur
on v12 within these windows. Death/haunting: **UNPLAYED**
embodied. (Headless seam runs died by 'traffic' under earlier
builds' terms; the embodied v12 terms differ.)
**Death-cause distribution for the whole baseline: 0 deaths**
— the gate's distribution rows pass vacuously, and this
sentence is the honest reading of them.

### F-03 — The stated first objective's target is invisible to the state tap
Boot objective: "V1 · Talk to Mira". Mira is a v1-layer NPC
(`v1.js` cast, standing at spawn + (100, −28)); she is **not**
in `game.npcBodies`, the closure census the tap reads — the
boot census holds only grandmother bodies. A state-driven
player cannot find the first objective's target; a human sees
her sprite ~130 px NE of spawn. S1's talk-to-Mira step failed
in both runs for this reason. Related: a fresh boot goes
**straight into `play`** at day 1, 07:00 — no title screen,
no character creation (`characterCreationSeen=false`, both
S1 runs); the select/store surfaces exist only after death
or a win, so store/appearance is UNPLAYED in this baseline.

### F-04 — Mira feeds; the place lines were never isolated
The food loop works at Mira: Space buys soup for $3 (cash
$40 → $37), Space away from a target eats it (hunger
83 → 99.7 in the probe; S4 fed twice via Mira). But
place-based serving — including the Carnegie free line —
was **never isolated embodied**: place attempts (E + Space +
Space at food/services places) produced no serve in S4's
first run, and the persona routine tries Mira first, so
later "sources" were Mira again. Verdict: food = WORKED
(vendor path); the day-line surface = UNPROVEN embodied,
not disproven.

### F-05 — Sleep at a spot did not start (daytime, shelter spot)
S4 (both runs) and S5: the pilot reached
`spot-shelter-carnegie`, pressed E then Space, and waited —
`sleeping` never began (`sleep-never-started`). A daytime
refusal is plausible design; the surface gives the state
tap no reason string, so the refusal (if that's what it
is) is silent. No dawn settlement was observed in any
baseline window (`settlementsSeen=0` in S2/S4). Survival/
dawn: reached, not worked.

### F-06 — The job rotation stops starting jobs, silently
Jobs genuinely work: S1 errand +293¢ handled, S2 errand
+451¢ and depot +142¢, S7 errand +366¢, S8 errand +515¢
(offline). But S2's **third** consecutive start produced
no job (`kind=undefined`, handledDelta 0), and S3's climb
died the same way (`no-job-started`). After ~2 completions
the rotation reaches kinds that will not start for a T0
body, with nothing the tap can read as a reason. Promotion
itself was never reached: no dawn crossed inside any climb
window (rep stayed 0, tier T0 in S2) — UNREACHED, not
disproven.

### F-07 — Dealing: demand is alive, the supply side was never reached
S3's queue evidence: **4 buyers waiting** (rock, weed,
rock, down) — the dealing queue is populated in the shipped
loop. But the census bodies seen across the whole session
were `grandmother-1` only: no dealer body ever entered the
tap census on the dealer's path, the source attempt changed
no holdings or cash, and the session's serve step is an
evidence step by design (it records the queue; it does not
attempt an input serve — a named gap in this lane's session,
not hidden). Bag-check was never performed. Dealing:
reached in state, not worked through inputs.

### F-08 — The grandmother conversation never completed embodied
Two S7 attempts: the first ended with the interact
registering no change after the failed ride; the second's
own census search found no grandmother when it searched
(census contents vary by session and moment — S3 saw only
grandmother-1 all session). Summons state after attempts:
all false. Dealer-court (23:00–01:00) and the Night Depot
endings are named UNREACHED steps in S7: the embodied clock
on this hardware reaches ~15:00 in a session window, so
midnight content is outside the baseline's reach. Courts/
waves and dialogue: reached, not worked. Story/endings,
witnesses, stealth: UNPLAYED (no witness report landed or
travelled in any summary; no mission completed).

### F-09 — Pause-menu render overlap (visual)
S9's screenshots (two runs) show the "Paused." prompt box
drawn **over** the PAUSED title and the RESUME row — the
title text and the box overlap, RESUME ghosted behind it.
The footer also prints the raw account id (`acct-…`) —
labelled by design ("its key page is the ACCOUNT row
above"). Evidence: S9 seed-1 `shots/000-pause-menu.png`,
`shots/001-account-panel-attempt.png`.

### F-10 — The recovery loop works end-to-end (S9 PASS)
Pause → move-edge cursor taps (S) to ACCOUNT + RECOVERY
CODE → E opens the DOM panel. Code: prefix `SKIDZ-KEY-1:`,
614 characters. Wiping localStorage minted a **new**
account (`acct-5863…`); restoring through the form
returned the **original** account (`acct-18f1…`,
`sameAccount=true`). Two surface notes: the pause menu's
keyboard contract is undocumented in-game (Enter is
'finish' and does nothing there; activation is E/Space
after cursor taps), and a mouse click on the ACCOUNT row
did nothing in the first run — the menu is keyboard-driven.

### F-11 — Offline play works (S8 PASS)
With the network killed after boot, the game booted from
local assets, played, and completed an errand (+515¢
handled). It kept *attempting* external calls throughout —
weather, governor `/v1/register` and `/v1/stains`, and the
TransLink repeater `/v1/vehicles` on a ~30 s cadence (14–25
failures per run) — and none of it blocked play. The
offline doctrine holds; the dead-network polling cadence
is the only wart.

### F-12 — The monkey found no crash; the chaos step did
S10's bounded soak: **643 random inputs over 15 minutes,
no crash or stuck oracle hit**; JS heap 18.3 MB → 20.1 MB.
The chaos step then corrupted `skidz.account.v1` and
reloaded: **`page.reload` timed out at 30 s** — the boot
did not complete inside the timeout (20 page errors were
recorded across the session). Whether the corrupted-account
boot eventually recovers is unobserved; the follow-up job
started (errand) but completed nothing (handledDelta 0).
Filed as: corrupted-account recovery is not demonstrably
clean embodied — repro is the S10 chaos step itself.

### F-13 — Explorer coverage is a trickle at this frame rate
X1 visited **3 of 492** waypoints in 12 minutes (0.6%).
Cross-map walks at the measured speeds and ~12 fps make
coverage per session tiny; the number is reported as-run
and the gate only requires coverage to exist and not
regress. Treat coverage as a multi-session accumulation
metric, not a per-run verdict.

## Visual measurements

| Label | Mean luminance (480 px gray) | Bright fraction | Note |
|---|---|---|---|
| spawn-dawn (07:00) | 56.8 | 0.021 | S1 boot shot |
| hud-purse | 57.1 | 0.021 | S1 |
| "death-screen" | 60.4 | 0.019 | S6 roadway at window end — **no death occurred**; not a death screen |
| night-2100 | — | — | not captured (S5 window ended at hour 15) |
| night-0300 | — | — | **not captured** — the 03:00 darkness measurement could not be taken embodied on this hardware within baseline windows |

These values are now the gate's baselines
(`tools/playtest/baselines/`). The dawn frame is already
dark (56.8/255) — the game's palette is dark at 07:00; the
03:00 comparison remains owed by a longer-window run.

## Ship gate (standalone, as-run against this run-set)

`node tools/playtest/gate.mjs --build skidz-bundle-v12-d91039bb6da8` → **GATE: FAIL (12)**, exit 1.
Failing rows: sessions S1, S2, S3, S4, S5, S6, S7, S10
(seed counts and verdicts); funnel first food; zero-UNPLAYED
(10 systems); REAL frame p95 vs target (worst 233.3 ms vs
≤ 16.7 ms — this box, see Environment); night-0300 dark
check (no capture). Passing rows: S8, S9; funnel verb + pay;
death distribution + spawn-area deaths (vacuous — F-02);
REAL perf evidence present; explorer coverage present;
visual luminance + pixel-diff vs the new baselines (trivially,
same run-set). Hook point for the bundle lane is documented
in `tools/playtest/README.md` and `gate.mjs`'s header; the
gate is a separate callable by design and was **not** wired
into the bundle lane's scripts in this lane.

## Harness caveats (the baseline's own limits, stated)

- **One seed per session.** The gate wants ≥ 3 seeds for
  most P2 sessions; this baseline is a floor, not the full
  gate run-set.
- **S10 is the bounded rotation** (15 min of the spec's
  SIM 8 h + REAL 1 h soak).
- Pilots were corrected on probe evidence four times
  (offline model, pause-menu contract, the eat loop, the
  bus-wait); each correction is a commit in the
  `tools/playtest` history, and sessions were re-run after
  corrections where the correction changed the verdict path.
- `session.jsonl` appends across reruns of the same seed
  directory; `summary.json` is authoritative (rewritten per
  run).
- The Stranger's S1 navigation logged 73 stuck-recoveries
  at ~12 fps (pilot control-loop coarseness) — recorded as
  harness friction, not filed as a game defect.
- Infrastructure: two runner processes died mid-session
  during the baseline (a detached S7 attempt; X1's first
  attempt) and were re-run; no evidence was carried over
  from the dead runs.
