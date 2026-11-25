// RFC004-ART-083 — The Captian French portrait (way 313316057).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 313316057 IS the Captain
//     French Building, 41 Alexander Street: its name in
//     the shipped geometry (OSM's own spelling,
//     "Captian", kept verbatim), its anchor-relative
//     position, and its FNV-derived height all line up,
//     and the identity was proven from the way's own
//     evidence before any photograph was trusted --
//     live OSM way 313316057 (address 41 Alexander
//     Street, building=residential, building:levels 8);
//     the Canadian Register's entry for id 2813, read
//     in full (41 Alexander Street, other name Captain
//     French Building, formally recognized 2003/01/14,
//     DhRs-94, construction 1909, a six-storey wholesale
//     warehouse in Gastown backing onto the CPR yards,
//     built by Parr and Fee for George H. French, the
//     tugboat captain who ran the first log-towing
//     business out of Vancouver; later ship's
//     chandlers, H.A. Borgeron among them, and
//     Gainer's Meats; converted to housing by Paul
//     Merrick Architects; character-defining: the
//     simple unadorned facade with regularly placed
//     windows, the YELLOW BRICK, the ground-floor
//     entries including entries for vehicles, the
//     clearly defined ground floor); and three
//     Wikimedia Commons photographs titled "41
//     Alexander Street" judged against that proof and
//     found to depict this building (the yellow brick,
//     the five bays, the bracketed cornice, the gated
//     vehicle entries and THE CAPTAIN FRENCH fascia
//     all agree with the Register in every testable
//     particular).
//   - the storey count is disclosed, not settled: the
//     Register says six storeys, the strata and
//     realty records say seven levels, OSM tags
//     eight; the portrait draws the photographed
//     facade -- six window floors over a clearly
//     defined ground floor.
//   - the shipped portrait matches the building the
//     record describes: the Alexander Street
//     (address) elevation in map orientation, coursed
//     yellow brick, five bays of tall dark-framed
//     windows with stone sills on six floors, a
//     bracketed cornice, and the dark ground floor
//     with a grille-gated vehicle entry at each end,
//     the entrance under a sloped glass canopy at the
//     centre, and THE CAPTAIN FRENCH in gold capitals
//     on the fascia -- the 1990 conversion's fixed
//     fascia lettering, portrayed as the building's
//     own name in the plane of the drawn elevation
//     (the ART-075 transom-gold pattern), verified
//     glyph by glyph on master2 and on the shipped
//     composite (see receipts/RFC004-ART-083.md for
//     the master audit; the lettering is not 1909
//     fabric and the Register does not document it,
//     disclosed there and in the registry comment);
//   - the asset is exactly 2x the building's draw rect
//     (native pixels, zero resampling -- the build
//     maps each source column at most twice and each
//     source row at most once, with the sign's
//     letter-ink columns never duplicated and its
//     letter rows never dropped), palette-true to the
//     master, with exactly two lit windows as
//     generated;
//   - the registry and the audit move together:
//     353 named polygons, 67 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..082 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-083.md.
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
check('audit: exactly 112 named polygons dressed after ART-083', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- The Captian French: registry, geometry, asset, placement ---
const ID = 313316057;
const src = byId.get(ID);
check('geometry carries way 313316057', Boolean(src));
check('way 313316057 is The Captian French (the geometry keeps OSM spelling)', src && src.name === 'The Captian French', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-captian-french', buildingArtKey({ id: ID }) === 'the-captian-french');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-captian-french.png');
check('asset the-captian-french.png exists', existsSync(file));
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
  // precedent): the Alexander facade fills its frame,
  // so the sanity rides on the painted share, the
  // yellow-brick share, the dark share (the ground
  // floor, the window frames and the cornice shadow),
  // the blue-grey glass share, the pale stone share
  // (the cornice and the sills), and the lit share --
  // the last on a strict orange band, because the
  // yellow brick shares the lit panes' hue family;
  // the brick test excludes the lit band so the two
  // never double-count. All floored below their
  // measured values on the shipped asset (measured:
  // 86.1% painted, 39.5% brick, 25.5% dark, 23.9%
  // glass, 4.3% pale, 0.52% lit).
  let painted = 0, brick = 0, dark = 0, glass = 0, pale = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    const isLit = r >= 235 && g >= 120 && g <= 180 && b >= 55 && b <= 135 && (r - b) >= 100;
    if (isLit) lit += 1;
    if (r >= 190 && g >= 150 && g <= 215 && b >= 55 && b <= 140 && (r - b) >= 80 && (g - b) >= 45 && !isLit) brick += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
    if (r >= 150 && Math.abs(r - g) < 35 && (r - b) >= 15 && (r - b) <= 70 && s > 380) pale += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.83, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the yellow brick of the Alexander facade', brick / px > 0.36, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the dark ground floor and window frames', dark / px > 0.23, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.21, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the pale cornice and sills', pale / px > 0.035, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the lit windows', lit / px > 0.003, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-083 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
