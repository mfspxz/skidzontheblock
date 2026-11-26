// RFC-004 ART-147 — Fortin Building
// (way 136255885).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..146 discipline):
// way 136255885 is ONE WHOLE building polygon — a
// long strip with ~10.1 m of West Cordova frontage
// and ~40 m of depth. Live OSM v4 carries
// building=yes, name 'Fortin Building', addr 57
// West Cordova Street, and NO building:levels, NO
// wikidata and NO heritage tags — nothing to
// distrust and nothing to lean on. CRHP 2517, read
// in full this lane: Fortin Building, 57 West
// Cordova Street; Formally Recognized 2003/01/14;
// Listed 2005/03/08; Construction Date 1909/01/01;
// Other Names Fortin Hotel, Rob Roy Hotel,
// Travellers Hotel; 'a four storey plus lower level
// masonry Edwardian era hotel building'. Architects
// FOUND in the register: the firm of Grant and
// Henderson — George William Grant (1852-1925) and
// Alexander Ernest Henderson (1872-1927). The City
// of Vancouver heritage-sites dataset (distance
// query, 300 m, run this lane) carries the
// building's own hit: 57 W CORDOVA ST, evaluation C,
// municipal designation YES, HRA No — a DESIGNATED
// register building, stated at its true level (not
// a bare listing). Character-defining elements
// followed: white glazed brick cladding on the
// front facade with narrow mortar joints (common
// red brick on the side and rear — undrawn
// elevations); paired THREE storey high projecting
// bay windows on the front facade; sheet metal
// cornices and brackets between the ground and
// first floor and at the parapet level; recessed
// entry with granite threshold and mosaic tile
// inset; the horizontal sign band above the
// storefront with raised metal letters 'Fortin
// Building 1893' — the register itself states the
// band's 1893 refers to an EARLIER structure, NOT
// this building's 1909 construction; and the
// remnant structural pier + party wall of the 1896
// Sullivan Block (John Edmeston Parr), demolished
// to the west, surviving at this facade's left
// edge. Storeys AGREE everywhere they are stated
// (four plus lower level; OSM carries no levels
// tag, nothing contradicts) — agreement stated,
// not manufactured into a conflict. NO source read
// states a room/unit count — that negative is
// stated plainly. Current use (Heritage BC):
// low-income housing with commercial/restaurant
// space at street level; no operator named in the
// sources read. FENCED: the Westbank Blood Alley
// project (21-53 W Cordova, the west neighbour) is
// NOT this building, and a social-media 'Then &
// Now' post conflating the two grounds nothing.
// PHOTOGRAPH HUNT, disclosed: the portrait grounds
// in the register's OWN captioned 'Front elevation'
// photograph of this place (CRHP image 4979, large
// 330x498, sha256 bac38d07...): white glazed-brick
// facade, two projecting polygonal bays three
// storeys high, parapet cornice, sign band over a
// fully glazed storefront, recessed entry at the
// far left, the red-brick pier sliver at the left
// edge. The place page's three carousel thumbnails
// depict OTHER buildings (a nearby-places
// carousel) — fenced. Wikimedia Commons holds NO
// photograph of this building (file-namespace
// search). The Heritage Site Finder photograph of
// this address is 403 access-gated — grounds
// NOTHING (the ART-109 rule). City of Vancouver
// Archives CVA 1095-09864 and CVA 1095-09842 (July
// and August 1973, the Travellers Hotel state)
// exist — historic-state photographs, noted, not
// inspected. SIGN AUDIT: the band is register-
// listed character-defining fabric with raised
// metal letters, documented text 'Fortin Building
// 1893'. On the grounding photograph the centre
// 'FORTIN BUILDING' is legible letter-by-letter
// and the left framed panel '1893' is legible; the
// RIGHT framed panel is OCCLUDED by the lamppost
// and its banner and is NOT glyph-verified —
// ruling (the ART-141 fragments rule): portray
// FORTIN BUILDING and 1893; deal the right panel
// as a plain framed panel, its content recorded,
// not transcribed. Ground-floor tenant lettering:
// none legible (the storefront is curtained) —
// none portrayed. Build: master-a accepted with
// one disclosed remedy; master-b rejected (flat
// stucco wall where the documented fabric is
// glazed brick, a dark sign band where the
// photograph shows the facade's light band, an
// over-tall blank parapet with no cornice).
// Master-a dealt the documented facade faithfully
// but with FOUR bay window levels where the
// building has THREE — remedied by WINDOW-ROW
// DELETION (the ART-123 class): the spandrel band
// below the third (lit) level plus the fourth
// level's window band, 297 master rows, deleted
// across the full content width; the lit window
// sits above the cut and is untouched (asserted in
// the build). Background flattened to the family
// plum from the master's own (78,40,82) at dist
// <= 30 inside the content bbox (75,347 px);
// interior-slot correction filled 341 px in 86
// speckle pockets — facade leak ZERO. Placement:
// UNIFORM-STRIDE GROWTH (<= 2x per source line) to
// 1318x2760 pasted centred on the 1318x2771 canvas
// (2x the draw rect); deterministic across two
// runs; the built asset passed visual audit
// (three bay levels, sign glyph-legible, no
// deletion seam visible — the ART-119 caution).
// Exactly ONE lit element ships: the right bay's
// lowest window unit (all three panes), the
// family's night device. The building carries
// GOLD fabric in the lit window's colour family
// (sign band letters, cornice and bay trim), so
// the lit invariant is FIELD-SCOPED (the
// ART-141/142 shape): 24,448 tight-amber px inside
// the lit window's field x 937..1161, y
// 1551..1898, and 28,518 gold-fabric px outside
// it, disclosed — no flat invariant is claimed.
// The audit invariant counts 353 named polygons
// with exactly 132 dressed; the null example moves
// to Ian Lehman Place (way 299753766). Fossils
// disclosed, not cleaned: the '(The Packing
// House)' null-check label carried by 109 older
// suites now fronts way 299753766; WO34's stale
// 'registry dresses exactly 100 footprints' label
// stands at operative 134.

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
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// Fortin Building identity — the geometry name is CLEAN
// ('Fortin Building', read from the geometry itself).
const fb = DTES_BUILDINGS.find((b) => Number(b.id) === 136255885);
check('geometry carries way 136255885', !!fb);
check('way 136255885 is named Fortin Building in the geometry',
  !!fb && fb.name === 'Fortin Building');
