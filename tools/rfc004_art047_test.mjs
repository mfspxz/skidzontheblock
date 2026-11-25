// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// seventh advance: A. MacDonald and Company Building (OSM way
// 136251319, 40 Powell Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/a-macdonald-building.png.
//
// The building is the Romanesque Revival wholesale-grocery
// warehouse in Gastown: built 1898 to William Blackmore's
// design for the Winnipeg-based A. MacDonald and Company as
// its West Coast depot, first as three storeys with an
// arcaded top floor, and extended upward in 1912 to the
// designs of his son Edward "Ted" Evans Blackmore.
// Identity was verified against the OSM way itself (40
// Powell Street, start_date 1898, the way's own heritage
// link to Canadian Register place 2257, wikidata
// Q130540534), the Canadian Register entry itself (id 2257,
// source: City of Vancouver Heritage Conservation Program —
// rusticated granite ground floor and rusticated sandstone
// upper floors, pilasters, corbelled and rusticated string
// courses, a wider bay between pilasters at centre,
// semi-circular arched windows on the top storey and
// square-headed windows on the other floors, large shop
// windows at ground floor level flanked by doorways, a
// sheet metal cornice), and two independent photographs of
// the Powell elevation (the Wikimedia photograph carried on
// the Mapcarta page for this very way, and the Vancouver
// Heritage Foundation's Site Finder photograph), which agree
// on the modern dress: six bays of rusticated sandstone, the
// arched top floor, three floors of double-hung sashes, the
// bracketed blue-green cornice, the granite ground floor
// with its plate-glass shopfronts, end doorways and basement
// slots — and no lettering anywhere on the facade. The
// register's Description line calls the building five
// storey while its own Heritage Value narrative says the
// 1912 work extended it "to six storeys", the OSM way tags
// building:levels 6 and a 2025 city development report calls
// it six-storey; the Powell elevation the portrait draws
// carries five fenestration rows in both photographs and in
// the register's description, so the portrait carries five
// rows and the discrepancy is disclosed in the receipt (the
// ART-042 shape). The facade carries no permanent sign —
// the painted A. MACDONALD wall sign in the 1910s
// photographic record stands on a side wall in a photograph
// of the neighbouring Hotel Europe, is transcribed by no
// source for this facade, and no name was invented (the
// ART-043 rule). The Hotel Europe flatiron and its annex
// across Powell and the brick block at 52 Powell are
// different buildings and were not portrayed.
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
// Receipt: receipts/RFC004-ART-047.md.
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

// --- A. MacDonald and Company Building: registry, geometry, asset, placement ---
const ID = 136251319;
const src = byId.get(ID);
check('geometry carries way 136251319', Boolean(src));
check('way 136251319 is A. MacDonald and Company Building', src && src.name === 'A. MacDonald and Company Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to a-macdonald-building', buildingArtKey({ id: ID }) === 'a-macdonald-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'a-macdonald-building.png');
check('asset a-macdonald-building.png exists', existsSync(file));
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
  // grey-tan rusticated sandstone, the pale blue-green of
  // the sheet-metal cornice and the pale string courses,
  // the dark blue-grey window glass and the black doorway
  // recesses, and a small warm lit share from the two lit
  // windows — the sanity rides on the painted share, the
  // stone share, the pale share, the dark share and the
  // lit share, all floored below their measured values on
  // the shipped asset (measured: 71.0% painted, 26.3%
  // stone, 1.9% pale, 32.1% dark, 0.7% lit). The painted
  // share runs lower than a flush rectangular master
  // because the bracketed cornice overhangs the wall plane
  // and the content box carries the black surround at the
  // facade's edges (the ART-045 wedges shape).
  let painted = 0, stone = 0, pale = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 95 && r <= 220 && g >= 80 && g <= 200 && b >= 55 && b <= 185 && r >= g && g >= b && (r - b) <= 75) stone += 1;
    if (Math.min(r, g, b) > 130 && Math.max(r, g, b) - Math.min(r, g, b) < 85 && g >= r) pale += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.65, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the rusticated sandstone', stone / px > 0.22, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the pale cornice and courses', pale / px > 0.012, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass and recesses', dark / px > 0.27, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.003, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-047 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
