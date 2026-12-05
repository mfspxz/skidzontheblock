# Receipt — MANUAL CENSUS 13 / CONSOLIDATION v2.6 (Lane D, Wave 17, Unit 2)

Status: DONE — census taken, the named tail folded in,
snapshot regenerated in the same commit, manuals_test
green. Nothing blocked.

## The census

Census at wave-start HEAD `5f7f07f`: **124 committed
receipts, all accounted** — the 115 of the v2.5 census
plus 9 (the set is enumerable: `git diff --name-only
10370c6 5f7f07f -- receipts/`):

DIALS3-laneA, DIALS4-laneA, DOOR3-laneC,
EXIT-SHEET-REVERIFY-laneD, MANUAL-CENSUS12-laneD,
POLLER-laneA, U-037-laneC, U-039-laneC, WO-301-laneB.

## The fold-in

- **WO-301 → §THE ZONE, OCCUPIED** — transcribed
  verbatim from the receipt's G4 draft; the draft
  carries its Law of Root layers inline, as drafted
  (snapshot shape: inline).
- **U-039 → §THE TAX** — transcribed from the G4
  draft and re-cut into Law of Root shape at fold-in
  (the draft carries no Root markers; the v2.0–v2.2
  precedent). Fact preservation: 15/15 fact tokens
  from the draft present in the section (south side
  of Hastings; ten percent; settles in full; fifteen
  dollars; white trucks; ten minutes out; a fifth to
  the City; the rest stays with the dealer; tax
  notice, itemized; a debt, not a deduction;
  arithmetic over your own receipts; the one honest
  institution line — the full set is the checker's,
  /tmp-side script, first clean run after the
  normalization note below).
- **U-037 → §THE TRAIN VENDOR** — transcribed
  verbatim; layers inline, as drafted (shape:
  inline).
- **POLLER → §TWO FEEDERS** — the receipt's G4 draft
  is a single prose statement; re-cut into Law of
  Root shape at fold-in from the draft's own facts
  alone (same precedent). Fact preservation: 11/11
  fact tokens (two feeders and one voice; the
  repeater Worker polls TransLink; the gateway
  refusing Cloudflare's addresses; the small Rust
  poller on a residential connection; same snapshots
  to the same store; byte for byte; proven against
  the Worker's own decoder on a live feed; the game
  cannot tell which feeder wrote its buses).
- **DOOR3 → §THE DOOR, closure addendum** —
  transcribed verbatim from its G4 draft. The
  section now states the door's missing list stands
  EMPTY, in the manual itself.
- **DIALS3 → §THE DOOR addendum; DIALS4 → §THE DOOR
  addendum** — both transcribed verbatim from their
  G4 drafts (Lane A titled both drafts as §THE DOOR
  addenda; they ride where their titles point).
  DIALS4 additionally rides as a marked consolidation
  addendum under §DIALS, bringing the pointer's
  state current (checker 122/122 against the closed
  door; PARTY_DIALS the one named gap).
- **MANUAL-CENSUS12** — embodied in the Part V intro
  notes, per the standing precedent.
- **EXIT-SHEET-REVERIFY** — accounted in GAPS
  without a section (docs deliverable, PHASE0-EXIT
  precedent); its headline results are recorded in
  the GAPS entry (all 11 elements re-verified at
  e1af06b; gate re-run 65/69 · 3,527/3,535; bundle v4
  PROVEN; element 7 not-re-checked).

## Fact preservation — method + one honest wrinkle

Verbatim fold-ins were checked by whitespace-
normalized containment of the full draft body
(heading line dropped) in the manual: WO-301 (262
words), U-037 (208), DOOR3 (146), DIALS3 (177),
DIALS4 (66) — all contained. The checker's first run
flagged U-037: a word-level diff isolated it to the
RECEIPT's own line wrap hyphenating "twelve-dollar"
across two lines ("twelve-\ndollar"), which the
manual carries correctly joined. The checker now
joins hyphenated line-wraps before comparison, on
both sides — a normalization of the source's wrap,
not of its words; the clean run followed, ALL KEPT.

## Snapshot + verification

- Snapshot regenerated in this same commit (drift
  rule): **94 sections** across 6 parts; Part V layer
  census **root 59 / inline 18 / draft 2** (§DIALS
  the pointer + GAPS, the standing pair); TOC **68
  entries, all resolving**.
- manuals_test updated to v2.6 assertions (TOC 68;
  v2.6 anchors; layer census 59 + 18; per-section
  shape assertions) — **387/387 ALL PASS**.
- Parts I–IV untouched: every diff hunk in
  SKIDZ-MANUAL.md lands at old-line 783 or later,
  inside Part V.
- Boot OK at wave end.

## The new tail (named in GAPS, not chased)

REGRESSION-REFRESH3 (this wave's Unit 1 — landed
after the census point by construction; its standing
result is recorded in the GAPS entry), this receipt
(embodied by construction), Lane B's WO-302 (in
flight; party surfaces + suite uncommitted in the
tree; PARTY_DIALS sheeted as the one named door
gap), Lane C's U-040 (not landed at census — no
receipt, no commit), and the coordinator's
integration pass (in flight, no receipt).

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V intro v2.6
  note; TOC 62–68; three addenda under §THE DOOR;
  one addendum under §DIALS; §THE ZONE, OCCUPIED;
  §THE TAX; §THE TRAIN VENDOR; §TWO FEEDERS; GAPS:
  the v2.5-tail entry closed, the new tail entry,
  the Structure v2.6 rider, the Uncommitted entry)
- client/data/manual-index.json (regenerated
  snapshot, same commit)
- tools/manuals_test.mjs (v2.6 assertions)
- receipts/MANUAL-CENSUS13-laneD.md (this file)
