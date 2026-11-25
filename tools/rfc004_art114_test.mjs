// RFC-004 ART-114 — 188 Keefer, Vancouver:
// OSM way 136962402.
//
// IDENTITY, proven against the way's own evidence
// before any master was trusted: the geometry's
// way 136962402 carries the name '188 Keefer';
// bounds 1200.94 x 1380.40 px, bounds centre
// (164415.3, 147069.0). The live OSM way (fetched
// on the hunt, saved in the lane scratch):
// building=yes, building:levels 6, name
// '188 Keefer', NO address tags; nodes lat
// 49.27902..49.27941, lon -123.10045..-123.09993
// (~37.5 x 43.1 m) — the south side of Keefer
// Street just east of Main.
//
// THE WAY IS ONE DEVELOPMENT: 188 Keefer Street
// (formerly 611 Main Street), Westbank, W.T.
// Leung Architects Inc., completed 2016
// (DE416573; rezoning approved 2013, the first
// application under the Rezoning Policy for
// Chinatown South; the CHAPC agenda 2013-05-14
// describes "a 17 storey mix-use commercial and
// residential building"; the UDP minutes
// 2013-03-13: "a 17-storey tower, visually
// preceded by a streetwall of 6-storeys along
// Main Street, which in turn steps down along
// Keefer Street"). 134 market condos + 22
// seniors rental units (City council memo
// 2018-06-22); strata EPS3444; marketing
// describes the site as a former casino.
// STOREY COUNTS DISCLOSED, not settled: the
// design record (UDP/CHAPC/developer) says 17,
// the council memo 16, a rental listing 14,
// strata marketing 21 — the portrait follows
// the design record's 17 (a 6-storey streetwall
// + 11 tower rows); OSM's levels=6 is the
// streetwall count only. HERITAGE NEGATIVE,
// stated plainly: NO CRHP entry exists for 188
// Keefer (the nearby Keefer Street listing,
// CRHP 2746, is 218 Keefer / Keefer Rooms — a
// different building, fenced off). Neighbours
// fenced off: Keefer Block, 189 Keefer (way
// 136962410, the NORTH side of Keefer), BLUESKY
// Chinatown, Chinatown Plaza, Keefer Rooms.
//
// PHOTOGRAPHIC EVIDENCE judged SEQUENTIALLY
// (the ART-105 hazard rule): the Commons
// photograph 'Keefer & Main 41537-Vancouver'
// depicts a brick TURRET building at the same
// intersection that is NOT 188 Keefer (proven
// against the listing photographs of 188 Keefer
// itself) — fenced off, grounds nothing. The
// facade evidence is the building's own MLS
// listing photographs (listing R3174611):
// the podium view from Main & Keefer looking
// SE (dark charcoal-brick streetwall of ~6
// storeys under a strict window grid, a BMO
// branch at grade — tenant dressing; the RED
// panel section stepping down east along
// Keefer; the white tower behind with its red
// accent strip; podium-roof trees); the
// entrance view (the residential entrance sits
// in the red glossy back-painted-glass
// section: bronze Chinese-lattice screen,
// double doors, glass canopy, carved stone
// sculptures flanking — a guardian figure and
// a carved disc; gold numerals '188' on the
// transom bar, native-crop verified); the
// aerial (white concrete tower, glass-railed
// balconies, vertical red accent strip on the
// east face, terraced rooftop gardens). The
// structural contractor (Quorum Group) agrees:
// "brick podium and precast concrete
// cornice... red back painted glazing panels
// on the lower portion along Keefer Street".
//
// ELEVATION DRAWN: the KEEFER (north, address)
// elevation, west end at the portrait's LEFT.
//
// SIGN AUDIT: the '188' address numerals ARE
// portrayed — permanent fabric, photograph-
// legible, verified glyph-by-glyph on native
// crops of the master AND of the finished
// asset (a plain-stroke '1', two two-loop
// '8's, gold serif on the dark transom bar
// over the double doors, placement following
// the photograph). Tenant signage is
// changeable dressing — the BMO branch
// fascia and the JUKE restaurant blade sign +
// awning are recorded, not transcribed. No
// other permanent lettering exists on this
// elevation.
//
// MASTERS (four generations, audited
// SEQUENTIALLY): master-a (1120x2240, sha256
// 0ec64fff...) ACCEPTED for the TOWER: 17
// dealt window rows, the red accent strip,
// podium tree terrace, exactly ONE lit window
// (second dealt row, warm amber core
// (237,200,156)). master-b (1760x1408, sha256
// a7fee33e...) ACCEPTED for the STREETWALL:
// the brick segment with its parapet and pale
// precast cornice, the red section stepping
// down at the seam with its terrace planters,
// the lattice-screen entrance with the '188'
// numerals glyph-verified, podium trees; its
// tower is weak (~7 rows) and unused above
// the seam. master-c (1120x2240, a091d668...)
// REJECTED: TWO lit windows. master-d
// (1920x1280, 14fcb2cb...) REJECTED: tower
// ~14-15 rows, streetwall too few, weakest
// overall. Dealt defects disclosed: master-a's
// tower is wide in frame (~79% of the
// streetwall width after the join vs ~60% in
// reality); master-b dealt the brick/red split
// at ~43/57 against the photograph's ~55/45;
// the seam is two-generation — master-b's
// tower base and podium trees show beneath
// master-a's terrace line inside the overlap
// band (its red strip continues master-a's).
//
// THE BUILD (native pixels only, zero
// resampling; scratch build.py): a PANEL JOIN
// with MASKED OVERLAP (the ART-111 family).
// Panel-T from master-a: crop 910x1055, six
// tower floor units deleted (17 dealt rows ->
// the documented 11 above the streetwall; the
// lit unit protected, its mask asserted
// unchanged), columns zone-grown 910 -> 990.
// Panel-S from master-b: crop 1399x932 from
// master row 440 (keeping the parapet +
// precast cornice the first crop at 640 had
// decapitated), a BRICK FLOOR-UNIT DUPLICATION
// (+127 rows over the brick segment only: the
// brick deals ground + 5 upper rows = the
// documented 6 storeys; the red segment keeps
// 4 and steps 127 rows lower), and a column
// drop 1399 -> 1255 with per-segment quotas
// (62 brick / 82 red) so the dealt brick/red
// proportion survives. The panels join at
// 1255x1561 through a 200-row masked overlap:
// panel-T's pixel wins wherever it is
// non-plum, so master-a's tower covers
// master-b's tower base while the cornice and
// seam planters show through its plum margins.
// Final plans: a global column plan 1255 ->
// 2402 and PER-ZONE row plans (tower zone 702
// -> 1287, streetwall zone 859 -> 1574) so the
// two zones grow at the same rate and the seam
// is not torn open; every source line is used
// at most twice in total, and the lit-window,
// red-strip, '188'-numeral and duplicated-unit
// lines are used exactly once in the final
// plan (the ART-046 rule). Panel-S's own plum
// (81,29,69) differs from the shipped plum
// (76,25,70) by L1 distance 10 — under the
// suite's dist>20 painted threshold, disclosed.
//
// THE LIT WINDOW: exactly one lit window
// ships — a tower window, warm amber. The
// tight box on its measured core fill
// (r >= 215, g 160..205, b 80..140, g-b >= 60)
// isolates 941 px on the asset: 938 inside the
// window (asset x 1344..1402, y 250..292) and
// exactly 3 px of '188' NUMERAL INK at
// (1723, 2584..2586) — the gold numerals share
// the lit window's amber colour family, so the
// invariant is scoped honestly (the ART-111
// precedent): box pixels outside the window
// must be exactly those 3, inside the numeral
// bbox. The mask is asserted EXACTLY through
// every plan by the build (941 pre- and
// post-plan).
//
// Mapping: joined content 1255x1561 -> asset
// 2402x2861 (exactly 2x the draw rect: bounds
// 1200.94 x 1380.40 px plus heightPx 50).
// Asset sha256 37dd40c6... (1,509,242 bytes),
// installed by the chunked-append writer with
// readback hash verify; the build is
// deterministic (a re-run reproduced the
// asset byte-for-byte).
//
// 316.4 m from the Main & Hastings anchor, the
// slice's ninety-fourth unbuilt entry; the
// next nearest unbuilt named building in the
// chain's order is Saint James Place (way
// 1356080984) at 317.1 m. (312 Main remains
// excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-114', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- 188 Keefer: registry, geometry, asset, placement ---
const ID = 136962402;
const src = byId.get(ID);
check('geometry carries way 136962402', Boolean(src));
check('way 136962402 is 188 Keefer', src && src.name === '188 Keefer', src ? src.name : 'missing');
check('buildingArtKey resolves the building to 188-keefer', buildingArtKey({ id: ID }) === '188-keefer');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', '188-keefer.png');
check('asset 188-keefer.png exists', existsSync(file));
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
  // precedent): the painted share rides against this
  // asset's own plum (76/25/70) at dist > 20; the
  // white share is the tower's pale concrete
  // (min > 120, saturation < 50); the red share is
  // the back-painted glass + accent strip (r > 150,
  // r-g > 80, r-b > 80); the dark share is the
  // charcoal brick + dark window glass (max 25..115,
  // saturation < 70). All floored below their
  // measured values on the shipped asset (measured:
  // 75.4% painted, 11.0% white, 10.2% red, 62.2%
  // dark). The lit checks use the tight box
  // calibrated to this window's measured core fill
  // (see the header), scoped per the ART-111
  // precedent: litInside counts the box inside the
  // shipped window's padded bbox; litNumeral counts
  // it inside the '188' numeral's padded bbox and
  // must be exactly 3; litStray counts it anywhere
  // else and must be zero.
  let painted = 0, white = 0, redShare = 0, dark = 0;
  let litInside = 0, litNumeral = 0, litStray = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (Math.abs(r - 76) + Math.abs(g - 25) + Math.abs(b - 70) > 20) painted += 1;
      if (mn > 120 && (mx - mn) < 50) white += 1;
      if (r > 150 && (r - g) > 80 && (r - b) > 80) redShare += 1;
      if (mx >= 25 && mx <= 115 && (mx - mn) < 70) dark += 1;
      const isLit = r >= 215 && g >= 160 && g <= 205 && b >= 80 && b <= 140 && (g - b) >= 60;
      if (isLit) {
        if (x >= 1328 && x <= 1418 && y >= 234 && y <= 308) litInside += 1;
        else if (x >= 1705 && x <= 1760 && y >= 2566 && y <= 2608) litNumeral += 1;
        else litStray += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the white concrete tower', white / px > 0.08, `${(100 * white / px).toFixed(1)}% white`);
  check('asset carries the red back-painted glass', redShare / px > 0.07, `${(100 * redShare / px).toFixed(1)}% red`);
  check('asset carries the charcoal brick and dark glass', dark / px > 0.55, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the one lit window', litInside > 0, `${litInside} lit px in the window`);
  check('lit-box pixels outside the window are exactly the 3 disclosed numeral-ink px', litNumeral === 3 && litStray === 0,
    `${litNumeral} in the numeral bbox, ${litStray} stray`);
}

console.log(`\nRFC004 ART-114 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
