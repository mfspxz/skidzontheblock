// RFC-004 ART-160 — China Villa (way 1031493991),
// 300 East Pender Street, Vancouver. The
// geometry's name IS the building's own
// operating name: a seniors assisted-living
// residence operated by the Christ Church of
// China at the same address (BC Housing Zone 6
// listing, May 2025: "China Villa, 300 Pender
// St E", 51 units — 48 bachelor + 3
// one-bedroom, 65+, non-profit; the City
// non-market housing inventory names the church
// as sponsor; the BC Association of Community
// Response Networks names "China Villa (Christ
// Church of China)"). The way carries NO
// wikidata and NO heritage:website tag —
// nothing to distrust, nothing to lean on.
// ONE whole building of a COMPLEX: satellite
// imagery with both OSM polygons projected
// proves the way is the long rectangular EAST
// block of the Christ Church of China complex
// on Lot A, Block 122, Plan VAP13208, DL196;
// the church building itself stands on the
// neighbouring way 299600872 to the west
// (fenced — church fabric is NOT dealt), and
// the tall apartment tower east of the villa
// (way 299600873) is a neighbour, fenced.
// 13 nodes, 12 distinct; bounds x 172473.87..
// 174135.72, y 143621.32..144159.56 px, 51.9 m
// x 16.8 m.
// HERITAGE NEGATIVE proven two ways: the City
// heritage-sites dataset 300 m query returned
// 67 records, NONE inside the way's bounds,
// none at 300 E Pender, none named China Villa;
// the estate's cached full CRHP Vancouver list
// (367 rows) holds 0 hits for "China Villa", 0
// for "Christ Church", no entry at 300 E
// Pender. The site's zoning is CD-1 (52B)
// (By-law 4393, 1968) — zoning, NOT a heritage
// listing or designation, stated at that level.
// The neighbouring CD-1 (396) at 333 East
// Pender (Grace Seniors Home) is a DIFFERENT
// building — fenced, its height limit is not
// this site's.
// CONSTRUCTION: the City property-tax record
// for the parcel (PID 008-706-212) gives
// year_built 1970; OIC 2348 (1971-07-06)
// records an Elderly Citizens Housing Aid Act
// grant to the church. The villa was built as
// part of the church's relocation project on
// Parcel A (the church itself opened around
// 1974 — the CHURCH's date, NOT promoted to the
// villa's, per the ART-142 program-date ruling).
// NO architect found for the villa or the
// complex in any source read — stated plainly.
// NO source states a storey count for the villa
// — stated plainly; the portrait follows the
// photographs (a tall wall of about two levels
// with the clerestory band under the eave).
// SIGN AUDIT: NO "China Villa" name sign is
// documented in any inspected source — none
// portrayed, none invented. The operator's
// vertical character column beside the entrance
// is the OPERATOR's sign (the church's name) —
// recorded, NOT portrayed (the ART-153 rule).
// The small rectangular sign by the entrance is
// not legible — recorded, not transcribed.
// PHOTOGRAPHS: grounding is the complex's
// Pender frontage photographs from the church's
// own site, a 2016 partner-page entrance
// photograph and a 2024 forum front view,
// judged SEQUENTIALLY with PIL crops (the
// ART-105 rule), plus satellite imagery with a
// polygon overlay proving the complex
// composition: the villa's Pender (north)
// elevation is a tall off-white stucco wall,
// largely blank, with a continuous dark
// clerestory band directly under the eave,
// under a long shallow brown gabled roof with
// deep overhanging eaves; the entrance portico
// stands at the EAST end (flat canopy on posts,
// steps, handrails, ramp, recessed glazed
// doors). Wikimedia Commons holds NO photograph
// of this building (geosearch 250 m zero, 500 m
// neighbours only) — hunt limits disclosed
// (KartaView image hosts unreachable; the
// Assisted Living Registry 403'd, its entry NOT
// read, no ALR claims made).
// PORTRAIT: the Pender (north) elevation as
// photographed. Master-a accepted with NO
// correction (blank off-white wall, continuous
// dark clerestory band with exactly ONE
// amber-lit segment, long brown gabled roof,
// flat-canopy portico on two wooden posts at
// the east end). Master-b NOT CHOSEN (pitched
// portico canopy; lit segment a tiny sliver).
// Master-c NOT CHOSEN (broad multi-pane lit
// stretch; white glass-block grid band).
// Master-d NOT CHOSEN (pitched shingled portico
// canopy; white-mullioned band). Dealt
// variations disclosed: the clerestory band is
// dealt as segmented dark window units (the
// photographs show a continuous dark band); the
// roof's end eaves turn slightly (the
// photographed east end turns the same way);
// the portico's brown panel above the doors is
// dealt as the recess shadow. Build: master
// plum (81,40,83) measured from the master's own
// corners; content 1876x390 flattened to the
// family plum (89,25,91) — 105,093 px, lit
// asserted unchanged through flattening;
// interior plum pockets filled with their ring
// median (73 pockets, 296 px — the
// ART-120/121/146 interior-slot class), facade
// leak ZERO; placement per the family formula
// (per-axis stride: 1876x390 -> 3324x780,
// growth x 1.772 / y 2.000, within the 2x bound)
// on the 3324x1192 canvas (exactly 2x the draw
// rect); deterministic across two runs
// (identical sha256).
// LIT: exactly ONE lit element — one segment of
// the clerestory band. The invariant is
// FIELD-SCOPED (the ART-141/147 shape) to the
// lit segment's field x 2037..2250, y 346..496:
// exactly 4,582 tight-amber px, ALL inside the
// field — speckle outside ZERO, disclosed. (The
// night-mass threshold is set at >= 18% with
// the reason stated: this facade is a largely
// blank off-white wall, so its dark mass
// measures lower than the family's brick
// facades; the measured value is 20.5%.)
// SUPERSEDE NOTE: this lane's supersede runs
// ONCE behind the two-phase count-guard; its
// BEFORE/AFTER counts and any protected lines
// are recorded on the receipt
// (receipts/RFC004-ART-160.md). Fossil
// check-names: after this lane's supersede, the
// '(The Packing House)' null-check label carried
// by the older suites now fronts way 1496426575;
// WO34's stale 'registry dresses exactly 100
// footprints' label stands at operative 147.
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

