// RFC-004 ART-095 -- Merchants Bank, 1 West Hastings
// Street (OSM way 299753768): bespoke building art
// beyond WO-4's named eight. The slice's seventy-fifth
// entry: the audit below recomputes the dressed count
// from the shipped geometry (79 named polygons).
//
// THE ORDERING FLAG, SETTLED FROM EVIDENCE FIRST (the
// ART-094 receipt flagged it, unresolved): the chain
// runs nearest-first, and this polygon stands at
// 275.0 m -- nearer than Bodega Studios (276.3 m) --
// yet the chain passed it over with no recorded reason
// (ART-021's receipt had listed it ahead of the Chinese
// Cultural Centre - East Wing). The geometry settles
// it: way 299753768 is a distinct named polygon, the
// ONLY 'Merchants Bank' name in the shipped geometry,
// absent from BUILDING_ART before this advance, and
// overlapping no dressed way; its nearest neighbours
// are distinct named buildings (North Star Hotel, way
// 299753771; Beacon Hotel, way 299753772). It is NOT a
// duplicate and NOT the same structure as a neighbour
// under a second polygon. It is a genuine unbuilt
// building, and it is dressed here; the null example
// now moves to Bodega Studios, which follows in the
// chain's order.
//
// Identity, proven before any master was trusted (the
// ART-021..094 discipline): the geometry's way
// 299753768 carries the name 'Merchants Bank'; bounds
// 759.97 x 657.60 px, centre (153826.1, 137960.9). The
// live OSM way (fetched on the hunt, saved in the lane
// scratch) gives 1 West Hastings Street,
// building:levels 3, building:material stone,
// building:architecture Beaux Arts, start_date 1913 and
// a heritage:website link to Canadian Register id
// 1518, at lat 49.28168..49.28186, lon
// -123.10492..-123.10459. Register id 1518 was read in
// full: Merchants Bank, formally recognized
// 2003/01/14, other name Bank of Montreal (the
// Montreal-based Merchants Bank of Canada, which first
// established Vancouver offices in 1906 at 337 Carrall
// Street, merged into the Bank of Montreal in 1922);
// built 1913 to the design of Somervell & Putnam in the
// 'temple bank' style -- an imposing three-storey stone
// Beaux Arts (Neoclassical Revival) commercial
// structure on the north side of West Hastings at the
// corner of Carrall, its facade angled to accommodate
// the CPR spur line to False Creek (removed 1931; the
// land is now Pioneer Place, also called Pioneer
// Square or Pigeon Park). Character-defining elements:
// semi-triangular plan with five bays along the Carrall
// Street facade, one bay on Hastings Street and a
// curving corner entranceway where the two meet; eight
// near-Corinthian pilasters rising from the street to a
// festooned frieze and an elegant cornice; granite
// base, carved sandstone, carved metal spandrels,
// moulded cast iron window frames, ornamental cast iron
// lamp standards between the window recesses on the
// Carrall facade. The steel frame was built to carry
// four to seven more floors, never added. NAME TRAPS
// AVOIDED: the Merchants Bank's own first Vancouver
// office at 337 Carrall Street (1906) is a different,
// earlier premises, not this building; the City's
// heritage register also lists this building under 369
// Carrall Street, the same building by its Carrall
// address, not a second bank.
//
// THE PHOTOGRAPH: the facade grounds in the period
// photograph 'Merchants Bank of Canada, Vancouver.png'
// (Wikimedia Commons, 2098x1766, sha256 b5ea505e...;
// from Construction: A Journal for the Architectural,
// Engineering and Contracting Interests of Canada,
// April 1918, the architects Somervell & Putnam's own
// journal plate). Judged against the proof, it agrees
// in every testable particular: three storeys; the
// five-bay Carrall face with paired upper windows and
// carved spandrel panels; the tall ground-floor windows
// between pilasters with the cast-iron lamp standards;
// the festooned frieze and cornice; and the carved name
// frieze THE MERCHANTS BANK OF CANADA across the
// corner/Hastings face. REJECTED ON THE HUNT: the
// Register page's own oblique image (hpimages 47428)
// depicts a TALL multi-storey building, not this
// three-storey bank -- the Register carousel mixes
// other places' photographs, the ART-091/092 trap; and
// the Commons photograph 'Pigeon park savings Bank
// Vancouver.jpeg' (2014) depicts the Pigeon Park
// Savings blade sign on a modern brick building and the
// Sake Food Corner across Hastings -- not this
// building, and nothing of either is drawn here.
//
// ELEVATION DRAWN: the Carrall Street (angled,
// park-facing) elevation, the five-bay facade that
// fronts Pioneer Place along the footprint's long
// diagonal edge, in map orientation: its Hastings
// (southwest) end stands at the portrait's LEFT and its
// Cordova (northeast) end at the RIGHT.
//
// SIGN AUDIT: NO lettering is portrayed. The drawn
// Carrall elevation's frieze carries festoons only, in
// the photograph as in the portrait. The building's one
// permanent name lettering -- the carved frieze THE
// MERCHANTS BANK OF CANADA over the corner entry --
// stands on the curving corner/Hastings face, which is
// NOT the drawn elevation: it is recorded here, not
// transcribed (the ART-080/088 precedent for lettering
// on an undrawn face). No other lettering exists on the
// drawn face; nothing is invented.
//
// THREE masters were generated and audited against the
// photograph. Master C was ACCEPTED (1344x1792, sha256
// 72265a27...): five bays, full-height pilasters, the
// tall ground floor with five tall windows, carved
// panels above them and lamp standards between, the
// festooned frieze and dentilled cornice, exactly one
// lit window (the fifth bay's lower tall pair, both
// sashes lit, isolated on the strict measured band
// below). Master A was REJECTED: its middle section
// stacks two window rows inside doubled ornate bands,
// the massing reading as four storeys against the
// documented three. Master B was REJECTED: seven bays
// against the documented five, and two lit window
// units against the family's one.
//
// DISCLOSED BAND DELETION (the family's massing
// remedy): master C itself deals THREE upper window
// rows -- a short pair row under the capitals, an
// ornate spandrel band, then two tall pair rows --
// against the documented two upper floors. The build
// deletes the short row and the spandrel band beneath
// it (master rows 344..543), leaving the two tall rows
// as the second and third floors under the festooned
// frieze; no pixel is moved or recoloured, and the
// pilaster shafts are vertically uniform across the
// cut. Further disclosed master-C defects (no
// correction applied): the window grids are dealt with
// muntin bars against the photograph's plain paired
// sash; pilaster capitals recur at the ground-floor
// head; the ground floor's carved panels are dealt as
// framed plaques.
//
// Exactly one lit window ships: the fifth bay's
// second-floor pair, both sashes lit. The lit unit is
// isolated on its strict measured band (the band
// r>=200, r-g>=52, g-b>=35, b<=112, r-b>=105 isolates
// 10,782 pixels on the band-deleted content, ALL inside
// the pair's glass at content x 969..1077, y 561..751)
// and asserted pre/post build by exact mask equality
// through the index maps (build.py).
//
// Mapping: native pixels only, zero resampling -- the
// master's content box (1188x1592 by the
// painted-fraction rule at channel-sum > 110: the
// master's near-black plum background sums 61..64, so
// the threshold sits above the background and below the
// stone) is band-deleted to 1188x1392, then GROWN on
// columns 1188 -> 1520 by block-proportional repeat of
// the lowest-detail lines within eight blocks (every
// source column at most twice) and SHED on rows
// 1392 -> 1367 by dropping the lowest-detail rows
// block-proportionally (every source row at most once;
// no lit row is a drop candidate). The asset is
// 1520x1367 (2x the draw rect: bounds 759.97 x 657.60
// px plus heightPx 26). Asset sha256 eecefb6b...
// (1,462,587 bytes), installed by the chunked-append
// writer with readback hash verify.
//
// 275.0 m from the Main & Hastings anchor, the slice's
// seventy-fifth unbuilt entry; the next nearest
// unbuilt named building in the chain's order is
// Bodega Studios (way 136251330) at 276.3 m. (312 Main
// remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-095', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Merchants Bank: registry, geometry, asset, placement ---
const ID = 299753768;
const src = byId.get(ID);
check('geometry carries way 299753768', Boolean(src));
check('way 299753768 is Merchants Bank', src && src.name === 'Merchants Bank', src ? src.name : 'missing');
check('buildingArtKey resolves the building to merchants-bank', buildingArtKey({ id: ID }) === 'merchants-bank');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'merchants-bank.png');
check('asset merchants-bank.png exists', existsSync(file));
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
  // the stone share (the pale carved sandstone and
  // granite of the temple-bank facade), the pale share
  // (the lightest stone of the pilasters, frieze and
  // cornice), the glass share (the dark blue-grey
  // glazing), the dark share (the carved spandrel
  // bands, frames and outlines) and the lit share on
  // the strict measured band this portrait's one lit
  // window uses (the band r>=200, r-g>=52, g-b>=35,
  // b<=112, r-b>=105 isolates 10,782 pixels on the
  // band-deleted master content, ALL inside the lit
  // pair's glass). All floored below their measured
  // values on the shipped asset (measured: 88.9%
  // painted, 61.0% stone, 23.7% pale, 32.7% glass,
  // 25.2% dark, 0.52% lit).
  let painted = 0, stone = 0, pale = 0, glass = 0, dark = 0, lit = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const s = r + g + b;
      if (s > 60) painted += 1;
      const isLit = r >= 200 && (r - g) >= 52 && (g - b) >= 35 && b <= 112 && (r - b) >= 105;
      if (isLit) {
        lit += 1;
        // The one lit window as shipped: the fifth
        // bay's second-floor pair, mask-audited pre/post
        // build (build.py) at asset x 1256..1368,
        // y 548..738. Warm-lit pixels anywhere else
        // would be a second lit cell or a palette leak.
        if (x < 1240 || x > 1385 || y < 530 || y > 755) litOutside += 1;
      } else {
        if (Math.abs(r - g) <= 22 && Math.abs(g - b) <= 22 && s > 200 && s < 700) stone += 1;
        if (r > 150 && g > 150 && b > 140 && s >= 500) pale += 1;
        if (b >= g && g >= r && s > 80 && s < 720) glass += 1;
      }
      if (s < 150) dark += 1;
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.80, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the pale carved stone of the facade', stone / px > 0.50, `${(100 * stone / px).toFixed(1)}% stone`);
  check('asset carries the lightest stone of pilasters and frieze', pale / px > 0.15, `${(100 * pale / px).toFixed(1)}% pale`);
  check('asset carries blue-grey window glass', glass / px > 0.25, `${(100 * glass / px).toFixed(1)}% glass`);
  check('asset carries the dark spandrels, frames and outlines', dark / px > 0.18, `${(100 * dark / px).toFixed(1)}% dark`);
  check('asset carries the lit window', lit / px > 0.003, `${(100 * lit / px).toFixed(2)}% lit`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-095 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
