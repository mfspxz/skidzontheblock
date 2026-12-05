# Receipt — MANUAL v2.2 CLOSE + EXIT SHEET UPDATE (Lane D, Wave 13, Unit 1)

Status: DONE — census folded, snapshot regenerated in the
same commit, exit sheet element 3 closed at bundle v3,
committed, signed.

## Census

Fresh census at wave-start HEAD `82f5db1`: **93 committed
receipts, every one accounted for** — the 88 of the v2.1
census (receipts/MANUAL-CENSUS8-laneD.md) and five more:

- **MANUAL-CENSUS8** (Lane D, Wave 12, Unit 1) — embodied
  in Part V's intro notes per the standing precedent.
- **U-038** (Lane C, Wave 12, Unit 2) → **§THE ASK**,
  transcribed from its G4 draft and re-cut in this pass
  (below).
- **BUNDLE-REFRESH3** (Lane A, Wave 13, Unit 1) → the
  **§BUNDLE addendum** its G4 draft directed, transcribed
  verbatim (the draft carries its How/Why/ELI25 inline).
- **PERF3** (Lane A, Wave 13, Unit 2) — drafted no
  section; rides as a marked consolidation addendum
  under §PERFORMANCE, written by Lane D, on the PERF2
  precedent. Its facts: best frame 1.820 ms = 11% of
  budget, nothing over budget in three runs at load ~23,
  map.draw share 87–99%, the ui.draw watch standing, the
  play-state run restated as the integration pass's debt.
- **PHASE0-EXIT** (Lane D, Wave 12, Unit 2) — accounted
  in GAPS without a section: a docs deliverable whose
  documentation is the sheet itself
  (docs/PHASE0-EXIT-STATUS.md) and its receipt; the
  sheet's state is maintained on the sheet.

**DIVERGENCE — named as the tail again, not chased.**
Lane B's Wave 8 Unit 2 (diverged-chain resolution) has
no committed receipt at this census. Its working-tree
state stood in the tree at census: uncommitted changes
in client/js/systems/governor.js, client/js/systems/
sync.js, backend/src/core.js, backend/src/worker.js,
backend/test/fake-d1.mjs, and an uncommitted
tools/divergence_test.mjs. Per the brief, it is carried
in GAPS as the tail a second time; this unit does not
chase it. Also named in the new tail: Lane C's Wave 13
population pass (uncommitted data/derived-anchors.json
+ tools/measure-derived-frame.mjs in the tree), Lane A's
Wave 14, the coordinator's integration pass, and this
wave's own Unit 2.

## The re-cut

§THE ASK's source draft carries no Root markers, so it
is re-cut into how-to + why + ELI25 at fold-in, on the
v2.0/v2.1 precedent (§TINA'S ROUND, §RAIN ON THE BLOCK,
§FRIDAY NIGHT KIDS, §THE BOOKS OF THE BLOCK): every fact
from the original draft; Why built only from rationale
the draft states or directly carries; the ELI25 is new
and states only facts the draft carries.

## Fact preservation — checked programmatically

Same method as Waves 4–12: the re-cut block must carry
the **How.** / **Why.** / **ELI25.** markers and every
fact token from its original draft, compared
whitespace-normalized and case-insensitively. **26/26
KEPT on the first run** (23 fact tokens + 3 markers), no
checker fixes, no manual restorations. Token set
(§THE ASK): a dealer quotes the ground he stands on;
benchmark good; the bundle everyone calls Black Market;
its price is written in the registry; twelve dollars;
the catalog ask; anywhere on open street; the blanket's
own terms; take a quarter off; nine dollars; blanket
ground moves product; the price of the ground is in the
price of the goods; carries that number on him; ask him
on the benches; it's twelve; onto the blanket; it's
nine; his reasons say which ground priced it; no
haggling roll; no hidden modifier; the registry is the
price; the zone is the reason; the number he shows you
is the number that settles.

## Exit sheet update (same unit, per the brief)

docs/PHASE0-EXIT-STATUS.md, which Lane D owns:

- **Element 3 → PROVEN (v3).** Bundle 1,524 content
  files / 113,397,024 bytes, build id
  skidz-bundle-v3-8ae4ec15a878, bundle_test 51/51 incl.
  the population smoke — cited to
  receipts/BUNDLE-REFRESH3-laneA.md. The standing
  caveats ride with it: the bundle snapshots the tree
  as it stood at assembly (incl. Lane B's then-
  uncommitted divergence work, per the receipt), and
  element 3 re-opens by construction on the integrated
  tree.
- **Checks re-run at this update (2026-11-23):**
  `node tools/bundle_test.mjs` — BUNDLE OK, 51/51,
  re-run by Lane D for this update; the build id and
  inventory hash read off dist/BUNDLE-MANIFEST.txt on
  disk. Element 11's baseline citation refreshed to
  PERF3 (1.820 ms, 11% of budget, load ~23, play-state
  still owed) from its receipt. Element 4's dependency
  text and ship-call step 2 updated to match element
  3's closure. All other elements keep their original
  at-writing labels, per the brief.

## Verification

- Fact-preservation check (scripted): 26/26 KEPT.
- Snapshot regenerated in this same commit (drift rule,
  receipts/WO-108-laneD.md): client/data/manual-index.json,
  80 sections across 6 parts, source sha256 recorded in
  it. Part V layer census in the snapshot: **root 50 /
  inline 13 / draft 2** (the drafts are §DIALS, the
  pointer by design, and the GAPS register itself).
- TOC-vs-headers check (inside manuals_test): Part V
  contents list = 55 entries; every entry resolves to a
  snapshot section — CONSISTENT.
- `node tools/manuals_test.mjs` — **306 checks, ALL
  PASS** (census assertions updated to v2.2 per the
  established method: TOC 55, v2.2 anchors, layer census
  50 + 13, §THE ASK in the Root-shape list).
- `node tools/bundle_test.mjs` — 51/51 (the exit-sheet
  re-check above).
- Parts I–IV untouched (manual diff hunks all at line
  684 or later — Part V's intro notes onward).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only: v2.2 intro
  note, TOC 54→55, §BUNDLE v3 addendum, §PERFORMANCE
  PERF3 addendum, §THE ASK, GAPS closure + new tail +
  Structure v2.2 rider + Uncommitted-receipts update)
- client/data/manual-index.json (regenerated snapshot)
- tools/manuals_test.mjs (census assertions to v2.2)
- docs/PHASE0-EXIT-STATUS.md (element 3 closed at v3;
  elements 4 + 11 and the ship-call list updated)
- receipts/MANUAL-CENSUS9-laneD.md (this file)
