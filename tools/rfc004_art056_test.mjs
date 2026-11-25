// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-sixth advance: Alexander House (OSM way
// 136259216, 176 Alexander Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/alexander-house.png.
//
// The building is Alexander House: the eight-storey
// concrete seniors' apartment block at 176 Alexander
// Street, at the eastern end of Gastown — 81 homes
// operated by Affordable Housing Societies, with two
// amenity rooms and a large rooftop deck. Identity was
// verified against the OSM way itself (176 Alexander
// Street, name "Alexander House", building=apartments,
// building:flats 81, building:levels 8, roof:shape flat,
// operator Affordable Housing Societies, the way's own
// website tag pointing at the operator's Alexander
// House page) and the building's own record: the
// operator's page and photograph of the Alexander
// Street elevation, the BC Housing Zone 6 directory
// (81 units, bachelor/1-bed), and the ULI technical
// advisory panel report that took the building as its
// retrofit case study ("an aging concrete building").
// The naming caution is settled on the record: the
// Alexander Residence at 58 Alexander Street (way
// 136251344, ART-052, Canadian Register id 2811) is a
// DIFFERENT building — the BC Housing directory lists
// "Alexander House, 176 Alexander St" and "Alexander
// Residence, 58 Alexander St" as separate entries —
// and this way is the 176 Alexander building ART-052
// excluded, not the Residence. The portrait draws the
// Alexander Street elevation: a two-storey pale
// concrete podium (ground floor of tall grid windows
// over a dark green base band, second floor of large
// grid windows between concrete piers, a strong
// string course) and six tower floors of warm
// red-brown brick piers carrying square windows, with
// recessed balcony bays fitted with teal-green
// X-brace railings, the west end bay pale concrete
// and glass with teal tile spandrels. Every source
// counts eight storeys and the portrait carries
// eight: the accepted master drew five balcony
// floors, so the massing was restored by duplicating
// one whole floor unit (the fourth tower floor,
// which carries no lit window) — the mirror of the
// ART-036/051 band deletion, disclosed in the
// receipt. The facade carries no permanent name
// sign — none appears in the operator's photograph —
// and none was portrayed (the ART-043 rule); the
// ground-floor tenant signage in the photograph is
// changeable dressing and was not transcribed (the
// ART-045 rule).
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
// Receipt: receipts/RFC004-ART-056.md.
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

// --- Alexander House: registry, geometry, asset, placement ---
const ID = 136259216;
const src = byId.get(ID);
check('geometry carries way 136259216', Boolean(src));
check('way 136259216 is Alexander House', src && src.name === 'Alexander House', src ? src.name : 'missing');
check('buildingArtKey resolves the building to alexander-house', buildingArtKey({ id: ID }) === 'alexander-house');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'alexander-house.png');
check('asset alexander-house.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the warm
  // red-brown brick of the tower piers, the pale concrete of
  // the podium and the west bay, the teal-green of the
  // balcony railings, tile spandrels and podium base, the
  // dark glass, and the warm share of the two amber-lit
  // windows — the sanity rides on the painted share, the
  // brick share, the pale share, the teal share, the dark
  // share and the lit share, all floored below their
  // measured values on the shipped asset (measured: 84.6%
  // painted, 12.2% brick, 12.5% pale, 13.6% teal, 19.1%
  // dark, 0.02% lit). The brick share reads low because
  // the tower's face is mostly balcony bays and glass
  // between the piers; the lit share is two small windows,
  // and its detector is the strict amber (the series' warm
  // detector would count the warm brick itself, so the
  // strict form is used and disclosed here).
  let painted = 0, brick = 0, pale = 0, teal = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (r >= 115 && r < 228 && g >= 45 && g <= 145 && b < 125 && r > g + 25) brick += 1;
    if (mn > 148 && mx - mn < 58) pale += 1;
    if (g > 110 && g > r + 40 && b > r + 15) teal += 1;
    if (s < 90) dark += 1;
    if (r > 215 && g > 145 && b < 120 && r > b + 90) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the warm red-brown brick', brick / px > 0.10, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale concrete', pale / px > 0.10, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the teal-green railings and tile', teal / px > 0.11, `${(100 * teal / px).toFixed(1)}% teal`);
  check('asset carries the dark glass', dark / px > 0.16, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.0001, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-056 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
