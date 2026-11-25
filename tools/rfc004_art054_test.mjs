// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-fourth advance: The Globe (OSM way 1307085042,
// 34 Powell Street), registered in client/js/building-art.js
// with its portrait at client/assets/buildings/the-globe.png.
//
// The building is The Globe: the six-storey Edwardian
// Commercial brick warehouse at 34 Powell Street in
// Gastown, built around 1913 (Canadian Register id 7876),
// stood empty for several years, then occupied by the
// Toronto saw manufacturer Henry Disston and Sons Ltd. as
// its branch office, factory, warehouse and repair shop;
// a succession of wholesale tenants followed, and in
// 1993-95 Acton Johnson Ostry Architects rehabilitated it
// to an acting school and repertory theatre at the ground
// floor (now a cafe) with residential units above — the
// strata's name for the building today is The Globe.
// Identity was verified against the OSM way itself (34
// Powell Street, name "The Globe", building:levels 6,
// grey roof) and the building's own record: the Canadian
// Register's statement of significance and the Vancouver
// Heritage Foundation Site Finder's entry for the address
// (municipal protection; Edwardian Commercial industrial
// warehouse form), agreeing on the dress the portrait
// draws on the Powell Street elevation, the OSM way's own
// address street: six storeys of warm red-brown brick,
// three bays of tall double-hung wood sash windows with
// pale stone sills, a pale stone string course, the top
// floor's brick grooved in rusticated bands, a projecting
// ornamented pale metal classical cornice with brackets,
// and a ground floor with one large shop window and a
// recessed door. Every record counts six storeys and the
// portrait carries six. The facade carries no permanent
// name sign — none appears in the Register's
// character-defining elements — and no name was invented
// (the ART-043 rule); ground-floor tenant signage is
// changeable dressing and was not transcribed (the
// ART-045 rule). Collisions excluded: Gassy Jack's Globe
// Saloon of 1867 stood at Maple Tree Square, a different
// site, and the Hotel Europe flatiron (43 Powell) and the
// A. MacDonald and Company Building (40-50 Powell,
// ART-047) are different buildings on the same street.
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
// Receipt: receipts/RFC004-ART-054.md.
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

// --- The Globe: registry, geometry, asset, placement ---
const ID = 1307085042;
const src = byId.get(ID);
check('geometry carries way 1307085042', Boolean(src));
check('way 1307085042 is The Globe', src && src.name === 'The Globe', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-globe', buildingArtKey({ id: ID }) === 'the-globe');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-globe.png');
check('asset the-globe.png exists', existsSync(file));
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
  // warm red-brown brick, the pale stone of the sills,
  // string courses and the metal cornice, the dark glass,
  // and the warm share of the two amber-lit windows — the
  // sanity rides on the painted share, the brick share,
  // the pale share, the dark share and the lit share, all
  // floored below their measured values on the shipped
  // asset (measured: 79.0% painted, 28.1% brick, 14.6%
  // pale, 25.6% dark, 1.0% lit). The lit share runs low
  // because only two windows in the whole facade are lit;
  // the painted share carries the cornice's black flank
  // wedges, where the cornice overhangs the narrower
  // facade body (the surround the build kept at a 6-px
  // wedge is inside the facade bands, not the flanks of
  // the rect).
  let painted = 0, brick = 0, pale = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (r >= 110 && r < 228 && g >= 45 && g <= 145 && b < 125 && r > g + 25) brick += 1;
    if (mn > 148 && mx - mn < 58) pale += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the warm red-brown brick', brick / px > 0.25, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale stone and metal cornice', pale / px > 0.12, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass', dark / px > 0.22, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.008, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-054 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
