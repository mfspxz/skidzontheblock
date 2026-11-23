# Receipt — MANUAL v2.3 FOLD-IN (Lane D, Wave 14, Unit 1)

Status: DONE — census folded, snapshot regenerated in
the same commit, the v2.1/v2.2 tail item (DIVERGENCE)
closed, committed, signed.

## Census

Fresh census at wave-start HEAD `65431dd`: **102
committed receipts, every one accounted for** — the 93
of the v2.2 census (receipts/MANUAL-CENSUS9-laneD.md)
and nine more, every one added since `82f5db1`:

- **MANUAL-CENSUS9** (Lane D, Wave 13, Unit 1) —
  embodied in Part V's intro notes per the standing
  precedent.
- **DIVERGENCE** (Lane B, Wave 8, Unit 2) →
  **§RESOLUTION**, transcribed from its G4 draft and
  re-cut in this pass (below). The tail item the v2.1
  and v2.2 censuses carried twice is CLOSED.
- **WO-201** (Lane B, Wave 9, Unit 1) → **§THE LEDGER
  OF THINGS YOU OWN**, transcribed verbatim — its
  draft carries the Law of Root layers inline, as
  drafted (snapshot shape `inline`).
- **WO-202** (Lane B, Wave 9, Unit 2) → **§DRESSED FOR
  THE HAUNTING**, transcribed verbatim — inline as
  drafted.
- **MAP-RENDER** (Lane A, Wave 15, Unit 1) → **§MAP
  RENDER**, transcribed verbatim — its draft carries
  the bold-marker shape as drafted (snapshot shape
  `root`).
- **PERF4** (Lane A, Wave 15, Unit 2) — drafted no
  section; rides as a marked consolidation addendum
  under §PERFORMANCE, written by Lane D, on the
  PERF2/PERF3 precedent. Its facts: map.draw best
  1.609 → 0.109 ms (≈15×) after the render cut, share
  87–99% → 12–27%, the play-adjacent Main & Hastings
  scenario at 0.118 ms best, whole frame best 0.739 ms
  (4% of budget), nothing over budget in any run, the
  ui.draw watch and the play-state debt restated as
  the integration pass's.
- **ENTITIES-UPDATE-ACCEPTANCE** and
  **STALE-TRAFFIC-ACCEPTANCE** (Lane A, Wave 14) —
  accounted in GAPS without sections: failing-first
  acceptance harnesses for the coordinator's
  integration pass, of the WIRING-DETERMINISM class.
  Their standing results are recorded in GAPS so the
  pass's entry conditions are on the book
  (entities_update_test 10/12, 2 expected-red, exit 1
  by design; stale_traffic_test 7/10, 3 expected-red,
  exit 1 by design).
- **SESSION-ZERO** (Lane D, Wave 13, Unit 2) —
  accounted in GAPS without a section: a docs
  deliverable whose documentation is the findings file
  it filled (docs/playtest-kit/SESSION-ZERO-FINDINGS.md)
  and the Session Zero note on the exit sheet, per the
  PLAYTEST-KIT precedent.

**Lane C's Wave 13 population pass — named as the tail
again, not chased.** It has still not landed as a
receipt: at census its derivation work stands
uncommitted in the tree (client/data/corners.json,
client/js/v1-corners.js and the build-corners compiler
modified; data/derived-anchors.json,
tools/measure-derived-frame.mjs and
tools/zone_derivation_test.mjs untracked). It is
carried in GAPS as the new tail, alongside the
coordinator's integration pass and this wave's own
Unit 2. docs/PHASE0-EXIT-STATUS.md is NOT touched by
this unit: no element's state verifiably changed since
the v2.2 update (the bundle under test is still v3;
the acceptance harnesses' reds are pre-integration
states the sheet's element #2 already carries).

## §SPEND pointer (per the brief)

The census finds the pair: §SPEND's debit settles
through the sync queue, and §RESOLUTION is what that
same queue's owner does when two devices' books fork.
Pointer lines only are appended to §SPEND, naming
§SYNC's queue and §RESOLUTION as the settlement of a
fork — no §SPEND text rewritten.

## The re-cut

§RESOLUTION's source draft (the receipt's G4 draft,
titled "§RESOLUTION — When your two lives disagree")
carries no Root markers, so it is re-cut into how-to +
why + ELI25 at fold-in, on the v2.0–v2.2 precedent:
every fact from the original draft; Why built only
from rationale the draft states or directly carries
(the preservation facts — nothing vanishes, the
rejected list keeps its reasons, the solo life is kept
verbatim and named); the ELI25 is new and states only
facts the draft carries.

## Fact preservation — checked programmatically

Same method as Waves 4–13: the re-cut block must carry
the **How.** / **Why.** / **ELI25.** markers and every
fact token from its original draft, compared
whitespace-normalized and case-insensitively (the
draft rides in a blockquote in its receipt; the quote
markers are formatting, stripped for the comparison).
**24/24 KEPT on the first clean run** (21 fact tokens
+ 3 markers), no checker fixes, no manual restorations.
Token set (§RESOLUTION): play on two devices against
one name; the books will fork; whatever the second
device earned alone; the street's ledger (the server);
may have already spent differently; sync tells you in
the open; your fold; the street's fold; diverged;
resolution is a deliberate act, never a silent one;
the queue drains first; a death still in your outbox
rides to the street before anything is compared; takes
the street's chains as canonical; re-reads its whole
life from them; nothing of yours vanishes; every
refused transition stays on your rejected list with
the governor's reason; any life you lived that the
street's books don't hold is kept verbatim on the
device; named in the resolution record; what changes
is only whose receipts your meters fold from; run it
twice and the second run does nothing; a resolved book
stays resolved.

## Verification

- Fact-preservation check (scripted): 24/24 KEPT.
- Snapshot regenerated in this same commit (drift
  rule, receipts/WO-108-laneD.md):
  client/data/manual-index.json, **84 sections**
  across 6 parts, source sha256 recorded in it. Part V
  layer census in the snapshot: **root 52 / inline 15
  / draft 2** (the drafts are §DIALS, the pointer by
  design, and the GAPS register itself).
- TOC-vs-headers check (inside manuals_test): Part V
  contents list = 59 entries; every entry resolves to
  a snapshot section — CONSISTENT.
- `node tools/manuals_test.mjs` — **330 checks, ALL
  PASS** (census assertions updated to v2.3 per the
  established method: TOC 59, v2.3 anchors, layer
  census 52 + 15, the four new sections' shapes).
- `node tools/boot_test.mjs` — BOOT OK (180 frames,
  zero throws).
- Parts I–IV untouched (manual diff hunks all at line
  706 or later — Part V's intro notes onward).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only: v2.3 intro
  note, TOC 55→59 entries + the §PERFORMANCE addendum
  list, §PERFORMANCE PERF4 addendum, §SPEND pointer
  lines, §RESOLUTION, §THE LEDGER OF THINGS YOU OWN,
  §MAP RENDER, §DRESSED FOR THE HAUNTING, GAPS closure
  + new tail + Structure v2.3 rider + Uncommitted-
  receipts update)
- client/data/manual-index.json (regenerated snapshot)
- tools/manuals_test.mjs (census assertions to v2.3)
- receipts/MANUAL-CENSUS10-laneD.md (this file)
