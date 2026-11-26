// RFC-004 ART-144 — Hazelwood Hotel (way 297426488).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..143 discipline):
// way 297426488 is ONE whole building=hotel polygon,
// ~16.3 x 37.5 m — the five-storey (plus basement)
// Edwardian SRO hotel on the south side of East
// Hastings between Gore and Dunlevy. Live OSM v5
// carries building:levels 5, start_date 1911 and a
// heritage:website pointing at the Vancouver Heritage
// Foundation's site-finder page for 342 E Hastings —
// VERIFIED as this building (its City of Vancouver
// photograph is this facade). ADDRESS CONFLICT
// disclosed, never settled: the Statement of
// Significance, the Heritage Conservation Plan
// (McGinn, for BC Housing's SRO Renewal Initiative),
// the site finder and the City heritage-sites dataset
// all say 342 E Hastings; the operator (PHS), BC
// Housing's SRO lists and a City FOI list say 344 E
// Hastings; the building's own storefront transoms
// carry 342 (east tenancy) and 346 (west tenancy) —
// the frontage spans 342-346 and every source is
// carried. DATE SPLIT disclosed: OSM, PHS and the
// site finder say 1911; the SoS construction date
// and the CAEE seismic paper say 1912; the plan
// itself says 'Built in 1911-1912' and 'dating from
// 1912'. ARCHITECT FOUND: Thomas Hooper (the SoS's
// register field; the plan concurs). BUILDER: the
// SoS says unknown; the site finder names the
// contractor J.J. Frantz ($75,000, 120 rooms) — both
// carried. UNITS: 120 rooms as built (site finder)
// vs 107 units today (PHS; the City's 2023 FOI list
// names the operator then as MPA Society; PHS since
// June 2024). STOREYS AGREE everywhere: 5. HERITAGE
// STATUS stated plainly: Vancouver Heritage Register
// C-listing (added May 2013; City dataset eval C,
// municipal designation No, HRA No); the SoS records
// Recognition: Not Recognized, and the name and both
// addresses are ABSENT from the full CRHP-derived
// list (0 hits) — a register listing, not a
// designation. Heritage Award of Recognition 2017
// for the exterior restoration. Character-defining
// elements (SoS + plan s1.3): no setbacks; rectangular
// massing, two side light courts, flat roof; detailed
// buff brick (now painted beige); four levels of
// twinned windows flanking a centre column of single
// windows in original wood frames; the sheet-metal
// cornice and articulated parapet; the storefront's
// free-standing classical Doric columns and flanking
// Doric end piers, the facade carried on steel
// I-beams. The portrait deals the HASTINGS (north)
// elevation in its restored state, grounded in three
// photographs judged sequentially: the City of
// Vancouver photograph on the site-finder page
// (sha256 1ea2627c...) and two operator photographs
// (sha256 43afab76..., 5871b772...). SIGN AUDIT: the
// T-form blade sign IS portrayed — HAZELWOOD across
// the arm, HOTEL down the drop, silver block letters
// on dark panels, a small maple-leaf device at the
// drop's foot — glyph-verified letter by letter on a
// native crop; it is the building's own permanent
// name sign and a heritage conservation item (plan
// s3.2.17: the 1940s-era neon sign, reconstructed
// under the SRO renewal from the 1947 photograph) —
// the ART-140/141 rule. Transom numerals 346 (west)
// and 342 (east) portrayed, glyph-verified on native
// crops (346 corroborated by the c.1920s photograph's
// twin 346 storefront numerals; 342's 3 partly behind
// a mullion, completed from the documented address —
// the ART-141 fragments rule, disclosed). RECORDED,
// not transcribed: the painted HOTEL HAZELWOOD ghost
// sign on the EAST side wall (c.1920s photograph —
// undrawn elevation, historic state); the Pigeon
// Park Savings blade sign and all tenant lettering
// (dressing); the thrift-store signage (the eastern
// neighbour's fabric, fenced). Dealt variations
// disclosed: a panelled frieze band under the cornice
// (the cornice's own articulation); two faint
// vertical brick seams flanking the centre column;
// the sign drop pointed at its foot where the
// photograph shows a flat foot; the lit window's
// patterned curtain texture. Build: master-b
// accepted; master-a REJECTED (its sign drop dealt
// H-O-T-E plus the leaf — the L missing, a wrong
// text no permutation can repair, the ART-139 rule).
// Content 1081x1720 flattened to the family plum
// from the master's own plum (73,23,66) (191,578 px;
// tight-amber unchanged 9,444 before and after);
// interior plum 0 px — facade leak ZERO. Placement:
// UNIFORM-STRIDE SHED preserving aspect
// (1081x1720 -> 1045x1663) pasted CENTRED on the
// 1045x2452 canvas (the ART-137/139 shape); the
// built asset passed visual audit (whole building
// present, sign and transom numerals legible). The
// lit invariant is FIELD-SCOPED (the ART-141/142
// shape): asset tight-amber totals 8,783 px = 8,781
// inside the one lit window's field (x 488..557,
// y 951..1122 — the centre single window of the
// second floor from the top, both sashes) + exactly
// 2 strays (one 2 px buff-brick glint at
// (710..711, 1129), the ART-140 glint class,
// disclosed). The audit invariant counts 353 named
// polygons with exactly 128 dressed; the null
// example moves to BLUESKY Chinatown (way 295869691).
// Fossils disclosed, not cleaned: the '(The Packing
// House)' null-check label carried by 109 older
// suites now fronts way 295869691; WO34's stale
// 'registry dresses exactly 100 footprints' label
// stands at operative 131.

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

