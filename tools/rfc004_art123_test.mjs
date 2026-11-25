// RFC-004 ART-123 — Swift Canadian Packing House Extension
// (way 136251324), 1 Water Street. Live OSM way 136251324:
// building=yes, building:levels=2, height=9, roof:colour
// #a59389, addr 1 Water Street; NO wikidata or heritage
// tags (the ART-113 check ran — nothing to distrust or
// lean on). The way is the 1918 two-storey EAST ADDITION
// of the Swift Canadian Packing House and Office Building:
// CRHP id 2523 (read in full) lists the whole complex at
// 21 Water Street (formally recognized 2003/01/14,
// DhRs-219) and names this fabric in its character-
// defining elements — the two-storey flat-roofed block to
// the east, stepped parapets, decorative precast concrete
// sills, brick and concrete raised cross patterns on the
// addition, tan brick on the two main facades of the
// addition, triple assembly double-hung 3-over-1 wood sash
// windows in the addition, ghosting of 'Swift Canadian
// Co.' signs on front and side facades, shipping/receiving
// bays at the rear and east side. The PARENT six-storey
// main block is the neighbouring way 136251338 ('The
// Packing House', 21 Water Street, levels=6, wikidata
// Q102361160 — verified as the whole listed complex:
// label 'Swift Canadian Packing House and Office
// Building', P477 = 2523, coordinates in the main block;
// the tag sits on the PARENT way, not this one). The two
// ways share the party edge (four shared nodes); the
// extension is NOT an amalgamation and NOT a structure
// fragment. ADDRESSES DISCLOSED, not settled: 1 Water
// Street (OSM this way; gastown.org's address for the
// whole complex; the former Secret Location address) vs
// 21 Water Street (the register; the parent way; the
// operator's own gallery file names). STOREYS: no
// conflict for this fabric — two everywhere (OSM
// levels=2, the register's 'two storey addition', the
// photographs); the register's headline 'six storey plus
// basement' describes the complex (1912 original four
// storeys + two added 1925 + the 1918 addition), not this
// way. Portrait: the EAST elevation facing Maple Tree
// Square, south (Water Street) at LEFT, grounded in the
// operator's own gallery photograph of this elevation
// (Low Tide Properties '21-Water-1', 1800x1200, sha256
// a2843421..., judged sequentially with native PIL crops
// of the frieze band and a triple window), corroborated
// by the register's own oblique view and the 1944 VPL
// photograph (VPL 26331, via gastown.org); the operator's
// second gallery photograph depicts the PARENT's Water
// Street facade (the '21' canopy, the 'SWIFT CANADIAN
// LIMITED' ghost sign) and was fenced to corroboration of
// the register's ghost-sign element. DISCLOSED HUNT
// LIMIT: the Commons API answered HTTP 429 (rate limit)
// after the search/geosearch calls and stayed stopped for
// this lane, so no Commons photograph was inspected; the
// GHAPC mural package PDF was Cloudflare-gated. SIGN
// AUDIT: NO lettering portrayed — the documented ghost
// signs are not glyph-legible on this elevation in any
// photograph that could be inspected (the native frieze
// crop reads clean brick with the cross ornaments and tie
// plates), so they are recorded, not transcribed; the
// 'MONARCA' awning lettering is tenant dressing, recorded
// not transcribed; the proposed 2026 'Seesaw Unicorn'
// mural for this elevation is a temporary-installation
// proposal, not built fabric, not portrayed. Build:
// master-a accepted (stepped parapet with concrete
// coping, recessed panels, cross frieze, triple-width
// windows, exactly one lit window); master-b rejected
// (single windows for the documented triple assemblies,
// a siding-textured brick field, no parapet step). A
// disclosed WINDOW-ROW DELETION (the ART-114/117
// floor-unit class) removes master-a's second dealt
// window row (master rows 760..1140, cut through the
// plain flat-tan field, boundary rows at the field's
// constant baseline) so the portrait carries the
// documented ONE upper floor; background flattening;
// interior-slot correction 103 px; growth plans on both
// axes (every source line used at most twice; the lit
// window's lines at exactly once). Exactly one lit
// window ships (the middle triple window, dealt as its
// 3-over-1 sash pattern: six upper-sash panes + the lower
// pane). The lit invariant is honestly scoped (the
// ART-111/116/118/122 precedent): this building's tan
// brick is amber-family — the family tight box counts
// 31,207 px on the asset (brick, panels and the lit
// window); the calibrated flat-core box (r>=248, g
// 165..195, b 70..110, r-b>=145, r-g>=55 — calibrated to
// the pane's measured fill (253,180,89) against the
// brick's (~190,150,105)) isolates the lit window
// exactly: 15,798 px in 7 sash components, field
// x 478..614, y 1551..1768, zero strays (proven in the
// build by exact mask mapping). The audit invariant
// counts 353 named polygons with exactly 107 dressed;
// the null example moves to the Tweedale Block
// (way 297424755).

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

// audit: 353 named polygons, exactly 107 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Swift Canadian Packing House Extension identity
const sw = DTES_BUILDINGS.find((b) => Number(b.id) === 136251324);
check('geometry carries way 136251324', !!sw);
check('way 136251324 is named Swift Canadian Packing House Extension', sw && sw.name === 'Swift Canadian Packing House Extension');
check('buildingArtKey resolves Swift Canadian Packing House Extension to swift-canadian-packing-house-extension',
  buildingArtKey({ id: 136251324 }) === 'swift-canadian-packing-house-extension');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/swift-canadian-packing-house-extension.png';
check('asset exists at client/assets/buildings/swift-canadian-packing-house-extension.png', existsSync(assetPath));
const bnd = boundsOf(136251324);
const rect = buildingArtRect({ id: 136251324, name: 'Swift Canadian Packing House Extension', bounds: bnd, heightPx: heightPx(136251324, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(136251324, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, tan = 0, dark = 0, pale = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 196) + Math.abs(g - 164) + Math.abs(b - 120) <= 90) tan++;
    if (Math.max(r, g, b) < 95) dark++;
    if (Math.min(r, g, b) > 165 && (Math.max(r, g, b) - Math.min(r, g, b)) < 45) pale++;
    if (r >= 248 && g >= 165 && g <= 195 && b >= 70 && b <= 110 && (r - b) >= 145 && (r - g) >= 55) {
      lit++;
      if (!(x >= 470 && x <= 622 && y >= 1543 && y <= 1776)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`tan brick present at ${(100 * tan / total).toFixed(1)}% (>= 15%)`,
  tan / total >= 0.15);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 30%)`,
  dark / total >= 0.30);
check(`pale concrete present at ${(100 * pale / total).toFixed(1)}% (>= 10%)`,
  pale / total >= 0.10);
check(`exactly one lit window ships (${lit} flat-core px === 15798, zero outside the window field)`,
  lit === 15798 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
