# BUNDLE REFRESH v3 (Lane A, Wave 13, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Third assembly of the WO-011 offline bundle (Wave 5:
receipts/WO-011-bundle-laneA.md; Wave 7: BUNDLE-REFRESH;
Wave 11: BUNDLE-REFRESH2) against the current tree — since
v2 the zone frame fix, the population arc (U-033/U-034/
U-035), the economy arc (U-036/U-038), the governor spend
transition, the walls + cognition clients, DIALS2, and the
manual v2.0 snapshot have landed. This unit discharges the
dependency named in docs/playtest-kit/FACILITATOR-RUN-
SHEET.md ("bundle refresh v3 for the post-Wave-10 tree is
Lane A's dispatch"). NOT published: the itch page update
remains the principal's gate; nothing was uploaded.

## Built — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/` then
  `find dist -name '*.sig' -delete`. Full rebuild, same
  method as Waves 5/7/11.
- **Build-Id: `skidz-bundle-v3-8ae4ec15a878`** — this is
  the identifier a facilitator records on the playtest
  findings log (run sheet: "Record the bundle build id
  actually used"). Derivation, stated in dist/BUNDLE-
  MANIFEST.txt: `skidz-bundle-v3-` + the first 12 hex of
  the inventory hash (sha256 over the sorted
  `path sha256` lines of every content file). Full
  inventory hash:
  8ae4ec15a8784a4f61cb0f7e035434cdf475103c914bbe06add2a4cf7c4bc4fb.
  Any copy of the bundle can be re-hashed and checked
  against it — a session on a different build id proves
  nothing about this one.
- Inventory verified by sha256 before and after: the old
  dist matched the v2 manifest exactly (1,522 content
  files, 113,252,456 bytes); the new dist/ file list and
  hashes are IDENTICAL to client/ minus .sig sidecars —
  **1,524 content files, 113,397,024 bytes (+2 files,
  +144,568 bytes vs v2)**.

## Assembly incident — named, resolved

The first post-assembly verification reported exactly ONE
differing file: data/manual-index.json. Lane D's Wave 12
manual fold-in regenerated that snapshot in the client
tree (76 → 79 sections) in the seconds between the `cp -a`
and the verification read. The client file was observed
stable (identical hash 20 s apart), re-copied once into
dist/, and the full inventory then verified IDENTICAL.
The bundle's manual snapshot is the 79-section v2.0+
fold-in state as it stood at final copy (14:55Z).

Working-tree provenance, exact as in prior waves (the
snapshot rule): js/systems/governor.js and
js/systems/sync.js carry Lane B Wave 8 Unit 2's
UNCOMMITTED diverged-chain work as it stood at assembly,
on top of the committed spend transition (f8d2513). No
other client file was uncommitted at assembly.

## Inventory delta vs the v2 bundle

Computed by sha256 over both trees before reassembly.

ADDED (2):
- js/systems/walls.js — WO-106 walls client (Lane B W7).
- js/systems/cognition.js — WO-107 cognition client
  (Lane B W7).

CHANGED (11):
- js/npc.js, data/npc-routines.json,
  data/dialogue-street.json — the population arc:
  U-033 bar crowds (Lamplighter record + uni-group),
  U-034 vendor cycles (Tina's record), U-035 weather
  overrides (Lane C waves 10–11).
- js/v1-economy.js, js/v1-merch.js,
  data/merch-block.json — U-036 economy core + merch
  registry, U-038 blanket pricing closure (Lane C W12).
- js/systems/governor.js, js/systems/papers.js — the
  governor spend transition + the papers pay() path
  (Lane B W8U1, commit f8d2513; governor.js also carries
  the in-flight divergence work, above).
- js/systems/sync.js — Lane B W8U2 divergence work
  (in flight, uncommitted at assembly).
- js/v1-corners.js — the zone-frame header correction
  (playable intersection 6983,2663; Lane C W11 fold-in).
  data/corners.json itself was already current in v2.
- data/manual-index.json — manual v2.0 snapshot
  (Lane D W11) + the W12 fold-in regeneration (79
  sections at final copy, see the incident note).

REMOVED (0).

## Acceptance — tools/bundle_test.mjs, 51/51 PASS (two runs)

All 40 v2 checks pass unchanged — BOOT OK from the bundle
(240 frames), weather OFFLINE MODEL, transit SIMULATED
label, no outside reads, no 404s, curated hauntings,
Phase 1 systems behaviour, and the U-025 offline chain
composed from the bundle's modules (weather → day clock →
U-022 save round-trip → WO-102 queue offline, governor
rep 30 / cashHandled 488).

Extended with 11 checks, all PASS:
- Presence: walls.js, cognition.js, data/merch-block.json
  exist in dist/.
- Data pin: the bundled npc-routines.json carries the
  full population table — 3 identities (dusty_2023,
  june_2019, tina_2010) + the lamplighter-friday crowd.
- **Population smoke, from the bundle's own npc.js +
  data** (the brief's new composition):
  - Friday 23:00 (weekday 5, minute 1380) deals the
    Lamplighter pair: 2 bodies, role student, at the
    Lamplighter Public House, leavesAtMinute 60.
  - Both kids carry the identical dialogue tag
    dialogue-street.json#uni-group, and the group
    resolves from bundle data (4 shared lines).
  - Tuesday 23:00 deals nobody.
  - Dry 14:00 baseline: Dusty dealt selling on
    merch_block_south, no weatherOverride marks.
  - Rain at 14:00 (bundle weather state { condition:
    'rain', raining: true }): Dusty's override is
    'huddle', from merch_block_south, destination
    benches_south; Tina's override is 'cover' and she
    stands at carnegie_sw.
  - Rain at 13:50: Tina's restocking stop is vacated —
    alleyVacated true on her override, and no body in
    the population holds a restocking stop.
  - Conservation: the rainy population is the dealt
    population, same identity set, same count (3 → 3) —
    bodies moved, none created or destroyed.

Not emulated (unchanged from Waves 5/7/11): a real
browser's service-worker runtime; sw.js's in-browser
behaviour is U-018's acceptance, re-pinned by U-025's
offline chain against the client tree.

## Verification

- `node tools/bundle_test.mjs` → BUNDLE OK: 51/51 (×2).
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after reassembly.

## G4 manual section (draft, for the docs/manual owner)

§BUNDLE (addendum). The offline bundle is current again,
and it now carries a name. How: dist/ is a byte copy of
the whole client tree, hash-verified against it, stamped
with a build id derived from its own inventory hash; the
bundle test proves the post-Wave-10 game from inside the
bundle — Friday's Lamplighter pair deals, rain at 14:00
moves the population by rule, and the offline chain runs
labelled with the network dead. Why: the playtest kit
judges a stranger's session against the current game, and
a bundle without an identity can't be judged at all —
the run sheet records the build id before the player
sits down. ELI25: the lifeboat gets a hull number stamped
from its own cargo manifest, checked crate by crate, so
nobody ever tests last week's boat by mistake.

## Chance doctrine

No randomness touched. The bundle is a byte copy; the
population smoke deals from fixed weekday/minute/weather
inputs — the same inputs the Lane C suites pin.
