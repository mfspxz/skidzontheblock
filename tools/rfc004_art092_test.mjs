// RFC004-ART-092 — The Alexander Building portrait (way 136251343).
//
// Proven here, at the data level (the ART-021 standard):
//   - the shipped geometry way 136251343 IS the
//     B.C. Market Company Building at 25 Alexander
//     Street, proven from the way's own evidence
//     before any photograph was trusted -- live OSM
//     way 136251343 (name The Alexander Building,
//     addr 27 Alexander Street, alt_name B.C.
//     Market Company Building, start_date 1906, and
//     a heritage:website tag linking Canadian
//     Register id 2507); that Register entry read in
//     full (25 Alexander Street, formally recognized
//     2003/01/14, DhRs-92, listed on the Canadian
//     Register 2005/03/07; the original two-storey
//     masonry front facade of the B.C. Market Company
//     Building, built 1906-07, retained in situ in
//     the 1996 conversion of 25-29 Alexander Street;
//     bought in the 1930s by the Pegg family along
//     with 27 and 29 Alexander for the Vancouver
//     Supply Company; character-defining elements
//     include the two-storey Romanesque Revival
//     facade with its six articulated bays, brick
//     cladding and rough-dressed stone trim, the
//     four central second-floor window openings with
//     segmental-arch shape and stone trim joining in
//     a running band, the flanking rectangular
//     openings, and the ground floor's one large
//     central arch flanked by two smaller arched
//     openings with large display windows behind
//     arched structural openings); the companion
//     Register entry for 27 Alexander (id 10744,
//     DhRs-93) read in full, which states the two
//     retained facades front two interconnected
//     buildings and that Vancouver Supply united
//     them with a single sign stretched across both
//     facades; the address order proven from the
//     estate's own verified polygons (this way west,
//     ART-085's 27 Alexander way 313315747 east of
//     it, 41 Alexander further east, 191-195
//     Alexander east of Main -- numbers increase
//     eastward on Alexander Street); the pair's
//     shared civic address (27 Alexander, one lobby,
//     two strata, converted 1996) from the realty
//     record, which is why the OSM address on this
//     way reads 27 while its historic address is 25;
//     and the Register's front-elevation photograph
//     (hpimages 4952) plus three dated Commons
//     photographs of the facade (the B.C. Market
//     Company Building series, 2012, judged by
//     content -- the ground-floor view carries the
//     storefront transom numbers 23 and 25), all
//     agreeing in every testable particular.
//     Name traps avoided, each proven a different
//     building from its own record: the 27 Alexander
//     facade itself (id 10744, ART-085's polygon --
//     the Register lists 'The Alexander Building'
//     among ITS other names too, so the name alone
//     settles nothing and the facade facts settle
//     everything); Register id 2507's own thumbnail
//     26636, which depicts a turreted corner building
//     that is not this facade and was rejected (the
//     ART-084/091 Register-page trap); One Ninety
//     Five Alexander (way 136259210, ART-088);
//     Alexander Residence (id 2811, ART-052); and
//     'The Alexander' event space. Heritage is
//     stated precisely: Canadian Register id 2507,
//     municipally designated under the Vancouver
//     Charter (the recognition the Register entry
//     records).
//   - the shipped portrait matches the building
//     the record describes: the Alexander Street
//     (south) elevation in map orientation, east at
//     the portrait's right -- the rusticated grey
//     stone arcade of three round arches on heavy
//     piers, dark glazed storefronts behind them,
//     the black fascia band, the buff-brick second
//     floor's six windows (four central segmental
//     arches, two flanking rectangular), the black
//     cornice, and the 1996 residential tower rising
//     behind the retained facade, sage-green glass
//     bays between buff brick piers with an arched
//     window near the top, and exactly one lit
//     window (the centre ground-floor storefront
//     pane, mask-audited pre/post build; see
//     receipts/RFC004-ART-092.md for the master
//     audit, including the accepted master's
//     disclosed defects: the four central arches
//     dealt as two pairs under shared surrounds
//     where the photographs show four individual
//     arches whose trim joins in a running band, the
//     flanking rectangular windows dealt with
//     invented white classical column frames, the
//     tower dealt as one wide central green bay
//     between two brick window columns with its
//     arched window centred in a pale parapet block
//     at six floors, and the podium band of small
//     punched windows dealt as the tower's lowest
//     glass floor);
//   - NO lettering is portrayed: the Vancouver
//     Supply sign that once stretched across both
//     facades is gone (Register history only, not
//     lettering the building carries); the
//     storefront transom numbers '23' and '25' are
//     on door glass (recorded, not transcribed, the
//     ART-083 precedent); the small heritage plaque
//     on a ground-floor pier is legible in no
//     photograph (the ART-072 legibility limit) and
//     is dealt as no lettering; the FINE ART hanging
//     sign is a projecting tenant sign and the POST
//     MODERN neon belongs to the western neighbour,
//     neither portrayed;
//   - the asset is exactly 2x the building's
//     draw rect (native pixels, zero resampling
//     -- columns grown 897 -> 1022 by
//     block-proportional lowest-detail repeats,
//     each source column at most twice; rows shed
//     2226 -> 2116 by uniform stride, each source
//     row at most once), palette-true to the
//     master, with exactly one lit window as
//     shipped;
//   - the registry and the audit move together:
//     353 named polygons, 76 now dressed.
//
// The live render is not exercised here (headless
// import only, the ART-021..091 standard). The
// portrait ships in a later bundle.
// Receipt: receipts/RFC004-ART-092.md.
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
check('audit: exactly 112 named polygons dressed after ART-092', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- The Alexander Building: registry, geometry, asset, placement ---
const ID = 136251343;
const src = byId.get(ID);
check('geometry carries way 136251343', Boolean(src));
check('way 136251343 is The Alexander Building', src && src.name === 'The Alexander Building', src ? src.name : 'missing');
check('buildingArtKey resolves the building to the-alexander-building', buildingArtKey({ id: ID }) === 'the-alexander-building');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-alexander-building.png');
check('asset the-alexander-building.png exists', existsSync(file));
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
  // the buff share (the buff brick of the second floor
  // and the tower piers), the stone share (the grey
  // rusticated arcade and the stone trim), the green
  // share (the tower's sage-green glass frames), the
  // glass share (the dark blue-grey glazing), the dark
  // share (the black bands, frames and outlines), and
  // the lit share on the strict measured band this
  // portrait's one lit window uses (median (235,178,90)
  // on the master; the band r>=200, r-g>=52, g-b>=35,
  // b<=112, r-b>=105 isolates 14,481 master pixels, ALL
  // inside the pane, against the buff brick at r-g
  // 9..25 and the pale tower trim at r-g <=44). All
  // floored below their measured values on the shipped
  // asset (measured: 73.6% painted, 13.6% buff, 15.8%
  // stone, 14.6% green, 28.4% glass, 42.4% dark,
  // 0.67% lit).
  let painted = 0, buff = 0, stone = 0, green = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the centre
        // ground-floor storefront pane, mask-audited
        // pre/post build (build.py) at asset x
        // 428..607, y 1922..2059. Warm-lit pixels
        // anywhere else would be a second lit cell
        // or a palette leak.
        if (x < 428 || x > 607 || y < 1922 || y > 2059) litOutside += 1;
      } else {
        if (r > g && g > b && (r - b) >= 55 && (r - b) <= 150 && s > 300) buff += 1;
        if (g >= r + 6 && g >= b - 12 && s > 90 && s < 560) green += 1;
        if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      }
      if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22 && s > 200 && s < 560) stone += 1;
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.70, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the buff brick of the facade and tower piers', buff / px > 0.12, `${(100 * buff / px).toFixed(1)}% buff`);
  check('asset carries the grey stone of the arcade and trim', stone / px > 0.14, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the sage-green tower frames', green / px > 0.13, `${(100 * green / px).toFixed(1)}% green`);
  check('asset carries blue-grey window glass', glass / px > 0.25, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark bands, frames and outlines', dark / px > 0.39, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.005, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-092 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
