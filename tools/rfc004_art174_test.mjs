// RFC-004 ART-174 — The Taylor (way 153486642), 550 Taylor Street:
// a 2005 26-storey condominium tower (232 tower units + 19 at-grade
// town homes = 251 homes, strata BCS1559) by Hancock Bruckner Eng &
// Wright Architects (development application DE406939, City Council
// minutes 2003-05-13), developer Pinnacle International Group
// (single-source class), on a red-brick podium at the Keefer Place
// corner. The City's Chinatown Community Plan Progress Report
// (2006-11-10) documents the built project at 26 storeys; MLS-derived
// listings state 28 storeys — the City figure governs, the variance
// is disclosed on the receipt. Heritage: NO CRHP entry (verified
// against the estate's cached full Vancouver list, sha256
// d9f06814..., itself verified via the known Lipsett Building entry
// idm 2525; the list's "Taylor Building" 310 Water Street idm 2549
// and "Taylor Manor" 951 Boundary Road idm 10959 are NAME-COLLISIONS,
// fenced); the City heritage-sites dataset, queried LIVE (the cached
// pull is proven incomplete), holds exactly ONE record inside the way
// by point-in-polygon: id 1519 at 598 TAYLOR ST — the site's own CD-1
// address (CD-1 (379) By-law 7853: "598 Taylor Street (formerly 599
// Carrall Street)"; Council 2004: "598 Taylor (now 550 Taylor
// Street)") — name N/A, evaluation N/A, municipal designation Yes,
// every other designation field No. The record is carried at exactly
// what it says: it attaches to the SITE; the 2005 tower is not
// thereby a designated heritage building, and the record is not
// flattened away. The portrait is grounded in the building's own
// rental-page hero photograph (street level: pale concrete frame,
// floor-to-ceiling glass bays, a full-height dark-glass bay at the
// left edge, two stacks of projecting pale balconies, red-brick
// podium of 3 window rows over a storefront ground floor, flat
// parapet with a dark cap) + the satellite composition (ONE complex:
// tower at the north end, podium/courtyard and town homes extending
// south). Wikimedia Commons holds NO photograph of the building
// (geosearch 500 m: 50 files, none of it; title searches: none) —
// hunt limit disclosed. Signs: no glyph-legible permanent lettering
// exists in any inspectable photograph (the podium's entrance
// monolith is not glyph-legible at the hero photograph's resolution)
// — NONE portrayed, none invented. The portrait is master-c with
// THREE disclosed corrections: (1) FLOOR-UNIT DELETION (ART-169/172
// class), full-width — the master dealt the tower at 29 window bands
// (projection-measured); three complete DARK floor units (bands 8, 14
// and 20 with their spandrels, master rows [453,500), [743,790),
// [1029,1077)) deleted; each slab held ZERO dealt-amber (asserted in
// the build) and is pure plum sky in the podium columns (>99%
// asserted), so no step opens at the junction; the tower then deals
// exactly 26 window bands. (2) COLUMN PLAN (ART-097/173 class): the
// tower's plain pale pier slice (columns [198,214), 978 dark px in
// 1050 rows, crossed only by thin horizontal slab lines) inserted x7
// (+112) and the podium's brick pier slice (columns [869,883), 100%
// brick across the window rows) inserted x6 (+84) -> content 1614 px
// wide, growth x 1.961. (3) ROW PLAN (ART-173 compensation class),
// column-scoped at the measured split (master x 762; podium columns
// are pure sky above the podium roof, fraction 1.000): +541 rows on
// BOTH column groups (net +399 over the master after the deletion) —
// tower side distributed proportionally over the parapet header and
// the spandrel gaps between the 26 bands (no zone holds dealt-amber,
// asserted; the lit band is a band, not a zone), podium side in the
// pure-plum sky zone only, podium fabric untouched; both groups end
// at the same height, bases aligned (asserted in the build).
// Dealt-amber identical before/after all corrections (210 px in the
// master, 9 px tight-amber core; on the asset exactly 840 dealt / 36
// tight, ALL inside the lit field (1100,180)-(1320,380), ZERO
// outside — the fill is a muted gradient; the tight-amber core is
// small but present, and the dealt band scopes the invariant, the
// ART-169 shape, disclosed). Asset 3165x3777, sha256
// f04a373b418188ebc2f0b1e6d0fdcc7872425f4e025b8422dacb12d5e5abdc6d,
// deterministic across two builds, saved-file leak ZERO under the
// border-mode plum definition (border plum measures exactly the
// family plum (89,25,91)). Census thresholds carry their measured
// values in the check names; the night-mass figure is plum-dominated
// (the sum<300 definition counts the plum sky field over the long
// low podium) and is set at >=65% against a measured 73.4% as a
// wrong-asset guard, stated here so the number is not misread as
// fabric. This is the SECOND anomaly pickup: ART-172's completion
// lane found four unbuilt named polygons nearer the anchor than the
// chain's named next; the pickup order is 312 Main (ART-173), The
// Taylor (this suite), Dougall House, London Hotel, then Union Bank
// Building. Boundary: TEST-VERIFIED; rides v16, not live v15.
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
const src = byId.get(153486642);
check('way 153486642 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "The Taylor"', src && src.name === 'The Taylor', src && src.name);
const distinct = new Set(src.points.map(p => p.join(',')));
check('polygon has exactly 15 distinct nodes', distinct.size === 15, `${distinct.size}`);
check('registry maps 153486642 to the-taylor', BUILDING_ART.get(153486642) === 'the-taylor');
check('registry now holds 167 footprints', BUILDING_ART.size === 167, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 164 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 164,
  `${dressedNamed.length}/${named.length}`);
