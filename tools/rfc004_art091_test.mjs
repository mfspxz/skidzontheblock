// RFC004-ART-091 — Boulder Hotel portrait (way 136251320).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 136251320 IS the
//     Boulder Hotel at 9 West Cordova Street,
//     proven from the way's own evidence before
//     any photograph was trusted -- live OSM way
//     136251320 (name Boulder Hotel, addr 9 West
//     Cordova Street, building hotel,
//     building:levels 3, building:material stone,
//     start_date 1890, architect Robert Mackay
//     Fripp, and a heritage:website tag linking
//     Canadian Register id 2530); that Register
//     entry read in full (9 West Cordova Street,
//     formally recognized 2003/01/14, DhRs-192,
//     listed on the Canadian Register 2005/03/08;
//     a three storey, stone-faced commercial
//     building at the northwest corner of West
//     Cordova and Carrall Streets in Gastown; its
//     first two storeys built 1890 for Arthur G.
//     Ferguson to Robert Mackay Fripp's design,
//     the third storey added prior to 1910;
//     character-defining elements include the
//     massive cubic form and flat roof, two main
//     facades of coursed ashlar rough-dressed
//     sandstone with granite foundation blocks,
//     single sandstone blocks spanning the upper
//     floor window openings, a continuous running
//     band of window sill blocks, a smooth-dressed
//     sandstone cornice over the main entry,
//     double-hung 1-over-1 wood-sash windows on
//     the upper storeys, and rectangular ground
//     level openings); City of Vancouver council
//     reports (2007, 2015, 2023) agreeing (1-9 W.
//     Cordova, "B" listed on the Vancouver
//     Heritage Register, municipally designated,
//     the SRA rooms closed since 1978, the two
//     principal facades rehabilitated, Bauhaus
//     restaurant from 2015 and Kozak restaurant
//     at 1 W Cordova by 2025, its listed location
//     the polygon's own centre); and five Commons
//     photographs whose camera GPS stands in
//     front of this polygon (four from 2016, one
//     from 2026) plus the one Register photograph
//     that depicts this building (hpimages 4998),
//     all agreeing in every testable particular.
//     Name traps avoided, each proven a different
//     building from its own record: the Ferguson
//     Block at 6 Powell Street (Canadian Register
//     id 2522, ART-082 -- the Register's own other
//     name for THIS building is 'Ferguson Block',
//     one of A.G. Ferguson's successive buildings
//     of that name, which is how the names
//     entangle); three of the four photographs on
//     this building's Register page, which depict
//     other buildings (the Chinese Times Building
//     of ART-090, a buff-brick arched corner
//     block, and an ornate curved-corner stone
//     block) and were rejected against the proof;
//     and the adjacent 15-17 W Cordova (the
//     former Pig & Whistle, non-heritage).
//     Heritage is stated precisely: Canadian
//     Register id 2530, Vancouver Heritage
//     Register category B, municipally
//     designated.
//   - the shipped portrait matches the building
//     the record describes: the West Cordova
//     Street (south, principal and address)
//     elevation in map orientation, the Carrall
//     corner at the portrait's right -- coursed
//     rough-dressed sandstone, the dark profiled
//     metal parapet cap, seven third-floor sash
//     under single stone lintels on the
//     continuous sill band, seven taller
//     second-floor sash, the taller ground floor
//     with black-framed storefront openings, the
//     main entry right of centre in its
//     smooth-dressed stone surround, a plain
//     black door at the west end, the granite
//     foundation blocks, and exactly one lit
//     window (a ground-floor restaurant window,
//     cell-audited pre/post build; see
//     receipts/RFC004-ART-091.md for the master
//     audit, including the accepted master's
//     disclosed defects: the lit window dealt as
//     a two-pane sash rather than a broad
//     storefront pane, the entry dealt as an
//     open black void without door leaves or
//     transom, and the ground-floor storefronts
//     narrower than the photographs' broad
//     openings; the portrait deals the building's
//     current form as the 2026 photograph shows
//     it -- black window frames where the 2016
//     photographs show red, the frames repainted
//     in the DP-2022-00676 rehabilitation);
//   - NO lettering is portrayed: the drawn
//     elevation carries no permanent facade
//     lettering in any photograph. The entry
//     transom's '1 / West Cordova Street' is
//     modern door-glass text (not transcribed,
//     the ART-083 precedent); the BAUHAUS blade
//     sign is a projecting tenant sign on the
//     undrawn Carrall face; the restaurant window
//     text (KOZAK and its menu lines) is tenant
//     dressing; the vacant-era banners in the
//     Register photograph are gone; and the rust
//     traces on the 2016 parapet cladding
//     resemble letterforms but no word is legible
//     in any photograph and no source documents
//     parapet lettering (the ART-072 legibility
//     limit);
//   - the asset is exactly 2x the building's
//     draw rect (native pixels, zero resampling
//     -- the build grows each source column and
//     row at most twice by block-proportional
//     lowest-detail repeats), palette-true to
//     the master, with exactly one lit window as
//     shipped;
//   - the registry and the audit move together:
//     353 named polygons, 75 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..090 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-091.md.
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
check('audit: exactly 112 named polygons dressed after ART-091', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Boulder Hotel: registry, geometry, asset, placement ---
const ID = 136251320;
const src = byId.get(ID);
check('geometry carries way 136251320', Boolean(src));
check('way 136251320 is Boulder Hotel', src && src.name === 'Boulder Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to boulder-hotel', buildingArtKey({ id: ID }) === 'boulder-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'boulder-hotel.png');
check('asset boulder-hotel.png exists', existsSync(file));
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
  // the stone share (the near-neutral coursed sandstone
  // wall), the blue-grey glass share (the unlit sash and
  // storefronts), the dark share (the black frames, the
  // doorway void and the outlines), and the lit share
  // on the measured warm band this portrait's one lit
  // window uses (median (206,136,91) on the master; the
  // entry surround's bright stone sits at r-g 24..33
  // against the window's 68..73 and fails the band by a
  // wide margin). All floored below their measured
  // values on the shipped asset (measured: 75.4%
  // painted, 36.8% stone, 13.3% glass, 42.6% dark,
  // 1.43% lit).
  let painted = 0, stone = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      const isLit = r >= 170 && (r - g) >= 45 && (g - b) >= 25 && b <= 120;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the
        // second opening from the west end of the
        // ground floor, cell-audited pre/post build
        // (build.py) at asset x 269..385,
        // y 1079..1346. Warm-lit pixels anywhere
        // else would be a second lit cell or a
        // palette leak.
        if (x < 269 || x > 385 || y < 1079 || y > 1346) litOutside += 1;
      }
      if (!isLit && Math.abs(r - g) <= 25 && Math.abs(g - b) <= 25 && s > 200 && s < 560) stone += 1;
      if (s < 150) dark += 1;
      if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.72, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the coursed sandstone of the facade', stone / px > 0.33, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries blue-grey window glass', glass / px > 0.11, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark frames, void and outlines', dark / px > 0.39, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.010, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-091 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
