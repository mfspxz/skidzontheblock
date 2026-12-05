# Receipt — MANUAL v2.1 TAIL FOLD-IN (Lane D, Wave 12, Unit 1)

Status: DONE — census folded, snapshot regenerated in the
same commit, committed, signed.

## Census

Fresh census at wave-start HEAD `924ea59`: **88 committed
receipts, every one accounted for** — the 82 of the v2.0
census (receipts/MANUAL-CENSUS7-laneD.md) and six more:

- **MANUAL-CENSUS7** (Lane D, Wave 11, Unit 1) — embodied
  in Part V's intro notes per the standing precedent.
- **U-033** (Lane C, Wave 11, Unit 2) → **§FRIDAY NIGHT
  KIDS**, transcribed from its G4 draft and re-cut in
  this pass (below).
- **SPEND** (Lane B, Wave 8, Unit 1) → **§SPEND**,
  transcribed verbatim from its G4 draft — the draft
  carries the Law of Root layers inline ("Law of Root:
  … Why a transition and not a balance edit: … ELI25:
  …"), and the snapshot records it shape `inline`, as
  drafted.
- **U-036** (Lane C, Wave 12, Unit 1) → **§THE BOOKS OF
  THE BLOCK**, transcribed from its G4 draft and re-cut
  in this pass (below).
- **WIRING-DETERMINISM** (Lane A, Wave 12, Unit 2) —
  accounted in GAPS without a section: a test-determinism
  receipt, no player-facing surface; its documentation
  is the receipt and the test it fixed. Its standing
  result is recorded in GAPS: the WO-004 wiring flake's
  mechanism is PROVEN (nothing in the client calls
  Entities.update, so the entities clock is frozen at
  init and the old sample raced real minute boundaries —
  the one-minute-stale signature reproduced 3 times in
  30 runs of the preserved original); the test now
  brackets the clock at init and condition-waits the
  settle, deterministic without a weakened assertion.
- **PLAYTEST-KIT** (Lane D, Wave 11, Unit 2) — accounted
  in GAPS without a section: a docs deliverable whose
  documentation is the kit itself (docs/playtest-kit/)
  and its receipt; the kit's state rides the Phase 0
  exit sheet (docs/PHASE0-EXIT-STATUS.md, this wave's
  Unit 2), not a system section.

Plus one in-place update to an already-counted receipt:
**DIALS2** (Lane A) was updated after the v2.0 census
(commit 232f944 — BAR_CROWD + NPC_WEATHER sheeted on
Lane C's Wave 11 landing). The §DIALS addendum is
brought to the receipt's final state: **33 registries
sheeted, door gap 11** (BAR_CROWD, COGNITION, DAY,
NOTE, NPC_ROUTINE, NPC_SPAWN, NPC_WEATHER, PRESS, SYNC,
WALL, ZONE_STATUS), **checker 104/104**. The §DIALS
pointer itself is untouched, as designed.

In flight at census, receipts not yet committed (named
in GAPS as the new tail): Lane B Wave 8 Unit 2
(diverged-chain resolution), Lane C Wave 12 Unit 2
(U-038) and its Wave 13 population pass, and the
coordinator's integration pass.

## The two re-cuts

§FRIDAY NIGHT KIDS and §THE BOOKS OF THE BLOCK are
re-cut into how-to + why + ELI25 at fold-in, on the
v2.0 precedent (§TINA'S ROUND, §RAIN ON THE BLOCK):
every fact from the original draft; Why built only
from rationale the draft states or directly carries;
the ELI25s are new and state only facts the drafts
carry.

## Fact preservation — checked programmatically

Same method as Waves 4–11: each re-cut block must carry
the **How.** / **Why.** / **ELI25.** markers and every
fact token from its original draft, compared
whitespace-normalized and case-insensitively. **42/42
KEPT on the first run** (36 fact tokens + 6 markers),
no checker fixes, no manual restorations. Token sets:

- §FRIDAY NIGHT KIDS (16): every Friday at eleven; two
  uni kids; Lamplighter's door; down from the
  university; drink somewhere authentic; stay together;
  finish each other's sentences; share one set of
  lines; a pair that came together; by one they're
  gone; back up the hill; before the night gets honest;
  not rolled; not random; Tuesday there is nobody; the
  door is just a door.
- §THE BOOKS OF THE BLOCK (20): keeps two books; both
  are sealed; every buy, sell, grant and upgrade;
  hash-chained; change a number in an old entry; the
  chain breaks at that entry; says which one; the
  stalls keep their own book; every sale signed with
  the cash it moved; a trade settles in exactly one of
  them; account for every dollar in your pocket; the
  registry; the block's table of what everything is;
  which goods the economy itself carries; which live
  only on the blankets; what the blanket discount is;
  the street tax rate; written down at ten percent;
  only written down; nobody collects it yet.

## Verification

- Fact-preservation check (scripted): 42/42 KEPT.
- Snapshot regenerated in this same commit (drift rule,
  receipts/WO-108-laneD.md): client/data/manual-index.json,
  79 sections across 6 parts, source sha256 recorded in
  it. Part V layer census in the snapshot: **root 49 /
  inline 13 / draft 2** (the drafts are §DIALS, the
  pointer by design, and the GAPS register itself).
- TOC-vs-headers check (inside manuals_test): Part V
  contents list = 54 entries; every entry resolves to a
  snapshot section — CONSISTENT.
- `node tools/manuals_test.mjs` — **300 checks, ALL
  PASS** (census assertions updated to v2.1 per the
  established method: TOC 54, v2.1 anchors, layer census
  49 + 13, §SPEND inline assertion, the two re-cuts in
  the Root-shape list).
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws).
- Parts I–IV untouched (diff hunks confined to Part V:
  intro notes, contents, the §DIALS addendum, the three
  new sections, GAPS).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only: v2.1 intro
  note, TOC 51→54, §DIALS addendum to final state, three
  new sections, GAPS closure + new tail + Structure
  v2.1 rider)
- client/data/manual-index.json (regenerated snapshot)
- tools/manuals_test.mjs (census assertions to v2.1)
- receipts/MANUAL-CENSUS8-laneD.md (this file)
