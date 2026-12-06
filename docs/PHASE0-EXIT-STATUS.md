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

*Re-verified in full in Lane D, Wave 16, Unit 2
(2026-11-23): every element re-checked against the
current tree with fresh evidence — suites re-run, greps
re-run, the bundle manifest read, the repeater checked
live (receipts/EXIT-SHEET-REVERIFY-laneD.md). State
lines and citations below are what was verified at this
update; the one element with no factory-side evidence
to re-prove (7) keeps its original label and says so in
place.*

*Updated in Lane D, Wave 22, Unit 2 (2026-11-23):
elements 2, 3 and 11 re-scored on Session One's
evidence and the integration receipts it composes —
element 2's unwired list has collapsed (the integration
pass landed; the acceptance pack reads 10/10), element
3 stands PROVEN at bundle v6 on the integrated tree,
element 11's composed play-state run stands taken on
that tree. The dated Session One note at the end of
this sheet carries the re-score in full; elements not
named there keep their Wave 16 labels.*

*Updated by the Finish Lane, Unit 4 (2026-11-23):
Session Two ran against bundle v7 on the closure tree
— element 3 re-scored PROVEN at v7, element 2's two
Session One findings (the unreachable dig, the
inherited survival) closed on Session Two's evidence,
element 11's run re-taken inside the v7 acceptance
pack. The dated Session Two note at the end of this
sheet carries the re-score in full; element 4 stands
OPEN, untouched.*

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
| 2 | Full life wired in the shipped client loop | **WIRED** (two loop findings named in the Session One note) | — (findings: coordinator's queue) |
| 3 | Offline bundle for the current tree | **PROVEN** (v7, the closure tree) | — |
| 4 | Stranger playtest (the gate itself) | **OPEN** | principal + factory |
| 5 | Playtest kit | **PROVEN** (ready, kit v2) | — |
| 6 | Press kit | **BUILT** (drafts; technical claims refreshed) | principal publishes |
| 7 | Itch publish | **PRINCIPAL-GATE** | principal |
| 8 | Repo LICENSE | **PRINCIPAL-GATE** | principal |
| 9 | TRANSLINK_API_KEY (live transit data) | **PRINCIPAL-GATE**, non-blocking | principal |
| 10 | WO-109 — the principal's first RAG issue | **PRINCIPAL-GATE** | principal |
| 11 | Play-state performance run | **PROVEN** (composed run on the integrated tree) | — |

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
  receipts/REGRESSION-REFRESH2-laneD.md — the manifest
  at 68 suites with its guard, the full gate at
  **65/68 suites green, 3,445/3,456 checks** (the reds
  named in that receipt: the two designed integration
  acceptances and dial_sheet's cross-lane drift). Both
  harness suites above were re-run individually at the
  Wave 16 update: full_life **46/46**, full_life_live
  **119/119**. The gate itself was re-run in full at
  the update (tree at e1af06b): **65/69 suites,
  3,527/3,535 checks** — the reds are entities_update
  (10/12) and stale_traffic (7/10), both red by design
  (element 2's entry conditions); dial_sheet (117/119),
  whose two door assertions lag Lane C's door-closure
  commit by one reconciliation (the door itself stands
  closed — credits_test 61/61, receipts/DOOR3-laneC.md);
  and transit_live (27/28), the known load flake, green
  in the same day's earlier run at 66/69. The manifest
  guard names Lane C's newly committed street_tax suite
  as unlisted — the guard working as designed; listing
  it is the next refresh's bookkeeping.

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
  applied — jobs.js contains no
  `depotPayout(` call (grep, 2026-11-23; re-run at the
  Wave 16 update: still 0).
- Service worker registration: the worker exists and is
  tested (receipts/U-018-laneD.md, 14/14); nothing
  registers it — `serviceWorker` appears
  0 times in client/js/main.js and client/index.html
  (grep, 2026-11-23; re-run at the Wave 16 update:
  still 0 in both). Without registration the offline
  shell half is inert in a real browser.
- resumeFromMs seeding at boot (receipts/U-023-laneA.md),
  bus emissions (receipts/U-021-laneA.md), the manuals
  shelf beside THE BOOKS (receipts/WO-108-laneD.md), the
  U-033 bar-crowd loop hookup (receipts/U-033-laneC.md),
  and the STALE-traffic widening call (receipts/
  U-020-laneA.md, coordinator's inclination recorded
  there).

Re-verified at the Wave 16 update: the three wired
items above still stand (the death → stain call sits
at client/js/v1.js:130 — `game.onDeath?.()` before
respawn), no integration receipt has landed, and the
module layer has grown around the unwired loop: the
store (WO-201/WO-202), the episode framework (WO-203)
and the zone netcode (WO-301) are built, deployed and
receipted as modules, and main.js's import list
(config, input, map, player, ui, audio, v1, juice,
rag, replay, stain) contains none of them and none of
the Phase 1 service clients. The unwired list stands
as written.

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

*Closure addendum (Lane D, Wave 22, 2026-11-23): the
pass landed. The unwired list above is closed item by
item by the integration receipts — S1 (survival, sleep,
the dealt night, dawn at the break), S2 (jobs in the
loop, the F2 status fold), S3 (the death seam), S4
(the acceptance pack at **10/10**, the ambulance-fee
and haunt-pointer closes), S5 (the dialogue box host
glue) — and Session One then played the wired loop end
to end (docs/playtest-kit/SESSION-ONE-FINDINGS.md):
errand paid through the governor, the status line
equal to the fold, collapse → dealt night → dawn
settlement, two deaths accounted to 0¢ unexplained,
the stain touched on arrival. Element 2 stands
**WIRED**. What remains is not wiring but two loop
findings Session One carries (the Session One note at
the end of this sheet states them in full): the night's
dig half is unreachable in the loop's coordinates, and
survival is never reset at respawn. Two seams named by
earlier receipts and not re-checked by this session
stand as their receipts left them: the reputation/
vouch effect has no consumer (receipts/
U-043-HOOKUP-laneC.md §4; receipts/INTEGRATION-S5.md
§3), and encounter buys settle in the v1 economy
rather than loop cash (the integration S2 receipt's
named seam).*

### 3. Offline bundle for the current tree — PROVEN (v4)

Refresh v4 landed (receipts/BUNDLE-REFRESH4-laneA.md,
commit 614fb0a; this element updated in Lane D, Wave 16,
Unit 2, 2026-11-23): dist/ reassembled from the tree,
inventory-verified sha256-identical to client/ minus
.sig sidecars — **1,528 content files, 113,673,749
bytes** — and stamped with a build id derived from its
own inventory hash: **skidz-bundle-v4-1df41524bbdc**,
the identifier the playtest run sheet requires the
facilitator to record. The derivation is stated
byte-exact in dist/BUNDLE-MANIFEST.txt (read at this
update), so any copy can be re-hashed and checked
against it.
The delta over v3 (1,524 files / 113,397,024 bytes) is
+4 files — the WO-201 store catalog and WO-202 store
client, the WO-203 episode framework, and the WO-301
zone-net client — 7 changed, 0 removed; the population
pass (derived zones + casts map-wide), the map render
culling, the credits-door closure and the manual
v2.3/v2.4 snapshots are in the bundle.

tools/bundle_test.mjs stands at **63/63**: all 51 v3
checks plus 12 new — store/episodes presence, the
bundled zone record pinned (6 set pieces, 74 derived
zones, 184 open streets, every open-street entry
carrying its reason), a derived-zone smoke run from
the bundle's own modules (zoneAtAll resolves all 74
derived zones at their own centroids; casts deal by
the row law off bundle data, density scaling with
member places), and the store/Gastown behaviour from
bundle modules alone. Re-run at this update
(2026-11-23): **BUNDLE OK, 63/63**.

> **Superseded detail, 2026-12-06.** The zone pin above ("74
> derived") is the pre-recompile number. The WORLD-SCALE recompile
> merged one pender-street pair, so the shipped record is 6 set
> pieces + **73** derived + 184 open streets, and the harness pins
> were refreshed to 73 / 14 anchored / 79 all-zones on 2026-11-24
> (`tools/bundle_test.mjs:351-360`, receipt
> `receipts/CORNERS-DRIFT.md`); the geometric re-measurement in
> `receipts/A3-ZONE-COVERAGE-2026-12-06.md` reproduces 711 of 895
> covered from the shipped record. The **63/63** line stays as the
> dated record of that run: `bundle_test.mjs` boots the client from
> `dist/`, so it is not re-runnable from a bare clone — build the
> bundle first, then `node tools/bundle_test.mjs`.

Two standing caveats. The bundle snapshots the tree as
it stood at assembly (HEAD 12dddc2 plus the working
tree's in-flight zone-net client and manual v2.4
snapshot — named in the receipt, so the provenance is
exact), and the tree has moved since assembly: WO-301
has committed, the credits door has closed, U-039 has
landed. And when element 2's integration pass lands,
the tree moves again: the gate's session must run on a
bundle of the integrated tree, so a refresh on that
tree is owed then. Element 3 is closed for the
pre-integration tree at v4; it re-opens by construction
the day integration lands.

*Refresh addendum (Lane D, Wave 22, 2026-11-23):
integration landed and the refresh followed it —
bundle v5 on the integrated tree (receipts/
BUNDLE-REFRESH5-laneA.md, Build-Id
skidz-bundle-v5-0ef791dc614e, bundle_test 63/63, the
acceptance pack re-run 10/10 against the bundled
tree), then v6 (receipts/BUNDLE-REFRESH6-laneA.md,
Build-Id **skidz-bundle-v6-9c44c8ab9246**, assembled
from HEAD b0b1594). Session One ran against v6
(docs/playtest-kit/SESSION-ONE-FINDINGS.md). Element 3
stands **PROVEN at v6 on the integrated tree** — the
re-open this section predicted is closed.*

### 4. The stranger playtest — OPEN

The gate itself has not been run: no playtest session
receipt exists in receipts/ (verified at the Wave 16
update: receipts/ holds the kit's two receipts and
SESSION-ZERO — the author's own shakedown, not a
stranger session — and no other playtest record). The
protocol's pass rule — T1–T6
clean on the offline bundle with networking down, no
crash, and the two non-waivable gates (T4: the player
names their night's cause; T2: shown numbers equal
governor receipts) — stands in docs/PLAYTEST-PROTOCOL.md
(receipts/WO-X02-laneB.md) and docs/playtest-kit/
SESSION-VERDICT.md.

Dependencies, in order: element 2 (the wired loop),
then a stranger. Element 3 (the bundle) is closed at
v4 for the current tree and re-opens only as a refresh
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
(receipts/PLAYTEST-KIT-laneD.md, commit fa94d94). The
kit now stands at **v2** (receipts/PLAYTEST-KIT2-
laneD.md, Lane D, Wave 14): Session Zero's nine
findings against the kit itself (K1–K9 — no launch
path, no "it plays" criterion, no BLOCKED verdict
state among them) are fixed, one fix per item, each
citing its K-item, and BLOCKED is a first-class
verdict state in the forms. The protocol itself was
not edited — seven proposed amendments sit in the run
sheet's appendix for the principal. Verified at the
Wave 16 update: all four templates present, the run
sheet carrying its v2 header.

### 6. Press kit — BUILT (drafts only)

docs/press-kit/: ITCH-PAGE-DRAFT.md, SHOT-LIST.md
(10 scenes capturable today + a NOT-list for unwired
scenes), FACT-SHEET.md (receipts/WO-X07-laneA.md, commit
3c45f4d). Nothing is published. The fact sheet's
technical claims were refreshed against current
receipts in Lane A, Wave 16 (receipts/
PRESSKIT-TECH-laneA.md — client size, the composed
frame numbers, the gate count; its bundle line cites
v3 and is one refresh behind the tree, to be corrected
in the post-integration re-audit below). The drafts'
gameplay claims were audited against the live loop at
drafting, which is also element 2's bound above. The kit will need a claims re-audit after
the integration pass lands — JUDGEMENT, following from
the audit's own method (claims are checked against the
loop, and the loop is about to change).

### 7. Itch publish — PRINCIPAL-GATE

WO-011's acceptance ends: "the principal plays it before
it ships." The jam-era page exists (the principal's own
ship, November 21–22); the Phase 0 ship — the refreshed
page carrying the verified bundle — has not happened.
No factory unit can close this one. Not re-checked at
the Wave 16 update: no factory-side evidence exists to
re-prove — the label stands on this sheet's original
record.

### 8. Repo LICENSE — PRINCIPAL-GATE

The repo has no LICENSE file (found by the press-kit
audit, receipts/WO-X07-laneA.md; confirmed at this
writing and re-confirmed at the Wave 16 update — no
LICENSE* at the repo root). The kit's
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
2026-11-23; re-checked live at the Wave 16 update the
same day — /health still answers `key_configured:
false`, feeds null).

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
under the principal's own key is his act. Re-verified
at the Wave 16 update: no WO-109 receipt and no
estate-identity filing receipt has landed in
receipts/ since — WO-105's record remains the only
filing evidence on the book.

