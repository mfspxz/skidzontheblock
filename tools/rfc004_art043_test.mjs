// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// third advance: Olivia Skye (OSM way 299584083, 41 East
// Hastings Street), registered in client/js/building-art.js
// with its portrait at client/assets/buildings/olivia-skye.png.
//
// The building is the thirteen-storey mixed-income apartment
// tower the Atira Development Society opened on March 16,
// 2018 on the former United We Can bottle depot site,
// designed by Perkins+Will: 198 studio and junior
// one-bedroom homes (52 at shelter rates, 68 at housing-
// income limits, 78 at low-end-of-market), named in honour
// of Marnie Crassweller, after her daughters Olivia and
// Skye. Its Hastings facade is a pale blue-grey window grid
// in silver-grey frames split by two dark charcoal-brick
// piers; Judy Chartrand's fourteen black-and-white art-glass
// panels — women figures around a medicine wheel — are set
// into the left and right window fields, a vivid sky-blue
// band runs above the glazed ground floor, the residential
// entrance stands in a red portal at the left end under a
// glass canopy, and a red band crowns the set-back top
// floor. Identity was verified against the OSM way itself
// (41 East Hastings Street, building=apartments,
// building:levels=13), the developer's own project record
// (Atira Development Society; Vancity Affordable Housing
// Accelerator listing: 198 homes, completion 2018), the
// March 2018 opening releases (CMHC / Canada & BC
// announcement), urbanYVR's opening report (Perkins+Will;
// the 7,000 sq ft ground-floor retail space) and the
// developer's 2018 facade photograph. Every source agrees
// on thirteen storeys; no floors discrepancy stands. The
// facade carries NO name sign — none was portrayed, and a
// master inventing lettering would have been rejected on
// that ground; the panel figures were inspected panel by
// panel at native resolution in the master and again in
// the shipped composite (fourteen measured panel boxes,
// protected at repeat exactly 1 in both axes). Generation
// converged on the documented massing, the blue band, the
// red portal and crown and the panel fields in the
// accepted master; it drew panels at all fourteen
// documented positions (six left, eight right, each
// measured as a protected box in the build). Its disclosed
// divergences (two thin blue spandrel strips on the lowest
// shaft rows; the left field's setbacks arriving early)
// are in the receipt, not silently shipped. The rejected
// master
// read as evening (heavy amber-lit share against the
// documented daytime building) with the red band displaced
// one floor below the crown.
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
// Receipt: receipts/RFC004-ART-043.md.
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

// --- Olivia Skye: registry, geometry, asset, placement ---
const ID = 299584083;
const src = byId.get(ID);
check('geometry carries way 299584083', Boolean(src));
check('way 299584083 is Olivia Skye', src && src.name === 'Olivia Skye', src ? src.name : 'missing');
check('buildingArtKey resolves the building to olivia-skye', buildingArtKey({ id: ID }) === 'olivia-skye');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'olivia-skye.png');
check('asset olivia-skye.png exists', existsSync(file));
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
  // ART-034/036/037/038/039/041/042 precedent): the documented
  // palette is pale blue-grey glass and silver frames over
  // dark charcoal-brick piers, with the vivid blue band and
  // the red portal/crown as signature accents — the sanity
  // rides on the painted share, the pale share, the dark
  // share and the two accent shares, all floored below their
  // measured values on the shipped asset (measured: 87.9%
  // painted, 38.2% pale, 13.1% dark, 2.7% blue, 1.5% red,
  // 0.1% warm-lit — a daytime facade, so no lit floor is set).
  let painted = 0, pale = 0, dark = 0, blue = 0, red = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 170 && g > 165 && b > 140 && Math.max(r, g, b) - Math.min(r, g, b) < 50) pale += 1;
    if (s < 90) dark += 1;
    if (b > 150 && g > 100 && b > r + 60) blue += 1;
    if (r > 150 && g < 90 && b < 90) red += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale glass-and-frame palette', pale / px > 0.30, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark charcoal piers', dark / px > 0.10, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the vivid blue band', blue / px > 0.015, `${(100 * blue / px).toFixed(1)}% blue`);
  check('asset carries the red portal and crown', red / px > 0.008, `${(100 * red / px).toFixed(1)}% red`);
}

console.log(`\nRFC004 ART-043 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
