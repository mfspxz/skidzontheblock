# Embodied Playtest Baseline — the v13 wave, measured on v13.0 + v13.1

**Builds measured:** `skidz-bundle-v13-2644e596ab25` (v13.0 — the
regression table, S1 seeds 1–2, S9) and
`skidz-bundle-v13.1-bdc2e00476f9` (the full battery, ≥3 seeds for
gated sessions). **Version change mid-wave, stated plainly:** the
battery began on v13.0; Zack's live P0 (F-14, below) stopped it,
the fix shipped as v13.1, and the battery re-ran on v13.1. The
v13.0→v13.1 delta is exactly three things: the player-state
position migration, the two version bumps that carry it
(PLAYER_STATE_SCHEMA 1→2, SW_CACHE 2→3) — no gameplay code
changed. Where a verdict rests on v13.0 evidence it says so.

**Headline:** of the report's $20-bar conditions — P-gates green
on the shipped Build-Id: **no** (gate FAIL (19) as-run on
v13.1); scorecard with zero UNPLAYED systems: **no** (8
UNPLAYED, down from 10); funnel targets for the Stranger:
**1 of 3** (first verb yes; first pay never landed inside a
session window; first food landed at 552 s / 605 s against a
480 s target — it happens now, it did not in v12, but late);
one human stranger life: still owed (E4, not this lane);
Zack's written "proud: yes": still owed. What this wave proved
that v12 could not: **the game can kill you** — starvation
deaths embodied twice, watched live, with a real death screen
and a working respawn; the start screen shows and dismisses
exactly once; the corrupted-account boot recovers (3/3); and
the returning-player P0 was found, fixed, and shipped inside
the wave. What it disproved or could not reach is filed below
as findings F-01…F-16.

## Environment (measured, this VM — read before quoting numbers)

