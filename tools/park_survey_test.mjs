// PARK SURVEY proof — client/data/park-survey.json against its
// sources: the gap patch it closes (client/data/parks-gap.json),
// the dealt washrooms that stand in the parks
// (client/data/washrooms.json), the register it feeds
// (client/js/parks.js, export PARKS) and the frame in
// client/js/map.js over DTES_DATA.meta. Every bound, area and
// containment claim in the file is recomputed here from the
// polygons it carries — nothing is taken on the file's word.
// INTEGRATION SUPERSESSION (receipts/INTEGRATION-PARKS-041-
// 054.md): the fourteen surveyed parks of orders 041–054
// have since been merged into the register this suite
// checks against. The register-collision block below
// therefore excludes each entry's own merged register
// entry from its overlap set — the check's substance is
// unchanged: no OTHER registered park is intersected,
// except 044's recorded stanley-park overlap, recomputed
// exactly as before. (055 vanier-park, surveyed after the
// merge set was fixed, has since been registered by the
// follow-on merge, receipts/INTEGRATION-PARKS-055.md; its
// own entry is excluded from its overlap set by the same
// rule, and it intersects no other registered park.)
// The fetches are not re-run (tests do not hit the network);
// the generators are preserved at
// ~/workspace/skidz-parksurvey-scratch/build_park_survey.mjs
// (041), build_park_survey_042.mjs (042),
// build_park_survey_043.mjs (043),
// build_park_survey_044.mjs (044),
// build_park_survey_045.mjs (045),
// build_park_survey_046.mjs (046),
// build_park_survey_047.mjs (047),
// build_park_survey_048.mjs (048),
// build_park_survey_049.mjs (049),
// build_park_survey_050.mjs (050),
// build_park_survey_051.mjs (051),
// build_park_survey_052.mjs (052),
// build_park_survey_053.mjs (053),
// build_park_survey_054.mjs (054) and
// build_park_survey_055.mjs (055).
// Orders covered: 041 harbour-green, 042 coal-harbour,
// 043 cathedral-square, 044 devonian-harbour, 045 nelson-park,
// 046 barclay-heritage-square, 047 sunset-beach,
// 048 alexandra-park, 049 morton-park, 050 david-lam-park,
// 051 george-wainborn-park, 052 emery-barnes-park,
// 053 coopers-park, 054 creekside-park, 055 vanier-park.
// The first two close gap-patch bounds (gap point + dealt
// washroom as containment anchors); 043, 044, 045 and 046 are
// census parks — no gap patch, no washroom — so their
// per-entry recomputations take the shapes their data
// supports (see the 043/044 blocks below). 044 additionally
// carries the flagged register overlap PARKS-GAP predicted:
// its surveyed bbox intersects stanley-park's register bbox,
// measured and recorded, so its no-collision check is the
// overlap recomputation. 045's two area sources DIVERGE
// (ratio 1.87, outside the 0.5–1.5 band the other four fell
// inside) — its area check proves the recorded divergence is
// the measured one, not a smoothed agreement. 046 shares
// 045's area divergence (ratio 1.64) and 044's dest-inside
// shape, takes its address corroboration from the way's addr
// tags like 043, and adds a disagreement no earlier order
// carried: its City washrooms flag is "Y" beside a dealt
// washroom layer that names the park zero times — its check
// proves both halves of that disagreement are the measured
// ones. 047's areas AGREE (ratio 1.09, inside the band);
// its dest point misses the parcel entirely — outside the
// bbox on two axes, 270.6 m from the nearest boundary
// point — taking its own 'city-dest-outside' anchor shape;
// its washroom flag repeats 046's disagreement with a
// third half (the City's own washroom site from
// client/data/city-records.json stands inside the polygon,
// match: null); and it carries the survey's first
// shoreRelation — the boundary touches the true coastline
// in client/data/coal-harbour-shore.json and 31 coastline
// points fall inside the polygon, recomputed from that
// file here. 048 shares 044/045/046's dest-inside shape
// and 043/046's addr corroboration; its areas AGREE
// (ratio 1.32, inside the band, as 047's did); its
// washrooms flag "N" agrees with its empty dealt layer
// on every source (no dealt washroom AND no City
// washroom site — 047's third half absent, asserted in
// the generator and stated in the receipt); and its
// shoreRelation is a CLEARANCE, not a touch: no
// coastline point falls inside and the boundary's
// nearest approach to the true coastline recomputes to
// 79.7 m here. 049 shares 044/045/046/048's dest-inside
// shape (the point stands in the PRIMARY parcel, named
// in its record) and 048's shoreClearance (no coastline
// point inside, nearest approach 71 m — computed over
// BOTH parcels' boundaries); its areas AGREE on the
// COMBINED figure (3,176 m² vs 2,200 m², ratio 1.44,
// inside the band); its washrooms flag "N" agrees with
// its empty dealt layer on every source, as 048's did;
// and it carries the survey's first TWO-PARCEL boundary:
// OSM maps the park as two disjoint leisure=park ways
// bearing its name (362291266 + 363907229, 14.3 m
// apart), the second parcel shipping verbatim in
// additionalParcels and the register bounds taken as
// the parcels' union bbox — its twoParcels block
// recomputes both parcels, their disjointness, the gap
// and the combined area from the shipped polygons.
// 050 shares 044/045/046/048/049's dest-inside shape and
// 043/046/048's addr corroboration (1300 Pacific
// Boulevard, both sources); its areas AGREE at ratio
// 1.00 (43,466 m² vs 43,400 m² — the closest agreement
// in the survey); it repeats 046's washroomFlag
// divergence WITH 047's cityWashroomSiteInside third
// half (flag "Y", dealt layer zero, the City's own
// "West side" site — match: null — inside the polygon);
// and its shoreRelation is 047's TOUCH on a second
// shore: the boundary touches the true coastline on
// False Creek and 12 coastline points (way 850028420)
// fall inside the polygon, recomputed from the shore
// file here. 051 shares 044/045/046/048/049/050's
// dest-inside shape; its address rests on the City
// record alone (450 Beach Crescent — the way carries
// no addr tags, as 044/045/047's did not); its areas
// AGREE (ratio 0.96 — 23,853 m² vs 24,900 m²); its
// washrooms flag "N" agrees with its empty dealt layer
// on every source, as 048/049's did (no dealt washroom
// AND no City washroom site); the name count is the
// cleanest in the survey (exactly one bearer of any
// kind — the way itself, wikidata Q5545799, the park's
// own); and its shore relation is a NEAR clearance,
// the survey's closest: NO coastline point falls
// inside and the boundary's nearest approach to the
// true coastline recomputes to 8.5 m here — neither
// 047/050's touch (0 m) nor 048/049's wide clearances
// (79.7 m / 71 m), so it takes its own shoreNearMiss
// shape below rather than shoreClearance's >50 m band.
// 052 shares 044/045/046/048/049/050/051's dest-inside
// shape; its address rests on the City record alone
// (1170 Richards Street — the way carries no addr
// tags, as 044/045/047/051's did not); its areas AGREE
// (ratio 1.22 — 10,357 m² vs 8,500 m²); its washrooms
// flag "N" agrees with its empty dealt layer on every
// source, as 048/049/051's did (no dealt washroom AND
// no City washroom site); the name count is as clean
// as 051's (exactly one bearer of any kind — the way
// itself, no wikidata); and its shore relation is the
// survey's first INLAND clearance: NO coastline point
// falls inside and the boundary's nearest approach to
// the true coastline recomputes to 450.4 m here — the
// widest clearance in the survey, a downtown parcel's
// distance across the grid to the nearest mapped
// waterline, taking the shoreClearance shape (its
// >50 m band fits a clearance this wide). 053 shares
// 044–052's dest-inside shape and 043/046/048/050's
// addr corroboration (1020 Marinaside Crescent, both
// sources); its areas AGREE (ratio 1.38, inside the
// band); its washroom record is a combination no
// earlier order carried — the City flag is "N" and
// the dealt layer names it zero times (those two
// agree, as 048/049/051/052's did), yet the City's
// own washroom dataset carries a site for it (a
// Portland Loo, match: null) standing INSIDE the
// polygon, so 047's third half is present without
// 046/047/050's flag disagreement and the City's two
// halves disagree with each other — its
// cityWashroomSiteInside block below therefore runs
// WITHOUT the washroomFlagDivergence block; and its
// shoreRelation is the survey's third TOUCH (047
// English Bay, 050 False Creek) and its first touch
// spanning TWO coastline ways: the boundary touches
// the true coastline and 10 coastline points fall
// inside — 1 of way 5455076 and 9 of way 850028420,
// recomputed from the shore file here. 054 shares
// 044–053's dest-inside shape (the point stands in
// the PRIMARY parcel, named in its record, as 049
// named it) and carries the survey's SECOND two-parcel
// boundary: OSM maps the park as two disjoint
// leisure=park ways bearing its name (37058199 +
// 363059124, 16.5 m apart), the second shipping in
// additionalParcels, the register bounds the union
// bbox, the area figure the parcels' combined area
// (24,227 m², ratio 0.96 — agreement) — its
// twoParcels block recomputes both parcels, their
// disjointness, the gap and the combined area, as
// 049's did. Its washrooms agree on every source —
// flag "N", dealt layer zero, AND no City washroom
// site, the City's two halves checked against each
// other per 053's lesson — recomputed in its
// washroomAgreement block below. And its shoreRelation
// is the survey's fourth TOUCH and its first spanning
// FOUR coastline ways, on BOTH parcels: the combined
// 13 coastline points inside (4 in the primary — 1 of
// way 236020242, 3 of way 1223181903; 9 in the second
// — 1 of way 850173145, 8 of way 1182582796) and both
// boundaries at 0 m recompute in the shoreRelation
// block (which for a two-parcel entry runs over BOTH
// parcels) and in the twoParcels block's per-parcel
// split. 055 shares 044–054's dest-inside shape (the
// point stands in the PRIMARY parcel, named in its
// record, as 049/054 named it) and carries the
// survey's THIRD two-parcel boundary and its first
// RELATION boundary: OSM maps the park as one
// multipolygon relation (17511676, wikidata
// Q7914902 — the park's own) whose two outer ways are
// each closed rings (23198536 primary, 124 vertices,
// 198,785 m²; 1275791647 second, 40 vertices,
// 12,118 m²; disjoint, 6.9 m apart; the area figure
// the COMBINED 210,903 m², ratio 1.24 — agreement) —
// its twoParcels block recomputes both rings, their
// disjointness, the gap and the combined area, as
// 049/054's did, with the parcels[0] identity check
// generalized to the primary ring's way id (the
// entry's boundary provenance is the relation's, so
// 055's facts carry parcelOsmId beside osmId). It
// repeats 050's washroom combination —
// washroomFlagDivergence WITH cityWashroomSiteInside
// (flag "Y", dealt layer zero, the City's own
// "Burrard Civic Marina" site — match: null — inside
// the primary ring; the City's halves checked
// against each other per 053's lesson, recomputed in
// the two standing blocks). And its shoreRelation is
// the survey's fifth TOUCH, on the primary ring
// only, spanning two coastline ways (12 points
// inside: 6 of way 174556220, 6 of way 849900151;
// the second ring holds none and stands 218.1 m
// clear, recomputed in the twoParcels block's
// per-parcel split). With 055 the thirteen-park
// census set is CLOSED — no census park remains
// unsurveyed.
// Run: node tools/park_survey_test.mjs
import SURVEY from '../client/data/park-survey.json' with { type: 'json' };
import GAP from '../client/data/parks-gap.json' with { type: 'json' };
import DEALT from '../client/data/washrooms.json' with { type: 'json' };
import CITYREC from '../client/data/city-records.json' with { type: 'json' };
import SHORE from '../client/data/coal-harbour-shore.json' with { type: 'json' };
import { PARKS } from '../client/js/parks.js';
import { DTES_DATA } from '../client/js/dtes-places.js';
import {
  surveyedParks, surveyedPark, registerEntry, parkPolygon, surveySummary,
} from '../client/js/systems/parksurvey.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}

