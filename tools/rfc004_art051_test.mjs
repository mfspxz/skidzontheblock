// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-first advance: East (OSM way 299568583, 71 East
// Pender Street), registered in client/js/building-art.js
// with its portrait at client/assets/buildings/the-east.png.
//
// The building is East (The East): the six-storey boutique
// concrete condominium at 71 East Pender Street in
// Chinatown, built in 2008 to Walter Francl Architecture's
// design for Jameson Development Corp (strata plan
// BCS2949), on the site of the 1908 Gim Lee Yuen Co.
// building that burnt down; the site stands in the
// Chinatown Historic Area (HA-1) on the Vancouver Heritage
// Register. Identity was verified against the OSM way
// itself (71 East Pender Street, name "East", roof colour
// #B3B2B0) and the building's own record: the strata and
// real-estate records (BCS2949, six storeys, concrete
// construction with brick, concrete and glass exterior,
// built 2008), the Vancouver Heritage Foundation's site
// entry for the address (the 2008 concrete building by
// Walter Francl Architecture Inc, developed by Jameson
// Development Corp), and the photographic record — two
// photographs of the Pender elevation agreeing on the
// modern dress. The portrait draws the East Pender
// elevation, the OSM way's own address street: six
// storeys of vivid orange-red terracotta panel piers and
// spandrels, very large floor-to-ceiling glass windows in
// wide bays with slim dark frames, dark charcoal spandrel
// bands, recessed balconies with glass railings, and a
// ground floor of charcoal storefront glass under flat
// metal canopies with a grey grille entry gate. Every
// building record counts six storeys and the portrait
// carries six; generation never converged on the count
// (all six masters carried seven or eight window rows),
// so the massing was restored by native-pixel band
// deletion of one whole floor unit from the accepted
// master (the ART-036 shape), disclosed in the receipt.
// The facade carries no permanent name sign — none
// appears in the photographic record — and no name was
// invented (the ART-043 rule); the small 71 address
// plaque beside the entry gate is permanent dress and is
// portrayed, its columns and rows protected at repeat 1
// in the build; ground-floor tenant signage is
// changeable dressing and was not transcribed (the
// ART-045 rule). The Wing Sang Building at 51-69 East
// Pender (the Chinese Canadian Museum), the site's
// famous neighbour, is a different building and was not
// portrayed.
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
// Receipt: receipts/RFC004-ART-051.md.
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

// --- East: registry, geometry, asset, placement ---
const ID = 299568583;
const src = byId.get(ID);
check('geometry carries way 299568583', Boolean(src));
check('way 299568583 is East', src && src.name === 'East', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-east', buildingArtKey({ id: ID }) === 'the-east');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-east.png');
check('asset the-east.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the
  // vivid orange-red terracotta panel of the piers and
  // spandrels, the dark charcoal of the spandrel bands,
  // storefronts and gate, the blue-grey reflective glass,
  // and the warm share of the two lit windows — the sanity
  // rides on the painted share, the panel share, the dark
  // share, the glass share and the lit share, all floored
  // below their measured values on the shipped asset
  // (measured: 75.9% painted, 19.8% panel, 30.1% dark,
  // 6.0% glass, 3.8% lit). The panel share runs at a fifth
  // because the window walls are floor-to-ceiling glass;
  // the glass share reads low because the master's glass
  // is a deep blue-grey only slightly bluer than it is
  // dark, and the dark share carries most of it.
  let painted = 0, panel = 0, dark = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 170 && g > 55 && g < 140 && b < 90 && r > g + 70) panel += 1;
    if (s < 90) dark += 1;
    if (b > r + 10 && b > 60 && s < 330) glass += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the orange-red terracotta panel', panel / px > 0.17, `${(100 * panel / px).toFixed(1)}% panel`);
  check('asset carries the dark charcoal bands and glass', dark / px > 0.26, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the blue-grey reflective glass', glass / px > 0.05, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the warm lit share', lit / px > 0.03, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-051 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
