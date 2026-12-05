// parksurvey.js — RFC-004 subproject 041–060 (Parks and
// illustrations), orders 041 + 042 + 043 + 044 + 045 + 046 +
// 047 + 048 + 049 + 050 + 051 + 052 + 053 + 054 + 055:
// SURVEYED BOUNDS for the park register's gaps.
//
// THE GAP THIS CLOSES: the park register (client/js/parks.js,
// export PARKS) carries real property-line bounds for its 11
// entries, but the two Coal Harbour parks the PARKS-GAP audit
// found (receipts/PARKS-GAP.md) arrived with points only —
// "bounds: null, UNKNOWN — no surveyed property lines for this
// park exist in any estate source… a future lane surveys real
// bounds." This module is that survey, both parks now done:
//   041 Harbour Green Park — OpenStreetMap way 37057434
//       (leisure=park, wikidata Q22596778), cross-checked
//       against the City of Vancouver parks dataset (parkid
//       21: 1199 W Cordova St, 3.1 ha).
//   042 Coal Harbour Park — OpenStreetMap way 120629480
//       (leisure=park), cross-checked against the City parks
//       dataset (parkid 13: 0.95 ha).
// Order 043 starts the audit's other list — the thirteen real
// in-frame parks its name census recorded with NO estate
// source at all (orders 043–055, census order):
//   043 Cathedral Square — OpenStreetMap way 37056022
//       (leisure=park), cross-checked against the City parks
//       dataset (parkid 12: 566 Richards St, 0.27 ha). No gap
//       patch and no washroom exist for it, so its register
//       entry is NEW here, not a patch closure; its address is
//       the City record's, corroborated by the way's own addr
//       tags. Its City googlemapdest point falls 3.3 m SOUTH
//       of the surveyed polygon's southern edge — a routing
//       point at the Dunsmuir St edge, not in the parcel — so
//       this entry carries NO containment claim; the measured
//       near-miss is recorded in the data file instead.
//   044 Devonian Harbour Park — OpenStreetMap way 37056115
//       (leisure=park, wikidata Q22626664), cross-checked
//       against the City parks dataset (parkid 18: 1929 W
//       Georgia St, 4.42 ha). No gap patch and no washroom;
//       its entry address is the City record's (the way
//       carries no addr tags). Its City googlemapdest point
//       falls INSIDE the surveyed polygon — the mirror of
//       043's near-miss. FLAGGED RECONCILIATION: PARKS-GAP
//       recorded this ground as covered by Stanley Park's
//       register bbox, and the surveyed bbox does intersect
//       stanley-park's — measured in the data file (90.4% of
//       the surveyed bbox rect; a 27.7 m southern strip falls
//       south of the register's latS), recorded as the
//       expected overlap it is, not a defect.
//   045 Nelson Park — OpenStreetMap way 37056025
//       (leisure=park, wikidata Q28232802), cross-checked
//       against the City parks dataset (parkid 203: 1030
//       Bute St, 1.16 ha). Third of the thirteen census
//       parks; no gap patch and no washroom; its entry
//       address is the City record's (the way carries no
//       addr tags). Its City googlemapdest point falls
//       INSIDE the surveyed polygon, as 044's did. Its two
//       area sources DIVERGE — polygon 21,663 m² vs the
//       City's 11,600 m², ratio 1.87, outside the band the
//       other four orders fell inside — recorded in the
//       data file as the divergence it is, not smoothed.
//   046 Barclay Heritage Square — OpenStreetMap way 37056114
//       (leisure=park), cross-checked against the City parks
//       dataset (parkid 200: 1433 Barclay St, 0.56 ha).
//       Fourth of the thirteen census parks; no gap patch
//       and no washroom; its entry address is the City
//       record's, corroborated by the way's own addr tags
//       (as 043's was). Its City googlemapdest point falls
//       INSIDE the surveyed polygon, as 044/045's did. TWO
//       divergences ride on this entry: its area sources
//       diverge again — polygon 9,207 m² vs the City's
//       5,600 m², ratio 1.64, outside the band, the same
//       way 045 diverged — and its City washrooms flag is
//       "Y" while NO dealt washroom names the park (043,
//       044 and 045 all carried "N", agreeing with their
//       empty dealt layers). Both are recorded in the data
//       file as measured, not adjudicated.
//   047 Sunset Beach Park — OpenStreetMap way 37063035
//       (leisure=park), cross-checked against the City
//       parks dataset (parkid 207: 1204 Beach Ave,
//       3.61 ha). Fifth of the thirteen census parks; no
//       gap patch and no washroom; its entry address is
//       the City record's (the way carries no addr tags).
//       The census name "Sunset Beach" is the BEACH's OSM
//       name (way 86340766, natural=beach) — the park is
//       "Sunset Beach Park" in both sources. THREE
//       measured relations ride on this entry: its area
//       sources AGREE in magnitude (39,300 m² vs
//       36,100 m², ratio 1.09 — the first census park
//       since 044 to agree); its City googlemapdest point
//       falls OUTSIDE the polygon and its bbox (91.4 m
//       west, 208.3 m north, 270.6 m from the boundary —
//       inside the neighbouring English Bay Beach Park's
//       bbox), so NO containment is claimed, a larger
//       miss than 043's 3.3 m near-miss; and its City
//       washrooms flag is "Y" beside a dealt layer naming
//       it zero times, while the City's own washroom
//       dataset carries a site for this park ("Concession",
//       match: null) whose point falls INSIDE the
//       polygon. It is also the first waterfront census
//       park: against the estate's true coastline
//       (client/data/coal-harbour-shore.json) its boundary
//       TOUCHES the shore and 31 coastline points (way
//       591277597) fall inside the polygon. All recorded
//       in the data file as measured, not adjudicated.
//   048 Alexandra Park — OpenStreetMap way 117240645
//       (leisure=park), cross-checked against the City
//       parks dataset (parkid 199: 1755 Beach Ave,
//       0.55 ha). Sixth of the thirteen census parks; no
//       gap patch and no washroom; its entry address is
//       the City record's, corroborated by the way's own
//       addr tags (as 043/046's were). 047's bbox sweep
//       had sighted this way; 048 re-probed from the
//       census name and the name query returned it — the
//       sighting confirmed, not taken on trust. Its City
//       googlemapdest point falls INSIDE the surveyed
//       polygon, as 044/045/046's did. Its area sources
//       AGREE in magnitude (7,244 m² vs 5,500 m², ratio
//       1.32, as 047 agreed). Its washrooms flag is "N"
//       and every source agrees the dealt layer is empty
//       — no dealt washroom, and no City washroom site
//       either (047's third half is absent). And it
//       carries a shore relation of the opposite sign to
//       047's: against the estate's true coastline its
//       boundary does NOT touch — no coastline point
//       falls inside and the nearest approach is 79.7 m,
//       the parcel standing across Beach Ave from the
//       water.
//   049 Morton Park — OpenStreetMap ways 362291266
//       (leisure=park, name:en/name:ko) and 363907229
//       (leisure=park), cross-checked against the City
//       parks dataset (parkid 202: 1800 Morton Ave,
//       0.22 ha). Seventh of the thirteen census parks;
//       no gap patch and no washroom; its entry address
//       is the City record's alone (NEITHER way carries
//       addr tags). The survey's first TWO-PARCEL
//       boundary: OSM maps the park as two disjoint
//       leisure=park ways bearing its name — the
//       primary parcel (29 vertices, 2,754 m², the City
//       googlemapdest standing inside it) and a second
//       parcel south of it (19 vertices, 422 m²),
//       14.3 m apart at nearest approach. The entry's
//       polygon is the primary parcel; the second ships
//       in additionalParcels; the register bounds are
//       the parcels' union bbox. Its area sources AGREE
//       on the COMBINED figure (3,176 m² vs 2,200 m²,
//       ratio 1.44). Its washrooms flag is "N" and
//       every source agrees the dealt layer is empty,
//       as 048's did. And its shore relation is 048's
//       clearance over both parcels: no coastline point
//       inside either, nearest approach 71 m.
//   050 David Lam Park — OpenStreetMap way 37055742
//       (leisure=park, addr tags aboard), cross-checked
//       against the City parks dataset (parkid 16: 1300
//       Pacific Blvd, 4.34 ha). Eighth of the thirteen
//       census parks; no gap patch and no washroom; its
//       entry address is the City record's, corroborated
//       by the way's own addr tags (as 043/046/048's
//       were). The name was counted before the entry was
//       shaped (049's lesson): exactly one leisure=park
//       way bears it — the name's only other OSM bearer
//       in frame is a Mobi bike docking station node,
//       not the park. Its City googlemapdest point falls
//       INSIDE the surveyed polygon, as 044/045/046/
//       048/049's did. Its area sources agree more
//       closely than any earlier order's — polygon
//       43,466 m² vs the City's 43,400 m², ratio 1.00.
//       Its washrooms flag repeats 046's disagreement
//       WITH 047's third half (flag "Y", dealt layer
//       zero, and the City's own washroom site —
//       "West side", match: null — standing inside the
//       polygon). And it is the survey's second
//       SHORE-TOUCH park after 047: against the estate's
//       true coastline its boundary touches the False
//       Creek shore and 12 coastline points (way
//       850028420) fall inside the polygon. All recorded
//       in the data file as measured, not adjudicated.
//   051 George Wainborn Park — OpenStreetMap way 37055593
//       (leisure=park, wikidata Q5545799 — the park's
//       own), cross-checked against the City parks
//       dataset (parkid 225: 450 Beach Crescent,
//       2.49 ha). Ninth of the thirteen census parks; no
//       gap patch and no washroom; its entry address is
//       the City record's alone (the way carries no addr
//       tags, as 044/045/047's did not). The name was
//       counted before the entry was shaped (049's
//       lesson) and the count is the cleanest in the
//       survey: exactly one element of any kind in frame
//       bears the name — the way itself (no second
//       parcel as 049 had, no namesake node as 050 had).
//       Its City googlemapdest point falls INSIDE the
//       surveyed polygon, as 044–050's did. Its area
//       sources AGREE (23,853 m² vs 24,900 m², ratio
//       0.96). Its washrooms flag is "N" and every
//       source agrees the dealt layer is empty — no
//       dealt washroom, and no City washroom site either
//       (047's third half is absent), as 048/049
//       recorded. And its shore relation is a NEAR
//       clearance, the survey's closest: against the
//       estate's true coastline no coastline point falls
//       inside, but the boundary's nearest approach is
//       only 8.5 m — the parcel's seaward edge stands
//       just off the water, neither 047/050's touch
//       (0 m) nor 048/049's wide clearances (79.7 m /
//       71 m). All recorded in the data file as
//       measured, not adjudicated.
//   052 Emery Barnes Park — OpenStreetMap way 37055818
//       (leisure=park), cross-checked against the City
//       parks dataset (parkid 20: 1170 Richards Street,
//       0.85 ha). Tenth of the thirteen census parks; no
//       gap patch and no washroom; its entry address is
//       the City record's alone (the way carries no addr
//       tags, as 044/045/047/051's did not). The name
//       was counted before the entry was shaped (049's
//       lesson) and the count is as clean as 051's:
//       exactly one element of any kind in frame bears
//       the name — the way itself (no second parcel as
//       049 had, no namesake node as 050 had, no
//       wikidata). Its City googlemapdest point falls
//       INSIDE the surveyed polygon, as 044–051's did.
//       Its area sources AGREE (10,357 m² vs 8,500 m²,
//       ratio 1.22, as 043's did). Its washrooms flag is
//       "N" and every source agrees the dealt layer is
//       empty — no dealt washroom, and no City washroom
//       site either (047's third half is absent), as
//       048/049/051 recorded. And its shore relation is
//       the survey's first INLAND clearance: against
//       the estate's true coastline no coastline point
//       falls inside, and the boundary's nearest
//       approach is 450.4 m — the widest clearance in
//       the survey, a Downtown parcel's distance across
//       the grid to the nearest mapped waterline,
//       recorded anyway rather than left unasked
//       because the park is inland. All recorded in
//       the data file as measured, not adjudicated.
//   053 Coopers' Park — OpenStreetMap way 37058200
//       (leisure=park), cross-checked against the City
//       parks dataset (parkid 14: 1020 Marinaside
//       Crescent, 1.71 ha). Eleventh of the thirteen
//       census parks; no gap patch and no washroom; its
//       entry address is CORROBORATED — the City
//       record's and the way's own addr tags (1020 /
//       Marinaside Crescent) agree, as 043/046/048/
//       050's did. The name was counted before the
//       entry was shaped (049's lesson) and the count
//       is as clean as 051/052's: exactly one element
//       of any kind in frame bears the name — the way
//       itself (no second parcel as 049 had, no
//       namesake node as 050 had, no wikidata; its
//       website tag points at the City's own ParkFinder
//       page for this park). Its City googlemapdest
//       point falls INSIDE the surveyed polygon, as
//       044–052's did. Its area sources AGREE
//       (23,543 m² vs 17,100 m², ratio 1.38). Its
//       washrooms carry a combination no earlier order
//       had: the City flag is "N" and the dealt layer
//       names it zero times — those two agree — but
//       the City's own washroom dataset carries a site
//       for it (a Portland Loo, match: null) standing
//       INSIDE the polygon, so the City's two halves
//       disagree with each other while the dealt layer
//       sides with the flag. And its shore relation is
//       a TOUCH, the survey's third: the boundary
//       touches the true coastline and 10 coastline
//       points fall inside — 1 of way 5455076 and 9 of
//       way 850028420, the False Creek shore — the
//       first touch spanning two coastline ways, on
//       the parcel that runs beneath the Cambie
//       Bridge. All recorded in the data file as
//       measured, not adjudicated.
//   054 Creekside Park — OpenStreetMap ways 37058199
//       (leisure=park, name:en/name:ko) and 363059124
//       (leisure=park, name:en/name:ko), cross-checked
//       against the City parks dataset (parkid 15: 1455
//       Quebec Street, 2.53 ha). Twelfth of the thirteen
//       census parks; no gap patch and no washroom; its
//       entry address is the City record's alone
//       (NEITHER way carries addr tags, as 044/045/047/
//       049/051/052's did not). The survey's SECOND
//       TWO-PARCEL boundary (049's Morton Park was the
//       first): the primary parcel (36 vertices,
//       16,025 m², the City googlemapdest standing
//       inside it, 40.5 m from its boundary) and a
//       second parcel south of it (47 vertices,
//       8,202 m²), disjoint, 16.5 m apart; the register
//       bounds are the parcels' union bbox. Its area
//       sources AGREE on the COMBINED figure
//       (24,227 m² vs 25,300 m², ratio 0.96 — neither
//       parcel alone is the park's area). Its washroom
//       sources agree on EVERY source, the City's two
//       halves checked against each other per 053's
//       lesson: flag "N", no City washroom site, dealt
//       layer empty — no disagreement to carry. And
//       its shore relation is a TOUCH on BOTH parcels,
//       the survey's fourth: the boundaries touch the
//       true coastline at the head of False Creek and
//       13 coastline points fall inside the two
//       parcels combined, spanning FOUR coastline
//       ways (the primary holds 4 — 1 of way 236020242,
//       3 of way 1223181903; the second holds 9 — 1 of
//       way 850173145, 8 of way 1182582796) — the
//       first touch spanning four ways, and the first
//       on a two-parcel park. All recorded in the data
//       file as measured, not adjudicated.
//   055 Vanier Park — OpenStreetMap RELATION 17511676
//       (leisure=park multipolygon, wikidata Q7914902 —
//       the park's own), cross-checked against the City
//       parks dataset (parkid 120: 1000 Chestnut Street,
//       16.95 ha). Thirteenth and LAST of the thirteen
//       census parks — with this entry the census set is
//       CLOSED: every real in-frame park the PARKS-GAP
//       name census recorded with no estate source now
//       has surveyed bounds in this file. No gap patch
//       and no washroom; its entry address is the City
//       record's alone (the relation carries no addr
//       tags and its member ways are untagged). The
//       survey's first RELATION boundary and its third
//       TWO-PARCEL structure: the relation's two outer
//       member ways are each closed rings — the primary
//       (way 23198536, 124 vertices, 198,785 m², the
//       City googlemapdest standing inside it) and a
//       second ring (way 1275791647, 40 vertices,
//       12,118 m²) standing in a concavity of the
//       primary's outline, disjoint, 6.9 m apart; the
//       register bounds are the rings' union bbox. The
//       name's only other OSM bearer is a Mobi bike
//       docking station way (1410217314, ref 0077), a
//       namesake, not the park (050's lesson). Its area
//       sources AGREE on the COMBINED figure
//       (210,903 m² vs 169,500 m², ratio 1.24 — neither
//       ring alone is the park's area). Its washrooms
//       repeat 050's combination: flag "Y", dealt layer
//       zero, and the City's own washroom site
//       ("Burrard Civic Marina", match: null) standing
//       inside the primary ring — the City's halves
//       agreeing with each other, per 053's lesson.
//       And its shore relation is a TOUCH on the
//       primary ring only, the survey's fifth: the
//       boundary touches the true coastline at the
//       mouth of False Creek and 12 coastline points
//       fall inside, spanning two ways (6 of 174556220,
//       6 of 849900151); the second ring holds none and
//       stands 218.1 m clear. All recorded in the data
//       file as measured, not adjudicated.
// Boundaries are carried VERBATIM in
// client/data/park-survey.json (generators preserved at
// ~/workspace/skidz-parksurvey-scratch/build_park_survey.mjs,
// build_park_survey_042.mjs, build_park_survey_043.mjs,
// build_park_survey_044.mjs, build_park_survey_045.mjs,
// build_park_survey_046.mjs, build_park_survey_047.mjs,
// build_park_survey_048.mjs, build_park_survey_049.mjs,
// build_park_survey_050.mjs,
// build_park_survey_051.mjs,
// build_park_survey_052.mjs,
// build_park_survey_053.mjs,
// build_park_survey_054.mjs and
// build_park_survey_055.mjs).
//
// Each registerEntry is in the PARKS field shape exactly
// (id, name, lonW, lonE, latS, latN, note) and its bounds are
// the surveyed polygon's own bounding box — derived from the
// boundary geometry, never padded out from the gap point. The
// polygons themselves ship alongside, so a renderer that wants
// the true outline (not the bbox) has it.
//
// CROSS-CHECKS, stated plainly (041's honesty rule — both
// figures ship side by side, this lane does not adjudicate):
// Harbour Green's OSM polygon is 23,545 m² vs the City's
// 31,000 m² (76%). Coal Harbour's is 9,228 m² vs the City's
// 9,500 m² (97%) — the sources nearly agree there. Devonian
// Harbour's is 43,277 m² vs the City's 44,200 m² (98%). Coal
// Harbour also carries an ADDRESS divergence: the gap patch
// gives 323 Jervis St, the City record 480 Broughton Street;
// the park sits between the two streets and both are carried
// (entry keeps the gap patch's; City's verbatim in the data
// file's provenance). Nelson Park's divergence is AREA, not
// address: 21,663 m² vs 11,600 m² (ratio 1.87) — both figures
// on record in the data file's checks.areaDivergence.
// Barclay Heritage Square's is area again — 9,207 m² vs
// 5,600 m² (ratio 1.64, checks.areaDivergence) — plus a
// WASHROOM-FLAG disagreement no earlier order carried: the
// City record flags washrooms "Y" for parkid 200, the dealt
// washroom layer names the park zero times
// (checks.washroomFlag). Sunset Beach Park's areas agree
// (39,300 m² vs 36,100 m², ratio 1.09); its disagreements
// are the dest point (outside the bbox entirely —
// checks.cityDestPointOutside) and the same washroom flag
// at parkid 207, with the City's own washroom site standing
// inside the polygon unmatched (checks.washroomFlag) — and
// it carries the survey's first SHORE relation: boundary
// touching the true coastline, 31 coastline points inside
// (checks.shoreRelation). Alexandra Park's areas agree
// (7,244 m² vs 5,500 m², ratio 1.32); its washrooms flag
// "N" agrees with its empty dealt layer on every source;
// and its shore relation is the clearance, not the touch:
// no coastline point inside, nearest approach 79.7 m
// (checks.shoreRelation). Morton Park's areas agree on
// the combined figure of its two parcels (3,176 m² vs
// 2,200 m², ratio 1.44 — neither parcel alone is the
// park's area); its washrooms flag "N" agrees with its
// empty dealt layer on every source; its shore relation
// is the clearance over both parcels (no coastline point
// inside either, nearest approach 71 m); and its
// two-parcel structure is on record with both parcels'
// figures, their disjointness and their 14.3 m gap
// (checks.twoParcels). David Lam Park's areas agree the
// closest of any order (43,466 m² vs 43,400 m², ratio
// 1.00); its washroom flag repeats Sunset Beach's
// three-half disagreement (flag "Y", dealt layer zero,
// the City's own "West side" site inside the polygon —
// checks.washroomFlag); and its shore relation is 047's
// touch on a second shore: the boundary touches the
// true coastline on False Creek and 12 coastline points
// fall inside (checks.shoreRelation). George Wainborn
// Park's areas agree (23,853 m² vs 24,900 m², ratio
// 0.96); its washrooms flag "N" agrees with its empty
// dealt layer on every source; and its shore relation
// is the survey's closest clearance: no coastline point
// inside, nearest approach 8.5 m — the parcel stands
// just off the water (checks.shoreRelation). Emery
// Barnes Park's areas agree (10,357 m² vs 8,500 m²,
// ratio 1.22); its washrooms flag "N" agrees with its
// empty dealt layer on every source; and its shore
// relation is the survey's widest clearance, of the
// inland kind: no coastline point inside, nearest
// approach 450.4 m — the parcel stands across the
// Downtown grid from the nearest water
// (checks.shoreRelation). Coopers' Park's areas agree
// (23,543 m² vs 17,100 m², ratio 1.38); its washroom
// record is the survey's new combination — flag "N"
// and an empty dealt layer agreeing, while the City's
// own washroom dataset stands a Portland Loo inside
// the polygon unmatched, the City's halves disagreeing
// with each other (checks.washroomFlag); and its shore
// relation is the survey's third touch, its first on
// two coastline ways: boundary touching the true
// coastline, 10 coastline points inside (1 of way
// 5455076, 9 of way 850028420 — checks.shoreRelation).
// Creekside Park's areas agree on the combined figure
// of its two parcels (24,227 m² vs 25,300 m², ratio
// 0.96 — neither parcel alone is the park's area); its
// washrooms flag "N" agrees with its empty dealt layer
// on every source, the City's own washroom dataset
// carrying no site either (the City's halves agree with
// each other, checked per 053's lesson); and its shore
// relation is the survey's fourth touch, its first
// spanning four coastline ways and its first on both
// parcels of a two-parcel park: boundaries touching
// the true coastline, 13 coastline points inside the
// two parcels combined (4 in the primary — 1 of way
// 236020242, 3 of way 1223181903; 9 in the second — 1
// of way 850173145, 8 of way 1182582796 —
// checks.shoreRelation, split in checks.twoParcels).
// Vanier Park's areas agree on the combined figure of
// its relation's two outer rings (210,903 m² vs
// 169,500 m², ratio 1.24 — neither ring alone is the
// park's area); its washroom record is 050's
// combination — flag "Y" and an empty dealt layer,
// with the City's own "Burrard Civic Marina" washroom
// site standing inside the primary ring unmatched, the
// City's halves agreeing with each other
// (checks.washroomFlag); its two-ring structure is on
// record with both rings' figures, their disjointness
// and their 6.9 m gap (checks.twoParcels); and its
// shore relation is the survey's fifth touch, on the
// primary ring only: boundary touching the true
// coastline, 12 coastline points inside spanning two
// ways (6 of way 174556220, 6 of way 849900151), the
// second ring holding none and standing 218.1 m clear
// (checks.shoreRelation, split in checks.twoParcels).
//
// NOT wired into the register — integration merges each
// registerEntry into PARKS and registers its art
// (receipts/RFC004-041.md + RFC004-042.md + RFC004-043.md +
// RFC004-044.md + RFC004-045.md + RFC004-046.md +
// RFC004-047.md + RFC004-048.md + RFC004-049.md +
// RFC004-050.md + RFC004-051.md + RFC004-052.md +
// RFC004-053.md + RFC004-054.md + RFC004-055.md,
// "Owed to integration").
// Nothing here edits
// parks.js, and unknown ids read null, never a forked guess.

