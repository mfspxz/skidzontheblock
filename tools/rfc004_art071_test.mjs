// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-first advance: Abrams Block (OSM way
// 136571588, 212 Carrall Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/abrams-block.png.
//
// Verified against the OSM way itself (addr 212
// Carrall Street, building=commercial, Victorian
// Italianate, building:levels 2, building:material
// masonry, start_date 1887, heritage link to
// Canadian Register id 2512, wikidata Q102338458)
// and the Canadian Register entry read in full: a
// two-storey masonry commercial building of 1887
// on the east side of Carrall Street in Gastown,
// formally recognized 2003/01/14 (Vancouver
// Charter s.593, Fed/Prov/Terr identifier
// DhRs-106), also known as the Tremont Hotel
// (advertised as Vancouver's first brick-clad
// hotel) and the Kings Hotel, one of the oldest
// buildings in Vancouver still standing at its
// original location; character-defining elements
// include the flush-struck painted brick front,
// the bracketed pediments over the second-floor
// windows, the 1-over-1 double-hung wood sashes,
// the heavy bracketed wooden cornice with panel
// detail between the brackets, and the recessed
// horizontal sign band on the upper facade. The
// Vancouver Heritage Register lists the address
// as 210-212 Carrall (class M, HRA, HA) where the
// way and the Register say 212 -- disclosed, not
// settled; the portrait carries no number. The
// portrait draws the Carrall (address) elevation
// on the Wikimedia Commons photographs of the
// front facade (facade ground truth; the rear
// photograph shows the lane elevation and the
// three-storey rear structure across the
// courtyard, neither on the drawn elevation): a
// panelled frieze with olive-grey trim and
// fluted corbels over a moulded string band, six
// tall 1-over-1 sash windows with bracketed
// triangular pediments in dark plum, iron Juliet
// balconies at the second and fifth windows, a
// dark metal storefront cornice band, and a
// modern dark-glass storefront between brick
// piers, exactly two lit windows. Sign audit: the
// recessed band's raised dark serif letters are
// portrayed letter-exact (ABRAMS BLOCK, 11
// glyphs, verified on dedicated crops of the
// Commons photograph, the accepted master and the
// shipped composite; the Register names the band
// a character-defining element); the cafe's
// window lettering, the lease banner and the
// door numbers are tenant dressing and street
// furniture, not transcribed. Build: native
// pixels only, zero resampling -- columns grow by
// block-proportional repeat over six measured
// window-centred segments with the sign's 494
// letter-ink columns protected at exactly one
// copy, rows shed by block-proportional
// lowest-detail drop over five measured blocks
// with the letter rows protected, every source
// row and column used at most twice, and the two
// lit windows asserted by the build before and
// after compositing (by mapped bounding boxes;
// the 12 amber-test strays outside the two boxes
// are counted and disclosed in the receipt).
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
// Receipt: receipts/RFC004-ART-071.md.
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

// --- Abrams Block: registry, geometry, asset, placement ---
const ID = 136571588;
const src = byId.get(ID);
check('geometry carries way 136571588', Boolean(src));
check('way 136571588 is Abrams Block', src && src.name === 'Abrams Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to abrams-block', buildingArtKey({ id: ID }) === 'abrams-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'abrams-block.png');
check('asset abrams-block.png exists', existsSync(file));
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
  // salmon-red brick of the front facade, the dark
  // blue-grey glass of the unlit windows and the
  // storefront, the black surround and dark storefront
  // band, the olive-grey of the frieze trim, pediment
  // caps and sills, and the flat amber of the two lit
  // windows -- the sanity rides on the painted share,
  // the brick share, the glass share, the dark share,
  // the olive share and the lit share, all floored below
  // their measured values on the shipped asset
  // (measured: 85.8% painted, 37.6% brick, 22.6% glass,
  // 17.7% dark, 7.4% olive, 1.66% lit).
  let painted = 0, glass = 0, dark = 0, brick = 0, olive = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > g + 25 && r > b + 25 && s > 150 && s < 620) brick += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (Math.abs(r - g) < 18 && g >= b && s > 200 && s < 560 && r > 80) olive += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red brick', brick / px > 0.32, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.18, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark surround and storefront band', dark / px > 0.14, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the olive-grey trim', olive / px > 0.05, `${(100 * olive / px).toFixed(1)}% olive`);
  check('asset carries the lit windows', lit / px > 0.011, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-071 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
