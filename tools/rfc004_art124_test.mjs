// RFC-004 ART-124 — Tweedale Block
// (way 297424755), 341 East Hastings Street. Live OSM way
// 297424755: building=apartments, building:levels=4,
// start_date=1915, architect 'Tom Walter Matcham
// Thornton;William F. Jones', heritage:website = CRHP
// 8510, wikidata Q130384449. ONE BUILDING — not an
// amalgamation, not a structure fragment. WIKIDATA
// VERIFIED: Q130384449 = this building (label 'Tweedale
// Block', P477 = 8510, coordinates 49.2816/-123.096529
// inside the way's bbox, street address '341 East
// Hastings Street', identifier DhRs-501, 4 floors,
// inception 1915 — the ART-116/122 outcome, not the
// ART-113 trap). CRHP id 8510 (read in full): the
// Tweedale Block, 341 East Hastings Street, formally
// recognized 1994/11/21, DhRs-501; a four-storey
// Edwardian residential apartment building built
// c. 1915 by Baynes and Horie to a design by architects
// Thornton and Jones, named for its original owner
// Cyril Tweedale; built as a rooming house, operated as
// the Olympia Rooms (later the Olympia Hotel) until
// 1987, when the name changed to the Sunlight Hotel.
// Character-defining elements include: glazed brick on
// the front facade, narrow square plan with light wells
// on the east facade, sheet metal spandrels with
// central cartouche with initials, keystone at centre
// of each pair of upper storey windows, heavy sheet
// metal cornice with brackets, building name in sheet
// metal between keystones, floor tiles at west side
// entry to upper floors; the building's name is set in
// an ovoid block just under the cornice and the
// spandrels have Tweedale's initials set in a cartouche
// amid vegetative decoration. DATE DISCLOSED, not
// settled: c. 1915 (register; OSM start_date; wikidata)
// vs 1910 (a December 2025 Vancouver Sun article
// calling it a '1910 structure') — the portrait and
// registry follow the register. The red-brick building
// at the west (337-339 East Hastings, the PERCH awning
// in the photographs) is a NEIGHBOUR, fenced off.
// Portrait: the SOUTH (East Hastings, address)
// elevation, west at LEFT, grounded in the building's
// own Commons photographs 'Tweedale Block 01.JPG' and
// 'Tweedale Block 02.JPG' (downloads SHA-1-verified
// against the Commons API, judged sequentially with
// native PIL crops of the name panel and a spandrel
// monogram — the ART-105 rule). SIGN AUDIT: the name
// panel TWEEDALE / BLOCK IS portrayed — permanent
// facade lettering, register character-defining,
// glyph-verified on native crops of the photograph,
// the accepted master and the shipped asset; the red
// interlaced CT monogram in the lower spandrel
// cartouches (Tweedale's initials, register
// character-defining) is likewise portrayed and
// glyph-verified the same way; the SUNLIGHT HOTEL
// entry sign, the vertical ROOMS sign and the AVIELLE
// FOODS storefront signage are tenant/hotel dressing,
// recorded not transcribed. Build: master-a accepted
// (glyph-perfect name panel and monograms, the
// documented three upper floors of paired windows,
// exactly one lit pane); master-b rejected (four dealt
// residential floors for the documented three, single
// wide windows for the documented pairs). Background
// flattening; interior-slot correction measured at
// ZERO px; a protected column shed (728 -> 598) and a
// row growth plan (2062 -> 2480) — lines carrying
// lit-core or red sign/monogram ink (counted only
// inside the three sign zones) are protected, every
// source line used at most twice. Exactly one lit
// window ships (top floor, left pane of the left
// pair). The lit invariant is honestly scoped (the
// ART-111/116/118/122/123 precedent): this building's
// orange-ochre ground band is amber-family — the
// family tight box counts 31,947 px on the asset (the
// band and the lit pane); the calibrated flat-core box
// (r>=248, g 184..200, b 75..115, r-b>=140, r-g>=50 —
// calibrated to the pane's measured fill (252,191,98)
// against the band's (242,158,73) and its highlight
// line (~249,172,96)) isolates the lit pane exactly:
// 4,680 px, one component, field x 64..112,
// y 494..590, zero strays (proven in the build by
// exact mask mapping). The audit invariant counts 353
// named polygons with exactly 108 dressed; the null
// example moves to Chinatown Plaza (way 136962423).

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

// audit: 353 named polygons, exactly 108 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Tweedale Block identity
const tw = DTES_BUILDINGS.find((b) => Number(b.id) === 297424755);
check('geometry carries way 297424755', !!tw);
check('way 297424755 is named Tweedale Block', tw && tw.name === 'Tweedale Block');
check('buildingArtKey resolves Tweedale Block to tweedale-block',
  buildingArtKey({ id: 297424755 }) === 'tweedale-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/tweedale-block.png';
check('asset exists at client/assets/buildings/tweedale-block.png', existsSync(assetPath));
const bnd = boundsOf(297424755);
const rect = buildingArtRect({ id: 297424755, name: 'Tweedale Block', bounds: bnd, heightPx: heightPx(297424755, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297424755, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, cream = 0, dark = 0, pale = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 232) + Math.abs(g - 226) + Math.abs(b - 205) <= 90) cream++;
    if (Math.max(r, g, b) < 95) dark++;
    if (Math.min(r, g, b) > 165 && (Math.max(r, g, b) - Math.min(r, g, b)) < 45) pale++;
    if (r >= 248 && g >= 184 && g <= 200 && b >= 75 && b <= 115 && (r - b) >= 140 && (r - g) >= 50) {
      lit++;
      if (!(x >= 56 && x <= 120 && y >= 486 && y <= 598)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`cream glazed brick present at ${(100 * cream / total).toFixed(1)}% (>= 15%)`,
  cream / total >= 0.15);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 30%)`,
  dark / total >= 0.30);
check(`pale ornament present at ${(100 * pale / total).toFixed(1)}% (>= 10%)`,
  pale / total >= 0.10);
check(`exactly one lit window ships (${lit} flat-core px === 4680, zero outside the window field)`,
  lit === 4680 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