check('null example moved on: Leeson, Dickie, Gross & Co. Warehouse (136258919) is not dressed',
  buildingArtKey(byId.get(136258919)) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'the-taylor.png');
check('asset the-taylor.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-174 receipt',
  createHash('sha256').update(raw).digest('hex') === 'f04a373b418188ebc2f0b1e6d0fdcc7872425f4e025b8422dacb12d5e5abdc6d');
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
check('heightPx follows the ID-based formula (26)', heightPx('153486642') === 26, `${heightPx('153486642')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('153486642'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 26))}`);

const total = width * height;
const dist = (i, r, g, b) => Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i + 1] - g), Math.abs(pixels[i + 2] - b));
let painted = 0, stone = 0, glass = 0, brick = 0, nightMass = 0;
let daIn = 0, daOut = 0, taIn = 0, taOut = 0;
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
  if (dist(i, 89, 25, 91) > 12) painted += 1;
  if (r > 190 && g > 180 && b > 170 && Math.abs(r - g) < 30) stone += 1;
  if (r < 70 && g < 75 && b < 85) glass += 1;
  if (r >= 110 && r <= 210 && g >= 40 && g <= 130 && b >= 30 && b <= 120 && r - g >= 35 && r - b >= 15) brick += 1;
  if (r + g + b < 300) nightMass += 1;
  const x = p % width, y = Math.floor(p / width);
  const inField = x >= 1100 && x <= 1320 && y >= 180 && y <= 380;
  if (r >= 200 && g >= 120 && g <= 190 && b <= 120 && r - b >= 110) {
    if (inField) daIn += 1; else daOut += 1;
  }
  if (r >= 225 && g >= 165 && g <= 225 && b <= 110 && r - b >= 130) {
    if (inField) taIn += 1; else taOut += 1;
  }
}
check('painted share >= 45% (measured 52.7%)', painted / total >= 0.45, `${(100 * painted / total).toFixed(1)}%`);
check('pale concrete frame >= 2,100,000 px (measured 2,719,890)', stone >= 2100000, `${stone}`);
check('dark glass >= 2,000,000 px (measured 2,552,658)', glass >= 2000000, `${glass}`);
check('red-brick podium >= 400,000 px (measured 533,626)', brick >= 400000, `${brick}`);
check('night mass (channel sum < 300) >= 65% (measured 73.4%; plum-dominated, see header)', nightMass / total >= 0.65, `${(100 * nightMass / total).toFixed(1)}%`);
check('dealt-amber band count in-field is exactly 840 px (the one lit window)', daIn === 840, `${daIn}`);
check('dealt-amber band count outside the lit field is ZERO', daOut === 0, `${daOut}`);
check('tight-amber core in-field is exactly 36 px (muted fill — dealt band scopes the invariant)', taIn === 36, `${taIn}`);
check('tight-amber core outside the lit field is ZERO', taOut === 0, `${taOut}`);

// enclosed-plum leak: plum components that do not touch the canvas edge
const plum = new Uint8Array(total);
for (let p = 0, i = 0; p < total; p += 1, i += 4) plum[p] = dist(i, 89, 25, 91) <= 12 ? 1 : 0;
const seen = new Uint8Array(total);
let leak = 0;
const stack = [];
for (let s = 0; s < total; s += 1) {
  if (!plum[s] || seen[s]) continue;
  let touches = false, size = 0;
  stack.push(s); seen[s] = 1;
  while (stack.length) {
    const c = stack.pop(); size += 1;
    const cx = c % width, cy = Math.floor(c / width);
    if (cx === 0 || cy === 0 || cx === width - 1 || cy === height - 1) touches = true;
    if (cx > 0 && plum[c - 1] && !seen[c - 1]) { seen[c - 1] = 1; stack.push(c - 1); }
    if (cx < width - 1 && plum[c + 1] && !seen[c + 1]) { seen[c + 1] = 1; stack.push(c + 1); }
    if (cy > 0 && plum[c - width] && !seen[c - width]) { seen[c - width] = 1; stack.push(c - width); }
    if (cy < height - 1 && plum[c + width] && !seen[c + width]) { seen[c + width] = 1; stack.push(c + width); }
  }
  if (!touches) leak += size;
}
check('enclosed-plum leak is ZERO', leak === 0, `${leak}`);

console.log(failures === 0 ? 'ART-174 OK' : `ART-174: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
