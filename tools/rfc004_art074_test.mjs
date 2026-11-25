// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-fourth advance: Vancouver Film School (OSM way
// 298855107, 88 East Pender Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/vancouver-film-school.png.
//
// Verified against the OSM way itself (addr 88 East
// Pender Street, V6A 1T1; building=college,
// building:levels 5, building:material brick,
// start_date 1984, operator Prospero, roof:colour
// #bbb8b3) and the documentary record read in full:
// the City of Vancouver Chinatown Historic Area
// Planning Committee agenda and minutes for
// DP-2025-00950 (February 12, 2026) describe a
// five-storey brick building constructed in 1984,
// previously occupied by the Vancouver Film School,
// on a municipally designated HA-1 site while NOT
// listed in the Vancouver Heritage Register, and
// the conversion to a 57-suite boutique hotel
// (WA Architects) approved by the Director of
// Planning on March 4, 2026 with minimal exterior
// changes; the CRTC notices of 2005-2010 place
// Multivan Broadcast Corporation (Channel M,
// CHNM-TV) at 88 East Pender -- the "Channel M
// Centre" -- and the Canadian broadcasting history
// records OMNI BC moving out over the Labour Day
// weekend of 2010, after which the school's Game
// Design campus opened in the former OMNI building
// (Village Gamer, 2011). No Canadian Register entry
// exists for this building (the Register's Pender
// Street entries nearby belong to other buildings);
// the heritage status is disclosed as that negative.
// The portrait draws the Pender Street (north,
// address) elevation on the August 2010 Wikimedia
// Commons photograph of the building (the facade
// ground truth), oriented by the series' map-
// orientation rule (the direction clockwise from
// the facade's outward normal at the portrait's
// right -- north-facing here, so the Columbia
// (west) end stands at the portrait's left and the
// Main (east) end at its right): five storeys of
// dark red-brown brick, a stepped parapet with a
// triangular pediment carrying a round medallion
// at the facade's centre and a dentil row under
// the cornice, four upper floors of large square
// dark-glazed windows with narrow casement strips
// in six bays, a recessed loggia stack with a
// round column and metal railing at the second
// bay, and a ground floor of dark storefront
// glazing under sloped awnings with the entrance
// at the portrait's left end. Sign audit: NO
// permanent facade lettering exists on this
// building -- every sign in the photograph (the
// round OMNI disc at the corner, the OMNI cube
// signs, the awning text) is tenant signage of the
// 2010 occupant, and the school's later branding
// is likewise changeable dressing; none is
// transcribed and the portrait carries no
// lettering. Master2 was rejected (a wide
// symmetrical three-part composition of eight
// bays with projecting balconies, a stray
// full-height column and three lit windows).
// Master1 was accepted with disclosed defects and
// two precedent remedies: it drew FIVE upper
// window rows (six storeys) against the
// documented five storeys, so the plain
// all-window floor unit directly above the
// ground floor is deleted from the build frame
// (the ART-064 surplus-floor precedent); it lit
// THREE cells (two upper windows and the
// ground floor's east storefront), so the lit
// storefront's glass is replaced with the same
// floor's own dark storefront glass before
// compositing (the ART-068 correction precedent;
// the paste region is expanded past the strict
// amber bbox to take the lit cell's warm frame
// fringe with it, 15,207 px inside the one cell),
// leaving exactly two lit windows, asserted by
// window-cell grid before and after compositing
// (lit cells measure amber shares 0.138 and
// 0.132 in the shipped asset; every other window
// cell and every ground-floor cell measures
// 0.000; the pediment medallion's warm stone
// trips 64 px of the amber mask in the source
// frame and is not a window). Further disclosed
// defects: the master's windows are drawn as
// tall rectangles against the photograph's
// near-square panes; its loggia stack stands at
// floors five, three and two rather than in one
// consecutive run (the photograph shows the
// Pender loggia clearly at the top floor and
// loggia stacks on the west facade; the
// portrait's placement is the master's
// stylization); and its brick reads a shade
// brighter than the photograph's dark brown-red.
// Build: native pixels only, zero resampling --
// columns grow by block-proportional repeat over
// twelve measured window-centred segments and
// rows by block-proportional repeat over six
// measured floor blocks, every painted source
// row and column used at most twice; the frame
// is the building edge to edge, so no black
// surround padding is carried (contrast the
// ART-067 form).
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
// Receipt: receipts/RFC004-ART-074.md.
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

// --- Vancouver Film School: registry, geometry, asset, placement ---
const ID = 298855107;
const src = byId.get(ID);
check('geometry carries way 298855107', Boolean(src));
check('way 298855107 is Vancouver Film School', src && src.name === 'Vancouver Film School', src ? src.name : 'missing');
check('buildingArtKey resolves the building to vancouver-film-school', buildingArtKey({ id: ID }) === 'vancouver-film-school');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'vancouver-film-school.png');
check('asset vancouver-film-school.png exists', existsSync(file));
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
  // A painted building in a tight edge-to-edge frame (this
  // build carries no black surround padding): the documented
  // palette is present. The palette floors are RECALIBRATED
  // for this portrait (the ART-034+ precedent): the
  // documented palette is the deep red-brown brick (its
  // measured tone leans purple-red, green below blue, so
  // the brick mask is recalibrated to r>90 with r-g>45 and
  // r-b>40 over sums 150-300, replacing the r>g>b form of
  // cooler portraits, which measures 1.4% here), the dark
  // blue-grey glass of the unlit windows, the dark of the
  // loggia recesses, awnings and shadowed brick, and the
  // amber of the two lit windows -- the sanity rides on
  // the painted share, the brick share, the glass share,
  // the dark share and the lit share, all floored below
  // their measured values on the shipped asset (measured:
  // 70.4% painted, 33.0% brick, 12.7% glass, 34.2% dark,
  // 0.70% lit).
  let painted = 0, glass = 0, dark = 0, brick = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 90 && (r - g) > 45 && (r - b) > 40 && s > 150 && s < 300) brick += 1;
    if (b >= g && g >= r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building in a tight frame (no surround padding carried)', painted / px > 0.65, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the deep red-brown brick', brick / px > 0.28, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.10, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark recesses and awnings', dark / px > 0.28, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.004, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-074 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