const { pixelsPerMeter: PPM, originLat: OLAT, originLon: OLON } = DTES_DATA.meta;
const LS = 111320 * Math.cos(OLAT * Math.PI / 180);
const projectLon = (lon) => (lon - OLON) * LS * PPM;
const projectLat = (lat) => (OLAT - lat) * 111320 * PPM;
const WORLD_W = Math.ceil(projectLon(-123.075));
const WORLD_H = Math.ceil(projectLat(49.269));

function pointInPolygon(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function polygonAreaM2(poly) {
  let twice = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const ax = projectLon(poly[i][0]), ay = projectLat(poly[i][1]);
    const bx = projectLon(poly[i + 1][0]), by = projectLat(poly[i + 1][1]);
    twice += ax * by - bx * ay;
  }
  return Math.round(Math.abs(twice) / 2 / (PPM * PPM));
}

function rectAreaM2(b) {
  return Math.round(Math.abs(
    (projectLon(b.lonE) - projectLon(b.lonW)) *
    (projectLat(b.latS) - projectLat(b.latN))) / (PPM * PPM));
}

function pointSegDistM(lon, lat, a, b) {
  const X = projectLon(lon), Y = projectLat(lat);
  const ax = projectLon(a[0]), ay = projectLat(a[1]);
  const bx = projectLon(b[0]), by = projectLat(b[1]);
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((X - ax) * dx + (Y - ay) * dy) / L));
  return Math.hypot(X - (ax + t * dx), Y - (ay + t * dy)) / PPM;
}

function segSegDistM(a, b, c, d) {
  return Math.min(
    pointSegDistM(a[0], a[1], c, d), pointSegDistM(b[0], b[1], c, d),
    pointSegDistM(c[0], c[1], a, b), pointSegDistM(d[0], d[1], a, b));
}

// ---- the file's own shape ---------------------------------------
ok(SURVEY.format === 'skidz-park-survey/1', 'format tag is skidz-park-survey/1');
ok(SURVEY.entries.length === 15, 'exactly fifteen surveyed entries (041 + 042 + 043 + 044 + 045 + 046 + 047 + 048 + 049 + 050 + 051 + 052 + 053 + 054 + 055)');

