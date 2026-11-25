// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-fifth advance: Hotel Europe (OSM way
// 363651940, 43 Powell Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/hotel-europe.png.
//
// Verified against the shipped geometry (way
// 363651940 "Hotel Europe", 238.6 m from the Main x
// Hastings anchor), the OSM way itself read live
// (addr 43 Powell Street, building=hotel,
// building:levels 6, start_date 1909, architect
// "John Edmeston Parr;Thomas Arthur Fee",
// heritage:website to the Canadian Register, id
// 7960, wikidata Q5911472), the Canadian Register
// record for id 7960 read in full (a six-storey
// flatiron at 43 Powell, designed by Parr and Fee
// in 1908-09 for Angelo B. Calori, built by
// Hemphill Brothers with a Ferro-Concrete
// Construction Co. frame -- the first reinforced-
// concrete building in Canada and the earliest
// fireproof hotel in western Canada per the
// record -- designed for seven storeys, six built,
// restored and converted to affordable housing in
// 1983; character-defining elements include the
// sweeping massive sheet-metal cornice, plain
// brick walls pierced with ranks of windows, a
// tall ground floor with granite columns,
// anthemion capitals and sills, corbelled porches,
// wood double-hung sash above, crystal-cut leaded-
// glass lights at the ground floor and mosaic
// panels), and the photographic record (the
// Register's three photographs, the 2012 Xiao23
// Wikimedia Commons set, the 4608x3072 Hotel
// Europe 01/02 photographs, a 2025 photograph and
// a 1925x2948 Gastown portrait). This way is the
// 1908-09 flatiron itself, NOT the 1886 original
// next door (ART-061, Europe Hotel Annex, way
// 136251328); ART-061's receipt deliberately
// excluded this building's signs as another
// building's -- they belong to this portrait. The
// portrait draws the ALEXANDER STREET (south)
// elevation, not the Powell (address) elevation,
// because the building's only permanent lettering
// stands at the entrance on Alexander and the
// Powell facade carries no lettering at all
// (audited across all photographs; the ART-067
// precedent: the evidence-grounded elevation over
// the address elevation, disclosed). Oriented by
// the series' map-orientation rule (the direction
// clockwise from the facade's outward normal at
// the portrait's right -- south-facing here, so
// the apex (west) end stands at the portrait's
// right and the annex (east) end at its left; the
// entrance stands some 40 percent from the
// portrait's left, measured from the Alexander
// photograph at photograph precision): six
// storeys of buff-brown brick pierced with ranks
// of flat-headed wood sash under the sweeping
// dentilled sheet-metal cornice that curves
// around the apex, a curved three-light corner
// bay stack at the portrait's right end on all
// five upper floors, and a tall ground floor
// between granite columns with anthemion capitals
// over mosaic panels, its entrance bay beneath
// the second floor's black iron balcony. Sign
// audit: (a) ANGELO CALORI. 1908-9 carved in the
// stone lintel above the entrance's black double
// doors, in ONE documented line of 19 glyphs --
// the Register photograph 26839 shows it straight-
// on and two independent 2025/26 eyewitness photo
// descriptions confirm the reading (one gives the
// period, one a comma; ART-061 recorded it as
// "ANGELO CALORI. 1908-9"); (b) HOTEL EUROPE in
// gold lettering on the transom glass above the
// doors, with the small gold number 43 between
// transom and doors (two eyewitness descriptions,
// and the gold "...UROPE" legible in this lane's
// own crop of the Alexander photograph; the 43 is
// the building's own civic number on its own
// entrance, portrayed with the distinction from
// ART-061's excluded tenant shop numbers
// disclosed). NOT transcribed: the Kimprints
// storefront, the "MORE STORES" fascia, the
// IMPRINTS poster and all tenant signage. Master2
// was rejected (arched window heads -- the
// annex's language, not this building's flat
// sash -- a balcony on the wrong (fourth) floor,
// the corner drawn as a pale stone turret, the
// one-bay stone lintel stretched into a full-
// width frieze, and the entrance misplaced at
// some 17 percent). Master1 was accepted with
// disclosed defects: its stone lettering is
// glyph-exact (verified letter by letter on
// native crops) but set on TWO lines against the
// documented single line -- a disclosed deviation,
// kept because the master that held the line
// broke worse facts; the gold HOTEL EUROPE and
// the 43 are exact; it invents Juliet balconies
// at the third and fourth floors' left bays, and
// its apex-terrace railing at the second floor
// spans wider than the documented corner-only
// terrace; and it lit FIVE windows on the fourth
// upper floor, corrected under the ART-068
// precedent before compositing: the centre pair
// is kept; the single at master x 335 is replaced
// with donor bay 190 (patch 149x188 = 28,012 px)
// and the right pair (1369, 1439) with the donor
// pair (1182, 1255) as ONE combined paste
// (219x202 = 44,238 px; combined because the
// patch width exceeds the 70 px pair pitch, so
// member pastes eat each other); the halos' soft
// skirts outran the amber bboxes, so three
// plain-brick fringe strips (15,960 px, the
// ART-074 expansion move) from the one clean
// fourth-floor brick gap (between bays 1072 and
// 1182, interior x 1103-1155; no lit halo reaches
// it) cover the seam plume east of the 335 paste
// and the warm crescent on the brick pier east of
// the pair -- a first fringe donor taken from the
// facade's west edge was rejected in-build (at
// that height the span carries the black
// surround, the facade's edge strip and bay
// 190's frame, and it printed a black bar on the
// pier; the tiled gap strips replaced it), and
// two faint frame-shadow seams from the donor gap
// stand on the pier, disclosed. Total correction
// 88,210 px pasted; the window-cell grid asserts
// exactly two lit cells before and after
// compositing (kept pair amber shares 0.63 in the
// master, 0.56 and 0.55 in the shipped asset).
// Build: native pixels only, zero resampling --
// the content box (master (76, 46) to (1781,
// 1334), 1705x1288) grows to 2982x1291 by
// block-proportional column repeat over fifteen
// measured window-centred segments and
// block-proportional row repeat over seven floor
// blocks; 172 letter-ink columns (frame x 464-663:
// the stone glyphs and the gold text) are
// protected at exactly one copy, the lettering
// segments could not absorb their proportional
// share without doubling glyphs, so 106 repeats
// spilled to a global lowest-detail pool,
// disclosed; every painted source row and column
// is used at most twice, asserted; the frame is
// the building edge to edge, so no black surround
// padding is carried (contrast the ART-067 form).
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
// Receipt: receipts/RFC004-ART-075.md.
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

