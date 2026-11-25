// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-ninth advance: Carrall Station (OSM way
// 871801428, 1 East Cordova Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/carrall-station.png.
//
// The building is Carrall Station: not a railway
// station, whatever the name promises — the OSM way
// itself tags a five-storey brick apartment building
// of 1997 at 1 East Cordova Street (building:levels
// 5, building:flats 81, start_date 1997), and the
// Vancouver Heritage Site Finder carries the same
// address, date and count (Kasian Kennedy
// Architecture; a five-floor, 81-unit condo whose
// brick facade was meant to match Gastown's real
// heritage buildings; strata plan LMS2854). The
// portrait draws the East Cordova elevation of the
// main building: the pale sage-and-cream finned
// glass curtain wall of the 2015 listing photograph,
// the rounded glass corner bay at the Carrall Street
// end under one continuous curved cornice cap with
// the fin tops in an open screen beneath it, the
// ground-floor commercial units in dark red-brown
// storefront framing with the residential entrance's
// circular canopy near the corner (the journal
// record of the building describes the circular
// entranceway beside the corner pharmacy), the
// standard-height second floor with Juliet
// balconies, and three floors of tall loft glass
// above (the upper floors are two-storey lofts, so
// five levels read at an eight-storey height). No
// permanent building-name lettering stands on the
// photographed facade and none was portrayed; the
// ground-floor tenant signage was not transcribed.
// The accepted master lit four panes in two paired
// bay windows (one on each of the lower two loft
// floors), disclosed on the receipt against the
// series' two-single-window habit.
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
// Receipt: receipts/RFC004-ART-059.md.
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

// --- Carrall Station: registry, geometry, asset, placement ---
const ID = 871801428;
const src = byId.get(ID);
check('geometry carries way 871801428', Boolean(src));
check('way 871801428 is Carrall Station', src && src.name === 'Carrall Station', src ? src.name : 'missing');
check('buildingArtKey resolves the building to carrall-station', buildingArtKey({ id: ID }) === 'carrall-station');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'carrall-station.png');
check('asset carrall-station.png exists', existsSync(file));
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
  // pale sage-cream of the fins and spandrels, the dark
  // blue-green of the curtain glass, the red-brown of the
  // storefront base, the dark of the shadow lines and
  // surround wedges, and the flat amber of the lit panes
  // — the sanity rides on the painted share, the pale
  // share, the glass share, the red-brown share, the dark
  // share and the lit share, all floored below their
  // measured values on the shipped asset (measured:
  // 77.8% painted, 24.4% pale, 20.9% glass, 6.8%
  // red-brown, 24.6% dark, 1.15% lit).
  let painted = 0, pale = 0, glass = 0, redbrown = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (r > 165 && g > 155 && b > 105 && (mx - mn) < 70) pale += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (r > 85 && r > g + 25 && r > b + 20 && s < 420) redbrown += 1;
    if (s < 90) dark += 1;
    if (r > 200 && g > 115 && g < 195 && b < 110 && (r - b) > 110) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.72, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale sage-cream fins', pale / px > 0.19, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the blue-green curtain glass', glass / px > 0.16, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the red-brown storefront base', redbrown / px > 0.045, `${(100 * redbrown / px).toFixed(1)}% red-brown`);
  check('asset carries the dark shadow and surround', dark / px > 0.19, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.006, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-059 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