// Per-park facts, each traceable to a named source: the gap
// patch (address, point), the dealt washroom (id, parkId), the
// OSM way (id, vertices), the City parks record (parkid, ha).
// 043 has no gap patch and no washroom — its address source is
// the City record and its anchor shape is 'city-dest' (the
// dest point falls OUTSIDE its polygon). 044's shape is
// 'city-dest-inside' (the point falls inside) plus the flagged
// registerOverlap PARKS-GAP predicted for it. 045 shares
// 044's 'city-dest-inside' shape (no register overlap) and
// adds areaDivergence: its polygon/City area ratio (1.87)
// falls OUTSIDE the magnitude band, on record. 046 shares
// that shape and the divergence (1.64), is addrCorroborated
// (the way's addr tags match the City record, as 043's do),
// and carries washroomFlagDivergence: City flag "Y", dealt
// layer naming the park zero times. 047 takes the
// 'city-dest-outside' shape (its dest point misses the
// bbox entirely — destOutside carries the measured
// offsets), repeats the washroomFlagDivergence with
// cityWashroomSiteInside (the City's own washroom site
// stands inside the polygon, unmatched), and adds
// shoreRelation: the boundary touches the true coastline
// and 31 of its points fall inside. 048 shares the
// 'city-dest-inside' shape and addrCorroborated (1755
// Beach Avenue, both sources), and adds shoreClearance:
// NO coastline point falls inside and the boundary's
// nearest approach to the true coastline is 79.7 m —
// the clearance recomputed, the opposite sign of 047's
// touch. 049 shares the 'city-dest-inside' shape and
// shoreClearance (71 m, over both parcels) and adds
// twoParcels: OSM maps the park as TWO disjoint
// leisure=park ways bearing its name — the entry's
// polygon is the primary parcel (362291266, the dest
// point's parcel), the second (363907229) ships in
// additionalParcels, the register bounds are the union
// bbox, and the area figure is the parcels' combined
// area (3,176 m², ratio 1.44 — agreement). 050 shares
// the 'city-dest-inside' shape and addrCorroborated
// (1300 Pacific Boulevard, both sources), agrees on
// area at ratio 1.00 (43,466 m² vs 43,400 m² — the
// survey's closest), and carries BOTH of the survey's
// standing disagreements at once: washroomFlagDivergence
// (City flag "Y", dealt layer zero) with
// cityWashroomSiteInside (the City's own "West side"
// site, match: null, inside the polygon), and a
// shoreRelation TOUCH (12 coastline points of False
// Creek way 850028420 inside, boundary at 0 m). 051
// shares the 'city-dest-inside' shape and takes its
// address from the City record alone (the way carries
// no addr tags); it agrees on area (ratio 0.96) and on
// washrooms on every source (flag "N", dealt layer
// zero, no City washroom site — the agreement 048/049
// recorded); and it adds shoreNearMiss: NO coastline
// point falls inside and the boundary's nearest
// approach is 8.5 m — the survey's closest clearance,
// an order of magnitude nearer than 048/049's, so the
// shoreClearance block's >50 m band does not fit it
// and its recomputation takes its own block below.
// 052 shares the 'city-dest-inside' shape and takes
// its address from the City record alone (the way
// carries no addr tags); it agrees on area (ratio
// 1.22) and on washrooms on every source (flag "N",
// dealt layer zero, no City washroom site — the
// agreement 048/049/051 recorded); and it takes
// shoreClearance at the opposite extreme from 051's
// near miss: NO coastline point falls inside and the
// boundary's nearest approach is 450.4 m — the
// widest clearance in the survey, because the parcel
// is INLAND (Richards at Davie, Downtown), recomputed
// in the shoreClearance block below. 053 shares the
// 'city-dest-inside' shape and addrCorroborated (1020
// Marinaside Crescent, the way's addr tags matching
// the City record, as 043/046/048/050's do); it
// agrees on area (ratio 1.38); it carries
// cityWashroomSiteInside WITHOUT
// washroomFlagDivergence — its City flag is "N" and
// its dealt layer is empty, yet the City's own
// washroom site (a Portland Loo, match: null) stands
// inside the polygon, the City's halves disagreeing
// with each other; and it carries a shoreRelation
// TOUCH spanning two coastline ways (10 points
// inside: 1 of way 5455076, 9 of way 850028420).
// 054 shares the 'city-dest-inside' shape (the dest
// point stands in the PRIMARY parcel) and takes its
// address from the City record alone (1455 Quebec
// Street — NEITHER way carries addr tags); it
// carries twoParcels, the survey's second (37058199
// primary, 36 vertices, 16,025 m²; 363059124 second,
// 47 vertices, 8,202 m²; disjoint, 16.5 m apart; the
// area figure the COMBINED 24,227 m², ratio 0.96 —
// agreement); it carries washroomAgreement: flag
// "N", dealt layer zero, no City washroom site —
// the City's halves agreeing with each other, per
// 053's lesson; and it carries a shoreRelation
// TOUCH over BOTH parcels (combined 13 points
// inside spanning four coastline ways; the second
// parcel's own split — 9 points, ways 850173145 +
// 1182582796 — rides in twoParcels as
// secondCoastlinePointsInside / secondCoastlineWayIds,
// and 049's facts carry the same fields at 0 / [] so
// the twoParcels block's coastline check is one
// shape for both two-parcel parks). 055 shares the
// 'city-dest-inside' shape (the dest point stands in
// the PRIMARY parcel) and takes its address from the
// City record alone (1000 Chestnut Street — the
// relation carries no addr tags and its member ways
// are untagged); it carries twoParcels, the survey's
// third (23198536 primary ring, 124 vertices,
// 198,785 m²; 1275791647 second ring, 40 vertices,
// 12,118 m²; disjoint, 6.9 m apart; the area figure
// the COMBINED 210,903 m², ratio 1.24 — agreement),
// with parcelOsmId naming the primary ring's way
// because the entry's boundary provenance (osmId)
// is the RELATION's (17511676, wikidata Q7914902,
// the park's own); it repeats 050's
// washroomFlagDivergence WITH cityWashroomSiteInside
// (flag "Y", dealt layer zero, the City's own
// "Burrard Civic Marina" site inside the primary
// ring — the City's halves agreeing with each other,
// per 053's lesson); it carries a shoreRelation
// TOUCH on the primary ring only (12 points inside
// spanning two coastline ways — 174556220 +
// 849900151; the second ring's split rides in
// twoParcels as secondCoastlinePointsInside /
// secondCoastlineWayIds at 0 / [], as 049's did);
// and it CLOSES the census set — the thirteenth of
// the thirteen.
const FACTS = [
  {
    id: 'harbour-green', name: 'Harbour Green Park',
    address: '1199 W Cordova St, Vancouver, BC', addressSource: 'the gap patch',
    anchors: 'gap+washroom',
    washroomId: 'harbour-green-park', washroomLabel: '#24',
    osmId: 37057434, wikidata: 'Q22596778', vertices: 31,
    parkid: 21, cityHectare: 3.1, cityM2: 31000,
  },
  {
    id: 'coal-harbour', name: 'Coal Harbour Park',
    address: '323 Jervis St, Vancouver, BC', addressSource: 'the gap patch',
    anchors: 'gap+washroom',
    washroomId: 'coal-harbour-park', washroomLabel: '#25',
    osmId: 120629480, wikidata: null, vertices: 25,
    parkid: 13, cityHectare: 0.95, cityM2: 9500,
  },
  {
    id: 'cathedral-square', name: 'Cathedral Square',
    address: '566 Richards St, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest',
    washroomId: null, washroomLabel: null,
    osmId: 37056022, wikidata: null, vertices: 15,
    parkid: 12, cityHectare: 0.27, cityM2: 2700,
  },
  {
    id: 'devonian-harbour', name: 'Devonian Harbour Park',
    address: '1929 W Georgia St, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside', registerOverlap: 'stanley-park',
    washroomId: null, washroomLabel: null,
    osmId: 37056115, wikidata: 'Q22626664', vertices: 79,
    parkid: 18, cityHectare: 4.42, cityM2: 44200,
  },
  {
    id: 'nelson-park', name: 'Nelson Park',
    address: '1030 Bute St, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside', areaDivergence: 1.87,
    washroomId: null, washroomLabel: null,
    osmId: 37056025, wikidata: 'Q28232802', vertices: 31,
    parkid: 203, cityHectare: 1.16, cityM2: 11600,
  },
  {
    id: 'barclay-heritage-square', name: 'Barclay Heritage Square',
    address: '1433 Barclay St, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside', areaDivergence: 1.64,
    addrCorroborated: '1433', washroomFlagDivergence: true,
    washroomId: null, washroomLabel: null,
    osmId: 37056114, wikidata: null, vertices: 55,
    parkid: 200, cityHectare: 0.56, cityM2: 5600,
  },
  {
    id: 'sunset-beach', name: 'Sunset Beach Park',
    address: '1204 Beach Ave, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-outside',
    destOutside: { westM: 91.4, northM: 208.3, nearestM: 270.6 },
    washroomFlagDivergence: true, cityWashroomSiteInside: true,
    shoreRelation: { pointsInside: 31, wayIds: [591277597] },
    washroomId: null, washroomLabel: null,
    osmId: 37063035, wikidata: null, vertices: 54,
    parkid: 207, cityHectare: 3.61, cityM2: 36100,
  },
  {
    id: 'alexandra-park', name: 'Alexandra Park',
    address: '1755 Beach Ave, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    addrCorroborated: '1755',
    shoreClearance: { pointsInside: 0, minDistanceM: 79.7 },
    washroomId: null, washroomLabel: null,
    osmId: 117240645, wikidata: null, vertices: 25,
    parkid: 199, cityHectare: 0.55, cityM2: 5500,
  },
  {
    id: 'morton-park', name: 'Morton Park',
    address: '1800 Morton Ave, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    twoParcels: { secondOsmId: 363907229, secondVertices: 19, primaryAreaM2: 2754, secondAreaM2: 422, gapM: 14.3, secondCoastlinePointsInside: 0, secondCoastlineWayIds: [] },
    shoreClearance: { pointsInside: 0, minDistanceM: 71 },
    washroomId: null, washroomLabel: null,
    osmId: 362291266, wikidata: null, vertices: 29,
    parkid: 202, cityHectare: 0.22, cityM2: 2200,
  },
  {
    id: 'david-lam-park', name: 'David Lam Park',
    address: '1300 Pacific Blvd, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    addrCorroborated: '1300', washroomFlagDivergence: true, cityWashroomSiteInside: true,
    shoreRelation: { pointsInside: 12, wayIds: [850028420] },
    washroomId: null, washroomLabel: null,
    osmId: 37055742, wikidata: null, vertices: 94,
    parkid: 16, cityHectare: 4.34, cityM2: 43400,
  },
  {
    id: 'george-wainborn-park', name: 'George Wainborn Park',
    address: '450 Beach Crescent, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    shoreNearMiss: { pointsInside: 0, minDistanceM: 8.5 },
    washroomId: null, washroomLabel: null,
    osmId: 37055593, wikidata: 'Q5545799', vertices: 61,
    parkid: 225, cityHectare: 2.49, cityM2: 24900,
  },
  {
    id: 'emery-barnes-park', name: 'Emery Barnes Park',
    address: '1170 Richards Street, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    shoreClearance: { pointsInside: 0, minDistanceM: 450.4 },
    washroomId: null, washroomLabel: null,
    osmId: 37055818, wikidata: null, vertices: 21,
    parkid: 20, cityHectare: 0.85, cityM2: 8500,
  },
  {
    id: 'coopers-park', name: "Coopers' Park",
    address: '1020 Marinaside Crescent, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    addrCorroborated: '1020', cityWashroomSiteInside: true,
    shoreRelation: { pointsInside: 10, wayIds: [5455076, 850028420] },
    washroomId: null, washroomLabel: null,
    osmId: 37058200, wikidata: null, vertices: 65,
    parkid: 14, cityHectare: 1.71, cityM2: 17100,
  },
  {
    id: 'creekside-park', name: 'Creekside Park',
    address: '1455 Quebec Street, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    twoParcels: { secondOsmId: 363059124, secondVertices: 47, primaryAreaM2: 16025, secondAreaM2: 8202, gapM: 16.5, secondCoastlinePointsInside: 9, secondCoastlineWayIds: [850173145, 1182582796] },
    washroomAgreement: true,
    shoreRelation: { pointsInside: 13, wayIds: [236020242, 850173145, 1182582796, 1223181903] },
    washroomId: null, washroomLabel: null,
    osmId: 37058199, wikidata: null, vertices: 36,
    parkid: 15, cityHectare: 2.53, cityM2: 25300,
  },
  {
    id: 'vanier-park', name: 'Vanier Park',
    address: '1000 Chestnut Street, Vancouver, BC', addressSource: 'the City record',
    anchors: 'city-dest-inside',
    parcelOsmId: 23198536,
    twoParcels: { secondOsmId: 1275791647, secondVertices: 40, primaryAreaM2: 198785, secondAreaM2: 12118, gapM: 6.9, secondCoastlinePointsInside: 0, secondCoastlineWayIds: [] },
    washroomFlagDivergence: true, cityWashroomSiteInside: true,
    shoreRelation: { pointsInside: 12, wayIds: [174556220, 849900151] },
    washroomId: null, washroomLabel: null,
    osmId: 17511676, wikidata: 'Q7914902', vertices: 124,
    parkid: 120, cityHectare: 16.95, cityM2: 169500,
  },
];

