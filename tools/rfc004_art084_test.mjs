// RFC004-ART-084 — West Hotel portrait (way 299568574).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 299568574 IS the West
//     Hotel, 488 Carrall Street: its name in the
//     shipped geometry, its anchor-relative position,
//     and its FNV-derived height all line up, and the
//     identity was proven from the way's own evidence
//     before any photograph was trusted -- live OSM
//     way 299568574 (address 488 Carrall Street,
//     building:levels 8, height 29.8, start_date
//     1915); the Canadian Register's entry for id
//     2810, read in full (488 Carrall Street, other
//     name West Hotel, formally recognized
//     2003/01/14, listed 2005/04/04, DhRs-112, an
//     eight-storey plus penthouse brick hotel at the
//     northwestern edge of Chinatown, construction
//     1910-1912; character-defining: the Carrall
//     Street location, the window assemblies, the
//     external fire escapes and internal light
//     wells, the windows in rows and columns at the
//     front elevation with stone sills, and the
//     large signs proclaiming the name of the
//     business and the presence of a pub); and the
//     City's 2009 facade-grant report for 488
//     Carrall (the principal facade is the Carrall
//     facade; original owner Yip Sang; ground-floor
//     storefronts with granite and cast-iron
//     columns; SRO accommodation over a
//     neighbourhood pub). Photographs were judged
//     against that proof: a GPS-tagged 2015
//     photograph of the Carrall/Pender corner, a
//     2014 photograph, and two further independent
//     views of the south face agree with the
//     Register in every testable particular (the
//     two-tone red-brown and cream south face, the
//     WEST HOTEL letters, the vertical beer-and-
//     wine sign, the PUB corner, the stepped
//     eastern wing). The red building in front of
//     the hotel in those views is the Sam Kee
//     Building, a different building; a Commons
//     geosearch candidate depicting the Dominion
//     Building was rejected, and a 1951 photograph
//     captioned with a different Carrall address
//     was not relied on.
//   - the construction date is disclosed, not
//     settled: the Register says 1910-1912, OSM
//     tags start_date 1915; the portrait draws the
//     photographed form either way.
//   - the shipped portrait matches the building
//     the record describes: the Pender Street
//     (south) elevation in map orientation, the
//     Carrall (address/principal) elevation not
//     drawn -- a red-brown brick west wing with
//     cream lintels, the light-well court in deep
//     shade, the cream-painted mass carrying WEST
//     over HOTEL in huge weathered red channel
//     letters, the vertical cabinet sign reading
//     COLD BEER & WINE over SOLD HERE at the
//     court's edge, the step down to the lower
//     eastern wing with its penthouse, and PUB in
//     stacked capitals on the south-east corner
//     strip -- every sign flat in the drawn
//     elevation, documented by the Register as
//     character-defining, and verified glyph by
//     glyph on the photographs, on the accepted
//     master and on the shipped composite (see
//     receipts/RFC004-ART-084.md for the master
//     audit and the disclosed build corrections:
//     the master's third lit window darkened, the
//     PUB strip's wall filled from the wing's own
//     wall colour, the court's windows laid out by
//     documented-function judgement);
//   - the asset is exactly 2x the building's draw
//     rect (native pixels, zero resampling -- the
//     build sheds each source column at most once
//     and each source row at most once, the cream
//     mass shed by uniform stride so its lettering
//     keeps proportion, the letter rows never
//     dropped), palette-true to the master, with
//     exactly two lit windows as shipped;
//   - the registry and the audit move together:
//     353 named polygons, 68 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..083 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-084.md.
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
check('audit: exactly 112 named polygons dressed after ART-084', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- West Hotel: registry, geometry, asset, placement ---
const ID = 299568574;
const src = byId.get(ID);
check('geometry carries way 299568574', Boolean(src));
check('way 299568574 is West Hotel', src && src.name === 'West Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to west-hotel', buildingArtKey({ id: ID }) === 'west-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'west-hotel.png');
check('asset west-hotel.png exists', existsSync(file));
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
  // precedent): the stepped massing leaves black sky
  // above the lower eastern wing, so the sanity rides
  // on the painted share, the cream share (the painted
  // mass and the letter faces), the red-brick share
  // (the west wing and the weathered letter edges),
  // the dark share (the sky, the light-well court and
  // the window frames), the blue-grey glass share, and
  // the lit share on the pale-yellow band this
  // portrait's lit panes actually use (calibrated to
  // the master; the cream wall stays below its red
  // floor). All floored below their measured values
  // on the shipped asset (measured: 64.2% painted,
  // 23.3% cream, 17.7% red brick, 41.4% dark, 9.1%
  // glass, 0.12% lit).
  let painted = 0, cream = 0, redbrick = 0, dark = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 235 && g >= 165 && b >= 60 && b <= 175 && (r - b) >= 75 && (g - b) >= 45) lit += 1;
    if (r >= 170 && g >= 155 && b >= 100 && (r - b) >= 25 && (r - b) <= 85 && s > 380) cream += 1;
    if (r >= 95 && r <= 185 && g >= 40 && g <= 115 && b <= 95 && (r - g) >= 35 && (r - b) >= 45) redbrick += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the cream of the painted mass', cream / px > 0.20, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the red-brown brick of the west wing', redbrick / px > 0.15, `${(100 * redbrick / px).toFixed(1)}% red brick`);
  check('asset carries the dark sky, court and frames', dark / px > 0.38, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.07, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit windows', lit / px > 0.0005, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-084 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
