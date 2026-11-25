// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-eighth advance: Wing Sang Building (OSM way
// 299568579, 51 East Pender Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/wing-sang-building.png.
//
// The building is the Wing Sang Building: the
// three-storey brick block at 51 East Pender Street
// in Chinatown, built in three components between
// 1889 and 1912 for Yip Sang's Wing Sang Company —
// the two-storey 1889 portion at the west end
// (reportedly the oldest extant building in
// Chinatown), the 1901 addition by T.E. Julian that
// extended it east and produced the third storey,
// and the 1912 six-storey rear warehouse/tenement.
// Identity was verified against the OSM way itself
// (51 East Pender Street, name "Wing Sang
// Building", start_date 1889, heritage:website
// pointing at the Canadian Register of Historic
// Places) and the Register entry the way links to,
// id 7835, which carries the same address, name and
// date and the building's character-defining
// elements; a 2024 photograph of the front facade
// (Wikimedia Commons) and the Chinese Canadian
// Museum's own description of the facade (the
// museum has occupied the building since 2023)
// corroborate the dress. The portrait draws the
// East Pender elevation the Register's elements
// describe: the two phases' differing treatments
// unified by the sheet-metal cornice across the
// entire building, moulded string courses,
// segmental-headed windows, the row of bay windows
// along the 1901 portion's second floor, and the
// 1889 portion's remaining second-floor door
// opening between its windows. The facade's
// permanent lettering — the painted "WING SANG"
// with "1889" beneath it on the 1889 portion's
// frieze — is portrayed letter-exact (verified
// glyph by glyph at native resolution on the
// master and again on the shipped composite, first
// and last letters included); the historic
// "WING SANG & CO." form is not verifiable on the
// current facade and was not portrayed, and the
// museum's green banner is current tenant dressing
// and was not portrayed. The lettering's ink
// measured 296 columns against the 1554-column
// asset — inside the budget, protected at repeat
// exactly 1 (asserted in the build), as were the
// glyph rows; the build is band-segmented (seams
// at the sign band's top and bottom rails and the
// string course) with block-proportional column
// repeat — a first build whose redistribution
// compressed two of the seven third-floor windows
// was rejected on inspection and rebuilt so all
// seven measure uniform.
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
// Receipt: receipts/RFC004-ART-058.md.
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

// --- Wing Sang Building: registry, geometry, asset, placement ---
const ID = 299568579;
const src = byId.get(ID);
check('geometry carries way 299568579', Boolean(src));
check('way 299568579 is Wing Sang Building', src && src.name === 'Wing Sang Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to wing-sang-building', buildingArtKey({ id: ID }) === 'wing-sang-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'wing-sang-building.png');
check('asset wing-sang-building.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the
  // warm red brick of the full face, the cream of the
  // sign band and string courses, the dark glass of the
  // windows and storefronts, and the flat amber of the
  // two lit windows — the sanity rides on the painted
  // share, the brick share, the cream share, the dark
  // share and the lit share, all floored below their
  // measured values on the shipped asset (measured:
  // 74.1% painted, 21.0% red brick, 5.8% cream, 34.0%
  // dark, 1.46% lit).
  let painted = 0, cream = 0, brickred = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 185 && g > 150 && b > 95 && (r - b) < 115) cream += 1;
    if (r >= 150 && r < 240 && g >= 60 && g <= 135 && b >= 30 && b < 105 && (r - g) > 40) brickred += 1;
    if (s < 90) dark += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && (r - b) > 110) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.68, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red brick', brickred / px > 0.16, `${(100 * brickred / px).toFixed(1)}% red brick`);
  check('asset carries the cream sign band and string courses', cream / px > 0.04, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the dark glass', dark / px > 0.28, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.008, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-058 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
