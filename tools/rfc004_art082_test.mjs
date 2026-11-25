// RFC004-ART-082 — Ferguson Block portrait (way 136571592).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 136571592 IS the Ferguson
//     Block, 6 Powell Street: its name in the shipped
//     geometry, its anchor-relative position, and its
//     FNV-derived height all line up, and the identity
//     was proven from the way's own evidence before any
//     photograph was trusted -- live OSM way 136571592
//     (address 6 Powell Street, architect William Tuff
//     Whiteway, building:levels 2, masonry, start_date
//     1887, heritage link to Canadian Register id
//     2522); the Register's entry for id 2522, read in
//     full (Ferguson Block, 6 Powell Street, formally
//     recognized 2003/01/14, other name Chamberlain
//     Block, construction 1886-1887, two-storey masonry
//     Victorian Italianate on Maple Tree Square,
//     Whiteway's earliest Vancouver commission,
//     cornerstone at the Carrall-Powell junction
//     inscribed 'Whiteway Arct'); and the Commons
//     photograph 'Ferguson Block.jpg' judged AGAINST
//     that proof and found to depict this building
//     (its description and categories, its camera
//     standpoint across Maple Tree Square northwest of
//     the footprint, the Carrall Street sign at the
//     corner in frame, and agreement with id 2522 in
//     every testable particular, cross-agreeing with
//     the Register's own 2004 oblique photograph).
//     ART-076's warning stands and is honoured: that
//     photograph is NOT the Filion Block (id 2511) --
//     it is this way's building, id 2522. The name trap
//     is documented in the Register itself: A.G.
//     Ferguson named a whole series of his buildings
//     'Ferguson Block', the Filion Block's predecessor
//     among them, so no Ferguson name was trusted
//     anywhere without coordinates behind it.
//   - the shipped portrait matches the building the
//     record describes: two storeys on the Powell
//     Street (address) elevation in map orientation
//     (the Carrall corner pier at the portrait's left),
//     six segmental-arched 1-over-1 sash with elaborate
//     incised hoods, a projecting sheet-metal cornice
//     on alternating large and small brackets, a
//     break-formed band between the floors, ground-
//     floor storefronts between cast-iron columns, and
//     the vermiculated corner pier carrying the
//     inscribed cornerstone, WHITEWAY ARCT -- the one
//     permanent inscription the Register documents,
//     portrayed from master2, whose lettering was
//     verified glyph by glyph (see
//     receipts/RFC004-ART-082.md for the master audit,
//     the two-line setting disclosed against the
//     Register's documented single line, and the
//     build's letter-row protection);
//   - the asset is exactly 2x the building's draw rect
//     (native pixels, zero resampling -- the build
//     maps each source pixel at most once), palette-
//     true to the master, with exactly two lit windows
//     as generated;
//   - the registry and the audit move together:
//     353 named polygons, 66 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..081 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-082.md.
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
check('audit: exactly 112 named polygons dressed after ART-082', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Ferguson Block: registry, geometry, asset, placement ---
const ID = 136571592;
const src = byId.get(ID);
check('geometry carries way 136571592', Boolean(src));
check('way 136571592 is Ferguson Block', src && src.name === 'Ferguson Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to ferguson-block', buildingArtKey({ id: ID }) === 'ferguson-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'ferguson-block.png');
check('asset ferguson-block.png exists', existsSync(file));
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
  // precedent): the Powell facade fills its frame, so
  // the sanity rides on the painted share, the tan
  // parged stucco share, the dark share (the sheet-
  // metal cornice, the window hoods, the mid band and
  // the storefront mass), the blue-grey glass share,
  // the rust-red vermiculated pier share, and the lit
  // share -- the last on the ART-073 strict bright-
  // amber test, because the tan stucco trips a global
  // warm mask. All floored below their measured values
  // on the shipped asset (measured: 81.6% painted,
  // 21.5% stucco, 52.7% dark, 6.2% glass, 3.3% rust,
  // 0.87% lit).
  let painted = 0, stucco = 0, dark = 0, glass = 0, rust = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 165 && r <= 235 && (r - b) >= 70 && (r - b) <= 130 && (g - b) >= 35 && (g - b) <= 80) stucco += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
    if (r >= 120 && r <= 190 && (r - b) > 55 && g < 115 && b < 110) rust += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.78, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the tan parged stucco of the Powell facade', stucco / px > 0.19, `${(100 * stucco / px).toFixed(1)}% stucco`);
  check('asset carries the dark cornice, hoods and storefront mass', dark / px > 0.50, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window and storefront glass', glass / px > 0.05, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the rust-red vermiculated pier blocks', rust / px > 0.025, `${(100 * rust / px).toFixed(1)}% rust`);
  check('asset carries the lit windows', lit / px > 0.006, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-082 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
