// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-sixth advance: Templeton Building (OSM way
// 299584078, 9 East Hastings Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/templeton-building.png.
//
// Verified against the OSM way itself
// (addr 9 East Hastings Street, building=commercial,
// building:levels 2, building:material brick,
// heritage link to Canadian Register id 8270) and
// the Register entry read in full: a two-storey
// masonry Edwardian commercial building at the
// northeast corner of East Hastings and Carrall
// Streets in Gastown, built c. 1895 as a grocery
// store for William Templeton (later Vancouver's
// sixth mayor), enlarged early in the 1900s by
// Mrs. Templeton, E.S. Knowlton's drug store from
// 1910, renovated in 2001 by the Portland Hotel
// Society as the Interurban, designated in 2003
// under the Vancouver Charter (s.593); the
// Vancouver Heritage Site Finder (address 1-15 E
// Hastings) records protection M. The portrait
// draws the East Hastings (address) elevation on
// the Site Finder photograph (Madeleine de
// Trenqualye): a sheet-metal cornice and stepped
// brick corbel course over the deep-pointed
// rusticated stone band at the head of the
// second-storey windows, seven tall one-over-one
// double-hung sashes with dark green frames and
// rusticated stone sills in plain red brick, dark
// green storefronts with transoms between brick
// piers at grade, and the chamfered corner entry
// with brick quoins at the west end, flattened
// into the drawn elevation per the series
// convention. The Carrall Street facade is the
// more ornate one (pilasters, stepped brick under
// the cornice) and is not the drawn elevation;
// the series draws one elevation per building.
// Three windows are lit, against the series'
// two-lit habit -- disclosed on the receipt, not
// repainted (ART-059 precedent). No permanent
// name lettering stands on the building and none
// was portrayed; the corner shop's transom tenant
// name is signage on glass and was not
// transcribed. Build: native pixels only, zero
// resampling -- columns shed by lowest-vertical-
// detail drop over eight measured segments, rows
// grown by block-proportional repeat over six
// measured blocks, every source row and column
// used at most twice, the three lit windows
// asserted by the build before compositing.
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
// Receipt: receipts/RFC004-ART-066.md.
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

// --- Templeton Building: registry, geometry, asset, placement ---
const ID = 299584078;
const src = byId.get(ID);
check('geometry carries way 299584078', Boolean(src));
check('way 299584078 is Templeton Building', src && src.name === 'Templeton Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to templeton-building', buildingArtKey({ id: ID }) === 'templeton-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'templeton-building.png');
check('asset templeton-building.png exists', existsSync(file));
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
  // variegated red brick of the facade, the pale
  // rusticated stone of the band, the sills and the
  // string course, the dark teal-green of the window
  // frames and storefronts, the dark blue-grey of the
  // window glass, and the flat amber of the three lit
  // windows -- the sanity rides on the painted share,
  // the brick share, the stone share, the green share,
  // the glass share, the dark share and the lit share,
  // all floored below their measured values on the
  // shipped asset (measured: 86.6% painted, 29.7%
  // brick, 9.2% stone, 10.8% green, 14.3% glass,
  // 14.8% dark, 2.88% lit).
  let painted = 0, glass = 0, dark = 0, brick = 0, stone = 0, green = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 120 && g < 150 && (r - g) > 45 && (r - b) > 60) brick += 1;
    if (Math.abs(r - g) < 32 && Math.abs(g - b) < 32 && s > 380 && s < 660) stone += 1;
    if (g > r && g >= b && s > 90 && s < 330) green += 1;
    if (r > 245 && g > 150 && g < 205 && b > 60 && b < 120) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red brick', brick / px > 0.24, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the rusticated stone band and sills', stone / px > 0.06, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the dark green frames and storefronts', green / px > 0.07, `${(100 * green / px).toFixed(1)}% green`);
  check('asset carries the blue-grey window glass', glass / px > 0.10, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark glass and outlines', dark / px > 0.11, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.018, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-066 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
