// RFC-004 ART-142 — The Cordova
// (way 297829598).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..141 discipline):
// way 297829598 is ONE WHOLE supportive-housing
// building, ~42.9 x 33.5 m at 368 East Cordova Street
// — The Bloom Group's CORDOVA HOUSE. The name variant
// is disclosed, never normalized: the geometry says
// 'The Cordova', the operator's program name and the
// facade sign say 'Cordova House'. Live OSM v4:
// building=apartments, building:flats=66,
// amenity=social_facility (assisted living), operator
// The Bloom Group; the operator's page and 211 BC
// agree on 66 units; supportive housing for adults
// 45+, BC Housing + Vancouver Coastal Health funded.
// The way carries NO building:levels, NO start_date,
// NO wikidata and NO heritage tags — nothing to
// distrust and nothing to lean on. HERITAGE NEGATIVE
// proven two ways: the City heritage-sites dataset at
// 300 m (62 records — 303 St. James' Church and
// Rectory, 309 St. Luke's Home, 347 Lambert House, 280
// Firehall Theatre and others, NONE at 368) and the
// full Vancouver CRHP list (Cordova entries only at
// West Cordova addresses and at 42/50/54/88/120/139
// East Cordova — no 368, no Cordova House). The Bloom
// Group is the former St. James Community Service
// Society (founded 1961); its 2010/11 annual report
// dates 'the opening of the Cordova House program in
// 1997' and its timeline a conversion 'to supported
// housing for people 45 and over'. A City-operated
// care facility named Cordova House existed by 1979
// (Judy Graves's biography; a 1996 Council report
// pairs Taylor Manor and Cordova House surpluses) —
// whether that facility is THIS building is NOT proven
// by any inspected source and is disclosed as an
// unresolved association, not settled. FENCED: a 2020
// Council grant funded a $22,500 feasibility study to
// redevelop 'the Cordova House (368 Cordova)' — a
// study, not a built redevelopment (the ART-117/123
// rule); the 1942 BC Directory's 'Cordova House rooms'
// sat at 512 East Cordova, a different address, while
// 368 itself was listed Vacant (1942) then 'Orientals'
// (1943) — Japantown-era site occupation, not this
// building; the operator's office address (301-128
// West Pender) is elsewhere (the ART-132 pattern); the
// shingled pitched roof behind the building's east end
// in the photograph is a NEIGHBOUR's. Architect NOT
// FOUND and construction date NOT FOUND — both
// negatives stated plainly; the 1997 date is a program
// date, not a build date. NO source states a storey
// count — the portrait follows the photograph (the
// ART-121/133 rule). Exactly ONE inspectable
// photograph exists after an exhausted hunt (the
// ART-133 precedent): the operator's own 453x340
// exterior (sha256 b9097d6c…) — Commons text and 300 m
// geosearches hold no photograph of this building, the
// Council report carries none, and no larger WordPress
// variant of the operator's image exists. Portrait:
// the NORTH (East Cordova, address) elevation as
// photographed: buff-tan brick with light concrete
// spandrel bands and piers, a flat roof with a shallow
// parapet and one small rooftop vent box, three wide
// upper-floor window groups with dark frames, transom
// rows and sheer curtains over plain brick panels, a
// raised ground floor whose recessed glass entrance
// (right of centre) sits under a flat canopy at the
// top of a wide straight stair with white railings,
// and dark trees at both ends. SIGN AUDIT: the sign
// panel on the brick panel between the centre and
// right upper windows — a lime-green band over a thin
// white strip — is documented fabric and is DEALT
// PLAIN: its white lettering is word-shape consistent
// with the documented name 'Cordova House' (two words,
// 7 + 5 letters) but NOT glyph-legible at the
// photograph's native resolution, and the white
// strip's smaller second line is illegible — both
// RECORDED, NOT TRANSCRIBED (the ART-116/118/125/131
// rule); the dark '368' numerals on the band above the
// entrance are digit-shape consistent with the
// documented address (OSM addr:housenumber, the
// operator's page and 211 BC all say 368) but likewise
// not glyph-verifiable — RECORDED, NOT TRANSCRIBED,
// and not dealt. The operator's cafeteria photograph
// is an INTERIOR — recorded, not used. Build:
// master-b accepted; master-a rejected (its sign panel
// rides too low across the mid band and its facade
// runs off both frame edges). DEALT VARIATIONS in
// master-b, disclosed: the facade's shallow plan angle
// is dealt straight; the entrance is dealt a touch
// more central than photographed; the ground-floor
// right windows are dealt where the photograph's tree
// cover hides the wall (judgement from the visible
// rhythm); the trees are dealt as flat silhouettes at
// the frame edges rather than occluding the facade
// ends; the one lit window is the device (the
// photograph is a daytime shot — no window is lit in
// it). Background flattening by the ART-133 two-step
// (content bbox at dist > 30 from the master's own
// modal plum (72,21,68); outside the bbox to family
// plum, inside at dist <= 20 to family plum; 1,165,049
// px flattened); interior plum pockets: 450 px in 3
// components (396 + 53 + 1), ALL inside the right-hand
// tree's foliage — background show-through in
// vegetation, facade leak ZERO. Uniform 2x GROWTH
// placement on both axes (every source line exactly
// twice — the growth bound met exactly, zero lines
// shed) to exactly 2743x2275 (2x the draw rect); the
// built asset passed visual audit. Exactly ONE lit
// window ships (the left upper window group). The lit
// invariant is FIELD-SCOPED because the buff brick
// fabric is amber-family: on the asset the tight-amber
// count is 513,812 px — 68,144 inside the lit window
// field x 473..828, y 489..892 (flat core (221,155,71),
// 44,412 px) and 445,668 outside, every one of them
// the measured buff-brick fabric (the ART-141
// field-scope shape). The audit invariant counts 353
// named polygons with exactly 126 dressed; the null
// example moves to the Hall of One Hundred Rivers &
// Courtyard (way 298855114).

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

