// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-fifth advance: Bank of Commerce (OSM way
// 136962434, 501 Main Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/bank-of-commerce.png.
//
// The building is the Bank of Commerce: the three-storey
// stone temple bank at 501 Main Street, on the southwest
// corner of Main and East Pender Streets in Chinatown
// (Canadian Register id 2752), built 1914-15 to Victor
// Daniel Horsburgh's design (the Toronto-based architect
// for the Canadian Bank of Commerce; W.F. Gardiner the
// local supervising architect; Baynes and Horie the
// builders), one of Vancouver's most extravagantly-scaled
// examples of the temple bank in the monumental Edwardian
// Baroque style, and still CIBC's Main and Pender Banking
// Centre after nearly a century. Identity was verified
// against the OSM way itself (501 Main Street, name
// "Bank of Commerce", building:levels 3, building:material
// stone, start_date 1915, the way's own heritage link to
// Register id 2752, its nodes on the Main and Pender
// southwest corner) and the building's own record: the
// Register's statement of significance and character-
// defining elements, and the CIBC branch record for 501
// Main. The portrait draws the Pender Street elevation —
// the long face the footprint's width represents (the
// ART-039 shape): rusticated stone ground floor with tall
// banking windows and the pedimented Pender entrance, two
// smooth stone office floors divided by pilasters into
// nine bays of paired windows with stone surrounds, the
// carved frieze inscription THE CANADIAN BANK OF COMMERCE
// (a character-defining element on both elevations,
// verified letter by letter at native resolution in the
// master and again in the shipped composite), the clock
// with its curved hood moulding at the band's right end,
// and the triglyph cornice under the parapet. Every record
// counts three storeys and the portrait carries three.
// The Main Street facade's pediment and corner column
// pairs belong to the other elevation and are not
// portrayed. Collisions excluded: the Birks Building at
// Granville and Hastings (the 1906-08 Canadian Bank of
// Commerce head office by Darling and Pearson) is a
// different building, as are the Fairview branch at 2799
// Granville and ART-039's RBC at 400 Main.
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
// Receipt: receipts/RFC004-ART-055.md.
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

// --- Bank of Commerce: registry, geometry, asset, placement ---
const ID = 136962434;
const src = byId.get(ID);
check('geometry carries way 136962434', Boolean(src));
check('way 136962434 is Bank of Commerce', src && src.name === 'Bank of Commerce', src ? src.name : 'missing');
check('buildingArtKey resolves the building to bank-of-commerce', buildingArtKey({ id: ID }) === 'bank-of-commerce');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'bank-of-commerce.png');
check('asset bank-of-commerce.png exists', existsSync(file));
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
  // ART-034+ precedent): the documented palette is the pale
  // smooth stone of the two office floors, cornice and
  // parapet, the mid grey stone of the rusticated ground
  // floor, the dark glass, and the warm share of the two
  // amber-lit windows and the clock face — the sanity rides
  // on the painted share, the pale share, the stone share,
  // the dark share and the lit share, all floored below
  // their measured values on the shipped asset (measured:
  // 77.8% painted, 38.2% pale, 35.4% stone, 24.8% dark,
  // 1.0% lit). The building is stone, not brick, so no
  // brick share is checked; the pale share runs high
  // because two of the three storeys are smooth pale
  // stone under a pale cornice and parapet.
  let painted = 0, pale = 0, stone = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (mn > 148 && mx - mn < 58) pale += 1;
    if (s >= 200 && s <= 560 && mx - mn < 45) stone += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.74, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale smooth stone', pale / px > 0.34, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the grey rusticated stone', stone / px > 0.31, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the dark glass', dark / px > 0.21, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.008, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-055 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