Shared 1.5-CPU VM, heavily oversubscribed during this wave
(load average 13–22 at the worst), software-rendered Chromium
(SwiftShader). REAL-clock frame p95 as-run: worst 916.7 ms —
far worse than the v12 baseline's 233–367 ms, and it testifies
about **this box under this load**, not the game. The embodied
clock reached ~1 game-hour per ~2 min wall in the morning runs
and crawled later. Five renderer/target crashes hit long
sessions (S1 seed 3, S5 seeds 1–3 + the flagged rerun, S9's
first attempt's wipe step), all during long waits under load;
two battery drivers were killed by service restarts and
resumed (retry log in `receipts/PLAYTEST-V13.md`). At
~15:17Z Chromium stopped launching at all on this VM (SIGTRAP
at launch, both binaries, every launch shape tried) — the two
mop-up items that needed it after that hour (traffic-contact
probe, a dedicated 03:00 capture attempt) are recorded as
environment-blocked, not silently dropped. The sandbox browser
has **no egress**: live-site Chromium verification is
impossible from here (proxy tunnel refused); the live deploy
was verified by deploy.py + verify.py + cache-busted manifest
fetch, and all embodied runs drive the byte-identical dist/.

## Session verdicts (v13.1, as-run)

| Session | Persona · Clock | Seeds | Verdict | Steps |
|---|---|---|---|---|
| S1-first-fifteen | stranger · REAL | 3 | FAIL | 2/4, 2/4, 0/4 (seed 3: target crashed) |
| S2-full-life | hustler · SIM | 3 | FAIL | 0/2 ×3 |
| S3-the-deal | dealer · SIM | 3 | FAIL | 1/4 ×3 |
| S4-eat-or-die | survivor · SIM | 3 | FAIL | 3/4 ×3 |
| S5-the-night | survivor · SIM | 3 + flagged rerun | FAIL | 1/3 ×3 (night watch crashed the target in all four attempts) |
| S6-death-and-after | survivor · SIM | 3 | FAIL | 0/2 ×3 |
| S7-the-courts | completionist · SIM | 3 | FAIL | 1/5, 1/5, 0/5 |
| S8-offline | stranger · REAL | 1 (+1 boot-crash) | FAIL | 0/2 (offline play itself worked — see F-11) |
| S9-recovery | stranger · REAL | 1 (+2 attempts) | FAIL | 2/3 then 0/3 (see F-10) |
| S10-soak (bounded 15 min) | monkey · SIM | 3 | FAIL | 1/3, 2/3, 2/3 |
| S11-v13-systems | hustler · SIM | 1 | FAIL | 1/6 (start screen PASS; pilot starved mid-census) |
| X1-explorer-coverage | explorer · SIM | 1 | coverage only | 0/811 waypoints (12,105 px travelled) |

On v13.0 (before the P0 stop): S1 seed 1 FAIL 2/4, S1 seed 2
FAIL 1/4 (the Stranger starved to death — F-02), S9 PASS 3/3.
Full per-system scorecards:
`tools/playtest/runs/skidz-bundle-v13.1-bdc2e00476f9/scorecards.md`
(jobs, promotion, dealing, courts/waves, dialogue, survival/
dawn, death/haunting, economy/governor, identity/recovery,
save/load = PLAYED-not-worked or worked per the card; food =
WORKED at Mira; 8 systems UNPLAYED). Recordings live under
`~/workspace/skidz-playtest-scratch/runs/skidz-bundle-v13.1-bdc2e00476f9/`.

## Funnel (Stranger, REAL — the $20-bar proxy)

| Measure | v13.1 result | Target | |
|---|---|---|---|
| First verb | 25 s / 36 s / 38 s (seeds 1–3) | ≤ 60 s | PASS |
| First pay | never (no S1 job completed inside its window) | ≤ 300 s | FAIL |
| First food | 552 s (seed 1), 605 s (seed 2), never (seed 3, crashed) | ≤ 480 s | FAIL — but it lands now; v12: never |

(The gate's funnel rows read the last S1 summary — seed 3, the
crashed run — and print nulls. The per-seed numbers above are
the evidence; the gate rows fail either way.)

## Findings

### F-01 — Transit boarding: STILL-PRESENT (funded protocol UNREACHED)
S7 ×3 on v13.1: the job step never completed inside its budget
(`jobOk=false` all three seeds), so the funded boarding test
again ran on an empty purse: ride stayed null, purse 0, at the
Cambie stop. The wait-snap displacement is still real and
smaller: `stopSnapPx` 0 / 10 / — (v12: 22–45 px). Headless
transit suites pass (transit 23/23, transit_fare 18/18,
transit_integration 18/18); the embodied boarding through the
stop surface has still never been observed, in either frame.
The regression's transit_live_test also failed its last check
as-run ("rider ends at stop B", 27/28 — green in the
integration lane's run; timing suspected, unproven).

### F-02 — Death reachability: SPLIT — hunger PROVEN-FIXED, traffic STILL-PRESENT at the tested tile
**Hunger kills.** v13.0 S1 seed 2: the Stranger's errand paid
699¢ handled ~5 min after the job budget expired; walking
home unfed, the pilot starved — death event, cause `starved`,
day 1 hour 17, at (142553, 136887). v13.1 S11: the pilot
starved again at hour 20 at the Oppenheimer census point
(watched live: health 100 → 0 at hunger 0, state `dead`), the
death screen rendered ("YOU DIED — The block took you. It does
not say why."), and ACTION respawned it at spawn with health
100 / hunger 97. The scorecard aggregates 17 death records,
every one cause `starved` (record-level count — taps re-read
the death across steps; distinct bodies watched dying: 2).
**Traffic does not kill at the S6 tile.** S6 ×3 on v13.1: the
pilot stood at the Hastings band centre just east of Cambie
(139706, 137115) for 5 game-hours per seed; `minHealthInRoad
= 100` in seed 1 — **zero vehicle contact**, a different
failure shape from v12 (hits landed, health floored ~30).
Traffic contact exists elsewhere: S11's pilot took damage
98 → 43 standing in the roadway at the Carter-Cotton segment,
and the integration lane's stale_traffic/live_defects suites
pass. Whether the S6 tile is a dead median strip between
lanes or a local routing gap is **unproven** — the
discriminating probe (5 spots, Cambie → Main, centre + lane
offsets) was written (`tools/playtest/traffic-probe.mjs`) and
could not run: Chromium died on this VM first (see
Environment). Death/haunting as a system: PLAYED (v12:
UNPLAYED). Traffic death: UNREACHED embodied on v13.1.

### F-03 — Mira invisible to the state tap: STILL-PRESENT
S1 ×3 on v13.1 (and ×2 on v13.0): "Mira not in the state tap
census during the attempt window" every time. She is visible,
labelled, and sells soup (first food in every uncrashed S1
run is her soup) — but the boot objective's target still
cannot be found through the tap. The store/appearance surface
stays UNPLAYED for the same structural reason as v12 (boot
goes to play; the start screen is a title, not a select).

### F-04 — Food: vendor path WORKED; place lines STILL never isolated
S4 ×3: all three "sources" resolved to Mira's soup ($3) in
every seed — the persona's place attempts still land on Mira
first. The Carnegie free line was never isolated embodied.
Food = WORKED (vendor); the day-line surface = UNPROVEN
embodied, not disproven (unchanged from v12).

### F-05 — Sleep at the shelter spot: STILL-PRESENT
S4 ×3: `spot-shelter-carnegie … reason=sleep-never-started`
in all three seeds, daytime, no reason string readable
through the tap. S5's sleep step never got a clean run (its
watch crashed first, ×4). Settlements seen: 0 (no dawn crossed
inside a climb window). Sleep headless: sleep_test 59/59 in
the regression. Embodied shelter sleep: still never started.

### F-06 — Job rotation: CHANGED SHAPE — starts fine, completions outrun session budgets (see F-15)
S2 ×3: both climb attempts started errands (kind=errand) —
the v12 silent no-start after ~2 completions did not recur —
but `handledDelta=0` inside every budget. S1/S7/S8/S10 tell
the same story, and v13.0's S1 seed 2 shows the other half:
the errand **completed and paid 699¢** ~5 min after the
420 s budget gave up. Jobs work at life-size scale; they
complete in life-size time. Promotion: UNREACHED (tier T0 in
every run; no dawn crossed inside a climb window).

### F-07 — Dealing: STILL-PRESENT (demand alive, supply unreached; census improved)
S3 ×3: climb died on job timeout; the source attempt changed
no holdings or cash in any seed; the queue check recorded
buyers waiting (rock, rock, down, weed, …) every time. One
real improvement: the census step now sees the dealt cast by
name (Vic, Rae, Bao, Keegan, Winona, Elder Sam, Petit, June,
Holly, Dmitri, Fresh — v12 saw grandmother-1 only). Bag-check:
UNPLAYED. Dealing: reached in state, not worked through
inputs (unchanged verdict, better visibility).

### F-08 — Grandmother conversation: STILL-PRESENT / courts UNREACHED
S7 ×3: `interactChanged=undefined choices=undefined` — the
conversation never completed embodied. Dealer-court
(23:00–01:00) and Night Depot: UNREACHED by session window,
as in v12 — the embodied clock on this hardware does not
reach midnight inside these windows (S5/S11 were the night
vehicles; both were stopped by crashes and a starvation,
not by the clock design).

### F-09 — Pause-menu render overlap: NOT RE-MEASURED
S9's v13.1 attempts failed before a clean pause shot could be
compared (F-10). The v12 finding stands unretested; the
pause screenshots from the v13.0 S9 PASS run exist in that
run's shots. Owner: HUD lane. (The account id in the footer
remains by design.)

### F-10 — Recovery loop: PROVEN on v13.0, UNREACHED on v13.1 as-run
v13.0 S9: PASS 3/3 — panel via cursor+E, code `SKIDZ-KEY-1:`
present, wipe minted a new account, restore returned the
original (`sameAccount=true`). v13.1 attempts: attempt 1
reached the code (2/3) and the wipe step threw
(`page.evaluate: Execution context was destroyed` — a
navigation raced the wipe); the retry never opened the panel
(0/3, `via=null`). The v13.1 delta touches none of the
pause/recovery code paths; both failures are at the
timing-sensitive menu surface under box load. Verdict: the
loop is proven working on the near-identical v13.0; on
v13.1 its completion is UNREACHED, not disproven.

### F-11 — Offline play: WORKS (session scored FAIL on other steps)
S8's first v13.1 attempt crashed at browser launch
(environment). The retry booted with the network killed and
**played** — a full session of snaps in `state=play` with
external attempts (weather, governor, repeater) failing
harmlessly, exactly the v12 doctrine. The session scored
0/2: its step-1 criterion wanted more than `state=play`, and
its errand step hit the F-15 budget. The finding F-11 made
in v12 (offline play works) **holds on v13.1**.

### F-12 — Corrupted-account reload: PROVEN-FIXED
S10 ×3 on v13.1: the chaos step corrupted `skidz.account.v1`
and reloaded — **"game recovered to play after corrupted
account storage" in all three seeds** (v12: reload timed out
at 30 s, recovery unobserved). The monkey halves: 643 / 802 /
1,292 random inputs, no crash; the stuck oracle fired once
(seed 1: "no state change for 35 s while inputs continue" —
the monkey wedged against geometry; recorded as-run). Seed
2's monkey also accumulated `handled=2500` by chance inputs.

