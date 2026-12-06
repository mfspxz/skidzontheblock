# Findings — dated, evidenced, with status

Newest first. A finding is **OPEN** until a gate proves it fixed,
and a fixed entry keeps its evidence so nobody re-introduces it.
Severity here follows the brief's rule: keep deliberate jank, fix
jank that **steals input, hides the pavement, pays twice, or eats
the save**.

---

## F-07 — the route planner could step through a wall face — OPEN (ride leg)
**Found:** 2026-12-06, `RICK_TRACE` on the pedicab leg.
**Evidence:** the mounted body held `KeyD` at `v=129,0` along
`y=139342`, then `v=0,0` at `x=163713` and never moved again — a
wedge, 136 px short of the hop. The grid is 24 px and the body is
12×16 px, so two adjacent cell centres can both fit while the span
between them does not: the endpoint test passes and the street says
no. A pedestrian hides this by sliding along the blocked axis; a
ride at speed parks on it.
**Fix:** BFS edges are admitted only when the **swept rectangle** of
the body is clear — `sweepFits()` tests every tile between the two
endpoints' boxes, which is exact because the grid only makes
axis-aligned steps. Sampling was tried first (6 px) and is *not*
enough: a 6 px sample still misses the last 5 px of a wall face that
a 12 px box has to clear, and the ride wedged at the identical pixel
(`x=163713`) on the re-run. `clearLine` (string-pull) samples at 2 px
now. The walker additionally reverses out of a wedge after 8 still
ticks, which is what a player does.
**Why it matters beyond the test:** this is RUN-2026-002's lesson in
its third form — fitted, plottable, *and traversable* are three
different claims. Any future marker validated with a coarse grid can
be unreachable on the street.

## F-06 — the torn-save gate asserted a receipt its own boot never had — OPEN
**Found:** 2026-12-06 (`rick-run4.log`).
**Evidence:** `FAIL the ledger is NOT eaten by a bad jam save —
verify={"ok":true,"accountReceipts":0,"lifeReceipts":0} receipts=0`.
`verifyChain().ok` is true and both chains are empty — the standalone
torn boot restores a corrupt *jam* slice with no sealed history in
the captured file, so `ledgerFor('mission:rickshaw_robbery:returned')
.length === 1` can never be satisfied. Test-design defect, not a
game defect: the assertion is unreachably written.
**Fix:** the capture written by the parent must include the governor
chains, and the torn boot must assert those chains still verify and
still hold exactly one payout receipt after the jam fallback.

## F-05 — a pedicab leg timed out under a walking budget — FIXED
**Found:** 2026-12-06 (`rick-run4.log`, `cab to the corner`
`timeout:true` at hop 1 of 13, `minDist 138.7` of a 470 px hop).
**Evidence:** the budget assumed the walker's own walking speed
(~9 px per 3-frame tick). The MOTUS pedicab does 147 px/s from
32 px/s² (`v1-rides.js` 4.6 m/s, 1.0 m/s² × 32 px/m), i.e. ~3 px per
tick while climbing, and needs **337 px** to stop from full speed —
wider than the corner lot it was being aimed at. Diagonal input made
it worse: at speed both axes steer into the building line.
**Fix:** the step budget is derived from `Player.ride.stats` when
mounted, one dominant axis is driven above 60 px/s, input is
feathered inside 160 px of the mark, and the leg is judged after the
body coasts to rest. Result: hop 1 → hop 8 before F-07 was reached.

DEPLOY-V20 re-measure (2026-12-06, identical across two recorded runs,
so this is a defect and not noise): the swept fix moved the stall from
hop 1 to `hopIndex: 8, hopDist: 351` on the "cab to the corner" leg,
with `minDist: 136.45 px` and `timeout: true`. The ped walks to within
136 px of Eileen and cannot close. Either the hop target sits inside a
blocked face (that corner square is claimed ground — see the zone
assertions in `tools/zone_derivation_test.mjs`) or the arrival
tolerance `WSTEP * 0.8` = 19.2 px is the wrong shape for a cab-return
stand-off. The five downstream failures (slip still 1, cab unsettled,
purse delta 0, empty ledger, nothing else pays) are consequences of
this one leg: `routeTo` returns false and the chain never confirms.
Next step is a probe of the 136 px ring — obstacle sample or a
stand-off ring around the anchor — not a bigger tolerance.
**Not a game defect** — the roster ordering is the authored joke
(rides.md). Recording it because the next person to automate a ride
will hit the identical wall.

