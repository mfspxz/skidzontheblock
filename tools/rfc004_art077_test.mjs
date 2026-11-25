// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-seventh advance: Chinatown Manor III (OSM way
// 295880559, 102 Main Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/chinatown-manor-iii.png.
//
// Verified against the shipped geometry (way
// 295880559 "Chinatown Manor III", 245.0 m from the
// Main x Hastings anchor), the OSM way itself read
// live (building=residential, building:levels 4, no
// address tags; an L-plan on the east side of Main
// Street in the 100 block: a full-width northern bar
// with a western wing descending along Main, the
// south-east quadrant open), and the City of
// Vancouver's non-market housing record (index 223:
// "Chinatown Lions Manor III", 102 Main Street,
// Vancouver Chinatown Housing Society, occupancy
// April 7, 1989; 54 seniors' units -- 48 one-bedroom
// including 3 accessible, 6 studios; the dataset's
// own point falls on this footprint's centre, and a
// City business-licence record carries the trade
// name "Lions Manor III" at 102 Main St, V6A 4A1).
// DISCLOSED: OSM's name shortens the registered
// name, dropping "Lions"; the portrait and receipt
// carry the registered name's identity, the geometry
// name stands as OSM gives it. Materials evidence is
// documentary, from the City inspector's graffiti
// compliance order CF-2024-005155 (FOI release
// 2024-589): west (front) elevation -- metal door,
// wood panels, plastic covering; north elevation --
// brick (with metal door and wood panels); south
// elevation -- concrete block; east (rear) elevation
// -- concrete, wood panels, metal flashings.
// DISCLOSED NEGATIVE: no photograph of this building
// was found after an exhaustive hunt (Wikimedia
// Commons title search and geosearch to 400 m;
// Panoramio/ Panoramax and KartaView coverage of the
// block; the 2023 Chinatown seniors-housing inventory
// read in full; news and web search) -- three
// photographs downloaded and rejected depict other
// views and other buildings, and no heritage
// register entry for the address was found in the
// searches run (a 1989 non-market building). The
// portrait is therefore grounded in the documented
// facts alone -- four levels and the L-plan (OSM),
// the per-elevation materials (the inspector's
// order), 1989 occupation and 54 units (the City
// record) -- and its regular eight-bay fenestration
// rhythm and the front elevation's brick are
// DISCLOSED JUDGEMENT from those facts, never fact.
// The portrait draws the MAIN STREET (address,
// front) elevation -- the elevation the inspector's
// order names as the front. Oriented by the series'
// map-orientation rule (the direction clockwise from
// the facade's outward normal at the portrait's
// right -- west-facing here, so the north end stands
// at the portrait's right). Sign audit: NO lettering
// is portrayed -- no permanent facade lettering is
// documented in any source (no register entry names
// any, no photograph shows any, and the society's
// name exists only in documents), so under the
// never-invent rule the portrait carries none.
// Master1 was rejected (five upper window rows and
// twelve bays against the brief's three and eight).
// Master3 was rejected (five upper rows, four lit
// windows, and a slatted loading-door panel the
// record does not support). Master2 was accepted
// with two disclosed corrections: it lit THREE
// windows, so the second-floor bay-7 lit cell was
// replaced by the dark bay-8 cell of the same floor
// and master (the ART-068 lit correction, 118x220 px
// pasted once); and it invented light-grey string-
// course bands between the floors, so the three
// bands (master rows 495-544, 848-898, 1187-1229,
// detected as the isolated non-brick runs below each
// floor's sill run) were flattened with plain brick
// rows sampled from the adjacent wall of the same
// master, each source row used at most twice. After
// correction the window-cell grid asserts exactly
// two lit cells before and after compositing (top
// floor bay 2, middle floor bay 6). Build: native
// pixels only, zero resampling -- the content box
// (master x 142-1456 by the painted-fraction rule,
// y 70-1529; 1315x1460) grows to 2255x2202 by
// block-proportional column repeat over eight
// measured bay segments (quotas
// 319/273/271/274/273/267/269/309) and
// block-proportional row repeat over five blocks
// (coping / three residential floors / ground
// floor; quotas 97/555/532/511/507); every source
// column and every source row is used at most
// twice, asserted.
//
// Proven here, at the data level (the WO34 suite's standard):
//   - the audit invariants: every WO-4 named building resolves
//     to bespoke art (registry footprint or storefront card);
//   - the new registry entry names the real geometry polygon;
//   - the asset exists, is an opaque RGB PNG at exactly 2x the
//     art rect the renderer draws into (footprint bounds raised
//     by heightPx, the WO34 suite's height replication), fully
//     decodes, and is a painted building (not a surround frame);
//   - the placement surface resolves: buildingArtKey /
//     buildingArtRect return the key and the rect the loader
//     and renderer consume (assets.js iterates BUILDING_ART
//     verbatim, so registration IS the loader contract).
// Receipt: receipts/RFC004-ART-077.md.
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
check('audit: exactly 112 named polygons dressed after ART-080', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Chinatown Manor III: registry, geometry, asset, placement ---
const ID = 295880559;
const src = byId.get(ID);
check('geometry carries way 295880559', Boolean(src));
check('way 295880559 is Chinatown Manor III', src && src.name === 'Chinatown Manor III', src ? src.name : 'missing');
check('buildingArtKey resolves the building to chinatown-manor-iii', buildingArtKey({ id: ID }) === 'chinatown-manor-iii');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'chinatown-manor-iii.png');
check('asset chinatown-manor-iii.png exists', existsSync(file));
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
  // precedent): the warm red-brown brick of the upper
  // floors, the dark blue-grey glass of the unlit
  // windows, the light grey of the coping and sills,
  // the warm brown of the ground floor's wood panels,
  // and the amber of the two lit windows -- the sanity
  // rides on the painted share, the brick share, the
  // glass share, the grey share, the panel share and
  // the lit share, all floored below their measured
  // values on the shipped asset (measured: 92.5%
  // painted, 41.7% brick, 19.7% glass, 7.1% grey,
  // 11.4% panels, 1.47% lit).
  let painted = 0, brick = 0, glass = 0, grey = 0, panel = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 120 && r <= 215 && (r - b) > 35 && (g - b) >= 5 && (g - b) <= 65 && !(r > 200 && g > 100 && g < 220 && b < 170 && (r - b) > 60)) brick += 1;
    if ((b - r) > 8 && g > r && r > 28 && r < 105 && b < 140) glass += 1;
    if ((Math.max(r, g, b) - Math.min(r, g, b)) < 28 && s > 470) grey += 1;
    if (r >= 75 && r <= 125 && (r - b) >= 40 && (r - b) <= 75 && (g - b) >= 8 && (g - b) <= 30) panel += 1;
    if (r > 200 && g > 100 && g < 220 && b < 170 && (r - b) > 60) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.85, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the warm red-brown brick', brick / px > 0.35, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.15, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the light grey of coping and sills', grey / px > 0.05, `${(100 * grey / px).toFixed(1)}% grey`);
  check('asset carries the ground floor wood panels', panel / px > 0.08, `${(100 * panel / px).toFixed(1)}% panels`);
  check('asset carries the lit windows', lit / px > 0.002, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-077 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
