// RFC-004 ART-126 — The Edge (way 255837632).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..125 discipline): way 255837632 v5 carries
// name "The Edge", addr 289 Alexander Street, Vancouver BC
// V6A 4H6, building=residential, building:levels=12, and a note
// tag ("The Edge is one of (sadly) few Live-Work buildings in
// Vancouver (The Arc is another)"). NO wikidata or heritage tags
// — nothing to distrust and nothing to lean on (the ART-118/119/
// 121/123/125 case). The shipped geometry carries the name
// 'The Edge', 25 points, bounds 1933.96 x 2209.32 px, centre
// (168469.32, 128352.14), heightPx 50 by the family's id-based
// formula, 329.7 m from the anchor — the building the ART-125
// receipt names next. The way is ONE building: a single
// residential polygon with no building:part ways; neighbouring
// ways (The Iron Works 866403639 at 41 m, Burrard Iron Works
// 295880560, Chinatown Manor III 295880559, One Ninety Five
// Alexander 136259210) are separate buildings, fenced off. The
// building record: live/work strata LMS3818, built 1999,
// concrete construction, freehold strata, 165 homes
// (EstateBlock/MLS-derived), ~7,000 sq ft of amenity space —
// woodshop, metalworking/machine shop, pottery, print, photo/
// darkroom, recording/music studios, performing arts space, gym.
// HERITAGE NEGATIVE, stated plainly: NO CRHP entry exists for
// 289 Alexander (the register's Alexander Street hits belong to
// OTHER buildings — 25 Alexander, the B.C. Market Company
// Building, and 475/487 Alexander, the Japanese Hall & School —
// both fenced off, the ART-125 check-the-hit rule), and the
// building is not on the Vancouver Heritage Register.
// DISCLOSED conflicts, never settled silently: storeys — OSM
// levels=12 vs MLS building data "Num Storeys: 11" / EstateBlock
// "11-storey" vs a rental listing's "10 Storeys" — the portrait
// follows the photographs; units — 165 homes vs the rental
// listing's "120 Units" — disclosed. The architect was not found
// in any inspected source — stated as a negative, not guessed.
//
// Portrait: the SOUTH (Alexander Street, address) elevation,
// west at LEFT — the red-brown brick west wing with two columns
// of recessed balcony loggias and its narrow white-framed window
// strip, the central pale silver-grey glazed bay (aluminium
// curtain wall, horizontal floor bands of wide dark panes over
// ribbed spandrel panels) rising full height, the red-brown
// brick east wing of wide punched white-framed windows, the
// set-back penthouse level in pale cladding with its dark glass
// band and rooftop planters over the west wing, the ground floor
// with the entrance recessed under the glazed bay's corrugated
// spandrel band between concrete planters, storefront glazing in
// the west wing and the wide louvre panel in the east wing.
// Grounded in the building's own photographs: the MLS R3165969
// gallery (unit 429, jackrealty.ca) — its street elevation
// (sha256 5382571b...) judged full-size sequentially with native
// PIL crops of the entrance and ground floor (the ART-105 rule:
// sequential reads + PIL crops only); the same gallery's
// photograph of the St. Lawrence restaurant building is a
// NEIGHBOUR shot, fenced off (the ART-115 neighbour-photo trap
// class), and its rooftop parking-court photograph grounds the
// roof character only. A Commons geosearch (300 m) returned 50
// files, NONE depicting The Edge — the nearest depict The Iron
// Works, the fenced 41 m neighbour. All downloads hash-verified
// before grounding (the ART-117 rule).
//
// SIGN AUDIT: NO lettering is portrayed. No permanent facade
// lettering is glyph-verifiable in any inspectable photograph:
// the entrance transom may carry the address numerals but they
// are not legible at native resolution in the grounding
// photograph — recorded, not transcribed (the ART-118 '305'
// rule); the west storefront's posters are tenant dressing,
// recorded not transcribed (the ART-122 rule).
//
// Build: six generated panels (1920x1280, all accepted on
// sequential visual audit) joined by integer translation only
// into a 4398x2444 master (3 cols x 2 rows, per-column stacking —
// each column's bottom panel directly under its own top panel);
// DISCLOSED join defects: base shortfalls of 132 background rows
// under the west column and 33 under the centre column (the
// ART-125 background-row remedy), a roofline step at the east
// penthouse fragment (panel-rt dealt it as a small louvred block
// on a brick pier), and the loggia rhythm changing scale across
// the west seam (panel-lt dealt two wide loggia columns,
// panel-lb three narrower ones). Background flattening to
// family plum (1,161,864 px, flat-core count asserted
// unchanged); interior plum pockets measured at 52,282 px in
// 3,220 components and classified dealt window glass, loggia
// depth and see-through texture — the ART-120 leak class (plum
// streaks inside solid band courses) measured ZERO on visual
// audit, correction 0 px. Uniform-stride line plans to exactly
// 2x the draw rect (3868x4519): columns shed at usage 0/1, rows
// grown at usage 1/2, every source line used at most twice; the
// built asset passed visual audit (the ART-119 rule). Exactly
// one lit window ships (a glazed-bay pane in panel-cb). The lit
// invariant is FIELD-SCOPED (the ART-111/116 precedent): the
// pane is a gradient amber fill (median (219,144,77),
// percentiles r 200..243 / g 124..168 / b 59..97) with bright
// speckles, so the calibrated FLAT-CORE box (r 200..240,
// g 125..170, b 55..100, r-b>=115, r-g>=55 — the brick sits at
// g<=110 and is excluded) counts the pane's flat mid-tones and
// frame fringe: exactly 23,101 px on the asset, ALL inside the
// pane field x 1853..2064, y 2702..2917, ZERO outside it (on the
// master, every flat-core component sits inside the field —
// none anywhere else in any panel). The audit invariant counts
// 353 named polygons with exactly 111 dressed; the null example
// moves to Portland Hotel (way 224056913).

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

// audit: 353 named polygons, exactly 111 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// The Edge identity
const te = DTES_BUILDINGS.find((b) => Number(b.id) === 255837632);
check('geometry carries way 255837632', !!te);
check('way 255837632 is named The Edge', te && te.name === 'The Edge');
check('buildingArtKey resolves The Edge to the-edge',
  buildingArtKey({ id: 255837632 }) === 'the-edge');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/the-edge.png';
check('asset exists at client/assets/buildings/the-edge.png', existsSync(assetPath));
const bnd = boundsOf(255837632);
const rect = buildingArtRect({ id: 255837632, name: 'The Edge', bounds: bnd, heightPx: heightPx(255837632, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(255837632, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, grey = 0, dark = 0, brick = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 198) + Math.abs(g - 205) + Math.abs(b - 208) <= 90) grey++;
    if (Math.max(r, g, b) < 95) dark++;
    if (r > 100 && r < 210 && g > 30 && g < 110 && b < 80) brick++;
    if (r >= 200 && r <= 240 && g >= 125 && g <= 170 && b >= 55 && b <= 100 && (r - b) >= 115 && (r - g) >= 55) {
      lit++;
      if (!(x >= 1845 && x <= 2072 && y >= 2694 && y <= 2925)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`curtain-wall grey present at ${(100 * grey / total).toFixed(1)}% (>= 5%)`,
  grey / total >= 0.05);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 30%)`,
  dark / total >= 0.30);
check(`red-brown brick present at ${(100 * brick / total).toFixed(1)}% (>= 10%)`,
  brick / total >= 0.10);
check(`exactly one lit window ships (${lit} flat-core px === 23101, zero outside the pane field)`,
  lit === 23101 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
