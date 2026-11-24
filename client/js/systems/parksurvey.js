// parksurvey.js — RFC-004 subproject 041–060 (Parks and
// illustrations), order 041: SURVEYED BOUNDS for the park
// register's gaps.
//
// THE GAP THIS CLOSES: the park register (client/js/parks.js,
// export PARKS) carries real property-line bounds for its 11
// entries, but the two Coal Harbour parks the PARKS-GAP audit
// found (receipts/PARKS-GAP.md) arrived with points only —
// "bounds: null, UNKNOWN — no surveyed property lines for this
// park exist in any estate source… a future lane surveys real
// bounds." This module is that survey for the first gap park:
// Harbour Green Park's boundary is OpenStreetMap way 37057434
// (leisure=park, wikidata Q22596778), carried VERBATIM in
// client/data/park-survey.json (generator preserved at
// ~/workspace/skidz-parksurvey-scratch/build_park_survey.mjs),
// cross-checked against the City of Vancouver parks dataset
// (parkid 21: 1199 W Cordova St, 3.1 ha).
//
// The registerEntry below is in the PARKS field shape exactly
// (id, name, lonW, lonE, latS, latN, note) and its bounds are
// the surveyed polygon's own bounding box — derived from the
// boundary geometry, never padded out from the gap point. The
// polygon itself ships alongside, so a renderer that wants the
// true outline (not the bbox) has it.
//
// CROSS-CHECK, stated plainly: the OSM polygon's area is
// 23,545 m²; the City's published figure is 3.1 ha (31,000 m²)
// — the polygon is 76% of it. The two sources are carried
// side by side and the discrepancy is recorded in the receipt,
// not smoothed: the City hectare is the Park Board's area for
// the park, the polygon is the mapped land boundary, and this
// lane does not adjudicate between them.
//
// NOT wired into the register — integration merges
// registerEntry('harbour-green') into PARKS and registers its
// art (receipts/RFC004-041.md, "Owed to integration"). Nothing
// here edits parks.js, and unknown ids read null, never a
// forked guess.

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