const registerKeys = Object.keys(PARKS[0]).sort().join(',');
const entriesById = new Map();

for (const f of FACTS) {
  const e = SURVEY.entries.find((x) => x.id === f.id);
  entriesById.set(f.id, e);
  ok(!!e, `survey carries an entry for ${f.id}`);
  if (!e) continue;
  ok(e.name === f.name, `${f.id}: entry name is ${f.name}`);
  ok(e.address === f.address, `${f.id}: address matches ${f.addressSource}`);

  // ---- the polygon ---------------------------------------------
  const poly = e.polygon;
  ok(poly.length === f.vertices && poly.length >= 4, `${f.id}: polygon carries the surveyed boundary (${poly.length} vertices)`);
  ok(e.provenance.boundary.vertices === poly.length, `${f.id}: provenance vertex count matches the polygon`);
  ok(poly[0][0] === poly[poly.length - 1][0] && poly[0][1] === poly[poly.length - 1][1], `${f.id}: polygon is closed`);
  ok(poly.every(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat) &&
    lon >= OLON && lon <= -123.075 && lat >= 49.269 && lat <= OLAT), `${f.id}: every vertex is finite and in frame`);

  // ---- bounds are the polygon's own bbox -------------------------
  const lons = poly.map((p) => p[0]), lats = poly.map((p) => p[1]);
  let bb = { lonW: Math.min(...lons), lonE: Math.max(...lons), latS: Math.min(...lats), latN: Math.max(...lats) };
  if (f.twoParcels) {
    // 049's register bounds are the UNION bbox of its two
    // surveyed parcels — the parcels' own bbox, derived
    // from the boundary geometry, never padded.
    const p2 = e.additionalParcels[0].polygon;
    const l2 = p2.map((p) => p[0]), t2 = p2.map((p) => p[1]);
    bb = {
      lonW: Math.min(bb.lonW, ...l2), lonE: Math.max(bb.lonE, ...l2),
      latS: Math.min(bb.latS, ...t2), latN: Math.max(bb.latN, ...t2),
    };
  }
  const re = e.registerEntry;
  ok(re.lonW === bb.lonW && re.lonE === bb.lonE && re.latS === bb.latS && re.latN === bb.latN,
    f.twoParcels
      ? `${f.id}: registerEntry bounds are exactly the UNION bbox of the two surveyed parcels (recomputed)`
      : `${f.id}: registerEntry bounds are exactly the polygon bbox (recomputed)`);
  ok(re.lonW < re.lonE && re.latS < re.latN, `${f.id}: bounds are well-ordered`);
  ok(Object.keys(re).sort().join(',') === registerKeys,
    `${f.id}: registerEntry carries exactly the PARKS field shape (${registerKeys})`);

  // ---- the anchors the bounds exist to contain -------------------
  if (f.anchors === 'gap+washroom') {
    const gapPark = GAP.parks.find((p) => p.id === f.id);
    ok(gapPark.point.lon >= bb.lonW && gapPark.point.lon <= bb.lonE &&
       gapPark.point.lat >= bb.latS && gapPark.point.lat <= bb.latN, `${f.id}: gap point inside the bbox`);
    ok(pointInPolygon(gapPark.point.lon, gapPark.point.lat, poly), `${f.id}: gap point inside the surveyed polygon`);
    const wash = DEALT.washrooms.find((w) => w.id === f.washroomId);
    ok(wash.parkId === f.id, `${f.id}: washroom ${f.washroomLabel} already names this park`);
    ok(pointInPolygon(wash.anchor.lon, wash.anchor.lat, poly), `${f.id}: washroom ${f.washroomLabel} anchor inside the surveyed polygon`);
    ok(e.checks.gapPointInsidePolygon === true && e.checks.washroomAnchorInsidePolygon === true,
      `${f.id}: the file's own containment flags agree with the recomputation`);
  } else if (f.anchors === 'city-dest-inside') {
    // 044/045/046's shape: no gap point, no washroom. The City
    // record's googlemapdest falls INSIDE the polygon — the
    // mirror of 043's near-miss — and the file records the
    // inside as the inside it is. The register overlap this
    // park carries is recomputed in the collision block
    // below, not here.
    const dest = e.provenance.cityRecord.googlemapdest;
    ok(pointInPolygon(dest.lon, dest.lat, poly), `${f.id}: City dest point IS inside the polygon (recomputed)`);
    ok(e.checks.cityDestPointInsidePolygon === true,
      `${f.id}: the file's own flag records the point as inside, agreeing with the recomputation`);
    ok(!GAP.parks.some((p) => p.id === f.id) && !DEALT.washrooms.some((w) => w.parkId === f.id),
      `${f.id}: no gap patch and no dealt washroom name this park (the census-only starting evidence)`);
    ok(typeof e.provenance.census === 'string' && e.provenance.census.includes('PARKS-GAP'),
      `${f.id}: provenance names the PARKS-GAP census as the starting evidence`);
  } else if (f.anchors === 'city-dest-outside') {
    // 047's shape: no gap point, no washroom. The City
    // record's googlemapdest falls OUTSIDE the polygon and
    // outside its bbox — west and north of the parcel —
    // 270.6 m from the nearest boundary point, inside the
    // neighbouring English Bay Beach Park's bbox (that half
    // was proven live by the generator's fetch of way
    // 37063024; the offsets and the miss itself recompute
    // here from the shipped polygon). No containment is
    // claimed; the file records the miss as measured.
    const dest = e.provenance.cityRecord.googlemapdest;
    ok(!pointInPolygon(dest.lon, dest.lat, poly), `${f.id}: City dest point is NOT inside the polygon (no containment claimed)`);
    ok(dest.lon < bb.lonW && dest.lat > bb.latN,
      `${f.id}: City dest point sits west AND north of the bbox, outside it on two axes`);
    const westM = Math.round((bb.lonW - dest.lon) * LS * 10) / 10;
    const northM = Math.round((dest.lat - bb.latN) * 111320 * 10) / 10;
    ok(Math.abs(westM - e.checks.cityDestPointOutside.westOfBboxM) <= 0.2 &&
       Math.abs(westM - f.destOutside.westM) <= 0.2,
      `${f.id}: dest point's west offset recomputes (${westM} m beyond the west edge)`);
    ok(Math.abs(northM - e.checks.cityDestPointOutside.northOfBboxM) <= 0.2 &&
       Math.abs(northM - f.destOutside.northM) <= 0.2,
      `${f.id}: dest point's north offset recomputes (${northM} m beyond the north edge)`);
    let nearestM = Infinity;
    for (let i = 0; i < poly.length - 1; i++) {
      nearestM = Math.min(nearestM, pointSegDistM(dest.lon, dest.lat, poly[i], poly[i + 1]));
    }
    ok(Math.abs(nearestM - e.checks.cityDestPointOutside.nearestDistanceToPolygonM) <= 1.0 &&
       Math.abs(nearestM - f.destOutside.nearestM) <= 1.0,
      `${f.id}: dest point's nearest distance to the boundary recomputes (${Math.round(nearestM * 10) / 10} m — the miss on record)`);
    ok(e.checks.cityDestPointInsidePolygon === false &&
       e.checks.cityDestPointOutside.fallsInNeighbourBbox.includes('37063024'),
      `${f.id}: the file's own record names the miss and the neighbouring bbox it lands in (English Bay Beach Park, way 37063024)`);
    ok(!GAP.parks.some((p) => p.id === f.id) && !DEALT.washrooms.some((w) => w.parkId === f.id),
      `${f.id}: no gap patch and no dealt washroom name this park (the census-only starting evidence)`);
    ok(typeof e.provenance.census === 'string' && e.provenance.census.includes('PARKS-GAP') &&
       e.provenance.census.includes('86340766'),
      `${f.id}: provenance names the PARKS-GAP census as the starting evidence and the beach way (86340766) that carries the census name`);
  } else {
    // 043's shape: no gap point, no washroom. The one
    // independent named point — the City record's
    // googlemapdest — falls OUTSIDE the polygon, 3.3 m south
    // of the southern edge (a routing point at the Dunsmuir
    // St edge). The recomputation proves the near-miss is
    // this park's own point and that the file records it as
    // the outside it is — no containment is claimed.
    const dest = e.provenance.cityRecord.googlemapdest;
    ok(!pointInPolygon(dest.lon, dest.lat, poly), `${f.id}: City dest point is NOT inside the polygon (no containment claimed)`);
    ok(dest.lon >= bb.lonW && dest.lon <= bb.lonE && dest.lat < bb.latS,
      `${f.id}: City dest point sits due south of the polygon, within its longitude span`);
    const offsetM = Math.round((bb.latS - dest.lat) * 111320 * 10) / 10;
    ok(offsetM > 0 && offsetM < 10 && Math.abs(offsetM - e.checks.cityDestPointSouthOffsetM) <= 0.1,
      `${f.id}: dest point's south offset recomputes (${offsetM} m — the near-miss on record)`);
    ok(e.checks.cityDestPointInsidePolygon === false,
      `${f.id}: the file's own flag records the point as outside, not smoothed into an inside`);
    ok(!GAP.parks.some((p) => p.id === f.id) && !DEALT.washrooms.some((w) => w.parkId === f.id),
      `${f.id}: no gap patch and no dealt washroom name this park (the census-only starting evidence)`);
    ok(e.provenance.boundary.tags['addr:housenumber'] === '566' &&
       e.provenance.boundary.tags['addr:street'] === e.provenance.cityRecord.streetname,
      `${f.id}: OSM addr tags corroborate the City record's address`);
    ok(typeof e.provenance.census === 'string' && e.provenance.census.includes('PARKS-GAP'),
      `${f.id}: provenance names the PARKS-GAP census as the starting evidence`);
  }

  // ---- 046's + 047's extra measured relations -------------------
  if (f.addrCorroborated) {
    // Like 043: the OSM way carries addr tags and they agree
    // with the City record — the address has two sources.
    ok(e.provenance.boundary.tags['addr:housenumber'] === f.addrCorroborated &&
       e.provenance.boundary.tags['addr:street'] === e.provenance.cityRecord.streetname,
      `${f.id}: OSM addr tags corroborate the City record's address`);
  }
  if (f.washroomFlagDivergence) {
    // 046's disagreement no earlier order carried: the City
    // record flags washrooms "Y" for this park, yet the dealt
    // washroom layer names it zero times and no dealt anchor
    // falls inside the polygon. Both halves recomputed here;
    // the file's own washroomFlag record must carry both.
    const wf = e.checks.washroomFlag;
    ok(e.provenance.cityRecord.washrooms === 'Y' && wf && wf.cityRecordFlag === 'Y',
      `${f.id}: City washrooms flag "Y" carried verbatim, in the provenance and in checks.washroomFlag`);
    ok(wf.dealtWashroomsNamingPark === 0 &&
       !DEALT.washrooms.some((w) => w.parkId === f.id) &&
       !DEALT.washrooms.some((w) => w.anchor && pointInPolygon(w.anchor.lon, w.anchor.lat, poly)),
      `${f.id}: dealt washroom layer names this park ZERO times and no dealt anchor falls inside (recomputed) — the flag disagreement is the record, not adjudicated`);
  }
  if (f.cityWashroomSiteInside) {
    // 047's third half of the washroom disagreement: the
    // City's own washroom dataset (city-records.json)
    // carries a site for this park — "Concession",
    // match: null, one of that lane's 46 gaps — and its
    // point falls INSIDE the surveyed polygon. Recomputed
    // here from the shipped city-records file.
    const sites = CITYREC.washrooms.records.filter((r) => r.parkName === f.name);
    ok(sites.length === 1 && sites[0].match === null,
      `${f.id}: exactly one City washroom site names this park in city-records.json, unmatched (one of the 46 gaps)`);
    ok(sites.length === 1 && pointInPolygon(sites[0].lon, sites[0].lat, poly) &&
       e.checks.washroomFlag.cityWashroomSiteInsidePolygon === true,
      `${f.id}: the City washroom site's point falls INSIDE the surveyed polygon (recomputed) — the site and the flag's relation to it are on record in checks.washroomFlag, not adjudicated`);
  }
  if (f.shoreRelation) {
    // 047's shore relation, the survey's first: against
    // the estate's true coastline (coal-harbour-shore.json,
    // the SHORE-PULL lane's verbatim OSM coastline), the
    // boundary TOUCHES the coastline and coastline points
    // fall INSIDE the polygon. Both halves recomputed here
    // from the shipped shore file. For a two-parcel entry
    // (054) the record is the COMBINED relation over both
    // parcels — as 049's clearance record was over both —
    // so the recomputation runs over both polygons and
    // the coastline way ids compare sorted (four ways,
    // two parcels; the per-parcel split recomputes in
    // the twoParcels block).
    const shorePolys = f.twoParcels ? [poly, e.additionalParcels[0].polygon] : [poly];
    let insideCount = 0;
    const insideWays = new Set();
    for (const sp of shorePolys) {
      for (const pl of SHORE.polylines) {
        for (const p of pl.points) {
          if (pointInPolygon(p[0], p[1], sp)) { insideCount += 1; insideWays.add(pl.wayId); }
        }
      }
    }
    const waysJoin = f.twoParcels
      ? [...insideWays].sort((x, y) => x - y).join(',')
      : [...insideWays].join(',');
    const factsWaysJoin = f.twoParcels
      ? [...f.shoreRelation.wayIds].sort((x, y) => x - y).join(',')
      : f.shoreRelation.wayIds.join(',');
    const fileWaysJoin = f.twoParcels
      ? [...e.checks.shoreRelation.coastlineWayIdsInside].sort((x, y) => x - y).join(',')
      : e.checks.shoreRelation.coastlineWayIdsInside.join(',');
    ok(insideCount === f.shoreRelation.pointsInside &&
       waysJoin === factsWaysJoin &&
       e.checks.shoreRelation.coastlinePointsInsidePolygon === insideCount &&
       fileWaysJoin === waysJoin,
      `${f.id}: ${insideCount} coastline points fall inside ${f.twoParcels ? 'the two parcels combined' : 'the polygon'} (recomputed), of way ${[...insideWays].join(',')} — the true coastline on record`);
    let minDistM = Infinity;
    for (const sp of shorePolys) {
      for (let i = 0; i < sp.length - 1; i++) {
        for (const pl of SHORE.polylines) {
          for (let j = 0; j < pl.points.length - 1; j++) {
            minDistM = Math.min(minDistM, segSegDistM(sp[i], sp[i + 1], pl.points[j], pl.points[j + 1]));
          }
        }
      }
    }
    ok(minDistM <= 0.5 && Math.abs(minDistM - e.checks.shoreRelation.minBoundaryDistanceM) <= 0.5,
      `${f.id}: the surveyed boundary TOUCHES the true coastline (min distance ${Math.round(minDistM * 10) / 10} m, recomputed)`);
  }
  if (f.shoreClearance) {
    // 048's shore relation, the opposite sign of 047's:
    // against the estate's true coastline
    // (coal-harbour-shore.json), NO coastline point falls
    // inside the polygon and the boundary's nearest
    // approach is a measured CLEARANCE — the parcel
    // stands across Beach Ave from the water. Both halves
    // recomputed here from the shipped shore file.
    let insideCount = 0;
    const insideWays = new Set();
    for (const pl of SHORE.polylines) {
      for (const p of pl.points) {
        if (pointInPolygon(p[0], p[1], poly)) { insideCount += 1; insideWays.add(pl.wayId); }
      }
    }
    ok(insideCount === f.shoreClearance.pointsInside && insideWays.size === 0 &&
       e.checks.shoreRelation.coastlinePointsInsidePolygon === 0 &&
       e.checks.shoreRelation.coastlineWayIdsInside.length === 0,
      `${f.id}: NO coastline points fall inside the polygon (recomputed) — no shore ground is claimed for this parcel`);
    let minDistM = Infinity;
    for (let i = 0; i < poly.length - 1; i++) {
      for (const pl of SHORE.polylines) {
        for (let j = 0; j < pl.points.length - 1; j++) {
          minDistM = Math.min(minDistM, segSegDistM(poly[i], poly[i + 1], pl.points[j], pl.points[j + 1]));
        }
      }
    }
    ok(minDistM > 50 && Math.abs(minDistM - e.checks.shoreRelation.minBoundaryDistanceM) <= 0.5 &&
       Math.abs(minDistM - f.shoreClearance.minDistanceM) <= 0.5,
      `${f.id}: the surveyed boundary stands CLEAR of the true coastline (nearest approach ${Math.round(minDistM * 10) / 10} m, recomputed — the clearance on record, not a touch)`);
    // And the washroom agreement's third source: the
    // City's own washroom dataset carries NO site for
    // this park either (047's third half is absent —
    // every source agrees the layer is empty).
    const sites = CITYREC.washrooms.records.filter((r) => r.parkName === f.name);
    ok(sites.length === 0 && e.provenance.cityRecord.washrooms === 'N',
      `${f.id}: no City washroom site names this park in city-records.json and the City flag is "N" — the empty dealt layer agrees on every source`);
  }
  if (f.shoreNearMiss) {
    // 051's shore relation, a third sign beside 047's
    // touch and 048's clearance: against the estate's
    // true coastline (coal-harbour-shore.json), NO
    // coastline point falls inside the polygon — but
    // the boundary's nearest approach is only 8.5 m,
    // the survey's closest clearance, an order of
    // magnitude nearer than 048/049's 79.7 m / 71 m:
    // the parcel's seaward edge stands just off the
    // mapped waterline, a seawall's width apart. The
    // band asserted here is the measured one (clear of
    // the water, but near), not shoreClearance's
    // >50 m. Both halves recomputed here from the
    // shipped shore file.
    let insideCount = 0;
    const insideWays = new Set();
    for (const pl of SHORE.polylines) {
      for (const p of pl.points) {
        if (pointInPolygon(p[0], p[1], poly)) { insideCount += 1; insideWays.add(pl.wayId); }
      }
    }
    ok(insideCount === f.shoreNearMiss.pointsInside && insideWays.size === 0 &&
       e.checks.shoreRelation.coastlinePointsInsidePolygon === 0 &&
       e.checks.shoreRelation.coastlineWayIdsInside.length === 0,
      `${f.id}: NO coastline points fall inside the polygon (recomputed) — no shore ground is claimed for this parcel`);
    let minDistM = Infinity;
    for (let i = 0; i < poly.length - 1; i++) {
      for (const pl of SHORE.polylines) {
        for (let j = 0; j < pl.points.length - 1; j++) {
          minDistM = Math.min(minDistM, segSegDistM(poly[i], poly[i + 1], pl.points[j], pl.points[j + 1]));
        }
      }
    }
    ok(minDistM > 0.5 && minDistM < 25 && Math.abs(minDistM - e.checks.shoreRelation.minBoundaryDistanceM) <= 0.5 &&
       Math.abs(minDistM - f.shoreNearMiss.minDistanceM) <= 0.5,
      `${f.id}: the surveyed boundary stands just clear of the true coastline (nearest approach ${Math.round(minDistM * 10) / 10} m, recomputed — the survey's closest clearance, not a touch and not a wide clearance)`);
    // And the washroom agreement's third source, as in
    // the shoreClearance block: the City's own washroom
    // dataset carries NO site for this park either
    // (047's third half is absent — every source agrees
    // the layer is empty).
    const sites = CITYREC.washrooms.records.filter((r) => r.parkName === f.name);
    ok(sites.length === 0 && e.provenance.cityRecord.washrooms === 'N',
      `${f.id}: no City washroom site names this park in city-records.json and the City flag is "N" — the empty dealt layer agrees on every source`);
  }
  if (f.twoParcels) {
    // 049's structural first: the park's OSM boundary is
    // TWO disjoint leisure=park ways bearing its name.
    // The second parcel ships verbatim in
    // additionalParcels; both parcels' figures, their
    // disjointness, the gap between them and the dest
    // point's parcel all recompute here from the shipped
    // polygons — nothing is taken on the file's word.
    const tp = e.checks.twoParcels;
    ok(Array.isArray(e.additionalParcels) && e.additionalParcels.length === 1,
      `${f.id}: exactly one additional parcel ships beside the primary polygon`);
    const second = e.additionalParcels[0];
    const p2 = second.polygon;
    ok(second.osmId === f.twoParcels.secondOsmId && e.provenance.secondParcel.osmId === f.twoParcels.secondOsmId &&
       e.provenance.secondParcel.vertices === p2.length,
      `${f.id}: the additional parcel is OSM way ${f.twoParcels.secondOsmId}, in the data and in the provenance`);
    ok(p2.length === f.twoParcels.secondVertices && p2[0][0] === p2[p2.length - 1][0] && p2[0][1] === p2[p2.length - 1][1],
      `${f.id}: second parcel polygon is closed and carries its surveyed boundary (${p2.length} vertices)`);
    ok(p2.every(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat) &&
      lon >= OLON && lon <= -123.075 && lat >= 49.269 && lat <= OLAT),
      `${f.id}: every second-parcel vertex is finite and in frame`);
    const area1 = polygonAreaM2(poly);
    const area2 = polygonAreaM2(p2);
    ok(Math.abs(area1 - f.twoParcels.primaryAreaM2) <= 1 && Math.abs(area2 - f.twoParcels.secondAreaM2) <= 1,
      `${f.id}: both parcels' areas recompute (primary ${area1} m2, second ${area2} m2)`);
    ok(tp && tp.disjoint === true && tp.registerBoundsAreUnionBbox === true &&
       tp.parcels[0].osmId === (f.parcelOsmId ?? f.osmId) && tp.parcels[1].osmId === f.twoParcels.secondOsmId &&
       Math.abs(tp.parcels[0].areaM2 - area1) <= 1 && Math.abs(tp.parcels[1].areaM2 - area2) <= 1 &&
       tp.combinedAreaM2 === e.area.osmPolygonM2 && Math.abs(tp.combinedAreaM2 - (area1 + area2)) <= 1,
      `${f.id}: the file's own twoParcels record carries the recomputed parcel figures and the combined area`);
    ok(!p2.some((p) => pointInPolygon(p[0], p[1], poly)) && !poly.some((p) => pointInPolygon(p[0], p[1], p2)),
      `${f.id}: the two parcels are DISJOINT — no vertex of either falls inside the other (recomputed)`);
    let gapM = Infinity;
    for (let i = 0; i < poly.length - 1; i++) {
      for (let j = 0; j < p2.length - 1; j++) {
        gapM = Math.min(gapM, segSegDistM(poly[i], poly[i + 1], p2[j], p2[j + 1]));
      }
    }
    ok(Math.abs(gapM - tp.minBoundaryGapM) <= 0.5 && Math.abs(gapM - f.twoParcels.gapM) <= 0.5,
      `${f.id}: the parcels' nearest approach recomputes (${Math.round(gapM * 10) / 10} m — the gap on record)`);
    const dest = e.provenance.cityRecord.googlemapdest;
    ok(!pointInPolygon(dest.lon, dest.lat, p2),
      `${f.id}: the City dest point does NOT fall in the second parcel — it stands in the primary, as recorded`);
    let inside2 = 0;
    const ways2 = new Set();
    for (const pl of SHORE.polylines) {
      for (const p of pl.points) {
        if (pointInPolygon(p[0], p[1], p2)) { inside2 += 1; ways2.add(pl.wayId); }
      }
    }
    ok(inside2 === f.twoParcels.secondCoastlinePointsInside &&
       [...ways2].sort((x, y) => x - y).join(',') === [...f.twoParcels.secondCoastlineWayIds].sort((x, y) => x - y).join(','),
      `${f.id}: coastline points inside the second parcel recompute (${inside2} of way ${[...ways2].join(',') || 'none'} — the per-parcel shore split on record in checks.twoParcels; 049's second parcel holds none, 054's holds 9)`);
  }
  if (f.washroomAgreement) {
    // 054's washroom record: agreement on every source,
    // with 053's lesson applied — the City's two halves
    // checked against EACH OTHER, not only against the
    // dealt layer. The City parks flag is "N"; the
    // City's own washroom dataset (city-records.json)
    // carries NO site for this park (its halves agree);
    // the dealt layer names the park zero times and no
    // dealt anchor falls inside any parcel. (048/049/
    // 051/052's agreement is asserted inside their
    // shore blocks; a two-parcel touch entry takes its
    // own block.) All halves recomputed here.
    const parcels = f.twoParcels ? [poly, e.additionalParcels[0].polygon] : [poly];
    ok(e.provenance.cityRecord.washrooms === 'N' && !('washroomFlag' in e.checks),
      `${f.id}: City washrooms flag "N" carried verbatim and no washroomFlag record is carried — agreement is the record, as at 048/049`);
    ok(!DEALT.washrooms.some((w) => w.parkId === f.id) &&
       !DEALT.washrooms.some((w) => w.anchor && parcels.some((sp) => pointInPolygon(w.anchor.lon, w.anchor.lat, sp))),
      `${f.id}: dealt washroom layer names this park ZERO times and no dealt anchor falls inside any parcel (recomputed)`);
    const sites = CITYREC.washrooms.records.filter((r) => r.parkName === f.name);
    ok(sites.length === 0,
      `${f.id}: no City washroom site names this park in city-records.json — the City's two halves agree with each other and with the dealt layer (053's check, run and passed)`);
  }

  // ---- area cross-check (City hectare vs polygon) -----------------
  const areaM2 = polygonAreaM2(poly);
  if (f.twoParcels) {
    // 049's area figure is the two parcels' COMBINED
    // area — neither parcel alone is the park's area.
    const combined = areaM2 + polygonAreaM2(e.additionalParcels[0].polygon);
    ok(Math.abs(combined - e.area.osmPolygonM2) <= 1,
      `${f.id}: combined polygon area recomputes over both parcels (${combined} m2)`);
  } else {
    ok(Math.abs(areaM2 - e.area.osmPolygonM2) <= 1, `${f.id}: polygon area recomputes (${areaM2} m2)`);
  }
  ok(e.area.cityHectare === f.cityHectare && e.area.cityM2 === f.cityM2,
    `${f.id}: City area carried verbatim (${f.cityHectare} ha)`);
  const ratio = e.area.osmPolygonM2 / e.area.cityM2;
  if (f.areaDivergence) {
    // 045's measured divergence: the polygon measures 1.87×
    // the City's published figure — OUTSIDE the magnitude
    // band. The check proves the file's recorded divergence
    // is the recomputed one (both figures exact, the ratio
    // the ratio), not a typo and not smoothed toward agreement.
    ok(Math.abs(ratio - f.areaDivergence) <= 0.01 && ratio > 1.5,
      `${f.id}: polygon and City areas DIVERGE as recorded (ratio ${ratio.toFixed(2)} — outside the 0.5–1.5 band, both figures on record, not adjudicated)`);
    ok(e.checks.areaDivergence && Math.abs(e.checks.areaDivergence.ratioOsmToCity - ratio) <= 0.01 &&
       e.checks.areaDivergence.osmPolygonM2 === e.area.osmPolygonM2 &&
       e.checks.areaDivergence.cityM2 === e.area.cityM2,
      `${f.id}: the file's own areaDivergence record carries the recomputed figures`);
  } else {
    ok(ratio >= 0.5 && ratio <= 1.5, `${f.id}: polygon and City areas agree in magnitude (ratio ${ratio.toFixed(2)} — both figures on record, not smoothed)`);
  }

  // ---- the projected rect lives in the world ----------------------
  ok(projectLon(bb.lonW) >= 0 && projectLat(bb.latN) >= 0 &&
     projectLon(bb.lonE) <= WORLD_W && projectLat(bb.latS) <= WORLD_H,
    `${f.id}: projected bounds sit fully inside the world frame`);

  // ---- collision with the existing register -----------------------
  const overlaps = PARKS.filter((p) => p.id !== f.id && bb.lonW < p.lonE && bb.lonE > p.lonW && bb.latS < p.latN && bb.latN > p.latS);
  if (f.registerOverlap) {
    // 044's flagged reconciliation: PARKS-GAP recorded this
    // ground as covered by Stanley Park's register bbox, so
    // the overlap is EXPECTED — exactly one register entry,
    // stanley-park — and the data file's measured record of
    // it must recompute exactly. Not a defect, not excluded:
    // measured, named, shipped.
    const reg = PARKS.find((p) => p.id === f.registerOverlap);
    ok(overlaps.length === 1 && overlaps[0] === reg,
      `${f.id}: bounds intersect exactly one registered park — ${f.registerOverlap}, as PARKS-GAP recorded`);
    const ro = e.checks.registerOverlap;
    ok(ro && ro.parkId === f.registerOverlap && ro.overlaps === true,
      `${f.id}: the file's own registerOverlap record names ${f.registerOverlap}`);
    const ix = {
      lonW: Math.max(bb.lonW, reg.lonW), lonE: Math.min(bb.lonE, reg.lonE),
      latS: Math.max(bb.latS, reg.latS), latN: Math.min(bb.latN, reg.latN),
    };
    ok(ro.intersectionBbox.lonW === ix.lonW && ro.intersectionBbox.lonE === ix.lonE &&
       ro.intersectionBbox.latS === ix.latS && ro.intersectionBbox.latN === ix.latN,
      `${f.id}: recorded intersection bbox recomputes exactly from the two bboxes`);
    ok(Math.abs(rectAreaM2(ix) - ro.intersectionAreaM2) <= 1 &&
       Math.abs(rectAreaM2(bb) - ro.surveyedBboxAreaM2) <= 1,
      `${f.id}: overlap areas recompute (intersection ${ro.intersectionAreaM2} m2 of surveyed bbox ${ro.surveyedBboxAreaM2} m2)`);
    const share = Math.round((ro.intersectionAreaM2 / ro.surveyedBboxAreaM2) * 1000) / 1000;
    ok(Math.abs(share - ro.surveyedBboxShareInside) <= 0.001 && share > 0.5 && share < 1,
      `${f.id}: the register covers a measured share of the surveyed bbox (share ${share} — partial, not the full containment the audit's prose implies)`);
    const stripM = Math.round((reg.latS - bb.latS) * 111320 * 10) / 10;
    ok(stripM > 0 && Math.abs(stripM - ro.southStripBeyondRegisterM) <= 0.1 &&
       bb.lonW >= reg.lonW && bb.lonE <= reg.lonE,
      `${f.id}: southern strip beyond the register's latS recomputes (${stripM} m), longitude span fully inside the register span`);
  } else {
    ok(overlaps.length === 0, `${f.id}: bounds intersect none of the other ${PARKS.length - 1} registered parks`);
  }

  // ---- provenance ---------------------------------------------------
  ok(e.provenance.boundary.osmId === f.osmId &&
     (f.wikidata === null || e.provenance.boundary.tags.wikidata === f.wikidata),
    `${f.id}: boundary provenance: OSM way ${f.osmId}${f.wikidata ? `, wikidata ${f.wikidata}` : ''}`);
  ok(e.provenance.cityRecord.parkid === f.parkid && e.provenance.cityRecord.hectare === f.cityHectare,
    `${f.id}: City provenance: parks dataset parkid ${f.parkid}`);
}

