# Receipt — MANUAL LAW-OF-ROOT RE-CUT, EXEMPLAR SET (Lane D, Wave 4, Unit 2)

Restructures seven Part V sections of
docs/manual/SKIDZ-MANUAL.md into the SupDox Law of Root
(how-to + why-we-did-it + ELI25) and names the sections
still awaiting the same re-cut. Parts I–IV untouched.

## The seven

- **§SLEEP** — fully re-cut in this unit. The WO-009 draft
  and its v1 consolidation note were restructured into
  **How** (the stakes, the spot ladder, the dealt-night
  decision in brief), **Why** (the body stays so logging off
  is not an escape hatch; locker and name exempt; the flat
  chance rolls were deleted under the chance doctrine), and
  **ELI25** — the original draft's ELI25 line, verbatim.
  Fact preservation was checked programmatically against the
  v1 text (stakes, 10–90%, locker/name exemption, dream
  stain, banks-toward-status, the full spot ladder incl. the
  trike cab, the supersession facts): all KEPT, ELI25
  verified verbatim under whitespace normalization.
- **§SLEEP-CHANCE, §SAVES, §FULL-LIFE, §PERFORMANCE, and
  the §WEATHER + CLOCK and §CREDITS addenda** — drafted in
  Law of Root shape in Unit 1 of this wave (receipts/
  MANUAL-GAPS-laneD.md) and verified in this unit against
  their source receipts: every fact in each section traces
  to its receipt (or, for §SLEEP-CHANCE's why, to
  docs/CHANCE-DOCTRINE.md, cited in the section). No fact
  was added, dropped, or softened in the verification pass;
  no edits were needed.

## Named as awaiting the re-cut (in the manual)

The GAPS Structure entry now records the re-cut's landing
and names the follow-on list exactly: §STATUS, §RESPECT,
§JOBS (with its addendum), §THE DEPOT, §HAUNTING, §SURVIVAL,
§WEATHER + CLOCK (main section), §TRANSIT, §THE EXCHANGE,
§THE BUFF, §DAWN SETTLEMENT, §THE BOOKS, §CREDITS (main
section), §TELEMETRY, §ACCESSIBILITY, §DIALS. §OFFLINE
WEATHER is noted separately: its v1 draft already carried
the How / Why / ELI25 shape inline. A marked "Consolidation
v1.2" note in the Part V intro records the landing.

## Verification

- TOC-vs-headers check (scripted, re-run after this unit):
  Part V contents list = 23 entries; Part V `## ` headers =
  23; in order, matching — CONSISTENT. (The §SLEEP re-cut
  changed no header.)
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws) after the re-cut.

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only)
- receipts/MANUAL-ROOT-laneD.md (this receipt)
