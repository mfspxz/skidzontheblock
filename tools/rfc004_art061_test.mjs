// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-first advance: Europe Hotel Annex (OSM way
// 136251328, 43 Powell Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/europe-hotel-annex.png.
//
// The building is NOT the flatiron. Verified against
// the OSM way itself (addr 43 Powell Street,
// building:levels 4, height 14, start_date 1886,
// heritage link to Canadian Register id 7961) and
// the Register entry (id 7961): a mid-block,
// four-storey brick hotel built in two phases by
// Angelo B. Calori — the first phase completed in
// 1886, among the earliest brick buildings finished
// after Vancouver's Great Fire of 1886, extended
// west in 1890 with an exact replica — in a
// restrained Venetian style, with semicircular
// arched windows and Venetian-style brick detailing
// on the upper levels. The flatiron Europe Hotel of
// 1908-09 (Register id 7960) is the later building
// to the west, which retained this original hotel
// as its annex; both were converted to affordable
// housing in 1983. The portrait draws the Powell
// Street elevation from the building's 2013
// photograph (Wikimedia Commons): cream-white
// painted brick, the arcaded parapet over a
// corbelled cornice, arched double-hung windows on
// all three upper floors, pierced-brick lattice
// panels in the frieze bands between the windows of
// the second and third floors, French doors with
// black wrought-iron Juliet balconies on the fourth
// floor at the photographed bays, exactly two lit
// openings, and dark ground-floor storefronts with
// their transom rows and the recessed entrance. No
// permanent building-name lettering stands on
// either photographed facade (the Register's two
// facade photographs and the 2013 photograph agree)
// and none was portrayed; the carved ANGELO CALORI
// stone and the HOTEL EUROPE glass lettering belong
// to the flatiron, not this way; the ground-floor
// tenant signage and shop numbers were not
// transcribed.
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
// Receipt: receipts/RFC004-ART-061.md.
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

// --- Europe Hotel Annex: registry, geometry, asset, placement ---
const ID = 136251328;
const src = byId.get(ID);
check('geometry carries way 136251328', Boolean(src));
check('way 136251328 is Europe Hotel Annex', src && src.name === 'Europe Hotel Annex', src ? src.name : 'missing');
check('buildingArtKey resolves the building to europe-hotel-annex', buildingArtKey({ id: ID }) === 'europe-hotel-annex');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'europe-hotel-annex.png');
check('asset europe-hotel-annex.png exists', existsSync(file));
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
  // cream-white of the painted brick, the blue-grey of
  // the arched window glass, the dark of the storefronts
  // and surround wedges, and the flat amber of the two
  // lit openings — the sanity rides on the painted share,
  // the cream share, the glass share, the dark share and
  // the lit share, all floored below their measured
  // values on the shipped asset (measured: 84.9%
  // painted, 36.3% cream, 22.2% glass, 17.2% dark,
  // 1.06% lit).
  let painted = 0, cream = 0, glass = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (r > 175 && g > 165 && b > 120 && (r - b) > 18 && (r - b) < 95 && s > 520) cream += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && (r - b) > 110) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the cream-white painted brick', cream / px > 0.30, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the blue-grey window glass', glass / px > 0.17, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark storefronts and surround', dark / px > 0.13, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit openings', lit / px > 0.005, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-061 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