// ---- the surveyed parks do not claim each other's ground ---------
for (let i = 0; i < FACTS.length; i++) {
  for (let j = i + 1; j < FACTS.length; j++) {
    const a = entriesById.get(FACTS[i].id).registerEntry;
    const b = entriesById.get(FACTS[j].id).registerEntry;
    ok(!(b.lonW < a.lonE && b.lonE > a.lonW && b.latS < a.latN && b.latN > a.latS),
      `${FACTS[i].id} / ${FACTS[j].id}: surveyed bounds do not intersect (distinct parks)`);
  }
}

// ---- coal-harbour's address divergence stays on record ------------
const chEntry = entriesById.get('coal-harbour');
ok(chEntry.provenance.cityRecord.streetnumber === '480' &&
   chEntry.provenance.cityRecord.streetname === 'Broughton Street' &&
   chEntry.provenance.gapPatch.includes('ADDRESS DIVERGENCE'),
  'coal-harbour: City address (480 Broughton St) carried verbatim beside the gap patch\'s 323 Jervis St — divergence recorded, not smoothed');

// ---- the module surface ---------------------------------------------
ok(surveyedParks().length === 15 && surveySummary().count === 15 &&
   surveySummary().ids.join(',') === 'harbour-green,coal-harbour,cathedral-square,devonian-harbour,nelson-park,barclay-heritage-square,sunset-beach,alexandra-park,morton-park,david-lam-park,george-wainborn-park,emery-barnes-park,coopers-park,creekside-park,vanier-park',
  'module lists the survey (all fifteen orders, data order)');
for (const f of FACTS) {
  const e = entriesById.get(f.id);
  ok(surveyedPark(f.id) === e, `surveyedPark('${f.id}') returns the entry by identity`);
  ok(JSON.stringify(registerEntry(f.id)) === JSON.stringify(e.registerEntry), `registerEntry('${f.id}') matches the data file`);
  ok(parkPolygon(f.id) === e.polygon, `parkPolygon('${f.id}') returns the polygon by identity`);
}
ok(surveyedPark('english-bay-beach-park') === null && registerEntry('nope') === null && parkPolygon('nope') === null,
  'unsurveyed ids read null, never a forked guess (english-bay-beach-park — 047\'s neighbour — has no survey entry; with 055 the census set is closed and no census park remains unsurveyed)');

console.log(`\npark_survey_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
