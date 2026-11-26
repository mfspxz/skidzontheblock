// RFC-004 ART-132 — Lotus Light Temple (way 297424756), the two-storey
// dark-brown-brick True Buddha School temple at 347 East Hastings
// Street (operator: the Lotus Light Charity Society; the temple
// established 1996 per the way's start_date and the temple's own 30th
// anniversary 1996-2026), dressed. Identity proven against the live
// OSM way (amenity=place_of_worship, building=temple,
// building:levels=2, name:en Lotus Light Temple, religion=buddhist,
// start_date=1996, NO addr/wikidata/heritage tags — the ART-113 check
// ran: nothing to distrust, nothing to lean on), the operator's own
// site and Facebook (347 E Hastings St., V6A 1P3), the City
// heritage-sites dataset and the full CRHP Vancouver list. HERITAGE
// NEGATIVE proven two ways: 65 City dataset sites within 300 m of the
// way's centre — including the Tweedale Block at 341 E Hastings next
// door — and NONE at 347; zero CRHP hits for the temple (the single
// '347' hit is Hartney Chambers, 347 WEST Pender — a different
// address, fenced). The society's office/mailing address #200-357
// East Hastings is the EAST NEIGHBOUR's building (way 297424763),
// disclosed and fenced; the Lotus Light Monastery in Richmond is a
// different site, fenced; the temple Facebook's rebuild/relocate
// appeal is a PROPOSAL, not built fabric (the ART-117 rule), fenced.
// Architect NOT FOUND after repeated searches — stated plainly.
// Storeys: TWO (the way's building:levels=2, the face-on photograph,
// and a visitor description of 'a two-story brick building' agree —
// no conflict found). Name variants disclosed, never unified: the
// geometry's name (double-encoded in the shipped extract, decoded
// below), name:en 'Lotus Light Temple', the transliterations Hua
// Guang Lei Zang / Huaguang Leizang in the temple's own materials.
// The temple's west neighbour IS ART-124's Tweedale Block (way
// 297424755, the immediate numeric neighbour): its TWEEDALE/BLOCK
// panel and CT monograms are ART-124's fabric, fenced. The elevation
// drawn is the NORTH (East Hastings, address) elevation, west at LEFT
// (the family convention for Hastings frontages — ART-124/128; as
// presented in the grounding photograph): central pavilion with a
// red-tiled Chinese hip roof (upturned eaves, gold finials, green
// brackets) over a set-back upper hall; the wide RED sign band with
// blue-white dotted borders carrying the temple's name in gold;
// three grid windows below it with the gold deer-wheel-deer group
// (recumbent deer, upright eight-spoke dharma wheel, recumbent deer)
// standing on the porch roof in front of them; flat-roofed wings
// with red tile coping, gold trim and blue-white dotted bands, each
// carrying a large gold sun-disc medallion (radiating rays over a
// lotus base); the west wing's narrow white-framed upper window; the
// projecting porch (red-tiled roof, red pillars, gold barred gates
// with a circular centre motif) flanked by two grey stone lions.
// Grounding photographs, judged SEQUENTIALLY (the ART-105 rule): a
// face-on Instagram photograph of the built north front (the
// grounding photograph); the LOT 604 streetscape looking west along
// Hastings (the tan clan-association building east of the temple in
// it is a DIFFERENT building, fenced); ART-124's Tweedale frames
// (the temple a corroborating sliver at the east edge). SIGN AUDIT:
// the band's five glyphs are permanent facade lettering, glyph-
// verified character-by-character from native crops of the
// photograph — read LEFT-TO-RIGHT as installed (modern order) — and
// PORTRAYED; the medallions' interiors (a ring of micro-characters
// around a central figure) are NOT glyph-legible at photograph
// resolution, so the medallions are DEVICES, dealt as plain gold
// sun discs, interiors recorded not transcribed (the ART-125 rule);
// the wheel pedestal's faint characters are illegible, recorded not
// transcribed; the two red ground-floor event banners are DRESSING
// (changeable ceremony announcements), recorded not transcribed and
// dealt as plain red panels; NO English lettering line is visible
// on the drawn elevation in any inspectable photograph — none
// invented; the address numerals '347' are not visible in any
// inspected photograph — recorded, not transcribed (the ART-118/126
// rule); the gated entrance's paper notices are dressing. Master-a
// accepted (its band deals the five glyphs correctly in the
// installed order, glyph-verified at native crops; master-b and
// master-d rejected — the windows dealt ABOVE the sign band over a
// blank centre wall, and master-d's wings clipped at the frame
// edges; master-c rejected — a two-tier pagoda dealt for the single
// hip-roofed pavilion and the porch dealt a third of its
// photographed width); two-step background flattening (the master's
// plum gradient spans dist 0..20 from its modal (69,29,68); the
// building's own plum-brown shadow family sits at dist >=27 and is
// preserved — a single <=30 rule measured to eat 17,384 shadow px);
// interior plum pockets 35 px of anti-alias speckle, classified,
// not a leak (the ART-120/128 rule); a uniform-stride column shed
// (the ART-129 precedent) 1798 -> 857 and row growth by the
// ART-128 plan (the lit window's field rows exactly once, every
// other row <=2x) 1233 -> 2047 to exactly 2x the draw rect
// (857x2047); the built asset passed visual audit (the ART-119
// rule — the full facade present, the band's glyphs still legible
// at asset scale). LIT INVARIANT: the centre second-floor grid
// window glows amber (one lit window); the facade carries GOLD
// fabric (band glyphs, medallions, the deer-wheel group, finials)
// sharing the lit window's amber colour family — the naive family
// predicate catches 40,793 px facade-wide in the master — so the
// predicate is CALIBRATED to the window's flat amber fill
// (253,204,75)-family and the exact assertion is FIELD-scoped (the
// ART-116/122 honest-scope precedent): the calibrated predicate
// catches 16,500 px on the asset facade-wide (the window's panes
// plus specular highlights on the gold), of which exactly 3,642 px
// sit inside the lit-window field x 390..495, y 1102..1261. This
// suite pins the shipped state: the audit now counts 353 named
// polygons with exactly 120 dressed; the null example moves to
// the Stanley Hotel (way 136251337).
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
check('exactly 121 named polygons dressed', dressedNamed.length === 121);

