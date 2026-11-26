// RFC-004 ART-197 — Gastown Hotel (way 136570540).
//
// The way: 10 raw points, 9 distinct nodes; bounds
// 675.67 x 1438.40 game px; distinct-node centroid
// (148687.34, 131044.48); 473.9 m from the Main x Hastings
// anchor (162586, 137111) at 32 px/m; polygon area 457.9 m2.
// The 181st named polygon dressed. Stored name exactly
// "Gastown Hotel" — the building's own operating name (OSM
// way v9 and the operator's own site, Community Builders,
// both carry it). The building's register name is Thompson
// Rooming House, carried beside, never substituted; the
// register's other name is Butler Hotel. Built 1912/13 for
// Dr. Alfred Thompson, architects Sharp and Thompson,
// designed as an identical twin of the adjacent Des Brisay
// Block (way 136570551, west). Address variance disclosed,
// never settled: 110 Water St (register, dataset, BC Gov)
// vs OSM's 112 Water St — the "112" is a photographed
// storefront unit numeral, dressing. Storey variance: seven
// storeys per CRHP + conservation plan + the photographed
// facade vs OSM building:levels=8, a mapper tag. 95 units
// (OSM flats=95 and the BC Gov reopening release agree).
// SRO Renewal Initiative: 17-month renovation, officially
// reopened 2015-02-27; provincially owned (BC Housing);
// operated by Community Builders.
//
// Heritage — DESIGNATED, at its true level, leg by leg.
// City dataset RUN LIVE (2,495 records / 2,495 unique ids;
// affine fit from the way's own OSM nodes, max residual
// 0.0263 px): exactly ONE record inside the way — id 2393,
// "Thompson Rooming House", 110 WATER ST, evaluationgroup
// C, municipaldesignationm = Yes, every other designation
// flag No, HRA No, status Active. Designation instrument
// (conservation plan s.2.1, McGinn Engineering &
// Preservation Ltd., read in full): municipally designated
// under Heritage By-law No. 4837, dated 12.17.1974. GHAPC
// minutes (2013-02-20): "110 Water St. – Gastown Hotel –
// C (VHR), M" — the City's coding agrees. CRHP 2533:
// Thompson Rooming House, Formally Recognized 2003/01/14,
// Listed 2005/03/10, construction 1912-1913, source City of
// Vancouver Heritage Planning Street Files; the building
// also sits inside the Gastown Historic District National
// Historic Site of Canada — district-level coverage, stated
// as such. VHF: no individually readable Site Finder page
// for 110 Water St surfaced — a stated hunt limit, not a
// negative. Neighbours fenced: dataset id 2396 Des Brisay
// Block 3.8 m OUTSIDE at the west edge; ids 2394/2395 across
// the street; the white-painted sliver at frame-right in the
// photographs is the Des Brisay twin's edge — orientation
// proven from the dataset points against the way's bounds,
// frame-right = WEST. The rear (lane) elevation is common
// red brick with a fire escape — undrawn, fenced.
//
// Character-defining elements (CRHP SoS + plan s.1.4):
// seven-storey height, flat roof, rectangular plan; tan
// (buff) brick front, common red brick sides/rear; regular
// grid fenestration; stepped brick parapet; sheet metal
// cornices below third floor windows, between sixth and
// seventh floors, and at parapet level; sheet-metal-covered
// pilasters dividing the facade into three bays; side entry
// with granite threshold and mosaic tile floor; early neon
// sign.
//
// Signs: the early neon sign is register-listed fabric but
// is not visible in any inspectable current photograph and
// its form cannot be glyph-verified (the 1973 Archives sign
// frame CVA 1095-08019 is access-gated from this lane, HTTP
// 403 after an empty first fetch — noted, not inspected,
// grounds nothing) — RECORDED, NOT PORTRAYED, no sign panel
// dealt (the ART-196 shape). The painted entry-transom glass
// "HOTEL / GASTOWN / 110" is glyph-verified letter-by-letter
// from the register photograph 02 — transom glass, RECORDED,
// NOT TRANSCRIBED (the ART-083 rule). The gold "112"
// storefront numeral is commercial-unit dressing, recorded,
// not portrayed. No other permanent lettering exists on the
// drawn elevation in any source read; the portrait carries
// NO text.
//
// Photographs (Commons, SHA-1 verified, judged sequentially
// with PIL crops): frame 01 (the CRHP row's own image,
// captioned "Front elevation") and frame 03 (the straightest
// full facade) ground the drawn Water Street elevation:
// base of two levels (photographed dark-painted in 2012; the
// 2013-15 renovation restored the facade's heritage
// appearance under the conservation plan), cornice line
// between the 2nd and 3rd floors, four shaft rows of wide
// three-bay windows (floors 3-6), cornice between the 6th
// and 7th floors, attic row, stepped parapet; the recessed
// side entry sits at the WEST end of the frontage. Frame 02
// is the entry transom close-up; frame 3 (rear) is fenced.
//
// Portrait: master-a of four generated (4 calls, 4 landed,
// 0 failures), ACCEPTED CLEAN — buff brick, three bays, five
// window rows above the dark two-level base, green-patina
// cornice lines, stepped parapet, exactly one lit sash (the
// centre sash of the centre-bay window on the middle shaft
// row), no text. Master-b REJECTED (two lit windows, one-
// level base), master-c REJECTED (four shaft rows, diffuse
// glow), master-d REJECTED (two lit windows, one-level
// base). NO corrections. Build: MASK-BASED against the
// master's own plum (88,50,82) at sum-dist >40 (content bbox
// stable x 90..1027, y 102..2131 at thresholds 30/40/50/60),
// background set to family plum exactly; content 938x2030
// scaled 1.4403 (per-line growth 1.440 x / 1.440 y, within
// the <=2x bound) to 1351x2924, placed at (0, 2) on the
// 1351x2929 canvas — a near-full-bleed fit (canvas and
// content aspect both ~0.46). Pockets 227 components /
// 633 px ring-median restored. Census on the shipped asset:
// painted 93.5%, pale mass 1,131,469 px, dark glass
// 2,516,696 px. The lit invariant is FIELD-scoped to the
// lit sash (x 600..735, y 1049..1326; the sash's two amber
// components, 8,525 + 9,189 px, are split by its own
// transom bar): dealt-amber 18,474 in / 5,246 out as
// buff-brick shading speckle whose largest component is
// 40 px (the >=64 px component threshold is set with this
// reason: the master's largest out-of-field component was
// 27 px and the 1.440 placement scales areas ~2.07x, while
// the lit unit's smallest component is 8,525 px); tight-
// amber 2,166 in / 0 out. Leak ZERO, full canvas unscoped.

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
const src = byId.get(136570540);
check('way 136570540 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "Gastown Hotel"', src && src.name === 'Gastown Hotel', src && src.name);
check('polygon has 10 raw points and exactly 9 distinct nodes',
  src && src.points.length === 10 && new Set(src.points.map(p => p.join(','))).size === 9,
  src && `${src.points.length}/${new Set(src.points.map(p => p.join(','))).size}`);
