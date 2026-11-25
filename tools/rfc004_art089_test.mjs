// RFC004-ART-089 — Burrard Iron Works portrait (way 295880560).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 295880560 IS the
//     Burrard Iron Works building at 220 Alexander
//     Street, proven from the way's own evidence
//     before any photograph was trusted -- live
//     OSM way 295880560 (name Burrard Iron Works,
//     addr 220 Alexander Street, building
//     industrial, building:levels 2, man_made
//     works; its nodes span lat 49.28366-49.28399,
//     lon -123.09876--123.09830, the south side of
//     Alexander Street west of Gore, where the
//     footprint stands); the company's own
//     catalogue and its Maritime Reporter
//     advertisements give "Burrard Iron Works
//     Limited, 220 Alexander Street, Vancouver,
//     B.C. V6A 1C1" (heavy marine deck machinery:
//     towing winches, anchor windlasses, mooring
//     capstans); the City of Vancouver Archives
//     captions three 1972 photographs "[220
//     Alexander Street - Burrard Iron Works
//     Ltd.]"; and the Commons facade photograph
//     whose camera GPS (49.284167, -123.098333)
//     stands on Alexander directly in front of
//     this polygon shows this building with the
//     civic number 220 legible on its own door
//     glass. The company has been on Alexander
//     since 1912 (City of Vancouver, Railtown
//     Historical Context Report, 2015, priority
//     place #3), first in the 100 block and "now
//     across the street at 220 Alexander"; the
//     report dates the facility's building at 235
//     Alexander to 1923 and directories put the
//     works at 235 for decades (Wrigley's 1930;
//     BC & Yukon Directories 1941-1949) -- the
//     220/235 split is disclosed, not settled
//     beyond the records, and the report's 1923
//     date is not claimed as settled for this
//     polygon. Name traps avoided, each proven a
//     different building or polygon from its own
//     record: The Iron Works (way 866403639) at
//     235 Alexander across the street, the
//     company's other premises, carrying a
//     BURRARD IRON WORKS LIMITED ghost sign and
//     an IRONWORKS STUDIO storefront; the
//     1912-13 Terminal City Iron Works facade at
//     144-146 Alexander (Canadian Register id
//     7950, now part of 118 Alexander), the
//     company's first home; and Burrard Dry Dock
//     and Burrard Shipyard & Marine Ways Ltd,
//     different companies sharing the name.
//     Heritage is a disclosed negative: NO
//     Canadian Register entry for 220 or 235
//     Alexander (the full Vancouver list
//     checked), NO Heritage Foundation Site
//     Finder page for either address, and the
//     Railtown report's priority-place entry
//     carries no register grade.
//   - the shipped portrait matches the building
//     the record describes: the Alexander Street
//     (north, address) elevation in map
//     orientation -- the plain grey concrete west
//     section with its one small barred window,
//     the white parapet band carrying BURRARD
//     IRON WORKS, white piers dividing bays of
//     multi-pane steel sash over rust-red panel
//     bands, the vehicle doorway in the western
//     half, the solid rust-red east section with
//     its small window and glazed door, and
//     exactly one lit window (the western bay's
//     second-band sash, cell-audited pre/post
//     build; see receipts/RFC004-ART-089.md for
//     the master audit, including the accepted
//     master's disclosed defects: four window
//     bands dealt where the building has two
//     window levels, a red panel strip above the
//     upper windows, capital blocks on the piers,
//     and a grey section without its
//     drive-through passage);
//   - the one portrayed sign is the building's
//     own permanent painted parapet lettering,
//     legible in its own photograph and
//     glyph-verified letter by letter on the
//     shipped composite: BURRARD IRON WORKS. No
//     other lettering is portrayed: the ghost
//     sign and storefront script belong to the
//     235 building across the street, tenant
//     signs are changeable dressing, and the
//     door's 220 is not dealt as numerals in the
//     accepted master;
//   - the asset is exactly 2x the building's
//     draw rect (native pixels, zero resampling
//     -- the build grows each source column and
//     row at most twice by block-proportional
//     lowest-detail repeats), palette-true to
//     the master, with exactly one lit window as
//     shipped;
//   - the registry and the audit move together:
//     353 named polygons, 73 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..088 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-089.md.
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
check('audit: exactly 112 named polygons dressed after ART-089', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Burrard Iron Works: registry, geometry, asset, placement ---
const ID = 295880560;
const src = byId.get(ID);
check('geometry carries way 295880560', Boolean(src));
check('way 295880560 is Burrard Iron Works', src && src.name === 'Burrard Iron Works', src ? src.name : 'missing');
check('buildingArtKey resolves the building to burrard-iron-works', buildingArtKey({ id: ID }) === 'burrard-iron-works');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'burrard-iron-works.png');
check('asset burrard-iron-works.png exists', existsSync(file));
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
  // the rust-red share (the panel bands and the east
  // section), the dark share (the black surround, the
  // doorway and the door glass), the blue-grey glass
  // share (the unlit sash), the light share (the white
  // piers, the parapet band and the grey concrete
  // section), and the lit share on the measured warm
  // band this portrait's one lit window uses (median
  // (250,181,88) on the master; the facade's flat red
  // panels (159,82,79) fail the band's red and green
  // floors by a wide margin). All floored below their
  // measured values on the shipped asset (measured:
  // 85.0% painted, 32.1% red, 17.1% dark, 21.6% glass,
  // 22.4% light, 0.52% lit).
  let painted = 0, red = 0, dark = 0, glass = 0, light = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      if (r >= 215 && g >= 145 && b <= 110 && (g - b) >= 55) {
        lit += 1;
        // The one lit window as shipped: the western
        // bay's second-band sash, cell-audited pre/post
        // build (build.py) at asset x 322..655,
        // y 880..1112. Warm-lit pixels anywhere else
        // would be a second lit cell or a palette leak.
        if (x < 322 || x > 655 || y < 880 || y > 1112) litOutside += 1;
      }
      if (r > g + 30 && g >= b && r > 110 && r < 235) red += 1;
      if (s < 150) dark += 1;
      if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      if (s > 620) light += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.82, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the rust-red panels of the facade', red / px > 0.28, `${(100 * red / px).toFixed(1)}% red`);
  check('asset carries the dark surround and doorway', dark / px > 0.14, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.18, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the white piers and parapet band', light / px > 0.19, `${(100 * light / px).toFixed(1)}% light`);
  check('asset carries the lit window', lit / px > 0.003, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-089 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
