// RFC-004 orders 021-040 (Bespoke architectural art),
// fiftieth advance: Shiloh Place (OSM way 295880561,
// 245 Powell Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/shiloh-place.png.
//
// Verified against the OSM way itself (addr 245
// Powell Street, building=yes, building:levels 4,
// website pointing at the operator's own page) and
// the operator's record read in full: The Broadway
// Group's Shiloh Place page (a four-storey building
// offering one-bedroom apartments in Vancouver's
// Downtown Eastside, near Chinatown, rents geared
// to income through a partnership with BC Housing)
// and the Group's own community copy (54 low-income
// seniors living at Shiloh Place, Whole Way House
// bringing community programming); BC Housing's
// Zone 6 housing listing carries "Shiloh Place,
// 245 Powell St" (non-profit, AC/R/SF/W), and City
// councillor calendars for March 2024 record a
// Whole Way House tour starting at Shiloh Place
// (245 Powell St). No heritage register entry names
// this building -- the way carries no heritage tag
// and no Canadian Register or Site Finder entry was
// found (a disclosed negative, the ART-067 shape);
// no construction date was found in any source in
// hand, and neither a date nor a register fact is
// claimed. The portrait draws the Powell (address)
// elevation on the operator's own street photograph
// (facade ground truth): a red-brick ground floor
// with large white-framed grid windows, a pale
// turquoise double door and a dark recessed
// doorway, under a wide sloped green
// patinated-metal cornice band; three grey stucco
// floors with large white-framed windows carrying
// red-brown lintel and sill bands, recessed centre
// balconies with pale glass railings, wrap-around
// corner bays at both ends, and a stepped parapet
// with red coping and grey louvered vent boxes on
// the roofline, exactly two lit windows. Sign
// audit: no legible permanent building-name
// lettering stands on the drawn elevation and none
// was portrayed; the small arched plaque above the
// dark doorway is illegible in every source in hand
// and was not transcribed, and a social-media
// description of arc lettering on a brown-brick
// facade could not be verified against any
// photograph of this building in hand (its Powell
// facade is grey stucco) and was not portrayed.
// Build: native pixels only, zero resampling --
// columns and rows grow by block-proportional
// repeat over measured segments and blocks, every
// source row and column used at most twice, and
// the two lit windows are asserted by the build
// before and after compositing (by mapped bounding
// boxes; the sill-line amber-test strays are
// counted and disclosed in the receipt).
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
// Receipt: receipts/RFC004-ART-070.md.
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

// --- Shiloh Place: registry, geometry, asset, placement ---
const ID = 295880561;
const src = byId.get(ID);
check('geometry carries way 295880561', Boolean(src));
check('way 295880561 is Shiloh Place', src && src.name === 'Shiloh Place', src ? src.name : 'missing');
check('buildingArtKey resolves the building to shiloh-place', buildingArtKey({ id: ID }) === 'shiloh-place');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'shiloh-place.png');
check('asset shiloh-place.png exists', existsSync(file));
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
  // medium grey of the stucco floors, the red of the
  // brick ground floor, coping, lintels and sills, the
  // dark blue-grey glass of the unlit windows, the
  // green of the patinated cornice band, the black
  // surround the stepped parapet carries, and the
  // flat amber of the two lit windows -- the sanity
  // rides on the painted share, the grey share, the
  // red share, the glass share, the green share, the
  // dark share and the lit share, all floored below
  // their measured values on the shipped asset
  // (measured: 77.8% painted, 28.1% grey, 12.9% red,
  // 18.6% glass, 6.3% green, 23.0% dark, 1.26% lit).
  let painted = 0, glass = 0, dark = 0, red = 0, grey = 0, green = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && s > 240 && s < 560) grey += 1;
    if (r > g + 25 && r > b + 25 && s > 150 && s < 560) red += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (g > r + 10 && g >= b && s > 150 && s < 480) green += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.72, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the grey stucco', grey / px > 0.24, `${(100 * grey / px).toFixed(1)}% grey`);
  check('asset carries the red brick and trim', red / px > 0.10, `${(100 * red / px).toFixed(1)}% red`);
  check('asset carries the blue-grey window glass', glass / px > 0.15, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the green cornice band', green / px > 0.045, `${(100 * green / px).toFixed(1)}% green`);
  check('asset carries the dark surround and doorways', dark / px > 0.19, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.009, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-070 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
