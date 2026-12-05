# INTEGRATION — Parks register merge for surveys 041–054

**Lane:** SkidZ integration, 2026-11-24.
**Scope:** RFC-004 subproject 041–060 (Parks and illustrations),
orders 041–054 — the register merge every survey receipt
named as owed to integration.
**Result: MERGED, TEST-VERIFIED in-tree. NOT deployed**
(live still serves v13.1; this merge ships with the next
bundle, same as every survey before it).

## What was owed

Each of receipts/RFC004-041.md … RFC004-054.md closed with
the same step: merge `registerEntry(<id>)` into PARKS
(client/js/parks.js) and register `park:<id>` art in
assets.js — bespoke illustration or the labelled fallback
per receipts/PARKS-GAP.md's terms ("merged entries need art
or a labelled fallback"). Fourteen surveyed parks sat in
client/data/park-survey.json as integration patches while
the register held its original eleven.

## What was built

- **client/js/parks.js** — the fourteen registerEntries
  appended to PARKS in survey order, in the register's own
  idiom (id, name, lonW, lonE, latS, latN, note — the exact
  field shape park_survey_test recomputes), under a section
  comment carrying the merge's terms. Purely additive:
  +102 lines, −0. PARKS now holds 25 entries. Bounds are
  each surveyed polygon's own bbox, byte-equal to the
  survey's shipped registerEntry (probe below).
  The fourteen: harbour-green, coal-harbour,
  cathedral-square, devonian-harbour, nelson-park,
  barclay-heritage-square, sunset-beach, alexandra-park,
  morton-park, david-lam-park, george-wainborn-park,
  emery-barnes-park, coopers-park, creekside-park.
- **Art registration — by construction, no assets.js edit.**
  assets.js registers art per PARKS entry itself
  (`for (const park of PARKS) files.push({ key: park:<id>,
  url: assets/parks/<id>.png })`, assets.js line 30), so
  merging into PARKS *is* the registration: all fourteen
  `park:<id>` keys now resolve through the loader. No
  bespoke dioramas exist for these parks yet (the 057–060
  diorama passes are separate orders), so each draws
  PARKS-GAP's labelled fallback — map.js's drawParkArt:
  soft park green with the park's name, never the grey
  block fill — until its diorama lands. No placeholder art
  was fabricated.

## The binding constraints, as carried

1. **Two-parcel parks merge as ONE entry spanning both
   parcels** — morton-park (049) and creekside-park (054)
   carry their parcels' union bbox as a single register
   entry, the shape the survey data ships; both shipped
   notes already say "in two parcels."
2. **Area divergences ride in the notes, surveyed figure
   first, never smoothed** — nelson-park's note now
   carries "surveyed polygon 21,663 m² against the City's
   11,600 m² (ratio 1.87)"; barclay-heritage-square's
   carries 9,207 m² vs 5,600 m² (ratio 1.64). (PARKS has
   no area field; the note is the register's only carrier,
   and both clauses name their survey receipts.)
3. **Washroom disagreements are named, never adjudicated**
   — the dealt washroom layer was not touched: no washroom
   was dealt, moved or removed for any merged park. The
   four open questions ride in the notes: barclay-heritage-
   square (City flag "Y", dealt layer zero), sunset-beach
   (flag "Y", dealt zero, the City's own "Concession" site
   inside the polygon), david-lam-park (flag "Y", dealt
   zero, the City's "West side" site inside), coopers-park
   (flag "N" and dealt agreeing, the City's own Portland
   Loo site inside — the City's halves disagreeing with
   each other). The other eight census parks' sources
   agree there is no washroom, and their notes stay the
   survey's shipped text verbatim.
4. **Devonian Harbour merges as surveyed** — its bbox
   intersects stanley-park's register bbox (measured share
   0.904, RFC004-044); it stands as its own entry with an
   inline comment recording the intersection. Neither
   boundary moved; stanley-park's entry is byte-identical.

Notes for the remaining nine entries are the survey's
shipped registerEntry notes verbatim (probe below).

## The washroom §B canon — the one real collision, and how it was settled

washrooms_test §B asserts one washroom per registered
park — a canon written over the WO-8 register plus the
PARKS-GAP patch (washrooms #24/#25 discharged it for
Harbour Green and Coal Harbour). The survey programme
measured **no** washroom for the twelve census parks on
any source, and the merge brief forbids adjudicating the
four disagreements by dealing facilities. Dealing twelve
invented washrooms to satisfy the canon would have
contradicted the measured record (most City flags read
"N"); leaving §B untouched would have left the suite red
on twelve parks whose state is a measured fact, not a
defect. Settled the estate's way — supersede in place,
in the open, substance pinned rather than dropped:

- §B still asserts a washroom for the WO-8 eleven and the
  two gap parks, exactly as before.
- For the twelve census parks §B now asserts the measured
  state — **no washroom dealt** — under a named list
  (SURVEYED_WITHOUT_WASHROOM) with the reason in a header
  item (I) in the suite's own G/H idiom. If a future lane
  deals one, the suite fails loudly until that lane
  supersedes the list with its own receipt.
- The merge *improves* §A: washrooms #24/#25 previously
  resolved against the gap patch (point-at-patch-point,
  60 m tolerance); they now resolve against the register
  proper, and §A proves both dealt points stand **inside
  the surveyed bounds** — harbour-green's point
  (49.289337, −123.121779) and coal-harbour's
  (49.289966, −123.125019) both inside their registerEntry
  bboxes, recomputed by the suite.

## Test supersessions (all disclosed, all in-place)

