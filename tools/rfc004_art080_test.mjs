// RFC-004 orders 021-040 (Bespoke architectural art),
// sixtieth advance: Keefer House (OSM way 1364673705,
// 123 Keefer Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/keefer-house.png.
//
// Verified against the shipped geometry (way
// 1364673705 "Keefer House", 250.9 m from the Main x
// Hastings anchor), the OSM way itself read live
// (addr 123 Keefer Street, building=construction,
// building:levels 10, construction=hotel,
// planned:amenity=hotel, check_date 2026-09-29), the
// City of Vancouver building permit record
// BP-2021-00364 (issued 15 May 2025, $14,710,421: a
// 10-storey hotel with offices, parking, a
// neighbourhood pub and shops; strata plan EPS11665,
// 65 lots), and the photographic and press record
// (the Hotel Scoop review's exterior photograph,
// January 2026, showing this building immediately
// west of the Vancouver Gas Company Warehouse with
// the Gas Warehouse's pale glazed brick at the
// frame's right edge; the My VanCity feature
// photograph of the west wall; Kalido Hospitality
// Group's opening release of 22 October 2025; the
// Chinatown Historic Area Planning Committee minutes
// of 11 September 2025, item 2, recording the mural
// proposal for "the new hotel (Keefer House) at 123
// Keefer Street"). Keefer House is a NEW building --
// a ten-storey apartment hotel completed in 2025 and
// operated by Kalido Hospitality Group (58 suites;
// builder Togala Construction, whose occupancy post
// of 16 October 2025 shows the same exterior).
// DISCLOSED distinctions: it is NOT the Keefer Rooms
// (218 Keefer Street, Canadian Register id 2746, a
// 1912 four-storey rooming house on the northern
// edge of Chinatown) and NOT The Keefer (133/135
// Keefer Street, the 1910 Gas Warehouse of ART-079,
// immediately east). No heritage register entry
// exists for 123 Keefer Street -- the Canadian
// Register's Keefer Street entries are 218 Keefer
// (id 2746) and 135 Keefer (id 2049); the negative
// is stated with that scope. DISCLOSED, not
// settled: the storey count's form -- the OSM way
// tags 10 levels and the permit describes a
// 10-storey hotel "(9 levels Z&D)"; the portrait
// draws ten levels (ground floor + nine upper
// floors). DISCLOSED: the suite count -- the
// operator and press give 58 suites, the strata
// plan EPS11665 holds 65 lots; different countings,
// neither portrayed. The architect attribution to
// Michael Ferber Architectural Services Ltd. rests
// on a single source (a UBC GEOG350 course table)
// and is recorded as an attribution, not proof.
// The portrait draws the KEEFER STREET (address,
// north) elevation. Oriented by the series'
// map-orientation rule (the direction clockwise
// from the facade's outward normal at the portrait's
// right -- north-facing here, so the east end stands
// at the portrait's right and the grey-brick
// northwest corner pier at its left). Sign audit:
// NO permanent lettering stands on the drawn
// elevation. The building's name lettering --
// KEEFER HOUSE in large white capitals painted
// vertically on the corner pier's west face -- and
// the "Humanity Heals" mural (Rory Doyle with the
// Dr. Peter Centre, unveiled in the fall of 2025: a
// heart formed of colourful figures across the
// wall) both stand on the WEST elevation, a
// different elevation the portrait does not draw,
// and were not transcribed (the ART-079 west-wall
// precedent); a hanging sign with a stylized K at
// the entrance, reported in the builder's photo
// tour, is a projecting tenant sign, not facade
// lettering, and was not transcribed either; the
// portrait carries no lettering. Master2 was
// accepted with an ART-068 lit correction (it lit
// three window-bay cells -- floor row 4 window bay
// 1 and floor row 5 window bays 2 and 3; floor row
// 5's lit window bay 3 cell was replaced by the
// same floor's dark window bay 1 cell, 111x157 px,
// leaving exactly two lit cells) and disclosed
// defects: a raised rooftop block stands behind
// the parapet where the photographs show the
// rooftop railing and set-back terrace volumes,
// its balcony railings read as balustrade pickets
// against the photographs' dark railings, and its
// ground floor's louvre and panel reading is
// heavier than the photograph's glazing. Master1
// was rejected (seven upper floors against the
// documented nine). Master3 was rejected (eleven
// upper floors, and a bay rhythm of three glass
// corner bays that is not the photographed facade).
// Build: native pixels only, zero resampling --
// the content box (master x 128-1017 by the
// painted-fraction rule, y 59-1987; 890x1929) grows
// columns to 1020 by block-proportional repeat over
// seven measured segments (pier / window bay /
// balcony bay / pier / window bay / balcony bay /
// window bay) and grows rows to 2432 by
// block-proportional repeat over eleven measured
// blocks (parapet / nine floors / ground floor);
// every source column and every source row is used
// at most twice, asserted; exactly two lit cells
// asserted before and after compositing (floor
// row 4 window bay 1, floor row 5 window bay 2).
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
// Receipt: receipts/RFC004-ART-080.md.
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

// --- Keefer House: registry, geometry, asset, placement ---
const ID = 1364673705;
const src = byId.get(ID);
check('geometry carries way 1364673705', Boolean(src));
check('way 1364673705 is Keefer House', src && src.name === 'Keefer House', src ? src.name : 'missing');
check('buildingArtKey resolves the building to keefer-house', buildingArtKey({ id: ID }) === 'keefer-house');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'keefer-house.png');
check('asset keefer-house.png exists', existsSync(file));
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
  // precedent): the matte-black tower fills its frame
  // edge to edge, so the sanity rides on the painted
  // share above near-black, the grey-brick pier share,
  // the pale blue-grey glass share and the lit share,
  // all floored below their measured values on the
  // shipped asset (measured: 74.4% painted, 17.8%
  // brick, 37.2% glass, 0.67% lit).
  let painted = 0, brick = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (Math.abs(r - g) < 18 && Math.abs(g - b) < 22 && s > 200 && s < 560) brick += 1;
    if (b >= g && g >= r && s > 90 && s < 480) glass += 1;
    if (r > 200 && g > 100 && g < 220 && b < 170 && (r - b) > 60) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.65, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the grey-brick piers', brick / px > 0.12, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale blue-grey window glass', glass / px > 0.30, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit windows', lit / px > 0.004, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-080 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