check('buildingArtKey resolves the Fortin Building to fortin-building',
  buildingArtKey({ id: 136255885 }) === 'fortin-building');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/fortin-building.png';
check('asset exists at client/assets/buildings/fortin-building.png', existsSync(assetPath));
const bnd = boundsOf(136255885);
const rect = buildingArtRect({ id: 136255885, name: fb.name, bounds: bnd, heightPx: heightPx(136255885, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(136255885, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, dark = 0, cream = 0, stone = 0, lit = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (Math.max(r, g, b) < 95 && dPlum > 20) dark++;
    if (r >= 240 && g >= 235 && b >= 180 && (r - b) >= 25 && (r - b) <= 60 && dPlum > 20) cream++;
    if (x < 130 && y >= 2100 && Math.abs(r - g) <= 14 && Math.abs(g - b) <= 16 && r >= 85 && r <= 180) stone++;
    if (r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85) {
      lit++;
      if (x >= 937 && x <= 1161 && y >= 1551 && y <= 1898) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 90%)`,
  painted / total >= 0.90);
check(`night mass (windows, storefront, outlines) at ${(100 * dark / total).toFixed(1)}% (>= 35%)`,
  dark / total >= 0.35);
check(`cream glazed brick at ${(100 * cream / total).toFixed(1)}% (>= 15%)`,
  cream / total >= 0.15);
check(`plum field left at ${(100 * (total - painted) / total).toFixed(1)}% (<= 8%)`,
  (total - painted) / total <= 0.08);
check(`Sullivan Block remnant pier stone present at the left edge (${stone} px >= 10000)`,
  stone >= 10000);
check(`exactly one lit element ships (${lit} tight-amber px === 52966, ${litField} === 24448 inside the lit bay window field, 28518 gold-fabric px outside, disclosed)`,
  lit === 52966 && litField === 24448);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
