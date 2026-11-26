// RFC-004 ART-133 — Victory House, 353 East Cordova Street (way
// 297829057): the purpose-built Special Needs Residential Facility
// that replaced the original Victory House at 391 Powell Street.
// The June 27, 1995 Council Administrative Report (Heritage
// Revitalisation Agreement for 347 East Cordova Street and Victory
// House Replacement) records the deal: the St. James Social Service
// Society (now The Bloom Group, the way's operator) relocated its
// community residence for 47 individuals with psychiatric illness
// from 391 Powell (operated since 1977, in a City-owned building
// leased for $1/year) to a NEW SNRF at 353 East Cordova, surrendering
// the Powell lease on occupancy of the new facility; the adjacent
// heritage house at 347 East Cordova (Lambert House, dataset id 613)
// was restored under an HRA (Development Application No. 217470) as
// the other half of the same deal, and the project cost the site two
// 'C'-listed buildings formerly on it — predecessor fabric, fenced.
// The way is ONE building (building=residential, no building:part
// ways inside it): amenity=social_facility,
// social_facility=assisted_living, social_facility:for=
// mental_health, building:flats=47; NO levels, wikidata or heritage
// tags — nothing to distrust and nothing to lean on. HERITAGE
// NEGATIVE proven two ways: the City heritage-sites dataset's 300 m
// distance query around the way's centroid returns 58 sites, NONE
// at 353 E Cordova (the nearest hits are neighbours, fenced: 347 E
// Cordova 'Lambert House' at 13.9 m, 309 E Cordova St. Luke's Home,
// 303 E Cordova St. James' Rectory and St. James' Anglican Church);
// the full CRHP Vancouver list carries no Victory House and no 353
// E Cordova (its 'Victory' hits are Victory Square Park; its '353'
// hits are 3532 West 5th Ave and 353 Water Street — different
// addresses, fenced). The building is also absent from the City
// non-market housing dataset (8 projects within 120 m, none of them
// this one) — stated plainly. NO source states a storey count (not
// the way, not the 1995 report, not the operator): the portrait
// follows the photograph — three window levels under a steep
// shingled pitched roof with gabled dormers. ARCHITECT NOT FOUND
// (the Heritage Vancouver permits DB returned no inspectable data;
// no source names one). UNITS CONFLICT disclosed: 47 (the way's
// building:flats, the operator's 'home ... for 47 residents', 211
// BC, and the 1995 report's count at the old site) vs 48 (a 2013 BC
// Healthcare Awards text) vs 33 (a 1998 City report's grant-list
// figure for the 'Victory House Site'). PHOTOGRAPH: exactly one
// inspectable photograph of the built building was found after an
// exhausted hunt — the building-envelope engineer's own project
// photograph (JSD Engineering, 'Victory House Care Facility Center
// (Vancouver)' in its president's project list; file sha256
// 3938410a…): an oblique view of the NORTH (East Cordova) frontage
// showing the cream stucco, the steep shingled roof and dormers,
// the tall glazed centre bay, the big ground-floor windows and the
// gold serif VICTORY HOUSE letters over the entrance — glyph-
// verified against the documented name. The smaller second line
// under the name is NOT legible in it: recorded, not transcribed.
// No address numerals are photograph-visible: recorded, not
// transcribed. Fenced non-evidence: other buildings' 'Victory
// House' photographs (a classical stone building dealing VICTORY
// HOUSE over a '54' door; a Shamokin, Pennsylvania veterans'
// house), the operator's logo card, Commons geosearch (0 files
// within 300 m), a JS-walled Flickr search and an unreachable
// KartaView API — hunt limits disclosed on the receipt. The
// portrait is the NORTH elevation, west at LEFT, composed across
// the long-axis draw rect per the ART-130 precedent (the footprint
// runs 23.5 m E-W by 34.8 m N-S; the address frontage is the short
// north edge). Dealt variation disclosed: the entrance sits at the
// right end of the portrait where the photograph shows it right of
// centre with a plainer wing beyond it. Build: master-d flattened
// in two measured steps (background modal (148,48,118), border
// distances concentrated at 0..5 with a sparse tail to ~26: content
// bbox at dist > 30, outside -> family plum, inside dist <= 20 ->
// plum; the calibrated lit count asserted unchanged), then GROWTH
// on both axes by the ART-128/131 plan — content 1215 -> 1505
// columns and 1604 -> 2324 rows, lines intersecting the lit-window
// field emitted exactly once, every other line at most twice.
// Interior plum pockets measured: 0. The lit predicate is
// CALIBRATED to the window's flat amber fill (254,174,94)-family;
// the sign's darker gold letters ((156,115,20)-family) fall outside
// it by both thresholds, so the facade-wide and field counts
// coincide. Supersedes ART-132's audit: the slice audit in
// ART-021..132 now counts 353 named polygons with exactly 120
// dressed; the null example moves to the Stanley Hotel — the
// geometry carries its name (way 136251337).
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

// Victory House identity — the name is read from the geometry,
// never retyped.
const vh = DTES_BUILDINGS.find((b) => Number(b.id) === 297829057);
check('geometry carries way 297829057', !!vh);
check('way 297829057 is named Victory House in the geometry',
  !!vh && vh.name === 'Victory House');
check('buildingArtKey resolves Victory House to victory-house',
  buildingArtKey({ id: 297829057 }) === 'victory-house');
check('the Saint James Place fence (way 1356080984) stays dressed as saint-james-place',
  buildingArtKey({ id: 1356080984 }) === 'saint-james-place');
check('the St. James fence (way 297829054) stays dressed as st-james',
  buildingArtKey({ id: 297829054 }) === 'st-james');
check('the Cooper Place fence (way 297829599) stays dressed as cooper-place',
  buildingArtKey({ id: 297829599 }) === 'cooper-place');
check('the Lion Hotel fence (way 297829602) stays dressed as lion-hotel',
  buildingArtKey({ id: 297829602 }) === 'lion-hotel');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/victory-house.png';
check('asset exists at client/assets/buildings/victory-house.png', existsSync(assetPath));
const bnd = boundsOf(297829057);
const rect = buildingArtRect({ id: 297829057, name: vh.name, bounds: bnd, heightPx: heightPx(297829057, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297829057, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, cream = 0, roof = 0, gold = 0, litAll = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (r >= 225 && g >= 200 && b >= 150) cream++;
    if (r <= 70 && g <= 60 && b <= 70) roof++;
    if (r >= 130 && r <= 190 && g >= 90 && g <= 140 && b <= 60 && (r - b) >= 90) gold++;
    if (r >= 235 && g >= 150 && b <= 130 && (r - b) >= 120) {
      litAll++;
      if (x >= 1163 && x <= 1350 && y >= 1726 && y <= 1889) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 70%)`,
  painted / total >= 0.70);
check(`cream stucco at ${(100 * cream / total).toFixed(1)}% (25-40%)`,
  cream / total >= 0.25 && cream / total <= 0.40);
check(`dark shingled roof at ${(100 * roof / total).toFixed(1)}% (30-45%)`,
  roof / total >= 0.30 && roof / total <= 0.45);
check(`sign gold at ${(100 * gold / total).toFixed(1)}% (0.1-1%)`,
  gold / total >= 0.001 && gold / total <= 0.01);
check(`exactly one lit window ships (${litField} lit px === 14712 inside the lit-window field; ${litAll} calibrated px facade-wide, identical — zero strays)`,
  litField === 14712 && litAll === 14712);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
