// RFC-004 orders 021-040 (Bespoke architectural art),
// sixty-first advance: Pennsylvania Hotel (OSM way
// 299582431, 412 Carrall Street), registered in
// client/js/building-art.js with its portrait at
// client/assets/buildings/pennsylvania-hotel.png.
//
// Verified against the shipped geometry (way
// 299582431 "Pennsylvania Hotel", 252.2 m from the
// Main x Hastings anchor), the OSM way itself read
// live (addr 412 Carrall Street, building=hotel,
// building:levels 5, building:flats 44,
// building:material masonry, start_date 1906,
// architect William Tuff Whiteway, old_name Woods
// Hotel, heritage:website to Canadian Register id
// 5095), and the Canadian Register of Historic
// Places, id 5095, read in full (412 Carrall
// Street; formally recognized 14 January 2003
// under the Vancouver Charter, listed 27 March
// 2006; Fed/Prov/Terr id DhRs-111; other names
// Woods Hotel and Portland Hotel; a five-storey
// plus basement masonry commercial structure with
// a distinctive polygonal corner bay and tiers of
// metal-clad cantilevered bay windows, at West
// Hastings and Carrall in Gastown; built in 1906
// as the Woods Hotel for J.S. and Eliza Woods;
// architect William T. Whiteway (1856-1940);
// character-defining elements include the tan,
// high-fire, iron-spot facing brick with narrow
// red mortar joints, sandstone window sills,
// common red brick on the side and rear
// elevations, the sheet metal cornice, the sheet
// metal cladding of the bay windows, continuous
// sills, and a sign-plate atop the principal
// Carrall Street bay; the facade was originally
// capped by a prominent corner turret). The
// turret the Register speaks of in the past tense
// EXISTS on the current building: the Vancouver
// Sun of 11 October 2008 records the $12M
// restoration rebuilding it (a 13-foot turret
// with a nine-foot finial, clad in steel
// shingles), Merrick Architecture's restoration
// for the Portland Hotel Society with BC Housing
// completed in November 2008 (44 self-contained
// units, matching the way's 44 flats; 2009 City
// of Vancouver Heritage Award of Honour), and the
// 2010 and 2025 photographs show the spire
// standing -- the portrait includes it. The
// photographic record is three Wikimedia Commons
// photographs: the 2012 Carrall Street elevation
// (CC BY-SA 3.0; the facade ground truth, its
// description tied to Register id 5095), the 2010
// corner view showing the turret and the blade
// sign (CC BY-SA 3.0; its description also names
// the Roger and Rainbow hotels as former names),
// and a 2025 night view of the corner (CC BY-SA
// 4.0). The portrait draws the CARRALL STREET
// (address, east) elevation. Oriented by the
// series' map-orientation rule (the direction
// clockwise from the facade's outward normal at
// the portrait's right -- east-facing here, so
// the south end stands at the portrait's right
// and the polygonal corner bay with its turret
// at the portrait's left, the north end). Sign
// audit: the WOODS HOTEL sign plate in the frieze
// band atop the principal Carrall Street bay --
// the Register's own character-defining
// sign-plate -- is portrayed letter-exact (slate
// capitals W-O-O-D-S H-O-T-E-L, glyph-verified on
// a native crop of the 2012 photograph), and the
// 1906 date tablet on the stepped parapet above
// the same bay is portrayed letter-exact
// (glyph-verified 1-9-0-6 on the same crop). The
// HOTEL PENNSYLVANIA blade sign is NOT
// transcribed: it is a projecting sign (a 2008
// replica of the neon original, per the Sun),
// perpendicular to the drawn elevation (the
// ART-080 hanging-sign precedent). NO civic
// number is portrayed: the small plaque above a
// ground-floor door in the photographs reads
// 408 -- a neighbouring commercial unit's
// number, not this building's 412 -- and
// portraying 412 there would have been an error.
// Tenant window lettering is changeable dressing,
// not transcribed. Master2 was accepted AS
// GENERATED (exactly two lit cells -- the top
// floor's end bay and the second floor's middle
// bay, cell-audited glass-relative; no lit
// correction) with disclosed defects: it draws
// six facade divisions against the photographed
// eight (a corner bay, three projecting bays and
// two flat sections drawn; the photographs count
// a corner bay, four projecting bays and three
// flat sections), its bays read as half-round
// stacks against the photographs' polygonal
// bays, its WOODS HOTEL plate spans the frieze
// centre rather than sitting above the one
// southern flat section (the 1906 tablet centred
// with it), and its ground-floor glazing is pale
// against the photographs' dark storefronts.
// Master1 was rejected (its floors are not
// identical -- the second floor loses its
// projecting bays -- and it lit three window
// cells). Master3 was rejected (three lit cells
// in a single column). Build: native pixels only,
// zero resampling -- the content box (master
// x 82-1035 by the painted-fraction rule, the top
// extended to y 30, the turret cone's first
// painted row, because the fraction rule alone
// gives y 420 and would crop the spire, whose
// rows are narrow by nature; 954x2175) sheds
// columns to 630 by uniform stride within six
// measured division segments (block-proportional
// quotas, every segment ratio 0.657-0.663, so the
// sign plate and date tablet, which span segments,
// keep their proportion -- the ART-078 sign-span
// form; every source column used at most once)
// and grows rows to 2457 by block-proportional
// repeat over seven measured blocks (turret /
// letter block / four floors / ground floor) with
// the letter block (the tablet, cornice, frieze
// and sign plate, master y 250-559) protected at
// exactly its native height, every one of its
// rows used exactly once (the ART-072 letter-row
// rule); every other source row is used at most
// twice, asserted; exactly two lit cells asserted
// before and after compositing.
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
// Receipt: receipts/RFC004-ART-081.md.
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
check('audit: exactly 112 named polygons dressed after ART-081', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Pennsylvania Hotel: registry, geometry, asset, placement ---
const ID = 299582431;
const src = byId.get(ID);
check('geometry carries way 299582431', Boolean(src));
check('way 299582431 is Pennsylvania Hotel', src && src.name === 'Pennsylvania Hotel', src ? src.name : 'missing');
check('buildingArtKey resolves the building to pennsylvania-hotel', buildingArtKey({ id: ID }) === 'pennsylvania-hotel');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'pennsylvania-hotel.png');
check('asset pennsylvania-hotel.png exists', existsSync(file));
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
  // precedent): the facade fills its frame below the
  // turret, whose cone stands against black, so the
  // sanity rides on the painted share, the tan
  // iron-spot brick share, the dark plum metal-clad
  // bay share, the pale blue-grey glass share, the
  // cream panel and sill share, and the lit share --
  // the last on the ART-073 strict bright-amber test,
  // because the tan brick trips a global warm mask.
  // All floored below their measured values on the
  // shipped asset (measured: 64.4% painted, 13.0%
  // brick, 13.4% plum, 22.8% glass, 5.4% cream,
  // 0.73% lit).
  let painted = 0, brick = 0, plum = 0, glass = 0, cream = 0, lit = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const s = r + g + b;
    if (s > 60) painted += 1;
    if (r > 165 && (r - b) > 55 && g > 105 && b < 165) brick += 1;
    if (r > 45 && r < 135 && g < r && b > g - 15 && (r - b) > 5 && (r - b) < 60 && s < 330) plum += 1;
    if (b >= g && g >= r && s > 90 && s < 700) glass += 1;
    if (r > 195 && g > 175 && b > 120 && b < 215 && (r - b) > 25 && (r - b) < 110) cream += 1;
    if (r > 235 && g > 130 && g < 215 && b > 50 && b < 140) lit += 1;
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.60, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the tan iron-spot brick', brick / px > 0.11, `${(100 * brick / px).toFixed(1)}% brick`);
  check('asset carries the dark metal-clad bays', plum / px > 0.12, `${(100 * plum / px).toFixed(1)}% plum`);
  check('asset carries the pale blue-grey window glass', glass / px > 0.20, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the cream panels and sill bands', cream / px > 0.04, `${(100 * cream / px).toFixed(1)}% cream`);
  check('asset carries the lit windows', lit / px > 0.005, `${(100 * lit / px).toFixed(2)}% lit`);
}

console.log(`\nRFC004 ART-081 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