// audit: 353 named polygons, exactly 128 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 143 named polygons dressed', dressedNamed.length === 143);

// Hazelwood Hotel identity
const hh = DTES_BUILDINGS.find((b) => Number(b.id) === 297426488);
check('geometry carries way 297426488', !!hh);
check('way 297426488 is named Hazelwood Hotel',
  hh && hh.name === 'Hazelwood Hotel');
check('buildingArtKey resolves the hotel to hazelwood-hotel',
  buildingArtKey({ id: 297426488 }) === 'hazelwood-hotel');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1031493991);
check('geometry carries way 1031493991 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1031493991'})`,
  buildingArtKey({ id: 1031493991 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/hazelwood-hotel.png';
check('asset exists at client/assets/buildings/hazelwood-hotel.png', existsSync(assetPath));
const bnd = boundsOf(297426488);
const rect = buildingArtRect({ id: 297426488, name: 'Hazelwood Hotel', bounds: bnd, heightPx: heightPx(297426488, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297426488, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, buff = 0, grey = 0, white = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 165 && r <= 240 && g >= 140 && g <= 220 && b >= 90 && b <= 175 &&
        (r - g) >= 8 && (r - g) <= 45 && (g - b) >= 25 && (g - b) <= 75) buff++;
    if (Math.abs(r - g) <= 18 && Math.abs(g - b) <= 22 && r >= 75 && r <= 205) grey++;
    if (r >= 225 && g >= 225 && b >= 225) white++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 488 && x <= 557 && y >= 951 && y <= 1122) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 55%)`,
  painted / total >= 0.55);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 20%)`,
  dark / total >= 0.20);
check(`buff brick (painted) at ${(100 * buff / total).toFixed(1)}% (>= 15%)`,
  buff / total >= 0.15);
check(`cornice and storefront grey at ${(100 * grey / total).toFixed(1)}% (>= 8%)`,
  grey / total >= 0.08);
check(`sign letter white at ${(100 * white / total).toFixed(1)}% (>= 0.5%)`,
  white / total >= 0.005);
check(`exactly one lit window ships (${lit} tight-amber px === 8783, ${litField} === 8781 inside the lit window field, exactly 2 disclosed brick-glint strays)`,
  lit === 8783 && litField === 8781);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
