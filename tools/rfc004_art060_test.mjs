// RFC-004 orders 021-040 (Bespoke architectural art),
// fortieth advance: Chinese Benevolent Association
// Building (OSM way 298845667, 108 East Pender Street),
// registered in client/js/building-art.js with its
// portrait at
// client/assets/buildings/chinese-benevolent-association.png.
//
// The building is the headquarters of the Chinese
// Benevolent Association, verified against the OSM way
// itself (addr 108 East Pender Street, building:levels
// 4, building:material stone, start_date 1909, heritage
// link to Canadian Register id 7800) and the Register
// entry (104 East Pender Street): a four-storey
// structure of 1909 — construction began in 1908 under
// Yip Sang's supervision — with a store on the ground
// floor and public assembly spaces above, the first
// full expression of the mature 'Chinatown style'. The
// portrait draws the East Pender elevation from the
// building's 2024 photograph: pale sage-green granite
// facade between rusticated stone party-wall piers,
// recessed balconies with decorative iron balustrades
// on the upper three floors, pendant globe lights in
// the fourth-floor recess, dentilled cornice bands
// between floors, the separate CBA entrance door at
// the left of the blank ground-floor shopfront with
// its 108 beside it, and exactly two second-floor
// windows lit. Two lettered elements stand on the
// facade and both are portrayed letter-exact, as the
// Register documents both as character-defining: the
// raised parapet plaque under its hipped cap, reading
// CHINESE.B.A. / BUILDING. / 1909., and the dark
// signboard above the third-floor balcony carrying
// four gold characters in the board's own traditional
// right-to-left arrangement (displayed left to right:
// 館會華中, reading 中華會館). The board's small
// vertical end inscriptions and the carved characters
// on the right-hand pier are not legible enough in the
// photographic record to transcribe and were not
// portrayed; the ground-floor tenant signage was not
// transcribed; the red lanterns hung on the facade are
// changeable dressing and were not portrayed.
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
// Receipt: receipts/RFC004-ART-060.md.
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

// --- CBA Building: registry, geometry, asset, placement ---
const ID = 298845667;
const src = byId.get(ID);
check('geometry carries way 298845667', Boolean(src));
check('way 298845667 is Chinese Benevolent Association Building', src && src.name === 'Chinese Benevolent Association Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to chinese-benevolent-association', buildingArtKey({ id: ID }) === 'chinese-benevolent-association');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'chinese-benevolent-association.png');
check('asset chinese-benevolent-association.png exists', existsSync(file));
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
  // pale sage-green of the granite facade and storefront,
  // the grey of the rusticated stone piers, the blue-grey
  // of the balcony glass, the dark of the recesses and
  // surround wedges, the flat amber of the two lit
  // windows, and the gold of the signboard characters
  // — the sanity rides on the painted share, the sage
  // share, the glass share, the stone share, the dark
  // share, the lit share and the gold share, all floored
  // below their measured values on the shipped asset
  // (measured: 79.7% painted, 30.7% sage, 7.6% glass,
  // 20.7% stone, 26.1% dark, 0.20% lit, 0.72% gold).
  let painted = 0, sage = 0, glass = 0, stone = 0, dark = 0, lit = 0, gold = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (g >= r && g >= b && r > 120 && s > 380 && s < 640 && (mx - mn) < 70) sage += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if ((mx - mn) < 34 && s > 210 && s < 560 && b >= g - 6 && b >= r - 6) stone += 1;
    if (s < 90) dark += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && (r - b) > 110) lit += 1;
    if (r > 165 && g > 125 && b < 115 && (r - b) > 85 && (g - b) > 40) gold += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.74, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale sage-green granite', sage / px > 0.25, `${(100 * sage / px).toFixed(1)}% sage`);
  check('asset carries the blue-grey balcony glass', glass / px > 0.05, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the rusticated stone piers', stone / px > 0.16, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the dark recesses and surround', dark / px > 0.21, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.001, `${(100 * lit / px).toFixed(2)}% lit`);
  check('asset carries the gold signboard characters', gold / px > 0.004, `${(100 * gold / px).toFixed(2)}% gold`);
}

console.log(`\nRFC004 ART-060 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
