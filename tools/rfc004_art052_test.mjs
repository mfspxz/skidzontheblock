// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-second advance: Alexander Residence (OSM way
// 136251344, 58 Alexander Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/alexander-residence.png.
//
// The building is the Alexander Residence: the plain
// four-storey brick hotel at 58 Alexander Street in
// Gastown, built 1911-12 to William F. Gardiner's
// design (Adkison and Dill, builders) at the height of
// Vancouver's pre-World War I building boom — Canadian
// Register id 2811, municipally designated, listed on
// the Vancouver Heritage Register. Identity was verified
// against the OSM way itself (58 Alexander Street, name
// "Alexander Residence", architect William F. Gardiner,
// building:levels 4, start_date 1912, heritage link to
// Register id 2811, wikidata Q131740167) and the
// building's own record: the Register entry (residential
// accommodation above, commercial shops at grade; the
// upper floors converted to non-market housing in 1973
// and The Dugout drop-in centre, operated by First
// United Church, on the ground floor since about 1979;
// renovated 1992-93), the City's 2025 council report
// (four storeys, 30 SRO rooms, City-owned from 1976),
// and the photographic record — the Wikimedia Commons
// photograph of the Alexander Street elevation, in which
// this building is the deep-red centre building between
// the white-painted City Hotel frontage and the
// stone-lintelled western neighbour, identified by the
// Register's character-defining elements (symmetrical
// one-over-one sashes with stone sills, the patterns of
// the steel paterae, a cornice above the ground floor
// and another just below the roof line, wood storefronts
// with brick above). The portrait draws the Alexander
// Street elevation, the OSM way's own address street:
// four storeys of deep red painted brick, three
// symmetric bays of tall one-over-one sashes with dark
// green frames and pale stone sills, dotted rows of
// round steel paterae between the floors, a pale
// bracketed cornice below the dark parapet cap, and a
// ground floor of dark teal-green wood storefront under
// its own panelled cornice band, with large storefront
// glass, a louvered vent panel and the recessed entry
// door set off-centre. Every source counts four storeys
// and the portrait carries four. The neighbouring City
// Hotel (The Anchor, ART-048) is a different building —
// Register id 2812, its own OSM way — and the two are
// operationally joined (the Anchor's upper floors are
// administered with this building's housing), which is
// an operations fact, not an identity merge; neither
// building was portrayed as the other. The facade
// carries no permanent name sign — none appears in the
// Register's elements or the photographic record — and
// no name was invented (the ART-043 rule); The Dugout's
// ground-floor signage is changeable tenant dressing
// and was not transcribed (the ART-045 rule), and the
// remains of painted wall advertisements the Register
// lists stand on the east side wall, not this elevation.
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
// Receipt: receipts/RFC004-ART-052.md.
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

// --- Alexander Residence: registry, geometry, asset, placement ---
const ID = 136251344;
const src = byId.get(ID);
check('geometry carries way 136251344', Boolean(src));
check('way 136251344 is Alexander Residence', src && src.name === 'Alexander Residence', src ? src.name : 'missing');
check('buildingArtKey resolves the building to alexander-residence', buildingArtKey({ id: ID }) === 'alexander-residence');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'alexander-residence.png');
check('asset alexander-residence.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the deep
  // red painted brick of the upper floors, the pale cream
  // of the bracketed cornice and stone sills, the dark
  // teal-green of the wood storefront and window frames,
  // the dark glass, and the warm share of the two lit
  // windows — the sanity rides on the painted share, the
  // brick share, the pale share, the teal share, the dark
  // share and the lit share, all floored below their
  // measured values on the shipped asset (measured: 75.6%
  // painted, 18.8% brick, 0.8% pale, 20.3% teal, 32.4%
  // dark, 5.3% lit). The brick share reads at under a
  // fifth because the detector's gate is strict and the
  // facade's tall windows, dotted paterae bands and
  // storefront take much of the frame; the pale share is
  // small because the cornice and sills are thin lines
  // against the brick.
  let painted = 0, brick = 0, pale = 0, teal = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 120 && r < 218 && g >= 30 && g < 112 && b < 105 && r > g + 45) brick += 1;
    if (Math.min(r, g, b) > 148 && Math.max(r, g, b) - Math.min(r, g, b) < 58) pale += 1;
    if (g > r + 12 && g >= b - 5 && r < 95 && s > 60) teal += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the deep red painted brick', brick / px > 0.16, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale cornice and sills', pale / px > 0.005, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark teal-green storefront and frames', teal / px > 0.17, `${(100 * teal / px).toFixed(1)}% teal`);
  check('asset carries the dark glass and paterae', dark / px > 0.28, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.04, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-052 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
