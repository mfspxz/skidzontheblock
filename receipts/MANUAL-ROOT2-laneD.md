# Receipt — MANUAL LAW-OF-ROOT RE-CUT, REMAINING SET (Lane D, Wave 5, Unit 2)

Re-cuts the 16 sections named in receipts/MANUAL-ROOT-
laneD.md (Wave 4) into the SupDox Law of Root (how-to +
why-we-did-it + ELI25) in docs/manual/SKIDZ-MANUAL.md,
Part V. Parts I–IV untouched; no client files touched.
Result: 15 re-cut, 1 excepted with its reason recorded.

## The fifteen, re-cut

§STATUS, §RESPECT, §JOBS, §THE DEPOT, §HAUNTING,
§SURVIVAL, §WEATHER + CLOCK, §TRANSIT, §THE EXCHANGE,
§THE BUFF, §DAWN SETTLEMENT, §THE BOOKS, §CREDITS,
§TELEMETRY, §ACCESSIBILITY — main sections where a
section carries addenda (the §WEATHER + CLOCK, §CREDITS
addenda were re-cut at v1.2; the §JOBS, §TRANSIT and
§ACCESSIBILITY addenda stand as their units wrote them
and are named in GAPS as the remaining Structure pass).

Drafting rules, same as the §SLEEP exemplar: every fact
from the original draft; Why built only from rationale
the draft itself states or directly carries; where a
draft already had an ELI25 line it is carried verbatim
(§STATUS, §RESPECT, §JOBS, §THE DEPOT, §HAUNTING,
§THE BUFF, §DAWN SETTLEMENT, §THE BOOKS, §CREDITS);
where it had none, the ELI25 is new and states only
facts the draft carries (§SURVIVAL, §WEATHER + CLOCK,
§TRANSIT, §THE EXCHANGE, §TELEMETRY, §ACCESSIBILITY).

One structural absorption: §JOBS's v1 consolidation note
(the TIP-FIX supersession) is folded into its Why — the
supersession fact is kept, the standalone note is gone,
and the TIP-FIX addendum stands verbatim below the
re-cut as before.

## The exception

**§DIALS** — excepted from the re-cut, with the reason
recorded in the section itself (marked v1.4 note) and in
GAPS: its content is WO-X01's verbatim pointer to
docs/DIAL-SHEET.md; the sheet is the single source, and
re-cutting the pointer would duplicate or replace it.

## Fact preservation — checked programmatically

Same method as Wave 4's §SLEEP check, extended: each
re-cut section must carry the **How.** / **Why.** /
**ELI25.** markers and every fact token from its
original draft, compared whitespace-normalized (the
file's line wrapping is not significant). Token sets
(99 fact tokens across the set, all KEPT):

- §STATUS: the five ladder tiers by name; receipt chain;
  freezes promotion; dials the operator sets; the pen
  notebook.
- §RESPECT: +100 bound; DEALERS 30; OUTREACH 30; faster
  cars; floor of suspicion; thermometers.
- §JOBS: 69/21/10; three fares a shift; computed from
  the ride; paper trail; never rounds in your favour;
  TIP-FIX.
- §THE DEPOT: ten cents a container; 69/21/10; the 21
  share; held under review; scale/ledger/judge.
- §HAUNTING: 4-slot locker; 10% rep tithe; 30 seconds;
  sealed input log; will not play; locker cannot be dug;
  dream stains; tenth of your name.
- §SURVIVAL: hunger / wet cold / being awake; food costs
  money; day resets nothing; soaked sleep barely counts;
  collapse; three to four; daylight business.
- §WEATHER + CLOCK: Open-Meteo; OFFLINE MODEL; fixed
  rain prior; never invents a forecast; operator dial.
- §TRANSIT: TransLink; estate repeater; SIMULATED
  TRANSIT; interpolated; wait/board; SeaBus.
- §THE EXCHANGE: dice roll; budget; fall back; the
  ledger can prove it happened.
- §THE BUFF: saddest crew; beige; every hour it stood;
  Doreen; streaks as it dries; painting on the side.
- §DAWN SETTLEMENT: at seven; one sealed settlement;
  morning paper; rep lands at dawn; held stays held;
  settles once; become true.
- §THE BOOKS: RAG prints the books; each line stamped
  with its seal; same size type; nobody edits the books;
  reads the score out loud.
- §CREDITS: Gastown; four minutes; OpenStreetMap, ODbL;
  provenance file; death tithe; within the hour; the
  street is the receipt; the test suite will say so.
- §TELEMETRY: your own receipts; your own machine; the
  same numbers; nothing is sent anywhere; no code in
  the game; exports as a file.
- §ACCESSIBILITY: UI.setTextScale; default 1; Okabe–Ito;
  glyph; 44 px; bind time; colour alone.

First run of the check reported 11 "lost" tokens — all
were line-wrap splits in the re-cut text plus one
section-name regex miss (§WEATHER + CLOCK's "+"); the
check was re-run whitespace-normalized (the Wave 4
method) and reports ALL KEPT. No fact was restored by
editing the manual; none was missing.

## Bookkeeping in the manual

- Part V intro gains a marked "Consolidation v1.4" note.
- GAPS Structure entry rewritten: re-cut CLOSED for the
  prose-block sections, the §DIALS exception and its
  reason, and the named remainder (the four v1.3 verbatim
  transcriptions — §CORNERS, §ZONE STATUS, §WHO STANDS
  WHERE, §ENCOUNTERS — and the §JOBS, §TRANSIT and
  §ACCESSIBILITY addenda, still in draft shape; their
  re-cut is the next Structure pass, following the
  §SLEEP pattern).
- GAPS post-census tail updated in this unit: three
  receipts landed after the v1.3 census during this wave
  (HAUNTINGS-CURATED, TRANSIT-LIVE, TRANSIT-DWELL-FIX)
  and are named as the next pass's fold-in; Lane B's
  WO-102/WO-103 wave still in flight.

## State of Part V after this unit

Every section stands in Law of Root shape except: §DIALS
(excepted, reason recorded), the four v1.3 verbatim
transcriptions and three verbatim addenda (named
remainder in GAPS), and §OFFLINE WEATHER (shaped inline
since v1). Nothing is silently out of shape.

## Verification

- TOC-vs-headers check (scripted, re-run after this
  unit): Part V contents list = 31 entries; Part V `## `
  headers = 31; in order, matching — CONSISTENT. (The
  re-cut changed no header.)
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws) after the re-cut.

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only)
- receipts/MANUAL-ROOT2-laneD.md (this receipt)
