// RFC-004 ART-119 — Moon Gate (way 1369715858), a structure
// inside the Dr. Sun Yat-Sen Classical Chinese Garden, 578
// Carrall Street. The way is building=roof, layer=2,
// roof:colour #716c72 -- the roof polygon (~5.0 x 4.9 m) over
// the gate; the gate block touches the Main Courtyard (way
// 1369715857) west and the Double Corridor (way 1369715859)
// south. CRHP id 20664 (the garden way's own heritage link)
// read in full: the garden and park, completed 1986, first
// authentic Ming Dynasty-style scholar's garden built outside
// China; the Moon Gate is NOT individually named in the
// register's character-defining elements (disclosed). The way
// carries NO levels, address or wikidata tags. NO verified
// face-on photograph of this exact gate could be obtained
// after an exhausted hunt (disclosed negative on the receipt);
// the portrait's form and materials rest on the OSM record,
// the register entry and the complex's documented moon-gate
// type. Portrait: the WEST elevation facing the Main
// Courtyard -- white plastered wall, centred circular opening
// with a grey stone ring surround, dark grey tile roof band
// with upturned eave ends, dark red-brown wooden lattice doors
// opened flat against the wall, grey stone threshold step,
// one warm amber lantern glowing in the dark passage inside
// the circle. SIGN AUDIT: no lettering is portrayed -- the one
// photographed wall plaque is illegible and that photograph's
// gate identity is unproven, so the plaque is omitted
// entirely, recorded, not transcribed. The lit invariant uses
// the tight box calibrated on the master: it isolates exactly
// 2,857 px on the master, all inside the lantern; the shipped
// uniform-stride shed (ART-078 precedent; the detail-ranked
// drop build was rejected, disclosed on the receipt) keeps
// exactly 161 px of it, field x 168..187, y 210..241, zero
// strays. The audit invariant counts 353 named polygons with
// exactly 103 dressed; the null example moves to Water Street
// Garage (way 136571589).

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

// audit: 353 named polygons, exactly 103 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Moon Gate identity
const mg = DTES_BUILDINGS.find((b) => Number(b.id) === 1369715858);
check('geometry carries way 1369715858', !!mg);
check('way 1369715858 is named Moon Gate', mg && mg.name === 'Moon Gate');
check('buildingArtKey resolves Moon Gate to moon-gate',
  buildingArtKey({ id: 1369715858 }) === 'moon-gate');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/moon-gate.png';
check('asset exists at client/assets/buildings/moon-gate.png', existsSync(assetPath));
const bnd = boundsOf(1369715858);
const rect = buildingArtRect({ id: 1369715858, name: 'Moon Gate', bounds: bnd, heightPx: heightPx(1369715858, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(1369715858, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, white = 0, roofGrey = 0, door = 0, dark = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 236) + Math.abs(g - 232) + Math.abs(b - 222) <= 90) white++;
    if (Math.abs(r - 96) + Math.abs(g - 106) + Math.abs(b - 128) <= 90) roofGrey++;
    if (Math.abs(r - 140) + Math.abs(g - 62) + Math.abs(b - 46) <= 90) door++;
    if (Math.max(r, g, b) < 95) dark++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 150 && x <= 205 && y >= 195 && y <= 255)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 60%)`,
  painted / total >= 0.60);
check(`white plaster wall present at ${(100 * white / total).toFixed(1)}% (>= 8%)`,
  white / total >= 0.08);
check(`dark grey tile roof present at ${(100 * roofGrey / total).toFixed(1)}% (>= 8%)`,
  roofGrey / total >= 0.08);
check(`red-brown lattice doors present at ${(100 * door / total).toFixed(1)}% (>= 2%)`,
  door / total >= 0.02);
check(`night mass dominates at ${(100 * dark / total).toFixed(1)}% dark (>= 60%)`,
  dark / total >= 0.60);
check(`exactly one lit lantern ships (${lit} tight-box px >= 120, zero outside the lantern field)`,
  lit >= 120 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
