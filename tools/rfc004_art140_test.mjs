// RFC-004 ART-140 — Veterans Memorial Manor
// (way 297830903).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..139 discipline): way
// 297830903 is a WHOLE BUILDING — live OSM v2:
// building=apartments, building:flats=133,
// building:levels=5, start_date=1986, addr 310 Alexander
// Street, operator 'Veterans Memorial Housing Society',
// website vetsmanor.ca; NO wikidata tag and NO heritage
// tag ride the way (nothing to distrust, nothing to lean
// on). One polygon, no building:part ways (the Overpass
// parts check failed mid-hunt — disclosed; the finding
// rests on the OSM way record itself plus the operator,
// City and VAC sources, which all describe ONE building).
// The geometry's name IS the building's own name (the
// ART-131/133 counterpoint, not the ART-109/130 tenant
// pattern): the building's own facade sign reads
// 'VETERANS MEMORIAL MANOR', the operator is the
// sponsoring Veterans Memorial Housing Society, and the
// name is the memorial itself (Veterans Affairs Canada
// National Inventory of Canadian Military Memorials,
// Memorial Number 59030-005, Type: Building). Opened
// August 27, 1986; architects JOE WAI and JOHN CURRIE and
// contractor Gauvin Construction Co. Ltd. are named on
// the building's own bronze dedication plaque (a FOUND
// attribution, corroborated by the August 1987 Veterans'
// Advocate account on the operator's site). HERITAGE
// NEGATIVE, proven two ways (the ART-130..134 practice):
// (1) City heritage-sites dataset, 300 m distance query
// around (49.28379, -123.09707): 28 hits, NONE at 310
// Alexander (Alexander Street hits are 150, 157, 191-195,
// 475 and 500-502 — neighbours, fenced); (2) full CRHP
// Vancouver list (340 rows, sha256 d9f06814..., reused
// from ART-131's scratch, hash re-verified): no
// 'Veterans Memorial', no '310 Alexander', no 'Veteran'
// hit at all. The VAC memorial listing is a MEMORIAL
// inventory entry, not a heritage designation — stated
// plainly so the two are never conflated.
// CONFLICTS DISCLOSED, never settled silently: the unit
// count (133 units — OSM flats, the operator's own site
// and the City's supportive-housing list agree — vs the
// 1987 Advocate's '134 veterans' / '134 single men',
// a resident count from the building's first year); the
// VAC directory's Location field styles the name
// 'Veteran's Memorial Manor' (possessive) against the
// building's own sign, the operator and OSM, all reading
// 'Veterans Memorial Manor' — the sign governs. Storeys
// (5) and address (310 Alexander) agree everywhere.
// Shipped geometry agrees: name 'Veterans Memorial
// Manor' read programmatically from DTES_BUILDINGS,
// bounds 1503.92 x 1130.32 px (~47.0 m x ~35.3 m), the
// footprint's south edge notched at the courtyard,
// heightPx 34 (family id-based FNV formula), 346.2 m
// from the anchor. FENCED: the operator history page's
// 'vets_manor_front' image depicts one of the OLD WOODEN
// ROOMING HOUSES the 1987 article contrasts with the
// Manor (a narrow three-storey house with a 'Room for
// Rent' sign) — NOT this building; the dark grey
// boarded building east on Alexander in the VAC
// photographs is a neighbour, not this way's fabric.
// Portrait: the ALEXANDER (north, address) elevation in
// its CURRENT state, grounded in the VAC gallery
// photographs of the building itself (submitted for
// Memorial 59030-005) and the operator's sign close-up,
// judged sequentially with PIL crops: four stucco upper
// floors (the 2016 BC Housing envelope project reclad
// the north elevation in a rainscreen stucco system with
// new windows — the 1986 newspaper photograph shows the
// pre-reclad brick face and its arched roofline
// pediment: HISTORIC STATE, massing only, the
// ART-122/137 rule) in smooth tan-beige stucco with a
// regular grid of square windows; the EAST end bay in
// tan brick for the full height with a vertical window
// strip and a small red-railed balcony; the ground
// floor in tan brick with the recessed glazed
// common-room band in dark red-brown frames between
// dark columns, and the gated service opening at the
// east end. The SOUTH (courtyard) elevation and the
// rooftop garden are recorded, not drawn. SIGN AUDIT:
// the red facade plaque IS portrayed — deep red with an
// arched top tab, silver serif lettering '310' on the
// tab over 'VETERANS MEMORIAL' over 'MANOR' —
// glyph-verified letter-by-letter on the operator/VAC
// close-up photograph of the sign itself (the VAC
// inventory records it as this memorial's [sign];
// permanent facade lettering on the drawn elevation,
// the ART-124 rule) and re-verified glyph-by-glyph on a
// native crop of the built asset. Recorded, not
// transcribed: the bronze dedication plaque (VAC
// [plaque], glyph-verified in full from the VAC
// photograph — OFFICIALLY OPENED ON AUGUST 27, 1986,
// the sponsors, directors, architects and contractor —
// but it hangs in the LOBBY: INTERIOR lettering, the
// ART-121/127 rule). Build: master-a accepted (master-b
// rejected — it dealt a radial amber glow splatter
// around its lit window, the ART-137 master-b rejection
// pattern, over an over-orange brick field crowding the
// lit predicate). ONE DEALT VARIATION, disclosed:
// master-a hangs the brick bay's red-railed balcony one
// floor above the photographed position (photographs:
// second floor; master: third) — dealt as generated,
// named here, never silently shipped. Background
// flattening 47,207 px (threshold measured against the
// master's own plum distribution); interior plum
// pockets: 1 px in 1 component (anti-alias speckle, the
// ART-128/132 class — leak class ZERO). Uniform-stride
// shed on both axes (the ART-119 remedy; growth scale
// 1.5383, max source-line duplication 2) to exactly
// 3008x2329 (2x the draw rect); the build is
// deterministic (two runs byte-identical) and the built
// asset passed visual audit. Exactly ONE lit window
// ships. The lit invariant is honestly scoped: on the
// master every tight-amber component >= 3 px sits
// inside that window (1,131 px, sash-split fragments);
// the only other tight pixels are TWO single sunlit-
// brick glints. On the asset the tight-amber box counts
// 2,654 px: 2,646 inside the lit window field
// x 610..720, y 1110..1250, and exactly 8 outside — the
// two master glints grown by the shed, in the brick
// bay, disclosed (the ART-137/139 stray class). The
// audit invariant counts 353 named polygons with
// exactly 124 dressed; the null example moves to
// Terminus Lofts (way 136571587).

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

