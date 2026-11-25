// RFC-004 ART-104 -- British Columbia Electric Railway
// Company Terminal, 425 Carrall Street (OSM way
// 224056914): bespoke building art beyond WO-4's named
// eight. The slice's eighty-fourth entry: the audit
// below recomputes the dressed count from the shipped
// geometry (88 named polygons).
//
// Identity, proven before any master was trusted (the
// ART-021..103 discipline): the geometry's way
// 224056914 carries the name 'British Columbia
// Electric Railway Company Terminal'; bounds
// 1438.20 x 2086.40 px, bounds centre (153687.5,
// 140166.1), heightPx 50, draw rect 1438.20 x
// 2136.40 px. The live OSM way (fetched on the hunt,
// saved in the lane scratch) gives 425 Carrall
// Street, building=commercial, building:levels 7,
// building:material brick, building:architecture
// Second Empire Renaissance, start_date 1911,
// architect 'Woodruff Marbery Somervell;John L.
// Putnam', roof:colour #B2B0B1, heritage:website to
// Canadian Register id 2609; its nodes span lat
// 49.28086..49.28145, lon -123.10512..-123.10450 —
// the whole block bounded by West Hastings (south),
// Carrall (east), West Pender (north) and Abbott
// (west). Canadian Register id 2609 was read in
// full: 'BC Electric Railway Company Terminal', 425
// Carrall Street; formally recognized 2003/01/14
// (Heritage Designation, Vancouver Charter s.593),
// listed 2005/03/15; Fed/Prov/Terr identifier
// DhRs-211; construction 1911. 'A six storey Second
// Empire Renaissance style industrial/office
// building with frontages on Carrall and West
// Hastings Streets' — BCER's interurban terminal
// and head office (the Central Park-Fraser Valley
// and Burnaby Lake lines terminated here; the
// building housed 300 workers); 'The building's
// upper area was remodelled in 1945 by Sharp and
// Thompson to remove the high roof and add a final
// storey which mirrored the fifth floor; The Bank
// of Montreal was the next tenant.'
// Character-defining elements (the listing's): form
// and massing; siting on the property line, no
// setbacks; the traditional lobby behind three iron
// gates; corner location; Second Empire Renaissance
// facade characteristics — heavy cornice, rounded
// archways at the lower level, pattern of
// fenestration, granite foundation, wire cut grey
// pressed brick, terra cotta decoration, decorative
// spandrels; connection with the history of transit.
// Corroboration: VHF Site Finder '425 Carrall St'
// (six-storey, constructed circa 1911-1912, same
// architects, same 1945 remodel account); the owner
// Anthem Properties markets it as 'The Old BC
// Electric Railway Building'; Vancouver Centennial
// Plaque #5 reads 'B.C. ELECTRIC HEAD OFFICE AND
// DEPOT'; CPTDB names the 'Carrall Street Interurban
// Depot and Yard, 425 Carrall Street'.
//
// STOREY CONFLICT disclosed, not settled: the
// Register and VHF say SIX storeys and the current
// photographed form counts six (ground arcade +
// three tall office floors + two shorter top floors
// — the fifth and the 1945 added sixth mirroring
// it); OSM's building:levels 7 is the outlier and is
// carried as a disagreement. The portrait follows
// six.
//
// NAME TRAPS kept out: the BC Hydro 'Electra
// Building' photographs (Burrard/Nelson) are a
// different building; the City of Vancouver Archives
// caption '435 Carrall Street (at Hastings)' on the
// c.1920s photograph of THIS building is the same
// building's frontage span (the 425/435 variant is
// disclosed, not normalized); the Register's pairing
// of this building with the Merchants Bank says 'at
// Abbott and West Hastings' — the Merchants Bank
// (ART-095) stands at Carrall; the slip is not
// load-bearing here.
//
// PHOTOGRAPHS judged against the proof: the Archives
// c.1920s photograph (Commons 'B.C. Electric Office
// Building.jpg', sha256 8836a811...) depicts THIS
// building in its PRE-1945 form (five levels under
// the original high roof) — historic form, not the
// current portrait's form; the Register page's own
// images split — crhp-5243.jpg depicts THIS
// building's corner in current six-storey form and
// crhp-47428-thumb.jpg THIS building's long Carrall
// elevation, while crhp-5242.jpg and
// crhp-47751-thumb.jpg depict DIFFERENT buildings
// (the ART-091/092 Register-photograph trap) and are
// rejected; the Commons geosearch hit '41569-
// Vancouver' 31 m from the polygon centre depicts
// the Rainier Hotel corner, not this building (GPS
// proximity misleads; rejected); the 'Da Vinci's
// City Hall' film-set photograph confirms pale brick
// and granite base only — its 'CITY POLICE VANCOUVER'
// crest and gold letters are film-set dressing, NOT
// the building's lettering.
//
// ELEVATION DRAWN: the Carrall Street (east,
// address) elevation in portrait composition (the
// ART-094 precedent for a long N-S frontage in a tall
// frame); the south (Hastings) end stands at the
// portrait's LEFT and the north (Pender) end at the
// RIGHT, as seen from Carrall looking west.
//
// SIGN AUDIT: NO lettering is portrayed. Current-
// form photographs of the building itself show no
// legible permanent lettering on the Carrall
// elevation; the historic fascia lettering on the
// pre-1945 fabric (BRITISH COLUMBIA ELECTRIC RAILWAY
// CO. / INTERURBAN STATION / MOTOR COACHES) and the
// script 'B.C. Electric' trainshed-portal sign belong
// to the pre-1958 station fabric and the Hastings
// face — recorded, not transcribed; the two circular
// roundels visible in the Register's 216 px corner
// image are not glyph-legible at that size (the
// ART-072 legibility limit) and are not portrayed.
//
// Six whole-facade masters were generated and ALL
// rejected: every one dealt SEVEN levels against the
// documented six (A: five tall rows over a set-back
// two-row cap; B: five tall + one attic row and FIVE
// lit windows; C: nine window rows and a band of lit
// panes; D: five tall + one short; E: five tall + a
// set-back two-row cap; F: five tall + one medium +
// a set-back cap row and two lit units); a single
// master also cannot meet the <=2x growth bound on
// either axis (asset 2876x4273 needs content
// >=1438x2137; the generator's portrait masters are
// 1120 wide with ~2000 painted rows). The facade was
// therefore generated as SEGMENT panels (the ART-098
// panel-join remedy) and audited the same way:
// panel-s1 rejected (seven rows, two lit windows),
// panel-s2 rejected (seven rows in a tower
// composition over side wings), panel-n1 rejected
// (drawn in perspective, the cornice slanted),
// panel-n3 rejected (six rows, two lit panes),
// panel-n5 rejected (eight rows), panel-n6 rejected
// (nine rows, scattered lit panes). ACCEPTED PAIR:
// panel-n2 (LEFT / south segment, 1120x2240, sha256
// 3b978eb3...): FIVE upper window rows as dealt (the
// documented five), strict-band lit count 0, painted
// rows [0,2152] — the facade fills its frame; five
// bays of paired windows with per-bay terra-cotta
// spandrels, a wide red string band between the
// third and fourth rows (dealt, disclosed), six
// round arches with iron gates dealt plum-dark,
// granite pier bases. Panel-n4 (RIGHT / north
// segment, 1120x2240, sha256 8ff5cd9c...): SIX upper
// window rows as dealt and exactly ONE lit window
// (10,169 strict-band px, the second bay's lowest
// window row, both panes amber); ONE DISCLOSED BAND
// DELETION (the ART-095/096 remedy) removes rows
// [964,1187) — the fourth window row plus its
// spandrel gap — leaving FIVE upper rows whose dealt
// heights read as the documented split (two shorter
// top rows over three tall rows).
//
// JOIN (integer translation only, no resampling;
// every shipped pixel a native panel pixel):
// panel-n4 is cropped to its facade span x[66,1055)
// (989 px) and placed at joined x[1120,2109); the
// two GRANITE BASES are aligned — panel-n4 is
// translated dy=+171 so both bases sit at joined row
// 2152 — and panel-n4 is extended upward by 171
// repetitions of its own top plum row (the ART-097
// background-extension remedy applied at the join)
// so its columns reach the joined top. Dealt join
// defects, disclosed: the cornice line steps DOWN by
// ~217 rows at the seam (the panels were dealt at
// different vertical scales; the base line was held,
// ART-098 pattern); panel-n2's wide mid string band
// has no counterpart in panel-n4 and ends at the
// seam; panel-n2's arcade gates are dealt plum-dark
// where panel-n4's are black; panel-n2's five upper
// rows are dealt all tall (the two-short split is
// carried by the right segment); bay counts are
// compressed in portrait composition (5 + 3 bays
// drawn; the real Carrall frontage carries roughly
// twice that); panel-n4's arches are dealt wider
// with grey voussoirs and only three stand in its
// crop.
//
// Exactly one lit window ships: panel-n4's second-bay
// lowest-row window, both panes amber. The lit unit
// is isolated on its strict measured band (the band
// r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105 isolates
// 10,169 pixels on the joined content, ALL inside
// that window at content x 1634..1690, y 1455..1650)
// and asserted pre/post build by exact mask equality
// through the index maps (build.py; 25,088 pixels as
// shipped, asset x 2235..2304, y 2885..3276).
//
// Mapping: native pixels only, zero resampling — the
// joined master's content box (2109x2153, by the
// painted-fraction rule at 0.02 with 'painted' as
// colour distance > 45 from the joined master's
// bottom-corner-median background (64, 30.5, 70.5))
// is GROWN on columns 2109 -> 2876 and on rows
// 2153 -> 4273 by block-proportional repeat of the
// lowest-detail lines within eight blocks (every
// source line at most twice; growth 1.364x / 1.985x,
// inside the <=2x bound on both axes with no further
// extension). The asset is 2876x4273 (2x the draw
// rect: bounds 1438.20 x 2086.40 px plus heightPx
// 50). Asset sha256 de212955... (4,082,087 bytes),
// installed by the chunked-append writer with
// readback hash verify.
//
// 294.0 m from the Main & Hastings anchor, the
// slice's eighty-fourth unbuilt entry; the next
// nearest unbuilt named building in the chain's
// order is The Iron Works (way 866403639) at
// 295.4 m. (312 Main remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-104', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- BC Electric Railway Company Terminal: registry, geometry, asset, placement ---
const ID = 224056914;
const src = byId.get(ID);
check('geometry carries way 224056914', Boolean(src));
check('way 224056914 is British Columbia Electric Railway Company Terminal',
  src && src.name === 'British Columbia Electric Railway Company Terminal', src ? src.name : 'missing');
