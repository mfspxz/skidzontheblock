// RFC-004 ART-175 — Dougall House (way 299755495), 306 Abbott Street:
// an 1890 three-storey late Victorian masonry commercial/residential
// building on the southeast corner of Abbott and West Cordova in
// Gastown, designed by R. Mackay Fripp (named in the CRHP entry
// itself — the register-named class; the way's architect tag and its
// architect:wikidata Q52385226, verified LIVE as "Robert McKay
// Fripp", write the middle name "McKay", and the Biographical
// Dictionary / Artists in Canada write "Mackay" — the spelling
// variant is disclosed on the receipt, never normalized; the
// register spelling governs). Heritage: CRHP 2804 (the way's own
// heritage:website target, read in full) — formally recognized
// 2003/01/14 under Vancouver Charter s.593 (Heritage Designation),
// listed on the Canadian Register 2005/04/01, Fed/Prov/Terr
// identifier DhRs-481, other names Winsome Rooms and Devon Rooms;
// the City heritage-sites dataset, queried LIVE (the cached pull is
// proven incomplete), holds exactly ONE record inside the way by
// point-in-polygon over the full 156-record 300 m set: id 8, 306
// ABBOTT ST, "Dougall House", evaluation B, municipal designation
// Yes, provincial No, HRA No, covenant No (Cook Block id 7's point
// proven NOT inside, as contrast); the current Vancouver Heritage
// Register policy document corroborates: "306 ABBOTT ST Dougall
// House M, HA". The name predates this fabric: Matthews' Early
// Vancouver attests a Dougall House hotel at the same corner in
// 1886-87 (the first civic banquet) — an earlier establishment of
// the same name, fenced; the standing building is the 1890 masonry
// rebuild (CRHP construction date and the way's start_date agree).
// The portrait (the Abbott elevation, the addressed front, splayed
// corner bay at the north end) is grounded in the building's own
// Commons photograph "306 Abbott Street.jpg" (SHA-1 VERIFIED
// b4099922..., WLM 2017, photographed 2017-09-12: painted pale
// grey-white brick and rusticated stone, pilasters dividing the
// bays, recessed spandrel panels between the upper floors, moulded
// brackets and string course below the open balustered rusticated
// stone parapet, storefront ground floor under a dark fascia band,
// rusticated stone piers, splayed corner entrance) + the CRHP
// page's own photograph (216x176, sha256 8aa46770... — corroborates
// the composition in an earlier, lighter storefront state; the
// current state governs) + the satellite composition (ONE whole
// building, one flat brown roof — the way's roof:colour #877976 is
// consistent; the larger brown roof immediately south is the Hotel
// Metropole, ART-172, a different building on its own way, fenced).
// The fire escape stands on the Cordova elevation — undrawn
// elevation fabric, recorded, not dealt. Signs: NO permanent name
// lettering exists in any inspectable photograph — NONE portrayed;
// tenant dressing (Army & Navy window lettering and posters, a
// round window decal, the corner door's poster) recorded, not
// transcribed; the small round medallion beside the Abbott-side
// entrance is not glyph-legible — recorded, not portrayed; no
// address numerals glyph-verified on the drawn elevation — none
// dealt. The portrait is master-a ACCEPTED CLEAN (no corrections):
// 3 storeys, 8 bays + the splayed corner bay, exactly ONE lit
// window. One build treatment, disclosed: the open balustered
// parapet is DEALT SEE-THROUGH — the pocket ring-median fill and
// this suite's leak check are scoped to BELOW the parapet base
// line (content row 49, canvas row 71); enclosed plum above the
// line is the balustrade's dealt see-through (155 components /
// 14,394 px on the asset), classified, never a leak (the ART-158
// open-deck shape). Dealt-amber on the asset: exactly 6,727 px ALL
// inside the lit field (1200,220)-(1380,550), ZERO outside;
// tight-amber core ZERO in/out — the fill is a muted gradient below
// the tight line, so the dealt band scopes the invariant (the
// ART-169 shape, disclosed). Asset 1600x1527, sha256
// bdab2f5e5de8b12002d9fd6eceb3c27a7bd84d78ef611ccfc5a488db18a3eb98,
// deterministic across two builds, saved-file enclosed-plum leak
// BELOW the parapet line ZERO under the border-mode plum
// definition (border plum measures exactly the family plum
// (89,25,91)). Census thresholds carry their measured values in
// the check names. This is the THIRD anomaly pickup: ART-172's
// completion lane found four unbuilt named polygons nearer the
// anchor than the chain's named next; the pickup order is 312 Main
// (ART-173), The Taylor (ART-174), Dougall House (this suite),
// London Hotel, then Union Bank Building. Boundary: TEST-VERIFIED;
// rides v16, not live v15.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DTES_BUILDINGS } from '../client/js/dtes-geometry.js';
import { BUILDING_ART, buildingArtKey } from '../client/js/building-art.js';
import { decodePNG } from './png_codec.mjs';

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let failures = 0;
function check(name, ok, detail = '') {
  if (ok) { console.log(`PASS ${name}`); }
  else { failures += 1; console.log(`FAIL ${name} ${detail}`); }
}

