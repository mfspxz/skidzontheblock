// RFC-004 orders 021-040 (Bespoke architectural art),
// forty-fourth advance: Framework (OSM way
// 297295627, 231 East Pender Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/framework.png.
//
// Verified against the OSM way itself (addr East
// Pender Street, building=apartments,
// building:flats 64, building:levels 9,
// building:material brick, start_date 2016, gravel
// roof) and the trade record read in full: a strata
// condominium completed in 2016, developed by
// Porte, built by Marcon, designed by Bingham &
// Hill, strata plan EPS3098, 61 homes over 8
// storeys with 4,039 sf of retail at grade. The
// portrait draws the East Pender (principal)
// elevation on Marcon's portfolio photograph:
// three brick slabs -- the west slab darker
// red-brown brick with recessed balconies and
// punched windows, the middle and east slabs buff
// brick with wide recessed balcony bays and inset
// balconies -- a narrow recessed slot of
// red-framed projecting glass balconies between
// the middle and east slabs over the main
// entrance, a set-back penthouse level in
// salmon-orange volumes, three ground-floor
// storefronts, exactly two lit windows. The
// counts are disclosed, not settled: the way says
// 9 levels and 64 flats, the trade record says 8
// storeys and 61 homes; the portrait carries the
// photograph's eight visible levels (ground, six
// balcony floors, penthouse). The address's
// Vancouver Heritage Register listing (municipal
// id 7791) belongs to the site's predecessor, the
// 1931 Lion's Gate (Shell) Service Station --
// later Henry's Service Station -- which stood
// derelict at 231 East Pender and was demolished
// for the condominium project (Scout Magazine);
// Framework itself, built 2016, has no heritage
// register entry of its own, and the service
// station's 2012 photographs were NOT used as
// facade reference. No permanent building-name
// lettering stands on the facade and none is
// portrayed; the ground-floor tenant signage,
// the FOR LEASE poster and the 231 door number
// are changeable or incidental dressing and were
// not transcribed. Generation did not converge on
// the documented six balcony floors (five masters
// drew eight, a mixed five/six, seven, ten and ten
// floors); per the ART-051 precedent the accepted
// master's massing was restored by band deletion
// of four whole floor units, with the master's two
// lit windows asserted to survive on the fifth
// remaining floor -- native pixels only, zero
// resampling, as disclosed on the receipt.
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
// Receipt: receipts/RFC004-ART-064.md.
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

// --- Framework: registry, geometry, asset, placement ---
const ID = 297295627;
const src = byId.get(ID);
check('geometry carries way 297295627', Boolean(src));
check('way 297295627 is Framework', src && src.name === 'Framework', src ? src.name : 'missing');
check('buildingArtKey resolves the building to framework', buildingArtKey({ id: ID }) === 'framework');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'framework.png');
check('asset framework.png exists', existsSync(file));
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
  // brick of the middle and east slabs, the darker
  // red-brown brick of the west slab, the dark blue-grey
  // of the window glass, the bright red of the balcony
  // slot frames, the salmon-orange of the penthouse
  // volumes, and the flat amber of the two lit windows --
  // the sanity rides on the painted share, the glass
  // share, the dark share, the buff share, the red-brick
  // share, the red-frame share, the salmon share and the
  // lit share, all floored below their measured values on
  // the shipped asset (measured: 83.9% painted, 24.2%
  // glass, 17.4% dark, 15.3% buff, 9.3% red brick, 5.4%
  // red frames, 3.4% salmon, 0.64% lit).
  let painted = 0, glass = 0, dark = 0, buff = 0, redbrick = 0, redframes = 0, salmon = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (b >= g && g > r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 180 && (r - g) > 35 && (r - b) > 90 && g > 140 && g < 190) buff += 1;
    if (r >= 110 && r <= 190 && (r - g) > 45 && g > b) redbrick += 1;
    if (r > 150 && (r - g) > 90 && (r - b) > 90) redframes += 1;
    if (r > 240 && g > 100 && g < 165 && (r - b) > 120) salmon += 1;
    if (r > 245 && g > 185 && b > 90 && b < 150) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the blue-grey window glass', glass / px > 0.18, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark glass and outlines', dark / px > 0.12, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the buff brick', buff / px > 0.11, `${(100 * buff / px).toFixed(1)}% buff`);
  check('asset carries the dark red-brown brick', redbrick / px > 0.06, `${(100 * redbrick / px).toFixed(1)}% red brick`);
  check('asset carries the red balcony frames', redframes / px > 0.035, `${(100 * redframes / px).toFixed(1)}% red frames`);
  check('asset carries the salmon penthouse', salmon / px > 0.02, `${(100 * salmon / px).toFixed(1)}% salmon`);
  check('asset carries the lit windows', lit / px > 0.003, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-064 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
