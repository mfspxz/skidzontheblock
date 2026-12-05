# INTEGRATION — Vanier Park register merge (order 055 follow-on)

**Lane:** SkidZ integration follow-on, 2026-11-24.
**Scope:** the one named remainder of
receipts/INTEGRATION-PARKS-041-054.md — vanier-park
(order 055, commit 5b353e6, receipts/RFC004-055.md),
surveyed after that lane's merge set (041–054) was fixed
and journaled there as the identical follow-on step.
**Result: MERGED, TEST-VERIFIED in-tree. NOT deployed**
(live still serves v13.1; this merge ships with the next
bundle, same as the fourteen before it).

## What was owed

The 041–054 integration receipt named it verbatim: merge
`registerEntry('vanier-park')` into PARKS by the same
step, with two riders — its washroom record is 050's
combination (City flag "Y", dealt layer zero, the City's
own "Burrard Civic Marina" site inside the primary ring),
so its note takes the constraint-(3) clause and its id
joins washrooms_test's SURVEYED_WITHOUT_WASHROOM list;
and parks_gap_test's merged-register count moves 25 → 26.

## What was built

- **client/js/parks.js** — vanier-park appended after
  creekside-park (survey order), under a follow-on comment
  carrying the merge's terms. Purely additive: +14 lines,
  −0. PARKS now holds **26 entries**. Bounds are the
  surveyed union bbox of relation 17511676's two outer
  rings, byte-equal to the survey's shipped registerEntry
  (probe below) — ONE entry spanning both rings, the
  049/054 shape, as briefed.
- **The note** carries the survey's shipped text verbatim
  first, then the riders as clauses in the register's own
  idiom:
  - the two parcels named as the outer rings of OSM
    relation 17511676;
  - **area** — agreement on the combined figure, carried
    as figures, not smoothed: "the surveyed rings measure
    210,903 m² against the City's 169,500 m² (ratio
    1.24)";
  - **shore** — "The primary ring touches the true
    shore — 12 coastline points fall inside it, spanning
    two coastline ways — while the second ring stands
    clear" (the second ring's measured clearance is
    218.1 m, receipts/RFC004-055.md);
  - **washrooms** — the 050-pattern clause: the City
    flags "Y" and its own washroom dataset carries a
    "Burrard Civic Marina" site (match: null) inside the
    surveyed primary ring, while the dealt layer names
    the park zero times — carried as measured, not
    adjudicated. **No washroom was dealt, moved or
    removed**; client/data/washrooms.json is
    byte-untouched by this lane;
  - **namesake** — the name's only other bearer, the Mobi
    bike-share docking station (ref 0077), named as a
    namesake, not the park.
- **Art registration — by construction, no assets.js
  edit**, exactly as for the fourteen: assets.js derives
  `park:vanier-park` from the PARKS entry itself, and with
  no bespoke diorama yet it draws PARKS-GAP's labelled
  fallback (soft park green + the name). No placeholder
  art was fabricated.

## Test supersessions (all disclosed, all in-place)

- **tools/washrooms_test.mjs** (261 → 262 checks): header
  item J records this follow-on; the §B comment's scope
  moves from twelve census parks to thirteen;
  'vanier-park' joins SURVEYED_WITHOUT_WASHROOM, so §B
  now pins its measured state — no washroom dealt — and
  fails loudly if a future lane deals one without
  superseding the list with its own receipt.
- **tools/parks_gap_test.mjs** (80 → 82 checks): the
  merged-register count moves 25 → 26 with its label
  naming order 055; a header follow-on note records the
  step. The +2 are §C's substance running against the new
  entry: each gap park's point now also proven outside
  vanier-park's bounds. parks-gap.json is untouched — it
  is the signed audit record.
- **tools/park_survey_test.mjs** (561 checks, count
  unchanged): the header parenthetical that recorded
  vanier-park as "not yet registered" now records the
  follow-on merge. No check changed: the collision block
  already excluded each entry's own merged register entry
  generically, and vanier's bounds recompute as
  intersecting **none** of the other 25 registered parks
  (its east edge stands west of sunset-beach's west edge —
  measured by the suite, not assumed).

## Proof

- **Probe** (preserved at ~/workspace/skidz-integration-
  parks055-scratch/probe.mjs): PARKS holds 26 entries,
  zero duplicate ids; vanier-park resolves exactly once
  with bounds and name byte-equal to the survey's shipped
  registerEntry and the exact PARKS field shape; the note
  carries the surveyed base text verbatim and names the
  area figures, the washroom disagreement, the shore
  touch and the Mobi namesake; assets.js derivation
  confirmed. **PROBE OK (12/12).**
- **Named suites, all green in the working tree:**
  parks_gap **82/82** · park_survey **561/561** ·
  washrooms **262/262** · city_records **23/23** ·
  dial_sheet **203/203** · **BOOT OK**.
- **Clean worktree of the committed HEAD:** the same six
  suites re-run green against the commit alone (counts
  identical), so the proof does not ride on any other
  lane's uncommitted work.

## Boundary

TEST-VERIFIED in-tree at the data/register level (probe +
six named suites, working tree and clean worktree). NOT
claimed: in-browser appearance of the new ground — the
labelled fallback is the shipped renderer's own
behaviour, but no browser proof exists on this VM; that
proof belongs to the playtest/bundle pipeline. With this
merge the register holds every surveyed park: the
041–055 survey programme's register step is complete.
Still owed elsewhere, unchanged by this lane: the §B
washroom decisions for the disagreement parks (046/047/
050/053/055), the waterline decision for the shore-touch
parks (047/050/053/054/055), and the 057–060 diorama
passes. Nothing was deleted; park-survey.json,
parks-gap.json, washrooms.json and assets.js are
byte-untouched by this lane. No dist/ rebuild, no deploy.

## Files

- client/js/parks.js (+14, −0)
- tools/washrooms_test.mjs (supersession above)
- tools/parks_gap_test.mjs (supersession above)
- tools/park_survey_test.mjs (header note above)
- receipts/INTEGRATION-PARKS-055.md (this receipt)
