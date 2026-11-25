// RFC-004 orders 021-040 (Bespoke architectural art), twentieth
// advance: Columbia House (OSM way 136259219, 103 Powell Street),
// registered in client/js/building-art.js with its portrait at
// client/assets/buildings/columbia-house.png.
//
// The building is the Fleck Brothers Building, built 1910-11 to
// James Macfarlane McLuckie's design for Boyd and Fordham: a
// six-storey Edwardian Commercial warehouse — rusticated stone
// ground-floor piers on a smooth stone plinth, red brick upper
// storeys articulated by brick pilasters with corbelled bases
// and caps dividing the facade into window groups, a corbelled
// brick cornice, large display windows at street level and
// smaller square-headed windows above; converted to an
// 85-unit singles residence (Affordable Housing Societies).
// Identity was verified against the OSM way itself (103 Powell
// Street, old_name Fleck Brothers Building, architect
// McLuckie, building:levels=6, start_date 1911, and the way's
// own heritage link) and the Canadian Register of Historic
// Places (place 7893, statement of significance via the City
// of Vancouver Heritage Conservation Program), whose
// character-defining elements include the remains of painted
// signage on the west and south elevations. The collision was
// excluded: the Columbia Hotel at 303 Columbia Street
// (ART-028) is a different building on a different street.
// The portrait takes the Powell Street elevation in its
// documented Gordon & Belyea dress (the AHS then-and-now
// photograph of this corner transcribes the stack): five
// upper window rows alternating with the six painted trade
// bands — GORDON & BELYEA, SHIP CHANDLERY, ENGINEERING
// MINING, MILL & LOGGING SUPPLIES, IRON PIPE & FITTINGS,
// WATERWORKS SUPPLIES — every letter verified at native
// resolution in the master and again in the shipped
// composite. The window grouping reads 3-3-3 against the
// documented five-window centre group: both masters drew it
// so against an explicit prompt, generation does not
// converge on the grouping, and the divergence is disclosed
// in the receipt, not silently shipped.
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
// Receipt: receipts/RFC004-ART-040.md.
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

// --- Columbia House: registry, geometry, asset, placement ---
const ID = 136259219;
const src = byId.get(ID);
check('geometry carries way 136259219', Boolean(src));
check('way 136259219 is Columbia House', src && src.name === 'Columbia House', src ? src.name : 'missing');
check('buildingArtKey resolves the building to columbia-house', buildingArtKey({ id: ID }) === 'columbia-house');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'columbia-house.png');
check('asset columbia-house.png exists', existsSync(file));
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
  // ART-034/036/037/038/039 precedent): the warehouse's
  // documented palette is red brick over a stone ground
  // floor, with dark warehouse glass, the near-black loading
  // opening, and a few amber-lit windows and one lit
  // storefront — the sanity rides on the brick share, the
  // dark share and the lit share, all floored below their
  // measured values on the shipped asset (measured: 68.8%
  // painted, 36.9% brick red, 34.5% dark, 1.8% lit amber;
  // floors set under all four).
  let painted = 0, brick = 0, lit = 0, dark = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    if (r + g + b > 60) painted += 1;
    if (r > 90 && r < 200 && g > 30 && g < 110 && b > 30 && b < 110 && r > g + 30) brick += 1;
    if (r > 180 && g > 120 && b < 170 && r > b + 50) lit += 1;
    if (r + g + b < 90) dark += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.6, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the documented red-brick palette', brick / px > 0.30, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the dark warehouse glass and loading opening', dark / px > 0.25, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries lit windows', lit / px > 0.01, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-040 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
