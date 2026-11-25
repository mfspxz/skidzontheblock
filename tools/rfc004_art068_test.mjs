// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-eighth advance: Town and Robinson Block (OSM
// way 136571585, 214 Carrall Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/town-and-robinson-block.png.
//
// Verified against the OSM way itself (addr 214
// Carrall Street, building=commercial,
// building:architecture Victorian Italianate,
// building:levels 2, building:material masonry,
// start_date 1889, heritage link to Canadian
// Register id 2513, wikidata Q102338559) and the
// Canadian Register entry id 2513 read in full: the
// two-storey Victorian Italianate masonry hotel
// block on the east side of Carrall Street in
// Gastown, built 1889 to Charles Osborn
// Wickenden's design (contractors McGhie and
// McLuckie), formally recognized 2003/01/14
// (Vancouver Charter s.593; the Vancouver Heritage
// Register lists 214-218 Carrall, class M, HA),
// also the Kings, Klondike and Greyhound hotels,
// today the Blarney Stone's building. The
// Register's character-defining elements fix the
// dress: two-storey symmetrical form with flat
// roof, brick facade with a continuous
// rough-dressed sandstone sill course, segmented
// arch windows, stepped parapets and corbelled
// brick detail, seven double-hung 1-over-1
// wood-sash windows on the front facade upper
// storey, and a sheet metal cornice between the
// ground and upper storeys. The portrait draws
// the Carrall Street (address) elevation on the
// Wikimedia Commons photographs of the building
// (facade ground truth): teal-painted brick under
// a shallow parapet with a corbelled brick
// course, the seven segmental-arch sash windows
// with cream frames over the sill course and its
// row of pale plates, the black cornice band, and
// the black storefront with panelled folding
// doors, transom panels and stone footings,
// exactly two lit windows. The address range is
// disclosed, not settled: the way and the
// Register say 214 Carrall, the Vancouver
// Heritage Register lists the block at 214-218
// Carrall. No permanent building-name lettering
// stands on the building and none was portrayed;
// the Blarney Stone's projecting neon sign and
// the 214 door number are the tenancy's signage
// and were not transcribed. Build: native pixels
// only, zero resampling -- columns grow by
// block-proportional repeat over seven measured
// window-centred segments, every source column
// used at most twice; rows shed by
// block-proportional lowest-detail drop over six
// measured blocks with per-block caps; the two
// lit windows asserted by the build before and
// after compositing.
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
// Receipt: receipts/RFC004-ART-068.md.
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

// --- Town and Robinson Block: registry, geometry, asset, placement ---
const ID = 136571585;
const src = byId.get(ID);
check('geometry carries way 136571585', Boolean(src));
check('way 136571585 is Town and Robinson Block', src && src.name === 'Town and Robinson Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to town-and-robinson-block', buildingArtKey({ id: ID }) === 'town-and-robinson-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'town-and-robinson-block.png');
check('asset town-and-robinson-block.png exists', existsSync(file));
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
  // teal-painted brick of the upper storey, the dark
  // blue-grey glass of the five unlit sash windows, the
  // black of the sheet-metal cornice and the storefront,
  // the pale stone of the sill course, the plates and
  // the pier footings, and the flat amber of the two
  // lit windows -- the sanity rides on the painted
  // share, the teal share, the glass share, the dark
  // share, the pale share and the lit share, all
  // floored below their measured values on the shipped
  // asset (measured: 82.6% painted, 33.3% teal, 17.6%
  // glass, 38.5% dark, 5.8% pale, 2.79% lit).
  let painted = 0, glass = 0, dark = 0, teal = 0, pale = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (g > r + 15 && b > r + 15 && Math.abs(g - b) < 45 && s > 200 && s < 520) teal += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (Math.min(r, g, b) > 170 && s > 540) pale += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the teal-painted brick', teal / px > 0.28, `${(100 * teal / px).toFixed(1)}% teal`);
  check('asset carries the blue-grey window glass', glass / px > 0.14, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the black cornice and storefront', dark / px > 0.32, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the pale stone sill and footings', pale / px > 0.04, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the lit windows', lit / px > 0.02, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-068 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