const xs0 = src.points.map(p => p[0]), ys0 = src.points.map(p => p[1]);
const bw0 = Math.max(...xs0) - Math.min(...xs0), bh0 = Math.max(...ys0) - Math.min(...ys0);
check('footprint bounds are 675.67 x 1438.40 game px (±0.5)',
  Math.abs(bw0 - 675.67) <= 0.5 && Math.abs(bh0 - 1438.40) <= 0.5, `${bw0.toFixed(2)}x${bh0.toFixed(2)}`);
const distinctPts = [...new Map(src.points.map(p => [p.join(','), p])).values()];
const ccx = distinctPts.reduce((s, p) => s + p[0], 0) / distinctPts.length;
const ccy = distinctPts.reduce((s, p) => s + p[1], 0) / distinctPts.length;
check('distinct-node centroid is (148687.34, 131044.48) (±1)',
  Math.abs(ccx - 148687.34) <= 1 && Math.abs(ccy - 131044.48) <= 1, `${ccx.toFixed(2)},${ccy.toFixed(2)}`);
const anchorM = Math.hypot(ccx - 162586, ccy - 137111) / 32;
check('anchor distance is 473.9 m (±1)', Math.abs(anchorM - 473.9) <= 1, anchorM.toFixed(1));
check('registry maps 136570540 to gastown-hotel', BUILDING_ART.get(136570540) === 'gastown-hotel');
check('registry now holds 184 footprints', BUILDING_ART.size === 184, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 181 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 181,
  `${dressedNamed.length}/${named.length}`);
check('Mavis McMullen Place Downtown (297968283) is not dressed',
  buildingArtKey(byId.get(297968283)) === null);
check('buildingArtKey stays null for an unregistered building', buildingArtKey({ id: 297968283 }) === null);
check('sibling Settlement Building (297830916) entry intact', BUILDING_ART.get(297830916) === 'settlement-building');
check('sibling Woodward\'s pedestrian bridge (363413673) entry intact', BUILDING_ART.get(363413673) === 'woodwards-pedestrian-bridge');
check('sibling Cook Block (136570547) entry intact', BUILDING_ART.get(136570547) === 'cook-block');

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'gastown-hotel.png');
check('asset gastown-hotel.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-197 receipt',
  createHash('sha256').update(raw).digest('hex') === '81da9122da740b2701ad9d91f2fe05f4af1710ab0893b50f27da863d45d9b602');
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
check('heightPx follows the ID-based formula (26)', heightPx('136570540') === 26, `${heightPx('136570540')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('136570540'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 26))}`);