import PARK_SURVEY from '../../data/park-survey.json' with { type: 'json' };

const BY_ID = new Map(PARK_SURVEY.entries.map((e) => [e.id, e]));

/// All surveyed entries, in data order.
export function surveyedParks() {
  return PARK_SURVEY.entries;
}

/// One surveyed entry (registerEntry + polygon + area +
/// provenance), or null for an id the survey does not hold.
export function surveyedPark(id) {
  return BY_ID.get(id) ?? null;
}

/// The entry in the PARKS register's own field shape, ready
/// for integration to merge into client/js/parks.js — or null.
export function registerEntry(id) {
  return BY_ID.get(id)?.registerEntry ?? null;
}

/// The surveyed boundary polygon ([lon, lat] pairs, closed —
/// first pair repeats last), or null. For the two-parcel
/// parks (morton-park 049, creekside-park 054, vanier-park
/// 055 — the third's parcels are the two outer rings of
/// OSM relation 17511676) this is the PRIMARY parcel; the
/// second parcel ships in the entry's
/// additionalParcels[0].polygon.
export function parkPolygon(id) {
  return BY_ID.get(id)?.polygon ?? null;
}

/// { count, ids } over the whole survey.
export function surveySummary() {
  return { count: PARK_SURVEY.entries.length, ids: PARK_SURVEY.entries.map((e) => e.id) };
}