### F-13 — Explorer coverage: STILL-PRESENT, worse as-run
X1 on v13.1: **0 of 811 waypoints** visited (v12: 3/492),
while travelling 12,105 px across 681 distinct positions in
4 game-hours. The travel is real; waypoint registration
never fired — the v13 waypoint set (811) and the visit check
do not meet the paths the pilot walks. Mechanism unproven;
the number is as-run. Coverage remains a multi-session
accumulation metric; this session accumulated zero.

### F-14 — Returning players get no world (P0): PROVEN-FIXED, shipped as v13.1
Zack's live report (2026-11-24 00:51 PST): start screen fine,
then "No game" — HUD alive, world black. Reproduced locally
against the byte-identical bundle (live Chromium is
unreachable from this VM — proxy tunnel refused):
`tools/playtest/f14-repro.mjs` boots the bundle fresh
(control: spawns at (139499, 137335), world renders) and with
a v12-shaped player-state save seeded (schemaVersion 1,
position (5000, 2662), mid-Hastings in the old 8 px/m frame).
The seeded boot resumed at **(5000, 2662)** — raw old-frame
pixels inside the new frame, ~134,000 px NW of the dealt
world: player sprite alone in an empty relief void, minimap
reading "Downtown Eastside" over nothing. Root cause: v13
shipped the 4× world with `PLAYER_STATE_SCHEMA` still at
version 1 and **no migration** — persisted positions were
never rescaled. Every suite and harness run boots fresh,
which is why nothing caught it; only a returning player
could. Second trap, same shape: `SW_CACHE.version` stayed 2,
so returning browsers could keep serving the cache-first
v12 shell under the v2 cache name.
Fix (commit `0efaf26`): `PLAYER_STATE_MIGRATIONS[1]` in
client/js/player.js converts a v1 position by scaling its
offset from the old spawn anchor (1206.777, 2718.774) by 4
onto `Map.spawnPoints[0]` (same named corner); unconvertible
positions re-seat at spawn; stats/inventory untouched.
config.js: schema 1→2, SW_CACHE 2→3. Proof: save_schema
30/30 incl. 3 new migration checks; boot / identity_recovery
32/32 / wo011_save 9/9 / sw_cache / dial_sheet 164/164
green; embodied on the shipped v13.1 dist, the same seeded
save boots at **(154672, 137108)** — standing on Hastings
Street. Redeployed: deploy.py DEPLOY_DONE, verify.py
VERIFY_OK (byte-identical), cache-busted manifest returns
`skidz-bundle-v13.1-bdc2e00476f9`; itch zip refreshed.
Frames: `~/workspace/skidz-playtest-scratch/v13/f14-before/`
and `f14-after/`. Remainder, not fixed: v12-era death stains
hold old-frame positions and would draw in the void —
cosmetic, self-healing; owner: stain/governor lane.
Verification boundary: TEST-VERIFIED + embodied on the
shipped bytes; OPERATIONALLY-VERIFIED waits on Zack
reloading the live site (his save migrates on first boot).

