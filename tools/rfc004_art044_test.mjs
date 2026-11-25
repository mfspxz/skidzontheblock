// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// fourth advance: Beijing Building (OSM way 299568581, 87 East
// Pender Street), registered in client/js/building-art.js with
// its portrait at client/assets/buildings/beijing-building.png.
//
// The building is the two-storey red-brick corner block of
// 1901 at East Pender and Columbia in Vancouver's Chinatown:
// one tall upper floor of six narrow dark windows over a
// ground floor of storefronts sheltered by a continuous
// white canopy, recessed horizontal brick banding above the
// windows, and a heavy cornice over the chamfered corner.
// Identity was verified against the OSM way itself (87 East
// Pender Street, building:material brick, start_date 1901,
// operator Prospero, the way's own website tag pointing at
// the operator's property page), the operator's own record
// (Prospero International Realty: corner of East Pender and
// Columbia, HA-1 zoning, office space spanning ground and
// second floors — two storeys, no third) and the operator's
// three facade photographs, which fix the standing dress
// bay by bay on both street frontages. The neighbouring
// Cheng Wing Yeong Tong Society Building (79 E Pender,
// 1911, Canadian Register id 7836) is a different building
// and was not portrayed. The facade carries NO building
// name sign in any photograph — the name is the operator's
// property name, and the only lettering on the building is
// tenant signage — so none was portrayed: a master
// inventing a name sign would have been rejected, and none
// did (the ART-043 rule). Generation converged on the
// documented two-storey massing, the six-bay window row,
// the brick banding and the canopy in the accepted master;
// its disclosed divergences (an invented stepped parapet
// cap in place of the chamfered cornice read, an inset
// panel frame around the window field, a doubled canopy
// slab, a three-bay ground floor against the documented
// five-plus storefront bays) are in the receipt, not
// silently shipped. The rejected masters are on the
// record there: one flat but with a flying cornice wing
// and a fully amber window, one three-storey in
// perspective, one with a visible side face.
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
// Receipt: receipts/RFC004-ART-044.md.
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

// --- Beijing Building: registry, geometry, asset, placement ---
const ID = 299568581;
const src = byId.get(ID);
check('geometry carries way 299568581', Boolean(src));
check('way 299568581 is Beijing Building', src && src.name === 'Beijing Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to beijing-building', buildingArtKey({ id: ID }) === 'beijing-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'beijing-building.png');
check('asset beijing-building.png exists', existsSync(file));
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
  // ART-034/036/037/038/039/041/042/043 precedent): the
  // documented palette is warm red-orange brick over dark
  // window glass with the pale canopy and cornice as the
  // light accents — the sanity rides on the painted share,
  // the brick share, the dark-glass share and the pale
  // share, all floored below their measured values on the
  // shipped asset (measured: 80.4% painted, 36.7% brick,
  // 23.5% dark, 8.4% pale — a daytime facade with every
  // window dark, so no lit floor is set).
  let painted = 0, brick = 0, dark = 0, pale = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 110 && r > g + 18 && g > b + 8) brick += 1;
    if (s < 90) dark += 1;
    if (Math.min(r, g, b) > 150 && Math.max(r, g, b) - Math.min(r, g, b) < 50) pale += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the warm red brick', brick / px > 0.30, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the dark window glass', dark / px > 0.18, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the pale canopy and cornice', pale / px > 0.05, `${(100 * pale / px).toFixed(1)}% pale`);
}

console.log(`\nRFC004 ART-044 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
