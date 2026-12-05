# BUNDLE REFRESH v2 (Lane A, Wave 11, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Second refresh of the WO-011 offline bundle (Wave 5 assembly:
receipts/WO-011-bundle-laneA.md; Wave 7 refresh:
receipts/BUNDLE-REFRESH-laneA.md) against the current tree —
the Phase 1 systems (WO-102/103/104/105/108), the WORLD
STATE block (U-019..U-025), and Lane C's zone arc have landed
since. NOT published: the itch page update remains the
principal's gate; nothing was uploaded anywhere.

## Built — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/` then
  `find dist -name '*.sig' -delete`. Full rebuild, same
  method as Waves 5/7.
- Inventory verified by sha256 before and after: the old
  dist matched the Wave 7 manifest exactly (1,515 content
  files, 112,964,240 bytes); the new dist/ file list and
  hashes are IDENTICAL to client/ minus .sig sidecars —
  1,522 content files, 113,252,456 bytes (+288,216 bytes
  vs Wave 7).
- dist/BUNDLE-MANIFEST.txt rewritten with the new
  provenance, counts, and delta pointer.
- dist/ is gitignored, so the bundle is an on-disk
  deliverable; this unit's commit carries the extended test
  and this receipt. The snapshot is of the working tree as
  it stood at assembly — including two in-flight lanes'
  working-tree content, named here so the provenance is
  exact: data/manual-index.json is Lane D wave 9's
  regenerated snapshot (parses; sectionCount 68) and
  data/corners.json is Lane C wave 10's zone-frame work.
  Same snapshot rule as Waves 5/7.

## Inventory delta vs the Wave 7 bundle

Computed by sha256 over both trees before reassembly.

ADDED (7):
- js/systems/notes.js, js/systems/notes-grammar.js —
  WO-104 notes (Lane B wave 6, commit 6d26d66).
- js/systems/papers.js — WO-105 papers + boxes
  (Lane B wave 6, commit fd43728).
- js/systems/manuals.js — WO-108 manuals in-world
  (Lane D wave 8, commit 23b53e3).
- js/systems/bus.js — U-021 event bus core
  (Lane A wave 9, commit b9b8695).
- data/manual-index.json — the WO-108 generated manual
  snapshot (Lane D; working-tree regeneration, see above).
- data/npc-routines.json — U-031 NPC identities + routines
  table (Lane C wave 9, commit 9039503).

CHANGED (12):
- js/systems/day.js — U-019/U-023: the 41-byte stub is now
  the real 7,182-byte day-cycle module (Lane A waves 8/10).
- js/weather.js, sw.js — U-020 offline weather fallback
  (Lane A wave 8, commit ffda71b).
- js/config.js — BUS_EVENTS + PLAYER_STATE_SCHEMA
  registries (U-021/U-022, Lane A wave 9).
- js/player.js — U-022 save contract schema
  (Lane A wave 9, commit 61d0cde).
- js/ui.js — U-030 zone UI plate (Lane C wave 8).
- js/npc.js — U-031 routines (Lane C wave 9).
- js/v1-corners.js, js/v1-native-block.js, js/v1-merch.js,
  data/corners.json — the zone arc: U-026..U-030 +
  U-029b merch zones + Lane C wave 10's in-flight
  zone-frame reconciliation (working tree).
- js/credits.js — the weather panel re-cut to weather.js's
  post-U-020 hash (Lane C wave 9, commit 5f01f5f).

REMOVED (0).

Already current from the Wave 7 bundle (unchanged):
js/systems/sync.js + haunting.js (WO-102/103),
data/hauntings-curated.json.

## Acceptance — tools/bundle_test.mjs, 40/40 PASS (two runs)

All 19 Wave 7 checks still pass unchanged — BOOT OK from
the bundle (240 frames), weather 'OFFLINE MODEL', transit
'SIMULATED TRANSIT — repeater: unreachable', no outside
reads, no 404s, curated hauntings load + sample offline.
(The attempt log now shows Open-Meteo attempted twice —
the booted client's client plus the fresh chain client
below; the no-host-beyond-the-two check still passes.)

Extended with 21 checks, all PASS:
- Presence: all 10 new system/data files exist in dist/.
- Data parses: manual-index.json (sectionCount 68),
  npc-routines.json (2 identities).
- Bundle manuals.js reads the bundled snapshot: all 68
  sections resolve by id; title search answers
  ("the books" → 2 hits).
- Bundle bus.js: a MOVEMENT emission delivers a frozen
  record, seq 1, to a subscriber, offline.
- Bundle notes.js composes a grammar-true note from the
  bundled lexicon ("Beware dealer" from opener+subject).
- Bundle papers.js: printQuote prices 2 pages at 9 from
  PRESS_DIALS (base 5 + 2/page); pageCap 8.
- The U-025 offline chain, composed from the BUNDLE's
  modules under the gate: a fresh bundle weather client
  lands on labelled OFFLINE MODEL; the bundle day cycle
  keeps Vancouver time at a scripted instant (04:00 on
  game day 2026-11-22) and carries weatherMode OFFLINE
  MODEL through its snapshot; a U-022 save written and
  loaded through the bundle's player.js round-trips
  deep-equal; WO-102 proposals through the bundle's sync
  client apply locally (governor rep 30 / cashHandled
  488) and queue offline — sync() reports
  { ok: false, code: 'offline' } with the outbox intact.
  Transit's labelled simulation remains asserted from
  the booted bundle above. No surface claims to be live.

One harness bug found and fixed en route, in the test only:
bundle_test already binds the game's Map module to the name
`Map`, so the chain section's storage map now uses
globalThis.Map explicitly (comment in the test). No product
code touched.

Not emulated (unchanged from Waves 5/7): a real browser's
service-worker runtime; sw.js's in-browser behaviour is
U-018's acceptance, re-pinned by U-025's offline chain
(offline_chain_test 20/20, Lane A wave 10) against the
client tree.

## Verification

- `node tools/bundle_test.mjs` → BUNDLE OK: 40/40 (×2 runs).
- `node tools/boot_test.mjs` → BOOT OK (180 frames, zero
  throws) after reassembly.

## G4 manual section (draft, for the docs/manual owner)

§BUNDLE (addendum). The offline bundle is current again.
How: dist/ is a byte copy of the whole client tree,
hash-verified against it, and the bundle test now proves
the new systems from inside the bundle — manuals resolve,
the bus emits, notes compose, papers quote, and the
offline chain (weather, clock, save, sync queue) runs
labelled with the network dead. Why: a bundle that lags
the tree ships yesterday's game to exactly the players
with no network to fix it. ELI25: the lifeboat gets the
same cargo as the ship, checked crate by crate, or it
isn't a lifeboat.

## Chance doctrine

No randomness touched. The bundle is a byte copy; the new
checks use fixed parts and a fixed scripted instant.
