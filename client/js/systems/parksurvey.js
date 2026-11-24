// parksurvey.js — RFC-004 subproject 041–060 (Parks and
// illustrations), orders 041 + 042: SURVEYED BOUNDS for the
// park register's gaps.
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
// Boundaries are carried VERBATIM in
// client/data/park-survey.json (generators preserved at
// ~/workspace/skidz-parksurvey-scratch/build_park_survey.mjs
// and build_park_survey_042.mjs).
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
// 9,500 m² (97%) — the sources nearly agree there. Coal
// Harbour also carries an ADDRESS divergence: the gap patch
// gives 323 Jervis St, the City record 480 Broughton Street;
// the park sits between the two streets and both are carried
// (entry keeps the gap patch's; City's verbatim in the data
// file's provenance).
//
// NOT wired into the register — integration merges each
// registerEntry into PARKS and registers its art
// (receipts/RFC004-041.md + RFC004-042.md, "Owed to
// integration"). Nothing here edits parks.js, and unknown
// ids read null, never a forked guess.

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
/// first pair repeats last), or null.
export function parkPolygon(id) {
  return BY_ID.get(id)?.polygon ?? null;
}

/// { count, ids } over the whole survey.
export function surveySummary() {
  return { count: PARK_SURVEY.entries.length, ids: PARK_SURVEY.entries.map((e) => e.id) };
}
