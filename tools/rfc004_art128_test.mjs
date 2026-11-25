// RFC-004 ART-128 — Portland Hotel (way 224056913).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..127 discipline): way 224056913 is ONE
// building, the NEW Portland Hotel, 20 West Hastings Street,
// Vancouver V6B 1G6 — live OSM: building=hotel, building:levels
// =10, building:flats=88, amenity=social_facility, operator
// "Portland Hotel Society Community Services Society". The
// operator:wikidata tag Q17092512 denotes the OPERATOR society,
// NOT the building — checked, not inherited (the ART-123 rule);
// the building carries NO wikidata or heritage tag of its own.
// Ten storeys of self-contained supportive housing by Nick
// Milkovich Architects Inc. with Arthur Erickson; landscape
// Cornelia Hahn Oberlander; structure C.Y. Loh & Associates
// (Guidebook to Contemporary Architecture in Vancouver, 2010,
// pp. 42-43); ground-floor cafeteria open to the public, entrance
// courtyard with an opaque glass wall and a waterfall, roof
// garden at the rear. HERITAGE NEGATIVE stated plainly: NO CRHP
// entry for this building, and it is not on the Vancouver
// Heritage Register. NAME TRAP (the ART-092 pattern in new
// form): the register search hit for this name is CRHP id 5095,
// the Pennsylvania Hotel, 412 Carrall Street (1906, William T.
// Whiteway), whose Other Name(s) include "Portland Hotel" —
// that building was once called the Portland and the Portland
// Hotel Society bought IT in 2001 for restoration; it is a
// DIFFERENT building, fenced off entirely, photographs included.
// The society's name descends from the ORIGINAL Portland Hotel
// (the 1991 DERA conversion named after Portland, Oregon; PHS
// founded 1993); PHS's own listing for this building says
// "Named after our first establishment"; City records call it
// the NEW Portland Hotel; the geometry name is "Portland Hotel".
// CONFLICTS DISCLOSED, never settled silently: completion 1999
// (Guidebook; Canadian Architect; TCLF "relocated a short
// distance in 1999") vs 2000 (City Non-Market Housing Inventory;
// City 2007 supportive-housing strategy; the Erickson
// obituary); storeys 10 (OSM; City strategy; TCLF; a 2023 City
// DP report) vs 9 (one press account) — the portrait follows
// 10; units 86 (City inventory + strategy) vs 87 (a 1998 City
// program doc; one press account) vs 88 (OSM flats; the 2023 DP
// report); the Feb 1997 council lease report (60-year lease,
// site acquired 1994) planned 72 units — a planning-stage
// number, disclosed as such. Portrait: the NORTH (West
// Hastings, address) elevation, west at LEFT — pale silvery-
// grey vertically ribbed metal panel cladding (the Guidebook's
// "robust metal cladding", "variegated street elevation"),
// four projecting glazed bay stacks with warm bronze-brown
// spandrel panels, narrow vertical slit windows in the flat
// fields, the top two floors stepped back under a sloped metal
// mansard cap with dormer windows, the tall glazed cafeteria
// ground floor with a recessed central entrance. Grounded in
// the OPERATOR'S OWN photograph of this elevation (PHS's
// Portland Hotel listing, 700x467, sha256 8f28ab44...), judged
// sequentially with native PIL sampling (the ART-105 rule).
// FENCED: the Commons "18 West Hastings" photograph depicts
// the Burns Block (ART-113's building); both Commons panoramio
// "Skid Row" frames are East Hastings scenes with junk GPS;
// the white-brick building at the grounding photograph's left
// edge is an unidentified NEIGHBOUR; no Commons file depicts
// this building (geosearch 300 m, 50 files). SIGN AUDIT: NO
// lettering portrayed — no permanent facade lettering is
// documented or glyph-legible in the grounding photograph;
// the bunting flags across the bays are dressing. Build:
// master-a accepted (master-b rejected: square punched windows
// dealt across the flat fields where the photograph carries
// only slit windows, three bay stacks for the photographed
// four-plus, the entrance dealt at the far left); background
// flattening (144,131 px, tight + flat-core asserted
// unchanged); interior plum pockets 1,749 px in 334 components
// (largest 53) classified anti-alias speckle in the glass/
// mullion texture — the ART-120 leak class measured ZERO,
// correction 0 px; uniform growth plans on both axes (the lit
// pane's lines at exactly once, every other line at most
// twice) to exactly 2x the draw rect (2479x2458); the built
// asset passed visual audit (the ART-119 rule). LIT INVARIANT
// HONESTLY SCOPED (the ART-122/125 precedent): the bronze
// spandrels share the lit pane's amber family — the family
// tight box counts 94,192 px on the asset, disclosed; the
// calibrated flat-core box (r>=242, g 175..215, b 70..125,
// r-b>=125 — the pane fill's median (253,190,114) against the
// spandrels' (235,158,121)) isolates exactly 1,157 px in the
// one lit pane's 8 mullion components, ALL inside field
// x 857..985, y 771..823, zero strays. The audit invariant
// counts 353 named polygons with exactly 112 dressed; the
// null example moves to the Dr. Sun Yat Sen Classical Chinese
// Garden Gift Shop (way 298855112).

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

// audit: 353 named polygons, exactly 112 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Portland Hotel identity
const ph = DTES_BUILDINGS.find((b) => Number(b.id) === 224056913);
check('geometry carries way 224056913', !!ph);
check('way 224056913 is named Portland Hotel', ph && ph.name === 'Portland Hotel');
check('buildingArtKey resolves Portland Hotel to portland-hotel',
  buildingArtKey({ id: 224056913 }) === 'portland-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/portland-hotel.png';
check('asset exists at client/assets/buildings/portland-hotel.png', existsSync(assetPath));
const bnd = boundsOf(224056913);
const rect = buildingArtRect({ id: 224056913, name: 'Portland Hotel', bounds: bnd, heightPx: heightPx(224056913, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(224056913, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, metal = 0, dark = 0, bronze = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mn >= 130 && mx - mn <= 45) metal++;
    if (mx < 95) dark++;
    if (r >= 140 && r <= 215 && g >= 85 && g <= 160 && b >= 45 && b <= 110 && (r - b) >= 55) bronze++;
    if (r >= 242 && g >= 175 && g <= 215 && b >= 70 && b <= 125 && (r - b) >= 125) {
      lit++;
      if (!(x >= 849 && x <= 993 && y >= 763 && y <= 831)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 90%)`,
  painted / total >= 0.90);
check(`pale ribbed metal cladding at ${(100 * metal / total).toFixed(1)}% (>= 28%)`,
  metal / total >= 0.28);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 38%)`,
  dark / total >= 0.38);
check(`bronze spandrel panels at ${(100 * bronze / total).toFixed(1)}% (>= 3%)`,
  bronze / total >= 0.03);
check(`exactly one lit window ships (${lit} flat-core px === 1157, zero outside the lit-pane field)`,
  lit === 1157 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
