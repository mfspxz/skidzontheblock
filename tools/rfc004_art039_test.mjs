// RFC-004 orders 021-040 (Bespoke architectural art), nineteenth
// advance: RBC Royal Bank (OSM way 295874234, 400 Main Street),
// registered in client/js/building-art.js with its portrait at
// client/assets/buildings/rbc-royal-bank.png.
//
// The building is the Royal Bank of Canada's East End Branch,
// built c. 1907 to Howard Colton Stone's design: Beaux-Arts
// Classicism on an early reinforced-concrete frame, faced in
// cut ashlar stone — Ionic columns along Main Street,
// pilasters along Hastings Street, a continuous entablature
// with frieze and cornice, arched ground-floor windows and
// rectangular second-floor windows; extended east along
// Hastings in 1947 and south along Main in 1975, and still a
// bank on the Main & Hastings corner. Identity was verified
// against the OSM way itself (400 Main Street, amenity=bank,
// brand RBC, building:levels=2, start_date 1907, and the
// way's own heritage link) and the Canadian Register of
// Historic Places (place 2747, statement of significance via
// the City of Vancouver Heritage Conservation Program). The
// collisions were excluded: the 1903 Royal Bank headquarters
// at 400-404 West Hastings (Dalton & Eveleigh, now the
// Vancouver Film School) is a DIFFERENT Royal Bank building
// across downtown, and the Bank of Montreal temple at
// 390 Main (ART-033's Four Corners) is a different bank on
// the same corner. The portrait takes the pilaster
// treatment the register assigns to the Hastings elevation
// — the long face the footprint's width represents — and
// its frieze carries the full ROYAL BANK OF CANADA, every
// letter verified at native resolution in the master and
// again in the shipped composite. The windows read tall
// (glass-strip row repeats): the dealt silhouette is the
// standing rect fiction, disclosed in the receipt.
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
// Receipt: receipts/RFC004-ART-039.md.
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

// --- RBC Royal Bank: registry, geometry, asset, placement ---
const ID = 295874234;
const src = byId.get(ID);
check('geometry carries way 295874234', Boolean(src));
check('way 295874234 is RBC Royal Bank', src && src.name === 'RBC Royal Bank', src ? src.name : 'missing');
check('buildingArtKey resolves the building to rbc-royal-bank', buildingArtKey({ id: ID }) === 'rbc-royal-bank');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'rbc-royal-bank.png');
check('asset rbc-royal-bank.png exists', existsSync(file));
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
  // ART-034/036/037/038 precedent): the bank's documented
  // palette is pale cut ashlar stone with dark window glass
  // and a few amber-lit windows — the sanity rides on the
  // stone share, the dark-glass share and the lit share, all
  // floored below their measured values on the shipped
  // asset (measured: 81.0% painted, 56.1% pale stone, 19.8%
  // dark glass, 6.7% lit amber; floors set under all four).
  let painted = 0, stone = 0, lit = 0, dark = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    if (r + g + b > 60) painted += 1;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 60 && mn > 110) stone += 1;
    if (r > 150 && g > 70 && g < 170 && b < 95 && r > g + 40) lit += 1;
    if (r + g + b < 90) dark += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.6, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the documented ashlar-stone palette', stone / px > 0.40, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the dark window glass', dark / px > 0.10, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries lit windows', lit / px > 0.02, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-039 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