// audit: 353 named polygons, exactly 126 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// The Cordova identity
const tc = DTES_BUILDINGS.find((b) => Number(b.id) === 297829598);
check('geometry carries way 297829598', !!tc);
check('way 297829598 is named The Cordova',
  tc && tc.name === 'The Cordova');
check('buildingArtKey resolves The Cordova to the-cordova',
  buildingArtKey({ id: 297829598 }) === 'the-cordova');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/the-cordova.png';
check('asset exists at client/assets/buildings/the-cordova.png', existsSync(assetPath));
const bnd = boundsOf(297829598);
const rect = buildingArtRect({ id: 297829598, name: 'The Cordova', bounds: bnd, heightPx: heightPx(297829598, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297829598, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, buff = 0, green = 0, whiteP = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 195 && g >= 165 && b >= 115 && (r - b) >= 35 && (r - b) <= 110) buff++;
    if (g > 120 && g > r + 15 && g > b + 15) green++;
    if (Math.abs(r - 245) + Math.abs(g - 245) + Math.abs(b - 245) <= 60) whiteP++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 473 && x <= 828 && y >= 489 && y <= 892) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 75%)`,
  painted / total >= 0.75);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 35%)`,
  dark / total >= 0.35);
check(`buff brick fabric at ${(100 * buff / total).toFixed(1)}% (>= 12%)`,
  buff / total >= 0.12);
check(`sign panel green at ${(100 * green / total).toFixed(1)}% (>= 1.0%)`,
  green / total >= 0.01);
check(`white (sign strip/railings/curtains) at ${(100 * whiteP / total).toFixed(1)}% (>= 0.5%)`,
  whiteP / total >= 0.005);
check(`exactly one lit window ships (${lit} tight-amber px === 513812, ${litField} === 68144 inside the lit window field, 445668 disclosed buff-brick fabric px outside)`,
  lit === 513812 && litField === 68144);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
