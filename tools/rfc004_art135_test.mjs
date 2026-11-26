// RFC-004 ART-135 — The Stanley (Stanley Hotel), 53 West
// Cordova Street (way 136251337), the five-storey supportive-
// housing building (80 units, BC Housing owned, PHS Community
// Services Society operated) completed October 2023 to
// Henriquez Partners Architects' design (project DE419722, 33
// West Cordova) behind the retained 1899 front facade of the
// New Fountain Hotel (CRHP 2532, two storeys plus lower level,
// formally recognized 2003/01/14, VHR 'B'). The way carries
// ONLY building=yes and name=Stanley Hotel (v3, 2026, redrawn
// from survey; its v2 tag read 36 West Cordova Street) — no
// address, levels or wikidata tags: nothing to distrust,
// nothing to lean on. FENCES: the eastern way 136251339 is the
// 11-storey Blood Alley market-rental tower (23 West Cordova,
// Westbank), whose Cordova frontage retains the FULL three-
// storey 1906 facade of the Hotel Stanley (CRHP 2531, Grant
// and Henderson) — the historic Stanley's fabric stands in
// front of the tower, NOT this way; the name moved west with
// the redevelopment. The numeric neighbour way 136251338 (The
// Packing House, ART-134) is NOT physically adjacent in the
// world frame. The mews and its glass canopy sit at this
// way's east edge — passage furniture, not dealt. Address
// conflicts disclosed, never settled: 36 Blood Alley Square
// (both CRHP entries) / 21 West Cordova (Heritage Site
// Finder, the Stanley) / 27 West Cordova (BC Housing, the New
// Fountain) / 33 West Cordova (the permit) / 23-51 West
// Cordova (the project range) / 53 West Cordova (the new
// Stanley, BC Gov opening release). Storeys: the new building
// is FIVE (the Province's release, the ministry service plans
// and the photographs agree); the retained facade is the New
// Fountain's registered TWO-storey form (ground + one upper
// floor); the Hotel Stanley's registered THREE-storey form
// stands retained on the eastern segment (fenced). Units: 80
// for this building (the Province); the ministry table's
// 77+1 for the combined 142-unit project entry is disclosed
// beside it, not settled. PHOTOGRAPHS (sequential reads + PIL
// crops only): the architect's captioned project frames — _8
// "West Cordova Street – Social Housing Building" (the
// grounding frame, straight-on), _6 (the whole frontage), _3
// (aerial), _7/_5 (the tower segment, fenced), the demolition
// frame (both facades retained on shoring) — plus two 2012
// Commons frames of the historic facade (SHA1 verified) and
// the CRHP register photograph. HUNT LIMIT disclosed: the
// DE419722 staff-report PDF is Cloudflare-gated (a 4,548-byte
// "Attention Required" stub) and grounds nothing. SIGN
// AUDIT: NO permanent facade lettering stands on this
// elevation in any photograph — nothing is transcribed. The
// storefront door numerals 45 and 49 are entrance dressing
// (recorded, the ART-083 rule); the plain black awnings carry
// no lettering; the historic 'CLUB 23 WEST' neon in the 2012
// Commons frames is tenant dressing on the since-demolished
// SRO state (recorded); Douglas Coupland's 'Blood Alley'
// mural stands on the TOWER's east facade — the neighbour's
// fabric, recorded, not transcribed. The portrait is the
// SOUTH (West Cordova) elevation, west at LEFT. Build:
// master-b dealt SIXTEEN bays; flattened by flood-fill from
// the master's own background (147,49,120) to the family
// plum, then one disclosed BAY-UNIT DELETION (bay 8, strip
// x 963..1045, pier-centre to pier-centre, its ground-floor
// segment inside one storefront's glass) giving the
// photographed FIFTEEN bays; then uniform native growth to
// exactly 2x the draw rect, every source line duplicated at
// most once. Interior plum pockets measured: ZERO. The lit
// predicate is asserted FACADE-WIDE (no scoping needed): the
// pale tan brick (214,187,130) measures R-B = 84, outside the
// calibrated predicate; exactly 7,834 px count facade-wide,
// all inside the lit window's field (main component 7,813 px;
// 21 px are the same window's anti-alias fringe). Supersedes
// ART-134's audit: the slice audit in ART-021..134 now counts
// 353 named polygons with exactly 120 dressed; the null
// example moves to the Ting — the geometry carries its name
// (way 298855116).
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
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// The Stanley identity — the name is read from the geometry,
// never retyped.
const st = DTES_BUILDINGS.find((b) => Number(b.id) === 136251337);
check('geometry carries way 136251337', !!st);
check('way 136251337 is named Stanley Hotel in the geometry',
  !!st && st.name === 'Stanley Hotel');
check('buildingArtKey resolves Stanley Hotel to stanley-hotel',
  buildingArtKey({ id: 136251337 }) === 'stanley-hotel');
check('the Blood Alley tower fence (way 136251339) stays undressed',
  buildingArtKey({ id: 136251339 }) === null);
check('the Packing House fence (way 136251338) stays dressed as the-packing-house',
  buildingArtKey({ id: 136251338 }) === 'the-packing-house');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/stanley-hotel.png';
check('asset exists at client/assets/buildings/stanley-hotel.png', existsSync(assetPath));
const bnd = boundsOf(136251337);
const rect = buildingArtRect({ id: 136251337, name: st.name, bounds: bnd, heightPx: heightPx(136251337, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(136251337, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, darkBrick = 0, tanBrick = 0, nearBlack = 0, paleStone = 0, litAll = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (r >= 45 && r <= 110 && g >= 30 && g <= 85 && b >= 30 && b <= 90 && (r - b) >= 5 && (r - b) <= 30) darkBrick++;
    if (r >= 170 && r <= 235 && g >= 140 && g <= 215 && b >= 90 && b <= 165 && (r - b) >= 45 && (r - b) <= 110) tanBrick++;
    if (r <= 45 && g <= 45 && b <= 50) nearBlack++;
    if (r >= 215 && g >= 190 && b >= 140 && (r - b) <= 90) paleStone++;
    if (r >= 235 && g >= 150 && b >= 80 && b <= 130 && (r - b) >= 120) {
      litAll++;
      if (x >= 800 && x <= 875 && y >= 980 && y <= 1220) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 60%)`,
  painted / total >= 0.60);
check(`dark charcoal brick at ${(100 * darkBrick / total).toFixed(1)}% (20-28%)`,
  darkBrick / total >= 0.20 && darkBrick / total <= 0.28);
check(`pale tan brick at ${(100 * tanBrick / total).toFixed(1)}% (5-11%)`,
  tanBrick / total >= 0.05 && tanBrick / total <= 0.11);
check(`near-black (cornice, awnings, glass) at ${(100 * nearBlack / total).toFixed(1)}% (24-34%)`,
  nearBlack / total >= 0.24 && nearBlack / total <= 0.34);
check(`pale sandstone at ${(100 * paleStone / total).toFixed(1)}% (0.3-1.2%)`,
  paleStone / total >= 0.003 && paleStone / total <= 0.012);
check(`exactly one lit window ships (${litField} lit px === 7834 inside the lit-window field and ${litAll} calibrated px facade-wide — the same count, asserted facade-wide because the tan brick measures outside the predicate)`,
  litField === 7834 && litAll === 7834);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
