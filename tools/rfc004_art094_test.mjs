// RFC-004 ART-094 — Chinese Cultural Centre - East
// Wing, 555 Columbia Street (OSM way 867181096):
// bespoke building art beyond WO-4's named eight. The
// slice's seventy-fourth entry: the audit below
// recomputes the dressed count from the shipped
// geometry (78 named polygons).
//
// Identity, proven before any master was trusted (the
// ART-021..093 discipline): the geometry's way
// 867181096 carries the name 'Chinese Cultural Centre
// - East Wing'; the live OSM way (fetched on the hunt,
// saved in the lane scratch) gives building:levels 3,
// start_date 1980, architect James K. M. Cheng,
// roof:colour #5f7b81, wikidata Q28224474, at lat
// 49.27962..49.27994, lon -123.10275..-123.10246. THE
// WING TRAP, NAMED AND SETTLED BY GEOGRAPHY: only two
// CCC polygons exist in the geometry -- this way and
// way 298855110 'Chinese Cultural Centre' (50 East
// Pender Street, lat 49.27989..49.28036, lon
// -123.10428..-123.10303). Both ways share the SAME
// wikidata item, so name and wikidata settle nothing;
// the coordinates settle it -- this way is the eastern
// building of the block, fronting Columbia Street, and
// the main way is the west/central block fronting
// Pender. Identity is then SEALED by the building's
// own sign panel, read glyph-by-glyph from a
// native-resolution crop of its photograph (below):
// the Chinese line (six characters: Zhonghua Wenhua
// Zhongxin), CHINESE CULTURAL CENTRE, EAST WING, and
// S. K. LEE ACADEMY with the academy's five Chinese
// characters (Li Shupei Shuyuan) -- the panel itself
// names this building the East Wing.
//
// THE PHOTOGRAPH: Wikimedia Commons 'Chinese Cultural
// Centre - Chinese Canadian Military Museum.jpg'
// (William Chen, 2016-12-24, 3872x2592, sha256
// d80af95d...), the image Wikipedia carries in its
// Museum section for 555 Columbia Street (the CCC
// Museum's address; the Chinese Canadian Military
// Museum Society occupies the second floor). Its
// content proves itself against the OSM record in
// every testable particular: three storeys as tagged;
// the double-eave green-glazed-tile hip roof with
// chiwen ridge ornaments (roof:colour #5f7b81 as
// tagged); the clerestory band of red-brown framed
// sashes alternating with dark lattice screens; the
// lower tile eave over a colonnade band of blank grey
// brick panels with cream tile borders between
// massive round concrete columns; the sign panel in
// the centre bay; and a ground floor of storefronts
// with dark red-brown frames and circular-lattice
// transoms behind the colonnade, the museum entrance
// in the centre bay under the panel (its door glass
// reads 555, the neighbouring shop's 559 -- door
// glass, not portrayed). THE CONTRAST PHOTOGRAPH,
// REJECTED FOR THIS WAY: the Flickr photograph
// '41552-Vancouver (36799644524).jpg' shows the PENDER
// facade of the MAIN building (way 298855110) -- a
// flat concrete parapet sign, red balcony railings,
// stone lions, no tile roof -- a different building,
// and nothing of it is drawn here.
//
// ATTRIBUTION -- A DISCLOSED CONFLICT, NOT SETTLED:
// OSM tags the way architect James K. M. Cheng,
// start_date 1980. The documentary record (Canadian
// Encyclopedia; Vancouver Heritage Foundation
// Chinatown Map Guide; the City of Vancouver Heritage
// Award winners list) records the complex built
// 1981-86 to Cheng's competition-winning design AND a
// Museum and Archives building added in 1998 to Joe
// Wai's Ming-inspired design (flared eaves, screened
// windows, tile roof) at this same 555 Columbia
// address, winner of a 1999 Heritage Award of
// Recognition for compatible new design; Wikipedia
// attributes the east wing's double-eave hip roof to
// Cheng's design, the Encyclopedia attributes the
// flared eaves and screened windows to Wai's 1998
// addition. The portrait grounds in the photographed
// facade and its own EAST WING sign and does not
// settle which campaign built the photographed
// fabric. HERITAGE: no Canadian Register entry
// ('Chinese Cultural' occurs 0 times in the full
// Vancouver CRHP list, grep-verified on the hunt);
// the building stands in the Chinatown Historic Area
// (HA-1), Vancouver's Chinatown designated a National
// Historic Site of Canada in 2011, the City's
// application naming the Chinese Cultural Centre
// (1981-96) and the Museum and Archives building
// (1998) among the district's significant cultural
// resources.
//
// THREE masters were generated and audited against
// the photograph. Master B was ACCEPTED (1280x1920,
// sha256 05e936e9...): the ONLY master whose sign
// panel is glyph-correct on EVERY line, verified
// character-by-character against the photograph's
// panel (all six characters of the Chinese line,
// CHINESE CULTURAL CENTRE, EAST WING, S. K. LEE
// ACADEMY and all five academy characters); the
// clerestory's alternation of pale sashes and lattice
// screens as photographed; the centre (museum)
// entrance the one lit unit. Master A was REJECTED:
// its third character is DA in place of WEN -- the
// building's own name misdrawn (Zhonghua DAhua
// Zhongxin). Master C was REJECTED: its clerestory is
// dealt as a near-uniform dark lattice band against
// the photograph's alternating pale sashes, its
// flanking panels are plain pale slabs without the
// photograph's grey brick, and its academy line was
// not glyph-verified at audit resolution.
//
// SIGN AUDIT: the centre panel's raised black
// lettering IS portrayed -- the Chinese line (six
// characters), CHINESE CULTURAL CENTRE, EAST WING,
// and S. K. LEE ACADEMY with the academy's five
// Chinese characters -- permanent facade lettering,
// legible in the building's own photograph and
// glyph-verified in the accepted master (the
// photograph governs; no character is invented or
// approximated). The ground-floor tenant signs (the
// travel agency and its neighbours) are changeable
// dressing and are never transcribed; the entrance
// door-glass numbers (555, and 559 on the
// neighbouring shop) are door glass, recorded here
// not transcribed (the ART-083 rule).
//
// Exactly one lit window ships: the centre (museum)
// entrance, its doors and circular-lattice transom
// lit. The lit unit is isolated on its strict
// measured band (median (219,154,95) on the master;
// the band r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105
// isolates 1,986 master pixels, ALL inside the
// entrance glass at content x 601..782, y 1403..1564)
// and asserted pre/post build by exact mask equality
// through the index maps (build.py).
//
// The portrait draws the Columbia (east, address)
// elevation in portrait composition (the footprint is
// long north-south, so the draw rect is tall); as
// photographed from Columbia Street looking west, the
// Pender (north) end stands at the portrait's RIGHT.
// Disclosed master defects (no correction applied):
// five bays are dealt against the photograph's seven,
// the facade full-bleed with its end bays and roof
// hips cropped at the frame edges; the clerestory
// sashes are dealt frosted-pale; small wall lights
// are dealt on the panel-band columns, which the
// photograph does not show; the panel band's flanking
// panels are dealt wider than the photograph's.
//
// Mapping: native pixels only, zero resampling -- the
// master's content box (1280x1680 by the painted-
// fraction rule; the master's plum-dark sky counts as
// painted under the rule, the near-black forecourt
// band below the building does not) is GROWN to the
// 1341x2396 asset (2x the draw rect: bounds 670.55 x
// 1147.76 px plus heightPx 50): columns 1280 -> 1341
// and rows 1680 -> 2396, both by block-proportional
// repeat of the lowest-detail lines within eight
// blocks (the ART-083 growth form); every source
// column and row appears at most twice. Asset sha256
// 41fa12a1... (1,501,364 bytes), installed by the
// chunked-append writer with readback hash verify.
//
// 274.6 m from the Main & Hastings anchor, the
// slice's seventy-fourth unbuilt entry; the next
// nearest unbuilt named building in the chain's
// order is Bodega Studios (way 136251330) at 276.3 m.
// (The nearer Merchants Bank polygon, way 299753768
// at 275.0 m, stands unbuilt; the chain's receipts
// passed it over without a recorded reason -- flagged
// on this lane's receipt, not resolved here. 312 Main
// remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-094', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Chinese Cultural Centre - East Wing: registry, geometry, asset, placement ---
const ID = 867181096;
const src = byId.get(ID);
check('geometry carries way 867181096', Boolean(src));
check('way 867181096 is Chinese Cultural Centre - East Wing', src && src.name === 'Chinese Cultural Centre - East Wing', src ? src.name : 'missing');
check('buildingArtKey resolves the building to chinese-cultural-centre-east-wing', buildingArtKey({ id: ID }) === 'chinese-cultural-centre-east-wing');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'chinese-cultural-centre-east-wing.png');
check('asset chinese-cultural-centre-east-wing.png exists', existsSync(file));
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
  // the roof share (the green-blue glazed tile of the
  // double-eave roof, OSM roof:colour #5f7b81), the
  // cream share (the tile borders of the panel band),
  // the grey share (the concrete columns and grey
  // brick panels), the glass share (the blue-grey
  // glazing and screens), the dark share (the surround,
  // frames and outlines), the red share (the red-brown
  // window and storefront frames) and the lit share on
  // the strict measured band this portrait's one lit
  // window uses (median (219,154,95) on the master; the
  // band r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105
  // isolates 1,986 master pixels, ALL inside the lit
  // entrance's glass). All floored below their measured
  // values on the shipped asset (measured: 67.6%
  // painted, 14.2% roof, 2.1% cream, 34.8% grey, 53.3%
  // dark, 20.6% glass, 1.1% red, 0.07% lit).
  let painted = 0, roof = 0, cream = 0, grey = 0, glass = 0, dark = 0, red = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the centre
        // (museum) entrance, mask-audited pre/post
        // build (build.py) at asset x 633..816,
        // y 2024..2192. Warm-lit pixels anywhere else
        // would be a second lit cell or a palette leak.
        if (x < 620 || x > 830 || y < 2010 || y > 2210) litOutside += 1;
      } else {
        if (g >= r + 15 && b >= r + 5 && s < 420) roof += 1;
        if (r > 185 && g > 170 && b > 140 && (r - b) >= 15) cream += 1;
        if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22 && s > 200 && s < 700) grey += 1;
        if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
        if (r > g && g >= b && (r - b) >= 45 && r < 210) red += 1;
      }
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the green-blue tile roofs', roof / px > 0.10, `${(100 * roof / px).toFixed(1)}% roof`);
  check('asset carries the cream tile borders', cream / px > 0.012, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the grey concrete and brick', grey / px > 0.28, `${(100 * grey / px).toFixed(1)}% grey`);
  check('asset carries blue-grey window glass', glass / px > 0.15, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the red-brown frames', red / px > 0.006, `${(100 * red / px).toFixed(1)}% red`);
  check('asset carries the dark surround, frames and outlines', dark / px > 0.45, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.0004, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-094 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
