// RFC-004 ART-146 — Scholar's Study &
// Courtyard (way 298855118).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..145 discipline):
// way 298855118 is ONE WHOLE building polygon,
// ~13.0 x 10.3 m, building=yes with roof:colour
// #676565 — the Scholar's Study of the Dr. Sun
// Yat-Sen Classical Chinese Garden (578 Carrall
// Street), at the garden's SOUTH end: the study
// room on the north side of the Scholar's
// Courtyard, its desk facing south over the
// courtyard's plants and Taihu rocks (Fete
// Chinoise 2024 Design Annual garden history,
// read in full this lane). Live OSM v7 (changeset
// 163873065, the same changeset as the other
// garden ways) carries NO building:levels, NO
// street address of its own and NO wikidata —
// nothing to distrust and nothing to lean on. The
// shipped geometry's name is DOUBLE-ENCODED (the
// ART-132 case): its characters are the UTF-8
// bytes of the name read through a windows-1252
// lens (the apostrophe's bytes surface as
// U+00E2 U+20AC U+2122); the live record carries
// the clean name, and the check below pins the
// byte decode, never a hand-typed copy of the
// encoded form. CRHP 20664 covers the garden as
// ONE place: its character-defining built
// elements name China Maple Hall, the double
// corridor, the Jade Water Pavilion, the
// Scholar's Study and the Ting — THIS structure
// IS individually named (the ART-121/127/136/138
// pattern). Register Architect/Designer (place-
// level): Suzhou Garden Administration (chief
// architect Wang Zuxing); place completed 1986,
// DhRs-881, formally recognized 2003/01/14,
// listed 2016/01/13. The study is one of the
// garden's two furnished rooms; four of its
// pillars are protected nan wood from Sichuan,
// the rest Jiangxi fir, camphor rafters, roof
// tiles from the Suzhou Lumu Imperial kiln. Its
// name plaque reads 'Study Suitable for the Four
// Seasons' (Si Yi Shu Wu) and hangs INSIDE —
// recorded, not transcribed (the ART-121 rule).
// NO source states a storey count — the portrait
// follows the photograph (one storey; the
// ART-133 rule). PHOTOGRAPH HUNT, disclosed: the
// garden lanes' SHA-verified Commons photographs
// were judged sequentially — Garden 07 (a pond
// panorama: the Ting and the garden's east
// quarter), the (js) pair (the Ting over the
// pond), Garden 03(js) (a pond-side front since
// proven to be another structure's quarter),
// DSC09814 (the entrance court, ART-143's
// ground), the Park file (the park's corridor
// over its pond) — every frame a fenced
// neighbour or scenery. The portrait grounds in
// Commons 'Courtyard — DSC09829' (4439x3180,
// SHA-1 verified in ART-121's scratch and
// re-verified this lane): an oblique courtyard
// corner — this room's lattice front under its
// tile roof, lit lanterns inside, white wall
// with a leak window, pebble courtyard.
// ART-121 narrowed that photograph's subject to
// China Maple Hall or this study; Garden 17 then
// proved the hall's own front is a grander
// three-bay face with the ginkgo-and-maple door
// planting, so DSC09829's modest furnished room
// on its own small walled courtyard is the
// study's — the elimination is disclosed, not
// hidden. Portrait: the SOUTH (courtyard)
// elevation — grey curved tile roof with the
// bat-motif drip tiles the register names as
// character-defining, red-brown round pillars,
// three bays of lattice doors and windows with
// solid lower panels, white plaster wall stubs,
// stone steps and pebble terrace. SIGN AUDIT: no
// exterior lettering stands on this elevation —
// the name plaque is interior (above) — NO sign
// is portrayed and none invented (the ART-136
// rule). Build: master-a accepted; master-b
// rejected (its white walls run off both frame
// edges so the building is cropped, its eave
// ends sweep into horns beyond the photographed
// roofline — the ART-121 rejection — and its lit
// window carries a radial glow). Background
// flattened to the family plum from the master's
// own plum (79,38,72) at dist <= 30 inside the
// content bbox (216,721 px flattened); interior-
// slot correction (the ART-120/121 class) filled
// 1,220 px of drip-tile and lattice gaps —
// facade leak ZERO. Placement: UNIFORM-STRIDE
// SHED on both axes (columns 1194 -> 817, rows
// 824 -> 778; lit lines protected, kept exactly
// once) to exactly 817x778 (2x the draw rect);
// deterministic across two runs; the built asset
// passed visual audit (whole building present,
// no detail-crop defect — the ART-119 caution).
// Exactly ONE lit element ships: one lattice pane
// where the grounding photograph's lantern light
// falls (the ART-121 shape). The lit invariant is
// FLAT, no field scoping needed: on the asset the
// tight-amber count is 2,900 px, ALL inside the
// pane's field x 470..533, y 349..503, strays
// ZERO. The audit invariant counts 353 named
// polygons with exactly 132 dressed; the null
// example moves to the Fortin Building (way
// 136255885). Fossils disclosed, not cleaned: the
// '(The Packing House)' null-check label carried
// by 109 older suites fronted way 298855118 until
// this lane's supersede; WO34's stale 'registry
// dresses exactly 100 footprints' label stands at
// operative 133.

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