### F-15 — NEW (harness): session step budgets were never restated to the life-size frame
runJob's 420 s and its sibling budgets were tuned at 8 px/m.
At 32 px/m the same errand legs take ~4× longer, and on this
box's frame rate they complete **after** the budgets expire
(proven: +699¢ landed ~5 min late, v13.0 S1 seed 2). Every
chained session (S2 climb, S7 job→transit, S3 climb, S8/S10
follow-up jobs) fails its downstream steps for this reason
alone. This is a harness/session-design defect, not a game
defect — the game's errands have no expiry. It is the single
largest cause of FAIL rows in this wave. Owner: playtest
lane (restated budgets or budget-free completion waits).

### F-16 — NEW (world): the Carter-Cotton pinch walls Hastings at band centre
The Carter-Cotton Building footprint (OSM way 124047020)
intrudes into the Hastings collision band at x ≈
142,490–143,010: band-centre and north rows are solid for
~520 px; only a southern gutter (y ≈ 137,220+) threads.
Measured three ways: collision-grid probes (Hastings row
250/625 open vs Pender 514/625), S11's pilot held at the
wall from hour ~13 to ~17 before its pathing found the
gutter (and starved in the meantime — F-02's second death
starts here), and S1 v13.0's cross-town walk logging 169
stuck-recoveries. A player walking the road centre east
from Cambie hits a wall the map does not explain. Owner:
world/collision lane.