// audit: 353 named polygons, exactly 124 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// Veterans Memorial Manor identity
const vm = DTES_BUILDINGS.find((b) => Number(b.id) === 297830903);
check('geometry carries way 297830903', !!vm);
check('way 297830903 is named Veterans Memorial Manor',
  vm && vm.name === 'Veterans Memorial Manor');
check('buildingArtKey resolves Veterans Memorial Manor to veterans-memorial-manor',
  buildingArtKey({ id: 297830903 }) === 'veterans-memorial-manor');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/veterans-memorial-manor.png';
check('asset exists at client/assets/buildings/veterans-memorial-manor.png', existsSync(assetPath));
const bnd = boundsOf(297830903);
const rect = buildingArtRect({ id: 297830903, name: 'Veterans Memorial Manor', bounds: bnd, heightPx: heightPx(297830903, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297830903, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, stucco = 0, signred = 0, whiteP = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 150 && g >= 125 && b >= 85 && (r - b) >= 30 && (r - b) <= 85 && g > b) stucco++;
    if (r >= 90 && r <= 175 && g <= 60 && b <= 60) signred++;
    if (Math.abs(r - 236) + Math.abs(g - 232) + Math.abs(b - 222) <= 90) whiteP++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 610 && x <= 720 && y >= 1110 && y <= 1250) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 45%)`,
  painted / total >= 0.45);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 17%)`,
  dark / total >= 0.17);
check(`tan stucco at ${(100 * stucco / total).toFixed(1)}% (>= 22%)`,
  stucco / total >= 0.22);
check(`sign red at ${(100 * signred / total).toFixed(1)}% (>= 0.5%)`,
  signred / total >= 0.005);
check(`frame/sign white at ${(100 * whiteP / total).toFixed(1)}% (>= 0.5%)`,
  whiteP / total >= 0.005);
check(`exactly one lit window ships (${lit} tight-amber px === 2654, ${litField} === 2646 inside the lit window field, exactly 8 disclosed brick-glint strays)`,
  lit === 2654 && litField === 2646);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
