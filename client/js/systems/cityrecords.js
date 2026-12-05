// cityrecords.js — RFC-004 §1 GEOGRAPHY: CITY PUBLISHED
// RECORDS AS WORLD-COMPILER INPUT (docs/RFC-004.md §1:
// "Vancouver publishes public washroom coordinates and
// sidewalk amenity records — inputs to the world compiler").
//
// THE GAP THIS CLOSES: until this lane, the estate held no
// City of Vancouver dataset at all. WO-15's washrooms were
// hand-anchored from in-repo sources and its data file says so
// ("The estate holds no City of Vancouver public-washrooms
// dataset file"); WO-16's furniture anchors came from OSM.
// RFC-004 names the City's own published records as the
// compiler input. This module is that input layer: the City's
// records, verbatim, clipped to the shipped frame and
// projected with the world's one projection, reconciled
// against the dealt data as a REPORT — never an edit of it.
//
// THE DATA (client/data/city-records.json, generator preserved
// at ~/workspace/skidz-cityrecords-scratch/build_city_records.mjs):
//   - public-washrooms: 161 citywide, 59 in frame. 13 sit
//     within the match tolerance of a dealt WO-15 site; 46 are
//     GAPS — real City washrooms the game never dealt (the
//     Stanley Park fieldhouses, the West End APTs, the
//     downtown Portland Loo). 7 dealt public sites have no
//     City counterpart, including BOTH underground washrooms —
//     the City dataset carries no underground entries, so the
//     RFC's underground pair stays canon-sourced.
//   - drinking-fountains: 106 City points in frame against
//     WO-16's 8 OSM anchors — the City's amenity record is far
//     denser than the dealt furniture.
//   - bike-racks: the City dataset publishes NO coordinates
//     (street number + name + side only, 0 of 1,731 records) —
//     recorded as an address-side inventory, not a coordinate
//     input. WO-16's OSM anchors remain the rack coordinates.
//
// Points here are City coordinates projected onto the frame —
// NOT dealt to open ground the way WO-15 deals its sites. A
// City point can stand inside a footprint; the dealt site
// remains the playable one until an integration lane deals
// the gaps properly.
//
// NOT wired into the live tree yet (integration lane's job):
// data + pure functions, safe to import anywhere.

import CITY_RECORDS from '../../data/city-records.json' with { type: 'json' };

export const CITY_RECORD_DIALS = Object.freeze({
  // Reconciliation tolerances the data file was generated
  // with (carried in its `tolerances` block; these mirror it
  // for readers, the file is the authority).
  washroomMatchM: 150,
  amenityMatchM: 25,
});

export const CITY_RECORDS_META = Object.freeze({
  format: CITY_RECORDS.format,
  provenance: CITY_RECORDS.provenance,
  frame: CITY_RECORDS.frame,
});

// Every City washroom record inside the frame, verbatim City
// fields + projected point + nearest-dealt-site match (or
// null). Match is a nearest-site candidate within tolerance,
// not an identity claim — see the receipt for the pairings
// the tolerance visibly gets wrong.
export function washroomRecords() {
  return CITY_RECORDS.washrooms.records.map((r) => ({ ...r }));
}

// The gaps: City washrooms in frame with no dealt site within
// tolerance. This is the dealing backlog the input exposes.
export function washroomGaps() {
  return CITY_RECORDS.washrooms.records
    .filter((r) => !r.match)
    .map((r) => ({ ...r }));
}

// Dealt public washrooms with no City record near them —
// including both underground sites, which exist in the game
// by RFC canon, not by City publication.
export function dealtPublicUnmatched() {
  return CITY_RECORDS.washrooms.dealtPublicUnmatched.map((w) => ({ ...w }));
}

// Projected City amenity points for one kind:
// 'bikeRacks' (empty — the dataset has no coordinates) or
// 'drinkingFountains'.
export function amenityPoints(kind) {
  const block = CITY_RECORDS.amenities[kind];
  if (!block) return null;
  return block.points.map((p) => ({ ...p, point: { ...p.point } }));
}

// The reconciliation summary for one amenity kind, as
// recorded in the data file.
export function amenitySummary(kind) {
  const block = CITY_RECORDS.amenities[kind];
  if (!block) return null;
  const { points, ...summary } = block;
  return { ...summary };
}

export function washroomSummary() {
  const { records, ...summary } = CITY_RECORDS.washrooms;
  return { ...summary, dealtPublicUnmatched: dealtPublicUnmatched() };
}
