// PARK SURVEY proof — client/data/park-survey.json against its
// sources: the gap patch it closes (client/data/parks-gap.json),
// the dealt washrooms that stand in the parks
// (client/data/washrooms.json), the register it feeds
// (client/js/parks.js, export PARKS) and the frame in
// client/js/map.js over DTES_DATA.meta. Every bound, area and
// containment claim in the file is recomputed here from the
// polygons it carries — nothing is taken on the file's word.
// The fetches are not re-run (tests do not hit the network);
// the generators are preserved at
// ~/workspace/skidz-parksurvey-scratch/build_park_survey.mjs
// (041), build_park_survey_042.mjs (042) and
// build_park_survey_043.mjs (043).
// Orders covered: 041 harbour-green, 042 coal-harbour,
// 043 cathedral-square. The first two close gap-patch bounds
// (gap point + dealt washroom as containment anchors); 043 is
// the first of the thirteen census parks — no gap patch, no
// washroom — so its per-entry recomputation takes the shape
// its data supports (see the 043 block below).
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

function polygonAreaM2(poly) {
  let twice = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const ax = projectLon(poly[i][0]), ay = projectLat(poly[i][1]);
    const bx = projectLon(poly[i + 1][0]), by = projectLat(poly[i + 1][1]);
    twice += ax * by - bx * ay;
  }
  return Math.round(Math.abs(twice) / 2 / (PPM * PPM));
}

// ---- the file's own shape ---------------------------------------
ok(SURVEY.format === 'skidz-park-survey/1', 'format tag is skidz-park-survey/1');
ok(SURVEY.entries.length === 3, 'exactly three surveyed entries (041 + 042 + 043)');

// Per-park facts, each traceable to a named source: the gap
// patch (address, point), the dealt washroom (id, parkId), the
// OSM way (id, vertices), the City parks record (parkid, ha).
// 043 has no gap patch and no washroom — its address source is
// the City record and its anchor shape is 'city-dest'.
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
  const bb = { lonW: Math.min(...lons), lonE: Math.max(...lons), latS: Math.min(...lats), latN: Math.max(...lats) };
  const re = e.registerEntry;
  ok(re.lonW === bb.lonW && re.lonE === bb.lonE && re.latS === bb.latS && re.latN === bb.latN,
    `${f.id}: registerEntry bounds are exactly the polygon bbox (recomputed)`);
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

  // ---- area cross-check (City hectare vs polygon) -----------------
  const areaM2 = polygonAreaM2(poly);
  ok(Math.abs(areaM2 - e.area.osmPolygonM2) <= 1, `${f.id}: polygon area recomputes (${areaM2} m2)`);
  ok(e.area.cityHectare === f.cityHectare && e.area.cityM2 === f.cityM2,
    `${f.id}: City area carried verbatim (${f.cityHectare} ha)`);
  const ratio = e.area.osmPolygonM2 / e.area.cityM2;
  ok(ratio >= 0.5 && ratio <= 1.5, `${f.id}: polygon and City areas agree in magnitude (ratio ${ratio.toFixed(2)} — both figures on record, not smoothed)`);

  // ---- the projected rect lives in the world ----------------------
  ok(projectLon(bb.lonW) >= 0 && projectLat(bb.latN) >= 0 &&
     projectLon(bb.lonE) <= WORLD_W && projectLat(bb.latS) <= WORLD_H,
    `${f.id}: projected bounds sit fully inside the world frame`);

  // ---- no collision with the existing register --------------------
  const overlaps = PARKS.filter((p) => bb.lonW < p.lonE && bb.lonE > p.lonW && bb.latS < p.latN && bb.latN > p.latS);
  ok(overlaps.length === 0, `${f.id}: bounds intersect none of the ${PARKS.length} registered parks`);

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
ok(surveyedParks().length === 3 && surveySummary().count === 3 &&
   surveySummary().ids.join(',') === 'harbour-green,coal-harbour,cathedral-square',
  'module lists the survey (all three orders, data order)');
for (const f of FACTS) {
  const e = entriesById.get(f.id);
  ok(surveyedPark(f.id) === e, `surveyedPark('${f.id}') returns the entry by identity`);
  ok(JSON.stringify(registerEntry(f.id)) === JSON.stringify(e.registerEntry), `registerEntry('${f.id}') matches the data file`);
  ok(parkPolygon(f.id) === e.polygon, `parkPolygon('${f.id}') returns the polygon by identity`);
}
ok(surveyedPark('devonian-harbour') === null && registerEntry('nope') === null && parkPolygon('nope') === null,
  'unsurveyed ids read null, never a forked guess (devonian-harbour is order 044, not this file)');

console.log(`\npark_survey_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
