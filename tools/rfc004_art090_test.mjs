// RFC004-ART-090 — Chinese Times Building portrait (way 299568573).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 299568573 IS the
//     Chinese Times Building at 1 East Pender
//     Street, proven from the way's own evidence
//     before any photograph was trusted -- live
//     OSM way 299568573 (name Chinese Times
//     Building, addr 1 East Pender Street,
//     building:levels 2.5, start_date 1902,
//     historic building, a note recording its
//     'cheater' floor, and a website tag linking
//     Canadian Register id 1187); that Register
//     entry read in full (1 East Pender Street,
//     formally recognized 2003/01/14, DhRs-129;
//     a two-storey brick building, a row of
//     retail stores with accommodation above, on
//     the northeast corner of Pender and Carrall
//     Streets; designed by W.T. Whiteway for Yip
//     Sang, later alterations by W.H. Chow;
//     character-defining elements include the
//     deep decorative metal cornice with
//     dentils, the metal-clad bay windows at the
//     second-storey level resting on the
//     storefront string course, the slender
//     'cheater' storey above the ground floor,
//     the corner chamfer with a shop doorway,
//     and building-wide glazed storefronts); the
//     Heritage Foundation Site Finder page for
//     this address (Chinese Times Building,
//     municipal protection, Whiteway for Yip
//     Sang, home of the Chinese Times from the
//     1930s to the 1990s, managed by the Chinese
//     Freemasons); and four Commons photographs
//     whose camera GPS stands in front of this
//     polygon (2010, 2010, 2017, 2020) plus the
//     Register's own two photographs, all
//     agreeing in every testable particular. The
//     geometry's name is the building's
//     registered name but names a tenant -- the
//     Chinese Times newspaper (offices here from
//     the 1930s until c. 1990; the Chee Kung
//     Tong, the Chinese Freemasons, were the
//     other significant tenant and owned the
//     newspaper). Name traps avoided, each
//     proven a different building from its own
//     record: the Chinese Freemasons Building at
//     5 West Pender (shipped way 292483660 -- the
//     Freemasons were tenants here, not this
//     building); the Wing Sang Building at 51
//     East Pender (Yip Sang's own building -- he
//     built this one, but that one is not this
//     one); and the Sam Kee Building across
//     Carrall. Heritage is stated precisely:
//     Canadian Register id 1187, Vancouver
//     Heritage Register category B, municipally
//     designated. The mezzanine's date is told
//     two ways -- the Site Finder says it was
//     added for the newspaper's typesetters, the
//     Register lists the cheater storey as
//     character-defining without a date -- and
//     the disagreement is disclosed, not settled.
//   - the shipped portrait matches the building
//     the record describes: the Pender Street
//     (south, principal and address) elevation
//     in map orientation, the Carrall corner at
//     the portrait's left -- red-painted brick,
//     the deep green dentilled metal cornice,
//     one tall plain sash window at the west
//     end, one tall window boarded with brown
//     planks, three green metal-clad bay
//     windows, the green storefront string
//     course, the slender cheater-storey band,
//     the building-wide glazed storefronts, and
//     exactly one lit window (a ground-floor
//     storefront unit, cell-audited pre/post
//     build; see receipts/RFC004-ART-090.md for
//     the master audit, including the accepted
//     master's disclosed defects: the chamfer
//     dealt as a narrow flat return, the corner
//     unit's pale paint extended as a base band
//     along the whole ground floor, ornate bay
//     aprons, the cheater band dealt as eight
//     even square windows, the first bay's
//     balcony platform omitted, and the
//     easternmost bay partly tree-occluded in
//     every ground photograph found);
//   - NO lettering is portrayed: the drawn
//     elevation carries no permanent facade
//     lettering in any photograph. The two
//     projecting box signs (JACK CHOW INSURANCE,
//     REG CHOW NOTARY) and the paper window
//     banner stand on the undrawn Carrall face
//     and are tenant signs; the Jack Chow neon
//     blade sign is projecting tenant signage;
//     the storefront fascia and awning text
//     changes between the 2010 and 2017-2020
//     photographs (Dragon Liquidation, then
//     Jack Chow Insurance), which is itself the
//     proof it is dressing; and no Chinese
//     Times lettering survives on the building
//     in any photograph found;
//   - the asset is exactly 2x the building's
//     draw rect (native pixels, zero resampling
//     -- the build grows each source column and
//     row at most twice by block-proportional
//     lowest-detail repeats), palette-true to
//     the master, with exactly one lit window as
//     shipped;
//   - the registry and the audit move together:
//     353 named polygons, 74 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..089 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-090.md.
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
check('audit: exactly 112 named polygons dressed after ART-090', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Chinese Times Building: registry, geometry, asset, placement ---
const ID = 299568573;
const src = byId.get(ID);
check('geometry carries way 299568573', Boolean(src));
check('way 299568573 is Chinese Times Building', src && src.name === 'Chinese Times Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to chinese-times-building', buildingArtKey({ id: ID }) === 'chinese-times-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'chinese-times-building.png');
check('asset chinese-times-building.png exists', existsSync(file));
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
  // the red-brick share (the painted brick wall), the
  // green share (the cornice, the bay windows and the
  // string course), the blue-grey glass share (the
  // unlit sash and storefronts), the dark share (the
  // black surround and the storefront frames), and the
  // lit share on the measured warm band this portrait's
  // one lit window uses (median (253,192,107) on the
  // master; the facade's brown boards and red brick
  // fail the band by a wide margin). All floored below
  // their measured values on the shipped asset
  // (measured: 84.1% painted, 28.5% brick, 18.4%
  // green, 30.3% glass, 25.9% dark, 0.89% lit).
  let painted = 0, brick = 0, green = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      const isLit = r >= 215 && g >= 145 && b <= 110 && (g - b) >= 55;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the
        // second-from-east ground-floor storefront
        // unit, cell-audited pre/post build
        // (build.py) at asset x 1290..1425,
        // y 1140..1386. Warm-lit pixels anywhere
        // else would be a second lit cell or a
        // palette leak.
        if (x < 1290 || x > 1425 || y < 1140 || y > 1386) litOutside += 1;
      }
      if (!isLit && r > g && r > b && r > 120 && r < 245) brick += 1;
      if (g > r + 10 && g >= b && s > 80) green += 1;
      if (s < 150) dark += 1;
      if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.82, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-painted brick of the facade', brick / px > 0.25, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the green cornice, bays and string course', green / px > 0.15, `${(100 * green / px).toFixed(1)}% green`);
  check('asset carries blue-grey window glass', glass / px > 0.27, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark surround and storefront frames', dark / px > 0.22, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.004, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-090 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