### 11. Play-state performance run — OPEN

The baseline has moved twice since this sheet first
wrote it. PERF4 (receipts/PERF4-laneA.md) closed the
three-wave map.draw finding: whole frame best 0.739 ms,
map.draw best 0.109 ms at a 12–27% share of measured
cost, down from 87–99%. And the composed play-state
baseline has landed (PERF5, receipts/PERF5-laneA.md,
Lane A, Wave 16): the real modules composed headlessly
in play configuration at Main & Hastings — best
composed frame **1.241 ms** dry / **1.770 ms**
rain-pinned at load ~25, 7–11% of the 16.7 ms budget,
its exclusions named (input, save writes, sync
traffic). That number is a floor with named exclusions,
not the play-state run itself: the run — the frame cost
with the Phase 1 systems in the shipped loop — is
still owed by the integration pass, after element 2.
What moves this element is the pass landing; that
nothing about performance blocks it is PERF5's stated
reading of its own numbers.

*Run taken (Lane D, Wave 22, 2026-11-23): the
integration acceptance pack carries the composed
play-state run as its item (g), executed against the
integrated tree in three runs — the pass's own
(receipts/INTEGRATION-S4.md: dry **2.897 ms**, rain
3.074 ms against the 16.70 ms frame budget), the
coordinator's re-run, and Lane A's bundled-tree run,
all PASS. PERF5's named exclusions (input, save
writes, sync traffic) stand as the run's stated
boundary. Element 11 stands **PROVEN** on that
evidence: the composed play-state frame on the
integrated tree costs under a fifth of the frame
budget at its measured best.*

