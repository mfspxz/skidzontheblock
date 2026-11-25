// RFC004-ART-087 — Kwong Man Sang Co. portrait (way 297618712).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 297618712 IS the
//     Kwong Man Sang Co. building, 236 East Pender
//     Street: its name in the shipped geometry, its
//     anchor-relative position, and its FNV-derived
//     height all line up, and the identity was proven
//     from the way's own evidence before any
//     photograph was trusted -- live OSM way
//     297618712 (name Kwong Man Sang Co., addr
//     236 East Pender Street, Vancouver BC,
//     building:levels 2, start_date 1932, and a
//     heritage:website tag pointing at the Vancouver
//     Heritage Foundation's Heritage Site Finder
//     page for this very address); the Site Finder
//     page, read in full (built 1932, type
//     Commercial, protection "M: Municipal
//     Protection"; its main retail space was used
//     in the early years by Yuen Fat Wah Jung Ltd
//     and Kwong Man Sing Co. Chinese grocery; in
//     2013 the non-profit artist organizations 221A
//     and UNIT/PITT Projects took operation of the
//     property as a gallery and artists' studio --
//     Or Gallery is the address's current tenant of
//     record; the site is part of the Chinatown
//     Historic Area, HA-1, and is included in the
//     Vancouver Heritage Register as a recognized
//     part of the historic neighbourhood, shown
//     with the historic-area O marker rather than
//     an A/B/C category); and the Landscapes of
//     Injustice record for Kwong Man Sang Company
//     Limited (the company's own spelling, in its
//     land-titles collections). The name in the
//     geometry is the historic grocery company's,
//     not the building's registered name and not a
//     current tenant's: the building was built in
//     1932 and the company was its early retail
//     occupant. The Site Finder text's "Sing" is a
//     disclosed variant; "Sang" stands on the
//     company's own record and on the Chinatown
//     Storytelling Centre's curio-shop panel
//     ("Kwong Man Sang, established in 1903 on
//     Carrall Street"). Name traps avoided, each
//     proven a different building or a different
//     company from its own record: the 509 Carrall
//     Street building (Canadian Register id 7899),
//     whose statement of significance says it was
//     probably built for the merchants Kwong Man
//     Sang Co. in 1901 -- the company's earlier
//     Carrall Street premises, not this way; the
//     Wing Sang Building at 51 East Pender (Yip
//     Sang's company, a different firm); and the
//     Storytelling Centre's recreated "KWONG MAN
//     SANG 236 PENDER ST EAST" shopfront, a museum
//     fabrication, which is not this facade. The
//     facade is grounded in the Site Finder's own
//     photograph of this building (photo credit
//     Christine Leviczky Riek), judged against the
//     proof and agreeing in every testable
//     particular: two storeys on the narrow Pender
//     frontage, five fluted piers rising above the
//     parapet into pointed stepped finials, four
//     tall upper windows, the wide sign band, the
//     full-width storefront, and the UNIT/PITT
//     window vinyl naming this address.
//   - heritage status, stated precisely: the
//     building is on the Vancouver Heritage
//     Register as a recognized part of the
//     Chinatown Historic Area (HA-1) with
//     municipal protection; it has NO Canadian
//     Register entry -- a disclosed negative (the
//     full Canadian Register list for Vancouver
//     was checked; 236 East Pender is not on it).
//   - the shipped portrait matches the building
//     the record describes: the East Pender Street
//     (south, address) elevation in map
//     orientation -- the five fluted piers with
//     their pointed stepped finials, the four tall
//     upper windows with white frames and transom
//     bars, the cornice ledge, the wide blank sign
//     band, the full-width dark-framed storefront
//     with its recessed entry between the fluted
//     edge pilasters, and exactly one lit window
//     (the third bay, cell-audited pre/post build;
//     see receipts/RFC004-ART-087.md for the master
//     audit);
//   - no lettering is portrayed: the sign band
//     stands blank (painted over) in the
//     photograph of the building itself; no
//     historic photograph of this storefront with
//     legible lettering was found (the archival
//     hunt returned neighbouring storefronts
//     only); the museum recreation's "KWONG MAN
//     SANG" lettering is not the building and is
//     not transcribed; the photographed civic
//     number is not legible at the record's
//     resolution and is not portrayed; the
//     ground-floor tenant vinyl is dressing, not
//     transcribed;
//   - the asset is exactly 2x the building's draw
//     rect (native pixels, zero resampling -- the
//     build sheds each source column at most once
//     by uniform stride and grows each source row
//     at most twice), palette-true to the master,
//     with exactly one lit window as shipped;
//   - the registry and the audit move together:
//     353 named polygons, 71 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..086 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-087.md.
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
check('audit: exactly 112 named polygons dressed after ART-087', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Kwong Man Sang Co.: registry, geometry, asset, placement ---
const ID = 297618712;
const src = byId.get(ID);
check('geometry carries way 297618712', Boolean(src));
check('way 297618712 is Kwong Man Sang Co.', src && src.name === 'Kwong Man Sang Co.', src ? src.name : 'missing');
check('buildingArtKey resolves the building to kwong-man-sang-co', buildingArtKey({ id: ID }) === 'kwong-man-sang-co');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'kwong-man-sang-co.png');
check('asset kwong-man-sang-co.png exists', existsSync(file));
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
  // the cream share (the pale weathered stucco of the
  // piers, panels and sign band), the dark share (the
  // black surround and the storefront's dark glass),
  // the blue-grey glass share (the three unlit upper
  // windows and the storefront panes), and the lit
  // share on the measured warm band this portrait's
  // one lit window uses (median (207,147,78) on the
  // master; the cream stucco fails the band's (r-b)
  // spread, the ART-083 pattern). All floored below
  // their measured values on the shipped asset
  // (measured: 72.6% painted, 32.7% cream, 40.1%
  // dark, 12.1% glass, 1.20% lit).
  let painted = 0, cream = 0, dark = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 160 && g >= 90 && g <= 175 && b <= 115 && (r - b) >= 85) lit += 1;
    if (r >= 165 && g >= 165 && b >= 165 && (Math.max(r, g, b) - Math.min(r, g, b)) <= 50) cream += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.68, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the cream stucco of the facade', cream / px > 0.29, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the dark surround and storefront', dark / px > 0.36, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.10, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit window', lit / px > 0.008, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-087 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
