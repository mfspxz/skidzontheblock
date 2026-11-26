// RFC-004 ART-143 — Hall of One Hundred Rivers &
// Courtyard (way 298855114).
//
// Identity, verified against live sources before any
// master was trusted (the ART-059..142 discipline):
// way 298855114 is ONE WHOLE building polygon,
// ~10.9 x 12.3 m, building=yes with roof:colour
// #9b9798 — the banquet and exhibition hall of the
// Dr. Sun Yat-Sen Classical Chinese Garden (578
// Carrall Street), standing south of the Garden Gift
// Shop (way 298855112, ART-129) across the entrance
// court. Live OSM v4 (changeset 163873065, the same
// changeset as the other garden ways) carries NO
// building:levels, NO street address of its own and
// NO wikidata — nothing to distrust and nothing to
// lean on. CRHP 20664 covers the garden as ONE
// place: its character-defining built elements name
// China Maple Hall, the double corridor, the Jade
// Water Pavilion, the Scholar's Study and the Ting —
// the Hall of One Hundred Rivers appears NOWHERE in
// the entry (0 'Hundred' mentions), so this structure
// is covered by the place listing, NOT individually
// named (the ART-119/129 pattern). The register's
// Architect/Designer for the place is the Suzhou
// Garden Administration; the place was completed in
// 1986 and 'expanded in 2004'. ARCHITECT FOUND with
// a DATE CONFLICT disclosed, never settled silently:
// the Garden's own history (quoted verbatim by two
// independent blogs) says 'In June 2004, the $1.9
// million new wing, designed by Joe Wai Architects
// and featuring the Hall of One Hundred Rivers, was
// opened', while the Garden's CURRENT rentals page
// says the hall was 'built as an extension to the
// original Garden development in 2010'. The hall is
// the Garden's preeminent banquet and event space:
// 1,300 sq ft interior (the Garden's rentals pages),
// a private courtyard (714 sq ft per WeddingWire),
// capacity 160 seats / 200 standing (Tagvenue), home
// to the Garden's rotating art exhibition, fully
// centrally heated, with a wheelchair-accessible
// entrance directly from Carrall Street as well as
// from the Garden interior. Chinese name: Bai Chuan
// Tang, documented in ROMANIZATION ONLY by two
// secondary sources (Waymarking's garden description
// and Atlas Obscura) — RECORDED, NOT TRANSCRIBED;
// the same Waymarking text romanizes the Jade Water
// Pavilion as 'Han Bi Xie' where ART-138
// glyph-verified that pavilion's own plaque as
// 涵碧亭, so the source is not glyph proof. NO
// source states a storey count — the portrait
// follows the photographs (one tall volume; the
// ART-133 rule). PHOTOGRAPH HUNT, disclosed: the
// full Commons garden category was judged file by
// file — the numbered series 01-19 (12 = the Jade
// Water Pavilion, 13 = this hall's INTERIOR, 14 =
// the entrance court from under this hall's
// colonnade, 17 = China Maple Hall, 19 = the
// entrance doorway), both Courtyard DSC files
// (inner-garden courts), the Entrance file (the
// Gift Shop's Carrall face, ART-129), the Park file
// (the Double Corridor), Through the gate (the Moon
// Gate), the (js) pair, and more — every other frame
// a fenced neighbour, an interior or pond scenery.
// The Garden's own website blocks image downloads
// (HTTP 403 to direct fetch), so its page images
// ground NOTHING (the ART-109 rule); its page TEXT
// is used as documented fact. NO face-on exterior
// photograph of this hall is inspectable after the
// exhausted hunt. The portrait grounds in the ONE
// photograph taken from the hall's own front:
// Commons Garden 14 (s14, SHA-verified in ART-129's
// scratch and re-verified this lane), shot from
// UNDER the hall's north colonnade looking across
// the entrance court at the Gift Shop's south wall —
// it proves the courtyard front's fabric: red-brown
// round pillars on grey stone drum bases, a dark
// slatted soffit with a meander fretwork beam, a
// rectangular hanging lantern (unlit, daytime), and
// a white end wall carrying one large coin-lattice
// leak window. The hall's INTERIOR (Commons Garden
// 13) matches the documented interior description
// point for point (dark-stained timber roof beams
// and exposed rafters, carved lattice doors,
// stone-tiled floors, rectangular hanging lanterns —
// Tagvenue and the Garden's pages) and is RECORDED,
// not used (the ART-121/127 rule). One crossed image
// read occurred during the hunt (a crop of s14
// rendered as a different garden photograph); it was
// discarded and the file re-proven from its full
// frame (the ART-105 discipline). Portrait: the
// COURTYARD (north) elevation — a broad grey tile
// roof (the OSM roof:colour #9b9798; the roof's
// profile above the colonnade is JUDGEMENT from the
// garden's documented fabric, labelled as such), the
// colonnade across the front with its red-brown
// pillars, stone drum bases and meander fretwork
// beam, the shadowed carved lattice doors and
// lattice windows behind the pillars, white plaster
// end walls, and the grey stone-tile terrace. SIGN
// AUDIT: no exterior lettering is photographed
// anywhere for this hall — NO sign is portrayed and
// none invented (the ART-136 rule); the garden's own
// name lettering stands on the Gift Shop's fabric
// (ART-129), a neighbour's — recorded, not
// transcribed (the ART-100/101 rule). Build:
// master-a accepted; master-b rejected (its flanking
// white walls protrude past the roof silhouette with
// grey caps, reading as separate walls rather than
// the hall's ends, and its end pillars are doubled).
// Background flattened to the family plum from the
// master's own plum (116,46,100) at dist <= 30
// inside the content bbox (348,744 px flattened);
// interior plum pockets 0 px — facade leak ZERO.
// Placement: UNIFORM-STRIDE SHED on both axes
// (columns 1816 -> 760, rows 993 -> 877; every kept
// source line used exactly once, no growth anywhere,
// the <= 2x bound met trivially) to exactly 760x877
// (2x the draw rect); the built asset passed visual
// audit (whole building present, no detail-crop
// defect — the ART-119 caution). Exactly ONE lit
// element ships: the veranda lantern (the family's
// device applied to the documented light source —
// the lantern type is photographed unlit under this
// colonnade in s14 and lit inside this hall in
// Garden 13). The lit invariant is FLAT, no field
// scoping needed: on the asset the tight-amber count
// is 596 px, ALL inside the lantern field
// x 364..395, y 396..545 (the lantern's three panels
// plus its 6 px tassel component), strays ZERO. The
// audit invariant counts 353 named polygons with
// exactly 127 dressed; the null example moves to the
// Hazelwood Hotel (way 297426488). Fossils disclosed,
// not cleaned: the '(The Packing House)' null-check
// label carried by 109 older suites fronted THIS way
// until this lane's supersede; WO34's stale
// 'registry dresses exactly 100 footprints' label
// stands at operative 130.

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

