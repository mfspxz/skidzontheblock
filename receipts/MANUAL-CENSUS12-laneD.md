# Receipt — MANUAL v2.5 FOLD-IN (Lane D, Wave 16, Unit 1)

Status: DONE — census folded, snapshot regenerated in
the same commit, committed, signed.

## Census

Fresh census at wave-start HEAD `10370c6`: **115
committed receipts, every one accounted for** — the
109 of the v2.4 census (receipts/MANUAL-CENSUS11-
laneD.md) and six more, every one added since
`533635a`:

- **MANUAL-CENSUS11** (Lane D, Wave 15, Unit 2) —
  embodied in Part V's intro notes per the standing
  precedent.
- **CREDITS-DOOR** (Lane C, Wave 14, Unit 1) →
  **§THE DOOR**, transcribed from its G4 draft and
  re-cut into Law of Root shape in this pass (the
  draft carries no Root markers; the v2.0–v2.2
  fold-in precedent), fact preservation checked
  programmatically (below).
- **MERCH-DIALS** (Lane C, Wave 14, Unit 2) →
  **§MERCH DIALS**, likewise transcribed and re-cut
  in this pass, fact preservation checked (below).
- **DOOR2** (Lane C, Wave 15, Unit 1) → the marked
  consolidation addendum under §THE DOOR, written by
  Lane D in this pass — the receipt drafted no
  section; it is the follow-through that wires the
  EPISODE_DIALS registry the door fix named and
  leaves the door's missing list at exactly one
  name (ZONE_DIALS, uncommitted).
- **BUNDLE-REFRESH4** (Lane A, Wave 17, Unit 1) →
  the §BUNDLE addendum its G4 draft directed,
  transcribed verbatim (verified programmatically,
  below). Bundle v4: build id
  `skidz-bundle-v4-1df41524bbdc`, 1,528 content
  files, bundle_test 63/63.
- **REGRESSION-REFRESH2** (Lane D, Wave 15, Unit 1)
  — accounted in GAPS without a section: a
  test-harness receipt of the WO-X03 class, per the
  REGRESSION-REFRESH precedent; its standing result
  (manifest at 68 suites; full gate 65/68 suites
  green, 3,445/3,456 checks; the three reds named)
  is recorded in the GAPS entry this pass closes.

**Not landed at census, named as the tail, not
chased:** Lane B's WO-301 (no committed receipt; its
code and tests stand uncommitted in the tree —
backend/src/zone.js, client/js/systems/zone-net.js,
tools/wo301_zone_test.mjs, tools/wo301_live_smoke.mjs
untracked; backend/src/worker.js and
backend/wrangler.toml modified); Lane C's Wave 15
Unit 2 (U-039 — in flight, working-tree changes in
client/data/merch-block.json and
client/js/v1-economy.js, no receipt); Lane A's Wave
17 Unit 2 (the dial-sheet reconciliation — Lane A
W17U1's BUNDLE-REFRESH4 is in; no DIALS3 receipt at
census); the coordinator's integration pass; and
this wave's own Unit 2 (EXIT-SHEET-REVERIFY —
accounted in the new GAPS tail as a docs
deliverable, per the PHASE0-EXIT precedent; it lands
after this census by construction).

## The fold-ins

§THE DOOR and §MERCH DIALS are transcribed from
their receipts' G4 drafts and re-cut into the Law of
Root shape in this pass, on the v2.0–v2.2 precedent
(§THE PEOPLE / §FRIDAY NIGHT KIDS / §THE ASK class).
The DOOR2 addendum under §THE DOOR is a marked
consolidation addendum written by Lane D from that
receipt. The BUNDLE-REFRESH4 addendum under §BUNDLE
is a verbatim transcription of its receipt's draft,
on the v2.2 BUNDLE-REFRESH3 precedent. The Part V
TOC also gains the two sections (62 → 64 entries)
and entry 40's parenthetical now names all four
bundle-refresh addenda (it had lagged REFRESH3).

## Fact preservation — checked programmatically

Scripted token check (whitespace-normalized
substring, first clean run):

- §THE DOOR vs the CREDITS-DOOR draft: **22/22
  tokens KEPT** — posts the block's dials, sealed;
  re-posts within the hour; thirteen; day cycle;
  sync layer; the press; the walls; NPC casts; zone
  status feed; map renderer; the store;
  complete-looking and wasn't; aggregation, not
  origination; imports each registry from the module
  that owns it; object identity; snapshot seals what
  the systems actually run on; fourteenth registry;
  named in the receipt, wired when its module lands;
  if a module grows a registry, it joins the door;
  the reconciliation test is the bell that rings when
  one hasn't; 35 keys; credits_test 55/55.
- §THE DOOR addendum vs DOOR2's body: **9/9 tokens
  KEPT** — EPISODE_DIALS; `episodes`; 37 keys; 36
  static; credits_test 59/59; ZONE_DIALS;
  zone-net.js; `zoneNet`; named, not wired.
- §MERCH DIALS vs the MERCH-DIALS draft: **20/20
  tokens KEPT** — MERCH_DIALS; interactRangePx 72;
  sidewalkOffsetPx 16; maxSalesRecords 120;
  phaseStep 0.73; bobRatePerSec 2; browseNotifySec
  2.5; how close you must stand to trade; how far
  off the road edge a stall sets up; how many sales
  the sealed book remembers before its window
  slides; stagger and bob the stalls' labels; at the
  values the game shipped with; under the key
  `merch`; the door couldn't post them and a host
  couldn't turn them; proven a non-move; merch_zones
  48/48; blanket_pricing 37/37; economy_core 65/65;
  the sprite geometry is art, not tuning; the seal's
  hash constants, which are the algorithm, not a
  setting.
- §BUNDLE v4 addendum: **VERBATIM** — the manual
  block equals the receipt's G4 draft paragraph,
  whitespace-normalized.

## Verification

- Fact-preservation checks (scripted): 22/22 + 9/9 +
  20/20 tokens KEPT; bundle addendum verbatim.
- Snapshot regenerated in this same commit (drift
  rule, receipts/WO-108-laneD.md):
  client/data/manual-index.json, **89 sections**
  across 6 parts, source sha256 recorded in it. Part
  V layer census in the snapshot: **root 56 / inline
  16 / draft 2** (the drafts are §DIALS, the pointer
  by design, and the GAPS register itself).
- TOC-vs-headers check (inside manuals_test): Part V
  contents list = 64 entries; every entry resolves to
  a snapshot section — CONSISTENT.
- `node tools/manuals_test.mjs` — **360 checks, ALL
  PASS** (census assertions updated to v2.5 per the
  established method: TOC 64, v2.5 anchors, layer
  census 56 + 16, the two new sections' shapes).
- Parts I–IV untouched (manual diff hunks all at
  line 760 or later — Part V's intro notes onward).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only: v2.5
  intro note, TOC 62→64 entries + entry 40's
  parenthetical, §BUNDLE v4 addendum, §THE DOOR with
  the DOOR2 addendum, §MERCH DIALS, GAPS v2.4-tail
  closure + new tail + Structure v2.5 rider +
  Uncommitted-receipts update)
- client/data/manual-index.json (regenerated
  snapshot, same commit)
- tools/manuals_test.mjs (census assertions to v2.5)
- receipts/MANUAL-CENSUS12-laneD.md (this file)
