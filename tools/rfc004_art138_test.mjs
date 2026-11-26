// RFC-004 ART-138 — Jade Water Pavilion
// (way 1369715860).
//
// Identity, verified against live sources before any master
// was trusted (the ART-059..137 discipline): way 1369715860
// is a STRUCTURE in the Dr. Sun Yat-Sen Classical Chinese
// Garden, 578 Carrall Street — live OSM (fetched this
// lane): building=roof, layer=2, name 'Jade Water
// Pavilion', roof:colour #716c72, NO building:levels, NO
// address, NO wikidata (nothing to distrust, nothing to
// lean on). The 9-node polygon measures ~9.3 m E-W x
// ~9.6 m N-S — the roof over the garden's pond pavilion.
// CRHP 20664 (the garden's register entry, read in full
// by ART-129/136 and grepped this lane) names the Jade
// Water Pavilion INDIVIDUALLY among the place's
// character-defining elements (the ART-121/127/136
// pattern), and the register's own captioned photograph
// 'View of Jade Water Pavilion from within gardens, 2013'
// shows THIS pavilion — white terrace over water, lattice
// screen front, swept grey tile roof — proving the pond
// pavilion that ART-119/121/127/136 fenced as 'not the
// Ting / a different structure' IS the Jade Water
// Pavilion (ART-136's warning resolved by register
// caption + coordinates, never captions alone). NO
// source states a storey count — one open pavilion level
// per the photographs, stated plainly (the garden
// structures' standing pattern). Register designer for
// the place: Suzhou Garden Administration (found,
// garden-level, per ART-136). Name variant disclosed:
// the interior plaque's Chinese name for the pavilion
// exists only as interior fabric (below); geometry and
// register carry only 'Jade Water Pavilion'. FENCED OFF:
// Moon Gate (1369715858), China Maple Hall (298855113),
// Double Corridor (1369715859), Garden Gift Shop
// (298855112), Hall of One Hundred Rivers (298855114),
// the Ting (298855116), Scholar's Study (298855118), the
// garden wall, and two unnamed garden roof polygons.
// Portrait: the POND-FACING front grounded in SHA-verified
// photographs of the pavilion itself (the register's
// captioned view, a face-on Commons photograph, an
// across-the-pond view and an interior view through the
// screen; judged sequentially with PIL crops — the
// ART-105 rule): dark grey tile roof with strongly
// upturned horn eaves and ridge ornaments, dark red-brown
// meander frieze, lattice screen front with the large
// circular screen opening at centre, red-brown posts,
// red-brown lattice railing along the terrace front,
// white plaster terrace base, grey Taihu rocks at the
// base corners, one amber lantern inside the opening.
// SIGN AUDIT: NO exterior lettering is portrayed — no
// lettering stands on the exterior in any judged
// photograph. The INTERIOR name plaque above the screen
// was glyph-verified on a native crop (three characters,
// read right-to-left as installed) and the INTERIOR
// couplet panel on the right wall was glyph-verified the
// same way (five characters, top-to-bottom, with a
// smaller inscription column not legible) — interior
// fabric, recorded not transcribed (the ART-121/127
// rule; ART-127 recorded the same plaque). A neighbour's
// rooftop sign visible in one photograph's background is
// fenced neighbour fabric. Build: master-a accepted
// (master-b rejected — it dealt a blue water band at the
// base, not fabric, and a small high circular opening
// against the photographs' large centred circle).
// Background flattening 419,010 px (threshold measured
// against the master's own plum distribution); interior
// plum pockets 15,322 px in 29 components — the two
// large side-bay slits (7,185 + 7,464 px) are the
// master's background seen through the OPEN side bays,
// dealt see-through (the ART-136 class), the remainder
// lattice gaps and anti-alias speckle; leak class ZERO.
// Uniform-stride shed on both axes (the ART-119 remedy)
// to exactly 593x733 (2x the draw rect); the built asset
// passed visual audit. Dealt variation disclosed: the
// side bays dealt as closed lattice panels where one
// face-on photograph shows them more open (the second
// face-on photograph's front reads screened across — the
// accepted reading). The structure has NO conventional
// windows, so the family's one-lit-element device applies
// to its documented light source: exactly ONE amber
// lantern hanging inside the circular opening (the glow
// documented in the across-the-pond photograph). The lit
// invariant is honestly scoped: the tight amber box
// counts 815 px on the asset, ALL of them inside the
// lantern field x 268..319, y 361..447 — zero strays; on
// the master the lantern cluster held 2,764 of 2,765
// tight px, the single remaining pixel a gold glint on
// the left ridge ornament, shed in the build. The audit
// invariant counts 353 named polygons with exactly 122
// dressed; the null example moves to Keefer Rooms
// (way 297610727).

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

// audit: 353 named polygons, exactly 122 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 143 named polygons dressed', dressedNamed.length === 143);

// Jade Water Pavilion identity
const jw = DTES_BUILDINGS.find((b) => Number(b.id) === 1369715860);
check('geometry carries way 1369715860', !!jw);
check('way 1369715860 is named Jade Water Pavilion',
  jw && jw.name === 'Jade Water Pavilion');
check('buildingArtKey resolves Jade Water Pavilion to jade-water-pavilion',
  buildingArtKey({ id: 1369715860 }) === 'jade-water-pavilion');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1031493991);
check('geometry carries way 1031493991 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1031493991'})`,
  buildingArtKey({ id: 1031493991 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/jade-water-pavilion.png';
check('asset exists at client/assets/buildings/jade-water-pavilion.png', existsSync(assetPath));
const bnd = boundsOf(1369715860);
const rect = buildingArtRect({ id: 1369715860, name: 'Jade Water Pavilion', bounds: bnd, heightPx: heightPx(1369715860, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(1369715860, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, timber = 0, roofGrey = 0, whitePlaster = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 80 && r <= 180 && g >= 25 && g <= 95 && b >= 25 && b <= 95 && (r - g) >= 35) timber++;
    if (Math.abs(r - g) <= 18 && Math.abs(g - b) <= 22 && r >= 55 && r <= 125) roofGrey++;
    if (Math.abs(r - 236) + Math.abs(g - 232) + Math.abs(b - 222) <= 90) whitePlaster++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 268 && x <= 319 && y >= 361 && y <= 447) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 65%)`,
  painted / total >= 0.65);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 35%)`,
  dark / total >= 0.35);
check(`red-brown timber at ${(100 * timber / total).toFixed(1)}% (>= 37%)`,
  timber / total >= 0.37);
check(`roof grey at ${(100 * roofGrey / total).toFixed(1)}% (>= 9%)`,
  roofGrey / total >= 0.09);
check(`white plaster at ${(100 * whitePlaster / total).toFixed(1)}% (>= 6%)`,
  whitePlaster / total >= 0.06);
check(`exactly one lit element ships (${lit} tight-amber px === 815, ${litField} === 815 inside the lantern field, 0 strays)`,
  lit === 815 && litField === 815);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
