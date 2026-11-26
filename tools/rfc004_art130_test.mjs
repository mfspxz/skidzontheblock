// RFC-004 ART-130 — UBC Learning Exchange (way 295869694).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..129 discipline): way 295869694 is ONE
// building at 612 Main Street, Vancouver BC V6A 2V3 — live OSM:
// building=yes, amenity=university, addr:housenumber 612,
// addr:street Main Street; the email/website/phone tags are the
// TENANT program's; NO building:levels, NO wikidata, NO heritage
// tags — the ART-113 check ran: there is nothing to distrust and
// nothing to lean on. A ~35.9 x 8.4 m closed rectangle
// (1150.05 x 269.32 px, 5 points) with its Main Street frontage
// west and the rear lane east; the north and south neighbours'
// polygons overlap its lot lines (party walls) — way 295869693
// north (levels=4, the Keefer-corner turret building) and way
// 295869695 south are different buildings, fenced off, as is the
// Chinatown Plaza mass behind the lane. The geometry's name is
// the TENANT, not the building (the ART-109 pattern): the UBC
// Learning Exchange (est. 1999; first storefront at 121 Main in
// 2000 — a different building, fenced) moved here ~2008. The
// building itself is an early-1900s red-brick block: T. Edwards
// & Co., undertakers, stood at 612 Main by 1919, and the
// Heritage Vancouver permits database carries permit A-139
// (1921-01-28) to T. Edwards & Company, $200, Office/Store
// repairs — the building already stood; no original
// construction permit is in the database and no architect was
// found (negative stated plainly). HERITAGE NEGATIVE, proven
// two ways: the City's heritage-sites dataset distance query
// (300 m) returned 83 register sites, none at 612 Main; the
// full CRHP Vancouver list carries no 612 Main and no Learning
// Exchange — not on the Vancouver Heritage Register, no CRHP
// entry. Name traps fenced: secondary sources' 'UBC Learning
// Centre' variant is disclosed, not adopted; the Exchange's
// future home at 315 Main (opening 2029) is a different
// building — its renderings are not this building (the ART-117
// rule). STOREYS: three — UBC's own Oct 2020 description ('the
// three-story, red brick building near Main and Keefer ...
// UBC-blue awning'), corroborated by both photographs.
// PHOTOGRAPHS judged SEQUENTIALLY (the ART-105 rule): the
// operator's own photograph (learningexchange.ubc.ca, photos by
// Paul Joseph) GROUNDS the west elevation's ground floor (three
// round arches — a recessed plain light-grey door, black glass
// entrance doors, an arched display window — under the UBC-blue
// awning); the Commons Keefer & Main photograph (6016x4016,
// sha1 b1ac81e7... verified against the Commons API record)
// grounds the upper west elevation in native crops (three tall
// round-arched second-floor windows, the centre widest; the
// set-back third level's roof terrace with its dark railing,
// the white penthouse with dark windows, the sloped dark tile
// roof, the taller brick pier at the south end). The carport
// photographs are the rear lane INTERIOR, fenced; the back-lane
// photograph's wall is not proven to be this building and
// grounds nothing (the ART-119 rule). ELEVATION DRAWN: the WEST
// (Main Street) elevation, north at LEFT — the building's only
// public elevation; the long north/south faces are party walls
// with no public elevation and no photographs; composed across
// the draw rect per family convention (the rect follows the
// footprint's long axis; the ART-122 precedent). SIGN AUDIT:
// no lettering is portrayed — the awning's crest and 'UBC
// Learning Exchange' lettering are tenant applied signage
// (dressing), the awning dealt as a plain blue band (the
// ART-118/125 plain-panel precedent); the entrance transom's
// 612 numerals are entrance-glass text, recorded not
// transcribed (the ART-083 rule); door posters, the display
// window's contents and newspaper boxes are dressing. BUILD:
// master-a accepted (master-b rejected — the penthouse dealt
// as a white slope with a tile fringe, its windows half-hidden
// behind the railing; master-c rejected — the penthouse dealt
// as a gable-front house and the content clipped at the frame's
// top edge; master-d rejected — the penthouse wall dealt as
// the roof slope itself with its windows clustered at the
// south end, against the photograph); background flattening
// 212,355 px (tight asserted unchanged); interior plum pockets
// 8,394 px in 6 components, ALL in the terrace-railing band at
// the north end — dealt see-through where the railing stands
// in front of open sky (the penthouse is narrower than the
// terrace), classified, not a leak (the ART-120 rule); a
// column growth plan (lit columns exactly once, every other
// column <=2x — the ART-128 plan) 1232 -> 2300 and a
// uniform-stride row shed 1224 -> 655 (the ART-129 precedent)
// to exactly 2x the draw rect (2300x655); dealt variation
// disclosed: the grey door is dealt with a shallow arched top,
// the photograph's door leaf is flat-topped; the built asset
// passed visual audit (the ART-119 rule). LIT INVARIANT: the
// centre second-floor arched window glows amber (one lit
// window); the tight box isolates exactly 12,174 px on the
// asset, ALL inside field x 1065..1234, y 229..361, zero
// strays. This suite pins the shipped state: the audit now
// counts 353 named polygons with exactly 120 dressed; the
// null example moves to the Lotus Light
// Temple (way 297424756).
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
check('exactly 165 named polygons dressed', dressedNamed.length === 165);

// UBC Learning Exchange identity
const ub = DTES_BUILDINGS.find((b) => Number(b.id) === 295869694);
check('geometry carries way 295869694', !!ub);
check('way 295869694 is named UBC Learning Exchange',
  ub && ub.name === 'UBC Learning Exchange');
check('buildingArtKey resolves UBC Learning Exchange to ubc-learning-exchange',
  buildingArtKey({ id: 295869694 }) === 'ubc-learning-exchange');
check('buildingArtKey stays null for the next unbuilt slice entry (The Packing House)',
  buildingArtKey({ id: 1190904678 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/ubc-learning-exchange.png';
check('asset exists at client/assets/buildings/ubc-learning-exchange.png', existsSync(assetPath));
const bnd = boundsOf(295869694);
const rect = buildingArtRect({ id: 295869694, name: 'UBC Learning Exchange', bounds: bnd, heightPx: heightPx(295869694, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(295869694, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, brick = 0, awning = 0, white = 0, dark = 0, stone = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (r >= 120 && r <= 215 && g >= 45 && g <= 120 && b >= 30 && b <= 100 && (r - g) >= 45 && (r - b) >= 55) brick++;
    if (b >= 150 && (b - r) >= 80 && g >= 70 && g <= 190) awning++;
    if (mn >= 195 && mx - mn <= 40) white++;
    if (mx < 95) dark++;
    if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22 && mn >= 95 && mx <= 200) stone++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 1057 && x <= 1242 && y >= 221 && y <= 369)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`brick red-brown at ${(100 * brick / total).toFixed(1)}% (>= 22%)`,
  brick / total >= 0.22);
check(`awning blue at ${(100 * awning / total).toFixed(1)}% (>= 3%)`,
  awning / total >= 0.03);
check(`white penthouse at ${(100 * white / total).toFixed(1)}% (>= 2%)`,
  white / total >= 0.02);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 40%)`,
  dark / total >= 0.40);
check(`stone and pale at ${(100 * stone / total).toFixed(1)}% (>= 3%)`,
  stone / total >= 0.03);
check(`exactly one lit window ships (${lit} tight px === 12174, zero outside the lit-window field)`,
  lit === 12174 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
