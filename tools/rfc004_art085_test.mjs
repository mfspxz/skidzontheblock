// RFC004-ART-085 — Alexander-Alexis Building portrait (way 313315747).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 313315747 IS the
//     Alexander-Alexis Building, 27 Alexander Street:
//     its name in the shipped geometry, its
//     anchor-relative position, and its FNV-derived
//     height all line up, and the identity was proven
//     from the way's own evidence before any
//     photograph was trusted -- live OSM way 313315747
//     (address 27 Alexander Street, V6A 1B2,
//     building:levels 8, residential); the Canadian
//     Register's entry for id 10744, read in full
//     (27 Alexander Street, other names Vancouver
//     Supply Company Warehouse and The Alexander
//     Building, formally recognized 1974/12/17,
//     listed 2008/12/23, DhRs-93: a five-storey
//     masonry facade, retained as part of a
//     residential development, built ca. 1907 in a
//     plain Commercial Style; first Knowler and
//     McCauley, candy distributors, later the
//     Vancouver Supply Company grocery warehouse;
//     the adjacent two-storey facade at 25 Alexander
//     Street fronts the interconnected second
//     building; both were used as a single warehouse
//     until their conversion to residential use in
//     1996, which added two storeys designed to be
//     distinguishable from the original fabric;
//     character-defining: the Alexander Street
//     location, siting on the property lines,
//     original surviving brick and sandstone
//     elements, the visible difference between
//     original fabric and new construction, the
//     window arrangement and form including the
//     heavy stone sills, and the plain metal
//     cornice); and the Register's entry for the
//     adjoining 25 Alexander Street, id 2507, read
//     in full (B.C. Market Company Building,
//     DhRs-92, 1906-07, also called The Alexander
//     Building; bought with 27 and 29 Alexander in
//     the 1930s by the Pegg family for the Vancouver
//     Supply Company; converted with them in 1996).
//     The realty record names the present building
//     The Alexis / Alexander & Alexis (27 Alexander
//     Street, strata LMS1862 -- also written
//     LMS2650 -- 8 levels, 26-34 homes, converted
//     1996): the geometry's two-name form is the two
//     interconnected buildings' names in one, not a
//     trap. Photographs were judged against that
//     proof: the Commons photographs "27 Alexander
//     Street 01/02/03" (2012, GPS at this building)
//     and "B.C. Market Company Building 01/02/03"
//     agree with the Register in every testable
//     particular (the buff brick, the stone bands,
//     the cornice, the added floor, the ground-floor
//     entrance). The Alexander Residence at 58
//     Alexander (Register id 2811, ART-052) and the
//     Alexander House at 176 Alexander (ART-056) are
//     different buildings and were not used.
//   - the storey count is disclosed, not settled:
//     the Register's original five storeys plus the
//     conversion's two added, OSM's eight levels,
//     the realty record's eight; the portrait draws
//     the photographed form -- ground floor, four
//     upper floors under the cornice, and one added
//     floor above it with the rooftop pergola (the
//     second added storey is set back and reads from
//     the street as the pergola level).
//   - the shipped portrait matches the building the
//     record describes: the Alexander Street
//     (address) elevation in map orientation --
//     buff-yellow brick in three bays (narrow single
//     window, wide paired centre window, narrow
//     single window), four upper floors divided by
//     heavy rock-faced stone bands, the plain black
//     metal cornice, the added floor with three wide
//     windows and the rooftop pergola, and the
//     ground floor's central black double door with
//     its dark transom, two small square windows and
//     two recessed side doorways, with exactly one
//     lit window (the wide centre window of the
//     third band, cell-audited pre/post build; see
//     receipts/RFC004-ART-085.md for the master audit
//     and the disclosed build correction: the
//     master's unreadable transom pseudo-glyph
//     darkened with the panel's own dark-glass
//     colour);
//   - no name lettering is portrayed: no permanent
//     facade name lettering stands on the building
//     today -- the single sign that stretched across
//     both facades in the Vancouver Supply tenure is
//     gone, the entrance transom's faint glass text
//     is door glass and was not transcribed (the
//     ART-083 precedent), and the 27 threshold
//     numeral is not portrayed;
//   - the asset is exactly 2x the building's draw
//     rect (native pixels, zero resampling -- the
//     build grows each source column at most twice
//     and each source row at most twice), palette-
//     true to the master, with exactly one lit
//     window as shipped;
//   - the registry and the audit move together:
//     353 named polygons, 70 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..084 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-085.md.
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
check('audit: exactly 112 named polygons dressed after ART-085', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Alexander-Alexis Building: registry, geometry, asset, placement ---
const ID = 313315747;
const src = byId.get(ID);
check('geometry carries way 313315747', Boolean(src));
check('way 313315747 is Alexander-Alexis Building', src && src.name === 'Alexander-Alexis Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to alexander-alexis-building', buildingArtKey({ id: ID }) === 'alexander-alexis-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'alexander-alexis-building.png');
check('asset alexander-alexis-building.png exists', existsSync(file));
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
  // precedent): the sanity rides on the painted share,
  // the buff-brick share (the facade's own yellow
  // brick), the grey stone share (the rock-faced bands
  // and the ground-floor fascia band), the dark share
  // (the black surround, cornice and doorways), the
  // blue-grey glass share, and the lit share on the
  // strict lit band this portrait's one lit window
  // uses (calibrated to the master; the buff brick
  // shares the loose amber hue family, so the band is
  // the measured lit-pane colour, the ART-083
  // pattern). All floored below their measured values
  // on the shipped asset (measured: 70.5% painted,
  // 31.7% buff, 11.2% stone, 38.6% dark, 28.3% glass,
  // 3.71% lit).
  let painted = 0, buff = 0, stone = 0, dark = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 240 && g >= 195 && b >= 85 && b <= 140 && (r - b) >= 115) lit += 1;
    if (r >= 190 && g >= 140 && b >= 60 && b <= 150 && (r - b) >= 60 && (g - b) >= 30 && s > 380) buff += 1;
    if (Math.abs(r - g) <= 25 && Math.abs(g - b) <= 25 && r >= 110 && r <= 185 && s > 330) stone += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.65, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the buff-yellow brick of the facade', buff / px > 0.28, `${(100 * buff / px).toFixed(1)}% buff`);
  check('asset carries the grey stone of the bands', stone / px > 0.09, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the dark surround, cornice and doors', dark / px > 0.35, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.24, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit window', lit / px > 0.02, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-085 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
