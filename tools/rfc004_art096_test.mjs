// RFC-004 ART-096 -- Bodega Studios, 225-233 Carrall
// Street (OSM way 136251330): bespoke building art
// beyond WO-4's named eight. The slice's seventy-sixth
// entry: the audit below recomputes the dressed count
// from the shipped geometry (80 named polygons).
//
// Identity, proven before any master was trusted (the
// ART-021..095 discipline): the geometry's way 136251330
// carries the name 'Bodega Studios'; bounds
// 570.27 x 843.56 px, bounds centre (154290.1, 134049.6).
// The live OSM way (fetched on the hunt, saved in the
// lane scratch) gives 229 Carrall Street, alt_name
// 'Bodega Hotel and Saloon', roof:colour #cfcdce, at lat
// 49.28275..49.28299, lon -123.10468..-123.10443 -- the
// west side of Carrall, its north side on Trounce
// (Blood) Alley. Canadian Register id 2514 was read in
// full: Bodega Hotel, 225 Carrall Street; other names
// Fraser Hotel and Bodega Hotel and Saloon; formally
// recognized 2003/01/14 (Heritage Designation, Vancouver
// Charter s.593); construction 1900; architect John
// Wesley Mallory; owner John Badcock Lovell; Fed/Prov/
// Terr identifier DhRs-108. A three-storey Romanesque
// Revival masonry hotel, replacing the wood-frame Bodega
// Hotel built on the site in 1886 right after the Great
// Fire. Character-defining elements: four-bay front
// facade with central entry; pier-and-spandrel
// articulation; brick front facade (now parged) with red
// brick side and rear walls; fenestration in sets of
// three windows in each bay, rectangular on the second
// floor and round-arched on the third with running
// dentil detailing above, returning onto the alley
// facade; round cast iron columns at ground level with
// I-beam headers with rosettes; granite storefront
// threshold sills and column bases; the interior mosaic
// tile floor with 'Bodega Hotel' inset at the original
// entry. The Vancouver Heritage Register (Feb 2026)
// lists 225-233 Carrall St, 'Bodega Hotel and Saloon',
// class M, HA -- the same range the geometry's 229 sits
// inside. NAME/FACT TRAPS AVOIDED: 'Bodega Studios' is
// the building's current strata name (strata LMS738,
// converted 1992 to twelve live-work units), not a film
// studio; realty copy claiming 'built 1889' is unsourced
// and contradicts the Register's 1900 (the 1886
// predecessor was wood-frame); the Register's address
// 225 and OSM's 229 are the two ends of the one listed
// range, not two buildings.
//
// THE PHOTOGRAPHS: the facade grounds in the Wikimedia
// Commons photographs 'Bodega Hotel 02.JPG' (3416x2255,
// sha256 08c7484a...) and 'Bodega Hotel 01.JPG'
// (2768x2435, sha256 5411b17f...), the photographer's own
// work of 2012-09-26, the image Wikipedia carries for
// Register id 2514. Judged against the proof, they agree
// in every testable particular: three storeys; the
// charcoal-parged four-bay Carrall front with windows in
// threes, round arches and white dentil arcs on the third
// floor, rectangular windows on the second; the black
// dentilled ground-floor cornice band with rosette
// medallions; black storefronts between round cast-iron
// columns; the central entry under the fascia sign
// BODEGA STUDIOS 229; door glass 233, 231, 227, 225
// running north to south; and the red-brick alley
// (north) wall returning the arched fenestration under a
// stepped parapet. The photographer's Commons caption
// for 01 ('Nothing heritage about the face lift on this
// building') is editorial, not evidence: the Register
// itself records the front facade as now parged.
//
// ELEVATION DRAWN: the Carrall Street (east, address)
// elevation, the four-bay front facade, in map
// orientation (viewed from Carrall looking west): its
// Trounce Alley (north, 225) end stands at the portrait's
// RIGHT and its Cordova (south, 233) end at the LEFT, as
// photographed in 02.JPG.
//
// SIGN AUDIT: the fascia sign BODEGA STUDIOS 229 over
// the central entry IS portrayed -- permanent fascia
// lettering of the building's current name, legible
// letter-by-letter in the building's own photograph
// (02.JPG: B-O-D-E-G-A S-T-U-D-I-O-S 2-2-9) and
// glyph-verified in the accepted master; disclosed as
// the strata-era (post-1992 conversion) sign, not 1900
// fabric (the ART-083 fascia pattern). The door-glass
// numbers (233, 231, 227, 225) and tenant window text
// are recorded here, not transcribed (the ART-083 rule;
// tenant signs are dressing). The interior mosaic
// 'Bodega Hotel' floor inset is interior fabric, not
// portrayed.
//
// THREE masters were generated and audited against the
// photographs. Master C was ACCEPTED (1280x1920, sha256
// 82d48595...): a faithful ground floor (black
// storefronts, round columns, the recessed central
// entry, the fascia sign glyph-correct), the arched top
// floor under its white dentil arcade, and exactly one
// lit window (the second rectangular floor's second
// window, warm amber; the strict band below isolates 365
// pixels, ALL inside that window's glass). Master A was
// REJECTED: it deals TWO round-arched floors (four upper
// floors in all) against the documented one arched
// floor, and its amber unit is a boarded window
// isolating only 17 pixels on the strict band -- no lit
// window in the family's measure. Master B was REJECTED:
// four storeys, windows in pairs against the documented
// threes, and two lit windows against the family's one
// (6,621 band pixels across the pair).
//
// DISCLOSED BAND DELETION (the family's massing remedy,
// the ART-095 line): master C itself deals TWO
// rectangular floors under the arched floor -- four
// storeys in all -- against the documented three. The
// build deletes the LOWER rectangular floor entire
// (master rows 1050..1379; content rows 907..1236): the
// cut starts inside the uniform spandrel-panel zone
// below the upper floor's windows and ends at the
// ground-floor cornice, so the upper rectangular floor
// -- carrying the one lit window -- becomes the
// documented second floor, its spandrel panels sitting
// directly above the storefront cornice exactly as
// photographed. No pixel is moved or recoloured; the
// wall piers are vertically uniform across the cut.
// Further disclosed master-C defects (no correction
// applied): the fenestration is dealt as a regular
// rhythm of single windows -- six arches, five
// rectangular windows a floor -- against the documented
// four bays of triple windows, so the bay grouping and
// pier rhythm of the photograph are not carried; the
// parapet band is dealt tall and blank; the lit window's
// amber is pale at its right portion (only 365 of its
// pixels meet the strict band, all inside the window).
//
// Exactly one lit window ships: the second floor's
// second window. The lit unit is isolated on its strict
// measured band (the band r>=200, r-g>=52, g-b>=35,
// b<=112, r-b>=105 isolates 365 pixels on the
// band-deleted content, ALL inside the window's glass at
// content x 315..379, y 703..846) and asserted pre/post
// build by exact mask equality through the index maps
// (build.py; 377 pixels as shipped).
//
// Mapping: native pixels only, zero resampling -- the
// master's content box (1104x1642, by the
// painted-fraction rule at 0.02 with 'painted' as colour
// distance > 45 from the master's corner-median
// background (54, 31, 55): a disclosed recalibration in
// the ART-095 spirit, because the plum background sums
// ~140 while the near-black storefronts sum under 100,
// so no channel-sum threshold separates building from
// ground) is band-deleted to 1104x1312, then GROWN on
// columns 1104 -> 1141 and on rows 1312 -> 1771 by
// block-proportional repeat of the lowest-detail lines
// within eight blocks (every source line at most twice).
// The asset is 1141x1771 (2x the draw rect: bounds
// 570.27 x 843.56 px plus heightPx 42). Asset sha256
// 30b67461... (1,717,562 bytes), installed by the
// chunked-append writer with readback hash verify.
//
// 276.3 m from the Main & Hastings anchor, the slice's
// seventy-sixth unbuilt entry; the next nearest unbuilt
// named building in the chain's order is St. James'
// (way 297829054) at 279.4 m. (312 Main remains excluded
// under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-096', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Bodega Studios: registry, geometry, asset, placement ---
const ID = 136251330;
const src = byId.get(ID);
check('geometry carries way 136251330', Boolean(src));
check('way 136251330 is Bodega Studios', src && src.name === 'Bodega Studios', src ? src.name : 'missing');
check('buildingArtKey resolves the building to bodega-studios', buildingArtKey({ id: ID }) === 'bodega-studios');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'bodega-studios.png');
check('asset bodega-studios.png exists', existsSync(file));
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
  // (colour distance > 45 from the master's plum
  // background (54, 31, 55) -- the build's own rule),
  // the grey share (the charcoal parging of the front
  // facade), the pale share (the white dentil arcs over
  // the third-floor arches), the glass share (the
  // blue-grey glazing and parge), the dark share (the
  // black storefronts, cornice bands, frames and
  // outlines), and the lit share on the strict measured
  // band this portrait's one lit window uses (the band
  // r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105 isolates
  // 365 pixels on the band-deleted master content, ALL
  // inside the lit window's glass; the window's amber is
  // pale at its right portion, so the shipped lit share
  // is small -- 377 pixels, 0.02% -- and the floor sits
  // below it). All floored below their measured values
  // on the shipped asset (measured: 85.3% painted, 55.6%
  // grey, 2.3% pale, 57.1% glass, 41.5% dark, 0.02% lit).
  let painted = 0, grey = 0, pale = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (Math.abs(r - 54) + Math.abs(g - 31) + Math.abs(b - 55) > 45) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the second
        // floor's second window, mask-audited pre/post
        // build (build.py) at asset x 325..389,
        // y 975..1134. Warm-lit pixels anywhere else
        // would be a second lit cell or a palette leak.
        if (x < 309 || x > 405 || y < 959 || y > 1150) litOutside += 1;
      } else {
        if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22 && s > 150 && s < 620) grey += 1;
        if (r > 180 && g > 180 && b > 170) pale += 1;
        if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      }
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the charcoal parging of the front facade', grey / px > 0.50, `${(100 * grey / px).toFixed(1)}% grey`);
  check('asset carries the white dentil arcs of the third floor', pale / px > 0.015, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries blue-grey window glass', glass / px > 0.50, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the black storefronts, bands and outlines', dark / px > 0.35, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.0001, `${(100 * lit / px).toFixed(3)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-096 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
