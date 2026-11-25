// RFC-004 ART-122 — Sam Kee Building (way 147226229), 8 West
// Pender Street. Live OSM way 147226229: building=commercial,
// building:levels=2, start_date=1913, width=1.5m, addr 8 West
// Pender Street; heritage:website = CRHP id 2814; wikidata
// Q4263314 VERIFIED as this building (label "Sam Kee
// Building", coordinates 49.280444/-123.104778 inside the
// way's bbox, P477 = 2814 — the ART-116 outcome, not the
// ART-113 trap). The way is ONE building: a ~28.5 x 1.7 m
// sliver (live edges 1.68/28.47/1.90/29.01 m; the 1913 permit
// reads 6.19 ft wide, 96.04 ft long), the Guinness-record
// narrowest commercial building in the world, built 1913 for
// Chang Toy's Sam Kee Company to designs by Bryan and Gillam
// after the City expropriated most of the lot for the Pender
// widening. CRHP id 2814 (read in full) character-defining
// elements: the shallow envelope; projecting bay windows on
// the second floor and shop fronts on the ground floor; the
// sloping roof over the bay windows with a central pediment;
// the central curved parapet with the date 1913; the wood
// dado beneath the shopfront windows; largely blank side
// walls with single arched ground windows and corner quoins.
// Ground floor depth 4 ft 11 in (1.50 m — the way's width
// tag), upper floor 6 ft through the projecting bays;
// basement extends beneath the sidewalk (glass blocks).
// DEPTH FIGURES DISCLOSED: 1.50 m (ground), 1.8 m (upper),
// 180 cm (register text), 1.68-1.90 m (the way's own short
// edges) — the portrait is of the frontage, so no figure is
// settled. NAME DISCLOSED: owner Jack Chow renamed the
// historic place the "World's Famous Building" and the
// building also trades as the Jack Chow Insurance Building;
// the geometry and the register keep Sam Kee Building.
// Portrait: the PENDER STREET (north, address) elevation,
// west (Carrall) at LEFT, grounded in the building's own
// photographs ("Sam Kee Building, 23 May 2024" and "Sam Kee
// Building, 16 May 2024", SHA-1-verified against the Commons
// API, judged sequentially; the Carrall side view and the
// older oblique corroborate the end wall and were fenced to
// that scope; the teal mass behind the parapet in every
// photograph is a NEIGHBOURING building, not this fabric).
// SIGN AUDIT: the parapet's gold serif date numerals 1913
// ARE portrayed — permanent facade lettering on the central
// curved parapet (register character-defining), glyph-
// verified on native crops of the photograph, the accepted
// master and the shipped asset. The white numeral 8 on the
// transom GLASS over the door west of centre is recorded,
// not transcribed (glass-applied; the ART-083/120 rule).
// The projecting Jack Chow Insurance neon blade sign at the
// Carrall corner (tenant lettering, English and Chinese) and
// all window neon/posters are changeable dressing, recorded
// not transcribed. Build: master-b accepted (glyph-perfect
// 1913, the documented wicket booths and dado grilles, one
// lit pane); master-a rejected (its third date glyph is
// malformed beyond reading — "19?3" — and its ground floor
// lacks the booths). Background flattening; interior-slot
// correction measured at zero px (this master dealt no
// interior slots); a protected shed on both axes (the sign
// panel's and lit pane's lines kept at exactly once; every
// source line used at most once). Exactly one lit window
// ships (one pane of the central bay). The lit invariant is
// honestly scoped (the ART-111/116/118 precedent): this
// building's gold trim shares the amber family, so the
// family tight box counts 17,285 px on the asset — 5,510 in
// the lit pane (its own component, unchanged from the
// master) and 11,775 in the gold trim of the parapet band,
// bay aprons, pilasters and dado. The calibrated flat-core
// box (r>=245, g 150..175, b 70..95, r-g>=80) isolates the
// pane's core exactly: 4,937 px, one component, field
// x 856..903, y 208..311, zero strays. The audit invariant
// counts 353 named polygons with exactly 106 dressed; the
// null example moves to the Swift Canadian Packing House
// Extension (way 136251324).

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

// audit: 353 named polygons, exactly 106 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Sam Kee Building identity
const skb = DTES_BUILDINGS.find((b) => Number(b.id) === 147226229);
check('geometry carries way 147226229', !!skb);
check('way 147226229 is named Sam Kee Building', skb && skb.name === 'Sam Kee Building');
check('buildingArtKey resolves Sam Kee Building to sam-kee-building',
  buildingArtKey({ id: 147226229 }) === 'sam-kee-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/sam-kee-building.png';
check('asset exists at client/assets/buildings/sam-kee-building.png', existsSync(assetPath));
const bnd = boundsOf(147226229);
const rect = buildingArtRect({ id: 147226229, name: 'Sam Kee Building', bounds: bnd, heightPx: heightPx(147226229, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(147226229, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, redbrown = 0, gold = 0, canopy = 0, dark = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.abs(r - 150) + Math.abs(g - 60) + Math.abs(b - 45) <= 90) redbrown++;
    if (Math.abs(r - 233) + Math.abs(g - 178) + Math.abs(b - 127) <= 60) gold++;
    if (Math.abs(r - 165) + Math.abs(g - 185) + Math.abs(b - 187) <= 90) canopy++;
    if (Math.max(r, g, b) < 95) dark++;
    if (r >= 245 && g >= 150 && g <= 175 && b >= 70 && b <= 95 && (r - g) >= 80) {
      lit++;
      if (!(x >= 845 && x <= 915 && y >= 200 && y <= 320)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`red-brown bay timber present at ${(100 * redbrown / total).toFixed(1)}% (>= 10%)`,
  redbrown / total >= 0.10);
check(`muted gold trim present at ${(100 * gold / total).toFixed(1)}% (>= 2%)`,
  gold / total >= 0.02);
check(`pale canopy glass present at ${(100 * canopy / total).toFixed(1)}% (>= 5%)`,
  canopy / total >= 0.05);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 40%)`,
  dark / total >= 0.40);
check(`exactly one lit window ships (${lit} flat-core px === 4937, zero outside the pane field)`,
  lit === 4937 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