check('buildingArtKey resolves the building to british-columbia-electric-railway-company-terminal',
  buildingArtKey({ id: ID }) === 'british-columbia-electric-railway-company-terminal');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'british-columbia-electric-railway-company-terminal.png');
check('asset british-columbia-electric-railway-company-terminal.png exists', existsSync(file));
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
  // precedent): the sanity rides on the painted share,
  // the pale-brick share (the wire-cut grey pressed
  // brick of the facade), the terra-cotta share (the
  // decorative spandrel panels), the plum share (the
  // dusk surround the two segments stand against),
  // the glass share (the dark blue-grey glazing), the
  // dark share (the iron gates, cornice shadow and
  // outlines), and the lit share on the strict
  // measured band this portrait's one lit window uses
  // (the band r>=200, r-g>=52, g-b>=35, b<=112,
  // r-b>=105 isolates 10,169 joined-content pixels,
  // ALL inside the north segment's second-bay
  // lowest-row window). All floored below their
  // measured values on the shipped asset (measured:
  // 66.8% painted, 24.7% pale brick, 1.3% terra
  // cotta, 41.8% plum, 23.3% glass, 25.7% dark,
  // 0.204% lit).
  let painted = 0, paleBrick = 0, terraCotta = 0, plum = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (Math.abs(r - 64) + Math.abs(g - 31) + Math.abs(b - 71) > 45) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the north
        // segment's second-bay lowest-row window,
        // mask-audited pre/post build (build.py) at
        // asset x 2235..2304, y 2885..3276. Warm-lit
        // pixels anywhere else would be a second lit
        // cell or a palette leak.
        if (x < 2219 || x > 2320 || y < 2869 || y > 3292) litOutside += 1;
      } else {
        if (Math.abs(r - g) <= 30 && Math.abs(g - b) <= 30 && s >= 420 && s <= 660) paleBrick += 1;
        if (r > 90 && (r - g) >= 40 && (r - b) >= 35 && s >= 150 && s <= 480) terraCotta += 1;
        if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      }
      if (b > r && b >= 55 && b <= 115 && r >= 40 && r <= 100) plum += 1;
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale grey pressed brick of the facade', paleBrick / px > 0.20, `${(100 * paleBrick / px).toFixed(1)}% pale brick`);
  check('asset carries the terra-cotta spandrel decoration', terraCotta / px > 0.008, `${(100 * terraCotta / px).toFixed(1)}% terra cotta`);
  check('asset carries the plum dusk surround', plum / px > 0.35, `${(100 * plum / px).toFixed(1)}% plum`);
  check('asset carries blue-grey window glass', glass / px > 0.19, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark gates, cornice shadow and outlines', dark / px > 0.21, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.0015, `${(100 * lit / px).toFixed(3)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-104 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
