// RFC-004 ART-121 — China Maple Hall (way 298855113), the main
// hall of the Dr. Sun Yat-Sen Classical Chinese Garden, 578
// Carrall Street. Live OSM way 298855113: building=yes,
// layer=2, roof:colour #898384, name:zh Hua Feng Tang,
// alt_name "Hua Feng Tang"; NO levels, address or wikidata
// tags (the ART-113 check ran — nothing to distrust, nothing
// to lean on). A ~11.1 x 11.6 m polygon at the garden's north
// end; its west edge is shared with the Garden Gift Shop
// (way 298855112, a different building); the Hall of One
// Hundred Rivers (298855114) and the Jade Water Pavilion
// (1369715860) are different structures, fenced off. The
// garden's register entry, CRHP id 20664 (read in full),
// names this hall individually in its character-defining
// elements — unlike the Moon Gate (ART-119) — and records a
// courtyard Taihu rock positioned to direct qi into it.
// The garden was completed in 1986, built by 52 Suzhou
// artisans in the Ming Dynasty manner without nails, screws
// or glue. The hall faces SOUTH onto the China Maple
// Courtyard; it is a formal reception hall with an ancestral
// space (altar table, elders' seats) and four nan-wood main
// pillars; a ginkgo and a maple flank its door. Name variant
// disclosed: one photo site calls it the "China-Maple
// Friendship Hall" — every other source, and the building's
// own plaque, say China Maple Hall. Storeys: ONE (no source
// states a count; every photograph shows the single-storey
// form). Portrait: the SOUTH (courtyard) elevation, grounded
// in the building's own photograph ("Dr. Sun Yat-Sen
// Classical Chinese Garden 17", SHA-1-verified; the
// courtyard view "05" and the Jade Water Pavilion
// photographs were judged sequentially and fenced off or
// scoped as noted on the receipt). SIGN AUDIT: NO lettering
// is portrayed — the name plaque hangs on the INTERIOR face
// above the central doorway (two glyphs legible, the third
// cut by the door frame and fixed by the documented name);
// interior lettering is recorded, not transcribed (the
// ART-120 precedent). Build: master-a accepted, master-b
// rejected (horn-swept eaves); background flattening, a
// 150 px interior-slot correction, a uniform-stride column
// shed (the ART-078/119 precedent) and a protected row shed.
// Exactly one lit window ships (one lattice pane of the
// central doors); the tight box isolates exactly 1,552 px,
// field x 267..305, y 343..443, zero strays. The audit
// invariant counts 353 named polygons with exactly 105
// dressed; the null example moves to the Sam Kee Building
// (way 147226229).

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

// audit: 353 named polygons, exactly 105 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// China Maple Hall identity
const cmh = DTES_BUILDINGS.find((b) => Number(b.id) === 298855113);
check('geometry carries way 298855113', !!cmh);
check('way 298855113 is named China Maple Hall', cmh && cmh.name === 'China Maple Hall');
check('buildingArtKey resolves China Maple Hall to china-maple-hall',
  buildingArtKey({ id: 298855113 }) === 'china-maple-hall');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/china-maple-hall.png';
check('asset exists at client/assets/buildings/china-maple-hall.png', existsSync(assetPath));
const bnd = boundsOf(298855113);
const rect = buildingArtRect({ id: 298855113, name: 'China Maple Hall', bounds: bnd, heightPx: heightPx(298855113, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(298855113, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, white = 0, roof = 0, redbrown = 0, dark = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 233) + Math.abs(g - 230) + Math.abs(b - 220) <= 90) white++;
    if (Math.abs(r - 140) + Math.abs(g - 125) + Math.abs(b - 115) <= 90) roof++;
    if (Math.abs(r - 150) + Math.abs(g - 60) + Math.abs(b - 45) <= 90) redbrown++;
    if (Math.max(r, g, b) < 95) dark++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 255 && x <= 315 && y >= 335 && y <= 450)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`white plaster present at ${(100 * white / total).toFixed(1)}% (>= 2%)`,
  white / total >= 0.02);
check(`grey-brown roof tile present at ${(100 * roof / total).toFixed(1)}% (>= 20%)`,
  roof / total >= 0.20);
check(`red-brown timber present at ${(100 * redbrown / total).toFixed(1)}% (>= 20%)`,
  redbrown / total >= 0.20);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 40%)`,
  dark / total >= 0.40);
check(`exactly one lit window ships (${lit} tight-box px === 1552, zero outside the pane field)`,
  lit === 1552 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
