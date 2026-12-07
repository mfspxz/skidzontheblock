# SUITE-INTEGRITY — the 327-suite sweep, made honest on a second host

Date 2026-12-06. Tree: HEAD `4eb3d1a` + the working tree of this pass.
Host: Windows 10.0.26300 x64, Node v26.13.1. The suites were authored on a
Linux host, which is the whole story below.
Tool: `node tools/run_all_tests.mjs` (new in this pass — the repo had 327
suites and no way to run them all, so every "the suite is green" claim was
unreproducible by construction).

## Program-recorded numbers

`tools/run_all_tests.mjs` spawns every `tools/*_test.mjs` sequentially from
the repo root, writes each suite's full output to
`.suite-verify/suite-logs/<test>.log`, and journals
`{ts, test, exit, signal, verdict, ms, bytes, live, tail}` per suite to
`.suite-verify/suite-journal.jsonl`. Verdicts follow the ledger contract:
`exit 0 = PASS, 1 = FAIL, 2 = DEPENDENCY ABSENT, anything else = CRASH`. A
crash is never folded into FAIL — a suite that dies on import proves nothing
about the code it claims to test.

| sweep | started (UTC) | finished | total | PASS | FAIL | DEP-ABSENT | CRASH |
|---|---|---|---|---|---|---|---|
| 1 — before this pass | 2026-12-06T22:57:59Z | 23:04:25Z | 327 | 292 | 35 | 0 | 0 |
| 3 — after this pass | 2026-12-06T23:21:02Z | 23:27:45Z | 327 | **306** | **19** | **2** | **0** |

Sweep 2 (23:16:56Z → 23:23:20Z, the portability + import fixes only, before
the exit-2 conversions) recorded 306/21/0/0 and is kept as the intermediate
measurement.

Sixteen suites moved off FAIL: fourteen to PASS, two to DEPENDENCY ABSENT.

## Were those failures mine? The A/B says no

The 35 sweep-1 failures were re-run against a **clean detached worktree at
HEAD `4eb3d1a`** (`git worktree add`, no working-tree changes at all):

- 34 of the 35 exit 1 at clean HEAD on this host.
- 1 (`dialogue_loop_test`) exits 0 at clean HEAD — it was red only in the
  dirty tree, and it is green again (see class C).

So the tree this pass inherited was **not** worse than HEAD. HEAD itself is
34-suites-red on a Windows host. That is the finding, and it is fixable.

## Defect classes and what was changed

**A — import-time crash taken down by the product, not the stub (9 suites).**
`client/js/map.js` dealt a canvas texture pattern at module scope with no
guard. `lighting_test.mjs` (and eight siblings) stub a context that throws
`no boot ctx in this suite` on purpose; the module then died at import, so
the suite proved nothing. The pattern deal is now wrapped: a host with no
usable 2D context falls to the documented flat fill instead of taking the
module down (`texturePattern`, client/js/map.js). Revived: appearance,
dealing, dealing_crime, dealing_supply, dialogue_ui, lighting,
renderer_depth, weed_supply, panel_phone_fit. Each was confirmed passing
with its own recorded output, not by the guard alone.

**B — the authoring host's absolute root burned into suites (5 suites).**
Ten suites resolved inputs against a hardcoded `/home/hatch/...` path or a
POSIX-only `file://` strip (`path.slice(7)`), which on Windows yields
`/C:/…` and a `readFile` of a nonsense path. Fixed by deriving the repo root
from the module's own URL (`fileURLToPath(new URL('..', import.meta.url))`)
and by converting `file://` URLs with `fileURLToPath`, keeping fs paths and
import URLs distinct:

- `REPO_ROOT` derivation: furniture, integration_closure, last_remainders,
  live_defects, port, spawn_traffic, wave3_cast_stock, wave4_cast
- `file://` strip → `fileURLToPath`: those plus journal_open
- `new URL(import.meta.url).pathname` → `fileURLToPath`: wave4_census_determinism

**C — an assertion that matched prose instead of code (1 suite).**
`dialogue_loop_test` greps `v1-entities.js` for `Math.random`. The other
lane's in-flight edit put the phrase in a sentence; the assertion then
failed on *comment*. The suite now strips block comments and whole-line
`//` comments before matching, which is the assertion it always meant to
make. It passes 25/25. (Leaving the comment as it was: comments are prose,
and a test should not be able to be broken by prose.)

**D — missing inputs reported as failures (2 suites → exit 2).**
The ledger contract says an absent dependency exits 2, never a silent FAIL
and never a pass:

- `bundle_test.mjs` asserts against `dist/`, which is not in git. It now
  names the missing path, says how to make it, and exits 2.
