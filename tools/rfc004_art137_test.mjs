// RFC-004 ART-137 — Lim Sai Hor Association Building
// (way 147226228).
//
// Identity, verified against live sources before any master
// was trusted (the ART-059..136 discipline): way 147226228
// is ONE whole building spanning the full block depth —
// live OSM (fetched this lane): 525 Carrall Street,
// building=yes, building:levels=3.5, start_date=1903,
// name:zh, roof:colour #b7b7b7, wikidata Q136377531,
// heritage:website = CRHP id 2809, and the OSM note 'This
// building contains a "cheater" floor'. Its four nodes
// measure 8.45 / 36.21 / 9.19 / 33.95 m: the Carrall
// frontage is the EAST short edge (9.19 m), the Shanghai
// Alley frontage the WEST short edge (8.45 m). Wikidata
// Q136377531 VERIFIED as this building (label 'Lim Sai
// Hor Association Building', P6375 address 525 Carrall,
// coordinates 49.280194/-123.10475 inside the way's bbox;
// the ART-113 check ran). CRHP 2809 read in full: built
// 1903, the Vancouver branch of Kang You-wei's Chinese
// Empire Reform Association set up here (Chang Toy of the
// Sam Kee Company probably donated the land); the Lim Sai
// Hor Kow Mock Benevolent Association (the Lim Sai Hor
// Tong + Kow Mock Association) moved into the upper
// floors in 1923. The original 1903 three-storey building
// faced SHANGHAI ALLEY; the Carrall frontage was altered
// in 1914 to the designs of W. H. Chow (the register's
// Architect/Designer field); alterations 1903-1914
// 'perhaps by Samuel Buttrey Birds' — tentative,
// disclosed; NO architect is named for the 1903 original
// in any inspected source. STOREY CONFLICTS disclosed,
// not settled: the register's description calls it
// four-storey (including the 'cheater' storey), its
// character-defining elements name the cheater storey
// surmounted by three double-height bay windows facing
// Shanghai Alley and the plain stucco front with
// recessed balconies to Carrall; OSM says 3.5 levels;
// the portrait follows the Carrall photographs (ground +
// two balcony floors). NO competing romanization of the
// association's name was found in any inspected source
// (register, OSM, wikidata and the building's own window
// sign all read Lim Sai Hor) — the expected ART-112 trap
// was checked and did not materialize. FENCED OFF: the
// Sam Kee Building (way 147226229, ART-122) north of the
// unnamed way 147226230, and that unnamed way itself.
// Portrait: the CARRALL STREET (east, address) elevation
// grounded in two Commons photographs of the building
// itself (28 May 2024 + 15 Sep 2024; each SHA-1 verified
// against the Commons API record before grounding,
// judged sequentially — the ART-105 rule; the register's
// own three photographs show the same building in a
// since-repainted teal scheme, massing only): pale grey
// stucco, dark green trim, the semicircular pediment,
// the sign band, the arched loggia floor, the
// tall-window balcony floor, the green storefront.
// SIGN AUDIT: the pediment's raised 1903 and the band's
// five raised characters are PORTRAYED — permanent
// facade lettering, verified glyph-by-glyph on native
// PIL crops of the photograph, the master and the built
// asset: the band reads 林西河總堂 right-to-left as
// installed (dealt arrangement left-to-right
// 堂總河西林); the band's small signature column (top
// glyph 林 legible, the two glyphs below it not
// glyph-legible) is dealt as small dark marks —
// recorded, not transcribed; the two gold discs are
// glyph-less devices dealt plain (the ART-125 rule);
// the window sign 'LIM SAI HOR KOW MOCK BENEVOLENT
// ASSOCIATION', the door texts and the posters are
// dressing, recorded not transcribed; the Shanghai
// Alley elevation is not drawn. Build: master-c
// accepted (masters a/b rejected — both dealt the
// pediment's '1' as a diagonal slash, malformed beyond
// reading, the ART-122 rule; b also dealt the lit
// element as a radial ground-floor glow and an extra
// lunette arch line the photographs do not show). ONE
// DISCLOSED TARGETED CORRECTION (the ART-125/127
// class): master-c dealt the pediment's arch trim in
// the pilaster grey — 53,718 grey px inside the
// pediment region only recoloured to the master's own
// sampled cornice green (0,114,44), the colour the
// photographs show; the trim reads wider than the
// photograph's rim and small grey feet remain at its
// base, disclosed. Background flattening 383,249 px
// (threshold measured against the master's own plum);
// interior plum pockets ZERO, leak class ZERO;
// uniform-stride shed on both axes (the ART-119/136
// remedy) to 470x1176 pasted centred on the 2236x1208
// canvas (exactly 2x the draw rect); the built asset
// passed visual audit. Dealt variation disclosed: the
// second balcony floor dealt as three tall arched
// windows (the photographs' window wall is more finely
// divided, partly tree-occluded). Exactly ONE lit
// window ships: the second balcony floor's centre
// window, its amber seen through the lattice railing.
// The lit invariant is honestly scoped: the tight amber
// box counts 7,832 px facade-wide, 7,827 of them inside
// the lit field x 1080..1155, y 680..875, with exactly
// 5 px straying (the gold flagpole's tip highlights and
// the band discs' edge pixels — gold fabric sharing the
// amber family, the ART-122/134 precedent). The audit
// invariant counts 353 named polygons with exactly 121
// dressed; the null example moves to the Jade Water
// Pavilion (way 1369715860).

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

// audit: 353 named polygons, exactly 121 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// Lim Sai Hor identity
const lh = DTES_BUILDINGS.find((b) => Number(b.id) === 147226228);
check('geometry carries way 147226228', !!lh);
check('way 147226228 is named Lim Sai Hor Association Building',
  lh && lh.name === 'Lim Sai Hor Association Building');
check('buildingArtKey resolves Lim Sai Hor to lim-sai-hor-association-building',
  buildingArtKey({ id: 147226228 }) === 'lim-sai-hor-association-building');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/lim-sai-hor-association-building.png';
check('asset exists at client/assets/buildings/lim-sai-hor-association-building.png', existsSync(assetPath));
const bnd = boundsOf(147226228);
const rect = buildingArtRect({ id: 147226228, name: 'Lim Sai Hor Association Building', bounds: bnd, heightPx: heightPx(147226228, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(147226228, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, green = 0, pale = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (g > 80 && g > r + 30 && g > b + 20 && dPlum > 20) green++;
    if (r > 180 && g > 180 && b > 170 && dPlum > 20) pale++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 1080 && x <= 1155 && y >= 680 && y <= 875) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 13%)`,
  painted / total >= 0.13);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 4.5%)`,
  dark / total >= 0.045);
check(`association green at ${(100 * green / total).toFixed(1)}% (>= 4%)`,
  green / total >= 0.04);
check(`pale stucco at ${(100 * pale / total).toFixed(1)}% (>= 2.5%)`,
  pale / total >= 0.025);
check(`exactly one lit window ships (${lit} tight-amber px === 7832 facade-wide, ${litField} === 7827 inside the lit field, 5 gold-fabric strays)`,
  lit === 7832 && litField === 7827);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
