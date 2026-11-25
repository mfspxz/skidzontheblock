// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-second advance: Walton Residence (OSM way
// 297417374, 261 East Hastings Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/walton-residence.png.
//
// Verified against the OSM way itself (addr 261 East
// Hastings Street, building=apartments, name Walton
// Residence, operator Lookout Housing and Health
// Society) and the provincial record: the Walton
// Hotel is one of the SRO hotels purchased by the
// Province in 2007 — the Oct 29, 2007 provincial
// listing gives 51 units at 261 E. Hastings with
// Lookout Emergency Aid Society as operator — and
// Lookout's own annual report records that it
// assumed responsibility on December 1, 2007, that
// the hotel closed in May 2008 for extensive
// renovations, and that it re-opened in June 2009
// with 48 tenant rooms. No Canadian Register entry
// names this building and no published storey count
// or build date was found; the four-storey massing
// is a disclosed judgement on the documented form,
// not a register fact. The portrait draws the
// Hastings elevation in the accepted generated
// master's design language — red brick, teal-green
// window trim and storefront details, tall
// double-hung sashes with teal meeting rails, a
// dentilled parapet band, a blank teal fascia over
// the storefront — drawn programmatically at native
// pixels by a deterministic builder (no resampling
// anywhere; the build reproduces byte-for-byte),
// with exactly two lit windows. No permanent name
// lettering is documented on the facade and none
// was portrayed.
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
// Receipt: receipts/RFC004-ART-062.md.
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

// --- Walton Residence: registry, geometry, asset, placement ---
const ID = 297417374;
const src = byId.get(ID);
check('geometry carries way 297417374', Boolean(src));
check('way 297417374 is Walton Residence', src && src.name === 'Walton Residence', src ? src.name : 'missing');
check('buildingArtKey resolves the building to walton-residence', buildingArtKey({ id: ID }) === 'walton-residence');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'walton-residence.png');
check('asset walton-residence.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the red
  // brick, the dark blue-grey of the window glass, the teal
  // of the window trim and storefront, the dark of the
  // storefront glass and surround wedges, and the flat
  // amber of the two lit windows — the sanity rides on the
  // painted share, the brick share, the glass share, the
  // dark share, the teal share and the lit share, all
  // floored below their measured values on the shipped
  // asset (measured: 85.5% painted, 34.1% brick, 25.7%
  // glass, 16.4% dark, 17.7% teal, 1.51% lit).
  let painted = 0, brick = 0, glass = 0, dark = 0, teal = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 90 && (r - g) > 40 && g > b) brick += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if ((g - r) > 40 && (g - b) > 20) teal += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && (r - b) > 110) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red brick', brick / px > 0.28, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.20, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark storefront glass and surround', dark / px > 0.12, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the teal trim and storefront', teal / px > 0.13, `${(100 * teal / px).toFixed(1)}% teal`);
  check('asset carries the lit windows', lit / px > 0.008, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-062 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
