# Receipt — MANUAL v2.4 FOLD-IN (Lane D, Wave 15, Unit 2)

Status: DONE — census folded, snapshot regenerated in
the same commit, the population tail carried since
v2.2 CLOSED, committed, signed.

## Census

Fresh census at wave-start HEAD `533635a`: **109
committed receipts, every one accounted for** — the
102 of the v2.3 census (receipts/MANUAL-CENSUS10-
laneD.md) and seven more, every one added since
`65431dd`:

- **MANUAL-CENSUS10** (Lane D, Wave 14, Unit 1) —
  embodied in Part V's intro notes per the standing
  precedent.
- **ZONE-DERIVATION** (Lane C, Wave 13, Unit 1) →
  **§THE REST OF THE BLOCK**, a consolidation section
  written in the Law of Root shape in this pass (the
  receipt drafted no section; below). The tail item
  the v2.2 and v2.3 censuses carried is CLOSED.
- **POPULATION** (Lane C, Wave 13, Unit 2) →
  **§THE CENSUS**, likewise written in the shape in
  this pass.
- **WO-203** (Lane B, Wave 10, Unit 1) → **§THE
  BRIDGE FARE**, transcribed verbatim from its G4
  draft — its layers inline, as drafted (verified
  programmatically, below).
- **PERF5** (Lane A, Wave 16, Unit 1) — drafted no
  section; rides as a marked consolidation addendum
  under §PERFORMANCE, written by Lane D, on the
  PERF2/PERF3/PERF4 precedent. Its facts: the
  composed play-state frame (real modules composed
  headlessly, Friday 23:00 on the merch blanket)
  costs best 1.241 ms dry / 1.770 ms rain-pinned —
  7–11% of the 16.7 ms budget at load ~25; the
  biggest composed surfaces are entities.update
  (0.31–0.51) and ui.draw with the plate fed live
  (0.31–0.33, inside its 2.00 budget); the number is
  the integration pass's BEFORE number, a floor with
  named exclusions, not the play-state run itself.
- **PLAYTEST-KIT2** (Lane D, Wave 14, Unit 2) —
  accounted in GAPS without a section: a docs
  deliverable whose documentation is the kit itself
  (docs/playtest-kit/, now at v2) and its receipt,
  per the PLAYTEST-KIT precedent.
- **PRESSKIT-TECH** (Lane A, Wave 16, Unit 2) —
  accounted in GAPS without a section: a docs
  deliverable whose documentation is the refreshed
  fact sheet (docs/press-kit/FACT-SHEET.md) and its
  receipt, per the PHASE0-EXIT precedent.

**Not landed at census, named as the tail, not
chased:** Lane B's WO-301 (no committed receipt at
census; at this writing its code still stands
uncommitted in the tree) and the coordinator's
integration pass. Lane C's Wave 14 pair stood
uncommitted at census and landed after it
(CREDITS-DOOR 61a645d, MERCH-DIALS 82b58fb) — named
in the new GAPS tail as landed-after-census, for the
next census. This wave's own Unit 1
(REGRESSION-REFRESH2) likewise landed after the
census point and is accounted in the new tail with
its standing gate result recorded. docs/
PHASE0-EXIT-STATUS.md is NOT touched by this unit:
no element's state verifiably changed since the
v2.3 update.

## The fold-ins

§THE REST OF THE BLOCK and §THE CENSUS are written
by Lane D from the receipts' facts, in the shape, on
the v1.3 precedent (the consolidation drafts written
in the shape: §ADAPTER, §GOVERNOR ONLINE, §BUNDLE,
§ART PASS). §THE BRIDGE FARE is a verbatim
transcription. The PERF5 addendum is Lane D–written
from its receipt, marked as such in place.

## Fact preservation — checked programmatically

- §THE BRIDGE FARE: the manual block equals the
  receipt's G4 draft paragraph, whitespace-normalized
  — VERBATIM.
- §THE REST OF THE BLOCK: **35/35 fact tokens KEPT**
  on the first clean run. Token set (drawn from the
  source receipt): 895 snapped places; 7 SRO
  positions; derived-anchors; 324 faces built; 74
  classified; bar-frontage 20; retail-frontage 17;
  anchored-retail 15; bench-ground 9; service-ground
  8; doorway-ground 5; 711 of 895; 79.4%; isolated
  48; below-minimum 40; no-cluster 60;
  dealt-but-outside 36; 384 px; 512 px; 1,024 px; Owl
  Drugs; the Astoria; Regent in carnegie_sw; Maple in
  nw_corner; Portland, Afton, Hazelwood, Orwell;
  byte-identical; starting "derived:"; Maple Tree
  Square; no park POIs; zoneAtAll; smallest-wins;
  openStreets; covered + open == 895;
  measure-derived-frame.mjs; never masquerade.
- §THE CENSUS: **26/26 fact tokens KEPT** on the
  first clean run. Token set: NPC_SPAWN_DIALS; never
  stands in that kind; morning queue; verbatim; one
  dealer fewer; memberCount; densityBands; floor(base
  × mult); ×1.5 at 5; ×2 at 10; ×2.5 at 18; 674
  checks; all 80 zones; 376 bodies at 08:00; 356 at
  14:00; 486 at 21:00; 264 at 00:30; 138; 27 night
  dealers; 7,909 bodies; zero wrong-kind;
  stay-open-anchor; no code forks; 0–23;
  service-ground 52; retail 157.

## Verification

- Fact-preservation checks (scripted): bridge fare
  verbatim; 35/35 + 26/26 tokens KEPT.
- Snapshot regenerated in this same commit (drift
  rule, receipts/WO-108-laneD.md):
  client/data/manual-index.json, **87 sections**
  across 6 parts, source sha256 recorded in it. Part
  V layer census in the snapshot: **root 54 / inline
  16 / draft 2** (the drafts are §DIALS, the pointer
  by design, and the GAPS register itself).
- TOC-vs-headers check (inside manuals_test): Part V
  contents list = 62 entries; every entry resolves to
  a snapshot section — CONSISTENT.
- `node tools/manuals_test.mjs` — **348 checks, ALL
  PASS** (census assertions updated to v2.4 per the
  established method: TOC 62, v2.4 anchors, layer
  census 54 + 16, the three new sections' shapes).
- `node tools/boot_test.mjs` — BOOT OK (180 frames,
  zero throws).
- Parts I–IV untouched (manual diff hunks all at
  line 735 or later — Part V's intro notes onward).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only: v2.4
  intro note, TOC 59→62 entries + the §PERFORMANCE
  addendum list, §PERFORMANCE PERF5 addendum, §THE
  REST OF THE BLOCK, §THE CENSUS, §THE BRIDGE FARE,
  GAPS closure + new tail + Structure v2.4 rider +
  Uncommitted-receipts update)
- client/data/manual-index.json (regenerated
  snapshot, same commit)
- tools/manuals_test.mjs (census assertions to v2.4)
- receipts/MANUAL-CENSUS11-laneD.md (this file)
