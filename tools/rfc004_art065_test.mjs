// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-fifth advance: Firehall Number 1 (OSM way
// 297829050, 280 East Cordova Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/firehall-number-1.png.
//
// Verified against the OSM way itself
// (building=fire_station, building:levels 3,
// start_date 1907, architect William Tuff
// Whiteway, heritage link to the Vancouver
// Heritage Site Finder entry for 280 E Cordova)
// and the Site Finder / Vancouver Heritage
// Register record read in full: the original Fire
// Hall No. 1, headquarters of the Vancouver Fire
// Department, built 1906-07 to Whiteway's design
// at Cordova and Gore, municipally protected
// (Register category M; Class B), converted in
// 1976 to a 175-seat studio theatre to the design
// of Roger Hughes, and the Firehall Arts Centre
// since 1982. The portrait draws the East Cordova
// (principal) elevation on the Wikimedia Commons
// photograph: a grey stucco parapet band carrying
// the venue's red channel letters, five tall
// Renaissance arches holding red-framed
// multi-pane arched windows with stone corbels
// between them, a panel band, and five bays of
// red apparatus doors with glazed upper halves at
// grade over buff brick -- exactly two lit
// windows. The counts are disclosed, not settled:
// the way tags 3 levels, the City's 2014 building
// survey records two floors plus a basement; the
// portrait carries the facade's two principal
// storeys. The numbering is disclosed, not
// settled either: the way, the Site Finder and
// the 1930-49 city directories name the building
// Fire Hall No. 1 and the department headquarters,
// while the Wikipedia heritage list and a 1995
// council report call the same building Fire Hall
// No. 2. The parapet sign is portrayed
// letter-exact (FIREHALL ARTS CENTRE, red on
// grey) -- it is the venue's fixed facade
// lettering, legible glyph-by-glyph in the
// photograph and documented standing across
// 2025-26 photographs; the LED marquee's changing
// text, the red banners and the entrance awning
// are changeable dressing and were not
// transcribed. The Italianate hose tower the Site
// Finder names stands off the Cordova elevation
// and is not in the drawn elevation. Build:
// native pixels only, zero resampling -- columns
// shed by lowest-vertical-detail drop over eleven
// measured segments with the sign's 663 letter
// columns protected at exactly one copy each
// (asserted by the build), rows grown by
// block-proportional repeat over four measured
// blocks with the sign's 79 letter rows held at
// exactly one copy (asserted), every source row
// and column used at most twice.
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
// Receipt: receipts/RFC004-ART-065.md.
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

// --- Firehall Number 1: registry, geometry, asset, placement ---
const ID = 297829050;
const src = byId.get(ID);
check('geometry carries way 297829050', Boolean(src));
check('way 297829050 is Firehall Number 1', src && src.name === 'Firehall Number 1', src ? src.name : 'missing');
check('buildingArtKey resolves the building to firehall-number-1', buildingArtKey({ id: ID }) === 'firehall-number-1');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'firehall-number-1.png');
check('asset firehall-number-1.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the buff
  // brick of the facade, the grey stucco of the parapet
  // band, the saturated red of the sign, the window frames
  // and the apparatus doors, the dark blue-grey of the
  // window glass, and the flat amber of the two lit
  // windows -- the sanity rides on the painted share, the
  // buff share, the stucco share, the red share, the glass
  // share, the dark share and the lit share, all floored
  // below their measured values on the shipped asset
  // (measured: 86.0% painted, 21.9% buff, 14.0% stucco,
  // 11.0% red, 8.8% glass, 15.4% dark, 2.09% lit).
  let painted = 0, glass = 0, dark = 0, buff = 0, red = 0, stucco = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 180 && (r - g) > 35 && (r - b) > 90 && g > 140 && g < 190) buff += 1;
    if (r > 150 && (r - g) > 90 && (r - b) > 90) red += 1;
    if (Math.abs(r - g) < 25 && Math.abs(g - b) < 25 && s > 300 && s < 600) stucco += 1;
    if (r > 245 && g > 185 && b > 90 && b < 170) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.78, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the buff brick', buff / px > 0.17, `${(100 * buff / px).toFixed(1)}% buff`);
  check('asset carries the grey stucco parapet band', stucco / px > 0.10, `${(100 * stucco / px).toFixed(1)}% stucco`);
  check('asset carries the red sign, frames and doors', red / px > 0.08, `${(100 * red / px).toFixed(1)}% red`);
  check('asset carries the blue-grey window glass', glass / px > 0.06, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark glass and outlines', dark / px > 0.11, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.012, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-065 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
