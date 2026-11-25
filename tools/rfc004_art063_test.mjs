// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-third advance: Sun Ah Hotel (OSM way
// 298845666, 100 East Pender Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/sun-ah-hotel.png.
//
// Verified against the OSM way itself (addr 100 East
// Pender Street, building=hotel, building:levels 5,
// building:material brick, start_date 1912, heritage
// link to Canadian Register id 7761, wikidata
// Q117708260) and the Canadian Register entry read
// in full: a brick building on the southeast corner
// of East Pender and Columbia Streets, built
// 1911-12 for Loo Gee Wing, owned by the Lung Kong
// Kung Shaw Association since 1926, the Ho Ho
// Restaurant at the ground floor and mezzanine from
// 1954 and the Sun Ah Hotel's 48 rooms above,
// designed by R.T. Perry and R.A. Nicolais; the
// Vancouver Heritage Site Finder entry (100-102 E
// Pender) corroborates, adding that the top three
// storeys house the hotel. The portrait draws the
// East Pender (principal) elevation on the 2012
// Wikimedia Commons photograph: three bays of wide
// double-hung sashes in deep reveals, variegated
// low-fired brick, soldier-course string courses,
// sword-motif relief brick panels, a curbed
// parapet, the mezzanine ribbon window over a
// blank cream fascia, the large storefront opening,
// exactly two lit windows. The storey count is
// disclosed, not settled: the way (levels 5) and
// the Register description say five storeys, the
// Register's own heritage-value text says four
// storeys and a mezzanine, and Wikidata counts four
// floors above ground; the portrait carries the
// photograph's five visible levels (three brick
// floors, mezzanine, storefront). The corner blade
// sign is portrayed letter-exact -- NEW / SUN / AH /
// HOTEL in gold on green, verified glyph-by-glyph
// on the photograph, the accepted master and the
// shipped composite -- because the Register names
// 'the New Sun Ah sign at the corner' a
// character-defining element; the smaller lines
// beneath HOTEL are illegible in every source in
// hand and were not transcribed, and the Ho Ho
// Restaurant window lettering is tenant signage and
// was not transcribed (the former Ho Ho Chop Suey
// neon survives only as fastenings and was not
// portrayed).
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
// Receipt: receipts/RFC004-ART-063.md.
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

// --- Sun Ah Hotel: registry, geometry, asset, placement ---
const ID = 298845666;
const src = byId.get(ID);
check('geometry carries way 298845666', Boolean(src));
check('way 298845666 is Sun Ah Hotel', src && src.name === 'Sun Ah Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to sun-ah-hotel', buildingArtKey({ id: ID }) === 'sun-ah-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'sun-ah-hotel.png');
check('asset sun-ah-hotel.png exists', existsSync(file));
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
  // variegated red brick, the dark blue-grey of the window
  // glass, the dark of the storefront glass and surround,
  // the flat amber of the two lit windows, the dusty pink
  // of the painted mezzanine band, and the green of the
  // corner blade sign — the sanity rides on the painted
  // share, the brick share, the glass share, the dark
  // share, the lit share, the pink share and the sign's
  // green share, all floored below their measured values
  // on the shipped asset (measured: 65.0% painted, 29.7%
  // brick, 14.6% glass, 37.8% dark, 0.96% lit, 9.8% pink,
  // 2.3% green). The painted share runs below the family
  // norm because the tall parapet wedges and the black
  // field beside the building above the corner sign are
  // surround, as disclosed on the receipt.
  let painted = 0, brick = 0, glass = 0, dark = 0, lit = 0, pink = 0, green = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 90 && (r - g) > 40 && g > b) brick += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && (r - b) > 110) lit += 1;
    if (r > 140 && g > 75 && g < 135 && (r - b) > 25) pink += 1;
    if (g > 60 && (g - r) > 25 && (g - b) > 10 && r < 120) green += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the variegated brick', brick / px > 0.24, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.11, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark storefront glass and surround', dark / px > 0.30, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.005, `${(100 * lit / px).toFixed(2)}% lit`);
  check('asset carries the pink mezzanine band', pink / px > 0.07, `${(100 * pink / px).toFixed(1)}% pink`);
  check('asset carries the green corner sign', green / px > 0.015, `${(100 * green / px).toFixed(1)}% green`);
}

console.log(`\nRFC004 ART-063 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