const total = width * height;
const dist = (i, r, g, b) => Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i + 1] - g), Math.abs(pixels[i + 2] - b));
let painted = 0, pale = 0, dark = 0;
let ambIn = 0, ambOut = 0, tightIn = 0, tightOut = 0;
const ambOutMask = new Uint8Array(total);
let cMinX = 1e9, cMaxX = -1, cMinY = 1e9, cMaxY = -1;
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
  const x = p % width, y = Math.floor(p / width);
  const isPlum = dist(i, 89, 25, 91) <= 12;
  if (!isPlum) {
    painted += 1;
    if (x < cMinX) cMinX = x; if (x > cMaxX) cMaxX = x;
    if (y < cMinY) cMinY = y; if (y > cMaxY) cMaxY = y;
    if (r + g + b < 300) dark += 1;
  }
  if (r + g + b > 380) pale += 1;
  const inField = x >= 600 && x <= 735 && y >= 1049 && y <= 1326;
  if (r > 150 && g > 70 && g < 190 && b < 110 && r - b > 60) {
    if (inField) ambIn += 1; else { ambOut += 1; ambOutMask[p] = 1; }
  }
  if (r > 170 && g > 100 && g < 175 && b < 80 && r - b > 100) {
    if (inField) tightIn += 1; else tightOut += 1;
  }
}
check('painted share is at least 90% (measured 93.5% — near-full-bleed fit)',
  painted / total >= 0.90, `${(100 * painted / total).toFixed(1)}%`);
check('pale mass (buff brick + parapet) >= 900,000 px (measured 1,131,469)', pale >= 900000, `${pale}`);
check('dark glass mass >= 2,000,000 px (measured 2,516,696)', dark >= 2000000, `${dark}`);
check('content bbox spans the canvas width with thin plum bands (x 0..1350, y 2..2925, ±3)',
  cMinX === 0 && cMaxX === width - 1 && Math.abs(cMinY - 2) <= 3 && Math.abs(cMaxY - 2925) <= 3,
  `x ${cMinX}..${cMaxX}, y ${cMinY}..${cMaxY}`);
check('dealt-amber count in the lit field >= 15,000 px (measured 18,474 — the one lit sash)', ambIn >= 15000, `${ambIn}`);
check('tight-amber exists only inside the lit field (measured 2,166 in / 0 out)',
  tightIn >= 1500 && tightOut === 0, `in ${tightIn} out ${tightOut}`);

function bigComponents(mask, minSize) {
  const seen = new Uint8Array(total);
  let count = 0;
  const stack = [];
  for (let s = 0; s < total; s += 1) {
    if (!mask[s] || seen[s]) continue;
    let size = 0;
    stack.push(s); seen[s] = 1;
    while (stack.length) {
      const c = stack.pop(); size += 1;
      const cx = c % width, cy = Math.floor(c / width);
      if (cx > 0 && mask[c - 1] && !seen[c - 1]) { seen[c - 1] = 1; stack.push(c - 1); }
      if (cx < width - 1 && mask[c + 1] && !seen[c + 1]) { seen[c + 1] = 1; stack.push(c + 1); }
      if (cy > 0 && mask[c - width] && !seen[c - width]) { seen[c - width] = 1; stack.push(c - width); }
      if (cy < height - 1 && mask[c + width] && !seen[c + width]) { seen[c + width] = 1; stack.push(c + width); }
    }
    if (size >= minSize) count += 1;
  }
  return count;
}
// The >=64 px threshold is set with its reason: out-of-field
// dealt-amber is buff-brick shading speckle (5,246 px total);
// its largest component measures 40 px on the shipped asset
// (27 px in the master; the 1.440 placement scales areas
// ~2.07x), while the lit unit's smallest component is
// 8,525 px — two orders of magnitude clear.
check('dealt-amber components >= 64 px outside the lit field: ZERO', bigComponents(ambOutMask, 64) === 0);

// enclosed-plum leak on the FULL canvas, UNSCOPED: every
// plum component must touch the canvas border.
const plumMask = new Uint8Array(total);
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  plumMask[p] = dist(i, 89, 25, 91) <= 12 ? 1 : 0;
}
const pseen = new Uint8Array(total);
let leak = 0;
const pstack = [];
for (let s = 0; s < total; s += 1) {
  if (!plumMask[s] || pseen[s]) continue;
  let touches = false, size = 0;
  pstack.push(s); pseen[s] = 1;
  while (pstack.length) {
    const c = pstack.pop(); size += 1;
    const cx = c % width, cy = Math.floor(c / width);
    if (cx === 0 || cy === 0 || cx === width - 1 || cy === height - 1) touches = true;
    if (cx > 0 && plumMask[c - 1] && !pseen[c - 1]) { pseen[c - 1] = 1; pstack.push(c - 1); }
    if (cx < width - 1 && plumMask[c + 1] && !pseen[c + 1]) { pseen[c + 1] = 1; pstack.push(c + 1); }
    if (cy > 0 && plumMask[c - width] && !pseen[c - width]) { pseen[c - width] = 1; pstack.push(c - width); }
    if (cy < height - 1 && plumMask[c + width] && !pseen[c + width]) { pseen[c + width] = 1; pstack.push(c + width); }
  }
  if (!touches) leak += size;
}
check('enclosed-plum leak is ZERO on the full canvas (unscoped)', leak === 0, `${leak}`);

let missingAssets = 0;
for (const key of BUILDING_ART.values()) {
  if (!existsSync(path.join(repoRoot, 'client', 'assets', 'buildings', `${key}.png`))) missingAssets += 1;
}
check('every registry asset exists on disk', missingAssets === 0, `${missingAssets}`);

console.log(failures === 0 ? 'ART-197 OK' : `ART-197: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
