// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-eighth advance: Desrosiers Block (OSM way
// 299582432, 6-8 East Hastings Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/desrosiers-block.png.
//
// Verified against the shipped geometry (way
// 299582432 "Desrosiers Block", 245.8 m from the
// Main x Hastings anchor), the OSM way itself read
// live (addr 6-8 East Hastings Street, building
// Edwardian, building:levels 2, start_date 1901,
// heritage link to Canadian Register id 8271), the
// Canadian Register entry id 8271 read in full
// (DhRs-126, designated 2003/01/14: the two-storey
// Edwardian commercial block built in 1901 by
// contractor P.J. Donahue for Michael Desrosiers,
// a plumber who also operated a retail stove
// outlet; character-defining elements include the
// moulded sheet metal parapet, the projecting
// pediment inscribed "Desrosiers Block" supported
// by circular columns on each side, stone brackets
// and dentilled cornice, medallions at the top of
// three stone pilasters between windows, four
// large double-hung one-over-one sash windows in
// stone surrounds, and rusticated stone string
// courses above the ground floor), and the
// photographic record (the Register's own front
// facade photograph, hpimages 29531; the 2011
// Commons photograph of the neighbouring Holden
// Building, whose frame catches this facade and
// its pediment at readable resolution).
// DISCLOSED, not settled: the date -- the
// Register and OSM give 1901, Heritage Vancouver
// gives 1899 and records that a crowning section
// bearing 1899 stood on the cornice until at
// least 1936; that section is lost and is not
// portrayed, and the portrait carries no date.
// DISCLOSED: the address -- 6 (Register), 6-8
// (OSM), filed under 8 (Heritage Site Finder);
// the portrait carries no number. A MISREADING
// AVOIDED: the red-brick building at the left
// edge of the 2011 Holden photograph is the Con
// Jones Building (20 East Hastings, east of the
// Holden), not this building; the Desrosiers
// Block stands WEST of the Holden, between it
// and the Pennsylvania Hotel, and is the pale
// two-storey facade at the tower's base in that
// photograph and the Register's. The portrait
// draws the EAST HASTINGS (address) elevation.
// Oriented by the series' map-orientation rule
// (the direction clockwise from the facade's
// outward normal at the portrait's right --
// north-facing here, so the east end stands at
// the portrait's right). Sign audit: the
// pediment inscription DESROSIERS BLOCK is the
// building's one permanent facade lettering --
// documented verbatim in the Register's
// character-defining elements and legible in the
// 2011 photograph ("DESROSIERS BL" reads clear
// of the trolley wires; the full text rests on
// the Register's documented wording, the ART-072
// legibility pattern, disclosed on the receipt)
// -- and is portrayed letter-exact, verified
// glyph-by-glyph on native crops of the accepted
// master and of the shipped composite. The
// market awning, the OPEN neon and every shop
// sign in the photographs are tenant dressing
// and were not transcribed. Master1 was rejected
// (eight-pane French windows against the
// documented one-over-one sash; a blank boarded
// storefront against the documented retail
// glass). Master2 was rejected (the pediment
// lettering set on two lines against the
// Register's documented single inscribed line).
// Master3 was accepted with disclosed defects:
// its medallions read as floral rosettes rather
// than plain discs, its parapet end posts are
// ball-topped where the record's circular
// columns flank the pediment itself, and its
// rusticated band reads heavier than the
// record's string course. Build: native pixels
// only, zero resampling -- the content box
// (master x 167-1081 by the painted-fraction
// rule, y 88-1638; 915x1551) sheds columns to
// 420 in three zones (the pediment's sign span,
// content x 264-672, sheds by uniform stride at
// the global ratio so the glyphs and the word
// gap keep their proportions; the outer zones
// shed by window-centred segments, plain wall
// first and glass last, quotas 109/12/111 around
// the sign's 188) and grows rows to 2484 by
// block-proportional repeat over five blocks
// (parapet / cornice and frieze / upper floor /
// rusticated band / ground floor; quotas
// 325/385/895/272/607); every source column is
// used at most once and every source row at
// most twice, asserted; exactly two lit cells
// asserted before and after compositing (upper
// floor bays 2 and 4).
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
// Receipt: receipts/RFC004-ART-078.md.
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

// --- Desrosiers Block: registry, geometry, asset, placement ---
const ID = 299582432;
const src = byId.get(ID);
check('geometry carries way 299582432', Boolean(src));
check('way 299582432 is Desrosiers Block', src && src.name === 'Desrosiers Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to desrosiers-block', buildingArtKey({ id: ID }) === 'desrosiers-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'desrosiers-block.png');
check('asset desrosiers-block.png exists', existsSync(file));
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
  // A painted building, not a surround frame: the
  // documented palette is present. The palette floors
  // are RECALIBRATED for this portrait (the ART-034+
  // precedent): the pale blue-grey painted stone of
  // the facade, the dark blue-grey glass of the unlit
  // windows and storefront, and the amber of the two
  // lit windows -- the sanity rides on the painted
  // share, the stone share, the glass share and the
  // lit share, all floored below their measured
  // values on the shipped asset (measured: 76.7%
  // painted, 36.2% stone, 26.7% glass, 2.18% lit).
  let painted = 0, stone = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (s > 450 && (Math.max(r, g, b) - Math.min(r, g, b)) < 80 && b >= r) stone += 1;
    if (b >= g && g >= r && s > 90 && s < 340) glass += 1;
    if (r > 200 && g > 110 && g < 220 && b < 150 && (r - b) > 90) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale blue-grey painted stone', stone / px > 0.30, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the blue-grey window glass', glass / px > 0.20, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit windows', lit / px > 0.01, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-078 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
