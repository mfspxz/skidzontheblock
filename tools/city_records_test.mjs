// CITY RECORDS proof — client/data/city-records.json against
// its sources: the City of Vancouver records it carries
// verbatim, the dealt data it reconciles against
// (client/data/washrooms.json, client/data/furniture.json),
// and the frame in client/js/map.js over DTES_DATA.meta.
// Every projection, clip and match classification in the file
// is recomputed here from those sources — nothing is taken on
// the file's word. The fetch itself is not re-run (tests do
// not hit the network); the generator is preserved at
// ~/workspace/skidz-cityrecords-scratch/build_city_records.mjs.
// Run: node tools/city_records_test.mjs
import CITY from '../client/data/city-records.json' with { type: 'json' };
import DEALT from '../client/data/washrooms.json' with { type: 'json' };
import FURN from '../client/data/furniture.json' with { type: 'json' };
import { DTES_DATA } from '../client/js/dtes-places.js';
import {
  CITY_RECORD_DIALS, washroomRecords, washroomGaps,
  dealtPublicUnmatched, amenityPoints, amenitySummary, washroomSummary,
} from '../client/js/systems/cityrecords.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}

const { pixelsPerMeter: PPM, originLat: OLAT, originLon: OLON } = DTES_DATA.meta;
const LS = 111320 * Math.cos(OLAT * Math.PI / 180);
const project = (lat, lon) => ({
  x: Math.round((lon - OLON) * LS * PPM),
  y: Math.round((OLAT - lat) * 111320 * PPM),
});
const LON_E = -123.075, LAT_S = 49.269; // map.js WORLD_WIDTH / WORLD_HEIGHT bounds
const WORLD_W = Math.ceil((LON_E - OLON) * LS * PPM);
const WORLD_H = Math.ceil((OLAT - LAT_S) * 111320 * PPM);
const distM = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / PPM;

// §A — frame: the file's frame block is map.js's frame.
ok(CITY.frame.originLat === OLAT && CITY.frame.originLon === OLON && CITY.frame.pixelsPerMeter === PPM,
  'frame origin/scale === DTES_DATA.meta');
ok(CITY.frame.worldWidthPx === WORLD_W && CITY.frame.worldHeightPx === WORLD_H,
  `frame extent === map.js world (${WORLD_W}x${WORLD_H})`);
ok(CITY.tolerances.washroomMatchM === CITY_RECORD_DIALS.washroomMatchM
  && CITY.tolerances.amenityMatchM === CITY_RECORD_DIALS.amenityMatchM,
  'module dials mirror the file tolerances');

// §B — washrooms: every record is in frame, projected right,
// and its match classification reproduces from washrooms.json.
const recs = CITY.washrooms.records;
ok(recs.length === CITY.washrooms.cityInFrame, 'record count === stated in-frame count');
ok(CITY.washrooms.cityTotal === 161, 'citywide washroom total is the fetched 161');
let projBad = 0, frameBad = 0, matchBad = 0;
for (const r of recs) {
  const p = project(r.lat, r.lon);
  if (p.x !== r.point.x || p.y !== r.point.y) projBad += 1;
  if (!(r.point.x >= 0 && r.point.x <= WORLD_W && r.point.y >= 0 && r.point.y <= WORLD_H)) frameBad += 1;
  let best = null;
  for (const w of DEALT.washrooms) {
    const d = distM(p, w.point);
    if (!best || d < best.d) best = { id: w.id, d };
  }
  const expect = best && best.d <= CITY.tolerances.washroomMatchM
    ? { dealtId: best.id, distanceM: Math.round(best.d * 10) / 10 } : null;
  if (JSON.stringify(expect) !== JSON.stringify(r.match)) matchBad += 1;
}
ok(projBad === 0, 'every washroom point recomputes under the one projection');
ok(frameBad === 0, 'every washroom point stands inside the world frame');
ok(matchBad === 0, 'every match/gap classification reproduces from washrooms.json');
ok(recs.filter((r) => r.match).length === CITY.washrooms.matched
  && recs.filter((r) => !r.match).length === CITY.washrooms.gaps,
  'matched/gap counts === the records themselves');

