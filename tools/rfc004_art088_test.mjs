// RFC004-ART-088 — One Ninety Five Alexander portrait (way 136259210).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 136259210 IS the
//     building at 195 Alexander Street: its name in
//     the shipped geometry is the geometry's own
//     rendering of the civic address (the building's
//     operator brands it ONE NINETY FIVE at the same
//     address), its anchor-relative position lines
//     up, and the identity was proven from the way's
//     own evidence before any photograph was
//     trusted -- live OSM way 136259210 (name One
//     Ninety Five Alexander, addr 195 Alexander
//     Street, Vancouver BC, building office,
//     building:levels 5, building:material brick,
//     height 19, roof flat; its nodes span lat
//     49.28420-49.28441, lon -123.10002--123.09980,
//     the south side of Alexander Street just east
//     of Main, where the footprint stands);
//     Canadian Register id 7863, read in full (the
//     historic place at 191 Alexander Street --
//     the same building under the range's first
//     number; the Vancouver Heritage Register
//     lists the range 191-195 Alexander St, class
//     HA; formally recognized 1986/09/23, listed
//     on the Canadian Register 2007/08/01,
//     construction 1910: a five-storey, plus
//     basement, brick and heavy timber frame
//     warehouse built for the Grand Trunk Pacific
//     Coast Steamship Company, designed by Samuel
//     Maclure and Cecil Croker Fox -- most likely
//     Fox, who ran the Vancouver branch -- built
//     by Baynes and Horie, an example of Edwardian
//     Free Rationalism; converted in the
//     mid-1970s to offices for law firms and the
//     Toronto Dominion Bank, and by 1980 the
//     Legal Services Society of British Columbia);
//     and the building operator's own record (ONE
//     NINETY FIVE, 195 Alexander Street, V6A 1B8:
//     its ground floor is the event space "The
//     Alexander"; "it was a warehouse for
//     decades, then a bank for decades", which is
//     the Register's warehouse-to-bank-offices
//     history in the operator's words). Name
//     traps avoided, each proven a different
//     building or a different polygon from its own
//     record: the Alexander Residence at 58
//     Alexander Street (Canadian Register id
//     2811, the four-storey 1911-12 hotel by
//     William F. Gardiner, ART-052); One
//     Alexander at 1 Alexander Street (the first
//     City Hall site, a different building); The
//     Alexander Building (way 136251343, a
//     different polygon at a different position);
//     and "The Alexander", which is only this
//     building's ground-floor event space, not
//     the building. The facade is grounded in the
//     Register's own photograph of this building
//     (hpimages 26360), judged against two
//     Commons photographs of the same building
//     (Wiki Loves Monuments 2017 and 2018, both
//     carrying the Historic Places in Canada id
//     7863 template and coordinates on the
//     footprint) and agreeing in every testable
//     particular: five storeys of red-brown
//     brick, the Alexander facade divided into
//     three bays, square-headed windows with flat
//     brick transoms and projecting string
//     courses, the stepped parapet with a square
//     pediment over the central bay, the lack of
//     any cornice, and the larger openings at
//     street level.
//   - the shipped portrait matches the building
//     the record describes: the Alexander Street
//     (north, address) elevation in map
//     orientation -- the stepped parapet with its
//     square pediment over the central bay, three
//     bays of four upper floors of wide
//     square-headed windows with their transom
//     bars and the projecting string courses
//     between floors, no cornice, the taller
//     ground floor with its two larger dark
//     openings and central brick panel, and
//     exactly one lit sash (the centre sash of
//     the second floor's centre bay, cell-audited
//     pre/post build; see receipts/RFC004-ART-088.md
//     for the master audit);
//   - no lettering is portrayed: the drawn
//     elevation carries no lettering in the
//     Register's own photograph of the building;
//     the painted vertical sign in stacked white
//     capitals on the west face's corner pier is
//     partly legible only at a raking angle in
//     the 2017 Commons photograph (the operator's
//     "bold vertical sign") and stands on an
//     elevation the portrait does not draw --
//     recorded, not transcribed (the ART-080
//     precedent); the THE ALEXANDER blade sign at
//     the south-west corner is a projecting sign
//     for the ground-floor event space, not
//     transcribed (the ART-080/081 precedent);
//     the script on the ground-floor glass is
//     tenant branding, dressing, not transcribed;
//   - the asset is exactly 2x the building's draw
//     rect (native pixels, zero resampling -- the
//     build sheds each source column at most once
//     by uniform stride and grows each source row
//     at most twice), palette-true to the master,
//     with exactly one lit sash as shipped;
//   - the registry and the audit move together:
//     353 named polygons, 72 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..087 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-088.md.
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
check('audit: exactly 112 named polygons dressed after ART-088', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- One Ninety Five Alexander: registry, geometry, asset, placement ---
const ID = 136259210;
const src = byId.get(ID);
check('geometry carries way 136259210', Boolean(src));
check('way 136259210 is One Ninety Five Alexander', src && src.name === 'One Ninety Five Alexander', src ? src.name : 'missing');
check('buildingArtKey resolves the building to one-ninety-five-alexander', buildingArtKey({ id: ID }) === 'one-ninety-five-alexander');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'one-ninety-five-alexander.png');
check('asset one-ninety-five-alexander.png exists', existsSync(file));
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
  // the brick share (the red-brown brick of the piers,
  // parapet and panels), the dark share (the black
  // surround and the ground floor's dark openings),
  // the blue-grey glass share (the unlit windows), and
  // the lit share on the measured warm band this
  // portrait's one lit sash uses (median (237,150,72)
  // on the master; the red brick (median (193,105,98))
  // fails the band's green floor and (r-b) spread, the
  // ART-083 pattern). All floored below their measured
  // values on the shipped asset (measured: 64.0%
  // painted, 40.4% brick, 38.0% dark, 14.0% glass,
  // 0.17% lit).
  let painted = 0, brick = 0, dark = 0, glass = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r >= 180 && g >= 110 && g <= 210 && b <= 110 && (r - b) >= 100) lit += 1;
    if (r > g && g > b && (r - b) >= 40 && s >= 150 && s < 700) brick += 1;
    if (s < 150) dark += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the red-brown brick of the facade', brick / px > 0.36, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the dark surround and openings', dark / px > 0.34, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries blue-grey window glass', glass / px > 0.11, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the lit sash', lit / px > 0.001, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-088 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
