// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// first advance: Phoenix Hotel (OSM way 297417368, 237 East
// Hastings Street), registered in client/js/building-art.js
// with its portrait at client/assets/buildings/phoenix-
// hotel.png.
//
// The building is the 1908 Empress Hotel, built to Henry B.
// Watson's design for V.W. Haywood — a five-storey Edwardian
// commercial hotel in cream-white glazed brick, built right
// to the lot line: two projecting canted bay windows stacked
// through the top three floors over a flat sash floor, an
// overhanging sheet-metal cornice with dentils at the
// parapet and a second dentilled cornice above the
// storefront. In 1912 it was connected to the new Hotel
// Empress at 235 (ART-038) and became the "Old Hotel
// Empress"; renamed through the mid-century (Mayli Rooms,
// Alesia Hotel, Sunlight Hotel), it settled as the Phoenix
// Hotel and is the Toi Shan Benevolent Society's apartments
// today. Identity was verified against the OSM way itself
// (237 East Hastings Street, old_name Empress Hotel,
// architect Henry B. Watson, building:levels=5,
// start_date=1908, and the way's own heritage link) and the
// Canadian Register of Historic Places (place 8501), and
// against a photograph of the 235-237 pair (the white five-
// storey building east of the red eight-storey Empress,
// sharing its party wall). The collisions were excluded:
// the Hotel Empress next door is a different way and a
// different building (ART-038), and the red-brick "Phoenix
// Hotel" of the social-photo record is not in Vancouver.
// The portrait takes the Hastings elevation in hotel-era
// dress: white-painted bays, panelled bay aprons, the
// PHOENIX HOTEL fascia — the building's own name in the
// dress of its hotel years (the register lists no signage
// among its character-defining elements; the fascia is the
// lane's one invention of dress, disclosed in the receipt).
// Every letter verified at native resolution in the master
// and again in the shipped composite. Generation did not
// converge on massing, palette and a survivable sign
// together (four masters: one surplus bay floor with green
// bays; three bays across with no flat floor; correct
// massing under an 855 px facade whose sign ink alone
// spanned 485 px — wider than the 474 px draw target; the
// accepted master draws the facade at 641 px in frame), and
// the accepted master's under-cornice shadow reads heavier
// than the documented modest cornice casts — disclosed in
// the receipt, not silently shipped.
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
// Receipt: receipts/RFC004-ART-041.md.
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

// --- Phoenix Hotel: registry, geometry, asset, placement ---
const ID = 297417368;
const src = byId.get(ID);
check('geometry carries way 297417368', Boolean(src));
check('way 297417368 is Phoenix Hotel', src && src.name === 'Phoenix Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to phoenix-hotel', buildingArtKey({ id: ID }) === 'phoenix-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'phoenix-hotel.png');
check('asset phoenix-hotel.png exists', existsSync(file));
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
  // ART-034/036/037/038/039 precedent): the Phoenix's
  // documented palette is cream-white glazed brick and
  // white-painted bays over dark glass, two dark dentilled
  // cornices and a dark fascia — the sanity rides on the
  // pale share, the dark share and the lit share, all
  // floored below their measured values on the shipped
  // asset (measured: 91.4% painted, 46.3% pale, 12.0%
  // dark, 1.8% lit amber; floors set under all four).
  let painted = 0, pale = 0, lit = 0, dark = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    if (r + g + b > 60) painted += 1;
    if (r > 170 && g > 165 && b > 140 && Math.max(r, g, b) - Math.min(r, g, b) < 50) pale += 1;
    if (r > 180 && g > 110 && b < 120 && r > b + 50) lit += 1;
    if (r + g + b < 90) dark += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.85, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the documented glazed-brick palette', pale / px > 0.40, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass and cornices', dark / px > 0.08, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries lit windows', lit / px > 0.01, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-041 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
