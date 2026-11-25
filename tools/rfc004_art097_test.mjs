// RFC-004 ART-097 -- St. James', 303 East Cordova
// Street (OSM way 297829054): bespoke building art
// beyond WO-4's named eight. The slice's seventy-seventh
// entry: the audit below recomputes the dressed count
// from the shipped geometry (81 named polygons).
//
// Identity, proven before any master was trusted (the
// ART-021..096 discipline): the geometry's way 297829054
// carries the name 'St. James''; bounds
// 1503.67 x 1251.80 px, bounds centre (171348.43,
// 135328.78). The live OSM way (fetched on the hunt,
// saved in the lane scratch) is tagged building=church,
// amenity=place_of_worship, denomination=anglican,
// addr:housenumber 303, East Cordova Street,
// wikidata Q7588434, website stjames.bc.ca; nodes at
// lat 49.28233..49.28269, lon -123.09753..-123.09688 --
// the north-east corner of East Cordova and Gore, and
// the church's published coordinates (49.28249,
// -123.09727) fall inside the way. Wikipedia (read in
// full): St. James' Anglican Church, the parish's third
// and present building (the first, of 1881, burned in
// the Great Fire of 1886; the second, of 1886, was torn
// down in 1935); designed by Adrian Gilbert Scott with
// Sharp and Thompson as associate architects; built
// 1935-1937, consecrated 1938; a Greek cross design
// combining Art Deco, Byzantine Revival, Gothic Revival
// and Romanesque Revival; walls of reinforced concrete,
// roofs of slate; heritage designation Municipal. The
// Vancouver designated-buildings list (legally
// protected under Heritage By-law 4837) carries 'St.
// James Anglican Church, 303 East Cordova Street, an
// art deco variant on Byzantine church design,
// 1935-1937, Adrian Gilbert Scott'. NO Canadian
// Register entry -- a disclosed negative: the full
// Canadian Register list for Vancouver contains no St.
// James Anglican Church ('Anglican' occurs 0 times in
// it; its only 'James' hit is Fort St. James). OSM
// carries no building:levels and no register states a
// storey count; the massing follows the photograph --
// a single tall nave volume under the crossing tower.
// NAME/FACT TRAPS AVOIDED: 'Saint James Place' (way
// 1356080984, south-east across Cordova) is a different,
// newer building sharing the saint's name, not this
// church; the parish hall at 230 Gore Avenue and the
// clergy house are separate structures not in this way;
// historic directories (1930/1942/1943) list the church
// at 301 East Cordova and the clergy house at 303 --
// the parish's own current address for the church is
// 303, agreeing with OSM (disclosed, not settled beyond
// that); a masonry blog's claim of brick walls and a
// copper roof contradicts the documented reinforced
// concrete and slate and the photograph, and is
// rejected.
//
// THE PHOTOGRAPH: the facade grounds in the Wikimedia
// Commons photograph 'St James Anglican Church.jpg'
// (1800x1274, Bobanny, April 2007, sha256 4826577c...)
// -- the image Wikipedia carries for the church, taken
// from the south-west across the Cordova x Gore
// intersection. Judged against the proof, it agrees in
// every testable particular: the white-painted concrete
// massing; the octagonal crossing tower banded with
// stepped crenellated parapets; the steep slate
// pyramidal spire with its louvered vent band and green
// finial; the small green-capped turret at the tower's
// left (west); the steep slate roofs and crenellated
// parapets of the lower arms; the tall narrow tower
// lancet; the row of small square windows on the west
// arm; and at the corner the wide entrance porch --
// three dark doors in a recessed rectangular portal up
// a flight of steps, under the frieze lettering
// ST. JAMES' ANGLICAN CHURCH. The houses at the
// photograph's edges are neighbours, not this building.
//
// ELEVATION DRAWN: the Cordova (south, address)
// entrance front in the photograph's own corner
// composition (the ART-095 angled-elevation precedent):
// the porch stands centre, the Gore (west) arm at the
// portrait's left, the Cordova wall running east at
// the right.
//
// SIGN AUDIT: the frieze lettering ST. JAMES' ANGLICAN
// CHURCH over the entrance IS portrayed -- permanent
// facade lettering, legible letter-by-letter in the
// building's own photograph and glyph-verified in the
// accepted master at native-resolution crops (S-T-.
// J-A-M-E-S-' A-N-G-L-I-C-A-N C-H-U-R-C-H; the
// apostrophe after JAMES is present and correct); no
// stencil was needed. The parish notice boards beside
// the doors are changeable dressing, recorded here,
// not transcribed; street signs are not portrayed.
//
// FOUR masters were generated from one detailed prompt
// and audited against the photograph. Master D was
// ACCEPTED (1600x1600, sha256 d7334776...): the church
// alone fills the frame in the photograph's corner
// composition, the sign glyph-correct on every letter,
// and exactly one lit window in the family's strict
// measure (below). Master A was REJECTED (1952x1280):
// two full neighbouring houses in frame, a content
// height of 1115 rows against the 1310 the <=2x growth
// bound requires (2.35x), and only 41 pixels of amber
// measure. Master B was REJECTED (1664x1456): its sign
// is glyph-perfect, but two full neighbouring houses
// stand in frame (the right one's windows are the
// frame's only warm elements), the church itself
// carries ZERO lit pixels on the strict band (5 in the
// whole frame), and the full-frame content height of
// 1263 rows still breaks the growth bound (2.07x).
// Master C was REJECTED (2048x1152): content 1368x1003
// breaks the growth bound on both axes (2.20x / 2.61x)
// and it carries no lit pixel in the measure.
//
// DISCLOSED BOX EXTENSION (this build's one remedy):
// master D's content box by the painted rule measures
// 1498 columns (x 47..1544) -- six columns short of the
// 1504 the <=2x growth bound requires for the
// 3007-wide asset, and no threshold change widens it
// (the columns outside are pure background, painted
// fraction 0.000). The build extends the box by three
// columns of the master's own background on each side
// (x 44..1547). Every shipped pixel remains a master
// pixel -- the box already ships the plum ground around
// the spire -- zero resampling, and the growth bound
// holds. Further disclosed master-D defects (no
// correction applied): two lancets of the right wing
// are dealt warm -- exactly one meets the strict lit
// band (5,440 px, all inside the right lancet); its
// neighbour is paler and contributes 0 band pixels
// (the ART-096 pale-amber pattern); low fragments of
// the neighbouring houses stand at both bottom corners
// of the frame as dealt -- they are not part of this
// building; the spire finial carries a small cross in
// the master (the building's 1974 photograph shows a
// cross; the 2007 photograph shows the green finial
// cap), and the cross stands above the content box's
// top edge and does not ship; the porch is dealt
// centred, as the corner photograph shows it, rather
// than at the west end of a flattened south elevation.
//
// Exactly one lit window ships: the right wing's
// right-hand warm lancet. The lit unit is isolated on
// its strict measured band (the band r>=200, r-g>=52,
// g-b>=35, b<=112, r-b>=105 isolates 5,440 pixels on
// the master content, ALL inside the lancet's glass at
// content x 1196..1256, y 927..1223) and asserted
// pre/post build by exact mask equality through the
// index maps (build.py; 19,844 pixels as shipped).
//
// Mapping: native pixels only, zero resampling -- the
// master's content box (1504x1405, by the
// painted-fraction rule at 0.02 with 'painted' as
// colour distance > 45 from the master's corner-median
// background (52, 30, 58), plus the disclosed 3-column
// background extension each side) is GROWN on columns
// 1504 -> 3007 and on rows 1405 -> 2620 by
// block-proportional repeat of the lowest-detail lines
// within eight blocks (every source line at most
// twice). The asset is 3007x2620 (2x the draw rect:
// bounds 1503.67 x 1251.80 px plus heightPx 58). Asset
// sha256 d1fba8c8... (1,641,132 bytes), installed by
// the chunked-append writer with readback hash verify.
//
// 279.4 m from the Main & Hastings anchor, the slice's
// seventy-seventh unbuilt entry; the next nearest
// unbuilt named building in the chain's order is
// Chinese Cultural Centre (way 298855110) at 286.1 m.
// (312 Main remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-097', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- St. James': registry, geometry, asset, placement ---
const ID = 297829054;
const src = byId.get(ID);
check('geometry carries way 297829054', Boolean(src));
check('way 297829054 is St. James\'', src && src.name === 'St. James\'', src ? src.name : 'missing');
check('buildingArtKey resolves the building to st-james', buildingArtKey({ id: ID }) === 'st-james');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'st-james.png');
check('asset st-james.png exists', existsSync(file));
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
  // precedent): the sanity rides on the painted share
  // (colour distance > 45 from the master's plum
  // background (52, 30, 58) -- the build's own rule;
  // the box ships the plum ground around the spire, so
  // the painted share is lower than a wall-filling
  // portrait's), the white share (the white-painted
  // concrete of the church), the slate share (the
  // blue-grey slate roofs and glazing), the green share
  // (the verdigris finial and turret cap), the dark
  // share (painted pixels under sum 150: the doors,
  // outlines and deep shadow, the plum ground itself
  // excluded by the painted condition), and the lit
  // share on the strict measured band this portrait's
  // one lit window uses (the band r>=200, r-g>=52,
  // g-b>=35, b<=112, r-b>=105 isolates 5,440 pixels on
  // the master content, ALL inside the right wing's
  // right-hand warm lancet; its paler neighbour lancet
  // contributes 0 band pixels). All floored below their
  // measured values on the shipped asset (measured:
  // 55.8% painted, 21.0% white, 33.7% slate, 1.9%
  // green, 3.3% dark, 0.25% lit).
  let painted = 0, white = 0, slate = 0, green = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      const isPainted = Math.abs(r - 52) + Math.abs(g - 30) + Math.abs(b - 58) > 45;
      if (isPainted) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the right
        // wing's right-hand warm lancet, mask-audited
        // pre/post build (build.py) at asset x
        // 2392..2513, y 1736..2281. Warm-lit pixels
        // anywhere else would be a second lit cell
        // or a palette leak.
        if (x < 2368 || x > 2537 || y < 1712 || y > 2305) litOutside += 1;
      } else {
        if (r > 180 && g > 180 && b > 170) white += 1;
        if (b >= g && g >= r && s > 80 && s < 620) slate += 1;
        if (g >= r + 10 && g >= b && s > 90 && s < 560) green += 1;
        if (isPainted && s < 150) dark += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.50, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the white-painted concrete of the church', white / px > 0.18, `${(100 * white / px).toFixed(1)}% white`);
  check('asset carries the blue-grey slate of the roofs and glazing', slate / px > 0.28, `${(100 * slate / px).toFixed(1)}% slate`);
  check('asset carries the verdigris of the finial and turret cap', green / px > 0.010, `${(100 * green / px).toFixed(2)}% green`);
  check('asset carries the dark doors, outlines and deep shadow', dark / px > 0.02, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.001, `${(100 * lit / px).toFixed(3)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-097 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
