// RFC-004 ART-112 — Cecilia House, 315 Powell
// Street, Vancouver: OSM way 297830100.
//
// IDENTITY, proven against the way's own evidence
// before any master was trusted: the geometry's
// way 297830100 carries the name 'Cecilia House';
// bounds 280.24 x 962.52 px, bounds centre
// (171201.3, 132272.4). The live OSM way (fetched
// on the hunt, saved in the lane scratch):
// addr:housenumber 315, addr:street Powell Street,
// building=apartments, building:levels 3,
// amenity=social_facility,
// social_facility=assisted_living,
// social_facility:for=mental_health, operator
// 'The Bloom Group'; nodes lat 49.28323..49.28350,
// lon -123.09733..-123.09721 — a roughly 8.75 m x
// 30 m rectangle on the NORTH side of Powell, the
// first building east of Gore on that side, its
// east face flush against Powell Place (329
// Powell, way 297830101).
//
// THE WAY IS ONE BUILDING: the Bloom Group's
// Cecelia House — THE SPELLING IS A DISCLOSED
// VARIANT, NEVER NORMALIZED: the operator spells
// it 'Cecelia House' (its own site, BC 211, its
// annual report, and the building's own entrance
// sign), while OSM and the shipped geometry spell
// it 'Cecilia House' (the geometry's name is what
// this registry and suite use; the SIGN in the
// portrait carries the operator's spelling,
// portrayed from the photograph). Semi-independent
// mental-health housing with an on-site LPN,
// paired with Santiago Lodge (333 Powell, way
// 297830102): 33 residents across both sites,
// Cecelia House holding 8 units (Bloom Group
// 2019-20 annual report), referrals via VCH Mental
// Health Housing Services. NO neighbouring way
// carries part of this institution beyond the
// pairing (Santiago Lodge is its own building,
// undressed; Rice World ART-109 and the Lion
// Hotel ART-106 nearby are different buildings).
//
// HERITAGE NEGATIVES, disclosed plainly: NO CRHP
// entry exists for 315 Powell (register searches
// returned other Powell addresses only), and NO
// entry for 315 Powell stands in the Powell Street
// (Japantown) Historical and Cultural Review —
// verified by reading the Review's entries around
// the address (47 = 314 Powell Fuji Chop Suey
// 1931; 48 = 316 Powell Lion Hotel 1912; 49 = 324
// Powell Burrard Rooms 1911; 50 = 326 Powell King
// Rooms; the string '315 Powell' does not occur
// in the Review). No architect is named in any
// source found; the only storey count anywhere is
// OSM's levels 3. The site's earlier life, from
// the directories (hcmc.uvic.ca) and the Landscapes
// of Injustice archive: 1930 Wrigley's lists 315
// Powell as the Shikishima Fish & Meat Market; the
// 1942/1943/1949 directories list it 'Vacant'; the
// Omoto family's home address was 315 Powell
// Street (Chiyo Omoto, custodian file 7258;
// Kiyoshi Omoto, 7442 — forcibly uprooted and
// exiled to Japan on 17 June 1946).
//
// PHOTOGRAPHIC EVIDENCE: NO full-elevation
// photograph of this building exists after an
// exhausted hunt (Wikimedia Commons geosearch
// within 300 m: ZERO files; the City Archives are
// Cloudflare-gated for this lane, the ART-109
// pattern — nothing is grounded in them; two image
// searches returned only OTHER Powell Street
// buildings: 300, 1357, 120, 50, 34, 28 Powell).
// The ONE photograph is the operator's own
// entrance photograph (the Bloom Group's Cecelia
// House header image, 1440x784, sha256
// 22073aad...), judged on a single sequential
// read: peach salmon-pink stucco; a wall sign over
// the door — turquoise upper band with white bold
// 'Cecelia House', white lower band with an orange
// ring logo and 'THE BLOOM GROUP'; vertical black
// numerals '3 1 5' on the pier LEFT of a brown
// door with a mesh-reinforced glass pane; black
// branch-pattern gates flanking the recessed
// alcove; a white soffit band above the entrance;
// a white-framed multi-pane horizontal window band
// at ground level to the left; one teal-framed
// window glimpsed at the top-left. The portrait is
// the ART-077/109 pattern: documented facts plus
// dealt features labelled judgement.
//
// ELEVATION DRAWN: the POWELL (south, address)
// elevation, west end at the portrait's LEFT:
// three storeys of peach stucco under a white
// fascia band; two teal-framed windows per upper
// floor (dealt — only one teal frame is
// photographed; the count is judgement); the
// ground floor with the pale multi-pane window
// band at the left, the recessed entrance with
// branch-pattern gates and the brown mesh-pane
// door, and the sign over the door.
//
// SIGN AUDIT: the wall sign IS portrayed, verified
// glyph-by-glyph on native crops of the master AND
// of the finished asset: 'Cecelia House' (the
// operator's spelling, as photographed) in white
// on the turquoise band; the orange ring logo and
// 'THE BLOOM GROUP' in black on the white band.
// The vertical '315' address numerals are
// portrayed (permanent fabric, photograph-legible)
// — DEALT DEFECT, disclosed: the master deals the
// stack on the pier RIGHT of the door; the
// photograph places it LEFT of the door (an edit
// moving it left was generated and REJECTED: the
// moved numerals overlapped the gate and door).
// No other lettering exists on this elevation.
//
// MASTERS (three generations, audited
// SEQUENTIALLY, the ART-105 hazard rule):
// master-a (1120x2240, sha256 aef580d7...)
// ACCEPTED: three storeys, peach stucco, white
// fascia, teal-framed windows two per upper floor,
// exactly ONE lit window (third floor right, pale
// amber core (253,184,105)), the sign glyph-
// perfect, the ground-floor band pale as
// photographed, branch gates, brown mesh door;
// dealt defects as above plus the ground floor
// dealt slightly wider than the upper floors where
// the photograph's plane is uniform. master-a2
// (19a975be...: the numeral-move edit) REJECTED —
// numerals over gate and door. master-b
// (bdb2cf8b...) REJECTED: the sign's initial 'C'
// malformed, the ground band dealt dark against
// the photograph's pale panes, heavy stucco
// dither.
//
// THE BUILD (native pixels only, zero resampling;
// scratch build.py): the content box (803x1831) is
// carried to the asset 560x2009 (2x the draw rect:
// bounds 280.24 x 962.52 px plus heightPx 42) by
// (1) a COLUMN DROP PLAN (the ART-046 precedent):
// 243 columns dropped — the lowest-detail
// unprotected columns first; every column touching
// a sign glyph's stroke core (> 20 ink px in the
// sign stack), the numeral stack, or the lit
// window is protected and kept exactly once; the
// plain free columns (188) do not cover the drop,
// so the last 55 dropped columns are sign-ink EDGE
// columns (<= 20 ink px: a slice through a glyph's
// edge curve, never a stroke core), dropping 613
// of 27,902 sign-ink px (2.2%); the shipped sign
// is glyph-audited on the finished asset (above).
// (2) a ROW REPEAT PLAN: 178 lowest-detail
// unprotected rows repeated once (every source row
// used at most twice); sign rows, numeral rows and
// lit rows protected at repeat exactly 1 (the
// ART-046 protection rule).
//
// THE LIT WINDOW: exactly one lit window ships —
// the third-floor right window, pale amber. The
// tight box on its measured core fill (r >= 228,
// g 180-225, b 90-150, g-b >= 75) isolates exactly
// 6,356 px on the content with ZERO strays (the
// sign ring's orange sits at r~203; the sign band's
// pale anti-aliasing fails g-b >= 75; the peach
// stucco fails g <= 225) and is asserted pre/post
// build by exact mask equality through both plans
// (asset x 335..391, y 356..468).
//
// Mapping: content 803x1831 -> asset 560x2009 by
// the drop/repeat plans above (columns 0.698x by
// deletion, rows 1.097x by repeat; every kept
// source line used at most twice, native pixels
// only). Asset sha256 93c85659... (299,638 bytes),
// installed by the chunked-append writer with
// readback hash verify.
//
// 308.8 m from the Main & Hastings anchor, the
// slice's ninety-second unbuilt entry; the next
// nearest unbuilt named building in the chain's
// order is Burns Block (way 264402765) at 312.0 m.
// (312 Main remains excluded under WO-9.)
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
check('audit: exactly 112 named polygons dressed after ART-112', dressedNamed.length === 112,
  dressedNamed.map((b) => b.name).join(' · '));

