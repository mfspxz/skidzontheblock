// RFC-004 orders 021-040 (Bespoke architectural art),
// fifty-sixth advance: Filion Block (OSM way
// 136571593, 204 Carrall Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/filion-block.png.
//
// Verified against the shipped geometry (way
// 136571593 "Filion Block", 240.0 m from the Main x
// Hastings anchor), the OSM way itself read live
// (addr 204 Carrall Street, building=hotel,
// building:levels 3, building:material masonry,
// start_date 1889, heritage:website to the Canadian
// Register, id 2511), the Canadian Register record
// for id 2511 read in full (a three-storey masonry
// building on the east side of Carrall Street near
// Maple Tree Square, formally recognized 2003/01/14
// under the Vancouver Charter s.593, Fed/Prov/
// Terr identifier DhRs-105; Arthur G. Ferguson
// built the original one-storey retail structure
// in 1889 -- one of his successive 'Ferguson
// Blocks', the name this record also carries as an
// other-name -- and pioneer grocer Frank Filion's
// two-storey 1909 addition by Parr and Fee gave
// the building its existing form and its hotel
// opening; character-defining elements include the
// distinctive white glazed brick front facade,
// sandstone lintels, the articulated sheet metal
// cornice, and centre-pivot wood-sash windows with
// double transoms above on the front facade), and
// the photographic record (the Register's own
// front-elevation photograph hpimages 5274, read
// at its large rendition, is the facade ground
// truth). The Vancouver Heritage Register lists
// the address as 202-206 Carrall Street (the way
// and the Canadian Register say 204; the range is
// disclosed, the portrait carries no number).
// DISCLOSED MISIDENTIFICATION, resolved: the
// Wikimedia Commons file "Ferguson Block.jpg"
// (Ymblanter, 2019) does NOT depict this building
// -- its own coordinates stand across Maple Tree
// Square at the separate Canadian Register place
// "Ferguson Block", 6 Powell Street, a two-storey
// Victorian Italianate building of 1886-87 by
// W.T. Whiteway (later the Chamberlain Block),
// whose stuccoed hooded-window corner matches
// that record and contradicts this one in
// storeys, material and fenestration; it was
// discarded as evidence, not used. The portrait
// draws the CARRALL STREET (address) elevation --
// the Register's first-named elevation and the
// elevation its front photograph documents.
// Oriented by the series' map-orientation rule
// (the direction clockwise from the facade's
// outward normal at the portrait's right --
// west-facing here, so the north end stands at
// the portrait's right and the photographed
// arrangement reads mirrored against the
// camera's view): three storeys of cream-white
// glazed brick, two upper floors of four wide
// windows each with transom bars, sandstone
// lintels and sills under the dentilled
// sheet-metal cornice, over a ground floor of
// two wide dark storefronts and the entrance
// pair beneath a plain dark fascia. Sign audit:
// NO permanent facade lettering exists on this
// building -- the Register's character-defining
// elements name no inscription, and every text
// in the ground-truth photograph (the Pepsi
// fascia and red awning of the north storefront,
// the "access" fascia of the south storefront,
// the BOOKS banners, the OPEN neon) is tenant
// signage and changeable dressing, none of it
// transcribed; the portrait carries no lettering.
// Master1 was rejected (it invents a projecting
// tan string-course band between the two upper
// floors, against the documented continuous
// glazed-brick wall). Master2 was rejected (its
// ground-floor storefronts read as dense modern
// glazing grids against the photograph's wide
// panes). Master3 was accepted with disclosed
// defects: it adds one narrow glazed door
// between the south storefront and the entrance
// that the photograph does not show; its
// entrance pair stands at some 51 percent
// against the photographed 60 percent (portrait
// orientation); its lintels carry small centred
// keystone tabs where the photograph shows plain
// sandstone strips; and the parapet above the
// cornice reads thin after the build's row
// quotas. It already carried exactly two lit
// windows (third-floor bay 2, second-floor bay
// 3), so no lit correction was needed -- the
// window-cell grid asserts exactly two lit cells
// before and after compositing (amber shares
// 0.69 / 0.68 in the master, 0.63 / 0.66 in the
// shipped asset). Build: native pixels only,
// zero resampling -- the content box (the
// facade's wall face, master x 236-1611 by the
// painted-fraction rule, y 60-1317; 1376x1258)
// grows to 2416x1080 by block-proportional
// column repeat over four measured window-
// centred segments (quotas 637/564/567/648) and
// block-proportional row drop over six floor
// blocks (quotas 152/227/88/233/122/258, the
// surplus rows shed from each block's lowest-
// detail rows); every source column is used at
// most twice and every kept source row exactly
// once, asserted; the frame is the building edge
// to edge, so no black surround padding is
// carried (contrast the ART-067 form).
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
// Receipt: receipts/RFC004-ART-076.md.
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

// --- Filion Block: registry, geometry, asset, placement ---
const ID = 136571593;
const src = byId.get(ID);
check('geometry carries way 136571593', Boolean(src));
check('way 136571593 is Filion Block', src && src.name === 'Filion Block', src ? src.name : 'missing');
check('buildingArtKey resolves the building to filion-block', buildingArtKey({ id: ID }) === 'filion-block');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'filion-block.png');
check('asset filion-block.png exists', existsSync(file));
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
  // documented palette is the cream-white glazed brick (its
  // mask is a high-sum, low-spread test: sum over 540 with
  // channel spread under 70), the dark blue-grey glass of
  // the unlit windows and storefronts, the dark of the
  // outlines, fascia and recesses, and the amber of the
  // two lit windows -- the sanity rides on the painted
  // share, the white-brick share, the glass share, the
  // dark share and the lit share, all floored below their
  // measured values on the shipped asset (measured: 83.0%
  // painted, 44.1% white brick, 18.6% glass, 19.7% dark,
  // 1.22% lit).
  let painted = 0, glass = 0, dark = 0, whiteBrick = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (s > 540 && (Math.max(r, g, b) - Math.min(r, g, b)) < 70) whiteBrick += 1;
    if (b >= g && g >= r && s > 90 && s < 330) glass += 1;
    if (s < 90) dark += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building in a tight frame (no surround padding carried)', painted / px > 0.78, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the cream-white glazed brick', whiteBrick / px > 0.40, `${(100 * whiteBrick / px).toFixed(1)}% white brick`);
  check('asset carries the blue-grey window glass', glass / px > 0.15, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark outlines, fascia and recesses', dark / px > 0.16, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit windows', lit / px > 0.002, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-076 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
