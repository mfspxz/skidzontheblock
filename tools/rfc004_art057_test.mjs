// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-seventh advance: F. Morgan Building (OSM way
// 295882769, 242 East Hastings Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/f-morgan-building.png.
//
// The building is the F. Morgan Building: the
// three-storey Edwardian commercial block at 242 East
// Hastings Street, built 1910 to a design by architect
// W.C. Stevens — a commercial main floor with lodging
// above, where Frank W. Morgan operated the Empress
// Pool Hall from one side; the upper storeys are still
// residential. Identity was verified against the OSM
// way itself (242 East Hastings Street, name
// "F. Morgan Building", building:levels 3, start_date
// 1910, heritage:website pointing at the Canadian
// Register of Historic Places) and the Register entry
// the way links to, id 8508, which carries the same
// address, name, date and three-storey count and the
// building's character-defining elements. The
// Register lists "Jubilee Rooms" among this building's
// other names — a names-in-history overlap only: the
// game's Jubilee Rooms (ART-028) is way 295880553 at
// 235 Main Street, a different way and address, and
// this lane's identity is fixed by 242 East Hastings
// and the way's own heritage link. The portrait draws
// the East Hastings elevation the Register's elements
// describe: rectangular massing with no setbacks,
// glazed white brick bull-nosed at the edges, an
// upper cornice with dentil mouldings, a cornice
// above the storefront, three pivoted windows on
// each upper storey, and the raised "F MORGAN
// BUILDING" lettering under the upper cornice — the
// facade's one piece of permanent lettering,
// portrayed letter-exact (verified glyph by glyph at
// native resolution on the master and again on the
// shipped composite, first and last letters
// included). The Register's painted billboard stands
// on the west side wall, not this elevation, and was
// not portrayed. No facade photograph was in hand —
// the Register entry carries a front-facade photo
// that was not fetched, and the Heritage Site Finder
// slug for this address returned 404 — so the dress
// rests on the Register's documented elements (the
// ART-054/055 shape), corroborated by a published
// description of the building as the white
// three-storey Morgan Building beside the Rickshaw
// Theatre. The lettering's ink measured 372 columns
// against the 562-column asset — inside the budget,
// protected at repeat exactly 1 with a two-column
// margin; the build is band-segmented (the ART-046
// shape) with a segment-uniform shed in the letter
// band (the ART-054 shape), because a free
// lowest-detail drop there ate the name panel's
// margins on the first build, which was rejected on
// inspection and rebuilt.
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
// Receipt: receipts/RFC004-ART-057.md.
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

// --- F. Morgan Building: registry, geometry, asset, placement ---
const ID = 295882769;
const src = byId.get(ID);
check('geometry carries way 295882769', Boolean(src));
check('way 295882769 is F. Morgan Building', src && src.name === 'F. Morgan Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to f-morgan-building', buildingArtKey({ id: ID }) === 'f-morgan-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'f-morgan-building.png');
check('asset f-morgan-building.png exists', existsSync(file));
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
  // pale glazed white brick of the full face, the warm
  // shading of that brick, the dark glass of the windows
  // and storefront, and the flat amber of the two lit
  // windows — the sanity rides on the painted share, the
  // pale share, the warm-brick share, the dark share and
  // the lit share, all floored below their measured
  // values on the shipped asset (measured: 91.2%
  // painted, 27.6% pale, 20.2% warm brick, 19.4% dark,
  // 2.30% lit).
  let painted = 0, pale = 0, brickwarm = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (mn > 148 && mx - mn < 58) pale += 1;
    if (r >= 150 && r < 235 && g >= 110 && g <= 200 && b < 175 && r > g + 12 && g > b + 8) brickwarm += 1;
    if (s < 90) dark += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && r > b + 110) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.85, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale glazed brick', pale / px > 0.22, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the warm brick shading', brickwarm / px > 0.15, `${(100 * brickwarm / px).toFixed(1)}% warm brick`);
  check('asset carries the dark glass', dark / px > 0.15, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.012, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-057 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
