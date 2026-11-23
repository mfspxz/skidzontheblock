# Receipt — MANUAL LAW-OF-ROOT RE-CUT, FINAL SET (Lane D, Wave 6, Unit 2)

Re-cuts the last draft-shape text in Part V of
docs/manual/SKIDZ-MANUAL.md into the SupDox Law of Root
(how-to + why-we-did-it + ELI25). Parts I–IV untouched;
no client files touched. With this unit the GAPS
Structure entry closes in full: every Part V section
stands in Law of Root shape except §DIALS, excepted by
design with its reason recorded.

## The eight, re-cut

The four verbatim transcriptions of v1.3:

- **§CORNERS** (U-026) — six zones from the real block,
  smallest-containing-zone geometry, the crossing that
  belongs to none, compiled rules, per-zone render styles.
- **§ZONE STATUS** (U-027) — standing cast, meters and
  reputation composing presence, the body census, the
  feed that shows levels and reasons.
- **§WHO STANDS WHERE** (U-028) — the dealt cast per
  zone, cast changes from hour/reputation/heat, Sergeant
  Park by pressure not dice.
- **§ENCOUNTERS** (U-029) — conversation kind by corner,
  vendor/outreach/dealer resolutions, prices composed by
  record, no chance.

One of the same class, transcribed in v1.5 (Unit 1 of
this wave) and re-cut here so no transcription is left
standing in draft shape:

- **§THE SHIPPED HAUNTS** (HAUNTINGS-CURATED) — the six
  shipped deaths, fixtures with named sources, never
  faded/pruned/counted, the player's own stains joining
  the same ground.

The three addenda still standing in their units' draft
shape:

- **§JOBS addendum** (TIP-FIX) — the tip's three parts
  (fast/clean/direct), the fare receipt in cents, full
  30% for a clean quick straight fare, same ride same tip.
- **§TRANSIT addendum** (U-010 integration) — boarding is
  physical (stand, wait, board, ride, alight), buses no
  longer teleport, the moving-bus hazard stands. (The two
  §TRANSIT addenda added in v1.5 were written in Law of
  Root shape and are unchanged.)
- **§ACCESSIBILITY addendum** (WO-X04 follow-through) —
  HUD wrap and panel growth at large text, canvas prompts
  as buttons with 44 px tap areas.

Drafting rules, same as the §SLEEP exemplar and the
v1.4 pass: every fact from the original draft; Why built
only from rationale the draft itself states or directly
carries; none of these drafts carried an ELI25 line, so
the ELI25s are new and state only facts the drafts carry.

## Fact preservation — checked programmatically

Same method as Waves 4–5, extended: each re-cut block
must carry the **How.** / **Why.** / **ELI25.** markers
and every fact token from its original draft, compared
whitespace-normalized and case-insensitively (the file's
line wrapping is not significant). 120 fact tokens across
the eight blocks — ALL KEPT on the first run; no checker
fixes and no manual restorations were needed. Token sets:

- §CORNERS: zones not vibes; six zones; compiled from
  the real block; two merch-blanket stretches; Native
  Block; benches; Carnegie; NW pharmacy corner; smallest
  zone containing you; the Main & Hastings crossing
  belongs to none; compiled rules (sets up / hangs out /
  never does); checker / stripes / planks; the ground
  tells you where you are before anyone says a word.
- §ZONE STATUS: announces itself before anyone talks;
  standing cast; dealers heavy on the benches; outreach
  holding the Native Block; reputation walks in ahead;
  dealer meter thickens presence; heat → law climbs,
  patrol by patrol; bodies count; reads outreach whatever
  the meters say; feed shows levels and reasons; nothing
  is atmosphere; everything is accounted for.
- §WHO STANDS WHERE: nobody is decoration; vendors /
  dealers / outreach + smoke sellers by zone; no hangout
  crowd at all; how the corner actually runs; dealt that
  way; night closes vendors' windows; reputation packs
  the benches deeper; heat thins dealers; Sergeant Park;
  not a die — the pressure; read the corner, it is
  readable.
- §ENCOUNTERS: the corner decides the conversation;
  blanket goods at the blanket price; first thing your
  cash covers; Ana's doors of reputation; trust → the
  couch; negotiation is the bag check; street price bent
  by standing; bands soften; fifty buys the audience
  rate; none of it is chance; cast dealt, price composed,
  inputs named.
- §THE SHIPPED HAUNTS: already haunted; six deaths; the
  bus hero, the dug sleeper, the golden old-timer;
  fixtures from the game's own testing; labelled sources;
  never fade / prune / counted; the block's memory before
  you arrived; your stains join the same ground; yours
  are the ones the block can forget.
- §JOBS addendum: nobody rolls dice; three parts
  fast/clean/direct; routed time; don't hit anything;
  don't wander; the receipt in cents with the ride
  numbers; full 30%; each part shrinks for its reason;
  same ride, same tip, every time.
- §TRANSIT (whole section incl. both v1.5 addenda):
  buses no longer teleport; stand/wait/board/ride/alight;
  the moving bus ruins your day if you cross in front;
  key_not_configured; the verbatim LIVE label; 28 checks;
  simulated: false; TRANSLINK_API_KEY; will not run you
  over; 24 damage; the alight frame; motion, not
  proximity.
- §ACCESSIBILITY addendum: HUD wraps onto extra rows;
  panels grow to fit titles; text never runs off the
  screen; canvas prompts are buttons; named-action
  prompts tappable; tap area at least 44 px even when the
  drawn box is smaller.

## Bookkeeping in the manual

- Part V intro gains a marked "Consolidation v1.6" note.
- GAPS Structure entry rewritten as CLOSED in full: the
  re-cut now stands for every section, §DIALS the one
  standing exception with its reason; what remains in
  GAPS is WO-X03 (by design), the DEPOT-SWAP and U-014
  pointers, and the live tail.
- GAPS tail entry updated: MANUAL-ROOT3 joins the
  embodied consolidation receipts alongside
  MANUAL-CENSUS3.

## State of Part V after this unit

Steady state. 31 sections + GAPS; every section in Law
of Root shape except §DIALS (excepted, reason recorded;
§OFFLINE WEATHER was shaped inline in its v1 draft).
Every committed receipt at the v1.5 census (47, at
e68c528) is accounted for. What remains in GAPS is only
the live tail: receipts newer than the census — Lane B's
WO-102/WO-103 wave and Lane A's bundle-refresh +
press-kit wave, both in flight at census time, named in
the tail entry for the next pass.

## Verification

- Fact-preservation check (scripted): 120 tokens, ALL
  KEPT; How/Why/ELI25 markers present in every re-cut
  block.
- TOC-vs-headers check (scripted, re-run after this
  unit): Part V contents list = 32 entries; Part V `## `
  headers = 32; in order, matching — CONSISTENT. (The
  re-cut changed no header.)
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero
  throws) after the re-cut.

## Files

- docs/manual/SKIDZ-MANUAL.md (Part V only)
- receipts/MANUAL-ROOT3-laneD.md (this receipt)