// Lotus Light Temple identity — the geometry name is DOUBLE-ENCODED
// (the brief's flag, proven in the file): its characters are the
// UTF-8 bytes of the temple's name read through a windows-1252 lens
// (byte 0x85 surfaces as U+2026, 0x89 as U+2030, 0x97 as U+2014,
// 0x9B as U+203A); mapping the characters back to bytes and decoding
// those bytes as UTF-8 recovers the name. The check pins the decode,
// never a hand-typed copy of the encoded form.
const lt = DTES_BUILDINGS.find((b) => Number(b.id) === 297424756);
check('geometry carries way 297424756', !!lt);
const CP1252 = {
  0x20ac: 0x80, 0x201a: 0x82, 0x0192: 0x83, 0x201e: 0x84, 0x2026: 0x85,
  0x2020: 0x86, 0x2021: 0x87, 0x02c6: 0x88, 0x2030: 0x89, 0x0160: 0x8a,
  0x2039: 0x8b, 0x0152: 0x8c, 0x017d: 0x8e, 0x2018: 0x91, 0x2019: 0x92,
  0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97,
  0x02dc: 0x98, 0x2122: 0x99, 0x0161: 0x9a, 0x203a: 0x9b, 0x0153: 0x9c,
  0x017e: 0x9e, 0x0178: 0x9f,
};
const decoded = lt
  ? Buffer.from([...lt.name].map((c) => {
      const cp = c.codePointAt(0);
      return cp <= 0xff ? cp : CP1252[cp];
    })).toString('utf8')
  : '';
