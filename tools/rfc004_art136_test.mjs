// RFC-004 ART-136 — Ting (way 298855116).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..135 discipline): way 298855116 is a
// STRUCTURE, not a whole building — live OSM (fetched this lane):
// building=roof, layer=1, name "Ting", NO roof:colour, levels,
// address or wikidata tags (nothing to distrust, nothing to lean
// on). Six nodes, a hexagonal footprint ~6.0 m E-W x 5.5 m N-S:
// the roof polygon over the small open hexagonal pavilion of the
// Dr. Sun Yat-Sen Classical Chinese Garden, 578 Carrall Street,
// perched on a mound of craggy Taihu rocks at the pond's edge.
// CRHP id 20664 (the Garden + Park complex, read in full this
// lane) names "the Ting (garden structure)" INDIVIDUALLY in its
// character-defining elements (the ART-121/127 pattern, not the
// Moon Gate's omission); the register's designer for the place
// is the Suzhou Garden Administration, and Ornamentum
// (Spring/Summer 2023) adds that the ting — which it also names
// the Cloudy and Colourful Pavilion (a variant disclosed, not
// adopted; its caption reads "Cloud and Colourful Pavilion") —
// is the garden's tallest structure and focal point. NO source
// states a storey count; the photographs show one open pavilion
// level, stated plainly (the ART-121/127 precedent). FENCED OFF:
// the Moon Gate, China Maple Hall, the Double Corridor, the
// Jade Water Pavilion, the Scholar's Study, the Garden Gift
// Shop and the Hall of One Hundred Rivers — different structures
// of the same complex. IDENTITY TRAP, DISCLOSED: the pond
// pavilion of Commons DSC09808 and the visitor blog's IMG_3437
// (hip roof, full lattice screens, white terrace over water) is
// NOT the Ting — the register's own captioned "View of Ting
// from within gardens, 2013" and the Ornamentum aerial both show
// the Ting's steep swept roof on its rock mound; that pavilion
// is fenced off, and ART-119's passing caption naming DSC09808
// as the Ting does not survive this lane's check. Portrait: the
// face-on elevation grounded in Commons DSC09784 / DSC09796 /
// DSC09800 (each SHA-1 verified against the Commons API record
// before grounding, judged sequentially — the ART-105 rule):
// the steep concave-swept dark grey tile roof with upturned
// eave corners and apex finial, the red-brown frieze, round
// red-brown posts, low crisscross lattice railings, the short
// grey stone steps at the front, the Taihu rock mound base.
// SIGN AUDIT: NO lettering is portrayed — none is documented or
// photographed on the Ting in any inspected source; no Chinese
// name for the Ting was found, and none is invented. Build:
// master-b accepted (master-a rejected: its roof flares to
// twice the body width, a gate-style roof the photographs do
// not show, and its railings are slatted benches, not lattice
// panels); background flattening (1,029,547 px, threshold
// measured against the master's own plum); interior plum
// pockets 62,466 px in 35 components classified DEALT
// SEE-THROUGH — the open pavilion's side bays and railing gaps
// showing the master's own background, exactly as photographed
// (the ART-130/131 class); leak class ZERO; uniform-stride
// shed on both axes (the ART-119 remedy at a ~3.7x reduction;
// lit lines shed at the same rate as every other line, per the
// ART-078/119 starvation lesson) to 386x393 pasted centred on
// the 386x405 canvas (exactly 2x the draw rect); the built
// asset passed visual audit (the ART-119 rule) and the build is
// deterministic (two runs byte-identical). Exactly ONE lit
// element ships: the amber lantern hanging inside the pavilion
// (DSC09800 documents the lantern glow inside the Ting; the
// ART-119 lantern rule: the structure has no conventional
// windows). The lit invariant is the tight amber box: exactly
// 108 px on the asset (the shed's stride subset of the master's
// 1,582 px, disclosed), ALL inside the lantern field x
// 182..202, y 202..217, zero strays. The audit invariant
// counts 353 named polygons with exactly 120 dressed; the null
// example moves to Lim Sai Hor Association Building (way
// 147226228).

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

// audit: 353 named polygons, exactly 120 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// Ting identity
const tg = DTES_BUILDINGS.find((b) => Number(b.id) === 298855116);
check('geometry carries way 298855116', !!tg);
check('way 298855116 is named Ting', tg && tg.name === 'Ting');
check('buildingArtKey resolves Ting to ting',
  buildingArtKey({ id: 298855116 }) === 'ting');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/ting.png';
check('asset exists at client/assets/buildings/ting.png', existsSync(assetPath));
const bnd = boundsOf(298855116);
const rect = buildingArtRect({ id: 298855116, name: 'Ting', bounds: bnd, heightPx: heightPx(298855116, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(298855116, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, timber = 0, roof = 0, rock = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    const mx = Math.max(r, g, b);
    if (mx < 95 && dPlum > 20) dark++;
    if (r >= 80 && r <= 180 && g >= 25 && g <= 95 && b >= 25 && b <= 95 && (r - g) >= 35 && dPlum > 20) timber++;
    if (Math.abs(r - g) <= 18 && Math.abs(g - b) <= 22 && r >= 55 && r <= 125) roof++;
    if (Math.abs(r - g) <= 20 && Math.abs(g - b) <= 20 && r >= 110 && r <= 215 && dPlum > 20) rock++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 174 && x <= 210 && y >= 194 && y <= 225)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 44%)`,
  painted / total >= 0.44);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 30%)`,
  dark / total >= 0.30);
check(`red-brown timber at ${(100 * timber / total).toFixed(1)}% (>= 3%)`,
  timber / total >= 0.03);
check(`grey roof tile at ${(100 * roof / total).toFixed(1)}% (>= 12%)`,
  roof / total >= 0.12);
check(`grey Taihu rock at ${(100 * rock / total).toFixed(1)}% (>= 5%)`,
  rock / total >= 0.05);
check(`exactly one lit element ships (${lit} tight-amber px === 108, zero outside the lantern field)`,
  lit === 108 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
