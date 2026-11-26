// RFC-004 ART-145 — BLUESKY Chinatown (way 295869691).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..144 discipline):
// way 295869691 is ONE whole building=yes polygon,
// ~37.4 x 39.8 m — the purpose-built rental residence
// on the SE corner of Main and East Georgia, the whole
// CD-1 (553) site of 1,471 m2. The geometry's name is
// the BUILDING's own name (Bosa's BLUESKY rental brand,
// carried on the building's own neon sign), not a
// tenant: Dalina Cafe at the corner is a tenant inside
// it (dressing). Live OSM v3 carries addr 183 East
// Georgia Street, building:levels 7 and the operator's
// own page as website — VERIFIED as this building. NO
// wikidata/heritage tags. DUAL ADDRESS disclosed: the
// City's rezoning and development-permit records and
// CD-1 (553) By-law No. 10787 call the site 633 Main
// Street (183 East Georgia Street) — one corner
// parcel, both carried. ARCHITECT FOUND: Chris
// Dikeakos Architects Inc. (applicant of record for
// DE416715, City Chinatown Historic Area Planning
// Committee and Heritage Commission agendas, June
// 2013). DEVELOPER: Bosa Blue Sky Properties (Main)
// Inc.; operator Bosa Properties. Completed 2016 (BC
// Assessment roll; urbanYVR, April 2016, 'completed').
// STOREY CONFLICT disclosed, never settled: OSM says
// 7 (contradicted by the photographs and every
// design-record source — not followed); the 2012
// rezoning application says 16 storeys (units on
// floors 2-16; the bylaw caps height at 45.7 m); the
// 2013 development-permit application says 15
// storeys; SkyscraperPage says 16 storeys, built
// 2016; the operator's floor plans place units on
// numbered levels 2-18. UNITS CONFLICT disclosed:
// 151 units (2012 rezoning application) vs 191 strata
// lots (2026 BC Assessment roll). HERITAGE NEGATIVE
// proven two ways: the City heritage-sites dataset
// within 300 m returns 74 records, none at 183 E
// Georgia or 633 Main (the E Georgia hits are other
// addresses — London Hotel 208-212, King Block
// 222-226, 252-260, 291-297); the name and both
// addresses return 0 hits in the full CRHP-derived
// list (all 20 'Georgia' hits are other addresses).
// The building stands in the HA-1A Chinatown Historic
// Area — an area zoning that governed its design
// review, not a listing or designation of this 2016
// building. The portrait deals the GEORGIA (north)
// elevation, grounded in four photographs judged
// sequentially: urbanYVR's April 2016 corner view
// (sha256 86bb894c...), the developer's street view
// (sha256 e2222fd3...) and entrance photograph
// (sha256 33a045a8...), and a March 2016 street
// photograph of the Georgia ground floor (sha256
// dbf76359...). The white tower with the red accent
// behind the building in both street views is 188
// Keefer, a NEIGHBOUR (Westbank), fenced. SIGN AUDIT:
// the round projecting neon sign IS portrayed —
// BLUESKY arcing across the top, the single Chinese
// character Jia (U+5BB6, 'home') at the centre,
// CHINATOWN arcing across the bottom, blue neon on a
// dark blue disc — glyph-verified letter by letter
// and character by character on a native crop of the
// developer's entrance photograph; the building's own
// permanent name sign at its entrance (the ART-140/
// 141/144 rule). RECORDED, not transcribed: Dalina's
// fascia signs (tenant dressing); the FITNESS CENTRE
// window graphic (amenity signage, dressing); the
// FOR RENT leasing boards (temporary dressing).
// Build: master-c accepted (massing as photographed);
// master-a REJECTED (some seventeen brick rows and a
// full-height tower strip — massing inflated past the
// documented sixteen storeys); master-b REJECTED (the
// one-floor pale top band dealt as a three-storey
// blank wall; full-width balcony rails the photographs
// do not show). Master-c's sign centre glyph dealt
// the WRONG character (Tang U+5510) — repaired by the
// stencil fallback: the wrong glyph erased inside its
// cell and master-a's Jia — verified glyph by glyph
// against the photograph — stamped in its place,
// nothing outside the glyph cell changed. Content
// 1516x1148 flattened to the family plum from the
// master's own plum (75,21,71) (1,177,043 px; the
// warm-lit family unchanged 9,391 before and after);
// interior plum 287 px in 3 slivers at the cafe
// storefront head (background under the canopy line —
// storefront see-through class; facade leak ZERO).
// Placement: UNIFORM-STRIDE GROW per axis (1516x1148
// -> 2394x2260, every source line used 1-2 times)
// pasted CENTRED on the 2394x2612 canvas (the
// ART-137/139 shape); the built asset passed visual
// audit (whole building present, sign legible, the
// stamped Jia reading correctly at asset scale). The
// lit invariant is FLAT (the ART-143 shape): the
// warm-lit family totals exactly 29,282 px, all of it
// in the dealt lit windows and the cafe interior —
// that colour family occurs nowhere else in the
// portrait, so there are no strays to scope. Dealt
// variations disclosed: the glass upper mass dealt
// over the west ~28% of the frontage; the sign dealt
// at the entrance bay at the west end of the Georgia
// face at the dealt cell's scale, its centre glyph in
// outline neon (the stencil's own rendering); the
// disc's inner field flattened where the wrong glyph
// was erased. The audit invariant counts 353 named
// polygons with exactly 129 dressed; the null example
// moves to the Scholar's Study & Courtyard (way
// 298855118 — the geometry's own name string is
// double-encoded and is carried programmatically).
// Fossils disclosed, not cleaned: the '(The Packing
// House)' null-check label carried by 109 older
// suites now fronts way 298855118; WO34's stale
// 'registry dresses exactly 100 footprints' label
// stands at operative 132.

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

