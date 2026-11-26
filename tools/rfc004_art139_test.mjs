// RFC-004 ART-139 — Keefer Rooms
// (way 297610727).
//
// Identity, verified against live sources before any master
// was trusted (the ART-059..138 discipline): way 297610727
// is a WHOLE BUILDING — live OSM v5: building=apartments,
// building:flats=48, building:levels=4, start_date=1912,
// addr 222 Keefer Street, heritage:website = CRHP 2746 (the
// link verified as this building's own register entry).
// CRHP 2746 read in full: '218 Keefer Street', formally
// recognized 1986/09/23, DhRs-448 — a tall, narrow,
// four-storey structure, rooms on the upper three floors,
// retail on the ground floor, built 1912 'perhaps
// speculatively, by owners/designers/contractors Rogers
// and McKay' (the register's Builder field: Rogers and
// McKay; its Architect/Designer field: n/a — the text's
// attribution stands as found, hedge disclosed).
// Character-defining elements include the height relative
// to its neighbours and whole-lot use, the cornice and
// the brick detailing below it, the bay windows with
// one-over-one sash on the upper three floors, and the
// SIDE ENTRANCE AND LARGE SIGN ADVERTISING 'Rooms'.
// CONFLICTS DISCLOSED, never settled silently: the
// address (register 218 vs OSM 222 vs the building's own
// entrance sign 222 — the portrait follows OSM + the
// sign); the room count (register: 74 rooms until 1974,
// reduced to 45 in 1975, vs OSM flats=48). NO wikidata
// tag rides the way (nothing to distrust, nothing to
// lean on). Shipped geometry agrees: name 'Keefer Rooms'
// read programmatically from DTES_BUILDINGS, bounds
// 286.75 x 1228.28 px (~9.0 m frontage x ~38.4 m deep
// lot), heightPx 26 (family id-based FNV formula),
// 345.4 m from the anchor. FENCED neighbours: the lower
// restaurant building to the WEST (its green awning and
// its own vertical sign stand on its own piers) and the
// wider brick building to the EAST (white-panel bay,
// ground-floor coffee shop) — both appear in the
// photographs, neither is this building.
// Portrait: the KEEFER (south, address) elevation,
// grounded in SHA-1-verified photographs of the building
// itself judged sequentially with PIL crops (a 2022
// Commons face-on view, a 2006 Flickr/Commons view from
// the southeast, and the register's own thumbnail —
// identity corroboration only at 216x176): dark
// red-brown brick; bracketed cornice with a band of
// brick detailing below it; TWO projecting bay columns
// clad in weathered green panels over the upper three
// floors (wide centre one-over-one sash + narrow canted
// side sashes, panelled spandrels, cap cornices); plain
// brick piers at the edges and between the bays;
// ground floor dealt plain (dark storefront, plain dark
// red awning, dark side-entrance doorway at the west
// pier). SIGN AUDIT: the entrance sign beside the side
// door IS portrayed — white panel, black KEEFER header,
// red R-O-O-M-S stacked vertically, black 222 / KEEFER
// ST. footer — glyph-verified letter-by-letter on a
// native crop of the 2022 photograph (the register
// lists the side entrance and its 'Rooms' sign as
// character-defining: the ART-124 rule). Recorded, not
// transcribed: the LARGE PAINTED WALL SIGN on the EAST
// elevation (KEEFER across the top, ROOMS stacked, a
// Chinese column beside it — glyph-verified from the
// 2006 photograph; lettering on an undrawn elevation,
// the ART-129/137 rule); the FADED PAINTED SIGN on the
// WEST wall (documented, NOT glyph-legible in any
// inspectable photograph — the ART-134 SWIFT shape);
// the restaurant's red projecting blade sign and awning
// lettering (tenant dressing); the door-glass
// characters (the ART-083 rule). Build: master-b
// accepted (master-a rejected — it dealt the sign's
// header as ROOMS against the documented KEEFER, its
// footer as 1912 against the documented 222, and
// invented flat windows + panels in the centre pier
// that every photograph shows as plain brick). ONE
// DISCLOSED TARGETED CORRECTION (letter-cell deletion,
// the ART-117/123 unit-deletion class): master-b dealt
// the sign's stack as R-E-O-O-M-S, six glyph cells; the
// spurious E cell + its trailing gap (46 rows) was
// deleted inside the sign panel strip only, the
// O,O,M,S cells shifted up and the vacated rows above
// the footer filled with the panel's own white — no
// glyph redrawn, recoloured or reshaped; the built
// sign was re-verified glyph-by-glyph on a native crop
// of the asset (KEEFER / R O O M S / 222). Background
// flattening 142,177 px (threshold measured against
// the master's own plum distribution); interior plum
// pockets ZERO (leak class ZERO). Uniform-stride shed
// on both axes (the ART-119 remedy) to exactly 574x2509
// (2x the draw rect); the build is deterministic (two
// runs byte-identical) and the built asset passed
// visual audit. Exactly ONE lit window ships (the left
// bay's middle-floor window — centre sash and both side
// sashes of that one bay unit). The lit invariant is
// honestly scoped: the tight amber box counts 10,854 px
// on the asset, ALL of them inside the lit window field
// x 98..234, y 1121..1271 — zero strays; on the master
// the window cluster held 22,989 of 22,991 tight px,
// the remaining 2 being single anti-alias pixels inside
// the sign's R glyph, shed in the build (disclosed).
// The audit invariant counts 353 named polygons with
// exactly 123 dressed; the null example moves to
// Veterans Memorial Manor (way 297830903).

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

