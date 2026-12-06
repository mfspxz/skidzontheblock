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

## F-12 — the Rust determinism leg — CLOSED (it was never a Linux problem)

`tools/rust/Cargo.toml:94` declares
`ref-https-transport = { path = "../../../organelles/crates/ref-https-transport" }`.
It read as "needs a Linux box" because the vendor harness ran on one.
It needed a clone. Two facts settled it, both probed rather than
recalled: `mfspxz/organelles` exists but is an **empty placeholder**,
and the crate lives in **`mfspxz/lucidota-organelles`** (`crates/ref-https-transport`
among 45 organelles). Cloning that repo to the directory name Cargo
expects satisfied the path dependency, and cargo 1.100.1 (MSVC) built it
natively in seconds:

- `tools/rust/target/release/build-corners.exe` — 415,744 bytes,
  SHA-256 `409151ad94c5b1d4…`
- `node tools/zone_derivation_test.mjs` → **42 checks, ALL PASS**,
  including "recompiling reproduces the shipped record byte for byte".

So the byte-identity claim in the manifest is now proven on this host,
not assumed. The exit-2 convention introduced for this gap stays: it is
how a suite says "this leg did not run", and the next real dependency
will need it. Nothing here required WSL, an LXC, or a hypervisor —
which is worth recording, because the alternative was provisioned and
ranked before it was declined (F-14).

## F-13 — `transit_live_test` is nondeterministic — OPEN

In the 2026-12-06 sweep it failed (14/16) where the identical suite run
in sequence passed (16/16). Suspect the world clock: `client/js/main.js`
reads `Date.now()` at boot (`createAccount(Date.now())`, and
`nightSeed` mixes `dayCycle.dayKey()` with `Date.now()`), so the
in-world hour — and with it traffic density — depends on wall time.
A headless acceptance gate that changes with the hour cannot be quoted
in a manifest. Not yet root-caused or pinned.

## F-14 — tooling gaps are now declared, probed, and carried in the manifest — FIXED (DEPLOY-V20)

The failure mode this repo actually hit was not a missing feature; it
was a **silent** missing dependency. Nine gates read a Linux path that
only existed on the box that wrote them (F-10), the Rust leg needed a
sibling clone (F-12), and the browser lanes point at caches that were
never installed — and each of those arrived as a FAIL line or a missing
row in a manifest. A gap that is not named is indistinguishable from a
defect in both directions, so both get fixed in the same place.

`node tools/tooling_status.mjs` is now the single ledger of every
dependency outside this repo: it probes each one live (`where.exe` for
PATH tools, `existsSync` + a real `--version`/`version` call for the
rest — nothing is trusted from a note, including notes this session
wrote), and prints for each the lane that degrades without it, the
consequence, the repair, and the exact path probed. 13 rows:
organelles-workspace, build-corners-binary, rust-toolchain, node,
tmp-dir, rclone, graphify, playwright-chromium, linux-guest,
chromium-83, shell-modules-fresh, bundle-frozen, and
tooling-status-selftest — the last one exists because a probe whose
expression can never go false is worse than no probe: it greps
`client/js/config.js` and `dist/js/config.js` for the BUILD_ID
declarations that `bundle-frozen` depends on.

**Wired in, not documented.** `tools/freeze.mjs` runs the ledger at
assembly and writes its output into `dist/BUNDLE-MANIFEST.txt` under
`Tooling at assembly`, beside the `Gate:` line that quotes the suites.
A manifest copied off this machine therefore carries which legs were
real on the host that froze it. Two-pass write because the ledger reads
`dist/`: probing mid-rebuild reported "GAP bundle-frozen — nothing is
frozen" about the freeze currently running. The inventory excludes the
manifest, so the Build-Id cannot move between passes — re-verified:
`skidz-bundle-v20-d54b7f42fd` before and after.

### Closed by this unit

- **rclone** — v1.76.0, installed at `skidz-rc-scratch/bin/rclone.exe`
  (83,641 KiB, SHA-256 `8b4fd2737ade4e70c057ef4a49deb7cffe94b0fb9d75
  87c189d149823f21a1dc`, MD5 `875449ffc0262489d82f0af308f4b213` checked
  against downloads.rclone.org/MD5SUMS). The existing
  `%APPDATA%/rclone/rclone.conf` (655 B) carries the remotes, so the
  Drive corpus is reachable now; nothing was substituted for it while it
  was not.
- **Playwright Chromium** — `chromium-1255`, `chromium_headless_shell-1255`,
  `ffmpeg-1013`, `winldd-1007` in the ms-playwright cache. This is the
  embodied lane (`tools/playtest/`, `transition.mjs`) and the lane that
  produces screenshots from actual play, which the brief requires and
  the headless layer cannot stand in for.

### Linux guests: considered, ranked, declined — for now

The ask was WSL, or h9, or LXC. Measured on this host: `wsl.exe` is
present at Default Version 2 with **no distro installed** (the install
was cancelled mid-flight); `docker`, `podman`, `zig`, `qemu`, and `h9`
are all absent; no `ms-playwright` cache existed then and no pinned
Chromium 83 exists now.

- **h9** is the right instrument for sandboxing a single static ELF
  tool or a Plan 9 pipeline, and the wrong one for hosting a compiler:
  its Windows engine (WHP) is draft, so `--engine auto` lands on
  `hcpu`, h9's own emulator — documented as "fine for tools, painful
  for compilers" — and it needs Zig 0.17 plus `zig build mkroot`
  (~250 MB, via qemu) before there is a `cargo` to run. Building h9 to
  build Rust would be slower than the thing it replaces.
- **LXC** is not an install: it wants a Linux kernel, so on this machine
  it means a VM first, and a VM to host a toolchain that already runs
  natively is ceremony, not capability.
- **WSL2** is the cheapest real option if a genuinely Linux-only lane
  appears (platform already at v2; `wsl --install -d Debian`), and the
  lanes that looked Linux-shaped turned out not to be: F-10 was baked
  strings in gates, F-12 was a missing clone.

`linux-guest` stays in the ledger as an optional row, so the next
candidate is decided against a probe instead of a preference.

### Still open after this unit

- `chromium-83` — no pinned oldest-supported Chromium, so that replay
  leg of the brief is GAP (row exists; set `SKIDZ_CHROMIUM_83`).
- `transit_live` nondeterminism (F-13) and the rickshaw ride leg (F-07):
  both are game defects, not tooling, and neither is masked by this
  ledger — they still show as red.