const byId = new Map(DTES_BUILDINGS.map(b => [Number(b.id), b]));
const src = byId.get(299755495);
check('way 299755495 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "Dougall House"', src && src.name === 'Dougall House', src && src.name);
const distinct = new Set(src.points.map(p => p.join(',')));
check('polygon has exactly 7 distinct nodes', distinct.size === 7, `${distinct.size}`);
check('registry maps 299755495 to dougall-house', BUILDING_ART.get(299755495) === 'dougall-house');
check('registry now holds 167 footprints', BUILDING_ART.size === 167, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 164 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 164,
  `${dressedNamed.length}/${named.length}`);
check('null example moved on: Leeson, Dickie, Gross & Co. Warehouse (136258919) is not dressed',
  buildingArtKey(byId.get(136258919)) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'dougall-house.png');
check('asset dougall-house.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-175 receipt',
  createHash('sha256').update(raw).digest('hex') === 'bdab2f5e5de8b12002d9fd6eceb3c27a7bd84d78ef611ccfc5a488db18a3eb98');
check('asset has a PNG signature',
  raw.length > 8 && raw[0] === 0x89 && raw[1] === 0x50 && raw[2] === 0x4e && raw[3] === 0x47);

const { width, height, data: pixels } = decodePNG(raw);
const xs = src.points.map(p => p[0]), ys = src.points.map(p => p[1]);
const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
function heightPx(idStr) {
  let h = 2166136261;
  for (const ch of idStr) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return 18 + (h % 5) * 8 + 8;
}
check('heightPx follows the ID-based formula (26)', heightPx('299755495') === 26, `${heightPx('299755495')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('299755495'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 26))}`);

const total = width * height;
const dist = (i, r, g, b) => Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i + 1] - g), Math.abs(pixels[i + 2] - b));
let painted = 0, pale = 0, glass = 0, nightMass = 0;
let daIn = 0, daOut = 0, taIn = 0, taOut = 0;
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
  if (dist(i, 89, 25, 91) > 12) painted += 1;
  if (r > 190 && g > 180 && b > 170 && Math.abs(r - g) < 30) pale += 1;
  if (r < 70 && g < 75 && b < 85) glass += 1;
  if (r + g + b < 300) nightMass += 1;
  const x = p % width, y = Math.floor(p / width);
  const inField = x >= 1200 && x <= 1380 && y >= 220 && y <= 550;
  if (r >= 200 && g >= 120 && g <= 190 && b <= 120 && r - b >= 110) {
    if (inField) daIn += 1; else daOut += 1;
  }
  if (r >= 225 && g >= 165 && g <= 225 && b <= 110 && r - b >= 130) {
    if (inField) taIn += 1; else taOut += 1;
  }
}
check('painted share >= 88% (measured 93.0%)', painted / total >= 0.88, `${(100 * painted / total).toFixed(1)}%`);
check('pale painted facade >= 800,000 px (measured 927,478)', pale >= 800000, `${pale}`);
check('dark glass + fascia >= 800,000 px (measured 940,880)', glass >= 800000, `${glass}`);
check('night mass (channel sum < 300) >= 50% (measured 55.8%)', nightMass / total >= 0.50, `${(100 * nightMass / total).toFixed(1)}%`);
check('dealt-amber band count in-field is exactly 6,727 px (the one lit window)', daIn === 6727, `${daIn}`);
check('dealt-amber band count outside the lit field is ZERO', daOut === 0, `${daOut}`);
check('tight-amber core in-field is ZERO (muted fill — dealt band scopes the invariant)', taIn === 0, `${taIn}`);
check('tight-amber core outside the lit field is ZERO', taOut === 0, `${taOut}`);

// enclosed-plum components, split at the parapet base line (canvas
// row 71): below the line an enclosed plum pixel is a LEAK; above
// it, plum is the balustrade's dealt see-through, classified.
const PARAPET_BASE = 71;
const plum = new Uint8Array(total);
for (let p = 0, i = 0; p < total; p += 1, i += 4) plum[p] = dist(i, 89, 25, 91) <= 12 ? 1 : 0;
const seen = new Uint8Array(total);
let leak = 0, seethrough = 0;
const stack = [];
for (let s = 0; s < total; s += 1) {
  if (!plum[s] || seen[s]) continue;
  let touches = false, size = 0, sumY = 0;
  stack.push(s); seen[s] = 1;
  while (stack.length) {
    const c = stack.pop(); size += 1;
    const cx = c % width, cy = Math.floor(c / width);
    sumY += cy;
    if (cx === 0 || cy === 0 || cx === width - 1 || cy === height - 1) touches = true;
    if (cx > 0 && plum[c - 1] && !seen[c - 1]) { seen[c - 1] = 1; stack.push(c - 1); }
    if (cx < width - 1 && plum[c + 1] && !seen[c + 1]) { seen[c + 1] = 1; stack.push(c + 1); }
    if (cy > 0 && plum[c - width] && !seen[c - width]) { seen[c - width] = 1; stack.push(c - width); }
    if (cy < height - 1 && plum[c + width] && !seen[c + width]) { seen[c + width] = 1; stack.push(c + width); }
  }
  if (!touches) {
    if (sumY / size >= PARAPET_BASE) leak += size; else seethrough += size;
  }
}
check('enclosed-plum leak BELOW the parapet base line is ZERO', leak === 0, `${leak}`);
check('dealt see-through balustrade above the parapet line >= 10,000 px (measured 14,394)', seethrough >= 10000, `${seethrough}`);

console.log(failures === 0 ? 'ART-175 OK' : `ART-175: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