- `credits_test.mjs` verifies the credits wall against the
  `proof-ledger/signatures/manifest.jsonl` corpus, a sibling corpus outside
  this repo. With no ledger on the host the section has no inputs, so it is
  skipped and the suite exits 2; a later assertion failure still overrides
  the code with 1, which is the correct priority.

**E — `core.autocrlf` fragility (found, measured, partly fixed).**
This host checks text out with CRLF (`core.autocrlf=true`); the index is LF.
Measured: HEAD blob of `client/data/manual-index.json` has 0 CR bytes, its
worktree copy 1,621; `docs/manual/SKIDZ-MANUAL.md` 0 vs 6,933. Suites and
generators that compare bytes or match `'\n'` sequences therefore disagree
with the authoring host through no fault of the product:

- `dial_sheet_test`'s snapshot regex asks for `` ```json\n `` and never
  matches a CRLF sheet, so it reads "no snapshot block" and reports
  `snapshot=0 tree=68`.
- `tip_test` finds the end of `computeTipCents` with
  `code.indexOf('\n}\n')`, gets −1 on CRLF, slices to the end of the file,
  and reports `rng` inside the function.
- `manuals_test` compares the generator's LF output byte-for-byte with the
  CRLF worktree copy, and hashes the CRLF manual against a sha256 cut from
  LF. All three failures reproduce identically at clean HEAD.

Fixed in this commit by reading at the repository's LF bytes: `tip_test`
goes green outright (24/24), `dial_sheet_test`'s snapshot block now parses
(67 keys read where it read 0; 136/141 checks became 204/208, the rest being
the genuine unsheeted `PERCY_WIRE_DIALS`), and `manuals_test` keeps failing
its three byte/hash checks — which is now demonstrably real drift, not line
endings, and is listed as such below. Not fixed by adding `.gitattributes`:
declaring `eol=lf` would mark every CRLF worktree file modified mid-flight
for the lanes working in this tree, which is a bigger blast radius than a
test deserves. Recorded instead as an operator decision: adopt
`.gitattributes` plus `git add --renormalize .` at a moment when no lane is
working here.

## The 549 host-path strings that were NOT touched

`grep -rc "/home/hatch"` over the tree: 13 files, 549 occurrences. Ten of
them are **records**, not code — asset manifests, `receipts/wo34/proof.json`,
the four `tools/playtest/runs/*/runs-index.json`, and the two Rust port
notes. Those strings describe where a run happened; rewriting them would
falsify provenance. The two `tools/python-legacy/*.py` occurrences are the
Python round's own recorded paths and are left under the Python-first rule.
Only executable suite inputs were made portable.

## What still fails after sweep 3 — the honest list

These were real assertion failures at sweep 3, not host artifacts, and each
belongs to a lane, not to this pass. Two of them (tip, and the snapshot half
of dial_sheet) were then shown to be class-E line endings and closed by the
reads above; the rest stay red. Named from the recorded logs:

| suite | the failing claim, in short |
|---|---|
| dial_sheet | `PERCY_WIRE_DIALS` (committed in `client/js/systems/percyphon-wire.js`) reached the tree unsheeted and undoored; the designed bell is red until the sheet + door + counts move 66 → 67 |
| furniture | anchors: 326/373 stand, 22 items inside footprints, park shelters 23/26 |
| integration_closure | the witness act never produces an `actId`, so the report does not land on the governor; the fairy phone mission never starts |
| live_defects | 1 of 5 cruising cybertrucks is off its dealt lane (`traffic-119`) |
| manuals | the committed `manual-index.json` is stale against the shipped manual — proven after reading both at LF, so it is content drift, not line endings |
| map_render | three goldens (`main-hastings`, `cambie-cordova`, `pigeon-park-close`) still encode the pre-`SLICE_WEST` frame; identical failure output at clean HEAD |
| npc_routines | default spawner deals 5 bodies where the U-028 cast is 4 |
| npc_spawn | merch-blanket and Native-Block stands at 14:00 |
| offline_chain | U-024 install precache does not reach the config-stamped cache (1/20) |
| population | the spawner does not stand the derived zone's dealt cast (31 bodies) |
| save_schema | the v1 position does not convert onto the life-size Hastings band (1/30) |
| sw_cache | install precache + activate eviction (2 checks) |
| tip | class E, then a genuine look at `computeTipCents` |
| transit_live | live-tagged: the rider does not end at stop B; the network leg worked, the assertion did not |
| washrooms | `underground-victory-square` is not solid (no footprint, no water) |
| wave3_cast_stock | cast stands outside witness range; WO-10 corner sees nothing; bench dealer outside a grandmother's sight |
| wo106_walls | the committed surface registry has drifted from `data/world.json`, which is itself retired |
| wo34_art | 748/750: the `dctrl-328-w-hastings.png` 2x card and the "exactly two storefront cards" count |
| zone_derivation | the corner compiler does not run from the committed anchors |

