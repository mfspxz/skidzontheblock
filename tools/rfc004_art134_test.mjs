// RFC-004 ART-134 — The Packing House, 21 Water Street (way
// 136251338), the six-storey MAIN BLOCK of the Swift Canadian
// Packing House and Office Building (CRHP 2523, the WHOLE
// COMPLEX, recognized 2003/01/14, DhRs-219). The fencing inverts
// from ART-123: the 1918 two-storey EAST ADDITION (way 136251324)
// is this lane's fenced neighbour sharing the party edge. The
// way's wikidata Q102361160 denotes the WHOLE COMPLEX (ART-123's
// check, re-verified against this way's polygon) — checked, not
// inherited as this block alone. The register's history: the
// original 1912 building, designed by Swift and Company's own
// Construction Department (in-house designer — no external
// architect is named in any inspected source, stated plainly),
// was a four-storey meat warehouse and packing plant; two
// storeys were added in 1925, giving the six storeys plus
// basement the way carries (building:levels=6, height=21,
// operator Low Tide Properties). The main block's own
// character-defining elements from the register's list: high-
// fire pressed brick with narrow mortar joints on the front
// facade (common red brick on the rear and west), a regular
// grid of window openings, precast concrete sills and window
// corner block detailing, stepped parapets, and the ghosting
// of 'Swift Canadian Co.' signs. Name variants disclosed,
// never normalized: Swift Canadian Packing House (and Office
// Building) / The Packing House / 21 Water; the register's
// other names 'Swift Canada Building No. 1' / 'No. 2' do not
// say which number denotes which block. Address conflict
// disclosed: 21 Water (the register; this way; the operator)
// vs 1 Water (the addition way's tag; gastown.org for the
// complex). PHOTOGRAPHS (sequential reads + PIL crops only):
// the operator's own gallery frame of the Water Street
// elevation at dusk (sha256 32b2c9cd…, from ART-123's verified
// scratch); three Commons frames by Joe Mabel — 01 (sha1
// d20742e5…, verified against the Commons record: the whole
// complex from Maple Tree Square, the main block at full
// height), 02 (the Water Street elevation from the west), and
// 03 (a close-up of the raised sign); the register's oblique
// view; and a 1944 VPL frame (massing only — its east-
// elevation 'SILVERLEAF LARD' and "Swift's Premium BACON"
// signs are a historic state on an undrawn elevation:
// recorded, not transcribed). SIGN AUDIT: the raised brass
// serif CANADIAN letters with LIMITED centred beneath,
// mounted on the bare brick between the floor-3 and floor-4
// window rows, are glyph-verified letter-by-letter from
// Commons 03 → PORTRAYED. 'SWIFT' is NOT glyph-legible in any
// inspectable photograph of this elevation (a faint painted
// patch only, in the operator's photograph): recorded, not
// transcribed (the ART-123 rule). The entrance canopy's
// '21 / THE PACKING HOUSE' lettering, the Aesop storefront
// and the '21' banner are tenant/operator dressing —
// recorded, not transcribed; the canopy is dealt plain. The
// proposed 'Seesaw Unicorn' mural (DP-2026-00279) is a
// temporary-installation proposal — not fabric, not
// portrayed. The portrait is the SOUTH (Water Street)
// elevation, west at LEFT. Build: master-b flattened in two
// measured steps (background flat (90,36,86); content bbox at
// dist > 30 from family plum, outside -> plum, inside
// dist <= 20 -> plum; the calibrated lit count asserted
// unchanged), with one disclosed FLOOR-UNIT DUPLICATION —
// the master dealt four upper window rows, so a copy of the
// top floor unit was inserted above the second row, giving
// the documented five rows and landing the sign band between
// the floor-3 and floor-4 rows as photographed — then GROWTH
// on both axes, lines intersecting the lit-window field
// emitted exactly once, every other line at most twice. The
// dealt parapet step is more pronounced than the photographs'
// shallow step (dealt variation disclosed). Interior plum
// pockets measured: 1,752 px, diffuse anti-alias and shadow
// speckle across every floor band — leak class ZERO. The lit
// predicate is FIELD-scoped (the ART-123/128 practice): the
// sign's own brass highlights ((255,206,90)-family) share the
// lit fill's amber family, so the facade-wide calibrated
// count (34,546 px) exceeds the field count; the exact
// assertion is the field's 12,905 px. Supersedes ART-133's
// audit: the slice audit in ART-021..133 now counts 353 named
// polygons with exactly 120 dressed; the null example moves
// to the Stanley Hotel — the geometry carries its name (way
// 136251337).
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

// audit: 353 named polygons, exactly 120 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 121 named polygons dressed', dressedNamed.length === 121);

// The Packing House identity — the name is read from the
// geometry, never retyped.
const ph = DTES_BUILDINGS.find((b) => Number(b.id) === 136251338);
check('geometry carries way 136251338', !!ph);
check('way 136251338 is named The Packing House in the geometry',
  !!ph && ph.name === 'The Packing House');
check('buildingArtKey resolves The Packing House to the-packing-house',
  buildingArtKey({ id: 136251338 }) === 'the-packing-house');
check('the east-addition fence (way 136251324) stays dressed as swift-canadian-packing-house-extension',
  buildingArtKey({ id: 136251324 }) === 'swift-canadian-packing-house-extension');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1369715860);
check('geometry carries way 1369715860 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1369715860'})`,
  buildingArtKey({ id: 1369715860 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/the-packing-house.png';
check('asset exists at client/assets/buildings/the-packing-house.png', existsSync(assetPath));
const bnd = boundsOf(136251338);
const rect = buildingArtRect({ id: 136251338, name: ph.name, bounds: bnd, heightPx: heightPx(136251338, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(136251338, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, brick = 0, gold = 0, litAll = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (r >= 60 && r <= 150 && g >= 25 && g <= 80 && b >= 25 && b <= 80 && (r - b) >= 15) brick++;
    if (r >= 150 && g >= 100 && b <= 95 && (r - b) >= 90) gold++;
    if (r >= 235 && g >= 150 && b >= 80 && b <= 130 && (r - b) >= 120) {
      litAll++;
      if (x >= 718 && x <= 846 && y >= 1302 && y <= 1441) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 60%)`,
  painted / total >= 0.60);
check(`pressed brick at ${(100 * brick / total).toFixed(1)}% (20-28%)`,
  brick / total >= 0.20 && brick / total <= 0.28);
check(`sign brass at ${(100 * gold / total).toFixed(1)}% (0.3-1%)`,
  gold / total >= 0.003 && gold / total <= 0.01);
check(`exactly one lit window ships (${litField} lit px === 12905 inside the lit-window field; ${litAll} calibrated px facade-wide, the difference being the sign's own documented brass — field-scoped per ART-123/128)`,
  litField === 12905 && litAll === 34546);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
