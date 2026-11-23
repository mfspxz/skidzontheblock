# PHASE 0 EXIT STATUS — the principal's ship-call sheet

Lane D, Wave 12, Unit 2 (2026-11-23). Every claim below
traces to a receipt, a suite, or a commit named beside it.
Where a statement is judgement rather than evidence, it is
flagged JUDGEMENT. Nothing here reaches past what the
receipts carry.

*Updated in Lane D, Wave 13, Unit 1 (2026-11-23): element
3 re-checked and closed at bundle v3 (bundle_test re-run
at the update); element 11's baseline citation refreshed
to PERF3; the ship-call list updated to match. Elements
not re-checked keep their original at-writing labels.*

## The gate (verbatim)

From docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md, Phase 0:

> Exit gate: a stranger can download the game, play a full
> life offline — hustle, climb, sleep, get dug, die, haunt —
> and the itch page ships. NO press or network features
> beyond §0 scope.

And WO-011, the unit that carries the gate:

> Acceptance: clean-machine install plays the WO-010 loop
> with networking disabled at the OS level. THIS is the
> Phase 0 exit gate; the principal plays it before it ships.

## The elements

| # | Element | State | Owner of the gap |
|---|---|---|---|
| 1 | Full life proven at module level | **PROVEN** | — |
| 2 | Full life wired in the shipped client loop | **BUILT-UNWIRED** | coordinator (integration pass) |
| 3 | Offline bundle for the current tree | **PROVEN** (v3; re-opens on the integrated tree) | Lane A (refresh on integration) |
| 4 | Stranger playtest (the gate itself) | **OPEN** | principal + factory |
| 5 | Playtest kit | **PROVEN** (ready) | — |
| 6 | Press kit | **BUILT** (drafts) | principal publishes |
| 7 | Itch publish | **PRINCIPAL-GATE** | principal |
| 8 | Repo LICENSE | **PRINCIPAL-GATE** | principal |
| 9 | TRANSLINK_API_KEY (live transit data) | **PRINCIPAL-GATE**, non-blocking | principal |
| 10 | WO-109 — the principal's first RAG issue | **PRINCIPAL-GATE** | principal |
| 11 | Play-state performance run | **OPEN** | coordinator (integration pass) |

### 1. Full life at module level — PROVEN

One scripted life composed from the real modules, none
edited for the test: errands pay 488¢ through the governor,
promotion T0→T1 folds from receipts, storm survival drives
the dealt night, the night reproduces exactly with every
dig's cause named, collapse at the 3 AM peak, death writes
the stain, the locker is byte-identical, rep persists, the
new character replays the stain to the death frame.

- receipts/WO-011-harness-laneB.md — tools/full_life_test.mjs
  **46/46** (coordinator re-ran).
- The same life settled through the live sync service,
  server fold == local fold at every stage, the GAP-4 death
  tithe executed as a governor transition:
  receipts/FULL-LIFE-LIVE-laneD.md — tools/full_life_live_test.mjs
  **119/119** (coordinator re-ran).
- The factory's single gate over all of it:
  receipts/REGRESSION-REFRESH-laneD.md — 54 suites,
  **2,795/2,795 checks, ALL PASS**, with a manifest guard
  that fails loudly on any unlisted test file.

What this proves: the loop *closes* when the modules are
composed by a harness. What it does not prove: that the
shipped client's own loop composes them. That is element 2.

### 2. Full life in the shipped loop — BUILT-UNWIRED

Wired into main.js / v1.js today, each with its receipt:

- Death → stain: the recorder runs per fixed update and
  `game.onDeath` calls applyDeath at the v1.js respawn
  point (stain + tithe before respawn); stain markers and
  ghost playback render in the loop. Coordinator commit
  3569b65; receipts/WO-010-laneC.md.
- Transit: boarding replaces the instant hop in map.js /
  main.js, HUD label is the client's statusLine() verbatim.
  receipts/U-010-integration-laneA.md — 15/15.
- Weather: v1-entities.js runs on the weather.js client and
  the Vancouver clock; the private inline weather is
  deleted. receipts/WO-004-wiring-laneB.md — 8/8.

Not wired — the integration pass's named scope, each item
from the owning lane's receipt wiring notes:

