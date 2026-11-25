// RFC-004 ART-113 — Burns Block, 18 West
// Hastings Street, Vancouver: OSM way 264402765.
//
// IDENTITY, proven against the way's own evidence
// before any master was trusted: the geometry's
// way 264402765 carries the name 'Burns Block';
// bounds 650.85 x 734.88 px, bounds centre
// (152834.1, 139251.4). The live OSM way (fetched
// on the hunt, saved in the lane scratch):
// addr:housenumber 18, addr:street West Hastings
// Street, building=residential, building:levels
// 6, start_date 1910, name:etymology Patrick
// Burns, heritage:website = Canadian Register id
// 8618; nodes lat 49.28131..49.28151, lon
// -123.10532..-123.10504 — the north side of West
// Hastings between Carrall and Abbott.
//
// THE WAY IS ONE BUILDING: the six-storey white
// glazed-brick Edwardian commercial block built
// 1909-10 for Patrick Burns of P. Burns & Company
// (CRHP id 8618, read in full: formally
// recognized 2003/01/14; head office + retail for
// P. Burns & Co., moved from 37 W Cordova;
// offices for physicians, real estate agents,
// contractors, a tailor, the Canadian Northern
// Railway; character-defining: symmetrical
// design, glazed brick, massive classically-
// inspired sheet metal cornice, stone trim,
// main-floor storefront with brick pilasters).
//
// THE NAME TRAP, settled from the registers (the
// ART-092 case): the way's wikidata tag
// Q107125481 is a DIFFERENT Burns Block — 342
// Water Street, DhRs-252, built 1899, at
// 49.284347,-123.109915 (the other Patrick Burns
// building). Facade facts and CRHP 8618, not the
// tag, settle identity; the Water Street building
// is fenced off, as are the Dominion Building
// and the modern slab immediately east in the
// photograph. DATES disclosed, not settled: the
// Register, VHF Site Finder and OSM say 1909-10;
// the 2021 BC Housing release says 1908-09 — the
// portrait follows the Register. NO original
// architect is named in any source (the 2011
// rehabilitation into 30 micro-lofts was Bruce
// Carscadden Architect for Reliance — renovation
// only). Later life: SRO closed March 2006 on
// Fire By-law violations; HRA rehabilitation
// 2011 (DE 411818, facade grant $50,000);
// purchased by the Province in 2021 and operated
// by Atira Women's Resource Society as supportive
// housing for women; municipally designated,
// 'B' listed.
//
// PHOTOGRAPHIC EVIDENCE judged SEQUENTIALLY (the
// ART-105 hazard rule): the building's own
// Commons photograph '18 West Hastings
// Vancouver.jpg' (Mpeel, 2022-05-15, 3024x4032,
// full-file sha256 cab82ff9...) is the primary
// facade evidence — five upper floors of FOUR
// wide dark-framed windows each (a three-pane
// transom over one large pane), white/cream
// glazed brick, massive dark dentilled cornice,
// dark storefront band, barred glazed storefront
// between white brick pilasters, and the entrance
// at the EAST (right) end carrying large white
// serif numerals '18' on the dark transom panel
// (native crop verified). The CRHP 'front facade'
// thumbnail agrees. No gated source grounds
// anything.
//
// ELEVATION DRAWN: the HASTINGS (south, address)
// elevation, west end at the portrait's LEFT.
//
// SIGN AUDIT: the '18' address numerals ARE
// portrayed — permanent fabric, photograph-
// legible, verified glyph-by-glyph on native
// crops of the master AND of the finished asset
// (serifed '1', two-loop '8'; the '8' waist is
// dealt chunky, disclosed). Placement follows
// the photograph: over the entrance at the east
// end. The notice boards flanking the numerals
// are changeable dressing — recorded, not
// transcribed. No other lettering exists on
// this elevation.
//
// MASTERS (two generations, audited
// SEQUENTIALLY): master-a (1344x1792, sha256
// 9b5fd57f...) ACCEPTED: six storeys, four bays
// x five upper rows, three-pane transoms, white
// glazed brick, dentilled cornice and storefront
// band, barred storefronts, entrance at RIGHT
// with the '18' panel glyph-verified, exactly
// ONE lit window (third upper row, third bay,
// pale amber core (206,149,109)) — dealt defects
// disclosed: a warm halo on the brick around the
// lit window and a warm gradient in the window
// above (the tight box isolates the pane's
// bright core with zero strays), faint vertical
// seams between the bays, the entrance dealt as
// a plain dark door. master-b (1120x2240,
// 644acb05...) REJECTED: storefront dealt as
// gridded glass blocks against the photograph's
// barred storefront, facade over-tall, '18'
// panel undersized.
//
// THE BUILD (native pixels only, zero
// resampling; scratch build.py): the content box
// 1170x1568 (corner-median plum (64,35,74)) is
// carried to the asset 1302x1522 (2x the draw
// rect: bounds 650.85 x 734.88 px plus heightPx
// 26) by (1) a COLUMN REPEAT PLAN: +132 lowest-
// detail unprotected columns repeated once (each
// source column at most twice); numeral-ink and
// lit columns protected at exactly once (the
// ART-046 rule). (2) a ROW DROP PLAN: -46
// lowest-detail unprotected rows dropped;
// numeral-ink and lit rows protected, never
// dropped.
//
// THE LIT WINDOW: exactly one lit window ships —
// the third-upper-row, third-bay window, pale
// amber. The tight box on its measured core fill
// (r >= 200, g >= 140, b <= 150, g-b >= 75,
// r-b >= 110) isolates exactly 2,292 px on the
// content with ZERO strays (the brick halo fails
// the joint box outside the pane) and is asserted
// pre/post build by exact mask equality through
// both plans (asset x 737..818, y 654..723).
//
// Mapping: content 1170x1568 -> asset 1302x1522
// by the repeat/drop plans above (columns 1.113x
// by repeat, rows 0.971x by deletion; every kept
// source line used at most twice, native pixels
// only). Asset sha256 5fde821a... (1,401,999
// bytes), installed by the chunked-append writer
// with readback hash verify.
//
// 312.0 m from the Main & Hastings anchor, the
// slice's ninety-third unbuilt entry; the next
// nearest unbuilt named building in the chain's
// order is 188 Keefer (way 136962402) at 316.4 m.
// (312 Main remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-113', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Burns Block: registry, geometry, asset, placement ---
const ID = 264402765;
const src = byId.get(ID);
check('geometry carries way 264402765', Boolean(src));
check('way 264402765 is Burns Block', src && src.name === 'Burns Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to burns-block', buildingArtKey({ id: ID }) === 'burns-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'burns-block.png');
check('asset burns-block.png exists', existsSync(file));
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
  // asset's own corner-median plum (64/35/74) at
  // dist > 20 (the dark blue-grey glass sits within
  // dist 45 of the plum, so the ART-112 threshold
  // would undercount it); the white-brick share is
  // the pale blue-white glazed brick (min > 120,
  // saturation < 50, b >= r); the glass share is the
  // dark blue-grey panes and panels (max 25..115,
  // b >= r, saturation < 70); the dark-trim share is
  // the near-black cornice, storefront band and door
  // (max < 48). All floored below their measured
  // values on the shipped asset (measured: 81.1%
  // painted, 25.4% white brick, 48.6% glass, 27.7%
  // dark trim). The lit checks use the tight box
  // calibrated to this window's measured core fill
  // (see the header): litInside counts the box inside
  // the shipped window's padded bbox; litOutside
  // counts it anywhere else in the asset and must
  // be zero.
  let painted = 0, brick = 0, glass = 0, trim = 0;
  let litInside = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (Math.abs(r - 64) + Math.abs(g - 35) + Math.abs(b - 74) > 20) painted += 1;
      if (mn > 120 && (mx - mn) < 50 && b >= r) brick += 1;
      if (mx >= 25 && mx <= 115 && b >= r && (mx - mn) < 70) glass += 1;
      if (mx < 48) trim += 1;
      const isLit = r >= 200 && g >= 140 && b <= 150 && (g - b) >= 75 && (r - b) >= 110;
      if (isLit) {
        if (x >= 721 && x <= 834 && y >= 638 && y <= 739) litInside += 1;
        else litOutside += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the white glazed brick', brick / px > 0.20, `${(100 * brick / px).toFixed(1)}% white brick`);
  check('asset carries the dark blue-grey window glass', glass / px > 0.40, `${(100 * glass / px).toFixed(1)}% window glass`);
  check('asset carries the dark cornice and storefront trim', trim / px > 0.20, `${(100 * trim / px).toFixed(1)}% dark trim`);
  check('asset carries the one lit window', litInside > 0, `${litInside} lit px in the window`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-113 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
