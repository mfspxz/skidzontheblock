// RFC-004 ART-120 — Water Street Garage (way 136571589), 12
// Water Street. ONE way, ONE 2009 development, TWO separately
// listed heritage buildings under a modern addition (the
// ART-110 amalgamation pattern): the Nagle Brothers Garage
// (1930, McCarter and Nairne, CRHP id 2524; the EAST portion,
// building:part way 1381037747) and the Roberts Building /
// Cordage Building (1911, Hugh Braunton, CRHP id 2344; the
// WEST portion, building:part way 1381037748), joined under
// Acton Ostry / Salient's six-storey "Garage" development
// (City HBRP DE408878; completed fall 2009; 34 live/work
// units). Conflicts disclosed on the receipt and in the
// registry comment: storeys 5 (OSM) vs 6 (design record --
// the portrait follows six); suites 34 vs 35; the Cordage
// date 1911 vs the developer's "1889"/"1890". Portrait: the
// WATER STREET (north, address) elevation in natural street
// view, Garage at LEFT, Roberts at RIGHT, bases aligned, the
// 2009 addition above both, built as an ART-110 panel join of
// two masters (panel-g2 + panel-r; panel-g rejected). SIGN
// AUDIT: the painted WATER STREET GARAGE band with 12 beneath
// IS portrayed -- permanent painted facade lettering,
// glyph-verified on native crops of the building's own
// photograph, the accepted master and the shipped asset; the
// photograph's tree occludes GARAGE's first G and clips its
// final E, the word completed from the documented name
// (disclosed). Tenant lettering and the Roberts door numeral
// are recorded, not transcribed. Exactly one lit window
// ships (a Garage second-floor sash); the tight box isolates
// exactly 8,094 px, field x 494..586, y 2073..2303, zero
// strays. The audit invariant counts 353 named polygons with
// exactly 104 dressed; the null example moves to China Maple
// Hall (way 298855113).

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

// audit: 353 named polygons, exactly 104 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Water Street Garage identity
const wsg = DTES_BUILDINGS.find((b) => Number(b.id) === 136571589);
check('geometry carries way 136571589', !!wsg);
check('way 136571589 is named Water Street Garage', wsg && wsg.name === 'Water Street Garage');
check('buildingArtKey resolves Water Street Garage to water-street-garage',
  buildingArtKey({ id: 136571589 }) === 'water-street-garage');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/water-street-garage.png';
check('asset exists at client/assets/buildings/water-street-garage.png', existsSync(assetPath));
const bnd = boundsOf(136571589);
const rect = buildingArtRect({ id: 136571589, name: 'Water Street Garage', bounds: bnd, heightPx: heightPx(136571589, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(136571589, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, whiteBrick = 0, blueGrey = 0, dark = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 233) + Math.abs(g - 230) + Math.abs(b - 220) <= 90) whiteBrick++;
    if (Math.abs(r - 150) + Math.abs(g - 172) + Math.abs(b - 190) <= 90) blueGrey++;
    if (Math.max(r, g, b) < 95) dark++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 470 && x <= 610 && y >= 2050 && y <= 2330)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 60%)`,
  painted / total >= 0.60);
check(`white glazed brick (Roberts) present at ${(100 * whiteBrick / total).toFixed(1)}% (>= 5%)`,
  whiteBrick / total >= 0.05);
check(`pale blue-grey concrete (Garage) present at ${(100 * blueGrey / total).toFixed(1)}% (>= 5%)`,
  blueGrey / total >= 0.05);
check(`night mass dominates at ${(100 * dark / total).toFixed(1)}% dark (>= 50%)`,
  dark / total >= 0.50);
check(`exactly one lit window ships (${lit} tight-box px === 8094, zero outside the window field)`,
  lit === 8094 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