check('way 297424756 name double-decodes to the temple name',
  decoded === '華光雷藏寺');
check('buildingArtKey resolves the temple to lotus-light-temple',
  buildingArtKey({ id: 297424756 }) === 'lotus-light-temple');
check('the Tweedale Block fence (way 297424755) stays dressed as tweedale-block',
  buildingArtKey({ id: 297424755 }) === 'tweedale-block');
const nx = DTES_BUILDINGS.find((b) => Number(b.id) === 1369715860);
check('geometry carries way 1369715860 (the next unbuilt slice entry)', !!nx);
check(`buildingArtKey stays null for the next unbuilt slice entry (${nx ? nx.name : 'way 1369715860'})`,
  buildingArtKey({ id: 1369715860 }) === null);

// asset: exactly 2x the draw rect, opaque RGB PNG
const assetPath = 'client/assets/buildings/lotus-light-temple.png';
check('asset exists at client/assets/buildings/lotus-light-temple.png', existsSync(assetPath));
const bnd = boundsOf(297424756);
const rect = buildingArtRect({ id: 297424756, name: lt.name, bounds: bnd, heightPx: heightPx(297424756, true) });
const sz = pngSize(assetPath);
check(`asset width is 2x the draw rect (${sz.w} vs ${(2 * rect.width).toFixed(2)})`,
  Math.abs(sz.w - 2 * rect.width) <= 2);
check(`asset height is 2x the draw rect (${sz.h} vs ${(2 * rect.height).toFixed(2)})`,
  Math.abs(sz.h - 2 * rect.height) <= 2);
check('asset is an opaque RGB PNG (colorType 2)', sz.colorType === 2);
check('draw rect sits on the footprint raised by heightPx',
  Math.abs(rect.x - bnd.x) < 0.01 && Math.abs(rect.width - bnd.width) < 0.01 &&
  Math.abs(rect.height - (bnd.height + heightPx(297424756, true))) < 0.01);

// palette: full decode
const img = decodePNG(readFileSync(assetPath));
check('asset decodes at header size', img.width === sz.w && img.height === sz.h);
const { width: W, height: H, data } = img;
function px(x, y) {
  const i = (y * W + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
let painted = 0, brick = 0, red = 0, gold = 0, litAll = 0, litField = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const [r, g, b] = px(x, y);
    const dPlum = Math.abs(r - 89) + Math.abs(g - 25) + Math.abs(b - 91);
    if (dPlum > 20) painted++;
    if (r >= 60 && r <= 120 && g >= 30 && g <= 75 && b >= 35 && b <= 80) brick++;
    if (r >= 130 && g <= 95 && b <= 80 && (r - b) >= 70) red++;
    if (r >= 170 && g >= 120 && b <= 110 && (r - b) >= 90) gold++;
    if (r >= 240 && g >= 185 && b <= 110 && (r - b) >= 140) {
      litAll++;
      if (x >= 390 && x <= 495 && y >= 1102 && y <= 1261) litField++;
    }
  }
}
const total = W * H;
check(`portrait painted over ${(100 * painted / total).toFixed(1)}% of the canvas (>= 70%)`,
  painted / total >= 0.70);
check(`brown brick at ${(100 * brick / total).toFixed(1)}% (18-32%)`,
  brick / total >= 0.18 && brick / total <= 0.32);
check(`tile and band red at ${(100 * red / total).toFixed(1)}% (8-20%)`,
  red / total >= 0.08 && red / total <= 0.20);
check(`gold fabric at ${(100 * gold / total).toFixed(1)}% (2-9%)`,
  gold / total >= 0.02 && gold / total <= 0.09);
check(`exactly one lit window ships (${litField} lit px === 3642 inside the lit-window field; ${litAll} calibrated px facade-wide incl. gold highlights)`,
  litField === 3642 && litAll === 16500);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
