# BUNDLE REFRESH v4 (Lane A, Wave 17, Unit 1)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
Fourth assembly of the WO-011 offline bundle (Wave 5:
receipts/WO-011-bundle-laneA.md; Wave 7: BUNDLE-REFRESH;
Wave 11: BUNDLE-REFRESH2; Wave 13: BUNDLE-REFRESH3)
against the current tree — since v3 the population pass
(Lane C W13: derived zones + casts map-wide), the store
(WO-201/WO-202, Lane B W9), the WO-203 episode framework
(Lane B W10), the map render culling (Lane A W15), the
credits-door closure + MERCH_DIALS (Lane C W14), and the
manual v2.3/v2.4 snapshots have landed. The playtest kit
tests dist/; dist/ was a full population-and-store era
behind the tree. NOT published: the itch page update
remains the principal's gate; nothing was uploaded.

## Built — dist/ reassembled at repo root

- Assembly: `rm -rf dist && cp -a client/. dist/` then
  `find dist -name '*.sig' -delete`. Full rebuild, same
  method as Waves 5/7/11/13.
- **Build-Id: `skidz-bundle-v4-1df41524bbdc`** — the
  identifier a facilitator records on the playtest
  findings log. Derivation, stated in
  dist/BUNDLE-MANIFEST.txt byte-exact: `skidz-bundle-v4-`
  + the first 12 hex of the inventory hash, where the
  inventory hash is sha256 over one `<path> <sha256>`
  line per content file (path relative to dist/, '/'
  separators, lines sorted by path, LF-joined, single
  trailing LF). Full inventory hash:
  1df41524bbdc937018ffefc51e21ac721159a0abed57b3bcf295916ec420f94b.
  (Note: re-deriving v3's hash from the intact v3 tree
  under this exact format does not reproduce v3's
  8ae4ec15… — v3's builder used some other byte detail
  the receipt words don't pin down. v4's format is
  stated exactly so any copy can be re-hashed and
  checked against it; that reproducibility is the
  point of the id.)
- Inventory verified by sha256 before and after: the
  old dist matched the v3 manifest's file count and
  bytes exactly (1,524 content files, 113,397,024
  bytes — the v3 bundle on disk was intact); the new
  dist/ file list and hashes are IDENTICAL to client/
  minus .sig sidecars — **1,528 content files,
  113,673,749 bytes (+4 files, +276,725 bytes vs v3)**.

## Working-tree provenance (the snapshot rule)

Assembled from HEAD **12dddc2**. The only uncommitted
client content at assembly:
- `data/manual-index.json` — Lane D's in-flight manual
  v2.4 regeneration (modified; 87 sections at
  assembly). Its hash was observed stable across a
  20 s window before assembly and is identical in
  both trees after — no mid-assembly race this time
  (v3 needed a re-copy; v4 did not).
- `js/systems/zone-net.js` — Lane B's WO-301 zone
  netcode client (untracked, in flight). Carried as
  it stood, per the snapshot rule; it is Lane B's to
  commit and this bundle makes no claim about it
  beyond its presence in the copy.
No other client file was uncommitted at assembly.

## Inventory delta vs the v3 bundle

Computed by sha256 over both trees before reassembly.

ADDED (4):
- js/systems/store-catalog.js, js/systems/store.js —
  WO-201 catalog + WO-202 store client (Lane B W9).
- js/systems/episodes.js — WO-203 episode framework
  (Lane B W10).
- js/systems/zone-net.js — WO-301 client (Lane B,
  in flight, see provenance).

CHANGED (7):
- data/corners.json, js/v1-corners.js, js/npc.js —
  the population pass: the derived layer (74 zones +
  184-entry open-streets ledger) in the record, the
  derived runtime (DERIVED_ZONES / ALL_ZONES /
  zoneAtAll), casts map-wide (Lane C W13).
- js/map.js — map render culling (Lane A W15).
- js/credits.js, js/v1-merch.js — credits-door
  closure (13 registries wired) + MERCH_DIALS
  relocation (Lane C W14).
- data/manual-index.json — manual snapshots v2.3 +
  the in-flight v2.4 regeneration (Lane D).

REMOVED (0).

## Acceptance — tools/bundle_test.mjs, 63/63 PASS (two runs)

All 51 v3 checks pass unchanged — BOOT OK from the
bundle (240 frames), weather OFFLINE MODEL, transit
SIMULATED label, no outside reads, no 404s, curated
hauntings, Phase 1 systems behaviour, the set-piece
population smoke, and the U-025 offline chain composed
from the bundle's modules (governor rep 30 /
cashHandled 488).

Extended with 12 checks, all PASS:
- Presence: store.js, store-catalog.js, episodes.js
  exist in dist/.
- Data pin: the bundled corners.json carries the full
  zone record — 6 set pieces, 74 derived zones, 184
  open streets, every open-street entry carrying its
  reason.
- **Derived-zone smoke, from the bundle's own modules**
  (the brief's named extension — the v3 smoke covered
  set pieces only, so the derived layer was NOT
  covered and this section is new, not a re-pin):
  - The bundle's v1-corners.js loads the derived
    layer: 74 zones in Lane C's receipted kind census
    (bar 20, retail 17, anchored-retail 15, bench 9,
    service 8, doorway 5); ALL_ZONES = 80.
  - zoneAtAll resolves every derived zone at its own
    centroid — 74/74.
  - Casts dealt by the bundle's npc.js off bundle
    data: the thickest bar-frontage face (Powell St
    N, Cambie→Abbott, 44 places) deals 0 bodies at
    09:00 and 11 at 21:00, all of table types;
    service ground deals its morning queue and no
    regulars at 23:00; anchored-retail never deals a
    regular or a dealer at 0/8/14/21 (the NW-corner
    law, map-wide); cast density scales with member
    places (58-place retail face deals 12 at 14:00,
    the 3-place face deals 5).
- Store/episodes behaviour from the bundle: the
  catalog audits clean against the never-list (15
  launch SKUs); the sealed Gastown package verifies,
  episodeAccess refuses the unentitled with
  `episode-not-entitled` naming the store, opens for
  an owner, and the base box stays free.

Not emulated (unchanged from Waves 5/7/11/13): a real
browser's service-worker runtime; sw.js's in-browser
behaviour is U-018's acceptance, re-pinned by U-025's
offline chain against the client tree.

## Verification

- `node tools/bundle_test.mjs` → BUNDLE OK: 63/63 (×2).
- `node tools/boot_test.mjs` → BOOT OK (180 frames,
  zero throws) after reassembly.

## G4 manual section (draft, for the docs/manual owner)

§BUNDLE (addendum). The offline bundle is current
again, under a new hull number. How: dist/ is a byte
copy of the whole client tree, hash-verified against
it, stamped with a build id derived from its own
inventory hash under a derivation stated byte-exact
in the manifest; the bundle test now proves the
post-population game from inside the bundle — the
derived map deals its casts by the same row law as
the corner, the store catalog audits clean, and
Gastown's gate refuses and opens from bundle modules
alone, with the network dead. Why: the playtest kit
judges a stranger's session against the current game,
and the game a stranger meets now includes the rest
of the DTES — a bundle from before the population
pass would judge a city that no longer exists. ELI25:
the lifeboat got restocked with the whole city and a
new hull number stamped from its own cargo manifest,
so the next stranger tests this boat, not last
month's.

## Chance doctrine

No randomness touched. The bundle is a byte copy; the
derived-zone smoke deals from fixed zone/hour inputs —
the same inputs Lane C's suites pin.
