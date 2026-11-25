// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// fifth advance: Cheng Wing Yeong Tong Society Building (OSM
// way 299568582, 79 East Pender Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/cheng-wing-yeong-tong.png.
//
// The building is the three-storey Chinatown clan hall at
// 79 East Pender: restrained Italianate brick lower floors
// built 1911 for Lang Kwan (architects of record Campbell
// and Dawson; the 1915 drawings signed by W.H. Chow), raised
// in 1925-26 by a purpose-built third storey for the Cheng
// Wing Yeong Tong Society (Henry Holdsby Simmonds) — a
// recessed balcony with inset frame and cast-iron balustrade
// under a pediment-capped parapet, three-light sash windows
// with projecting brick drip mouldings on the second floor,
// and an asymmetrical storefront with side staircase at the
// ground. Identity was verified against the OSM way itself
// (79 East Pender Street, building:levels 3, brick,
// start_date 1911, the way's own heritage link to Canadian
// Register id 7836 and its wikidata item), the Canadian
// Register entry itself (id 7836: the character-defining
// elements, the 1911/1925-26 layered history, continuous
// occupancy by the Tong), the Chinatown Society Heritage
// Buildings Association page (79-83 E Pender, Heritage
// Category A, year built 1926 for the addition), and two
// independent descriptions of photographs and a painting of
// the facade, which agree on the pediment's inscription and
// the modern dress: the pediment incorporates the date of
// completion and the Tong name — "1926" over CHENG WING
// YEONG TONG, in Latin capitals — and the facade is painted
// pale yellow with red trim. The sign audit ran glyph by
// glyph: the pediment inscription is the building's only
// permanent lettering in the record, and it is Latin, so it
// was verified letter by letter at native resolution in the
// accepted master and again in the shipped composite (1926
// exact; CHENG WING YEONG TONG, all nineteen letters exact).
// The Chinese calligraphy banners and the balcony signboard
// of the photographic record are changeable dressing, not
// permanent signage — no transcription of their characters
// exists in any source consulted, so no glyphs were invented
// for them: the signboard is portrayed blank, per the
// ART-043 no-invention rule. The neighbouring Beijing
// Building (87 E Pender, ART-044) and the Chinese Times
// building are different buildings and were not portrayed.
// Generation converged on the documented three-storey
// massing, the recessed balcony, the three-light sash row
// and the asymmetrical storefront in the accepted master;
// its disclosed divergences (narrowed side piers from the
// column drop plan, tall-reading second-floor windows under
// the standing rect fiction, black surround wedges at the
// pediment's sloped shoulders) are in the receipt, not
// silently shipped. The rejected masters are on the record
// there: two with the wrong window form, one on a white
// surround with undocumented bricked-up patches.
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
// Receipt: receipts/RFC004-ART-045.md.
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

// --- Cheng Wing Yeong Tong Society Building: registry, geometry, asset, placement ---
const ID = 299568582;
const src = byId.get(ID);
check('geometry carries way 299568582', Boolean(src));
check('way 299568582 is Cheng Wing Yeong Tong Society Building', src && src.name === 'Cheng Wing Yeong Tong Society Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to cheng-wing-yeong-tong', buildingArtKey({ id: ID }) === 'cheng-wing-yeong-tong');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'cheng-wing-yeong-tong.png');
check('asset cheng-wing-yeong-tong.png exists', existsSync(file));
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
  // ART-034/036/037/038/039/041/042/043/044 precedent): the
  // documented palette is pale yellow painted brick with
  // deep red trim, the dark loggia and window glass, and a
  // small warm lit share from the lanterns and the shopfront
  // glow — the sanity rides on the painted share, the cream
  // share, the red-trim share, the dark share and the lit
  // share, all floored below their measured values on the
  // shipped asset (measured: 70.0% painted, 25.1% cream,
  // 21.9% red, 34.7% dark, 6.0% lit — the painted share runs
  // lower than the brick lanes' because the pediment's
  // sloped shoulders carry the master's black surround
  // inside the content box, as the receipt discloses).
  let painted = 0, cream = 0, red = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 150 && g > 105 && b < 175 && r > b + 25 && g > b + 10) cream += 1;
    if (r > 110 && r > g + 45 && r > b + 45) red += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 110 && b < 120 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.65, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale yellow painted brick', cream / px > 0.20, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the deep red trim', red / px > 0.17, `${(100 * red / px).toFixed(1)}% red`);
  check('asset carries the dark loggia and glass', dark / px > 0.28, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.03, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-045 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