## The ship call, in one place

Between here and the gate, in dependency order:

1. **Integration pass lands** (coordinator) — element 2
   closes; the §1 harnesses re-pass against the wired
   loop; the play-state perf run (11) is taken. Still
   in flight at the Wave 16 re-verification; its entry
   conditions stand measured in element 1's gate (the
   two designed-red acceptances).
   **DONE (2026-11-23, Lane D Wave 22 note):** the
   pass landed; the acceptance pack reads 10/10 with
   items (a)–(e) the §1 harnesses re-passed in the
   wired loop; the perf run (11) stands taken. Element
   2 is WIRED; its remainders are the Session One
   note's two findings, not wiring.
2. **Bundle refresh on the integrated tree** (Lane A) —
   v4 closed element 3 on the pre-integration tree
   (build skidz-bundle-v4-1df41524bbdc, bundle_test
   63/63, re-run at the Wave 16 update); integration
   landing moves the tree, so a refresh of that tree,
   bundle_test green on the new manifest, is owed
   before the gate session.
   **DONE (2026-11-23, Lane D Wave 22 note):** v5 then
   v6 refreshed on the integrated tree (element 3's
   addendum carries the build ids); Session One ran
   against v6.
3. **Press-kit claims re-audit** (Lane A, by its own
   method) — element 6's drafts match the wired loop.
   The technical-claims half is done (PRESSKIT-TECH,
   Wave 16); the gameplay claims are what remain.
