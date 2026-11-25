// RFC-004 ART-117 — Sparrow Chinatown,
// Vancouver: OSM way 297614066.
//
// IDENTITY, proven against the way's own
// evidence before any master was trusted:
// the geometry's way 297614066 carries the
// name 'Sparrow Chinatown'; bounds
// 516.86 x 1164.16 px, bounds centre
// (168802.1, 145341.9). The live OSM way
// (fetched on the hunt, saved in the lane
// scratch): addr 239 Keefer Street,
// building=apartments, building:flats 25,
// building:levels 8, website
// sparrowchinatown.com; nodes lat
// 49.27954..49.27986, lon
// -123.09841..-123.09819 (about
// 16.2 x 36.3 m) — a mid-block lot on the
// SOUTH side of Keefer Street between
// Columbia and Gore, fronting Keefer at
// its north end (the City design record:
// a 50' x 120' site) — ONE way, ONE
// building.
//
// THE WAY IS ONE BUILDING: Sparrow
// Chinatown, 239 Keefer Street — a modern
// mixed-use concrete building COMPLETED
// 2024 (MLS year built 2024; strata
// EPS10783), developer Rendition
// Developments, architect Mallen Gowing
// Berzins Architecture (MGBA). The City
// permit record (Urban Design Panel
// minutes 2017-09-06, RZ-2017-00703;
// CHAPC minutes 2017-09-14, DP-2017-00703):
// an 8-storey mixed-use building — retail
// on the first storey and a mezzanine
// above, general office on the second and
// third storeys, 25 market dwelling units
// on the fourth through eight storeys —
// over two levels of underground parking
// with vehicular access from the lane via
// car elevator. OSM agrees (flats 25,
// levels 8). STOREY CONFLICT DISCLOSED,
// not settled: some resale marketing
// (thecondoshop, circlere) says NINE
// storeys and a strata unit numbered 903
// exists; the portrait follows the permit
// record's EIGHT. Earlier project name
// "Keefer Gardens" (the 2017 proposal).
// HERITAGE NEGATIVE stated plainly: NO
// CRHP entry exists for 239 Keefer (the
// Keefer Street entries are other
// addresses: 135, 218 (CRHP 2746, Keefer
// Rooms — fenced off in ART-114), 658,
// 828, 1024). The site's predecessor was
// a single-storey Chinatown Supermarket
// structure, demolished for this building
// (the architect's design rationale:
// "replaces an existing single-storey
// vacant structure"); no register listing
// belongs to it.
//
// PHOTOGRAPHS (judged SEQUENTIALLY, the
// ART-105 hazard rule; parallel reads were
// never used for a judgement): NO Commons
// photograph of this building exists
// (geosearch within 300 m returned only
// neighbours — 218 Keefer, the May Wah
// Hotel and others; title searches
// returned birds). The facade evidence is
// the building's own MLS listing
// photographs (R3170614 gallery, judged
// one at a time): an aerial from the
// southeast (3072x1728, sha256
// dacd9749...) showing the Keefer face —
// three bays of full-height glass with
// balconies and dark slat screens, the
// board-formed concrete west party wall,
// the rooftop terrace and the neighbours'
// awning shops to the east — and an
// aerial from the east with the listing's
// location pin on this building
// (3072x1728, sha256 b2a079f6...). The
// Livabl "Sparrow_Exterior" image is a
// 2020 presale RENDERING, not a
// photograph, and grounds nothing; the
// 2017 proposal rendering's
// Chinese-character facade band was never
// built (see the sign audit).
//
// ELEVATION DRAWN: the KEEFER (north,
// address) elevation, flat — west end at
// LEFT. Eight storeys: ground-floor
// retail (dark storefronts under flat
// black canopies), seven glazed rows
// above in three bays (full-height dark
// glass, balconies with black glass
// railings, dark charcoal slat screen
// panels, pale mint blinds in a few
// windows), a thick black parapet band,
// a rooftop terrace with black railing,
// planters and small trees, and a
// set-back penthouse.
//
// SIGN AUDIT: NO lettering is portrayed.
// No permanent facade lettering — no name
// sign, no address numerals — is legible
// on the built building in either
// photograph (native crops of the face
// and the ground floor were inspected).
// The 2017 PROPOSAL rendering's large
// Chinese-character band was criticized
// at the time and was NEVER BUILT — it is
// not portrayed. The ground-floor windows
// carry "For Sale" leasing posters —
// changeable dressing, recorded, not
// transcribed. The awning signs visible
// at the frame's edges (the bakery
// neighbours east on Keefer) stand on the
// NEIGHBOURS' fabric — recorded, not
// transcribed (the ART-100/101 rule).
//
// MASTERS (audited SEQUENTIALLY):
// master-a (1120x2240, sha256 7d69b41e...)
// ACCEPTED as the base — correct
// composition throughout: three bays,
// balconies with railings, slat panels,
// pale blinds, storefront canopies,
// black parapet, terrace with trees and
// the set-back penthouse, exactly ONE
// lit window (centre bay, warm amber),
// no lettering — BUT it deals TEN glazed
// shaft rows against the documented
// seven. master-b (1120x2240, sha256
// beef392c...) REJECTED — eight glazed
// rows (still one too many), NO balconies
// dealt (flush windows against the
// photographs' railed balconies), a
// flatter frame.
//
// THE BUILD (native pixels only, zero
// resampling; scratch build.py): the
// master's plum background is mottled, so
// the content is the largest connected
// component at dist > 45 from the
// corner-median plum (57,30,51) — content
// 768x2019 (bbox x 176..944, y 112..2131,
// stable for thresholds 45..80); pixels
// inside the bbox outside the component
// are background and are flattened to the
// plum (the canvas colour, disclosed).
// (1) FLOOR-UNIT DELETION (the ART-114
// precedent): three complete shaft floor
// units (U2, U6, U9 of the ten dealt,
// segmented on the measured concrete
// band centres) are deleted, bringing
// the dealt rows to the documented
// seven; the lit unit (U4) is protected
// and asserted untouched. (2) a COLUMN
// REPEAT PLAN (+234) and (3) a ROW
// REPEAT PLAN (+768): lowest-detail
// unprotected lines repeated, every
// source line used at most twice, lit
// lines at exactly once. Built content
// 1002x2348 pasted centred (16 px
// margins) on a plum canvas.
//
// THE LIT WINDOW: exactly one ships —
// the centre-bay window, warm amber. The
// tight box (r >= 200, g 120..195,
// b 55..135, r-b >= 85) isolates exactly
// 5,580 px, ALL inside the window (asset
// bbox x 466..591, y 1126..1192), ZERO
// strays anywhere else in the asset —
// no amber-family fabric competes on
// this building (no gold band, no art
// glazing), so no ART-111 scoping is
// needed. The build asserted the count
// exactly before and after every plan.
//
// Mapping: content 1002x2348 on the plum
// canvas -> asset 1034x2380 (exactly 2x
// the draw rect: bounds 516.86 x
// 1164.16 px plus heightPx 26). Asset
// sha256 a294e3c8... (844,968 bytes),
// installed by the chunked-append writer
// with readback hash verify; the build
// is deterministic (a re-run reproduced
// the asset byte-for-byte).
//
// 322.3 m from the Main & Hastings anchor,
// the slice's ninety-seventh entry in the
// chain's order; the next nearest unbuilt
// named building in the chain's order is
// Brixton Flats (way 963624584) at
// 323.6 m, then Moon Gate (1369715858) at
// 324.0 m, Water Street Garage
// (136571589) at 324.3 m and China Maple
// Hall (298855113) at 324.8 m. (312 Main
// remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-117', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Sparrow Chinatown: registry, geometry, asset, placement ---
const ID = 297614066;
const src = byId.get(ID);
check('geometry carries way 297614066', Boolean(src));
check('way 297614066 is Sparrow Chinatown', src && src.name === 'Sparrow Chinatown', src ? src.name : 'missing');
check('buildingArtKey resolves the building to sparrow-chinatown', buildingArtKey({ id: ID }) === 'sparrow-chinatown');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'sparrow-chinatown.png');
check('asset sparrow-chinatown.png exists', existsSync(file));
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
  // asset's own plum (57/30/51) at dist > 20; the
  // concrete share is the dealt light board-formed
  // frame (within 60 of (198,198,196)); the dark share
  // is the dark glass, slat screens and trim
  // (max < 95). All floored below their measured
  // values on the shipped asset (measured: 73.7%
  // painted, 29.1% concrete, 67.1% dark). The lit
  // check uses the tight box calibrated to this
  // window's measured fill (see the header): it must
  // isolate exactly 5,580 px, all inside the window's
  // field (asset x 466..591, y 1126..1192), with zero
  // strays anywhere else in the asset.
  let painted = 0, concrete = 0, dark = 0;
  let litTotal = 0, litInField = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const mx = Math.max(r, g, b);
      if (Math.abs(r - 57) + Math.abs(g - 30) + Math.abs(b - 51) > 20) painted += 1;
      if (Math.abs(r - 198) + Math.abs(g - 198) + Math.abs(b - 196) < 60) concrete += 1;
      if (mx < 95) dark += 1;
      const isLit = r >= 200 && g >= 120 && g <= 195 && b >= 55 && b <= 135 && (r - b) >= 85;
      if (isLit) {
        litTotal += 1;
        if (x >= 450 && x <= 610 && y >= 1110 && y <= 1210) litInField += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.68, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the light board-formed concrete frame', concrete / px > 0.24, `${(100 * concrete / px).toFixed(1)}% concrete`);
  check('asset carries the dark glass and slat screens', dark / px > 0.60, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the one lit window (exactly the asserted 5,580 px)', litTotal === 5580, `${litTotal} lit px asset-wide`);
  check('every lit-box pixel sits inside the lit window field', litInField === litTotal, `${litInField} of ${litTotal} in field`);
}

console.log(`\nRFC004 ART-117 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