## New-system checks (v13)

| Check | Result | Evidence |
|---|---|---|
| Start screen shows + dismisses exactly once | **PASS** | S11 step 1: `{seen:true, dismissed:true, hiddenAfter:true, stillHidden:true, afterPause:true, state:"play"}`; start_screen_test 24/24; every battery boot recorded startScreenSeen and played behind one Enter |
| Density ebb/flow embodied (midday vs 03:00, DTES vs Gastown) | **PARTIAL — ebb/flow comparison UNREACHED** | S11 censuses: hour ~16 {gastown 6, hastings-corridor 10, crossroads 17, chinatown 3, dtes-core 1, total 73}; hour ~19 {corridor 34, gastown 11, crossroads 17, chinatown 5, dtes-core 1, total 99}. Bodies concentrate on the corridor/crossroads, not the session's DTES-core point (1 body both passes — the zone point or the dealing centre disagrees with the model's DTES signature; unproven which). The 03:00 census never ran (night step crashed). Model signature (computed): crossroads factor 1.0 @12:00 → 0.215 @03:00; DTES core 1.0 → 0.234; Gastown 0.953 → 0.075. Headless: density_test 18/18, population_test 34/34 |
| 03:00 darkness capture | **STILL OWED** | S5 ×4 attempts: renderer crashed during the night watch every time; S11's night step crashed the same way; a dedicated attempt was then blocked by Chromium's total launch failure on this VM (SIGTRAP from ~15:17Z). Not captured. The gate's night-0300 row fails as-run |
| Slope physics felt on the bluff | **UNREACHED embodied** | S11: "no bluff candidate reachable on foot" from the DTES within the step's search. Headless: topo_test 18/18; slope factor unit-verified in the integration wave |
| Labels absent far / present at ground | **PARTIAL** | S11 labels step failed its criterion; its far-view shot captured the death screen instead (the pilot died mid-step-sequence). The v13 integration wave's label evidence (LABEL_DIALS 37.5 m / 67.5 m gating, gate-draw proof) stands headless; embodied re-proof is owed |

## Visual measurements

