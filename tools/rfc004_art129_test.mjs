// RFC-004 ART-129 — Dr. Sun Yat Sen Classical Chinese Garden
// Gift Shop (way 298855112).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..128 discipline): way 298855112 is ONE
// building, the gift shop building of the Dr. Sun Yat-Sen
// Classical Chinese Garden, 578 Carrall Street — live OSM:
// building=yes, shop=gift, roof:colour #8a8889, toilets=yes,
// addr:city Vancouver, addr:province BC; NO building:levels,
// NO street address, NO wikidata tag — the ART-113 check ran:
// there is nothing to distrust and nothing to lean on. A
// ~22.7 x 11.6 m polygon (725.59 x 371.56 px, 8 points) along
// the garden's north edge; its east edge is shared with China
// Maple Hall (way 298855113, ART-121). FENCED OFF as different
// structures: China Maple Hall, the Hall of One Hundred Rivers
// & Courtyard (298855114, the 2004 addition), the Ting
// (298855116), the Moon Gate (1369715858), the Double Corridor
// (1369715859), the Jade Water Pavilion (1369715860) and the
// Scholar's Study & Courtyard (298855118). The garden's
// register entry is CRHP id 20664 (read in full): the Gift
// Shop is NOT individually named in its character-defining
// elements — the ART-119 pattern, not ART-121/127 — the named
// built elements are China Maple Hall, the double corridor,
// the Jade Water Pavilion, the Scholar's Study and the Ting;
// the register does name the enclosure by high white walls
// with a plaster finish and leak windows, and bat designs on
// the drip tiles. The shop trades as the Eight Treasures Gift
// Shop (the operator's own shop name, vancouverchinesegarden
// .shop) — disclosed, not adopted; the registry keeps the
// geometry name (the ART-121 variant rule). STOREYS: no
// source states a count — no register figure, no OSM tag;
// every photograph shows the same single-storey building, and
// the portrait follows the photographs: ONE storey, stated
// plainly. Portrait: the NORTH (lane) elevation, west at
// LEFT — the shop's public face (its doorbell entrance stands
// on the lane side; garden visitors exit through the shop).
// Grounded in two Commons photographs judged sequentially
// with native PIL crops (the ART-105 rule), downloads
// verified by SHA-1 against the Commons API record before
// grounding: the series photograph "01" (6000x4000, sha1
// 84700027bef2...) shows the full north run across the grass
// strip — white plaster wall, dark tile coping, a bronze
// plaque near the west end, three large pierced ribbon-
// lattice leak windows, four smaller triangular-lattice leak
// windows, a small hooded door near the east end; the
// "Entrance" photograph (5848x3824, sha1 e2a4545b1441...)
// grounds the west end — the roof stepping up in receding
// tile tiers, the plaque and wall letters glyph-legible in
// native crops, and the west face's shop window. The series
// photograph "14" grounds the SOUTH face from the entrance
// court (a coin-roundel leak-window row — a different face,
// not drawn); photograph "19" grounds the garden's entrance
// door on the Carrall lane wall (not this building's fabric);
// the js03 photograph depicts a pond-side garden structure,
// fenced. SIGN AUDIT: the bronze plaque (a pavilion motif
// over four glyphs reading Zhongshan Gongyuan left to right,
// as installed) and the wall letters DR. SUN YAT-SEN /
// CLASSICAL / CHINESE / GARDEN below it ARE portrayed —
// permanent lettering on the drawn elevation, verified
// glyph-by-glyph from the Entrance photograph's native
// crops; the G of GARDEN is worn to a ghost in the
// photograph and the word is completed from the documented
// name, disclosed (the ART-120 rule). The west face's 578 /
// CARRALL STREET letters stand on an undrawn elevation:
// recorded, not transcribed. The entrance door's wall
// letters and stone tablet stand on the Carrall lane wall,
// not on this building: recorded, not transcribed. Build:
// master-c accepted (master-a rejected: its plaque glyphs
// deal a different text — Zhongshan Yuan Ji — and its
// windows run full-height; master-b rejected: both window
// groups dealt in wrong shapes, roof tiers swept into
// horns); one disclosed targeted correction returned the
// generator's base stoop and plinth extension west of the
// documented west face to plum (lit asserted unchanged);
// background flattening (351,209 px, tight asserted
// unchanged); interior plum pockets ZERO; a uniform-stride
// column shed 2479 -> 1451 (lit columns shed at the same
// rate) and a row growth plan (lit rows exactly once)
// 667 -> 859 to exactly 2x the draw rect (1451x859); the
// built asset passed visual audit (the ART-119 rule); dealt
// variation disclosed: the windows are dealt longer and
// lower than the photographs' upper-band placement. LIT
// INVARIANT: the middle of the three large leak windows
// glows amber behind its white lattice (the ART-127
// leak-window device); the tight box (r>=200, g 120..195,
// b 55..135, r-b>=85; pane fill median (221,152,69))
// isolates exactly 3,742 px on the asset, ALL inside field
// x 500..568, y 420..713, zero strays. The audit invariant
// counts 353 named polygons with exactly 113 dressed; the
// null example moves to UBC Learning Exchange
// (way 295869694).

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

// audit: 353 named polygons, exactly 113 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 113 named polygons dressed', dressedNamed.length === 113);

// Garden Gift Shop identity
const gs = DTES_BUILDINGS.find((b) => Number(b.id) === 298855112);
check('geometry carries way 298855112', !!gs);
check('way 298855112 is named Dr. Sun Yat Sen Classical Chinese Garden Gift Shop',
  gs && gs.name === 'Dr. Sun Yat Sen Classical Chinese Garden Gift Shop');
check('buildingArtKey resolves Garden Gift Shop to garden-gift-shop',
  buildingArtKey({ id: 298855112 }) === 'garden-gift-shop');
check('buildingArtKey stays null for the next unbuilt slice entry (UBC Learning Exchange)',
  buildingArtKey({ id: 295869694 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/garden-gift-shop.png';
check('asset exists at client/assets/buildings/garden-gift-shop.png', existsSync(assetPath));
const bnd = boundsOf(298855112);
const rect = buildingArtRect({ id: 298855112, name: 'Dr. Sun Yat Sen Classical Chinese Garden Gift Shop', bounds: bnd, heightPx: heightPx(298855112, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(298855112, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, white = 0, dark = 0, tile = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mn >= 195 && mx - mn <= 40) white++;
    if (mx < 95) dark++;
    if (Math.abs(r - g) <= 25 && Math.abs(g - b) <= 25 && mn >= 55 && mx <= 165) tile++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 492 && x <= 576 && y >= 412 && y <= 721)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 74%)`,
  painted / total >= 0.74);
check(`white plaster wall at ${(100 * white / total).toFixed(1)}% (>= 40%)`,
  white / total >= 0.40);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 40%)`,
  dark / total >= 0.40);
check(`tile and stone grey at ${(100 * tile / total).toFixed(1)}% (>= 14%)`,
  tile / total >= 0.14);
check(`exactly one lit leak window ships (${lit} tight px === 3742, zero outside the lit-pane field)`,
  lit === 3742 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
