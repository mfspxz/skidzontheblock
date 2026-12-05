# SESSION ZERO — FINDINGS LOG (facilitator dry run)

**SESSION ZERO.** This is the playtest kit's shakedown,
run by the kit's author (Lane D) as facilitator and
observer, driving bundle v3 headlessly. It is **not** a
stranger session, **not** the exit playtest, and it makes
**no exit-gate claim**. Its evidence is about two things
only: the kit (does the paperwork work?) and the shipped
loop's surface (what can a player actually reach?).
Protocol references are to docs/PLAYTEST-PROTOCOL.md;
the kit forms filled in here are this folder's own
(FINDINGS-LOG.md is the template this file fills).

## Session

| Field | Value |
|---|---|
| Session id | SESSION ZERO (SZ-2026-11-23) |
| Date | 2026-11-23 |
| Player code | — (SESSION ZERO: no player; the facilitator drove the loop. No P<n> is assigned — assigning one would mislabel this as a stranger session) |
| Bundle build id | skidz-bundle-v3-8ae4ec15a878 (read off dist/BUNDLE-MANIFEST.txt) |
| Machine / OS | Headless Node harness on the factory VM (Linux) — the bundle_test stub surface (recording canvas ctx, synthetic keyboard dispatched through the loop's own key handlers). NOT the kit's clean physical machine — deviation D1, below |
| Networking | Harness fetch gate in place of the OS-level toggle — deviation D2, below. Every external attempt blocked and logged; the real network stack only ever saw 127.0.0.1 |
| Recording | n/a — SESSION ZERO (no player to consent; the run's full machine record is the driver's output, cited in receipts/SESSION-ZERO-laneD.md) |
| Facilitator | Lane D (kit author) |
| Observer (silent, optional) | Lane D (same person — SESSION ZERO fills both roles by design) |

**Deviations from the kit, named before anything else:**

- **D1 — no clean physical machine, no human.** The loop
  was driven by synthetic key events through the game's
  own input handlers, and observed through the canvas
  text the HUD draws and the game's own debug/account
  surfaces (`V1.getDebugState()`, `window.__eastVanGame`).
  Everything below that a human would *see* or *say* is
  marked as inspected or not exercisable, never faked.
- **D2 — networking was gated, not OS-disabled.** The
  kit (§1) requires networking disabled at the OS level.
  SESSION ZERO ran under the bundle_test fetch gate: the
  same dead-network condition from the game's side
  (every external fetch rejected before any real network
  sees it), with the attempts logged instead of silent.
  The kit has no sanctioned equivalent for a dry run —
  that gap is kit finding K5.
- **Times are harness frames**, not minutes: the run
  pumped ≈12,400 frames (≈3.4 minutes of nominal game
  time) in 1.26 wall-clock minutes. The kit's 3/5-minute
  stuck rule was applied per task as: attempt the task
  through every surface the loop exposes; when no
  surface exists, the task is BLOCKED, not failed.

A first run of this same driver completed before the
recorded one; its output was truncated by the driver's
own reporting pipe, so the recorded session is run 2,
in full. Run 1's one divergent observation is recorded
with the findings (F7) rather than smoothed over.

## Task table (Protocol §6)

| Task | Frames | Verdict (SESSION ZERO vocabulary — see K3) | Interventions | What happened, in the run's own record |
|---|---|---|---|---|
| T1 EARN | ~270–340 | **REACHED** (jam loop only) | none | Cash $40 → dug a phone from the dirt spot by spawn (Space) → sold it to Mira (Space): "Mira bought the phone for $10." Cash $50, phone 0. The Phase 0 earn loops (errands/trike/depot) are not in the shipped loop — see F3 |
| T2 READ YOURSELF ◆ | ~340–370 | **BLOCKED** ◆ gate cannot be held | n/a | The HUD draws CASH $50, GLOBAL REP 0, HEALTH/SANITY/SLEEP/BATTERY bars, DAY 1 07:00. Shown cash did equal the loop's cash state ($50 = $50). But no governor exists in the shipped loop and no receipts exist to check the numbers against — the gate's comparison cannot be made. Blocker: exit sheet element #2 (governor boot + HUD status view) |
| T3 SLEEP | ~370–970 | **BLOCKED** | n/a | Stood still 600 frames: sleep stat 100 → 100, hour stayed 7, day stayed 1, no sleep prompt or spot choice appeared (the only SLEEP text drawn is the HUD bar label). Blocker: exit sheet element #2 (sleep trigger + sleep spots + dawn consumption) |
| T4 THE NIGHT ◆ | — | **BLOCKED** ◆ gate cannot be attempted | n/a | No night can occur: T3 is blocked upstream and the dealt night is not in the loop. The chance-doctrine gate has nothing to judge. Blocker: exit sheet element #2 (sleep + dawn settlement at the 07:00 break) |
| T5 DIE AND RETURN | ~970–12,360 | **REACHED mechanically; card's pass condition BLOCKED** | n/a | Death exercised (below). Respawn at spawn, health 100. What carried over exists only in module state — no player-facing surface shows it, and there are no receipts to match it against. Blocker: exit sheet element #2 (governor/status surface) |
| T6 THE HAUNT | after T5 | **BLOCKED for the card as written** (module chain exercised) | n/a | The stain is in the loop's own store at the death spot and its playback constructs (below). Finding it, watching it, and recognising yourself in it is a canvas moment the headless run cannot exercise, and nothing in the loop points a returning player at their stain. See F5 |
| T7 FREE PLAY (no pass/fail) | throughout | data recorded | n/a | The facilitator's retelling is below, labelled as a facilitator's — a stranger's retelling is the gate's data, not this file's |

### T5, in detail (the one long task)

- **Road phase:** stood on the Hastings road centre
  (y ≈ 2663) for 3,600 frames. Health 100 at every
  sample — the simulated buses dealt a stationary
  player no observed damage in this run. (Bus hit
  damage exists in the shipped code — map.js
  `hitDamage` — it simply did not connect here.)
- **Puddle phase:** oscillated across the puddle by
  spawn. It deals 4 damage a hit, with a named notice
  ("Suspicious puddle. Health -4…"). Health trail:
  100 → 92 → 88 → 84 → 80 → 76 → 68 → 64 → 60 → 56 →
  52 → 44 → 16 → 12 → death. Account deaths 0 → 1.
- **On death:** a stain was written before respawn —
  `s_43b0caa1`, zone `core`, at the death position
  (1337.0, 2679.4), cause `dead`, tier T0, replayRef
  `r_27deed09`. Account after: rep 0 (a tithe of 0 is
  0), locker unchanged (4 empty slots), deaths 1.
  Respawn at spawn (1254.8, 2662.8), health 100.
- **The $10:** cash went $50 → $40 at respawn. That is
  the jam loop's respawn penalty (`Math.min(10, cash)`
  in v1.js's respawn()) — silent, receiptless, and not
  a governor transition. A stranger would experience
  exactly the unexplained loss the chance doctrine
  exists to prevent — in the death system, of all
  places.

### T6, in detail

`game.stainStore.list('core')` — the shipped loop's own
store — holds the T5 stain. Constructing its playback
from the bundle's stain.js over the loop's storage
succeeds (replayRef `r_27deed09`, playback object
returned). The loop's draw renders stain ghosts
(refreshStainVisuals runs inside its death handler) —
but the headless canvas draws nothing visible, so the
card's test (find it → watch it → "that's me") could
not be exercised, only its machinery verified.

## Verbatim quotes (Protocol §3)

SESSION ZERO has no player; there are no player quotes
to log, and none are invented here. The slots stand
empty by design — kit finding K8 (the log has no
"n/a — dry run" convention, so a SESSION ZERO log reads
as incomplete against its own form).

- **First confusion:** n/a — SESSION ZERO
- **First delight:** n/a — SESSION ZERO
- **The night explanation (T4):** n/a — no night occurred
- **The death reaction (T5):** n/a — SESSION ZERO
- **The haunt reaction (T6):** n/a — SESSION ZERO

The game's own words, drawn on the HUD during the run
(recorded from the canvas text, not a player's mouth):

> "WASD move · E interact · Space action · Shift sprint · M sound"
> "E talk to MIRA · Space buy soup/sell phone"
> "SIMULATED TRANSIT — repeater: unreachable"

## Luck / unfairness attributions (Protocol §3)

No player, no attributions. One outcome in the run
*would* read as unfair to a player and is logged as a
finding instead: the silent $10 respawn penalty (F4).

## Network reaches (Protocol §1; RFC-001 C3)

Under the harness gate (deviation D2). Every external
attempt was blocked before the real network and the
game landed on its labelled fallback each time — no
unlabelled reach, no spinner, no silent degradation.

| Attempts | What reached | Evidence |
|---|---|---|
| 1 | api.open-meteo.com (weather) | blocked at the gate; HUD/clock landed on OFFLINE MODEL, labelled |
| 4 | translink-repeater.cutecity.workers.dev/v1/vehicles (transit) | blocked at the gate; label stayed "SIMULATED TRANSIT — repeater: unreachable" for the whole run |
| 1 | 127.0.0.1 — the bundle's own data/rag/issue-001.json | served locally, 200; the static server answered every request (0 × 404) |

Note for the kit (K9): the transit client retries its
repeater over a long session (4 attempts here, more in
run 1). The kit's table does not say whether retries of
one known labelled dependency are one finding or a row
each. SESSION ZERO logs them as one dependency, counted.

## Crashes / soft-locks (Protocol §3)

None. The loop pumped ≈12,400 frames across the run
with zero throws, including a death and a respawn.

## Findings (Protocol §6)

| # | Severity | Owning system | Finding | Evidence |
|---|---|---|---|---|
| F1 | **blocker** | shipped loop (integration — exit sheet #2) | The night does not exist in the shipped loop: no sleep trigger, no dealt night, no dawn. T3 BLOCKED, T4's ◆ gate unattemptable | 600 idle frames: sleep 100→100, hour 7, day 1; no sleep surface in main.js/v1.js |
| F2 | **blocker** | shipped loop (integration — exit sheet #2) | T2's ◆ gate cannot be held: the HUD's numbers (CASH, GLOBAL REP, bars) are the jam loop's own state. No governor is booted in the loop, no receipt chain exists in it, and the tier ladder appears on no surface a player can read | main.js imports no governor/sync module; HUD text captured from the canvas (above); shown cash $50 = loop state $50, checkable against nothing |
| F3 | friction (stranger-impact: high) | shipped loop (integration — exit sheet #2) | T1 is reachable only as the jam loop: dig → sell to Mira, $10, clearly narrated by the game itself. The Phase 0 earn loops (WO-007 errands/trike/depot, governor-paid) are absent — a stranger's first success teaches them the wrong game | T1 record (above); jobs.js not imported by the shipped main.js; the depot rebind is unapplied (exit sheet #2) |
| F4 | **blocker** (chance doctrine) | v1 jam loop (respawn) | Death silently takes $10 (jam respawn penalty, min(10, cash)) with no receipt, no notice a player can trace, and no governor transition — an untraceable loss inside the death system | cash $50 → $40 across the T5 death; v1.js respawn() penalty line |
| F5 | friction | shipped loop (integration — exit sheet #2) | T6's machinery is real (stain written, listed by the loop's own store, playback constructs) but nothing points a returning player at their stain, and the curated-ghost sampler is not called by the loop (press-kit audit, exit sheet #2) | stain s_43b0caa1 at (1337.0, 2679.4), ~85px from spawn, unannounced in any text drawn after respawn that this run captured |
| F6 | polish (positive) | bundle (exit sheet #3) | What holds, holds: offline boot, movement (+90px / 30 frames), interaction, death, respawn — ≈12,400 frames, zero throws, zero 404s, every fallback labelled | run record (above); bundle_test 51/51 re-run the same day (Unit 1) |
| F7 | observation | traffic (loop) | Run 1 of this driver recorded the account death counter reaching 4 under the same road-standing phase where run 2 took no road damage at all — bus timing is frame-offset dependent, so "stand in the road" is not a reliable way to die in this build | run 1 account deaths 0 → 4; run 2 health 100 at all 12 road samples |

## Kit friction — the kit gets findings too

| # | Severity | Kit element | Friction |
|---|---|---|---|
| K1 | friction | Run sheet §1, "launch the game" | No launch path is specified: file:// vs a local server is never stated, and the bundle's own data fetch (data/rag/issue-001.json) needs an HTTP origin in a real browser. A facilitator without engineering help stalls at setup |
| K2 | friction | Run sheet §1, "confirm it plays" | No pass criterion: the sheet never describes the expected first screen. The tell in this build is the prompt line "WASD move · E interact · Space action · Shift sprint · M sound" — the kit doesn't name it, so "plays" vs "stuck" is facilitator guesswork |
| K3 | friction | Findings log + verdict sheet | No verdict state for "task cannot be attempted — system absent." Pass/Fail forces unwired tasks to read as session failures; SESSION ZERO had to invent BLOCKED (used throughout this log) to stay truthful |
| K4 | polish | Run sheet / findings log, build id | The build id is required before the session but neither sheet says where it lives: dist/BUNDLE-MANIFEST.txt, the "Build-Id:" line |
| K5 | friction | Run sheet §1, networking | The OS-level networking check assumes a physical machine. There is no sanctioned harness equivalent for a dry run — SESSION ZERO substituted the bundle_test fetch gate (deviation D2) with no kit text blessing or forbidding the substitution |
| K6 | friction | Task card T2 | The facilitator is never told what the status surface is in this build or what a correct reading looks like — yet T2 asks them to score the player's reading, and its ◆ gate names governor receipts the facilitator cannot inspect from the kit |
| K7 | friction | Task card T5 + run sheet timing | The 15-minute "riskiest option" guidance is uncalibrated for this build: the reliable death the run found was a 4-damage puddle (25 hits); standing in traffic dealt no observed damage in 3,600 frames (and 4 deaths in run 1 — F7). The kit carries no per-build calibration note |
| K8 | polish | Findings log, quote slots | No "n/a — dry run" convention: a SESSION ZERO log leaves the verbatim-quote, consent, and telemetry fields formally incomplete. The kit should define the dry-run fill convention this file had to improvise |
| K9 | polish | Findings log, network table | Retries of one known labelled dependency: one row or a row per attempt? Unstated. SESSION ZERO logged one dependency, counted (4 transit attempts) |

## T7 retelling (Protocol §4, §6)

The facilitator's retelling — **not** a stranger's, and
worth only what a facilitator's is worth:

> I woke at the west end of the block with $40. I dug a
> phone out of the dirt, sold it to Mira for $10, and
> felt briefly competent. Then I stood around waiting
> for night, for sleep, for the game I had been told
> this was — none of it came; the clock said 07:00 the
> whole time. So I went and stood in a puddle until it
> killed me, a quarter of my health at a time. I woke
> up where I started, $10 poorer for no stated reason,
> and the only proof I'd died was a stain in a store
> nobody showed me.

That is the shipped loop's legibility report at bundle
v3, from the one pair of eyes SESSION ZERO is allowed:
the jam loop plays; the Phase 0 life is not in it yet.

## Telemetry export (Protocol §5)

| Offered? | Player agreed? | File handed over by the player? |
|---|---|---|
| n/a — SESSION ZERO (no player) | n/a | n/a |

## Verdict

SESSION ZERO issues **no gate verdict** — the verdict
sheet is for stranger sessions, and stamping PASS or
FAIL here would be exactly the mislabelling this file
exists to avoid. The kit's paperwork survived its
shakedown with nine findings (K1–K9), none fatal. The
loop's surface is mapped, task by task, against exit
sheet element #2: T1 reachable in jam form, T5/T6
machinery real, T2/T3/T4 blocked on named unwired
elements. The ranked stranger-impact list derived from
this run is appended to docs/PHASE0-EXIT-STATUS.md as
the dated Session Zero note.
