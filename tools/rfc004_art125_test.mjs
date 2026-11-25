// RFC-004 ART-125 — Chinatown Plaza
// (way 136962423), 180 Keefer Street. Live OSM way
// 136962423: building=retail, building:levels=4,
// material=brick, shop=mall, roof:colour #95928d,
// address city/province only — NO wikidata or heritage
// tags (nothing to distrust, nothing to lean on — the
// ART-118/119/121/123 case). ONE COMPLEX — not one
// facade: two building:part ways inside it, the
// parkade (1364594931, building:part=parking,
// levels=4, the west ~77 m) and the retail block
// (1364594933, building:part=retail, levels=3, the
// east ~31 m); the complex fills the south side of
// Keefer's 100-block from Columbia toward Main, with
// 188 Keefer (ART-114) and BLUESKY Chinatown between
// it and Main, both fenced off. NO REGISTER ENTRY
// EXISTS, stated plainly: no CRHP listing for this
// building (the CRHP search hit is 218 Keefer Street,
// CRHP 2746, Keefer Rooms — a different building),
// not on the Vancouver Heritage Register; it stands
// inside the Chinatown Historic District (HA-1).
// City-owned; opened fall 1995 (SFU's bilingual
// Chinatown history; Global News 2025-05-09; a City
// hazmat survey records 'constructed in 1995');
// architect Joe Y. Wai (Centre A biography: architect
// of 'the Chinatown Parkade and Plaza'); contents:
// retail concourse, street-level shops, offices,
// health care, the 1,000-seat Floata Seafood
// Restaurant, parkade 950 spaces (SFU). DATE
// DISCLOSED, not settled: AIBC credits 'Chinatown
// Plaza Parkade (2002)' vs 1995 everywhere else —
// the portrait follows 1995. STOREYS DISCLOSED, not
// settled: OSM way levels=4, parking part 4, retail
// part 3 vs Global News text calling it a
// 'seven-storey parkade' — the portrait follows OSM
// and the photographs (parkade = ground + 3 open
// decks + rooftop parking; retail = 3 levels), and
// Global's own aerial photograph contradicts its
// text. Unit counts as reported, different scopes:
// 27 strata retail units incl. Floata + parkade (BC
// Assessment via Global) vs 22 ground-floor retail
// units (Global). Portrait: the NORTH (Keefer
// Street, address) elevation, west at LEFT, grounded
// in the building's own photographs (downloads
// hash-verified in scratch, judged SEQUENTIALLY with
// native PIL crops — the ART-105 rule): Commons
// 'Vancouver Chinatown 21.JPG' (Keefer & Columbia
// looking east — GROUNDS the Keefer facade), the
// Global News aerial still (south elevation + roof,
// corroborates the levels), the 'Chinatown Night
// Market' photograph (the retail block's Keefer face
// and the brick clock tower at the west end), the
// Commons interior photograph (concourse only,
// grounds nothing on the facade). Fenced off: the
// ART-114 trap photograph 'Keefer & Main' (the turret
// building is 188 Keefer; the balcony building at
// frame right is east of Main), 'Vancouver Chinatown
// 41513' and '41543' (International Village / CIBC).
// SIGN AUDIT: NO lettering is portrayed. The
// vertical blade sign at the west end carries a
// glyph-verified header (gold on burgundy, modern
// left-to-right order, verified on a native crop)
// over stacked yellow discs, with a burgundy script
// band at its base — a PROJECTING BLADE SIGN is
// dressing (the ART-122 rule), dealt as a PLAIN
// PANEL (stacked yellow discs + plain burgundy
// bands, no glyphs) per the ART-118 precedent. The
// red entrance awning's lettering (glyph-verified on
// a native crop) and all tenant signage are dressing,
// recorded not transcribed. The diamond medallion is
// a decorative device with NO glyphs, dealt as a
// plain panel (gold patterned frame, pale blue
// centre). The clock face is a device, dealt plain.
// Build: six generated panels (1920x1280) joined by
// integer translation only into a 3380x2699 master
// (2 cols x 3 rows; the west-bottom panel's crop
// drops its lower sign discs so the facade carries
// ONE sign; the east column's dealt fabric is 51
// rows shorter and the difference is background rows
// at its base); per-panel background flattening to
// family plum (724,354 px, tight + flat-core counts
// asserted unchanged); interior plum pockets
// measured at 282,308 px in 5,703 components and
// classified dealt silhouette/background and
// see-through texture (railings, lattice) — the
// ART-120 leak class (plum streaks inside solid band
// courses) measured ZERO, correction 0 px; a
// disclosed targeted correction recoloured SIX
// medallion-frame gold pixels that fell inside the
// lit pane's flat-core box to (234,192,74), a gold
// sampled from the frame itself; uniform-stride
// growth to exactly 2x the draw rect (6759x5391),
// every source line used at most twice; the built
// asset passed visual audit (the ART-119 rule).
// Exactly one lit window ships (retail upper band).
// The lit invariant is honestly scoped (the
// ART-111/114/116/118/122/123/124 precedent): this
// building's tan stucco and yellow tiles are
// amber-family — the family tight box counts
// 1,564,262 px on the asset (the stucco, the tiles
// and the lit pane, disclosed); the calibrated
// FLAT-CORE box (r>=246, g 182..202, b 78..112,
// r-b>=140, r-g>=52 — calibrated to the lit pane's
// measured flat fill (253,192,94) against the
// stucco (196,130,71)/(236,165,84) and the sign
// discs' (247,214,66)) isolates the lit pane
// exactly: 44,056 px, one component, field
// x 5381..5622, y 745..983, zero strays. The audit
// invariant counts 353 named polygons with exactly
// 109 dressed; the null example moves to The Edge
// (way 255837632).

