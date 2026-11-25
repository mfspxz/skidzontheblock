// RFC-004 orders 021-040 (Bespoke architectural art), twenty-
// second advance: Vancouver Police Annex (OSM way 297829048,
// 236 East Cordova Street), registered in client/js/
// building-art.js with its portrait at client/assets/
// buildings/vancouver-police-annex.png.
//
// The building is the Cordova Annex of the 312 Main police
// complex: four floors of pale precast concrete opened in
// 1978 to augment the 1953 headquarters at 312 Main, across
// the lane to the west and joined to it by a broad skywalk
// two storeys above the laneway. Dark ribbon windows run
// between broad concrete spandrel bands; the top band
// carries the raised VANCOUVER POLICE letters and the
// department crest at its left end; the entrance stands
// slightly left of centre, up a short flight of concrete
// steps under a flat canopy slab. Identity was verified
// against the OSM way itself (236 East Cordova Street,
// amenity=police, building:levels=3) and the City's own
// record (Council report RTS 0990, Oct 6 2011, and RFP
// PS20110558: the Annex opened in 1978, four floors,
// 40,800 sq ft, below-grade parkade; the 2011 relocation
// put the Beat Enforcement Team and the DTES units into
// three of its floors), and against a 2026 photograph of
// the Cordova facade (raised letters, crest, entrance
// steps, camera under the overhang). The collisions were
// excluded: 312 Main itself (way 295876023, WO-9's cop
// shop) is the main building across the lane, a different
// way; the 1914 terra-cotta Police Headquarters (W.A.
// Doctor) that stood at 236 E Cordova until 1956 is
// demolished and was not portrayed; the 1932 Coroner's
// Court at 238-240 E Cordova (the Police Museum) is the
// next-door heritage building, not this way. The City's
// documents say four floors where the OSM way tags three
// levels; the portrait carries the City's four window
// bands and the discrepancy is disclosed in the receipt.
// The fascia letters and the crest were verified letter
// by letter at native resolution in the master and again
// in the shipped composite. Generation converged on the
// documented massing and lettering in the accepted
// master; the rejected master carried an extraneous
// floating dogwood device, a crest scroll reading
// SERVAMUS (not this department's scroll) and an
// undocumented two-tone right slab — disclosed in the
// receipt, not silently shipped.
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
// Receipt: receipts/RFC004-ART-042.md.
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

// --- Vancouver Police Annex: registry, geometry, asset, placement ---
const ID = 297829048;
const src = byId.get(ID);
check('geometry carries way 297829048', Boolean(src));
check('way 297829048 is Vancouver Police Annex', src && src.name === 'Vancouver Police Annex', src ? src.name : 'missing');
check('buildingArtKey resolves the building to vancouver-police-annex', buildingArtKey({ id: ID }) === 'vancouver-police-annex');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'vancouver-police-annex.png');
check('asset vancouver-police-annex.png exists', existsSync(file));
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
  // ART-034/036/037/038/039/041 precedent): the Annex's
  // documented palette is pale precast concrete over dark
  // ribbon glass with heavy black cell framing in the
  // style stack — the sanity rides on the painted share,
  // the pale share and the dark share, all floored below
  // their measured values on the shipped asset (measured:
  // 82.2% painted, 56.0% pale, 20.2% dark, 0.0% warm-lit —
  // a daytime concrete facade carries no lit-window share,
  // so no lit floor is set).
  let painted = 0, pale = 0, dark = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    if (r + g + b > 60) painted += 1;
    if (r > 170 && g > 165 && b > 140 && Math.max(r, g, b) - Math.min(r, g, b) < 50) pale += 1;
    if (r + g + b < 90) dark += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the documented precast-concrete palette', pale / px > 0.50, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the dark ribbon glass', dark / px > 0.15, `${(100 * dark / px).toFixed(1)}% dark`);
}

console.log(`\nRFC004 ART-042 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
