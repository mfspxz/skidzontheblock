// RFC-004 ART-116 — Chinese Nationalist League
// Building, Vancouver: OSM way 297618721.
//
// IDENTITY, proven against the way's own
// evidence before any master was trusted: the
// geometry's way 297618721 carries the name
// 'Chinese Nationalist League Building';
// bounds 496.20 x 659.72 px, bounds centre
// (170520.5, 143669.1). The live OSM way
// (fetched on the hunt, saved in the lane
// scratch): building=yes, building:levels 4,
// start_date 1920, architect William
// Edwardes Sproat, historic=building, a
// heritage link to the Canadian Register of
// Historic Places id 2744, wikidata
// Q130362887; nodes lat 49.28008..49.28026,
// lon -123.09767..-123.09746 (about 15.3 x
// 20.5 m) at the SE corner of Gore Avenue x
// East Pender Street, with a notch on its SW
// portion — ONE way, ONE building.
//
// THE WAY IS ONE BUILDING: the Chinese
// Nationalist League Building, 525 Gore
// Avenue — the Canadian Register id 2744
// read in full ("Nationalist League
// Building", other names Kuomintang
// Building / Chinese Nationalist League
// Building, Borden number DhRs-153, formally
// recognized 2003/01/14): built 1920 as the
// Kuomintang's western Canadian
// headquarters, architect W. E. Sproat (his
// landmark building), FOUR storeys, the
// eastern gateway to Chinatown; its
// character-defining elements include the
// prominent corner location, the flags, the
// pressed-metal cornice, the arcading, the
// Diocletian windows, the pilasters and
// capitals emphasised by polychromy, the
// stores with awnings at street level, the
// entry to the main store through the door
// on the corner chamfer, the distinctive
// fourth-floor windows and the large-scale
// signage. The Chinatown Society Heritage
// Buildings Association corroborates: 525
// Gore, built 1920, Heritage Category A.
// NO STOREY CONFLICT: the Register, the
// OSM levels tag (4) and the photographs
// agree. NO AMALGAMATION (the ART-110 case
// does not fire — no other listed building
// shares this polygon), NO demolished
// predecessor, NO name trap: the geometry's
// name is the Register's own alternate
// name.
//
// THE WIKIDATA TAG, verified before it was
// trusted (the ART-113 discipline): entity
// Q130362887 carries CRHP id 2744, Borden
// number DhRs-153, the address 525 Gore
// Avenue and coordinates inside this way's
// bounding box — it IS this building, and
// its image 'KMT Blg.jpg' depicts it. A
// Nominatim address node for 525 Gore
// Avenue also sits inside the way's bbox.
//
// PHOTOGRAPHS (judged SEQUENTIALLY, the
// ART-105 hazard rule; parallel reads were
// never used for a judgement): (1) Commons
// 'KMT Blg.jpg' (2580x1932, sha256
// 254f9139...), the wikidata image — an
// oblique corner view from across East
// Pender; (2) Commons 'Kuomintang Building,
// 1 June 2025.jpg' (3094x2620, sha256
// f835ea90...), a clearer oblique from the
// same viewpoint. A Commons geosearch
// within 300 m returned the neighbours
// (May Wah Hotel and others), none confused
// with this building. The ground-floor crop
// of the 2025 photograph confirms the
// recessed door on the corner chamfer under
// the awning.
//
// ELEVATION DRAWN: the GORE (east, address)
// elevation, flat — south end at LEFT, the
// chamfered corner bay dealt face-on at
// RIGHT (the Pender corner). Four storeys
// of pale yellow/cream painted brick, white
// pilasters with capitals, a white
// pressed-metal cornice; fourth floor: two
// large round-arched Diocletian windows,
// one narrow rectangular window and the
// chamfer's own narrow window; floors three
// and two: two wide and one narrow
// rectangular windows each; ground floor:
// cream storefronts with barred shop
// windows, the recessed door ON THE
// CHAMFER, a yellow awning above.
//
// SIGN AUDIT: the gold frieze band between
// the fourth and third floors carries the
// building's name in twelve characters,
// 中國國民黨駐加拿大總支部 (Chinese
// Nationalist League, Canada head office),
// written RIGHT-TO-LEFT — verified glyph by
// glyph from a PIL crop of the building's
// own 2025 photograph (right segment
// 中國國民黨駐, left segment 加拿大總支部).
// The Pender face carries the same band
// (its first segment verified from a crop;
// the continuation is tree-obscured in both
// photographs) — recorded, not transcribed
// (undrawn elevation). The small blue
// plaque on the Gore face above the awning
// could NOT be glyph-verified: crops from
// BOTH photographs are too blurry (several
// glyphs ambiguous) — recorded, not
// transcribed; it is dealt as a plain blue
// panel. The awning's 中華公司 / JONG WAH
// COMPANY is tenant dressing — recorded,
// not transcribed. The roof flags (Canada,
// ROC, KMT) are identification per the
// Register, not facade fabric in the flat
// portrait.
//
// MASTERS (audited SEQUENTIALLY): master-a
// (2736x912, sha256 7985f298...) REJECTED —
// its band was dealt in the correct
// right-to-left order with clean glyphs,
// but floors two and three were dealt as
// continuous ribbon windows (the building
// has individual punched windows) with the
// entire third-floor ribbon lit orange, and
// its content (about 2560 px wide) exceeds
// the 992 px canvas — geometry-fatal.
// master-b (1344x1792, sha256 42871ac7...)
// ACCEPTED as the base — correct
// composition throughout: individual
// punched windows, exactly ONE lit window
// (third-floor centre), the plaque as a
// plain blue panel, the chamfer and its
// door at right, a blank awning, cornice
// and pilasters — BUT its band was dealt in
// modern LEFT-TO-RIGHT order, contradicting
// both photographs.
//
// THE DISCLOSED CORRECTION (the ART-069/106
// precedent class): master-b's own twelve
// glyph cells were permuted into the
// photograph's right-to-left order — a pure
// column permutation inside the band strip
// (rows 576..671, span x 209..1129), cells
// cut on the generator's uniform pitch from
// the measured end-glyph centres (246 and
// 1084, pitch 76.2), asserted multiset-
// identical with the diff confined to the
// strip; no glyph mirrored, redrawn or
// imported. An earlier cluster-segmentation
// attempt merged the wide 總 with 大's
// strokes and mis-cut two cells; it was
// discarded (both failed attempts are on
// the receipt). The corrected master-b2
// (sha256 5ddf5b69...) was re-read in three
// sequential chunks: its band reads, image
// order, 部支總大拿加駐黨民國國中 — the
// building's inscription in its proven
// order, all twelve glyphs complete; faint
// hairline seams at some cell boundaries
// are the correction's disclosed artefact.
// The shipped asset's band was re-cropped
// and re-verified glyph by glyph.
//
// THE BUILD (native pixels only, zero
// resampling; scratch build.py): content
// 1072x1621 (corner-median plum (77,34,75),
// dist > 30) carried to 960x1387 by (1) a
// COLUMN DROP PLAN: -112 lowest-detail
// unprotected columns dropped; (2) a ROW
// DROP PLAN: -234 lowest-detail unprotected
// rows dropped (the ART-112/113 precedents);
// lit lines, band-glyph lines and plaque
// lines protected (never dropped); the
// built content is pasted centred (16 px
// margins) on a plum canvas.
//
// THE LIT WINDOW, honestly scoped (the
// ART-111 precedent): exactly one lit
// window ships — the third-floor centre
// window, warm amber. The facade's gold
// band glyphs and yellow palette share the
// amber family, so no colour box isolates
// the window asset-wide; the invariant is
// asserted on the WINDOW FIELD. The
// flat-core box (r >= 250, g 195..220,
// b 95..125) isolates exactly 6,722 px
// inside the lit window's field (asset
// x 421..582, y 588..767; core bbox
// x 438..572, y 604..752), ZERO in every
// other window; outside the field the box's
// pixels are the disclosed amber-family
// fabric — 1,060 px of band-glyph shading
// in the band zone (asset y 430..524) and
// 100 px of awning highlights in the
// awning zone (asset y 1167..1201) — and
// ZERO anywhere else. The build asserted
// the field count exactly before and after
// both drop plans.
//
// Mapping: content 960x1387 on the plum
// canvas -> asset 992x1419 (exactly 2x the
// draw rect: bounds 496.20 x 659.72 px plus
// heightPx 50). Asset sha256 acc5d351...
// (954,528 bytes), installed by the
// chunked-append writer with readback hash
// verify; the build is deterministic (a
// re-run reproduced the asset byte-for-byte,
// and the correction re-run reproduced
// master-b2 byte-for-byte).
//
// 321.7 m from the Main & Hastings anchor,
// the slice's ninety-sixth entry in the
// chain's order; the next nearest unbuilt
// named building in the chain's order is
// Sparrow Chinatown (way 297614066) at
// 322.3 m, then Brixton Flats (963624584)
// at 323.6 m, Moon Gate (1369715858) at
// 324.0 m, Water Street Garage (136571589)
// at 324.3 m and China Maple Hall
// (298855113) at 324.8 m. (312 Main remains
// excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-116', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Chinese Nationalist League Building: registry, geometry, asset, placement ---
const ID = 297618721;
const src = byId.get(ID);
check('geometry carries way 297618721', Boolean(src));
check('way 297618721 is the Chinese Nationalist League Building', src && src.name === 'Chinese Nationalist League Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to chinese-nationalist-league-building', buildingArtKey({ id: ID }) === 'chinese-nationalist-league-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'chinese-nationalist-league-building.png');
check('asset chinese-nationalist-league-building.png exists', existsSync(file));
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
  // precedent): the painted share rides against this
  // asset's own plum (77/34/75) at dist > 20; the
  // yellow-brick share is the dealt pale yellow brick
  // (within 60 of (238,226,141)); the dark share is
  // the dark window glass, glyph outlines and trim
  // (max < 95). All floored below their measured
  // values on the shipped asset (measured: 90.6%
  // painted, 22.7% yellow brick, 33.0% dark). The lit
  // checks use the flat-core box calibrated to this
  // window's measured core fill (see the header):
  // litField counts the box inside the shipped
  // window's field and must be exactly 6,722;
  // litBand and litAwning count it in the two
  // disclosed amber-family zones (1,060 and 100);
  // litStray counts it anywhere else and must be
  // zero — the ART-111 zone-scoped invariant.
  let painted = 0, yellow = 0, dark = 0;
  let litField = 0, litBand = 0, litAwning = 0, litStray = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const mx = Math.max(r, g, b);
      if (Math.abs(r - 77) + Math.abs(g - 34) + Math.abs(b - 75) > 20) painted += 1;
      if (Math.abs(r - 238) + Math.abs(g - 226) + Math.abs(b - 141) < 60) yellow += 1;
      if (mx < 95) dark += 1;
      const isLit = r >= 250 && g >= 195 && g <= 220 && b >= 95 && b <= 125;
      if (isLit) {
        if (x >= 421 && x <= 582 && y >= 588 && y <= 767) litField += 1;
        else if (y >= 430 && y <= 524) litBand += 1;
        else if (y >= 1167 && y <= 1201) litAwning += 1;
        else litStray += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.85, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale yellow brick', yellow / px > 0.18, `${(100 * yellow / px).toFixed(1)}% yellow brick`);
  check('asset carries the dark window glass and trim', dark / px > 0.28, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the one lit window (exactly the asserted 6,722 px in its field)', litField === 6722, `${litField} lit px in the window field`);
  check('amber-family fabric stays in its disclosed zones (band 1,060 + awning 100)', litBand === 1060 && litAwning === 100, `${litBand} band + ${litAwning} awning`);
  check('no lit-box pixels stray outside the window field and the disclosed zones', litStray === 0, `${litStray} stray`);
}

console.log(`\nRFC004 ART-116 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