// --- Hotel Europe: registry, geometry, asset, placement ---
const ID = 363651940;
const src = byId.get(ID);
check('geometry carries way 363651940', Boolean(src));
check('way 363651940 is Hotel Europe', src && src.name === 'Hotel Europe', src ? src.name : 'missing');
check('buildingArtKey resolves the building to hotel-europe', buildingArtKey({ id: ID }) === 'hotel-europe');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'hotel-europe.png');
check('asset hotel-europe.png exists', existsSync(file));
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
  // A painted building in a tight edge-to-edge frame (this
  // build carries no black surround padding): the documented
  // palette is present. The palette floors are RECALIBRATED
  // for this portrait (the ART-034+ precedent): the
  // documented palette is the buff-brown brick (its measured
  // tone is a warm buff, so the brick mask is recalibrated
  // to r>90 with r-g>25 over sums 200-560), the dark
  // blue-grey glass of the unlit windows and storefronts,
  // the dark of the outlines, recesses and shadowed brick,
  // and the amber of the two lit windows -- the sanity rides
  // on the painted share, the brick share, the glass share,
  // the dark share and the lit share, all floored below
  // their measured values on the shipped asset (measured:
  // 79.4% painted, 34.1% brick, 25.7% glass, 23.4% dark,
  // 0.43% lit).
  let painted = 0, glass = 0, dark = 0, brick = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 90 && (r - g) > 25 && s > 200 && s < 560) brick += 1;
    if (b >= g && g >= r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building in a tight frame (no surround padding carried)', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the buff-brown brick', brick / px > 0.30, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.22, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark outlines and recesses', dark / px > 0.20, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.002, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-075 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
