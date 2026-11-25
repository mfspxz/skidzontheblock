// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-ninth advance: Vancouver Gas Company Warehouse
// (OSM way 136962416, 135 Keefer Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/vancouver-gas-company-warehouse.png.
//
// Verified against the shipped geometry (way
// 136962416 "Vancouver Gas Company Warehouse", 250.1 m
// from the Main x Hastings anchor), the OSM way itself
// read live (addr 135 Keefer Street, building:levels 4,
// start_date 1910, architect Sharp and Thompson,
// heritage link to Canadian Register id 2049), the
// Canadian Register entry id 2049 read in full
// (DhRs-470, listed 2004/12/20, Community Heritage
// Register recognition 2007/02/02: the narrow
// four-storey brick warehouse and meter repair shop
// built in 1910 for the Vancouver Gas Company, the
// only extant building of the first coal gas
// manufacturing complex on the False Creek shore;
// character-defining elements include the Keefer
// Street elevation's glazed brick, raised parapet,
// cornice, vertical window separations and spandrels,
// and six-over-six double-hung wood sash windows on
// the two upper floors with one-over-one sash on the
// second floor), and the photographic record (the
// Register's own photograph, hpimages 25405, pre-
// rehabilitation; the two 2022 Wikimedia Commons
// photographs of the building, whose file
// descriptions name heritage site 2049 -- the
// straight-on Keefer facade view and the west-wall
// view whose EXIF GPS places the camera southwest of
// the footprint, settling the facade's orientation).
// DISCLOSED, not settled: the address number -- the
// Register and OSM give 135 Keefer Street, the
// Vancouver Heritage Site Finder files the building
// under 133 Keefer Street; the portrait carries no
// number. DISCLOSED: the rehabilitation of 2009-10
// (The Keefer) renewed the facade's spandrels, doors
// and mullions as contemporary dark insertions and
// added a penthouse and roof terrace behind the
// parapet, visible in the 2022 photographs only as a
// glass railing; the portrait follows the photographs
// for the facade's current form and does not portray
// the penthouse. DISCLOSED: the Register's
// six-over-six / one-over-one sash wording against
// the photographs, in which all three window floors
// read as small-paned grids; the portrait follows the
// photographs. The portrait draws the KEEFER STREET
// (address) elevation. Oriented by the series'
// map-orientation rule (the direction clockwise from
// the facade's outward normal at the portrait's
// right -- north-facing here, so the east end stands
// at the portrait's right, and the storefront
// entrance with it). Sign audit: NO permanent facade
// lettering exists -- the Register names no
// inscription; the small tenant plaque beside the
// door (the current hotel's mark and number), the
// EXIT sign and the painted "let's heal the divide"
// sign on the west lane wall are tenant dressing or
// another elevation, and none was transcribed; the
// portrait carries no lettering. Master1 was accepted
// with an ART-068 lit correction (it lit three window
// bays -- fourth floor bays 1 and 3 and third floor
// bay 4; the fourth floor's lit bay 3 cell was
// replaced by the same floor's dark bay 2 cell,
// 143x205 px, leaving exactly two lit bays) and
// disclosed defects: its dark windows read as four
// large panes against the documented small-paned
// sash (its lit windows show the finer grid), and it
// sets a third panelled spandrel band above the
// storefront where the photographs show a plain dark
// band. Master2 was rejected (three wide bay groups
// against the documented four bays, and a squeezed
// parapet band). Master3 was rejected (glazed-brick
// piers between the windows against the current
// photographs' dark window wall, an invented brick
// pier dividing the storefront from the door, and a
// dentilled cornice the record does not name). Build:
// native pixels only, zero resampling -- the content
// box (master x 259-1113 by the painted-fraction rule,
// y 109-1724; 855x1616) sheds columns to 524 by
// uniform stride over four bay-centred segments and
// grows rows to 2429 by block-proportional repeat
// over nine measured blocks (parapet / cornice and
// frieze / fourth floor / spandrel / third floor /
// spandrel / second floor / band / ground floor);
// every source column is used at most once and every
// source row at most twice, asserted; exactly two lit
// cells asserted before and after compositing (fourth
// floor bay 1, third floor bay 4). A first build was
// rejected at view and rebuilt, disclosed on the
// receipt: shedding columns by lowest detail ate the
// window wall's dark piers and mullions and merged
// the bays into one glass sheet; the shipped build
// sheds by uniform stride instead.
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
// Receipt: receipts/RFC004-ART-079.md.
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

// --- Vancouver Gas Company Warehouse: registry, geometry, asset, placement ---
const ID = 136962416;
const src = byId.get(ID);
check('geometry carries way 136962416', Boolean(src));
check('way 136962416 is Vancouver Gas Company Warehouse', src && src.name === 'Vancouver Gas Company Warehouse', src ? src.name : 'missing');
check('buildingArtKey resolves the building to vancouver-gas-company-warehouse', buildingArtKey({ id: ID }) === 'vancouver-gas-company-warehouse');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'vancouver-gas-company-warehouse.png');
check('asset vancouver-gas-company-warehouse.png exists', existsSync(file));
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
  // precedent): the pale cream glazed brick of the
  // piers and parapet, the dark blue-grey glass of the
  // unlit windows and storefront, and the amber of the
  // two lit windows -- the sanity rides on the painted
  // share, the brick share, the glass share and the lit
  // share, all floored below their measured values on
  // the shipped asset (measured: 67.6% painted, 16.1%
  // glazed brick, 22.6% glass, 1.43% lit).
  let painted = 0, brick = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (s > 450 && (Math.max(r, g, b) - Math.min(r, g, b)) < 90 && r >= b) brick += 1;
    if (b >= g && g >= r && s > 90 && s < 380) glass += 1;
    if (r > 200 && g > 110 && g < 220 && b < 150 && (r - b) > 90) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale cream glazed brick', brick / px > 0.12, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.18, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit windows', lit / px > 0.008, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-079 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