## What this pass did not claim

No suite was edited to make it agree with the product except in classes B,
C and E, where the edit is the suite's own input resolution or prose
handling — each of those is proven by the suite then passing its real
assertions. The 19 above stay red in this tree; nothing here calls that
"all green".

## Sweeps 4 and 5 — the record as the build ships

Two more full 327-suite sweeps were run after the table above was written,
both journals kept:

| sweep | started (UTC) | finished | total | PASS | FAIL | DEP-ABSENT | CRASH |
|---|---|---|---|---|---|---|---|
| 4 — mid-pass | 2026-12-06T23:48:50Z | 2026-12-07T00:42:24Z | 327 | 308 | 16 | 3 | 0 |
| 5 — ship record | 2026-12-07T02:59:45Z | 2026-12-07T03:08:38Z | 327 | **311** | **13** | **3** | **0** |

Between them, three of sweep 4's failures went green: `manuals` and
`wo106_walls` by `1b1a5b7` (the class-E reads plus the re-cut manual
snapshot), and `live_defects` — which this pass did **not** close. It fails
in sweep 4's tree, passes at clean HEAD, and passes now; the red row in
sweep 4 came from an intermediate in-flight state of another lane's
uncommitted edit to the entity layer. Recorded so no one reads a borrowed
green as this pass's work.

Sweep 3's list of 19 is therefore superseded: `dial_sheet`, `tip`,
`manuals`, `wo106_walls`, `live_defects` are out, leaving 13 real failures.
The DEP-ABSENT column grew 2 → 3 when `4b4801e` made `zone_derivation`
report an unbuilt compiler as a gap instead of a defect; `bundle` and
`credits` were already in that column at sweep 3 (class D).

## Were sweep 5's 16 caused by this pass? No — re-attributed at clean HEAD

All 16 were re-run in a detached worktree at `9bd11eb` (no uncommitted
edits) with `compare-at-head.mjs`, which spawns each suite twice — once in
the working tree, once in the worktree — and prints the verdicts side by
side. **Zero verdict flips**: every one of the 13 FAILs and 3 DEP-ABSENTs
reproduces identically at clean HEAD. So none of them arrived with the
commits in this range, and none is caused by the other lane's in-flight
bus-scale edits either. Named from the recorded logs, with the failing
assertion quoted:

| suite | the failing claim, as the log states it |
|---|---|
| furniture | §B anchors standing 326/373; §C 22 items inside footprints (of 1,079); §D park shelters 23/26 |
| integration_closure | the witness never produces an `actId` (attempts=60, actId=null), so no report travels and none lands; the fairy phone mission never starts |
| map_render | three goldens diverge from the live op sequence (`main-hastings` at op 22, `cambie-cordova` at 70, `pigeon-park-close` at 38) — they still encode the pre-`SLICE_WEST` frame |
| npc_routines | default spawner with routines off deals 5 bodies where the U-028 cast is 4 (260 checks, 1 failure) |
| npc_spawn | merch blanket at 14:00 (3 vendors, 3 regulars) and Native Block at 14:00 (2 outreach workers) |
| offline_chain | U-024: install does not precache the shell into the config-stamped cache (1/20) |
| population | the spawner does not stand the derived zone's dealt cast (`powell-street_s_abbott-street-carrall-street`: 31 bodies) |
| save_schema | the v1 position does not convert onto the life-size Hastings band (1/30) |
| sw_cache | install precache + activate eviction (2 checks) |
| transit_live | live-tagged: the rider does not end at stop B; the leg itself ran ("FINDING: none — no post-alight hit observed this run") |
| washrooms | `underground-victory-square` is not solid — no footprint, no water (262 checks, 1 failure) |
| wave3_cast_stock | C1 cast outside witness range of the serve point; C5 the WO-10 corner sees nothing at the emptied-stall hour; E3 bench dealer outside a grandmother's sight |
| wo34_art | 748/750: `dctrl-328-w-hastings.png` has no 2x card, and the storefront-card count is not the asserted exactly-two |
| bundle | DEP-ABSENT: no bundle at `dist/js/main.js`; `dist/` is not in git, so assemble it first |
| credits | DEP-ABSENT: 74 checks, all run checks pass; the proof-ledger corpus is absent, so the wall-vs-signature leg is skipped |
| zone_derivation | DEP-ABSENT: 40 checks, all run checks pass; the Rust corner compiler is not built on this host, so the determinism leg is skipped |

The three DEP-ABSENT rows are the ledger contract working as designed: a
missing input is named, the repair is stated, and the suite exits 2 — never
a silent FAIL, never a pass. `credits` and `zone_derivation` still run and
pass every leg their inputs allow.
