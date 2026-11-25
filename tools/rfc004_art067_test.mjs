// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-seventh advance: The View (OSM way 482919232,
// 250 Powell Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/the-view.png.
//
// Verified against the OSM way itself (addr 250
// Powell Street, building=apartments, building:flats
// 96, building:levels 7, old_name Vancouver Remand
// Centre, operator The Bloom Group) and the
// provincial record read in full (the BC Gov News
// release of March 20, 2014 and factsheet of August
// 5, 2015, and the City housing covenant released
// under FOI 2020-321): the former Vancouver Remand
// Centre at the corner of Powell and Gore, built
// 1981 to Richard Henriquez's design, closed in
// 2002, renovated 2014-15 by Henriquez Partners
// Architects (Mierau contractors, completed 2015)
// into 96 units of affordable housing on floors 2-7
// over the Downtown Community Court, operated by
// The Bloom Group; the project received the 2016
// VRCA Silver Award of Excellence and a City of
// Vancouver Urban Design Award for Outstanding
// Sustainable Design. No Canadian Register entry
// names the building (the Register's Powell Street
// listings are other buildings) and it carries no
// heritage designation. The portrait draws the Gore
// Avenue elevation on the Mierau gallery photographs
// (the facade ground truth): five rows of wide
// blue-grey windows in dark frames with pale
// spandrel panels in a checker rhythm over the
// blank red-brick podium band, the grey louver
// screen band and the glazed court level with its
// plain entrance canopy, the slab's brick end
// towers rising above the roofline at both ends,
// exactly two lit windows. The Powell Street
// (address) elevation is the slab's brick north
// end, documented only obliquely in the photographs
// (the north tower and its cheek windows), and is
// not the drawn elevation; the series draws one
// elevation per building. The storey count is
// disclosed, not settled: the way tags 7 levels and
// the covenant puts the homes on floors 2-7, but
// the photographed glass block shows five window
// rows over the podium; the portrait carries the
// photograph's five rows. The build date is
// disclosed, not settled: the Province says built
// 1981; a UCLA Luskin account says 1973. No
// permanent building-name lettering stands on the
// building and none was portrayed; the court
// canopy's DOWNTOWN COMMUNITY COURT lettering and
// its 211 number are the ground floor's
// institutional signage and were not transcribed.
// Build: native pixels only, zero resampling --
// the source frame is the master's full height by
// its content width (the drawn rect's doubled
// height exceeds twice the master's content
// height, so the master's black head and foot
// margins are carried as surround rows inside the
// asset, disclosed on the receipt); columns and
// rows grow by block-proportional repeat over
// measured segments and blocks, every source row
// and column used at most twice, the two lit
// windows asserted by the build before
// compositing.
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
// Receipt: receipts/RFC004-ART-067.md.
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

// --- The View: registry, geometry, asset, placement ---
const ID = 482919232;
const src = byId.get(ID);
check('geometry carries way 482919232', Boolean(src));
check('way 482919232 is The View', src && src.name === 'The View', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-view', buildingArtKey({ id: ID }) === 'the-view');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-view.png');
check('asset the-view.png exists', existsSync(file));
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
  // red-brown brick of the podium band and the end
  // towers, the blue-grey glass of the curtain wall and
  // the court level, the pale blue-white of the spandrel
  // checker, the dark frames and outlines, and the flat
  // amber of the two lit windows -- the sanity rides on
  // the painted share, the brick share, the glass share,
  // the pale share, the dark share and the lit share,
  // all floored below their measured values on the
  // shipped asset (measured: 67.5% painted, 10.0%
  // brick, 14.4% glass, 20.6% pale, 33.4% dark,
  // 1.08% lit). The painted share stands below the
  // family norm because the master's black head and
  // foot margins are carried as surround rows inside
  // the asset (disclosed on the receipt).
  let painted = 0, glass = 0, dark = 0, brick = 0, pale = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 120 && g < 150 && (r - g) > 45 && (r - b) > 60) brick += 1;
    if (Math.min(r, g, b) > 170 && s > 540) pale += 1;
    if (r > 245 && g > 150 && g < 205 && b > 60 && b < 120) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-brown brick', brick / px > 0.08, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.11, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the pale spandrel checker', pale / px > 0.16, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass and outlines', dark / px > 0.27, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.008, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-067 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