- Sleep trigger + sleep spots in the loop, and dawn
  settlement consumed at the 07:00 break (the day.js
  rollover event exists — receipts/U-019-laneA.md,
  U-023-laneA.md — and the dawn composition that routes
  its governor move through the sync client is proven by
  receipts/DAWN-LIVE-laneD.md; the loop does not yet
  consume the event).
- Governor boot + HUD status view; the WO-102 sync,
  WO-103 haunting, WO-104 notes, WO-105 papers, WO-106
  walls and WO-107 cognition clients in the loop.
- Zone status feed + spawner + encounter runner hookup
  (receipts/U-027-laneC.md, U-029-laneC.md carry the exact
  call shapes); zone-transition A/V feedback (the events
  fire — receipts/U-030-laneC.md numbering note).
- The jobs.js depot rebind: proven to be one call + the
  import (receipts/DEPOT-SWAP-laneD.md, 36/36); not yet
  applied — at this writing jobs.js contains no
  `depotPayout(` call (grep, 2026-11-23).
- Service worker registration: the worker exists and is
  tested (receipts/U-018-laneD.md, 14/14); nothing
  registers it — at this writing `serviceWorker` appears
  0 times in client/js/main.js and client/index.html
  (grep, 2026-11-23). Without registration the offline
  shell half is inert in a real browser.
- resumeFromMs seeding at boot (receipts/U-023-laneA.md),
  bus emissions (receipts/U-021-laneA.md), the manuals
  shelf beside THE BOOKS (receipts/WO-108-laneD.md), the
  U-033 bar-crowd loop hookup (receipts/U-033-laneC.md),
  and the STALE-traffic widening call (receipts/
  U-020-laneA.md, coordinator's inclination recorded
  there).

Independent bound on what the loop reaches today: the
press-kit audit checked its claims against the LIVE LOOP
and cut or softened seven — the respect system is not
wired, the credits wall is carried but not loop-reachable,
the curated-ghost sampler is not called by the loop
(receipts/WO-X07-laneA.md).

Owner: the coordinator's combined integration pass,
in flight at this writing. Until it lands and re-passes
the gates in §1, the honest statement is: **the life is
proven in composition and unwired in the shipped loop.**

### 3. Offline bundle for the current tree — PROVEN (v3)

Refresh v3 landed (receipts/BUNDLE-REFRESH3-laneA.md,
commit b2f5501; this element updated in Lane D, Wave 13,
Unit 1, 2026-11-23): dist/ reassembled from the current
tree, inventory-verified sha256-identical to client/
minus .sig sidecars — **1,524 content files,
113,397,024 bytes** — and stamped with a build id
derived from its own inventory hash:
**skidz-bundle-v3-8ae4ec15a878**, the identifier the
playtest run sheet requires the facilitator to record.
The delta over v2 (1,522 files / 113,252,456 bytes) is
+2 files — the WO-106 walls and WO-107 cognition
clients — 11 changed, 0 removed; the post-Wave-10 tree
(zone-frame fix, the U-033/U-034/U-035 population arc,
the U-036/U-038 economy arc, the SPEND transition, the
manual v2.0 snapshot) is in the bundle.