## F-04 — the authored journey does not fit in one game day — RECORDED, not fixed
**Found:** 2026-12-06, measured by walking it.
**Evidence:** spawn → Rickshaw door is **734 m** of street and a
cold-boot body makes it inside one day (`--refusal` 3/3 with
`nights=0`). The full chain — spawn → Mira → Eileen → gate → Avella
lip → Hastings/Main → gate — is roughly twice that, and the walker
sleeps through nights (`main.js`'s survival gate sets
`Player.sleeping`, ~5200 frames to recover) or dies
(`game.lastDeathCause`) if pushed.
**Decision:** keep the dataset's real geography — inventing a nearer
marker would violate the operator's "never invent a value" rule, and
734 m *is* what the street is. The gate therefore proves the refusal
in its own cold boot, walks the journey with nights tolerated, and
asserts `nightsWalked <= 2` so a regression that makes the errand
impossible on foot still fails loudly.
**Open design question for the author:** if playtest says the chain
drags, the honest answers are a ride shortcut (Wings' shift, a MOTUS
hire) or a nearer second beat — not a fake coordinate.

## F-03 — the HUD pointed nowhere after the soup — FIXED
**Found:** 2026-12-06. Evidence: `state.mission === 'soup_done'`
rendered a line that did not name the next action, so the first
meaningful move of the story lead was invisible from the street.
**Fix:** `client/js/v1.js` now reads
"Soup delivered · talk to WINGS at the Rickshaw door on Pender", and
the gate asserts the HUD line **is** the mission data's own objective
prompt, so prose and screen cannot drift apart.