import { readFileSync, existsSync } from 'node:fs';
import { DTES_BUILDINGS } from '../client/js/dtes-geometry.js';
import {
  BUILDING_ART, STOREFRONT_CARDS, buildingArtKey, buildingArtRect,
} from '../client/js/building-art.js';
import { decodePNG } from './png_codec.mjs';

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name); }
}

function pngSize(path) {
  const buf = readFileSync(path);
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), colorType: buf[25] };
}

function boundsOf(id) {
  let x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
  for (const b of DTES_BUILDINGS) {
    if (Number(b.id) !== id) continue;
    for (const [x, y] of b.points) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  }
  return null;
}

function heightPx(id, named) {
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  return 18 + (h % 5) * 8 + (named ? 8 : 0);
}

// WO-4 invariants
for (const id of [299338917, 295874910, 295882770, 297638010, 299585388, 297417369, 620738803]) {
  check(`WO-4 footprint building ${id} still registered`, BUILDING_ART.has(id));
}
check('WO-4 storefront card funky-winker-beans still present',
  STOREFRONT_CARDS.some((c) => c.key === 'funky-winker-beans'));
check('WO-4 storefront card the-44 still present',
  STOREFRONT_CARDS.some((c) => c.key === 'the-44'));

// audit: 353 named polygons, exactly 109 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Chinatown Plaza identity
const cp = DTES_BUILDINGS.find((b) => Number(b.id) === 136962423);
check('geometry carries way 136962423', !!cp);
check('way 136962423 is named Chinatown Plaza', cp && cp.name === 'Chinatown Plaza');
check('buildingArtKey resolves Chinatown Plaza to chinatown-plaza',
  buildingArtKey({ id: 136962423 }) === 'chinatown-plaza');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/chinatown-plaza.png';
check('asset exists at client/assets/buildings/chinatown-plaza.png', existsSync(assetPath));
const bnd = boundsOf(136962423);
const rect = buildingArtRect({ id: 136962423, name: 'Chinatown Plaza', bounds: bnd, heightPx: heightPx(136962423, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(136962423, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, cream = 0, dark = 0, brick = 0, stucco = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 232) + Math.abs(g - 226) + Math.abs(b - 205) <= 90) cream++;
    if (Math.max(r, g, b) < 95) dark++;
    if (r > 100 && r < 210 && g > 30 && g < 110 && b < 80) brick++;
    if (r > 170 && r < 245 && g > 110 && g < 180 && b > 55 && b < 120) stucco++;
    if (r >= 246 && g >= 182 && g <= 202 && b >= 78 && b <= 112 && (r - b) >= 140 && (r - g) >= 52) {
      lit++;
      if (!(x >= 5373 && x <= 5630 && y >= 737 && y <= 991)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`cream concrete slab bands present at ${(100 * cream / total).toFixed(1)}% (>= 5%)`,
  cream / total >= 0.05);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 30%)`,
  dark / total >= 0.30);
check(`red-brown brick present at ${(100 * brick / total).toFixed(1)}% (>= 10%)`,
  brick / total >= 0.10);
check(`tan stucco present at ${(100 * stucco / total).toFixed(1)}% (>= 5%)`,
  stucco / total >= 0.05);
check(`exactly one lit window ships (${lit} flat-core px === 44056, zero outside the window field)`,
  lit === 44056 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