4. **The principal plays the build** (WO-011's own
   requirement) and makes two calls: the LICENSE terms
   (8) and the ship itself (7). TRANSLINK_API_KEY (9)
   and WO-109 (10) are his whenever he wants them;
   neither blocks the gate.
5. **A stranger runs the kit** (4) — T1–T6 clean, T4
   and T2 held, on the integrated-tree bundle (step 2),
   networking down, under kit v2. A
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

*Kit-v2 rider (2026-11-23, Lane D, Wave 16): the nine
kit findings this note closes with (K1–K9) are fixed —
the kit stands at v2 (receipts/PLAYTEST-KIT2-laneD.md),
BLOCKED is a first-class verdict in it, and element 5's
citation above is updated to match. The findings
themselves stand as the session's record; nothing in
this note is rewritten.*

## Session One note (2026-11-23, Lane D Wave 22)

SESSION ONE — the kit's dry run against the INTEGRATED
loop, run by the kit's author against bundle v6 (build
skidz-bundle-v6-9c44c8ab9246; the wave brief named v5,
superseded by Lane A's Wave 25 refresh before the
session ran — the findings' build note carries the
substitution openly), headless, facilitator driving.
**Not a stranger session and not an exit-gate claim** —
element 4 stands OPEN above, untouched by this note;
a dry run issues no gate verdict under the kit's
rules. The full log is
docs/playtest-kit/SESSION-ONE-FINDINGS.md
(receipts/SESSION-ONE-W22-laneD.md, which supersedes
the Wave 21 skip receipt by reference). What it adds
to this sheet, element by element, scored on this
evidence only:

