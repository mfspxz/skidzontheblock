// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-second advance: Holden Building (OSM way
// 299582433, 16 East Hastings Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/holden-building.png.
//
// Verified against the OSM way itself (addr 16 East
// Hastings Street, building=commercial, Chicago
// style, building:levels 10, architect William Tuff
// Whiteway, start_date 1911, heritage link to
// Canadian Register id 7982) and the Canadian
// Register entry read in full: a ten-storey masonry
// Chicago-style office building in Gastown, formally
// recognized 2003/01/14 (Vancouver Charter s.593,
// Fed/Prov/Terr identifier DhRs-128), also known as
// Century Tower and Tellier Tower, built 1910-1911
// by John Coughlan and Sons for William Holden,
// served as Vancouver's City Hall 1924-1936, and
// refurbished in 1988 as a DERA cooperative
// residence for seniors, renamed for Gerald Tellier;
// character-defining elements include the siting on
// the property lines, the I-shaped plan with light
// wells on the west and east facades, the Chicago-
// style tripartite facade, the rusticated stone
// pilasters, the decorated arch entry at the east
// end of the facade with HOLDEN BUILDING inscribed
// above the highly-decorated Romanesque arch, the
// one-over-one double-hung sash windows of the upper
// storeys, and the richly-decorated spandrel panels.
// The address range is disclosed, not settled: the
// way and the Register say 16 East Hastings where
// Wikipedia's heritage list says 10-16 and Heritage
// Vancouver's watch list says Nos. 12-16; the
// portrait carries no number. The portrait draws
// the Hastings (address) elevation on the 2011
// Wikimedia Commons photograph of the facade
// (facade ground truth; the photograph's camera
// looks from the north-east, so the arch at its
// frame-left is the facade's east end, and the
// series' drawn elevations carry map orientation,
// east at the portrait's right): a rusticated
// stone base of ground and second floors (tall
// second-floor windows with carved cartouches over
// a medallion frieze band), seven shaft floors of
// buff brick with seven tall sash windows each, a
// capital floor with stone pilasters and carved
// cartouche spandrel panels under a heavy
// projecting stone cornice, storefront bays with
// round stone columns and green-bronze transom
// panels west of the arch, and the Romanesque arch
// entry at the east end, exactly two lit windows.
// Sign audit: the inscription above the arch is
// portrayed letter-exact (HOLDEN BUILDING, 13
// glyphs, verified glyph-by-glyph on dedicated
// crops of the accepted master and the shipped
// composite) -- the Register documents the
// inscription verbatim as a character-defining
// element and the inscribed panel with raised
// capitals is visible in the photographs, though
// the weathered glyphs are not individually crisp
// in any photograph in hand, a legibility limit
// disclosed on the receipt; tenant and storefront
// signage and street signs are changeable dressing
// and were not transcribed. Masters 1, 2, 3 and 5
// were rejected (wrong bay counts of nine or
// thirteen against the documented seven, two-floor
// capitals, five-floor shafts, wrong lit counts);
// master4 drew the documented seven bays and the
// tripartite massing but six shaft floors against
// the documented seven and four lit windows, and
// was accepted with two disclosed remedies: one
// whole shaft floor unit is duplicated in the
// build's row map (the ART-064 floor-unit
// precedent, in the growth direction), and the
// dim lit pair's window cells were replaced with
// the same floor's own dark windows before
// compositing (the ART-068 targeted-correction
// precedent; 21,426 px changed inside the two
// cells only). Accepted-master defects disclosed:
// five narrower storefront bays against the
// photograph's wider bays, the rusticated stone
// reading pink-brown against the photograph's
// light grey, cross-muntin divided lights against
// the documented 1-over-1 sash, and one faint
// warm-tinted pane among the strays. Build: native
// pixels only, zero resampling -- columns grow by
// block-proportional repeat over seven measured
// window-centred segments with the inscription's
// 166 letter-ink columns protected at exactly one
// copy, rows grow by block-proportional repeat
// over ten measured blocks plus the duplicated
// floor unit (its rows used exactly twice and
// given no further repeats) with the letter rows
// protected, every source row and column used at
// most twice, and the two lit windows asserted by
// the build before and after compositing (by
// window-cell grid and mapped bounding boxes; the
// 217 amber-test strays outside the two boxes are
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
// Receipt: receipts/RFC004-ART-072.md.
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

// --- Holden Building: registry, geometry, asset, placement ---
const ID = 299582433;
const src = byId.get(ID);
check('geometry carries way 299582433', Boolean(src));
check('way 299582433 is Holden Building', src && src.name === 'Holden Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to holden-building', buildingArtKey({ id: ID }) === 'holden-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'holden-building.png');
check('asset holden-building.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the pale
  // buff-cream brick of the shaft, the light grey stone of
  // the base, capital and cornice, the dark blue-grey glass
  // of the unlit windows, the black surround, the grey-
  // green of the window frames and transom panels, and the
  // amber of the two lit windows -- the sanity rides on the
  // painted share, the buff share, the stone share, the
  // glass share, the dark share, the green share and the
  // lit share, all floored below their measured values on
  // the shipped asset (measured: 81.9% painted, 32.1%
  // buff, 20.1% stone, 9.1% glass, 20.2% dark, 0.35%
  // green, 0.13% lit).
  let painted = 0, glass = 0, dark = 0, buff = 0, stone = 0, green = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= g && g >= b && s > 380 && s < 730 && (r - b) < 110 && (r - b) > 25) buff += 1;
    if (Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && s > 330) stone += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (g > r + 12 && g >= b && s > 120 && s < 520) green += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.78, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the buff brick', buff / px > 0.27, `${(100 * buff / px).toFixed(1)}% buff`);
  check('asset carries the light stone', stone / px > 0.16, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the blue-grey window glass', glass / px > 0.07, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark surround', dark / px > 0.16, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the grey-green frames', green / px > 0.002, `${(100 * green / px).toFixed(2)}% green`);
  check('asset carries the lit windows', lit / px > 0.0008, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-072 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