## F-02 — Rita stood inside Eileen's body box and stole the corner's input — FIXED
**Class:** input-stealing jank (the brief's explicit "fix" category).
**Found:** 2026-12-06. Evidence: at the corner,
`near [["eileen","14"],["rita","7"],…]` and pressing `E` produced
Rita's line, leaving `mission=deliver_soup cash=40` — the soup
delivery was eaten by a stranger's errand, in a 12×16 box shared by
two NPCs.
**Fix:** Rita is seated a metre of sidewalk down the frontage,
`fitSeat(pointOffset(hastings, 96, -30))`, clear of Devon and on
ground the body fits. Verified: `eileen 14 / rita 50 / devon 93`,
`AFTER E soup_done 60` with Eileen's own line, `eileen_run_test`
still fully green.
**Standing rule:** when seating anyone near anyone, print the sorted
distances of every NPC within ~140 px before believing the seat.

## F-01 — the soup pays outside the ledger — OPEN
**Class:** two money systems, one beat (the brief's "pays twice"
category, latent).
**Evidence:** SOUP NOT EXCUSES completes through a hand-written
`changeCash(20)` rather than a `cash-handled` receipt, while
RICKSHAW ROBBERY pays only receipts (asserted by
`tools/rickshaw_robbery_test.mjs`: "nothing else on the block pays
for this ride", "the payout is receipts in the ledger").
**Risk:** the soup's cash is invisible to `verifyChain()`, so a torn
or edited save cannot be detected through it, and a future feature
that folds receipts into a purse will double-count.
**Fix shape:** route the fare through the governor with
`source: 'mission:soup_courier'`, then assert exactly one
`cash-handled` receipt for that source across a reload. Do not change
the amount the player sees.

## Non-defects — do not chase
- `Merch Block initialization failed: Error: Merch data HTTP 404` in
  every headless boot: the fetch stub has no static server.
- The MOTUS pedicab being slower than the pedestrian riding it:
  authored ranking, see rides.md.
- `dist/`, `*.sig`, `.edge-v1-*` absent from the bundle inventory:
  the v5 exclusion rule, documented in the manifest.

## F-08 — the service worker precached 16 of the 98 modules — FIXED (DEPLOY-V20)

`client/sw.js` carried a hand-kept SHELL list from the Kimi baseline
while the module graph grew to 98, and the worker answers only SHELL
paths plus `assets/`. A returning browser that lost the network booted
the shell and then failed to link the graph — the exact mechanism
receipts/DEPLOY-V15.md names for the v14 black screen (`js/credits.js`
was still uncached). Fix: `tools/shell_manifest.mjs` walks the graph
from `index.html` and generates `client/js/shell-modules.js` (98
modules + itself); `sw.js` spreads it; `SW_CACHE.version` moved 9 → 10.
`tools/sw_guard_test.mjs` now asserts the worker imports the generated
list, that every module reachable from `index.html` is precached, and
that every precache path exists in `client/`. Proved both directions:
1046 checks pass on the fixed tree; with the spread removed the same
suite fails by name.

## F-09 — the installed art was uncacheable — FIXED (DEPLOY-V20)

The 2026-12 boards are `.webp`; `isCacheableAsset` and
`hasExpectedType` knew only png/svg/wav. Every board view was a cold
fetch and the Art Desk wall was text-only offline (its registry is
inline, so the labels read — the images did not). webp + jpg/jpeg joined
both gates, and sw_guard now enumerates the media extensions actually
present under `client/assets` and requires each to be cacheable and to
have a content-type branch. Negative-tested: removing `webp` fails the
suite by name.

## F-10 — nine gates could not run on this machine: baked roots — FIXED

`furniture, integration_closure, last_remainders, live_defects, port,
spawn_traffic, wave3_cast_stock, wave4_cast, wave4_census_determinism`
hard-coded `/home/hatch/workspace/skidzontheblock/client/` — a vendor
harness box. Every read missed, the stub fallbacks answered, and each
suite died on its first assertion. Repaired from outside the tree
(`skidz-rc-scratch/gate-sweep-v20/fix_gate_roots.py`) by deriving
`CLIENT_ROOT` from `import.meta.url`. Those reds were never evidence
about the game; they were evidence about the machine that wrote them.

## F-11 — the `file://` slice idiom is Windows-hostile — FIXED (10 files)

`path.slice(7)` turns `file:///C:/x` into `C:/x`, which then reads as
`C:\C:\Users\…`. Ten harnesses used it on their own module path. Now
`decodeURIComponent(path.replace(/^file:\/\/(\/[A-Za-z]:)?/, ''))`,
which also handles POSIX. Two siblings of the same bug in
`wave4_census_determinism_test`: `new URL(import.meta.url).pathname`
handed to a spawn as a `cwd`, and an absolute path used as a
dynamic-import specifier (Node reads the drive letter as a URL scheme).
`tools/chromium83_boot_test.mjs` needed the same lesson for `--import`,
which takes a specifier, not a Windows path.

## F-12 — the Rust determinism leg is a named GAP here — OPEN

`tools/rust/Cargo.toml:94` declares
`ref-https-transport = { path = "../../../organelles/crates/ref-https-transport" }`,
and that sibling workspace does not exist on this machine, so
`cargo build --release` cannot produce `build-corners` and the
byte-identity claim cannot be checked here.
`tools/zone_derivation_test.mjs` now exits **2** with the blocker named
instead of FAILing or passing: 2 means "this leg did not run", and no
manifest may quote a suite at 2 as green. Its other 40 checks pass.

## F-13 — `transit_live_test` is nondeterministic — OPEN

In the 2026-12-06 sweep it failed (14/16) where the identical suite run
in sequence passed (16/16). Suspect the world clock: `client/js/main.js`
reads `Date.now()` at boot (`createAccount(Date.now())`, and
`nightSeed` mixes `dayCycle.dayKey()` with `Date.now()`), so the
in-world hour — and with it traffic density — depends on wall time.
A headless acceptance gate that changes with the hour cannot be quoted
in a manifest. Not yet root-caused or pinned.