- **Element 2 — WIRED.** The unwired list collapses:
  every item on it is closed by an integration receipt
  (S1–S5; the pack at 10/10) and Session One played
  the result end to end — the errand paid 508¢ through
  the governor, the drawn status line equalled the
  fold, collapse dealt a night and dawn settled it
  (one sleeper counted, 508¢ banked toward status),
  two deaths accounted to 0¢ unexplained, the stain
  was pointed at, travelled to and touched. The two
  ◆ machine verdicts the wave brief ordered: **T2's
  numbers half HELD** (shown == fold, field for
  field); **T4's account half HELD** (night report ==
  dawn settlement to the cent) and **its cause half
  BROKEN in the shipped loop** (finding F1 below).
  What remains, neither of them wiring:
  1. **F1 — the night's dig half is unreachable.** The
     digger routes live in a 1000×920 design space
     with 80–95 px search radii; the loop's sleep
     placements live in world pixels, every spot more
     than 1,000 px from the nearest route point. The
     session's dealt night: both rostered diggers at
     exposure 0. The probe: 0 digs and 0 moved-ons in
     2,400 dealt nights across all placements. The
     dig-cause T4's card asks a player to name cannot
     occur in the shipped game until the routes and
     the placements share a coordinate world. A
     product-code unit for the coordinator's queue.
  2. **F2 — survival is never reset at respawn.** One
     createSurvival() at boot serves every life; a
     character who starves deep into debt bequeaths
     the debt, and Session One's late lives died four
     times in 600 frames at the spawn. Whether death
     should reset survival is a design call; that it
     currently inherits silently is the finding.
  Two seams named by earlier receipts, not re-checked
  by this session, stand as their receipts left them
  (the reputation/vouch consumer; encounter buys
  settling in the v1 economy — element 2's addendum
  carries the citations).
- **Element 3 — PROVEN at v6** on the integrated tree
  (the addendum in §3 carries v5 and v6). Session One
  is the gate-shaped session run on that bundle, at
  dry-run strength.
- **Element 11 — PROVEN.** The composed play-state
  run stands taken on the integrated tree as the
  acceptance pack's item (g), three runs PASS (the
  addendum in §11 carries the numbers and PERF5's
  named exclusions).
- **Elements 1, 5–10 — untouched by this evidence**
  and keeping their labels. Element 4 stays OPEN:
  Session One is the dry run the kit wanted before
  the stranger session, and the stranger is still
  owed. The ship-call list above now starts at step
  3 (the press-kit gameplay-claims re-audit); steps 4
  and 5 are the principal's and the stranger's, as
  written. One consequence of F1 for step 5, stated
  plainly: until the dig seam is fixed, a stranger
  cannot be dug, and T4's non-waivable gate cannot
  be passed as the protocol writes it — the gate
  would fail on the game's geometry, not on the
  stranger's reading. That is a fact for the
  principal's ship call, carried here rather than
  discovered at the gate.

## Session Two note (2026-11-23, Finish Lane)

