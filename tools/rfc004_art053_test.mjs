// RFC-004 orders 021-040 (Bespoke architectural art),
// thirty-third advance: Coroner's Court (OSM way
// 297829049, 238-240 East Cordova Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/coroners-court.png.
//
// The building is the Coroner's Court: the Georgian
// Revival civic building at 238-240 East Cordova Street,
// designed by City Architect Arthur J. Bird and built in
// 1932 purpose-built for the City Coroner's services —
// the Coroner's Court itself, the city morgue and
// autopsy suite (until 1980) and the City Analyst's
// Laboratory (until 1996) — municipally designated
// Class A heritage and the Vancouver Police Museum's
// home from 1986. Identity was verified against the OSM
// way itself (240 East Cordova Street, name "Coroner's
// Court", architect Arthur Julius Bird, building:levels
// 3, start_date 1932, description "Historic coroner's
// office", heritage link to the Vancouver Heritage
// Foundation's Site Finder entry for 238 E Cordova) and
// the building's own record: the Site Finder description
// (Georgian Revival, prominent banding courses and trim
// in artificial stone, notable windows over the entries,
// in use as a coroner's court until 1981, the Police
// Museum since 1986), the Wikipedia heritage list and
// Police Museum record (1932, Arthur J. Bird, Class A
// designation), and the photographic record — the Site
// Finder's photograph of the Cordova elevation, which
// fixes the dress. The portrait draws the East Cordova
// Street elevation, the OSM way's own address street:
// a raised rusticated grey stone basement with small
// barred windows; two floors of variegated warm brown
// brick above it — tall ground-floor sash windows with
// cream frames, pale stone surrounds and keystones and
// carved pale stone apron panels beneath, a wide pale
// banding course between the floors, shorter multi-pane
// upper windows under a wide pale entablature band with
// round medallions and a pale cornice; at the left the
// entrance bay rising above the cornice, its tall
// round-arched window over the stone main entrance
// whose segmental pediment's carved tablet reads
// CORONER'S COURT; at the right a secondary stone
// doorway with a small oval window above it. OSM counts
// three levels and the portrait carries three (the
// stone basement and the two brick floors). The carved
// tablet is the facade's one piece of permanent
// lettering: it was verified letter by letter in the
// accepted master and again in the shipped composite —
// C-O-R-O-N-E-R-apostrophe-S over C-O-U-R-T, exact —
// and its columns and rows were protected at repeat
// exactly 1 in the build. The Police Museum's blue
// hanging signs and the flags in the photograph are
// changeable dressing and were not transcribed (the
// ART-045 rule). The 312 Main complex's other buildings
// are different ways and were not portrayed: the
// Vancouver Police Annex at 236 E Cordova (way
// 297829048, ART-042) stands next door, 312 Main itself
// (way 295876023) is WO-9's and excluded, and Firehall
// No. 1, contiguous at the west, is a different building
// whose red arched windows edge the reference photo.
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
// Receipt: receipts/RFC004-ART-053.md.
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

// --- Coroner's Court: registry, geometry, asset, placement ---
const ID = 297829049;
const src = byId.get(ID);
check('geometry carries way 297829049', Boolean(src));
check('way 297829049 is Coroner\'s Court', src && src.name === 'Coroner\'s Court', src ? src.name : 'missing');
check('buildingArtKey resolves the building to coroners-court', buildingArtKey({ id: ID }) === 'coroners-court');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'coroners-court.png');
check('asset coroners-court.png exists', existsSync(file));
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
  // variegated warm brown brick, the pale cream of the
  // artificial-stone banding, entablature, surrounds and
  // carved apron panels, the grey of the rusticated stone
  // basement, the dark glass, and the warm share of the
  // two amber-lit windows — the sanity rides on the
  // painted share, the brick share, the pale share, the
  // stone share, the dark share and the warm share, all
  // floored below their measured values on the shipped
  // asset (measured: 74.9% painted, 31.3% brick, 21.4%
  // pale, 9.4% stone, 26.9% dark, 14.3% warm). The warm
  // share reads high because the master's two lit windows
  // are large and its cream stone takes a warm tint under
  // the detector's gate; the stone share is the basement
  // band alone, a ninth of the tall rect.
  let painted = 0, brick = 0, pale = 0, stone = 0, dark = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (s > 60) painted += 1;
    if (r >= 110 && r < 215 && g >= 55 && g < 135 && b < 115 && r > g + 30) brick += 1;
    if (mn > 148 && mx - mn < 58) pale += 1;
    if (mx - mn < 42 && mn >= 65 && mn < 150 && s >= 230 && s < 470) stone += 1;
    if (s < 90) dark += 1;
    if (r > 180 && g > 108 && b < 130 && r > b + 50) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is majority painted building (not surround)', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the variegated brown brick', brick / px > 0.28, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the pale artificial stone', pale / px > 0.18, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries the rusticated stone basement', stone / px > 0.07, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the dark glass', dark / px > 0.23, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the warm lit share', lit / px > 0.11, `${(100 * lit / px).toFixed(1)}% lit`);
}

console.log(`\nRFC004 ART-053 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