tools/bundle_test.mjs stands at **51/51**: all 40 v2
checks (offline boot from the bundle, labelled
fallbacks, the U-025 offline chain composed from the
bundle's own modules) plus 11 new — file presence, the
bundled population table, and a population smoke run
from the bundle's own npc.js and data: Friday's
Lamplighter pair deals with its shared dialogue group,
rain at 14:00 moves Dusty to a huddle and Tina to
cover, and the rainy population is the dealt population
(3 → 3, conserved). Re-run at this update (2026-11-23):
**BUNDLE OK, 51/51**.

Two standing caveats, both from the receipt itself.
The bundle snapshots the tree as it stood at assembly,
including Lane B's then-uncommitted divergence work in
governor.js/sync.js — named in the receipt, so the
provenance is exact. And when element 2's integration
pass lands, the tree moves again: the gate's session
must run on a bundle of the integrated tree, so a
refresh on that tree is owed then. Element 3 is closed
for the tree that exists; it re-opens by construction
the day integration lands.

### 4. The stranger playtest — OPEN

The gate itself has not been run: no playtest session
receipt exists in receipts/ (the only playtest receipt
is the kit's own). The protocol's pass rule — T1–T6
clean on the offline bundle with networking down, no
crash, and the two non-waivable gates (T4: the player
names their night's cause; T2: shown numbers equal
governor receipts) — stands in docs/PLAYTEST-PROTOCOL.md
(receipts/WO-X02-laneB.md) and docs/playtest-kit/
SESSION-VERDICT.md.

Dependencies, in order: element 2 (the wired loop),
then a stranger. Element 3 (the bundle) is closed at
v3 for the current tree and re-opens only as a refresh
on the integrated tree. A session run against the
current bundle would test the current, still-unwired
loop, not the Phase 0 life — JUDGEMENT, stated as the
reason this element waits on 2 rather than being
scheduled today.

### 5. Playtest kit — PROVEN (ready)

docs/playtest-kit/: FACILITATOR-RUN-SHEET.md,
TASK-CARDS.md (T1–T7, the T4/T2 gates marked),
FINDINGS-LOG.md, SESSION-VERDICT.md — every element
cited to the WO-X02 protocol, nothing invented
(receipts/PLAYTEST-KIT-laneD.md, commit fa94d94).

### 6. Press kit — BUILT (drafts only)

docs/press-kit/: ITCH-PAGE-DRAFT.md, SHOT-LIST.md
(10 scenes capturable today + a NOT-list for unwired
scenes), FACT-SHEET.md (receipts/WO-X07-laneA.md, commit
3c45f4d). Nothing is published; the drafts' claims were
audited against the live loop, which is also element 2's
bound above. The kit will need a claims re-audit after
the integration pass lands — JUDGEMENT, following from
the audit's own method (claims are checked against the
loop, and the loop is about to change).

### 7. Itch publish — PRINCIPAL-GATE

WO-011's acceptance ends: "the principal plays it before
it ships." The jam-era page exists (the principal's own
ship, November 21–22); the Phase 0 ship — the refreshed
page carrying the verified bundle — has not happened.
No factory unit can close this one.

### 8. Repo LICENSE — PRINCIPAL-GATE

The repo has no LICENSE file (found by the press-kit
audit, receipts/WO-X07-laneA.md; confirmed at this
writing — no LICENSE* at the repo root). The kit's
licence line was cut rather than guessed. SupDox's
MIT/CC0 terms are SupDox's, not this repo's. The terms
are the principal's call, and the itch page cannot carry
a licence line until he makes it.

### 9. TRANSLINK_API_KEY — PRINCIPAL-GATE, non-blocking

The mechanism is proven end to end except the network
hop: against a fixture repeater speaking the real
contract, the wired client flips LIVE, interpolates real
fixes and completes a boarding cycle (receipts/
TRANSIT-LIVE-laneA.md, 28/28), and the live-bus dwell
hazard it caught is fixed (receipts/
TRANSIT-DWELL-FIX-coordinator.md). The hop waits on the
Worker secret TRANSLINK_API_KEY, set in the Cloudflare
dashboard by the principal: at this writing the repeater
answers /health with `key_configured: false` and
/v1/vehicles with `key_not_configured` (live check,
2026-11-23).

