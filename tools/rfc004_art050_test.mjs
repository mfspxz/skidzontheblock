// RFC-004 orders 021-040 (Bespoke architectural art), thirtieth
// advance: The Van Horne (OSM way 136571591, 22 East Cordova
// Street), registered in client/js/building-art.js with its
// portrait at client/assets/buildings/the-vanhorne.png.
//
// The building is The Van Horne: the eight-storey brick-and-
// concrete loft building at 22 East Cordova Street in
// Gastown, opened in 1996 (strata plan LMS2636, 166 homes),
// named for Sir William Cornelius Van Horne, the CPR
// president who oversaw the transcontinental railway, and
// built by the same developer as Carrall Station across
// Cordova Street a year earlier. Identity was verified
// against the OSM way itself (22 East Cordova Street,
// start_date 1996, height 43.08 m) and the building's own
// record: the strata and real-estate records (LMS2636, 166
// homes, brick and concrete construction, an eight-storey
// building), the UBC Allard School study of condominium
// government (constructed by Carrall Station's developer,
// opened 1996, mixed-use with commercial units at street
// level), the DIME Chronicle ("the eight-storey Van Horne
// tower, 22 East Cordova, was built in 1996"), and the
// photographic record — three listing photographs of the
// Cordova and Carrall elevations agreeing on the modern
// dress. The portrait draws the East Cordova elevation, the
// OSM way's own address street: eight storeys of warm
// red-brown brick with pale peach concrete string courses
// and parapet band, strong brick piers, a strict grid of
// tall dark windows, dark green-black metal balconies
// stacked in columns, a ground floor of storefront glazing
// and glazed doors, and at the west end the building's
// signature rounded corner — curved bay windows and curved
// balconies stacked through every floor under a curved
// pale concrete cap. Every building record counts eight
// storeys and the portrait carries eight; the OSM way tags
// building:levels 13, which no building record supports,
// and the 13-count stands disclosed in the receipt (the
// ART-042/047 shape). The facade carries no permanent name
// sign — none appears in the photographic record and the
// building stands in no heritage register — and no name
// was invented (the ART-043 rule); ground-floor tenant
// signage is changeable dressing and was not transcribed
// (the ART-045 rule). Carrall Station at 9 East Cordova,
// the similar loft building by the same developer across
// the street, is a different building and was not
// portrayed.
//
// Proven here, at the data level (the WO34 suite's standard):
//   - the audit invariants: every WO-4 named building resolves
//     to bespoke art (registry footprint or storefront card);
//   - the new registry entry names the real geometry polygon;
//   - the asset exists, is an opaque RGB PNG at exactly 2x the
//     art rect the renderer draws into (footprint bounds raised
//     by heightPx, the WO34 suite's height replication), fully
//     decodes, and is a painted building (not a surround frame);
//   - the placement surface resolves: buildingArtKey /
//     buildingArtRect return the key and the rect the loader
//     and renderer consume (assets.js iterates BUILDING_ART
//     verbatim, so registration IS the loader contract).
// Receipt: receipts/RFC004-ART-050.md.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DTES_BUILDINGS } from '../client/js/dtes-geometry.js';
import { BUILDING_ART, STOREFRONT_CARDS, buildingArtKey, buildingArtRect } from '../client/js/building-art.js';
import { decodePNG } from './png_codec.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${name}${detail ? ' — ' + detail : ''}`); }
  else { fail += 1; console.log(`FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
}

function pngSize(file) {
  const buf = readFileSync(file);
  if (buf.length < 26 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}
function boundsOf(points) {
  let a = 1e18, b = 1e18, c = -1e18, d = -1e18;
  for (const [x, y] of points) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return { x: a, y: b, width: c - a, height: d - b };
}
// heightPx, replicated from the WO34 suite (the art system's
// governing replication of map.js BUILDING_RENDER).
function heightPx(id, named) {
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  return 18 + (h % 5) * 8 + (named ? 8 : 0);
}

// --- the audit invariants: WO-4's named eight all carry art ---
const WO4_FOOTPRINTS = [299338917, 295874910, 295882770, 297638010, 299585388, 297417369, 620738803];
check('WO-4: all seven footprint buildings registered', WO4_FOOTPRINTS.every((id) => BUILDING_ART.has(id)));
check('WO-4: both footprint-less buildings stand as cards',
  ['funky-winker-beans', 'the-44'].every((k) => STOREFRONT_CARDS.some((c) => c.key === k)));

// --- the audit count, recomputed from the shipped geometry ---
const byId = new Map(DTES_BUILDINGS.map((b) => [Number(b.id), b]));
const namedPolygons = DTES_BUILDINGS.filter((b) => b.name && b.name.trim());
const dressedNamed = namedPolygons.filter((b) => BUILDING_ART.has(Number(b.id)));
check('audit: 353 named polygons in the shipped geometry', namedPolygons.length === 353, `${namedPolygons.length}`);
check('audit: exactly 112 named polygons dressed after ART-080', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- The Van Horne: registry, geometry, asset, placement ---
const ID = 136571591;
const src = byId.get(ID);
check('geometry carries way 136571591', Boolean(src));
check('way 136571591 is The Van Horne', src && src.name === 'The Van Horne', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-vanhorne', buildingArtKey({ id: ID }) === 'the-vanhorne');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-vanhorne.png');
check('asset the-vanhorne.png exists', existsSync(file));
if (src && existsSync(file)) {
  const building = { id: ID, bounds: boundsOf(src.points), heightPx: heightPx(ID, true) };
  const rect = buildingArtRect(building);
  const size = pngSize(file);
  check('asset is exactly 2x its draw rect (±rounding)',
    size && Math.abs(size.width - rect.width * 2) <= 2 && Math.abs(size.height - rect.height * 2) <= 2,
    size ? `${size.width}x${size.height} vs rect ${Math.round(rect.width)}x${Math.round(rect.height)}` : 'unreadable png');
  check('asset is opaque RGB (the WO-4 portrait form)', size && size.colorType === 2, size ? `colorType ${size.colorType}` : '');
  check('draw rect sits on the footprint, raised by heightPx',
    Math.abs(rect.x - building.bounds.x) < 0.01 && Math.abs(rect.y - (building.bounds.y - building.heightPx)) < 0.01
    && Math.abs(rect.width - building.bounds.width) < 0.01);
  const img = decodePNG(readFileSync(file));
  check('asset fully decodes at its header size', img.width === size.width && img.height === size.height);
  // A painted building, not a black frame: most pixels are
  // building, and the documented palette is present. The
  // palette floors are RECALIBRATED for this portrait (the
  // ART-034+ precedent): the documented palette is warm
  // red-brown brick, the pale peach concrete of the string
  // courses, parapet and corner cap, the dark glass and
  // balcony metal, and the warm share of the two lit
  // windows and the balconies' warm backing panels — the
  // sanity rides on the painted share, the brick share,
  // the pale share, the dark share and the warm share, all
  // floored below their measured values on the shipped
  // asset (measured: 76.1% painted, 34.2% brick, 3.4%
  // pale, 25.3% dark, 7.3% warm). The pale share runs low
  // because the peach trim is thin string courses against
  // eight storeys of brick; the painted share carries the
  // deep shadow of the balcony stacks.
  let painted = 0, brick = 0, pale = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 115 && r < 235 && g >= 40 && g <= 150 && b < 130 && r > g + 30 && r > b + 45) brick += 1;
    if (Math.min(r, g, b) > 130 && Math.max(r, g, b) - Math.min(r, g, b) < 85) pale += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-brown brick', brick / px > 0.30, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale peach concrete trim', pale / px > 0.025, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass and balcony metal', dark / px > 0.20, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.05, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-050 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