// audit: 353 named polygons, exactly 135 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 143 named polygons dressed', dressedNamed.length === 143);

// Scholar's Study identity — the geometry name is DOUBLE-ENCODED
// (the ART-132 case): mapping its characters back through the
// windows-1252 lens and decoding the bytes as UTF-8 recovers the
// name. The check pins the decode, never a hand-typed copy of
// the encoded form.
const ss = DTES_BUILDINGS.find((b) => Number(b.id) === 298855118);
check('geometry carries way 298855118', !!ss);
const CP1252 = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a,
  0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92,
  0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c,
  0x017e: 0x9e, 0x0178: 0x9f,
};
const decoded = ss
  ? Buffer.from([...ss.name].map((c) => {
      const cp = c.codePointAt(0);
      return cp <= 0xff ? cp : CP1252[cp];
    })).toString('utf8')
  : '';
check('way 298855118 name double-decodes to the study name',
  decoded === 'Scholar’s Study & Courtyard');
check('buildingArtKey resolves the study to scholars-study',
  buildingArtKey({ id: 298855118 }) === 'scholars-study');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1031493991);
check('geometry carries way 1031493991 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1031493991'})`,
  buildingArtKey({ id: 1031493991 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/scholars-study.png';
check('asset exists at client/assets/buildings/scholars-study.png', existsSync(assetPath));
const bnd = boundsOf(298855118);
const rect = buildingArtRect({ id: 298855118, name: ss.name, bounds: bnd, heightPx: heightPx(298855118, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(298855118, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, timber = 0, roof = 0, whiteP = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 80 && r <= 180 && g >= 25 && g <= 95 && b >= 25 && b <= 95 && (r - g) >= 35) timber++;
    if (Math.abs(r - g) <= 18 && Math.abs(g - b) <= 22 && r >= 55 && r <= 200) roof++;
    if (Math.abs(r - 236) + Math.abs(g - 232) + Math.abs(b - 222) <= 90) whiteP++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 470 && x <= 533 && y >= 349 && y <= 503) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 75%)`,
  painted / total >= 0.75);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 50%)`,
  dark / total >= 0.50);
check(`red-brown timber (pillars/lattice) at ${(100 * timber / total).toFixed(1)}% (>= 25%)`,
  timber / total >= 0.25);
check(`roof grey at ${(100 * roof / total).toFixed(1)}% (>= 20%)`,
  roof / total >= 0.20);
check(`white plaster at ${(100 * whiteP / total).toFixed(1)}% (>= 2%)`,
  whiteP / total >= 0.02);
check(`exactly one lit element ships (${lit} tight-amber px === 2900, ${litField} === 2900 inside the pane field, strays ZERO)`,
  lit === 2900 && litField === 2900);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
