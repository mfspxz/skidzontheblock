// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// eighth advance: The Anchor (OSM way 136251321, 189 Columbia
// Street), registered in client/js/building-art.js with its
// portrait at client/assets/buildings/the-anchor.png.
//
// The building is the City Hotel, later the Anchor Hotel:
// the four-storey brick hotel built in stages between 1905
// and 1912 at the corner of Columbia, Powell and Alexander
// Streets in Gastown, its upper floors residential and its
// ground floor given to entertainment (saloon, bar, pool
// hall), long associated with the wrestler-hotelier Bill
// Swanson. Identity was verified against the OSM way itself
// (189 Columbia Street, building:levels 4, start_date 1912,
// old_name "Anchor Hotel;City Hotel", the way's own heritage
// link to Canadian Register place 2812), the Canadian
// Register entry itself (id 2812, source: City of Vancouver
// Heritage Planning Street Files — the full site with
// frontages on three streets, the flattened corner at
// Powell and Columbia reflecting the former CPR right-of-
// way, the ground floor facade with its Victorian brick
// arcading and generous proportions to windows and entries,
// the relatively plain upper floors with pilasters and
// cambered arches over the double-hung vertical sliding
// sash windows, discontinuous string courses and changes in
// brick colour), the Vancouver Heritage Foundation's Site
// Finder photograph of the Alexander elevation (the red
// brick arcade at grade, one arch holding the external
// stair, the white-painted brick upper floors), and the
// redevelopment renderings of the Columbia and Powell
// elevations (warm red-brown brick, cambered-arch sashes,
// the heavy cornice following the chamfered corner, the
// arched ground floor on Columbia). The portrait draws the
// Columbia elevation, the OSM way's own address street:
// three upper floors of red-brown brick over the brick
// arcade, the chamfered corner bay at its south end. The
// register and the OSM way both count four storeys; the
// 2016-2021 redevelopment added two setback glass storeys
// above the heritage parapet (the leasing record cannot
// agree with itself on the resulting count, calling the
// building five storeys while describing two added levels),
// and the portrait carries the documented four-storey
// heritage form with the addition disclosed in the receipt
// (the ART-042/047 shape). The facade carries no permanent
// name sign — none is named in the register's character-
// defining elements and none appears in the photographic
// record of either elevation — and no name was invented
// (the ART-043 rule); tenant signage in the photographs is
// changeable dressing and is not portrayed (the ART-045
// rule). The Alexander Residence at 58 Alexander (the
// adjacent building to the west, register id 2811) and the
// Hotel Europe flatiron across Powell are different
// buildings and were not portrayed.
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
// Receipt: receipts/RFC004-ART-048.md.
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

// --- The Anchor: registry, geometry, asset, placement ---
const ID = 136251321;
const src = byId.get(ID);
check('geometry carries way 136251321', Boolean(src));
check('way 136251321 is The Anchor', src && src.name === 'The Anchor', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-anchor', buildingArtKey({ id: ID }) === 'the-anchor');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-anchor.png');
check('asset the-anchor.png exists', existsSync(file));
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
  // red-brown brick, the pale stone of the sills and string
  // courses, the dark glass, cornice and arcade recesses,
  // and the warm lit share from the lit windows — the
  // sanity rides on the painted share, the brick share,
  // the pale share, the dark share and the lit share, all
  // floored below their measured values on the shipped
  // asset (measured: 65.5% painted, 39.2% brick, 0.6%
  // pale, 42.8% dark, 4.7% lit). The painted share runs
  // lower than a flush rectangular master because the
  // bracketed cornice overhangs the wall plane and the
  // content box carries the black surround at the
  // facade's edges (the ART-045 wedges shape), and the
  // dark share runs high on the tall arcade recesses and
  // the heavy cornice.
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
  check('asset is majority painted building (not surround)', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-brown brick', brick / px > 0.34, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale sills and courses', pale / px > 0.003, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark glass and recesses', dark / px > 0.38, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.03, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-048 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