| Label | Mean luminance | Bright fraction | Note |
|---|---|---|---|
| spawn-dawn (07:00) | 54.4 | 0.027 | S1 v13.1 (v12 baseline: 56.8) |
| hud-purse | 54.6 | 0.026 | S1 v13.1 (v12: 57.1) |
| "death-screen" (gate's file) | 47.2 | 0.023 | S6 roadway frame — **no death occurred in S6**; same misnomer as v12 |
| death screen (real) | — | — | S11 `001-death.png`: YOU DIED screen captured (red vignette, cause withheld by the screen's own text); not the file the gate measures |
| night-2100 | — | — | not captured |
| night-0300 | — | — | **not captured** — see New-system checks |

Pixel-diff rows vs the v12 baselines fail at 53–56% changed
— expected and correct: the life-size world is a different
picture. The v12 baseline images are spent; re-baselining on
v13.1 frames is gate maintenance owed by the playtest lane.

Also visible in every v13/v13.1 frame (and in Zack's P0
screenshots): a thin striped ribbon above the HUD bar and a
tiny pink-outlined rectangle at bottom-centre — shell
artifacts, unidentified, non-blocking. Owner: shell/HUD lane.

## Regression table (v13.0 tree, as-run)

`node tools/replay_regression.mjs`, end-to-end:
**105/120 suites green, 6,396/6,444 checks; replay scenarios
25/26 per the harness count** (all 25 printed scenario checks
ok; the missing one is not identifiable from the log). The 15
failing suites, with owners — full 120-row table in
`receipts/PLAYTEST-V13.md`:

| Suite | Checks | Failure | Owner |
|---|---|---|---|
| blanket_pricing_test | 35/37 | probe point 0.19 px inside the merch zone's south edge reads in-zone; Pender reset $9 want $12 | corners/merch |
| bundle_test | 61/63 | corners.json derived zones 73 vs expected 74 (the accepted merge) | bundle/corners |
| credits_test | 78 pass, then crash | node harness dies in start-screen.js (DOM root assumed) | WO-START shell |
| secret_loop_test | crash | same start-screen DOM assumption | WO-START shell |
| respawn_body_test | crash | same | WO-START shell |
| integration_closure_test | 14/16 | witness report never lands (actId=null) | closure/witness |
| night_loop_space_test | failures | digs 0 across dealt nights | sleep lane |
| rides_physics_test | 3/12 | 8 px/m speed expectations; measured exactly ×4 | rides estate |
| rides_test | 0/3 | same family | rides estate |
| transit_live_test | 27/28 | "rider ends at stop B" (see F-01) | transit lane |
| unwired_world_loop_test | failures | bus-kill stain never written; death cause undefined | world-loop lane |
| wave3_cast_stock_test | 30/40 | court-earshot staging at old-frame offsets | wave3 cast |
| wave4_cast_test | 19/28 | same family | wave4 cast |
| last_remainders_test | 35/39 | same family | cast lanes |
| ride_parking_test | 148/149 | skateboard parked inside a building footprint | WO-18 lane |

Post-fix spot re-runs (v13.1 tree): save_schema 30/30, boot
OK, identity_recovery 32/32, wo011_save 9/9, sw_cache OK,
dial_sheet 164/164, bundle 61/63 (same pre-existing 2).

## Ship gate (standalone, as-run against this run-set)

`node tools/playtest/gate.mjs --build skidz-bundle-v13.1-bdc2e00476f9`
→ **GATE: FAIL (19)**, exit 1. Failing rows: all ten session
rows; funnel first pay + first food (gate reads the crashed
seed-3 summary — per-seed evidence in the Funnel table fails
them anyway); death distribution (max cause share 1.0 over
17 records — now a real measurement, where v12's row passed
vacuously at 0 deaths); zero-UNPLAYED (8 systems); REAL
frame p95 (916.7 ms vs ≤ 16.7 ms — this box under load, see
Environment); three pixel-diff rows (v12 baselines spent —
see Visual); night-0300 (no capture). Passing rows: funnel
first verb (38 s); spawn-area deaths == 0; REAL perf
evidence present; explorer coverage present (ratio 0);
three luminance rows. The count rose from v12's FAIL (12)
mostly because this wave actually ran the full ≥3-seed
run-set and real deaths replaced vacuous passes — the gate
is measuring more, not the game regressing 19 ways. It
fails, and the failures above name which are game, which
are harness (F-15), and which are this machine.

## The $20 bar, stated plainly

- P-gates green on the shipped Build-Id: **NO** — FAIL (19).
- Zero UNPLAYED systems: **NO** — 8 (bag-check,
  effects/powerups, witnesses, stealth, story/endings,
  store/appearance, audio cues (state-claimed),
  party/federation).
- Stranger funnel: verb **yes**, pay **no**, food **late**
  (552–605 s vs 480 s).
- One human stranger life (E4): **still owed** — human, not
  this lane.
- Zack's written "proud: yes": **still owed** — human, not
  this lane.

The last two remain outstanding regardless of any number in
this document.

## Harness caveats (this wave's own limits, stated)

- ≥3 seeds were run for every gated session (the v12
  baseline ran 1). S8/S9/X1/S11 ran 1 seed (+ retries named
  in their findings).
- S10 is the bounded rotation (15 min of the spec's SIM 8 h
  + REAL 1 h soak).
- Two battery drivers were killed by service restarts and
  one by the box's decline; every interrupted batch was
  re-run, and no evidence was carried from dead runs
  (summaries are rewritten per run; session.jsonl appends
  across reruns of the same seed directory).
- The scorecard death count (17) is record-level: taps
  re-read a death across steps. Distinct embodied deaths
  watched: 2 (both starvation).
- Chromium's launch failure from ~15:17Z blocked the last
  two mop-ups (traffic-contact probe, dedicated 03:00
  capture attempt). Both remain owed; the probe script is
  committed and ready (`tools/playtest/traffic-probe.mjs`).
- REAL perf numbers testify about this shared VM only.
