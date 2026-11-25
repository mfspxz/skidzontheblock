// RFC-004 ART-111 — First United, 320 East
// Hastings Street, Vancouver: OSM way 297426484.
//
// IDENTITY, proven against the way's own evidence
// before any master was trusted: the geometry's
// way 297426484 carries the name 'First United';
// bounds 1256.17 x 1247.16 px, bounds centre
// (171707.16, 140730.74). The live OSM way (fetched
// on the hunt, saved in the lane scratch):
// addr:housenumber 320, addr:street East Hastings
// Street, building=residential, building:levels
// 11, name 'First United', website
// firstunited.ca/first-forward-redevelopment,
// entrance=main; nodes lat 49.2808187..49.2811688,
// lon -123.097322..-123.096781 — a roughly 40 m x
// 39 m hexagon-rectangle at the SE corner of East
// Hastings and Gore.
//
// THE WAY IS ONE BUILDING: the NEW First United
// building — completed June 2026, opened July 2026
// (the first meal was served from the new building
// on June 30, 2026). Eleven storeys, concrete
// frame, about 130 ft: floors 1-4 the First United
// community facility (low-barrier drop-in, dining
// hall, commercial kitchen, multipurpose rooms,
// day sleeping, sanctuary, administration), floors
// 5-11 the 103-105 units of social housing (35
// supportive, 68 rental prioritized for Indigenous
// peoples) operated by Lu'ma Native Housing
// Society; the residential entrance is 438 Gore
// Avenue. Design NSDA Architects with Arcadis;
// Indigenous design consultation by Dr. Patrick
// Stewart (Nisga'a) and Chief Ian Campbell
// (Squamish); development permit DP-2020-00721.
// Exterior art: Debra Sparrow's (Musqueam) woven
// brickwork pattern; Mack Paul's (Musqueam) art
// panels on the Hastings facade and at the Gore
// residential entrance; Ocean Hyland's
// (Tsleil-Waututh) laser-cut sunscreens on the
// western elevation; carved house posts at the
// entrance. NO neighbouring way carries part of
// this institution (the geometry's other
// United/First names are different buildings:
// United Rentals, United Rooms, First Rogers
// Block — fenced off).
//
// HERITAGE NEGATIVES, disclosed plainly: a church
// has stood on this corner since 1892; the 1965
// church (architect James Earl Dudley) was
// demolished from 2022. It was NOT on the
// Vancouver Heritage Register — the City Heritage
// Commission minutes of January 11, 2021 and the
// design rationale both state it — and NO Canadian
// Register entry exists for First United or 320
// East Hastings. The neighbourhood's Canada's
// Historic Places listing at 301 East Hastings is
// the SALVATION ARMY temple, a different building
// (fenced off). Every steep-gabled church
// photograph the hunt surfaced depicts the
// DEMOLISHED 1965 church (its carved FIRST UNITED
// CHURCH lettering and mural gable are gone) and
// grounded nothing.
//
// PHOTOGRAPHIC EVIDENCE (all judged SEQUENTIALLY,
// the ART-105 hazard rule): the June 2026
// completion photograph (churchforvancouver,
// 'Featured Image Broadview') from the NW corner
// looking SE — the primary facade evidence: the
// Gore face dark charcoal-grey, the Hastings face
// CREAM with rust-red horizontal spandrel bands
// and a regular dark window grid over a tall glass
// base, the rusty-brown woven lattice screen at
// the base, orange house posts at the entrance
// glass; First United's own July 2026 entrance
// photograph on Gore (corner entrance, sloped
// glass canopy on angled struts, wood door, dark
// bronze framing, woven lattice rising at the
// corner, dark sunscreen fins above); an October
// 2025 construction photograph from the same
// corner (the tower cladding complete: cream
// Hastings face with about five to six window
// columns, dark Gore face); the 2025 south-
// elevation rendering and the November 2020
// DP-era rendering (palette and design intent
// only — the as-built Hastings face carries the
// full window grid with rust spandrels, and the
// photograph governs). Exact tower bay counts are
// NOT provable from the surviving 380 px oblique
// photographs; the dealt counts are judgement.
//
// ELEVATION DRAWN: the HASTINGS (north, address)
// elevation, west end at the portrait's LEFT: the
// cream tower with rust-red spandrel bands over
// the tall glass base, the woven lattice screen
// at the west (corner) end of the base, the two
// house posts at the entrance, the rust-red
// accent column at the east edge, flat parapet.
//
// SIGN AUDIT: NO lettering is portrayed. No
// permanent tower lettering exists. Recorded, not
// transcribed: the entrance-glass '320 / FIRST
// UNITED' (door-glass text, the ART-083 rule);
// the demolished church's carved name stone and
// mural gable (gone with the 1965 building).
//
// PANELS: five generations, audited SEQUENTIALLY.
// The build is an ART-098 panel join of two
// ACCEPTED panels with disclosed deterministic
// remedies (build.py). Panel-w2 (west half,
// 1120x2240, sha256 32defa14...) ACCEPTED: cream
// tower, full-width rust-red spandrel bands, the
// glass art base with two carved house posts under
// a glass canopy, the sloping woven lattice screen
// at the left, exactly ONE lit window (pale amber
// (241,199,111), third window row); it dealt
// ELEVEN window rows for the documented nine
// tower floors. Panel-e2 (east half, 73fdd8a4...)
// ACCEPTED: cream tower, segmented rust-red
// spandrels, the full-height rust-red accent
// column at the right edge, glass art base, lit
// count ZERO in the tower; it dealt THIRTEEN
// window rows at a smaller floor pitch.
// REJECTED: panel-w1 (c637c728...: TWO lit windows
// and per-window spandrel tabs), panel-e1
// (82aa9814...: stepped parapet, mismatched
// window system), master-full1 (78775546...: one
// coherent landscape facade but only SEVEN dealt
// rows on a 1115-row content — row growth to the
// asset would be 2.30x, over the family 2x bound).
//
// THE REMEDIES, disclosed in full (native pixels
// only; integer translation + monotonic
// line-repeat maps; zero resampling): (1)
// ROW-BAND DELETIONS (the ART-104/108/109
// precedent) — panel-w2 loses dealt rows 6 and 9,
// panel-e2 loses dealt rows 3, 6, 9 and 12, each
// deletion one full window row plus the spandrel
// band below it, bringing both panels to the
// documented NINE tower window rows over the
// two-storey glass base (eleven storeys in all).
// (2) ZONE ALIGNMENT GROWTH — panel-e2's tower
// zone is grown 1249 -> 1308 rows (1.047x) and its
// base zone 331 -> 441 rows (1.332x) by
// line-repeat maps so the panels share one grade
// line, one base-top line and one parapet line.
// (3) STRIP WINDOWS cut at the towers' measured
// wall lines (panel-w2 tower x[168,951], panel-e2
// tower x[196,976]) so the towers ABUT at the seam
// as one slab: panel-w2 x[45,951], panel-e2
// x[196,983]; each panel dealt its glass base
// wider than its tower, and a full-content join
// would leave a plum slot splitting one building
// into two (the base's east 86 px of panel-w2 and
// west 64 px of panel-e2 fall outside the
// windows). Dealt join defects, disclosed: the
// two panels' spandrel systems differ (full-width
// bands west, segmented panels east — one
// building, two dealt dialects of the documented
// rust-red spandrel treatment); panel-e2's dealt
// red parapet cap stands slightly proud at the
// seam; its base frame line steps a few pixels
// at the seam.
//
// THE LIT WINDOW, and an honest scoping: exactly
// one lit WINDOW ships — panel-w2's third-row
// window, pale amber. This portrait's base is
// colourful ART GLAZING whose pale-amber panes
// share the window's exact colour family, so no
// colour band separates window from art glass
// asset-wide; the lit invariant is therefore
// scoped to the WINDOW FIELD (the tower zone
// above the base-top line, asset row 1917), where
// a tight box on the window's measured fill
// (r 232-250, g 190-210, b 98-122) isolates
// exactly one cluster (2,928 px on the joined
// content; panel-e2's tower contributes ZERO) and
// is asserted pre/post build by exact mask
// equality through the index maps (build.py;
// asset x 805..859, y 532..650). The base's
// tight-box panes are measured and checked
// present below (1,486 content px) — art glass,
// not windows, disclosed rather than hidden.
//
// Mapping: native pixels only, zero resampling —
// the joined content box (1695x1749) is GROWN on
// columns 1695 -> 2512 and on rows 1749 -> 2562 by
// block-proportional repeat of the lowest-detail
// lines within eight blocks (every source line at
// most twice; growth 1.482x / 1.465x). The asset
// is 2512x2562 (2x the draw rect: bounds 1256.17 x
// 1247.16 px plus heightPx 34). Asset sha256
// 0e819c45... (1,940,832 bytes), installed by the
// chunked-append writer with readback hash verify.
//
// 306.7 m from the Main & Hastings anchor, the
// slice's ninety-first unbuilt entry; the next
// nearest unbuilt named building in the chain's
// order is Cecilia House (way 297830100) at
// 308.8 m. (312 Main remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-111', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- First United: registry, geometry, asset, placement ---
const ID = 297426484;
const src = byId.get(ID);
check('geometry carries way 297426484', Boolean(src));
check('way 297426484 is First United', src && src.name === 'First United', src ? src.name : 'missing');
check('buildingArtKey resolves the building to first-united', buildingArtKey({ id: ID }) === 'first-united');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'first-united.png');
check('asset first-united.png exists', existsSync(file));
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
  // asset's own corner-median plum (83/38/78); the
  // cream share is the tower cladding (r>175, g>165,
  // b>140, r-b<90, low saturation); the rust-red
  // share is the spandrel bands and the east accent
  // column (r>110, r-g>45, g-b>5, b<140); the window
  // glass share is the dark blue-grey grid (b>r,
  // max<135, low saturation); the art-glass share is
  // the saturated colour in the base zone (asset
  // rows >= 1917, the build's measured base-top
  // line). All floored below their measured values
  // on the shipped asset (measured: 92.5% painted,
  // 28.1% cream, 14.9% rust-red, 27.6% window glass,
  // 36.3% of the base zone saturated art glass).
  // The lit checks use the tight box calibrated to
  // this window's measured fill (see the header):
  // litInside counts the box inside the shipped
  // window's padded bbox; litOutsideTower counts it
  // anywhere else in the tower zone (rows < 1917)
  // and must be zero; the base zone's box panes are
  // the disclosed art glazing, checked present, not
  // hidden.
  let painted = 0, cream = 0, red = 0, glass = 0, art = 0, basePx = 0;
  let litInside = 0, litOutsideTower = 0, baseAmber = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (Math.abs(r - 83) + Math.abs(g - 38) + Math.abs(b - 78) > 45) painted += 1;
      if (r > 175 && g > 165 && b > 140 && (r - b) < 90 && (mx - mn) < 70) cream += 1;
      if (r > 110 && (r - g) > 45 && (g - b) > 5 && b < 140) red += 1;
      if (b > r && mx < 135 && (mx - mn) < 70) glass += 1;
      if (y >= 1917) {
        basePx += 1;
        if ((mx - mn) > 80) art += 1;
      }
      const isLit = r >= 232 && r <= 250 && g >= 190 && g <= 210 && b >= 98 && b <= 122;
      if (isLit) {
        if (x >= 789 && x <= 875 && y >= 516 && y <= 666) litInside += 1;
        else if (y < 1917) litOutsideTower += 1;
        if (y >= 1917) baseAmber += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.85, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the cream tower cladding', cream / px > 0.20, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the rust-red spandrels and east accent column', red / px > 0.09, `${(100 * red / px).toFixed(1)}% rust-red`);
  check('asset carries the dark window grid', glass / px > 0.18, `${(100 * glass / px).toFixed(1)}% window glass`);
  check('asset base carries the colourful art glazing', art / basePx > 0.25, `${(100 * art / basePx).toFixed(1)}% of the base zone`);
  check('asset carries the one lit window', litInside > 0, `${litInside} lit px in the window`);
  check('lit pixels appear only inside the one lit window (tower zone)', litOutsideTower === 0, `${litOutsideTower} outside`);
  check('the base art glazing carries its disclosed amber panes (not windows)', baseAmber > 0, `${baseAmber} base panes`);
}

console.log(`\nRFC004 ART-111 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
