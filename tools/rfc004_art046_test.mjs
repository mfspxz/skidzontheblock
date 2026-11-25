// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// sixth advance: Afton Hotel (OSM way 297417371, 249 East
// Hastings Street), registered in client/js/building-art.js
// with its portrait at client/assets/buildings/afton-hotel.png.
//
// The building is the four-storey Edwardian Italian
// Renaissance Revival masonry hotel at 249 East Hastings:
// built 1912 to Arthur Julius Bird's design for owner
// R. B. Hamilton, designed as an apartment building, its
// upper floors a rooming house since 1925 and more recently
// the Afton Hotel, with the Ovaltine Cafe in the ground
// floor from 1942. Identity was verified against the OSM
// way itself (249 East Hastings Street, building=hotel,
// building:levels 4, start_date 1912, the way's own heritage
// link to Canadian Register place 8507), the Canadian
// Register entry itself (id 8507, source: City of Vancouver
// Heritage Conservation Program — rusticated stone string
// courses, lead lights above the storefront, a sheet-metal
// cornice with brackets and medallions, curved pediments at
// the top of two rows of windows, and the Ovaltine Cafe's
// projecting and storefront neon signs named as character-
// defining elements), the 1943 and 1949 BC & Yukon
// directories (the hotel at 249; the cafe's door at 251 is
// the same building's second door), and photographic
// descriptions of the modern dress: brick upper storeys,
// the weathered red OVALTINE CAFE blade-and-arrow above a
// bright red panel reading AFTON in white over HOTEL in
// yellow, the cafe's green storefront with its cursive pink
// neon script, and the dark green hotel door marked 249 at
// the left of the cafe. The sign audit ran letter by letter
// at native resolution in the accepted master and again in
// the shipped composite: blade O-V-A-L-T-I-N-E and arrow
// C-A-F-E exact, panel AFTON and HOTEL exact, the script
// "Ovaltine Cafe" exact, the door plaque 249 exact. The
// Hotel Empress (235, ART-038), the Phoenix Hotel (237,
// ART-041) and the Belmont Building (241) on the same block
// are different buildings and were not portrayed. This
// master's sign stack is the densest of the series — its
// measured letter ink alone overruns a single global column
// plan — so the portrait was built with band-segmented
// column surgery (seams inside the string course, the
// storefront cornice and the fascia, no sign crossing a
// seam); the rejected global builds and the rejected
// masters, and the disclosed divergences (the compressed
// right bay behind the blade, the uneven cornice
// medallions, pediments on all three upper rows where the
// register names two), are in the receipt, not silently
// shipped.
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
// Receipt: receipts/RFC004-ART-046.md.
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

// --- Afton Hotel: registry, geometry, asset, placement ---
const ID = 297417371;
const src = byId.get(ID);
check('geometry carries way 297417371', Boolean(src));
check('way 297417371 is Afton Hotel', src && src.name === 'Afton Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to afton-hotel', buildingArtKey({ id: ID }) === 'afton-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'afton-hotel.png');
check('asset afton-hotel.png exists', existsSync(file));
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
  // A painted building, not a black frame: most pixels are
  // building, and the documented palette is present. The
  // palette floors are RECALIBRATED for this portrait (the
  // ART-034/036/037/038/039/041/042/043/044/045 precedent):
  // the documented palette is warm red-brown brick, pale
  // rusticated stone courses and cornice, the saturated red
  // of the blade, arrow and panel signs, the dark window
  // glass and cafe interior, and a small warm lit share
  // from the amber windows — the sanity rides on the painted
  // share, the brick share, the pale share, the sign-red
  // share, the dark share and the lit share, all floored
  // below their measured values on the shipped asset
  // (measured: 81.8% painted, 31.3% brick, 15.3% pale,
  // 17.5% sign red, 20.7% dark, 5.8% lit).
  let painted = 0, brick = 0, pale = 0, signred = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 115 && r < 228 && g >= 45 && g <= 145 && b < 125 && r > g + 25) brick += 1;
    if (Math.min(r, g, b) > 148 && Math.max(r, g, b) - Math.min(r, g, b) < 58) pale += 1;
    if (r > 165 && g < 118 && r > g + 75 && r > b + 60) signred += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.75, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-brown brick', brick / px > 0.26, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale stone courses', pale / px > 0.11, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the saturated sign red', signred / px > 0.13, `${(100 * signred / px).toFixed(1)}% sign red`);
  check('asset carries the dark glass and interior', dark / px > 0.15, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.03, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-046 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