// --- Cecilia House: registry, geometry, asset, placement ---
const ID = 297830100;
const src = byId.get(ID);
check('geometry carries way 297830100', Boolean(src));
check('way 297830100 is Cecilia House', src && src.name === 'Cecilia House', src ? src.name : 'missing');
check('buildingArtKey resolves the building to cecilia-house', buildingArtKey({ id: ID }) === 'cecilia-house');
check('buildingArtKey stays null for the next unbuilt slice entry (Dr. Sun Yat Sen Classical Chinese Garden Gift Shop)',
  buildingArtKey({ id: 298855112 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'cecilia-house.png');
check('asset cecilia-house.png exists', existsSync(file));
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
  // precedent): the painted share rides against this
  // asset's own corner-median plum (60/14/50); the
  // stucco share is the peach salmon-pink wall (r>200,
  // g 110-200, b 80-185, r-b>55); the turquoise share
  // is the sign band plus the teal window frames
  // (r<120, g>105, b>105, b>r); the window glass share
  // is the dark blue-grey panes (b>=r, max<125, low
  // saturation); the sign-white share is the fascia
  // and the sign's white band (r,g,b all > 235). All
  // floored below their measured values on the
  // shipped asset (measured: 92.4% painted, 41.0%
  // stucco, 11.0% turquoise, 12.7% window glass,
  // 10.1% sign white). The lit checks use the tight
  // box calibrated to this window's measured core
  // fill (see the header): litInside counts the box
  // inside the shipped window's padded bbox;
  // litOutside counts it anywhere else in the asset
  // and must be zero.
  let painted = 0, stucco = 0, turq = 0, glass = 0, swhite = 0;
  let litInside = 0, litOutside = 0;
  for (let y = 0; y < img.height; y += 1) {
    for (let x = 0; x < img.width; x += 1) {
      const i = (y * img.width + x) * 4;
      const r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (Math.abs(r - 60) + Math.abs(g - 14) + Math.abs(b - 50) > 45) painted += 1;
      if (r > 200 && g > 110 && g < 200 && b > 80 && b < 185 && (r - b) > 55) stucco += 1;
      if (r < 120 && g > 105 && b > 105 && b > r) turq += 1;
      if (b >= r && mx < 125 && (mx - mn) < 70) glass += 1;
      if (r > 235 && g > 235 && b > 235) swhite += 1;
      const isLit = r >= 228 && g >= 180 && g <= 225 && b >= 90 && b <= 150 && (g - b) >= 75;
      if (isLit) {
        if (x >= 319 && x <= 407 && y >= 340 && y <= 484) litInside += 1;
        else litOutside += 1;
      }
    }
  }
  const px = img.width * img.height;
  check('asset is a painted building, not a surround frame', painted / px > 0.85, `${(100 * painted / px).toFixed(1)}% painted`);
  check('asset carries the peach salmon-pink stucco', stucco / px > 0.30, `${(100 * stucco / px).toFixed(1)}% stucco`);
  check('asset carries the turquoise sign band and teal window frames', turq / px > 0.07, `${(100 * turq / px).toFixed(1)}% turquoise`);
  check('asset carries the dark window glass', glass / px > 0.08, `${(100 * glass / px).toFixed(1)}% window glass`);
  check('asset carries the white fascia and sign band', swhite / px > 0.06, `${(100 * swhite / px).toFixed(1)}% sign white`);
  check('asset carries the one lit window', litInside > 0, `${litInside} lit px in the window`);
  check('lit pixels appear only inside the one lit window', litOutside === 0, `${litOutside} outside`);
}

console.log(`\nRFC004 ART-112 ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
