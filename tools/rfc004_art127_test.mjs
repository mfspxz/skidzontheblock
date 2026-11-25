// RFC-004 ART-127 — Double Corridor (way 1369715859).
//
// Identity, verified against live sources before any master was
// trusted (the ART-059..126 discipline): way 1369715859 is a
// STRUCTURE, not a whole building — live OSM: building=roof,
// layer=2, name "Double Corridor", roof:colour #716c72, NO levels,
// address or wikidata tags (nothing to distrust, nothing to lean
// on). 17 nodes, a bent band ~10.3 m E-W x 15.0 m N-S: two roughly
// parallel N-S runs with bends — the roof over the covered double
// corridor of the Dr. Sun Yat-Sen Classical Chinese Garden, 578
// Carrall Street, running from the Moon Gate (way 1369715858, its
// north neighbour — ART-119's receipt already records this way as
// the corridor touching the gate's south edge) south to the Jade
// Water Pavilion, crossing the pond. CRHP id 20664 (the Garden +
// Park complex) names "the double corridor" INDIVIDUALLY in its
// character-defining elements (the ART-121 pattern, not the Moon
// Gate's omission): "A double corridor separates the Scholar's
// Garden from the 'strolling' landscape of the Park, crossing a
// pond that links the two spaces"; leak windows, bat drip tiles
// and nail-less timber joinery are likewise character-defining.
// Documented: the corridor is laid out in a zigzag so the whole
// path is never seen at once; the garden's 43 leak windows are
// each of a different design. NO source states a storey count;
// the photographs show one storey, stated plainly (the ART-121
// precedent). FENCED OFF: the Moon Gate, China Maple Hall, Jade
// Water Pavilion, Ting, Hall of One Hundred Rivers, Scholar's
// Study and Garden Gift Shop — different structures of the same
// complex. Portrait: the WEST (garden/pond-facing) elevation,
// north at LEFT — the dark grey tile roof with upturned ends
// stepping up at the south end, the far run's white parapet band
// with tile coping behind the roof (the "double" reading), the
// red-brown meander fret frieze, the open colonnade of red-brown
// pillars, the white dividing wall carrying leak windows of
// DIFFERENT patterns (square interlaced lattice, quatrefoil,
// octagonal), one railed bay (the pond crossing), the low white
// plinth on a grey stone base. Grounded in photographs of the
// corridor itself: the SHA-1-verified Commons "Garden 05" (the
// corridor's west face + pond crossing, judged with native PIL
// crops) and a visitor blog's face-on elevation from across the
// pond + its leak-window close-up, all judged sequentially (the
// ART-105 rule). DISCLOSED HUNT LIMIT: the Commons API returned
// HTTP 429 mid-hunt and stayed stopped (the ART-123 precedent);
// the facade rests on the already-verified on-disk Commons file
// and the blog's own photographs. SIGN AUDIT: NO lettering is
// portrayed — none is documented or photographed on the corridor
// (the pavilion's interior plaques are the pavilion's fabric,
// fenced off). Build: master-a accepted (master-b rejected: a
// plum see-through bay and no double-run reading); background
// flattening (327,914 px); interior plum pockets measured ZERO;
// one disclosed targeted correction — 1,985 px of lavender gable
// cheek at the roof step recoloured to the parapet band's own
// sampled tone (the ART-125 precedent); the railed bay's lattice
// is dealt as a diamond lattice where the photographs show a
// meander lattice — a disclosed dealt variation; uniform-stride
// column shed + uniform row growth to exactly 2x the draw rect
// (659x1035), every source line used at most twice; the built
// asset passed visual audit (the ART-119 rule) — the vertical
// stretch is the draw rect's own. Exactly ONE lit element ships:
// one leak window (the quatrefoil) glowing amber — lantern light
// through the lattice, the corridor's documented light path (the
// ART-119 lantern rule: the structure has no conventional
// windows). The lit invariant is the tight amber box: exactly
// 2,180 px on the asset (the shed's stride subset of the master's
// 6,628 px, disclosed), ALL inside the window field x 312..343,
// y 575..791, zero strays. The audit invariant counts 353 named
// polygons with exactly 112 dressed; the null example moves to
// Dr. Sun Yat Sen Classical Chinese Garden Gift Shop (way 298855112).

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

// audit: 353 named polygons, exactly 112 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 112 named polygons dressed', dressedNamed.length === 112);

// Double Corridor identity
const dc = DTES_BUILDINGS.find((b) => Number(b.id) === 1369715859);
check('geometry carries way 1369715859', !!dc);
check('way 1369715859 is named Double Corridor', dc && dc.name === 'Double Corridor');
check('buildingArtKey resolves Double Corridor to double-corridor',
  buildingArtKey({ id: 1369715859 }) === 'double-corridor');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/double-corridor.png';
check('asset exists at client/assets/buildings/double-corridor.png', existsSync(assetPath));
const bnd = boundsOf(1369715859);
const rect = buildingArtRect({ id: 1369715859, name: 'Double Corridor', bounds: bnd, heightPx: heightPx(1369715859, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(1369715859, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, white = 0, dark = 0, timber = 0, roof = 0, lit = 0;
let litBad = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (r >= 200 && g >= 200 && b >= 200 && mx - mn <= 30) white++;
    if (mx < 95) dark++;
    if (r >= 80 && r <= 180 && g >= 25 && g <= 95 && b >= 25 && b <= 95 && (r - g) >= 35) timber++;
    if (Math.abs(r - g) <= 18 && Math.abs(g - b) <= 22 && r >= 55 && r <= 125) roof++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (!(x >= 304 && x <= 351 && y >= 567 && y <= 799)) litBad++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 80%)`,
  painted / total >= 0.80);
check(`white plaster wall at ${(100 * white / total).toFixed(1)}% (>= 25%)`,
  white / total >= 0.25);
check(`night mass at ${(100 * dark / total).toFixed(1)}% dark (>= 40%)`,
  dark / total >= 0.40);
check(`red-brown timber at ${(100 * timber / total).toFixed(1)}% (>= 15%)`,
  timber / total >= 0.15);
check(`grey roof at ${(100 * roof / total).toFixed(1)}% (>= 8%)`,
  roof / total >= 0.08);
check(`exactly one lit element ships (${lit} tight-amber px === 2180, zero outside the leak-window field)`,
  lit === 2180 && litBad === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
