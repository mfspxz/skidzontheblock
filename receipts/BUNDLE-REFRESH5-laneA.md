# BUNDLE REFRESH v5 (Lane A, Wave 23, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Fifth assembly of the WO-011 offline bundle (Waves 5/7/11/13/17:
receipts/WO-011-bundle-laneA.md, BUNDLE-REFRESH, BUNDLE-REFRESH2,
BUNDLE-REFRESH3, BUNDLE-REFRESH4) — the first bundle of the
INTEGRATED game: Integration Streams 1+2 and micro-streams S3/S4
wired into the shipped loop, Phase 4 federation, the dialogue
arc, rides. This is the principal's tonight build. NOT uploaded:
the itch upload remains the principal's browser step (Turnstile
gate); Unit 2 packages the zip from this tree.

## Built — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/`, then
  `find dist -name '*.sig' -delete`, then the v5 exclusion
  (below): `rm -rf dist/.edge-v1-*`. Full rebuild, the
  established copy method plus the exclusion rule.
- **Build-Id: `skidz-bundle-v5-0ef791dc614e`**. Derivation,
  stated in dist/BUNDLE-MANIFEST.txt byte-exact: `skidz-bundle-v5-`
  + the first 12 hex of the inventory hash, where the inventory
  hash is sha256 over one `<path> <sha256>` line per content
  file (path relative to dist/, '/' separators, lines sorted
  by path, LF-joined, single trailing LF; BUNDLE-MANIFEST.txt,
  *.sig, and the excluded profile paths are not content files).
  Full inventory hash:
  0ef791dc614e4243970e75be8bbf8f4613983a90827160dc45fda5392bb9109b.
- **229 content files, 47,189,949 bytes** (+ this manifest:
  230 files on disk). Inventory verified: dist/ is
  byte-identical (sha256) to client/ minus *.sig sidecars
  minus the excluded profile directories.

## Assembly hygiene (the brief's HEAD rule)

`git status` was checked before assembly. client/ carried NO
uncommitted changes — the only working-tree modifications were
tools/rust/* (Cargo.lock, Cargo.toml, src/bin/fetch-sro.rs) and
an untracked operator-kit/__pycache__/, neither of which is a
bundle input. The bundle was therefore assembled normally from
the tree, which equals committed HEAD content for client/.
Assembled from HEAD **40a86e256816e67473edca913e00b2ce0265579b**
(Lane D W21 U2 on top of manual v3.0 + DOOR5 + S4's receipt).

## THE EXCLUSION — Edge browser profiles in the bundle inputs

Caught by the play-host lane, ordered excluded by the
coordinator mid-wave. WHERE THEY LIVE, for the permanent
removal the coordinator routes separately: **at the root of
client/ itself** — the bundle's source tree:

- client/.edge-v1-spawn
- client/.edge-v1-test
- client/.edge-v1-test-audio
- client/.edge-v1-test-final
- client/.edge-v1-test-final-2

Each is a full Microsoft Edge browser profile (verified on
disk: Default/History, Default/Login Data, Default/Network/
Cookies, caches). Together: **1,303 files, 66,776,647 bytes**
— test-harness working state from the v1 era, not game
content. A second copy of the same five profiles exists under
incoming/v1-extract/east-van-web/ (NOT a bundle input).
Per the wave order I did NOT delete them from client/ —
exclusion from the bundle and the zip is this wave's job;
removal from the source tree is routed separately. They were
present in every on-disk bundle v1–v4 (the v4 receipt's counts
included them); no bundle was ever published and the stale
itch zip was never uploaded. A first v5 assembly in this wave
included them (1,532 files / 113,966,596 bytes) and was
discarded and rebuilt under the exclusion before any test or
package step consumed it. Post-exclusion counts (229 files /
47,189,949 bytes) sit at the play-host lane's clean-payload
scale (~226 files / ~46.9 MB — the small delta is root helper
files and counting rules), nowhere near the ~1,500-file
failure signature.

## Grep proofs INSIDE the bundle (dist/)

- `depotPayout(grossCents)` present at the jobs call site:
  dist/js/jobs.js:452 — `const split = depotPayout(grossCents);`
- `depotPayoutPlaceholder(` absent at the call site: zero
  invocations anywhere in dist/js/; the only remaining
  occurrences are the export definition itself (jobs.js:134,
  retained per Stream 1's brief scope) and comments naming it.
- `Math.min(10, state.cash)` ABSENT from dist/js/v1.js — the
  silent-$10 death skim (Session Zero F4) is not in this build.
- `go and meet yourself` present in dist/js/main.js (the F5
  stain pointer: "Your stain waits at (x, y) — go and meet
  yourself.").
- `find dist -name '.edge-v1-*'` → 0.

## Acceptance

- `node tools/bundle_test.mjs` → **BUNDLE OK: 63/63** — BOOT
  OK from the bundle, weather OFFLINE MODEL, transit SIMULATED
  label, the U-025 offline chain composed from bundle modules,
  population + derived-zone smokes from the bundle, store/
  episodes behaviour from the bundle. TWO assertions were
  superseded in place in tools/bundle_test.mjs, commented with
  the supersession (the factory's established pattern — cf.
  Lane C's U-039/U-044 in-place supersessions):
  (1) npc-routines identity count 3 → 4 — Eli (eli_2018, U-037)
    is the fourth identity record; the pre-update run failed
    this check reading "4 identities, 1 bar crowd(s)" against
    the pin of 3, on a bundle byte-identical to client/;
  (2) the labelled-external-host set gains
    skidz-governor.cutecity.workers.dev — Integration Stream 1
    boots the WO-102 sync client in the loop, so the governor
    is attempted at boot and degrades to its labelled
    local-only path like the other two; the invariant (no
    UNLABELLED host) is unchanged, and the check still fails
    on any host outside the named set.
  Both pre-update failures were stale expectations over a
  faithful bundle, not bundle defects; both are named here so
  the gate's history stays honest.
- `node tools/integration_acceptance.mjs` against this tree →
  **INTEGRATION ACCEPTANCE: 10/10 items PASS** — (a)
  entities_update 12/12, (b) stale_traffic 10/10, (c)
  full_life 46/46, (d) full_life_live 119/119, (e) boot OK,
  (f1) night rollover + dawn settlement, (f2) HUD shown ==
  governor fold, (f3) death cash delta fully receipted,
  unexplained 0¢, (f4) stain pointer drawn ("go and meet
  yourself"), (g) perf_composed within the 16.7 ms frame
  budget (dry 2.468 ms at harness load 10.15; the PERF5
  baseline delta is load, reported by the pack itself).
- `node tools/boot_test.mjs` → BOOT OK at wave end.

## G4 manual section (draft, for the docs/manual owner)

§BUNDLE (addendum). The bundle is the integrated game now.
How: dist/ is a hash-verified copy of the client tree under
two exclusion rules — no signature sidecars, and no browser
profiles: five full Edge profiles that had been sitting in
the source tree's root, 1,303 files of browsing history and
login stores, are named in the manifest and left out; the
build id is stamped from the cleaned inventory's own hash.
Why: a bundle is the game a stranger meets — everything in
it should be the game, and a player's browser profile is not
the game, whoever's machine it was captured on. ELI25: the
suitcase got packed for the trip and somebody's whole filing
cabinet was in it; v5 is the first packing list that names
the cabinet, leaves it behind, and stamps the case with a
number computed from what is actually inside.

## Chance doctrine

No randomness touched. The bundle is a byte copy under the
stated exclusions; every smoke deals from fixed inputs.