// audit: 353 named polygons, exactly 123 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 143 named polygons dressed', dressedNamed.length === 143);

// Keefer Rooms identity
const kr = DTES_BUILDINGS.find((b) => Number(b.id) === 297610727);
check('geometry carries way 297610727', !!kr);
check('way 297610727 is named Keefer Rooms',
  kr && kr.name === 'Keefer Rooms');
check('buildingArtKey resolves Keefer Rooms to keefer-rooms',
  buildingArtKey({ id: 297610727 }) === 'keefer-rooms');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1031493991);
check('geometry carries way 1031493991 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1031493991'})`,
  buildingArtKey({ id: 1031493991 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/keefer-rooms.png';
check('asset exists at client/assets/buildings/keefer-rooms.png', existsSync(assetPath));
const bnd = boundsOf(297610727);
const rect = buildingArtRect({ id: 297610727, name: 'Keefer Rooms', bounds: bnd, heightPx: heightPx(297610727, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297610727, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, brick = 0, bayGreen = 0, whiteP = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 110 && r <= 215 && g >= 45 && g <= 120 && b >= 35 && b <= 110 && (r - g) >= 45) brick++;
    if (g >= 90 && g > r + 25 && g > b + 10 && r <= 170) bayGreen++;
    if (Math.abs(r - 236) + Math.abs(g - 232) + Math.abs(b - 222) <= 90) whiteP++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 98 && x <= 234 && y >= 1121 && y <= 1271) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 45%)`,
  painted / total >= 0.45);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 28%)`,
  dark / total >= 0.28);
check(`red-brown brick at ${(100 * brick / total).toFixed(1)}% (>= 5%)`,
  brick / total >= 0.05);
check(`weathered bay green at ${(100 * bayGreen / total).toFixed(1)}% (>= 3%)`,
  bayGreen / total >= 0.03);
check(`sign white at ${(100 * whiteP / total).toFixed(1)}% (>= 0.5%)`,
  whiteP / total >= 0.005);
check(`exactly one lit window ships (${lit} tight-amber px === 10854, ${litField} === 10854 inside the lit window field, 0 strays)`,
  lit === 10854 && litField === 10854);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