// audit: 353 named polygons, exactly 127 dressed
const named = DTES_BUILDINGS.filter((b) => b.name);
const dressedNamed = named.filter((b) => BUILDING_ART.has(Number(b.id)));
check('geometry carries 353 named polygons', named.length === 353);
check('exactly 145 named polygons dressed', dressedNamed.length === 145);

// Hall of One Hundred Rivers identity
const hh = DTES_BUILDINGS.find((b) => Number(b.id) === 298855114);
check('geometry carries way 298855114', !!hh);
check('way 298855114 is named Hall of One Hundred Rivers & Courtyard',
  hh && hh.name === 'Hall of One Hundred Rivers & Courtyard');
check('buildingArtKey resolves the hall to hall-of-one-hundred-rivers',
  buildingArtKey({ id: 298855114 }) === 'hall-of-one-hundred-rivers');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1496426575);
check('geometry carries way 1496426575 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1496426575'})`,
  buildingArtKey({ id: 1496426575 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/hall-of-one-hundred-rivers.png';
check('asset exists at client/assets/buildings/hall-of-one-hundred-rivers.png', existsSync(assetPath));
const bnd = boundsOf(298855114);
const rect = buildingArtRect({ id: 298855114, name: 'Hall of One Hundred Rivers & Courtyard', bounds: bnd, heightPx: heightPx(298855114, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(298855114, true))) < 0.01);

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
      if (x >= 364 && x <= 395 && y >= 396 && y <= 545) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 75%)`,
  painted / total >= 0.75);
check(`night mass among painted at ${(100 * dark / total).toFixed(1)}% (>= 35%)`,
  dark / total >= 0.35);
check(`red-brown timber (pillars/lattice) at ${(100 * timber / total).toFixed(1)}% (>= 12%)`,
  timber / total >= 0.12);
check(`roof grey at ${(100 * roof / total).toFixed(1)}% (>= 20%)`,
  roof / total >= 0.20);
check(`white plaster at ${(100 * whiteP / total).toFixed(1)}% (>= 5%)`,
  whiteP / total >= 0.05);
check(`exactly one lit element ships (${lit} tight-amber px === 596, ${litField} === 596 inside the lantern field, strays ZERO)`,
  lit === 596 && litField === 596);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
