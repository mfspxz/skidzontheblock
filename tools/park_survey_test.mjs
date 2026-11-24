// PARK SURVEY proof — client/data/park-survey.json against its
// sources: the gap patch it closes (client/data/parks-gap.json),
// the dealt washroom that stands in the park
// (client/data/washrooms.json), the register it feeds
// (client/js/parks.js, export PARKS) and the frame in
// client/js/map.js over DTES_DATA.meta. Every bound, area and
// containment claim in the file is recomputed here from the
// polygon it carries — nothing is taken on the file's word.
// The fetch itself is not re-run (tests do not hit the
// network); the generator is preserved at
// ~/workspace/skidz-parksurvey-scratch/build_park_survey.mjs.
// Run: node tools/park_survey_test.mjs
import SURVEY from '../client/data/park-survey.json' with { type: 'json' };
import GAP from '../client/data/parks-gap.json' with { type: 'json' };
import DEALT from '../client/data/washrooms.json' with { type: 'json' };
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

// ---- the file's own shape ---------------------------------------
ok(SURVEY.format === 'skidz-park-survey/1', 'format tag is skidz-park-survey/1');
ok(SURVEY.entries.length === 1, 'exactly one surveyed entry');
const e = SURVEY.entries[0];
ok(e.id === 'harbour-green' && e.name === 'Harbour Green Park', 'the entry is Harbour Green Park');
ok(e.address === '1199 W Cordova St, Vancouver, BC', 'address matches the gap patch');

// ---- the polygon -------------------------------------------------
const poly = e.polygon;
ok(poly.length >= 20, `polygon carries the surveyed boundary (${poly.length} vertices)`);
ok(poly[0][0] === poly[poly.length - 1][0] && poly[0][1] === poly[poly.length - 1][1], 'polygon is closed');
ok(poly.every(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat) &&
  lon >= OLON && lon <= -123.075 && lat >= 49.269 && lat <= OLAT), 'every vertex is finite and in frame');

// ---- bounds are the polygon's own bbox ---------------------------
const lons = poly.map((p) => p[0]), lats = poly.map((p) => p[1]);
const bb = { lonW: Math.min(...lons), lonE: Math.max(...lons), latS: Math.min(...lats), latN: Math.max(...lats) };
const re = e.registerEntry;
ok(re.lonW === bb.lonW && re.lonE === bb.lonE && re.latS === bb.latS && re.latN === bb.latN,
  'registerEntry bounds are exactly the polygon bbox (recomputed)');
ok(re.lonW < re.lonE && re.latS < re.latN, 'bounds are well-ordered');
const registerKeys = Object.keys(PARKS[0]).sort().join(',');
ok(Object.keys(re).sort().join(',') === registerKeys,
  `registerEntry carries exactly the PARKS field shape (${registerKeys})`);

// ---- the anchors the bounds exist to contain ----------------------
const gapPark = GAP.parks.find((p) => p.id === 'harbour-green');
ok(gapPark.point.lon >= bb.lonW && gapPark.point.lon <= bb.lonE &&
   gapPark.point.lat >= bb.latS && gapPark.point.lat <= bb.latN, 'gap point inside the bbox');
ok(pointInPolygon(gapPark.point.lon, gapPark.point.lat, poly), 'gap point inside the surveyed polygon');
const wash = DEALT.washrooms.find((w) => w.id === 'harbour-green-park');
ok(wash.parkId === 'harbour-green', 'washroom #24 already names this park');
ok(pointInPolygon(wash.anchor.lon, wash.anchor.lat, poly), 'washroom #24 anchor inside the surveyed polygon');
ok(e.checks.gapPointInsidePolygon === true && e.checks.washroomAnchorInsidePolygon === true,
  'the file\'s own containment flags agree with the recomputation');

// ---- area cross-check (City hectare vs polygon) -------------------
let twice = 0;
for (let i = 0; i < poly.length - 1; i++) {
  const ax = projectLon(poly[i][0]), ay = projectLat(poly[i][1]);
  const bx = projectLon(poly[i + 1][0]), by = projectLat(poly[i + 1][1]);
  twice += ax * by - bx * ay;
}
const areaM2 = Math.round(Math.abs(twice) / 2 / (PPM * PPM));
ok(Math.abs(areaM2 - e.area.osmPolygonM2) <= 1, `polygon area recomputes (${areaM2} m2)`);
ok(e.area.cityHectare === 3.1 && e.area.cityM2 === 31000, 'City area carried verbatim (3.1 ha)');
const ratio = e.area.osmPolygonM2 / e.area.cityM2;
ok(ratio >= 0.5 && ratio <= 1.5, `polygon and City areas agree in magnitude (ratio ${ratio.toFixed(2)} — discrepancy on record, not smoothed)`);

// ---- the projected rect lives in the world ------------------------
ok(projectLon(bb.lonW) >= 0 && projectLat(bb.latN) >= 0 &&
   projectLon(bb.lonE) <= WORLD_W && projectLat(bb.latS) <= WORLD_H,
  'projected bounds sit fully inside the world frame');

// ---- no collision with the existing register ----------------------
const overlaps = PARKS.filter((p) => bb.lonW < p.lonE && bb.lonE > p.lonW && bb.latS < p.latN && bb.latN > p.latS);
ok(overlaps.length === 0, `bounds intersect none of the ${PARKS.length} registered parks`);

// ---- provenance ----------------------------------------------------
ok(e.provenance.boundary.osmId === 37057434 && e.provenance.boundary.tags.wikidata === 'Q22596778',
  'boundary provenance: OSM way 37057434, wikidata Q22596778');
ok(e.provenance.cityRecord.parkid === 21 && e.provenance.cityRecord.hectare === 3.1,
  'City provenance: parks dataset parkid 21');

// ---- the module surface ---------------------------------------------
ok(surveyedParks().length === 1 && surveySummary().count === 1 && surveySummary().ids[0] === 'harbour-green',
  'module lists the survey');
ok(surveyedPark('harbour-green') === e, 'surveyedPark returns the entry by identity');
ok(JSON.stringify(registerEntry('harbour-green')) === JSON.stringify(re), 'registerEntry matches the data file');
ok(parkPolygon('harbour-green') === poly, 'parkPolygon returns the polygon by identity');
ok(surveyedPark('coal-harbour') === null && registerEntry('nope') === null && parkPolygon('nope') === null,
  'unsurveyed ids read null, never a forked guess (coal-harbour is order 042, not this file)');

console.log(`\npark_survey_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
