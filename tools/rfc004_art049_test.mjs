// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// ninth advance: Mission House (OSM way 136259207, 150
// Alexander Street), registered in client/js/building-art.js
// with its portrait at client/assets/buildings/mission-house.png.
//
// The building is Mission House: the five-storey red brick
// building Hugh Braunton and John Leibert designed in 1912
// for the Vancouver Rescue Mission, operated by the B.C.
// Protective Association across from the former North
// Vancouver ferry dock, designed to house 300 men a night
// with a kitchen, dining hall and employment bureau, and
// converted to condominium housing in 1982. Identity was
// verified against the OSM way itself (150 Alexander
// Street, building:levels 5, building:material brick,
// start_date 1912, architect Hugh Braunton;John Leibert,
// the way's own heritage link to Canadian Register place
// 7951), the Canadian Register entry itself (id 7951,
// source: City of Vancouver Heritage Conservation Program —
// a five-storey brick building whose character-defining
// elements are the red brick facade including pilasters
// and contrasting stone lintels and sills, the applied
// cementitious mouldings to pilasters, the window
// assemblies and arrangements of glazing bars, the
// h-block form, and the arrangement of large windows
// flanking the entrance door on the ground floor), and the
// City of Vancouver Heritage Register (150 Alexander St,
// Mission House, HA). The portrait draws the Alexander
// elevation, the OSM way's own address street: five
// storeys of red brick, the brick pilasters carrying pale
// cement cap mouldings at each floor band, pale string
// courses, multi-pane windows with stone lintels and
// sills, a corbelled pale cornice, and the ground floor's
// two huge multi-pane windows flanking the central
// entrance door with its transom. The register and the
// OSM way both count five storeys; a current real-estate
// listing record calls the building six storeys, and the
// portrait carries the five the register and the way agree
// on with the six-count disclosed in the receipt (the
// ART-042/047 shape). The facade carries no permanent name
// sign — none is named in the register's character-
// defining elements — and no name was invented (the
// ART-043 rule). The Seafarers' Mission at the foot of
// Dunlevy and the Japanese Hall at 475 Alexander are
// different buildings and were not portrayed.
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
// Receipt: receipts/RFC004-ART-049.md.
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

// --- Mission House: registry, geometry, asset, placement ---
const ID = 136259207;
const src = byId.get(ID);
check('geometry carries way 136259207', Boolean(src));
check('way 136259207 is Mission House', src && src.name === 'Mission House', src ? src.name : 'missing');
check('buildingArtKey resolves the building to mission-house', buildingArtKey({ id: ID }) === 'mission-house');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'mission-house.png');
check('asset mission-house.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is warm
  // red brick, the pale stone of the lintels, sills,
  // string courses, pilaster caps and cornice, the dark
  // multi-pane glass, and the warm lit share from the lit
  // windows — the sanity rides on the painted share, the
  // brick share, the pale share, the dark share and the
  // lit share, all floored below their measured values on
  // the shipped asset (measured: 76.6% painted, 46.6%
  // brick, 12.7% pale, 25.7% dark, 1.4% lit). The lit
  // share runs low because the accepted master's four lit
  // windows are narrow sashes; the pale share runs high
  // on the string courses at every floor band.
  let painted = 0, brick = 0, pale = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 115 && r < 235 && g >= 40 && g <= 150 && b < 130 && r > g + 30 && r > b + 45) brick += 1;
    if (Math.min(r, g, b) > 130 && Math.max(r, g, b) - Math.min(r, g, b) < 85) pale += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red brick', brick / px > 0.40, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale stone and cement dressings', pale / px > 0.08, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass', dark / px > 0.20, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.008, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-049 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