Three suites asserted the pre-merge register this merge
by-design replaces; each was superseded in place with a
header history note, following the estate convention the
art lanes used when the building registry grew:

- **tools/parks_gap_test.mjs** (49 → 80 checks): the audit
  count check now reads the patch's 11 as the register *as
  found* and asserts the merged register holds 25; §C's
  no-duplication checks now assert the merged state —
  each patched park registered exactly once, under bounds
  byte-equal to the surveyed registerEntry, its point
  inside its own entry and outside every other (the
  pre-merge absence checks were the same substance aimed
  at a register that no longer exists). parks-gap.json
  itself is untouched — it is the signed audit record.
- **tools/park_survey_test.mjs** (561 checks, count
  unchanged): the register-collision block excludes each
  entry's own merged register entry from its overlap set.
  Substance unchanged: no *other* registered park is
  intersected, and 044's stanley-park overlap still
  recomputes exactly (intersection bbox, areas, share,
  southern strip).
- **tools/washrooms_test.mjs** (247 → 261 checks): the §B
  scoping above, plus header item I. The +14 are the
  twelve measured-state checks and #24/#25's stricter
  register-branch containment checks.

## Proof

- **Probe** (preserved at ~/workspace/skidz-integration-
  parks-scratch/probe.mjs): PARKS holds 25 entries, zero
  duplicate ids; all fourteen surveyed ids resolve with
  bounds and names byte-equal to the survey's shipped
  registerEntry and the exact PARKS field shape; notes
  verbatim for nine, amended only for the five constraint
  (2)/(3) entries (nelson, barclay, sunset-beach,
  david-lam, coopers); assets.js derivation confirmed.
- **Named suites, all green:** parks_gap **80/80** ·
  park_survey **561/561** · washrooms **261/261** ·
  city_records **23/23** · dial_sheet **203/203** ·
  **BOOT OK**.
- **Full regression** (all 151 tools/*_test.mjs, results
  at ~/workspace/skidz-integration-parks-scratch/
  regress-results.txt): **141 GREEN / 10 RED as run, zero
  reds attributable to this merge.** The tree was moving
  under the sweep (the 055, death-cause and ART-028/029
  lanes all landed during it), so the reds were attributed
  individually rather than counted raw:
  - bundle_test, credits_test — CONSOLIDATION-60's
    documented reds (derived-zone count; wall hashes),
    untouched by this lane.
  - integration_closure_test, respawn_body_test,
    secret_loop_test, unwired_world_loop_test — four of
    consolidation-60's start-screen-crash set
    (start-screen.js:108, P0's surface); still RED on the
    settled tree, as is the set's fifth member,
    integration_acceptance_test, which ran GREEN mid-sweep
    and RED again after the ART-028 restoration commits
    landed. None of the five imports parks.js.
  - last_remainders_test — RED as the sweep passed it,
    GREEN (39/39) on re-run: the death-cause integration
    (43ce4e4, 'crabs' enters the vocabulary) landed
    mid-sweep and fixed it. Not this lane's work either
    way.
  - entities_update_test, port_test, spawn_traffic_test —
    proven NOT this merge by clean-worktree attribution
    (HEAD 84b6d16): entities_update runs GREEN there with
    only this lane's files added (its shared-tree red
    rides on other lanes' uncommitted work); port and
    spawn_traffic run RED at pristine HEAD with none of
    this lane's files present — pre-existing at that HEAD.
  - replay_regression, wo104_wo105_live_smoke and
    wo107_cognition (the rest of consolidation-60's
    eleven) ran GREEN — fixed by the P0/F-13/F-15/F-16
    lanes since, recorded here, not claimed by this lane.
  Only three suites in the tree import parks.js at all —
  parks_gap, park_survey, washrooms — and all three are
  green above.

## NOT merged — named remainder

**vanier-park (order 055)** was in flight when this lane
began and **landed during it** (commit 5b353e6;
receipts/RFC004-055.md; the census set 043–055 is now
closed and the survey file holds 15 entries). It is
outside this lane's briefed set (041–054), so it was
**not** merged here — but nothing about it blocks the
identical follow-on step: its registerEntry ships in the
data (OSM relation 17511676, two rings, union bbox, "in
two parcels" note). The follow-on merge is this lane's
step verbatim, plus two riders its receipt makes plain:
its washroom record is 050's combination (City flag "Y",
dealt layer zero, the City's own "Burrard Civic Marina"
site inside the primary ring), so its note takes the
constraint-(3) clause and its id joins washrooms_test's
SURVEYED_WITHOUT_WASHROOM list; and parks_gap_test's
merged-register count moves 25 → 26. park_survey_test's
header note already records that vanier's collision check
runs against the merged register as-is, and it passes
(561/561 with vanier surveyed-but-unregistered).

## Boundary

TEST-VERIFIED in-tree at the data/register level (probe +
six named suites + full regression with attribution).
NOT claimed: in-browser appearance of the fourteen new
grounds — the labelled fallback is the shipped renderer's
own behaviour, but no browser proof exists on this VM
(Chromium state per the playtest receipts); that proof
belongs to the playtest/bundle pipeline. Nothing was
deleted; park-survey.json, parks-gap.json, washrooms.json
and assets.js are byte-untouched by this lane. No dist/
rebuild, no deploy.

## Files

- client/js/parks.js (+102, −0)
- tools/parks_gap_test.mjs (supersession above)
- tools/park_survey_test.mjs (supersession above)
- tools/washrooms_test.mjs (supersession above)
- receipts/INTEGRATION-PARKS-041-054.md (this receipt)
