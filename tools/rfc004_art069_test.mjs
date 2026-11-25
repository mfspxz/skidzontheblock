// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-ninth advance: Yue Shan Society Buildings
// (OSM way 1364855191, 33-47 East Pender Street),
// registered in client/js/building-art.js with its
// portrait at
// client/assets/buildings/yue-shan-society-buildings.png.
//
// Verified against the OSM way itself (building=yes,
// historic=building, heritage link to Canadian
// Register id 11192) and the Canadian Register entry
// id 11192 read in full: a complex of three buildings
// around a central courtyard on the north side of
// East Pender Street in Chinatown, formally
// recognized 2003/01/14 (Vancouver Charter s.593;
// Fed/Prov/Terr DhRs-13) -- 33-39 E Pender, a
// three-storey brick building of the early 1920s
// designed by W.H. Chow, the only identified
// Chinese-Canadian architect practising at the time,
// home since 1943 to the Yue Shan Society (formed
// 1894 for people from Pan Yu County, near
// Guangzhou); 41-47 E Pender, a two-storey five-bay
// building of 1889; and the three-storey tenement at
// 37 E Pender (c. 1914) abutting the lane. The
// Register's character-defining elements fix the
// dress: for 33-39, three-storey construction, metal
// cornice set against brick parapet, expressed party
// walls, building-width fenestration, taller top
// storey accommodating a meeting hall, recessed
// balconies with globe luminaires, a 'cheater
// storey' over the storefront; for 41-47, two-storey
// construction, a single central entry and
// symmetrical elevation, modest Italianate elements
// such as the decorative brackets below the cornice
// and the five tall narrow windows on the second
// floor. The portrait draws the combined East
// Pender frontage on the Wikimedia Commons
// photographs of the buildings (2012 and 2024,
// facade ground truth): the Chow building's
// red-painted brick, green cornice, recessed
// top-floor balcony and building-wide windows, and
// the 1889 building's variegated brick, bracketed
// green cornice and five tall upper windows,
// exactly two lit windows. The lane building at 37
// E Pender faces the rear lane and is not on the
// drawn elevation. Both society boards are
// portrayed letter-exact: the hall board
// 禺山總公所 (displayed in the board's own
// right-to-left arrangement as 所公總山禺) and the
// entry board 禺山 (displayed 山禺), black
// calligraphy on white, verified glyph-by-glyph on
// the photographs; the boards' small end
// inscriptions are illegible in every source in
// hand and were not transcribed, and the ground
// floors' tenant signs are changeable dressing and
// were not transcribed. The Register's headline
// construction date, 1889, is the 41-47 building's;
// the Chow building is early 1920s -- the complex
// carries both, disclosed in the receipt. Build:
// native pixels only, zero resampling -- the source
// frame is the master's content columns by its full
// height (the ART-067 precedent: the plan depth
// forces the target past twice the content height,
// so the black head/foot margins are carried as
// surround blocks); columns and rows grow by
// block-proportional repeat over measured segments
// and blocks, every source row and column used at
// most twice, and the two boards' glyph ink columns
// and rows are protected at exactly one copy
// (asserted by the build); the two lit windows are
// asserted by the build before and after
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
// Receipt: receipts/RFC004-ART-069.md.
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

// --- Yue Shan Society Buildings: registry, geometry, asset, placement ---
const ID = 1364855191;
const src = byId.get(ID);
check('geometry carries way 1364855191', Boolean(src));
check('way 1364855191 is Yue Shan Society Buildings', src && src.name === 'Yue Shan Society Buildings', src ? src.name : 'missing');
check('buildingArtKey resolves the building to yue-shan-society-buildings', buildingArtKey({ id: ID }) === 'yue-shan-society-buildings');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'yue-shan-society-buildings.png');
check('asset yue-shan-society-buildings.png exists', existsSync(file));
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
  // red paint and variegated red brick of the two
  // buildings, the dark blue-grey glass of the unlit
  // windows, the black surround the tall rect carries
  // (the ART-067 frame precedent), the pale boards,
  // window frames and balcony globes, the green of the
  // cornices and trim, and the flat amber of the two
  // lit windows -- the sanity rides on the painted
  // share, the red share, the glass share, the dark
  // share, the pale share, the green share and the
  // lit share, all floored below their measured values
  // on the shipped asset (measured: 63.9% painted,
  // 23.1% red, 18.8% glass, 37.3% dark, 1.5% pale,
  // 9.3% green, 1.94% lit).
  let painted = 0, glass = 0, dark = 0, red = 0, pale = 0, green = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > g + 25 && r > b + 25 && s > 150 && s < 560) red += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (Math.min(r, g, b) > 170 && s > 540) pale += 1;
    if (g > r + 10 && g >= b && s > 150 && s < 480) green += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.58, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red paint and brick', red / px > 0.19, `${(100 * red / px).toFixed(1)}% red`);
  check('asset carries the blue-grey window glass', glass / px > 0.15, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark surround and storefronts', dark / px > 0.32, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the pale boards, frames and globes', pale / px > 0.010, `${(100 * pale / px).toFixed(2)}% pale`);
  check('asset carries the green cornices and trim', green / px > 0.07, `${(100 * green / px).toFixed(1)}% green`);
  check('asset carries the lit windows', lit / px > 0.014, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-069 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
