// RFC-004 ART-131 — Santiago Lodge (way 297830102).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..130 discipline): way 297830102 v4 is ONE
// building at 333 Powell Street, Vancouver BC V6A 1G5 — live
// OSM: building=apartments, building:levels=3,
// amenity=social_facility (assisted_living, for mental_health),
// addr:housenumber 333, addr:street Powell Street, operator The
// Bloom Group; NO wikidata, NO heritage tags — the ART-113
// check ran: there is nothing to distrust and nothing to lean
// on. A complex notched polygon (734.67 x 1189.44 px, 12
// points; ~23.0 x 37.2 m): a full-width south band, a NW block
// and a NE block around a courtyard notch — The Bloom Group's
// own Summer 2019 newsletter names the 'Powell Place /
// Santiago Lodge – Shared Courtyard (329/333 Powell Street)'.
// The building houses TWO programs at the one address:
// Santiago Lodge itself (The Bloom Group — 25 studio units,
// long-term semi-independent supportive housing; the operator
// page and the 2019-20 annual report agree on 25) and May's
// Place Hospice (six beds, Providence Health Care, funded by
// Vancouver Coastal Health — both health authorities list 333
// Powell). The geometry's name is the building's primary
// program name, not a stranger-tenant (contrast ART-130).
// Neighbours fenced: Powell Place (329 Powell, the women's
// shelter west — City-owned, leased to the Society in 1986,
// expanded 2014-15) shares the courtyard but is a different
// building; the dark vertical-board building abutting the
// facade's east end is a neighbour, its fabric not dealt.
// HISTORY: The Bloom Group is the former St. James Community
// Service Society; its annual-report timeline has the ORIGINAL
// Santiago Lodge opening in 1971 as the Society's first
// supported housing, the Society's move to the 300 block of
// Powell in 1972, and May's Place opening in 1990 as Western
// Canada's first free-standing hospice. A City of Vancouver
// council staff answer (June 13/20, 2019) states the hospice
// 'applied for a Development Permit in 2011 and purpose-built
// the facility, as a Community Care Facility' at 333 Powell —
// the purpose-built-2011 reading is SINGLE-SOURCED to that
// answer and is disclosed as such; no architect was found
// after repeated searches (negative stated plainly, the
// ART-126/130 precedent). STOREY CONFLICT, disclosed: the same
// staff answer's text says 'four-storey building' and its own
// staff correction amends it to 'three storey building'; OSM
// building:levels=3; the portrait follows THREE. HERITAGE
// NEGATIVE, proven two ways (the ART-130 best practice): the
// City's heritage-sites dataset distance query (300 m)
// returned 32 sites, none at 333 Powell (nearest Powell
// entries: 390-396 New World Hotel, 401 Imperial Hotel); the
// full CRHP Vancouver list carries no 'Santiago' and no '333
// Powell' — not on the Vancouver Heritage Register, no CRHP
// entry. PHOTOGRAPHS judged SEQUENTIALLY (the ART-105 rule):
// the operator's own four photographs (the site header,
// 1640x664, sha256 f7a8a861..., and three 453x340 tiles) GROUND
// the SOUTH (Powell Street) elevation's ground floor and the
// second floor in part: the red-brick ground floor (a wide
// white-framed window with a three-pane transom, a narrow
// window, a third window beside the door, a red siamese fire
// connection), the recessed gated recess at the west edge, the
// flat trellis canopy on diagonal cable stays over the ground
// floor, the beige steel entrance door at the EAST end with
// the metal numerals 333 and the small white 'Santiago Lodge'
// sign plaque mounted on the brick beside it, the red fire
// bell; above, red brick at the west (white-framed windows,
// small square vents with cable stays) and buff brick at
// centre-east (wider windows, dark stone sills, a balcony with
// a plain metal railing at the east end). The newsletter's
// extracted photographs are Powell Place's INTERIOR and an
// interior exit — fenced, grounding nothing. NO photograph of
// the third floor's south face, and no full-elevation
// photograph, could be inspected after an exhausted hunt
// (operator media library enumerated in full; Commons
// geosearch + title search empty for this address; the
// hospice operator's page carries no photograph) — disclosed
// as a hunt negative; the third floor is dealt following the
// second floor's documented pattern and is labelled
// JUDGEMENT, as is the parapet coping (no photograph shows
// the roofline). ELEVATION DRAWN: the SOUTH (Powell Street,
// address) elevation, west at LEFT. SIGN AUDIT: the numerals
// 333 are photograph-legible on the drawn elevation and are
// portrayed beside the door, placement following the
// photograph (the ART-112/113/114/120 rule); the dealt digits
// are pale where the photograph's are silver metal — a dealt
// variation, disclosed. The 'Santiago Lodge' plaque is an
// applied operator sign board — dressing, recorded not
// transcribed, dealt as the plain white panel it is (the
// ART-118/125 precedent); the intercom, the door's notices
// and the fire bell are dressing/fittings, not lettering.
// BUILD: master-d accepted (master-a rejected — the lit fill
// dealt pale peach, outside the lit colour family, and the
// 333 dealt as grey blobs; master-b rejected — only two
// ground-floor windows dealt against the photographed three
// and the door dealt panelled without its slit; master-c
// rejected — a fourth window row dealt on the buff half
// against the documented three storeys); background
// flattening 275,781 px (lit asserted unchanged); interior
// plum pockets 9,613 px in 7 components — five balcony-
// railing slits at the east end (x 1336..1444, y 1361..1462)
// and the two canopy-overhang notches at the sides — ALL
// dealt see-through where background shows around the
// projecting balcony and canopy, classified, not a leak
// (the ART-120/130 rule); growth plans on BOTH axes (lit
// lines exactly once, every other line <=2x — the ART-128
// plan) 1247 -> 1469 columns and 1597 -> 2431 rows to
// exactly 2x the draw rect (1469x2431); the built asset
// passed visual audit (the ART-119 rule). LIT INVARIANT: the
// wide second-floor window in the buff half glows amber (one
// lit window); the predicate isolates exactly 23,806 px on
// the asset, ALL inside field x 1109..1217, y 1166..1424,
// zero strays. This suite pins the shipped state: the audit
// now counts 353 named polygons with exactly 115 dressed;
// the null example moves to the Lotus Light Temple — the
// geometry carries its name (way 297424756) double-encoded;
// read there as-is.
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