// audit: 353 named polygons, exactly 129 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 143 named polygons dressed', dressedNamed.length === 143);

// BLUESKY Chinatown identity
const bc = DTES_BUILDINGS.find((b) => Number(b.id) === 295869691);
check('geometry carries way 295869691', !!bc);
check('way 295869691 is named BLUESKY Chinatown',
  bc && bc.name === 'BLUESKY Chinatown');
check('buildingArtKey resolves the residence to bluesky-chinatown',
  buildingArtKey({ id: 295869691 }) === 'bluesky-chinatown');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1031493991);
check('geometry carries way 1031493991 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1031493991'})`,
  buildingArtKey({ id: 1031493991 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/bluesky-chinatown.png';
check('asset exists at client/assets/buildings/bluesky-chinatown.png', existsSync(assetPath));
const bnd = boundsOf(295869691);
const rect = buildingArtRect({ id: 295869691, name: 'BLUESKY Chinatown', bounds: bnd, heightPx: heightPx(295869691, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(295869691, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, brick = 0, grey = 0, neon = 0, lit = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 110 && r <= 180 && g >= 48 && g <= 105 && b >= 35 && b <= 90 &&
        (r - g) >= 40 && (g - b) >= 5) brick++;
    if (Math.abs(r - g) <= 18 && Math.abs(g - b) <= 22 && r >= 75 && r <= 205) grey++;
    if (b >= 110 && (b - r) >= 55 && (b - g) >= 25 && r <= 120) neon++;
    if (r >= 225 && g >= 175 && g <= 225 && b >= 80 && b <= 150 && (r - b) >= 85) lit++;
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 55%)`,
  painted / total >= 0.55);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 20%)`,
  dark / total >= 0.20);
check(`red-brown brick at ${(100 * brick / total).toFixed(1)}% (>= 15%)`,
  brick / total >= 0.15);
check(`pale top band and glass frame grey at ${(100 * grey / total).toFixed(1)}% (>= 5%)`,
  grey / total >= 0.05);
check(`neon sign blue at ${(100 * neon / total).toFixed(2)}% (>= 0.25%)`,
  neon / total >= 0.0025);
check(`the lit windows and cafe glow ship flat (${lit} warm-lit px === 29282, the colour family of the dealt lit windows and cafe interior, occurring nowhere else in the portrait)`,
  lit === 29282);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
