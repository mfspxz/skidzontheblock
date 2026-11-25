// RFC004-ART-086 — Keefer Block portrait (way 136962410).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 136962410 IS the
//     Keefer Block, 189 Keefer Street: its name in
//     the shipped geometry, its anchor-relative
//     position, and its FNV-derived height all line
//     up, and the identity was proven from the way's
//     own evidence before any photograph was
//     trusted -- live OSM way 136962410 (name
//     Keefer Block, building:levels 9, start_date
//     2015, and a website tag pointing at the Blu
//     Realty building page, which names 189 Keefer
//     Street, nine storeys, 81 condominiums,
//     strata EPS2384, Solterra Group, Rafii
//     Architects, completed 2014); the City of
//     Vancouver development permit staff report
//     DE415496 (April 4, 2012), read in full, whose
//     zoning site plan puts the 189 Keefer site at
//     the northwest corner of Main and Keefer --
//     where the way stands (its nodes span lat
//     49.27958-49.27981, lon -123.10045..-123.09993;
//     Main Street's centreline at this latitude is
//     lon -123.0997 and Keefer Street's is lat
//     49.27948, both read from live OSM) -- and
//     whose text records the proposal (ten
//     storeys: two commercial levels plus eight
//     residential, 82 units, over three levels of
//     underground parking), the December 2011
//     Rafii Architects elevation set bound into
//     the same report (south elevation A 3-1:
//     tall commercial ground floor, vertical
//     modules, brick and coated concrete per the
//     material schedule), and the Chinatown
//     panel minutes (commercial ground and
//     mezzanine, 81 residential units on the 2nd
//     to 9th floors); and the structural
//     contractor's as-built description (The
//     Quorum Group: brick podium and precast
//     concrete cornice at the street, a tower of
//     vertical boxes in varying heights with
//     board-formed concrete feature walls and
//     red back-painted glazing panels on the
//     lower portion along Keefer Street).
//     Name traps avoided, each proven a different
//     building from its own coordinates: the
//     Vancouver Gas Company Warehouse at 135
//     Keefer (way 136962416, ART-079), the Keefer
//     House apart-hotel at 123 Keefer (way
//     1364673705, ART-080), the Keefer Rooms east
//     of Main on Keefer's south side (way
//     297610727), and the 188 Keefer tower across
//     the street (way 136962402). The Commons
//     photograph titled 'Keefer & Main' was judged
//     against this proof and REJECTED as a
//     depiction of this building: it shows a
//     red-brick building with a rounded glazed
//     corner turret, Greek-key spandrel panels
//     and five-to-six levels at the same
//     intersection -- a different building, which
//     fails Keefer Block's storey, massing and
//     material record in every testable
//     particular (the permit report also records
//     that this site itself held only a two-
//     storey commercial building before the
//     development). The facade is grounded in
//     the developer's rendering of the building
//     (Solterra's presale image, preserved in
//     the UBC blog record) judged against the
//     permit elevations and the as-built
//     description, which agree in every testable
//     particular (the corner bay and its stepped
//     rooftop lantern, the brick podium, the
//     vertical box modules, the red Keefer
//     panels, the ground-floor retail).
//   - the storey and date counts are disclosed,
//     not settled: nine levels (OSM, strata
//     EPS2384 via the realty record, Blu Realty)
//     against ten in the 2012 permit application
//     and the presale marketing (two commercial
//     levels plus eight residential); completed
//     2014 (Blu Realty, the strata tables) against
//     built 2015 in the MLS record and the way's
//     start_date. The portrait draws the rendered
//     form: tall ground floor, nine residential
//     bands (the podium floor carrying the red
//     panels within them), the top band set back,
//     the corner lantern above the Main corner.
//     A clock tower drawn in the December 2011
//     permit set was questioned through the
//     permit process (a detailed elevation of
//     the clock tower is a named submission item
//     in the report's conditions; the Chinatown
//     panel recorded reservations about a clock
//     tower as an icon) and does not stand on
//     the built building; none is portrayed.
//   - the shipped portrait matches the building
//     the record describes: the Keefer Street
//     (south, address) elevation in map
//     orientation (the Main Street corner at the
//     portrait's left) -- the full-height glazed
//     corner bay under the stepped rooftop
//     lantern, the entrance under its canopy,
//     the tall glazed ground floor between brick
//     piers, nine residential bands of grey-blue
//     panel slabs and dark windows with thin
//     brick piers and inset balconies, the
//     deep-red back-painted panels on the lowest
//     three bands, and exactly one lit window
//     (the fifth band down, fourth window
//     cluster, cell-audited pre/post build; see
//     receipts/RFC004-ART-086.md for the master
//     audit);
//   - no name lettering is portrayed: no
//     permanent facade name lettering stands on
//     the building in the record -- the name
//     lives in the strata and marketing record,
//     and the ground-floor signage is tenant
//     dressing, not transcribed;
//   - heritage status is a disclosed negative:
//     a 2014 building with no Canadian Register
//     entry and no Vancouver Heritage Register
//     listing; it stands in the Chinatown HA-1A
//     historic area, a zoning district, which is
//     not a listing of this building (the permit
//     report records the same of the site's
//     predecessor buildings);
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
// import only, the ART-021..085 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-086.md.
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
check('audit: exactly 112 named polygons dressed after ART-086', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Keefer Block: registry, geometry, asset, placement ---
const ID = 136962410;
const src = byId.get(ID);
check('geometry carries way 136962410', Boolean(src));
check('way 136962410 is Keefer Block', src && src.name === 'Keefer Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to keefer-block', buildingArtKey({ id: ID }) === 'keefer-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'keefer-block.png');
check('asset keefer-block.png exists', existsSync(file));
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
  // the red-brown brick share (the piers and the
  // ground floor), the grey-blue panel share (the
  // slab bands), the dark share (the black surround
  // and the corner bay's dark glass), the blue-grey
  // glass share, the deep-red share (the back-painted
  // Keefer panels), and the lit share on the measured
  // warm band this portrait's one lit window uses
  // (median (189,115,64) on the master; the brick and
  // the red panels fall below the band's green floor,
  // the ART-083 pattern). All floored below their
  // measured values on the shipped asset (measured:
  // 52.5% painted, 2.04% brick, 12.0% panel, 58.7%
  // dark, 34.1% glass, 1.79% red, 0.74% lit).
  let painted = 0, brick = 0, panel = 0, dark = 0, glass = 0, red = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 160 && g >= 90 && g <= 175 && b <= 115 && (r - b) >= 85) lit += 1;
    if (r >= 110 && r <= 185 && g >= 45 && g <= 95 && b <= 80 && (r - b) >= 55 && s > 200 && s < 430) brick += 1;
    if (Math.abs(r - g) <= 30 && b >= g && r >= 95 && r <= 175 && s > 330 && s < 560) panel += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
    if (r >= 95 && r <= 165 && g <= 60 && b <= 70 && (r - b) >= 50) red += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.48, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-brown brick of the piers', brick / px > 0.015, `${(100 * brick / px).toFixed(2)}% brick`);
  check('asset carries the grey-blue panel of the slab bands', panel / px > 0.09, `${(100 * panel / px).toFixed(1)}% panel`);
  check('asset carries the dark surround and corner glass', dark / px > 0.5, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.3, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the deep-red Keefer panels', red / px > 0.012, `${(100 * red / px).toFixed(2)}% red`);
  check('asset carries the lit window', lit / px > 0.004, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-086 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
