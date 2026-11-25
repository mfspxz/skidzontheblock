// RFC-004 orders 021-040 (Bespoke architectural art), eighteenth
// advance: Hotel Empress (OSM way 297417367, 235 East Hastings
// Street), registered in client/js/building-art.js with its
// portrait at client/assets/buildings/hotel-empress.png.
//
// The building is the 1912-13 Edwardian hotel F. N. Bender
// built for L. L. Mills: eight storeys on a roughly
// ten-metre frontage — the tallest building on the north
// side of its block, purportedly the "world's narrowest
// tallest hotel" when built — imported pressed brick with
// alternating smooth and rusticated stone bands, paired
// sash windows, a very wide overhanging metal cornice, and
// the painted HOTEL EMPRESS sign down the west corner of
// the facade; an SRO today. Identity was verified against
// the OSM way itself (the way stands at 235 E Hastings,
// sharing an edge with the Phoenix Hotel way, exactly the
// register's documented pairing) and the Canadian Register
// of Historic Places (place 8465, statement of significance
// via the City of Vancouver Heritage Conservation Program).
// The Fairmont Empress in Victoria — Rattenbury's
// chateau-style hotel — is a DIFFERENT building in a
// different city and was explicitly not portrayed (the
// ART-025/037 collision lesson); the Phoenix Hotel next
// door (the 1908 "Old Hotel Empress") is a different way
// again. The portrait reads nine apparent levels against
// the documented eight storeys: the painted sign runs the
// building's full height with at least one letter in every
// floor's pier segment, so no surplus floor could be
// deleted without amputating the name — the full account
// is in the receipt.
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
// Receipt: receipts/RFC004-ART-038.md.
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

// --- Hotel Empress: registry, geometry, asset, placement ---
const ID = 297417367;
const src = byId.get(ID);
check('geometry carries way 297417367', Boolean(src));
check('way 297417367 is Hotel Empress', src && src.name === 'Hotel Empress', src ? src.name : 'missing');
check('buildingArtKey resolves the building to hotel-empress', buildingArtKey({ id: ID }) === 'hotel-empress');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'hotel-empress.png');
check('asset hotel-empress.png exists', existsSync(file));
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
  // ART-034/036/037 precedent): the Empress's documented
  // palette is red-brown pressed brick and pale rusticated
  // stone, with a few amber-lit sash windows — the sanity
  // rides on the brick share, the stone share and the lit
  // share, all floored below their measured values on the
  // shipped asset (measured: 37.0% warm brick, 9.0% pale
  // stone, 1.8% lit amber; floors set under all three).
  let painted = 0, brick = 0, stone = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    if (r + g + b > 60) painted += 1;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (r > 90 && r > g + 25 && r > b + 15 && r < 225) brick += 1;
    if (mx - mn < 60 && mn > 110) stone += 1;
    if (r > 150 && g > 70 && g < 160 && b < 90 && r > g + 40) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.6, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the documented pressed-brick palette', brick / px > 0.25, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the documented pale-stone palette', stone / px > 0.05, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries lit sash windows', lit / px > 0.005, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-038 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