Non-blocking, on the plan's own text: WO-003's acceptance
provides for exactly this state — "with it down,
simulation runs and the UI says so honestly" — and the
client does (statusLine: "SIMULATED TRANSIT — repeater:
key_not_configured"). Live data is a principal-gated
upgrade to the shipped game, not a gate element.

### 10. WO-109, the first issue — PRINCIPAL-GATE

A Phase 1 unit, listed here because the brief names it.
The filing path exists and is proven: the press registry
is live, and the real RAG issue-001 was filed through it
by a TEST identity only (receipts/WO-105-laneB.md). No
estate identity has filed anything. Filing Vol. 1 No. 1
under the principal's own key is his act.

### 11. Play-state performance run — OPEN

The standing baseline is boot/menu state only, refreshed
at v3 against the bundle tree: whole frame best 1.820 ms
= 11% of the 16.7 ms budget, nothing over budget in
three runs at load ~23, map.draw at 87–99% of measured
cost (receipts/PERF3-laneA.md, whose scope note restates
the debt). The play-state run — the frame cost with the
Phase 1 systems in the loop — is owed by the integration
pass, after element 2.

## The ship call, in one place

Between here and the gate, in dependency order:

1. **Integration pass lands** (coordinator) — element 2
   closes; the §1 harnesses re-pass against the wired
   loop; the play-state perf run (11) is taken.
2. **Bundle refresh on the integrated tree** (Lane A) —
   v3 closed element 3 on the current tree (build
   skidz-bundle-v3-8ae4ec15a878, bundle_test 51/51);
   integration landing moves the tree, so a refresh of
   that tree, bundle_test green on the new manifest, is
   owed before the gate session.
3. **Press-kit claims re-audit** (Lane A, by its own
   method) — element 6's drafts match the wired loop.
4. **The principal plays the build** (WO-011's own
   requirement) and makes two calls: the LICENSE terms
   (8) and the ship itself (7). TRANSLINK_API_KEY (9)
   and WO-109 (10) are his whenever he wants them;
   neither blocks the gate.
5. **A stranger runs the kit** (4) — T1–T6 clean, T4
   and T2 held, on the v3 bundle, networking down. A
   FAIL spawns work orders against the owning systems
   and the gate re-runs with a new stranger.

Nothing on this list is a factory invention: every step
is a receipt's named owe, a plan acceptance line, or a
protocol rule.

## Session Zero note (2026-11-23, Lane D Wave 13)

SESSION ZERO — the playtest kit's shakedown, run by the
kit's author against bundle v3 (build
skidz-bundle-v3-8ae4ec15a878), headless, facilitator
driving. **Not a stranger session and not an exit-gate
claim** — element 4 stands OPEN above, untouched by
this note. The full log is
docs/playtest-kit/SESSION-ZERO-FINDINGS.md
(receipts/SESSION-ZERO-laneD.md). What it adds to this
sheet: element 2's unwired list now has a measured
player-side cost, ranked by what a real stranger would
hit first, worst first:

1. **The night does not exist in the shipped loop.**
   No sleep trigger, no dealt night, no dawn — T3
   blocked outright, T4's non-waivable gate
   unattemptable. The game's signature system is the
   first thing a stranger reaches for and the first
   thing that isn't there. (Element 2: sleep trigger +
   sleep spots + dawn settlement at the break.)
2. **Standing is displayed but unverifiable.** The HUD
   shows CASH / GLOBAL REP / stat bars — the jam loop's
   own numbers. No governor is booted in the loop, so
   no receipts exist for T2's non-waivable comparison,
   and the tier ladder is on no surface a player can
   read. (Element 2: governor boot + HUD status view.)
3. **Earning teaches the wrong game.** T1 is reachable
   — dig a phone, sell it to Mira, +$10, clearly
   narrated — but it is the jam loop's economy. The
   Phase 0 earn loops (errands, trike, depot) and
   receipt-backed pay are absent. (Element 2: jobs
   wiring + the depot rebind.)
4. **Death works; its cost is untraceable.** Death
   writes a real stain and respawns the character —
   and silently takes $10 (the jam respawn penalty),
   no receipt, no notice, no governor transition. An
   unexplained loss inside the death system is a
   chance-doctrine defect in its own right, separate
   from the wiring gap. (Element 2, plus the jam
   respawn penalty itself.)
5. **The haunt is filed, not pointed at.** The stain
   sits in the loop's own store at the death spot and
   its playback constructs — but nothing tells a
   returning player it exists or where, and the
   curated sampler is not called by the loop.
   (Element 2.)
6. **What holds, holds.** The bundle boots offline and
   plays the loop it has: ≈12,400 frames, zero throws,
   zero 404s, every network fallback labelled
   (OFFLINE MODEL; "SIMULATED TRANSIT — repeater:
   unreachable"). A stranger would not hit a network
   wall or a crash — they would hit the missing life.
   (Element 3, PROVEN at v3.)

The kit itself took nine findings in the shakedown
(K1–K9 in the findings log — no launch path, no
"it plays" criterion, no BLOCKED verdict state, no
dry-run conventions among them); none is fatal, all
are the kit owner's to fix before a stranger sits down.