// §C — the reverse direction: dealt public sites with no City
// record, recomputed. The underground pair must be among them
// (the City dataset has no underground entries — RFC canon is
// their only source, and this test pins that asymmetry).
const matchedIds = new Set(recs.filter((r) => r.match).map((r) => r.match.dealtId));
const expectUnmatched = DEALT.washrooms
  .filter((w) => w.access && w.access.type === 'public' && !matchedIds.has(w.id))
  .map((w) => w.id).sort();
ok(JSON.stringify(expectUnmatched) === JSON.stringify(CITY.washrooms.dealtPublicUnmatched.map((w) => w.id).sort()),
  'dealt-public-unmatched list reproduces');
ok(expectUnmatched.includes('underground-main-hastings') && expectUnmatched.includes('underground-victory-square'),
  'both underground washrooms are dealt-by-canon only (no City record)');

// §D — amenities: fountains reconcile against furniture.json;
// bike racks carry the no-geometry finding, stated not hidden.
const fount = CITY.amenities.drinkingFountains;
const fAnchors = FURN.anchors.filter((a) => a.type === 'drinking-fountain')
  .map((a) => project(a.lat, a.lon));
let fProjBad = 0;
for (const p of fount.points) {
  const q = project(p.lat, p.lon);
  if (q.x !== p.point.x || q.y !== p.point.y) fProjBad += 1;
}
ok(fProjBad === 0 && fount.points.length === fount.cityInFrame,
  'every fountain point recomputes and counts match');
const cM = new Set(); const aM = new Set();
fount.points.forEach((p, i) => fAnchors.forEach((a, j) => {
  if (distM(p.point, a) <= CITY.tolerances.amenityMatchM) { cM.add(i); aM.add(j); }
}));
ok(cM.size === fount.matchedWithin25M.city && aM.size === fount.matchedWithin25M.furniture
  && fount.cityOnlyCount === fount.cityInFrame - cM.size
  && fount.furnitureOnlyCount === fAnchors.length - aM.size,
  'fountain match counts reproduce from furniture.json');
ok(fount.cityInFrame > fount.furnitureAnchors * 10,
  'the City fountain record is an order of magnitude denser than the dealt OSM anchors (the gap the input exists to expose)');

const racks = CITY.amenities.bikeRacks;
ok(racks.cityRecordsWithGeometry === 0 && racks.points.length === 0
  && typeof racks.geometryState === 'string' && racks.geometryState.startsWith('ABSENT'),
  'bike-rack dataset: no-geometry finding recorded, points empty');
ok(racks.furnitureAnchors === FURN.anchors.filter((a) => a.type === 'bike-rack').length,
  'bike-rack furniture anchor count reproduces');

// §E — module surface agrees with the file it wraps.
ok(washroomRecords().length === recs.length, 'module washroomRecords() === file records');
ok(washroomGaps().length === CITY.washrooms.gaps, 'module washroomGaps() === file gaps');
ok(dealtPublicUnmatched().length === expectUnmatched.length, 'module dealtPublicUnmatched() === recomputed list');
ok(amenityPoints('drinkingFountains').length === fount.cityInFrame, 'module amenityPoints(drinkingFountains) === file points');
ok(amenityPoints('bikeRacks').length === 0, 'module amenityPoints(bikeRacks) is empty (no City coordinates exist)');
ok(amenityPoints('nope') === null && amenitySummary('nope') === null, 'unknown amenity kind reads null, never a forked guess');
ok(washroomSummary().cityInFrame === CITY.washrooms.cityInFrame, 'module washroomSummary() agrees with the file');

console.log(`\ncity_records_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
