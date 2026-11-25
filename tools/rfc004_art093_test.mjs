// RFC-004 ART-093 — Cooper Place, 306 East Cordova
// Street (OSM way 297829599): bespoke building art beyond
// WO-4's named eight. The slice's seventy-third entry:
// the audit below recomputes the dressed count from the
// shipped geometry (77 named polygons).
//
// Identity, proven before any master was trusted (the
// ART-021..092 discipline): the geometry's way 297829599
// carries the name 'Cooper Place'; the live OSM way
// (fetched on the hunt, saved in the lane scratch) gives
// addr:housenumber 306, addr:street East Cordova Street,
// building apartments, building:levels 5, building:flats
// 69, amenity social_facility, social_facility
// assisted_living, operator Providence Living, at lat
// 49.28181..49.28214, lon -123.09745..-123.09696. The
// geography is settled by the OSM bounding-box fetch on
// the hunt: Gore Avenue runs at lon approx -123.0974
// (the polygon's WEST edge stands on it) and Dunlevy
// Avenue at approx -123.0954, so the building stands at
// the SOUTHEAST corner of East Cordova and Gore, exactly
// as the operator and Vancouver Coastal Health describe
// it ('corner of East Cordova and Gore streets').
// Providence Living's own page for the home gives five
// storeys, 69 residents, 306 E. Cordova Street, Vancouver
// BC V6A 1L5; the BC Assisted Living registry agrees
// (Cooper Place, Registered, Providence Living Society,
// 306 East Cordova Street) and VCH's location page
// agrees (five storey, 69 units of subsidized assisted
// living). The history is documented: Cooper Place was
// operated by the Wilberforce Cooper Care Society and
// opened its doors in 1983 as an intermediate care
// facility; the City Centre Care Society incorporated
// in 1997 amalgamating Central City Lodge and Cooper
// Place, and formally merged with Providence Living on
// 2022-12-24. The City's Public Hearing Minutes of
// 2000-04-06 record a CD-1 text amendment for 306 East
// Cordova Street (Cooper Place), application by Scott
// Gordon Architect, form of development under DE 404809
// received 2000-01-19 -- a c.2000 ADDITION to the 1983
// building -- whose approval condition (b)(i) required
// 'design development to the roof form and windows to
// integrate the addition with the existing roof and
// complement St. Lukes Home'; the City's CD-1 list gives
// By-law 8088 for 306 E. Cordova and spells the name
// 'Cooper's Place' (an apostrophe variant in City
// records, disclosed, not adopted).
//
// HERITAGE -- A DISCLOSED NEGATIVE WITH SCOPE: 'Cooper
// Place' occurs 0 times in the full Canadian Register
// list for Vancouver (fetched and grep-verified on the
// hunt), and no Vancouver Heritage Foundation Site
// Finder page exists for 306 E Cordova: the building
// stands in NO heritage register and carries no listed
// storey protection -- a modern, unlisted building is
// the plain outcome, stated plainly. THE NEIGHBOUR
// TRAP, NAMED: the heritage building on this corner is
// St. Luke's Home, 309 East Cordova Street, ACROSS the
// street on the north side (odd number), whose facade
// and roof are protected under the City's Heritage
// By-law Schedule B (Lots 32, 33 & E 1/2 of 34, Block
// 55, D.L. 196) -- the addition's 'complement St. Lukes
// Home' condition refers to IT. Nothing of St. Luke's
// is drawn here. The 305 Main Street demolition at Main
// & Cordova documented on social media in 2026 is a
// different building and was not relied on.
//
// THE PHOTOGRAPH: the Wikimedia Commons holds NO
// photograph of this building -- a 350 m geosearch
// around the polygon and a title search both returned
// neighbours only (Tweedale Block, Afton Hotel, Rickshaw
// Theatre, Hotel Empress and others). VCH's page carries
// no photograph at all. The facade grounds in the
// OPERATOR'S OWN exterior photograph
// (providenceliving.ca/wp-content/uploads/2022/12/
// Exterior-CP-horizontal.jpg, 2016x1512, sha256
// 9949b548... on the hunt): a grep of the operator page's
// HTML proves it is the page's only Cooper Place
// exterior image, and the photograph's content proves
// itself against the documented facts -- five storeys,
// the Cordova x Gore corner with its signal, the
// assisted-living courtyard -- so the ART-091/092
// wrong-photograph trap does not arise. The photograph
// shows a distinctive sage-green stucco building: a
// ground-floor podium carrying a sloped glass skylight
// band along its top under a rust-red metal frieze with
// a circle motif; a rust-red metal courtyard gate with
// the same circle motif closing a recessed entrance
// court near the Gore (west) end of the Cordova
// frontage, with a small sloped-glass canopy inside the
// court; ground-floor tall white-framed multi-pane grid
// windows, a dark red door and a louvred vent; upper
// floors of flat green stucco with a thin horizontal
// string line between floors and white-framed paired
// sash windows, each sash about three lights tall; the
// top floor showing dormer/sloped-cheek elements (the
// addition's roof form); and one warm-lit window on the
// upper floors toward the Gore face. The photograph's
// east end of the Cordova facade is tree-occluded and
// frame-cut -- the full bay count of the north elevation
// is NOT legible from the single photograph; the
// portrait deals a regular rhythm, disclosed as
// judgement (the ART-072 pattern).
//
// THREE masters were generated and audited against the
// photograph. Master A was ACCEPTED (1408x1760, sha256
// 5093b1aa...): five storeys as documented -- the podium
// ground floor, the sloped skylight band, the rust-red
// circle frieze, the rust-red circle-motif gate at the
// west (left) end, the dark red door, two white grid
// windows and the louvred vent; four upper floors of
// sage-green stucco with thin string lines and a regular
// rhythm of eight white-framed sash windows (four pairs)
// per floor under a plain parapet; exactly one lit
// window (below). Master B was REJECTED: it deals SIX
// storeys against the documented five (OSM, the operator
// and VCH all agree on five). Master C was REJECTED on
// three counts: it deals FOUR storeys, it lights TWO
// separate windows, and it cuts the facade with vertical
// panel divisions the photograph does not show.
//
// SIGN AUDIT: NO lettering is portrayed. No facade
// lettering appears anywhere in the operator's
// photograph -- no name sign, no address numerals, no
// plaque; the small paper notice visible inside one
// ground-floor window is changeable dressing and is
// never transcribed (the ART-072/083 rule). Street signs
// and the traffic signal in the photograph are street
// furniture, not the building, and none is drawn.
//
// Exactly one lit window ships: the easternmost paired
// unit of the third upper floor, BOTH sashes lit -- the
// building's own windows are paired-sash units, and the
// photograph's one warm-lit window is likewise a paired
// unit. The lit unit is isolated on its strict measured
// band (median (233,151,86) on the master; the band
// r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105 isolates
// 6,595 master pixels, ALL inside the unit's glass at
// content x 963..1148, y 684..821, against the rust-red
// gate and frieze at r<=196 medians and the green stucco
// at r-g near 0) and asserted pre/post build by exact
// mask equality through the index maps (build.py).
//
// The portrait draws the East Cordova (north, address)
// elevation in map orientation -- the Gore corner at the
// portrait's LEFT, the east end at the RIGHT (the family
// convention). Disclosed master defects (no correction
// applied): the circle frieze is dealt ABOVE the
// skylight slope where the photograph shows it at the
// slope's eave, below the glass; the louvred vent is
// dealt at the east end where the photograph shows it
// between the gate and the door at the west end; a blank
// attic band stands above the top floor where the
// photograph shows the top floor's windows rising close
// under the parapet, and the west notch's dormer cheeks
// are not dealt; the ground floor deals two grid windows
// east of the door where the photograph's tree cover
// leaves the full count judged, not counted.
//
// Mapping: native pixels only, zero resampling -- the
// master's content box (1260x1566 by the painted-
// fraction rule) is GROWN to the 2280x2468 asset (2x the
// draw rect: bounds 1139.86 x 1184.12 px plus heightPx
// 50): columns 1260 -> 2280 and rows 1566 -> 2468, both
// by block-proportional repeat of the lowest-detail
// lines within eight blocks (the ART-083 growth form);
// every source column and row appears at most twice.
// Asset sha256 0b56b199... (1,385,138 bytes), installed
// by the chunked-append writer with readback hash
// verify.
//
// 273.8 m from the Main & Hastings anchor, the slice's
// seventy-third unbuilt entry; the next nearest unbuilt
// named building is the Chinese Cultural Centre - East
// Wing (way 867181096) at 274.6 m.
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
check('audit: exactly 112 named polygons dressed after ART-093', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Cooper Place: registry, geometry, asset, placement ---
const ID = 297829599;
const src = byId.get(ID);
check('geometry carries way 297829599', Boolean(src));
check('way 297829599 is Cooper Place', src && src.name === 'Cooper Place', src ? src.name : 'missing');
check('buildingArtKey resolves the building to cooper-place', buildingArtKey({ id: ID }) === 'cooper-place');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'cooper-place.png');
check('asset cooper-place.png exists', existsSync(file));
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
  // the green share (the sage-green stucco, the
  // building's documented colour), the pale share (the
  // white window frames), the rust share (the rust-red
  // gate, frieze and skylight frames), the glass share
  // (the dark blue-grey glazing), the dark share (the
  // surround, frames and outlines), and the lit share
  // on the strict measured band this portrait's one lit
  // window uses (median (233,151,86) on the master; the
  // band r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105
  // isolates 6,595 master pixels, ALL inside the lit
  // unit's glass). All floored below their measured
  // values on the shipped asset (measured: 86.3%
  // painted, 56.3% green, 6.6% pale, 2.7% rust, 24.7%
  // dark, 10.2% glass, 0.20% lit).
  let painted = 0, green = 0, pale = 0, rust = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the
        // easternmost paired unit of the third upper
        // floor, mask-audited pre/post build (build.py)
        // at asset x 1794..2027, y 1126..1270. Warm-lit
        // pixels anywhere else would be a second lit
        // cell or a palette leak.
        if (x < 1794 || x > 2027 || y < 1126 || y > 1270) litOutside += 1;
      } else {
        if (g > r + 10 && g >= b && s > 150 && s < 640) green += 1;
        if (r > 185 && g > 185 && b > 180) pale += 1;
        if (r >= 110 && r <= 215 && (r - g) >= 40 && (g - b) >= 12 && b <= 120) rust += 1;
        if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      }
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the sage-green stucco', green / px > 0.50, `${(100 * green / px).toFixed(1)}% green`);
  check('asset carries the white window frames', pale / px > 0.05, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the rust-red gate, frieze and skylight frames', rust / px > 0.02, `${(100 * rust / px).toFixed(1)}% rust`);
  check('asset carries blue-grey window glass', glass / px > 0.08, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark surround, frames and outlines', dark / px > 0.20, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.001, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-093 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
