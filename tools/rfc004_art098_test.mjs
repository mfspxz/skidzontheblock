// RFC-004 ART-098 -- Chinese Cultural Centre (main
// block), 50 East Pender Street (OSM way 298855110):
// bespoke building art beyond WO-4's named eight. The
// slice's seventy-eighth entry: the audit below
// recomputes the dressed count from the shipped
// geometry (82 named polygons).
//
// Identity, proven before any master was trusted (the
// ART-021..097 discipline): the geometry's way
// 298855110 carries the name 'Chinese Cultural
// Centre'; bounds 2914.54 x 1678.88 px, bounds centre
// (156372.44, 143834.16). The live OSM way carries
// addr:housenumber 50, East Pender Street,
// amenity=community_centre, roof:colour #bbbbbb,
// wikidata Q28224474, website cccvan.com -- and NO
// building:levels, NO start_date and NO architect
// tags (those sit on the East Wing way). Its nodes
// span the block Carrall to Columbia on the Pender
// frontage. THIS IS THE MAIN BLOCK, not the East Wing
// at 555 Columbia (way 867181096, dressed by ART-094):
// the two ways are distinct buildings sharing
// wikidata Q28224474, and identity is settled by
// geography -- this way is the west/central block
// fronting Pender. Documentary record (Wikipedia read
// in full; Canadian Encyclopedia; Parks Canada's
// statement for Vancouver's Chinatown National
// Historic Site, designated 2011; the building's own
// plaque, erected 1980, photographed 2024): the
// Chinese Cultural Centre of Greater Vancouver, HQ 50
// E. Pender St; org founded 1973; the 1978 joint
// CCC/National Gallery competition (40 firms) won by
// Hong Kong architect James K. M. Cheng; the first
// administration and education complex finished 1980
// and officially opened September 14, 1980 (the
// plaque's date); the adjoining Dr. David S.C. Lam
// Auditorium completed 1986; the Museum and Archives
// building added 1998, designed by Joe Wai, is the
// 555 Columbia building = the East Wing way, NOT this
// way. ATTRIBUTION RE-EXAMINED FOR THIS WAY (not
// inherited from ART-094): the Cheng attribution for
// this polygon rests on the documentary record, NOT
// on OSM tags -- this way carries none; Joe Wai's
// 1998 work attaches to the East Wing way only. Date
// tension disclosed, not settled: plaque/opening =
// Sept 14, 1980 vs Parks Canada's bracket 'the
// Chinese Cultural Centre (1981-86)' (through the
// auditorium's 1986 completion). HERITAGE: NO
// Canadian Register entry -- a disclosed negative
// ('Chinese Cultural' occurs 0 times in the full CRHP
// Vancouver list, grep-verified on the hunt); no
// Vancouver Heritage Register entry for 50 E Pender
// found in sources consulted. Standing: named in
// Parks Canada's statement as a significant newer
// cultural resource of the Chinatown NHS, within the
// Chinatown Historic Area HA-1. STOREYS: no consulted
// source states a count for this way and OSM carries
// no building:levels; the Pender elevation as
// photographed is two storeys (ground floor +
// colonnaded upper floor) under the parapet, and the
// massing follows the photograph (the ART-097
// stated-plainly pattern).
//
// THE PHOTOGRAPH: the facade grounds in the Wikimedia
// Commons photograph '41552-Vancouver
// (36799644524).jpg' (6016x4016, xiquinhosilva,
// 2017-05-13, CC BY 2.0, sha256 23a55078...) -- the
// image Wikipedia carries captioned 'The Chinese
// Cultural Centre Headquarters' (the ART-094 lane
// rejected this same file for the East Wing precisely
// because it depicts THIS building). Judged against
// native-resolution tiles of the file, it agrees in
// every testable particular: exposed-aggregate
// grey-brown concrete throughout; flat parapet with
// incised rectangular fret lines stepping up at
// centre to a raised sign block; upper floor a
// colonnade of massive round concrete columns
// carrying a deep concrete beam, dark-framed windows
// with pale blinds behind, a continuous red metal
// railing with a Chinese key/fret pattern in front;
// ground floor recessed -- entrance doors
// west-of-centre under a white sign band, a central
// open passage through the building to the courtyard
// (the white wall and bust visible through it belong
// to Dr. Sun Yat-Sen Park, NOT this building), a pair
// of white marble stone lions on pedestals flanking
// the passage, and a gift-shop storefront at the east
// end. The polygon also contains the 1986 auditorium
// volume (its own Commons photograph audited on the
// hunt); the portrait draws the Pender elevation
// only, per family one-elevation precedent.
// ELEVATION DRAWN: the Pender (north, address)
// elevation; as photographed from Pender looking
// south, the Carrall (west) end stands at the
// portrait's left.
//
// SIGN AUDIT: TWO signs are portrayed, both permanent
// facade lettering legible in the building's own
// photograph and glyph-verified character-by-
// character at native-resolution crops of the shipped
// panels: (1) the parapet sign -- the CCC
// three-diamond logo plus six brushed-metal Chinese
// characters (ZHONG HUA WEN HUA ZHONG XIN, reading
// left-to-right) over brushed-metal capitals CHINESE
// CULTURAL CENTRE, every character and letter
// correct; (2) the entrance band -- red calligraphy
// of the same six characters plus black capitals
// CHINESE CULTURAL CENTRE, every character and letter
// correct. No stencil was needed (the ART-069
// precedent held in reserve). The red banner on the
// railing (S.K. Lee Academy summer camp) and the
// gift-shop storefront lettering are changeable
// dressing, recorded here, not transcribed; the
// entrance door-glass '50' is recorded, not
// transcribed (the ART-083 rule).
//
// THE BUILD IS A DISCLOSED THREE-PANEL JOIN (this
// build's remedy, in the shape of ART-095's band
// deletion and ART-097's box extension): the draw
// rect is 2914.54 x 1712.88 px, so the asset is
// 5829x3426 and the <=2x growth bound needs master
// content at least 2915 wide x 1713 high. Three
// whole-facade masters were generated from one
// detailed prompt and all fell short on both axes
// (1920x1104, sha256 0d93f696...; 2192x1152, sha256
// f0814f44...; 2048x1216, sha256 002397fa...): the
// widest carries its facade in only ~700 of 1152
// rows, and the first also deals two amber windows
// and an invented logo pylon. The facade was
// therefore generated as THREE portrait panels
// (1280x1920 each), one per third of the elevation,
// from one shared style brief with datum-locked
// wording, and joined in the build by INTEGER
// vertical translation only -- no resampling
// anywhere; every shipped pixel is a native panel
// pixel. Panel W (west third, sha256 833e2ec3...):
// parapet with incised fret panels, colonnade, red
// fret railing, all windows dark (strict-band lit
// count 0), the entrance doors and white sign band
// at the right, one stone lion at the right edge.
// Panel M3 (middle third, sha256 edb0fb6b...): the
// raised sign block (glyphs verified), colonnade and
// railing, the central open passage flanked by the
// pair of stone lions, exactly one warm amber lit
// window (strict band 3,697 px at panel x 671..861,
// y 944..1131). Panel E (east third, sha256
// 7d690fab...): parapet with large incised fret
// panels, colonnade, pale unlit windows (strict-band
// lit count 0), red railing, dark shopfront, no
// lettering. Rejected panel takes, disclosed: the
// first middle take dealt the sign block as a tall
// stepped PYRAMID tower with the logo twice -- an
// invention the photograph disproves; the second
// middle take (sha256 a8a701cb...) dealt a correct
// low sign block, correct glyphs and one lit window
// (3,657 px) but a shorter facade span (painted rows
// 225..1779 of 1920) and was passed over for M3's
// fuller frame. JOIN GEOMETRY (measured): the
// red-railing centroid rows are W 1112, M3 1055,
// E 973; the panels are translated by dy 0 / -57 /
// -139 to align them, and the joined master is the
// common row window [0, 1781) of the aligned stack
// (W rows 0..1780, M3 rows 57..1837, E rows
// 139..1919) at x offsets 0/1280/2560 -- 3840x1781,
// no fill, no blending, two hard vertical seams at
// joined x=1280 and x=2560. Dealt defects of the
// join, disclosed: the panels were dealt at slightly
// different vertical scales, so the parapet line and
// the base line step at the seams (the real parapet
// itself steps at the sign block); panel W deals ONE
// lion at the entrance in addition to panel M3's pair
// flanking the passage, so the portrait carries three
// lions where the building has two (a furnishing
// duplication; no sign, datum or identity fact is
// affected); each panel's plum sky differs slightly
// in shade at the seams.
//
// Exactly one lit window ships: the middle panel's
// one warm amber upper-floor window. The lit unit is
// isolated on its strict measured band (the band
// r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105 isolates
// 3,697 pixels on the joined content, ALL inside that
// window's glass at content x 1951..2141, y
// 825..1012; the west and east panels contribute 0
// band pixels) and asserted pre/post build by exact
// mask equality through the index maps (build.py;
// 11,156 pixels as shipped).
//
// Mapping: native pixels only, zero resampling -- the
// joined master's content box (3840x1719, by the
// painted-fraction rule at 0.02 with 'painted' as
// colour distance > 45 from the joined master's
// top-corner-median background (87, 73, 89); the rule
// box measures 3840x1711 at y 70..1780, two rows short
// of the height bound, and is extended upward by 8 of
// the joined master's own plum-sky rows to y 62..1780
// under the ART-097 remedy, disclosed above) is GROWN
// on columns 3840 -> 5829 and on rows 1719 -> 3426 by
// block-proportional repeat of the lowest-detail lines
// within eight blocks (every source line at most
// twice). The asset is 5829x3426 (2x the draw rect:
// bounds 2914.54 x 1678.88 px plus heightPx 34).
// Asset sha256 69b44d73... (4,728,289 bytes),
// installed by the chunked-append writer with
// readback hash verify.
//
// 286.1 m from the Main & Hastings anchor, the slice's
// seventy-eighth unbuilt entry; the next nearest
// unbuilt named building in the chain's order is
// North Star Hotel (way 299753771) at 286.8 m.
// (312 Main remains excluded under WO-9.)
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DTES_BUILDINGS } from '../client/js/dtes-geometry.js';
import { BUILDING_ART, STOREFRONT_CARDS, buildingArtKey, buildingArtRect } from '../client/js/building-art.js';
import { decodePNG } from './png_codec.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
function check(name, ok, detail = '') {
  if (ok) { pass += 1; console.log(`PASS  ${name}${detail ? ' — ' + detail : ''}`); }
  else { fail += 1; console.log(`FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
}

function pngSize(file) {
  const buf = readFileSync(file);
  if (buf.length < 26 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}
function boundsOf(points) {
  let a = 1e18, b = 1e18, c = -1e18, d = -1e18;
  for (const [x, y] of points) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return { x: a, y: b, width: c - a, height: d - b };
}
// heightPx, replicated from the WO34 suite (the art system's
// governing replication of map.js BUILDING_RENDER).
function heightPx(id, named) {
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  return 18 + (h % 5) * 8 + (named ? 8 : 0);
}

// --- the audit invariants: WO-4's named eight all carry art ---
const WO4_FOOTPRINTS = [299338917, 295874910, 295882770, 297638010, 299585388, 297417369, 620738803];
check('WO-4: all seven footprint buildings registered', WO4_FOOTPRINTS.every((id) => BUILDING_ART.has(id)));
check('WO-4: both footprint-less buildings stand as cards',
  ['funky-winker-beans', 'the-44'].every((k) => STOREFRONT_CARDS.some((c) => c.key === k)));

// --- the audit count, recomputed from the shipped geometry ---
const byId = new Map(DTES_BUILDINGS.map((b) => [Number(b.id), b]));
const namedPolygons = DTES_BUILDINGS.filter((b) => b.name && b.name.trim());
const dressedNamed = namedPolygons.filter((b) => BUILDING_ART.has(Number(b.id)));
check('audit: 353 named polygons in the shipped geometry', namedPolygons.length === 353, `${namedPolygons.length}`);
check('audit: exactly 112 named polygons dressed after ART-098', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Chinese Cultural Centre: registry, geometry, asset, placement ---
const ID = 298855110;
const src = byId.get(ID);
check('geometry carries way 298855110', Boolean(src));
check('way 298855110 is Chinese Cultural Centre', src && src.name === 'Chinese Cultural Centre', src ? src.name : 'missing');
check('buildingArtKey resolves the building to chinese-cultural-centre', buildingArtKey({ id: ID }) === 'chinese-cultural-centre');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'chinese-cultural-centre.png');
check('asset chinese-cultural-centre.png exists', existsSync(file));
if (src && existsSync(file)) {
  const building = { id: ID, bounds: boundsOf(src.points), heightPx: heightPx(ID, true) };
  const rect = buildingArtRect(building);
  const size = pngSize(file);
  check('asset is exactly 2x its draw rect (±rounding)',
    size && Math.abs(size.width - rect.width * 2) <= 2 && Math.abs(size.height - rect.height * 2) <= 2,
    size ? `${size.width}x${size.height} vs rect ${Math.round(rect.width)}x${Math.round(rect.height)}` : 'unreadable png');
  check('asset is opaque RGB (the WO-4 portrait form)', size && size.colorType === 2, size ? `colorType ${size.colorType}` : '');
  check('draw rect sits on the footprint, raised by heightPx',
    Math.abs(rect.x - building.bounds.x) < 0.01 && Math.abs(rect.y - (building.bounds.y - building.heightPx)) < 0.01
    && Math.abs(rect.width - building.bounds.width) < 0.01);
  const img = decodePNG(readFileSync(file));
  check('asset fully decodes at its header size', img.width === size.width && img.height === size.height);
  // A painted building, not a surround frame: the
  // documented palette is present. The palette floors
  // are RECALIBRATED for this portrait (the ART-034+
  // precedent): the sanity rides on the painted share
  // (colour distance > 45 from the joined master's
  // plum background (87, 73, 89) -- the build's own
  // rule), the warm-concrete share (the
  // exposed-aggregate concrete of the facade), the
  // red-railing share (the continuous red key-fret
  // railing), the pale-glass share (the blinds and
  // pale glazing behind the colonnade), the
  // white-stone share (the marble lions), the dark
  // share (painted pixels under sum 150: the recessed
  // ground floor, the passage and deep shadow), and
  // the lit share on the strict measured band this
  // portrait's one lit window uses (the band r>=200,
  // r-g>=52, g-b>=35, b<=112, r-b>=105 isolates 3,697
  // pixels on the joined content, ALL inside the
  // middle panel's one warm window; the west and east
  // panels contribute 0 band pixels). All floored
  // below their measured values on the shipped asset
  // (measured: 83.4% painted, 20.3% warm concrete,
  // 1.80% red railing, 2.07% pale glass, 1.19% white
  // stone, 40.5% dark, 0.056% lit).
  let painted = 0, concrete = 0, railing = 0, glass = 0, stone = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      const isPainted = Math.abs(r - 87) + Math.abs(g - 73) + Math.abs(b - 89) > 45;
      if (isPainted) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the middle
        // panel's warm amber window, mask-audited
        // pre/post build (build.py) at asset x
        // 2950..3239, y 1644..2018. Warm-lit pixels
        // anywhere else would be a second lit cell
        // or a palette leak.
        if (x < 2926 || x > 3263 || y < 1620 || y > 2042) litOutside += 1;
      }
      if (r >= 120 && r <= 185 && (r - g) >= 8 && (r - g) <= 40 && (g - b) >= 2 && (g - b) <= 30) concrete += 1;
      if (r > 110 && (r - g) > 45 && (r - b) > 45) railing += 1;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (r >= 150 && r <= 215 && g >= 150 && g <= 215 && b >= 150 && b <= 215 && (mx - mn) <= 25) glass += 1;
      if (r >= 205 && g >= 205 && b >= 205 && (mx - mn) <= 30) stone += 1;
      if (isPainted && s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the exposed-aggregate concrete of the facade', concrete / px > 0.15, `${(100 * concrete / px).toFixed(1)}% concrete`);
  check('asset carries the red key-fret railing', railing / px > 0.008, `${(100 * railing / px).toFixed(2)}% railing`);
  check('asset carries the pale blinds and glazing of the colonnade', glass / px > 0.010, `${(100 * glass / px).toFixed(2)}% glass`);
  check('asset carries the white marble of the lions', stone / px > 0.005, `${(100 * stone / px).toFixed(2)}% stone`);
  check('asset carries the recessed ground floor and passage shadow', dark / px > 0.30, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.0002, `${(100 * lit / px).toFixed(3)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-098 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
