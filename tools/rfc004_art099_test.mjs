// RFC-004 ART-099 -- North Star Hotel, 5 West
// Hastings Street (OSM way 299753771): bespoke
// building art beyond WO-4's named eight. The
// slice's seventy-ninth entry: the audit below
// recomputes the dressed count from the shipped
// geometry (83 named polygons).
//
// Identity, proven before any master was trusted
// (the ART-021..098 discipline): the geometry's
// way 299753771 carries the name 'North Star
// Hotel'; bounds 439.09 x 804.32 px, bounds centre
// (153434.58, 137817.72). The live OSM way (own
// /full fetch on the hunt) gives 5 West Hastings
// Street, building=hotel, building:levels 4,
// building:material brick, building:colour red,
// building:architecture Victorian Italianate,
// roof:colour #696A6F, wikidata Q17017015, and a
// heritage:website link to Canadian Register id
// 8616; its nodes span lat 49.28170..49.28192,
// lon -123.10502..-123.10483. Canadian Register
// id 8616 was read in full: '5 West Hastings
// Street', formally recognized 2003/01/14
// (Heritage Designation, Vancouver Charter
// s.593), listed 2008/01/24, identifier DhRs-505;
// other name(s) n/a; construction date NOT
// stated; architect/builder n/a. A four-storey
// red brick Victorian Italianate commercial
// building at the southern edge of Gastown, built
// for mixed use. Character-defining elements:
// rectangular form and massing, built to property
// line; ornamental brickwork; four arched,
// vertically-coupled recessed double-hung windows;
// rusticated stone stringcourse and sills;
// stepped brick dentil below cornice level;
// semi-circular arches over fourth-storey
// double-hung sash windows; moulded brickwork
// under rusticated stone string course; main
// floor storefront. Wikipedia was read in full:
// completed at an unidentified date between the
// 1890s and 1904; possibly designed by George
// William Grant (stated only as 'may have been'
// -- attributed, not proven); in 1913 called
// 'Drexel Rooms', a name kept until the 1980s,
// then renamed North Star Hotel / North Star
// Rooms (SRO); closed 1999 after repeated code
// violations; squatted by the Anti-Poverty
// Committee 2006-10-22 to 2006-10-24; 2014
// Solterra renovation application; 2015 city
// $50,000 facade grant. City council report
// RTS 10722 (2014-12-16): the building as 'the
// Canadian North Star', owner Five West Holdings
// Ltd., parcel the East 26 Feet of Lot 16, Block
// 3, Old Granville Townsite Plan 168; 31 SRA
// rooms on floors 2-4; closed 1999 and deemed
// unsafe; rear wall completely removed at that
// date; a City FOI release records the 30-year
// housing agreement effective 2016-12-16.
// NAME TRAPS AVOIDED: the geometry's 'North Star
// Hotel' is the building's LATEST name
// (post-1980s), not its original -- for most of
// its life (1913 to the 1980s) it was the Drexel
// Rooms, and the Register lists it by address
// with no other name; a Wikipedia mirror's
// '8 West Hastings Street' contradicts OSM, the
// Register, Wikipedia and the City (all say 5)
// and is rejected. DISCLOSED CONFLICT: the
// Register's text places the semi-circular
// arches over FOURTH-storey windows; the
// building's own photographs show the arched row
// on the THIRD storey (second from the top) with
// rectangular windows on the fourth -- the
// portrait follows the photographs, and the
// tension stands disclosed here.
//
// THE PHOTOGRAPHS: the facade grounds in the
// Wikimedia Commons photograph '5 West
// Hastings.jpg' (2448x3264, sha256 a1438408...,
// geosearch + title at the way's own
// coordinates). Judged against the proof, it
// agrees in every testable particular: four
// storeys; red brick; stepped dentil course
// under a red-painted cornice band; fourth floor
// of rectangular double-hung windows; a stone
// string band; third floor of four round-arched
// double-hung windows whose arches carry
// decorative stepped/notched brick rings, with
// rusticated stone sills and a recessed
// rectangular stone panel below each window;
// second floor of rectangular double-hung
// windows with rusticated stone sills; a dark
// modern ground-floor storefront whose recessed
// entrance door at the east end is marked
// '5 W.'. Corroborating: Commons 'North Star
// Squat.png' (500x667, sha256 0e65285e...), the
// image Wikipedia carries for this building --
// the same facade in 2006 under protest banners.
// TRAP AVOIDED: Commons '7 West Hastings
// Vancouver.jpg' depicts the WEST NEIGHBOUR -- a
// different building with a green metal cornice
// and crest, triple windows and a green
// storefront carrying its own hotel sign; it
// stands at the left of the '5 West Hastings'
// frame and was rejected as evidence for this
// way. The pale stone building at that frame's
// right is the Merchants Bank (ART-095).
// ELEVATION DRAWN: the Hastings (north, address)
// elevation, as photographed from West Hastings;
// the recessed entrance door stands at the
// portrait's RIGHT, the end toward Carrall
// Street as photographed.
//
// SIGN AUDIT: NO lettering is portrayed --
// neither photograph shows any permanent facade
// lettering on this building: no parapet sign,
// no fascia name in 2006 or 2022. Recorded, not
// transcribed: the '5 W.' door mark (door/address
// class, the ART-083 rule); the '101-5W' text on
// the storefront grille, the Colliers 'For
// Lease' signage, and the 2006 protest banners
// ('HOMES NOW', 'NORTH STAR SQUAT') -- all
// changeable dressing.
//
// THREE masters were generated and audited
// against the photographs. Master A was ACCEPTED
// (1280x1920, sha256 05fab31a...): four storeys,
// four bays; red cornice band over a stepped
// brick dentil course; fourth floor rectangular;
// pale stone string band; third floor four
// round-arched windows with notched brick arch
// rings, stone sills and stone panels below;
// second floor rectangular with exactly one lit
// window (second from left, warm amber; the
// strict band below isolates 10,050 pixels, ALL
// inside that window); ground floor three blank
// dark panels + recessed door at the right; no
// lettering, no neighbours, no trees. Master B
// was REJECTED on measure (1120x2240, sha256
// fdd9ed44...): its painted-rule content box
// measures 760x1748 -- the content height
// exceeds the 1677 px asset height, breaking
// the <=2x growth bound; its one lit window
// isolates 4,701 pixels. Master C was REJECTED
// (1344x1792, sha256 fae8c142...; content
// 804x1467, within the bound; one lit window,
// 16,162 px): its arched windows are dealt
// over-tall with triple-division sashes against
// the photograph's double-hung form, and its
// dentil is dealt as a corbel table of separate
// teeth against the Register's stepped brick
// dentil. Disclosed master-A defects (no
// correction applied): the string course is
// dealt as a full-width pale stone band between
// the fourth and third floors, where the
// photograph carries the stone principally as
// sills and the third-floor panels with a red
// band above the arches; the second-floor
// windows are dealt pale stone lintel caps the
// photograph does not show; the brick is dealt a
// uniform red-orange against the photograph's
// deeper red-brown; the ground floor is dealt
// as three blank panels and a door where the
// photographed fit-out has a grille-fronted shop
// and a boarded panel (the fit-out is changeable
// dressing and is dealt plainly).
//
// Exactly one lit window ships: the second
// floor's second window from the left. The lit
// unit is isolated on its strict measured band
// (the band r>=200, r-g>=52, g-b>=35, b<=112,
// r-b>=105 isolates 10,050 pixels on the master
// content, ALL inside the window's glass at
// content x 274..348, y 910..1062) and asserted
// pre/post build by exact mask equality through
// the index maps (build.py; 10,050 pixels as
// shipped -- no lit line was among the repeated
// lowest-detail lines).
//
// Mapping: native pixels only, zero resampling
// -- the master's content box (800x1509, by the
// painted-fraction rule at 0.02 with 'painted'
// as colour distance > 45 from the master's
// four-corner-median background (94, 43, 99)) is
// GROWN on columns 800 -> 878 and on rows
// 1509 -> 1677 by block-proportional repeat of
// the lowest-detail lines within eight blocks
// (every source line at most twice). The asset
// is 878x1677 (2x the draw rect: bounds
// 439.09 x 804.32 px plus heightPx 34). Asset
// sha256 0c3bff72... (370,539 bytes), installed
// by the chunked-append writer with readback
// hash verify.
//
// 286.8 m from the Main & Hastings anchor, the
// slice's seventy-ninth unbuilt entry; the next
// nearest unbuilt named building in the chain's
// order is Byrnes Block addition (way 136251341)
// at 289.5 m. (312 Main remains excluded under
// WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-099', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- North Star Hotel: registry, geometry, asset, placement ---
const ID = 299753771;
const src = byId.get(ID);
check('geometry carries way 299753771', Boolean(src));
check('way 299753771 is North Star Hotel', src && src.name === 'North Star Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to north-star-hotel', buildingArtKey({ id: ID }) === 'north-star-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'north-star-hotel.png');
check('asset north-star-hotel.png exists', existsSync(file));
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
  // precedent): the sanity rides on the painted share
  // (colour distance > 45 from the master's plum
  // background (94, 43, 99) -- the build's own rule),
  // the brick share (the red brick of the facade),
  // the stone share (the pale string band, panels,
  // sills and lintel caps), the glass share (the dark
  // blue-grey glazing), the dark share (the charcoal
  // storefront, window glass, frames and outlines),
  // and the lit share on the strict measured band
  // this portrait's one lit window uses (the band
  // r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105
  // isolates 10,050 pixels on the master content,
  // ALL inside the second floor's second window;
  // no lit line was repeated by the growth, so the
  // shipped count is also 10,050). All floored below
  // their measured values on the shipped asset
  // (measured: 97.8% painted, 48.5% brick, 4.2%
  // stone, 18.8% glass, 43.4% dark, 0.68% lit).
  let painted = 0, brick = 0, stone = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (Math.abs(r - 94) + Math.abs(g - 43) + Math.abs(b - 99) > 45) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the second
        // floor's second window from the left,
        // mask-audited pre/post build (build.py) at
        // asset x 303..377, y 1015..1167. Warm-lit
        // pixels anywhere else would be a second lit
        // cell or a palette leak.
        if (x < 279 || x > 401 || y < 991 || y > 1191) litOutside += 1;
      }
      if (r > g && g >= b && (r - b) >= 40) brick += 1;
      if (Math.abs(r - g) <= 25 && Math.abs(g - b) <= 25 && s >= 330 && s <= 730) stone += 1;
      if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.90, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red brick of the facade', brick / px > 0.40, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale stone of the string band, panels and sills', stone / px > 0.03, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries blue-grey window glass', glass / px > 0.15, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark storefront, glass and outlines', dark / px > 0.35, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.004, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-099 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