SESSION TWO — the kit's dry run against the CLOSURE
build, run by the Finish Lane against bundle v7
(build skidz-bundle-v7-65f7235c6f9e, assembled from
HEAD 27442ef; receipts/BUNDLE-REFRESH7.md), headless,
facilitator driving. **Not a stranger session and not
an exit-gate claim** — element 4 stands OPEN above,
untouched by this note; a dry run issues no gate
verdict under the kit's rules. The full log is
docs/playtest-kit/SESSION-TWO-FINDINGS.md
(receipts/SESSION-TWO.md). What it adds to this
sheet, element by element, scored on this evidence
only:

- **Element 2 — WIRED, and its two Session One
  findings are now closed.** Session Two played the
  closure life in the shipped loop — promotion to T2
  through the governor's own door, a dealer buy with
  the bag checked first (98 g, clean-read), a $40
  stall serve with purse and fold exact to the cent
  and the pool bridge receipted, a meal eaten
  (fullness 40 → 99.88), roster rides at their
  roster speeds, the night-darkness overlay drawn
  at full strength — and the Session One note's two
  remainders both close on this evidence:
  1. **F1 (the unreachable dig) — FIXED and
     re-proven in-session.** S6b U1's projection
     (receipts/S6B-FIXES.md) put the placements and
     the routes in one coordinate world; this
     session's probe, Session One's own instrument
     with the loop's seam applied as main.js
     applies it, dealt **607 digs in 3,600 nights**
     at Session One's six placements, every dig's
     cause printed in full. T4's cause half HELD
     at the distribution level; the session's own
     two nights dealt no dig, at the shelter's
     measured 43/600 rate the ordinary deal.
  2. **F2 (survival never reset) — FIXED as a
     mechanism.** S6b U2's reset reads in-session:
     the respawned body's survival at the first
     play frame stood within live-tick distance of
     a fresh createSurvival, downed clear; the
     death-loop signature (Session One's four
     deaths in T6's window) is gone (this session:
     one extra death, the spawn's ambient
     lethality — Session One's F3, which Session
     Two re-measures and leaves open as its own
     finding).
  The two ◆ machine verdicts the brief ordered:
  **T2's numbers half HELD** (shown == fold after
  the errand and after the dealt sale, tier
  included); **T4's account half HELD** (report ==
  dawn settlement to the cent, the banked 0¢ traced
  to the stand death's receipted purse-taking) and
  **its cause half HELD** (above). The witness →
  LAW spot-check passed on run 1 (a LAW −10 receipt
  sourced 'witness-report') and was not reproduced
  on run 2 (an empty census at the staged hour) —
  the findings carry the divergence as F2, and
  Session Two's F1 (move-ons undealt in 7,200+
  nights) as an open question for the queue.
- **Element 3 — PROVEN at v7** on the closure tree
  (receipts/BUNDLE-REFRESH7.md: 238 content files,
  inventory-verified against client/, bundle_test
  63/63, the acceptance pack 10/10 and the closure
  proof 21/21 run against this tree; the same build
  swapped onto play.cutecity.cc and packaged as the
  itch zip in the same lane). Session Two is the
  gate-shaped session run on that bundle, at
  dry-run strength.
- **Element 11 — PROVEN, re-taken.** The composed
  play-state run stands inside the v7 acceptance
  pack's item (g): dry 1.187 ms against the
  16.70 ms frame budget, PASS. PERF5's named
  exclusions stand as the run's stated boundary.
- **Elements 1, 5–10 — untouched by this evidence**
  and keeping their labels. Element 4 stays OPEN:
  Session Two is the second dry run, now on the
  closure build, and the stranger is still owed.
  The ship-call list above now stands with steps 1
  and 2 done twice over (integration, then closure;
  v5/v6, then v7); step 3 (the press-kit
  gameplay-claims re-audit) is the next factory
  step, and steps 4 and 5 are the principal's and
  the stranger's, as written. One consequence of
  Session One's F1 is now retired: a stranger CAN
  be dug in the shipped game, and T4's
  non-waivable gate can be passed as the protocol
  writes it — on a night the deal gives them a dig
  (at the shelter's measured rate, one night in
  fourteen; the stranger session's facilitator
  should know the rate, and the findings state it).