// audit: 353 named polygons, exactly 144 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// China Villa identity — the geometry name is the
// building's own operating name.
const ss = DTES_BUILDINGS.find((b) => Number(b.id) === 1031493991);
check('geometry carries way 1031493991', !!ss);
check('way 1031493991 is named China Villa in the geometry',
  !!ss && ss.name === 'China Villa');
check('buildingArtKey resolves China Villa to china-villa',
  buildingArtKey({ id: 1031493991 }) === 'china-villa');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/china-villa.png';
check('asset exists at client/assets/buildings/china-villa.png', existsSync(assetPath));
const bnd = boundsOf(1031493991);
const rect = buildingArtRect({ id: 1031493991, name: ss.name, bounds: bnd, heightPx: heightPx(1031493991, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(1031493991, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, white = 0, brown = 0, black = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 195 && g >= 185 && b >= 170 && dPlum > 20) white++;
    if (r >= 80 && r <= 175 && g >= 45 && g <= 125 && b <= 95 && (r - b) >= 25 && dPlum > 20) brown++;
    if (Math.max(r, g, b) < 60 && dPlum > 20) black++;
    if (r >= 225 && g >= 140 && g <= 200 && b >= 60 && b <= 140 && (r - b) >= 100) {
      lit++;
      if (x >= 2037 && x <= 2250 && y >= 346 && y <= 496) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 50%)`,
  painted / total >= 0.50);
check(`night mass (dark band, outlines) at ${(100 * dark / total).toFixed(1)}% (>= 18%, blank off-white wall — reason in header)`,
  dark / total >= 0.18);
check(`off-white stucco wall present (${white} px >= 1000000)`, white >= 1000000);
check(`brown gabled roof present (${brown} px >= 100000)`, brown >= 100000);
check(`near-black clerestory glass present (${black} px >= 500000)`, black >= 500000);
check(`plum field left at ${(100 * (total - painted) / total).toFixed(1)}% (<= 45%)`,
  (total - painted) / total <= 0.45);
check(`exactly one lit element ships (${lit} tight-amber px total, ${litField} === 4582 inside the lit clerestory segment's field, speckle outside zero)`,
  lit === 4582 && litField === 4582);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