// audit: 353 named polygons, exactly 115 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 115 named polygons dressed', dressedNamed.length === 115);

// Santiago Lodge identity
const sl = DTES_BUILDINGS.find((b) => Number(b.id) === 297830102);
check('geometry carries way 297830102', !!sl);
check('way 297830102 is named Santiago Lodge',
  sl && sl.name === 'Santiago Lodge');
check('buildingArtKey resolves Santiago Lodge to santiago-lodge',
  buildingArtKey({ id: 297830102 }) === 'santiago-lodge');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 297424756);
check('geometry carries way 297424756 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 297424756'})`,
  buildingArtKey({ id: 297424756 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/santiago-lodge.png';
check('asset exists at client/assets/buildings/santiago-lodge.png', existsSync(assetPath));
const bnd = boundsOf(297830102);
const rect = buildingArtRect({ id: 297830102, name: 'Santiago Lodge', bounds: bnd, heightPx: heightPx(297830102, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297830102, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, brick = 0, buff = 0, white = 0, dark = 0, beige = 0, stone = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (r >= 75 && r <= 160 && g <= 50 && b >= 20 && b <= 75 && (r - g) >= 55 && (r - b) >= 45) brick++;
    if (r >= 165 && g >= 125 && b >= 70 && b <= 150 && (r - b) >= 55 && (r - g) >= 15) buff++;
    if (mn >= 195 && mx - mn <= 40) white++;
    if (mx < 95) dark++;
    if (r >= 150 && r <= 215 && g >= 125 && g <= 185 && b >= 95 && b <= 160 && (r - b) >= 30 && (r - b) <= 80) beige++;
    if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22 && mn >= 95 && mx <= 200) stone++;
    if (r >= 215 && g >= 125 && g <= 190 && b <= 75 && (r - b) >= 150) {
      lit++;
      if (!(x >= 1101 && x <= 1225 && y >= 1158 && y <= 1432)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`brick red at ${(100 * brick / total).toFixed(1)}% (>= 24%)`,
  brick / total >= 0.24);
check(`buff brick at ${(100 * buff / total).toFixed(1)}% (>= 15%)`,
  buff / total >= 0.15);
check(`white frames at ${(100 * white / total).toFixed(1)}% (>= 2%)`,
  white / total >= 0.02);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 33%)`,
  dark / total >= 0.33);
check(`beige door at ${(100 * beige / total).toFixed(1)}% (>= 1%)`,
  beige / total >= 0.01);
check(`stone and pale at ${(100 * stone / total).toFixed(1)}% (>= 2%)`,
  stone / total >= 0.02);
check(`exactly one lit window ships (${lit} lit px === 23806, zero outside the lit-window field)`,
  lit === 23806 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
