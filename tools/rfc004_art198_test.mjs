// RFC-004 ART-198 — Mavis McMullen Place Downtown (way 297968283).
//
// The way: 27 raw points, 26 distinct nodes; bounds
// 927.41 x 1185.52 game px; distinct-node centroid
// (177752.87, 137196.30); 474.0 m from the Main x Hastings
// anchor (162586, 137111) at 32 px/m; polygon area 817.7 m2.
// The 182nd named polygon dressed. Stored name exactly
// "Mavis McMullen Place Downtown" — the building's own name
// is "Mavis McMullen Place" (the operator's own site, BC
// Housing's Housing Registry listings and the charity
// profiles all carry exactly that); the stored name's
// "Downtown" suffix appears in NO source read and is
// carried exactly as stored, disclosed. 430 E Cordova St,
// V6A 1L6; OSM way v4: building=apartments,
// building:levels=4, operator Mavis McMullen Housing
// Society, website the society's own. Opened 1988 as the
// society's first building: 34 units (bachelor to
// 3-bedroom) for low-income women and their families,
// across E Cordova from Oppenheimer Park, with a
// protected inner courtyard (the operator's own words).
// The name honours TWO women (the society's Our Story,
// read in full): Mavis Hippolyte, who lived and worked in
// a DTES storefront and died in 1984 after falling ill
// with no way to call for help, and Helen McMullen, the
// society's first president, a sociologist researching
// women in impoverished communities — "Mavis McMullen"
// is not a single person. Society variance disclosed,
// never settled: Our Story (the operator's own) says the
// society began in 1986 and incorporated in 1987; the
// Benevity and CanadaHelps profiles say "Incorporated in
// 1986". The building's architect is NOT FOUND in any
// source read — a stated negative. Site predecessors
// fenced: city directories place a Church of the Holy
// Cross at 430 E Cordova in 1942 and "Apartments" there
// in 1949 — earlier site occupancy, not the standing
// 1988 building; no facts imported.
//
// Heritage — NEGATIVE, proven three ways, at its true
// level. City of Vancouver heritage-sites dataset RUN
// LIVE (2,495 records / 2,495 unique ids, sha256
// 4e7af0ab...; affine fit from the way's own OSM nodes to
// game px, max residual 0.1231 px): ZERO records inside
// the way; a full-dataset name search for Mavis/McMullen
// returns nothing. The nearest record, id 380 (304
// Dunlevy Av, building name N/A, evaluationgroup B, EVERY
// designation flag No, status Active), sits 34.4 m west
// OUTSIDE the way — fenced. CRHP: the estate's cached
// full list (Wikipedia's List of historic places in
// Vancouver wikitext, sha256 d9f06814..., verified via
// the Lipsett Building entry idm 2525) carries ZERO
// Mavis/McMullen rows and no 430 Cordova row; a
// site:historicplaces.ca search also returned nothing.
// VHF: the Heritage Site Finder slug for 430 E Cordova
// St returns 404 (the ART-195 shape). No district-level
// coverage is claimed. The housing itself is a
// non-market housing fact, stated as exactly that,
// never promoted to heritage.
//
// Photographs: NONE of the building could be inspected
// after an exhausted hunt. Commons name searches return
// no photograph of the building (only unrelated
// Internet Archive texts); a Commons geosearch at 150 m
// returns 50 frames, all Oppenheimer Park festival
// subjects plus one chapel frame at 64 m — none depicts
// this building, all fenced by subject. The operator's
// own site carries NO photograph of the building (its
// homepage's only photograph is an Unsplash stock image
// — fenced, grounds nothing). Web photo searches
// surfaced none. The portrait is therefore dealt from
// documented facts alone (the ART-115/167/191/196
// shape), every dealt feature labelled JUDGEMENT: four
// storeys (OSM building:levels=4 — the one documented
// massing fact), a plain residential block with a
// regular window grid and a ground-floor entrance on
// the north (E Cordova) frontage; wall material,
// fenestration rhythm, bay count and the lit window's
// position are JUDGEMENT, no source read documents
// them. Signs: no permanent lettering is documented on
// the building in any source read and none could be
// glyph-verified; the portrait carries NO text.
//
// Portrait: master-a of four generated (4 calls, 4
// landed, 0 failures), ACCEPTED CLEAN — four storeys,
// five bays, plain pale rendered walls, flat roof,
// regular window grid, exactly ONE lit window (the
// centre window of the second row from the top),
// central ground-floor entrance, no text. Master-b
// REJECTED (landscape massing; irregular asymmetric
// ground floor — three windows across eight bays),
// master-c REJECTED (five levels against the documented
// four), master-d REJECTED (five levels). NO
// corrections. Build: MASK-BASED against the master's
// own plum (111,43,78) at sum-dist >40 (content bbox
// stable x 194..1148, y 247..1555 at thresholds
// 30/40/50/60), background set to family plum exactly;
// content 955x1309 scaled 1.900 (per-line growth
// 1.9005 x / 1.8999 y, within the <=2x bound) to
// 1815x2487, placed at (20, 0) on the 1855x2487 canvas
// — a full-height placement variant, stated plainly.
// Pockets 29 components / 93 px ring-median restored.
// Census on the shipped asset: painted 94.4%, pale mass
// 3,322,590 px, dark glass 956,362 px (dark counted
// among painted pixels, the suite convention). The lit
// invariant is FIELD-scoped to the lit window (field
// x 808..1044, y 776..1105; the window's two dealt-amber
// components, 13,059 + 10,918 px, are split by its own
// mullion): dealt-amber 24,342 in / 0 out; tight-amber
// 13,393 in / 0 out. Leak ZERO, full canvas unscoped.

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
const src = byId.get(297968283);
check('way 297968283 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "Mavis McMullen Place Downtown"', src && src.name === 'Mavis McMullen Place Downtown', src && src.name);
check('polygon has 27 raw points and exactly 26 distinct nodes',
  src && src.points.length === 27 && new Set(src.points.map(p => p.join(','))).size === 26,
  src && `${src.points.length}/${new Set(src.points.map(p => p.join(','))).size}`);
const xs0 = src.points.map(p => p[0]), ys0 = src.points.map(p => p[1]);
const bw0 = Math.max(...xs0) - Math.min(...xs0), bh0 = Math.max(...ys0) - Math.min(...ys0);
check('footprint bounds are 927.41 x 1185.52 game px (±0.5)',
  Math.abs(bw0 - 927.41) <= 0.5 && Math.abs(bh0 - 1185.52) <= 0.5, `${bw0.toFixed(2)}x${bh0.toFixed(2)}`);
const distinctPts = [...new Map(src.points.map(p => [p.join(','), p])).values()];
const ccx = distinctPts.reduce((s, p) => s + p[0], 0) / distinctPts.length;
const ccy = distinctPts.reduce((s, p) => s + p[1], 0) / distinctPts.length;
check('distinct-node centroid is (177752.87, 137196.30) (±1)',
  Math.abs(ccx - 177752.87) <= 1 && Math.abs(ccy - 137196.30) <= 1, `${ccx.toFixed(2)},${ccy.toFixed(2)}`);
const anchorM = Math.hypot(ccx - 162586, ccy - 137111) / 32;
check('anchor distance is 474.0 m (±1)', Math.abs(anchorM - 474.0) <= 1, anchorM.toFixed(1));
check('registry maps 297968283 to mavis-mcmullen-place-downtown', BUILDING_ART.get(297968283) === 'mavis-mcmullen-place-downtown');
check('registry now holds 185 footprints', BUILDING_ART.size === 185, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 182 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 182,
  `${dressedNamed.length}/${named.length}`);
check('The Argyll (299783925) is not dressed',
  buildingArtKey(byId.get(299783925)) === null);
check('buildingArtKey stays null for an unregistered building', buildingArtKey({ id: 299783925 }) === null);
check('sibling Gastown Hotel (136570540) entry intact', BUILDING_ART.get(136570540) === 'gastown-hotel');
check('sibling Settlement Building (297830916) entry intact', BUILDING_ART.get(297830916) === 'settlement-building');
check('sibling Woodward\'s pedestrian bridge (363413673) entry intact', BUILDING_ART.get(363413673) === 'woodwards-pedestrian-bridge');

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'mavis-mcmullen-place-downtown.png');
check('asset mavis-mcmullen-place-downtown.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-198 receipt',
  createHash('sha256').update(raw).digest('hex') === '34817d253d1b595586361bb2ecdfe823f35b9e3fcf16a63848fe5380edd07bd9');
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
check('heightPx follows the ID-based formula (58)', heightPx('297968283') === 58, `${heightPx('297968283')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('297968283'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 58))}`);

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
  const inField = x >= 808 && x <= 1044 && y >= 776 && y <= 1105;
  if (r > 150 && g > 70 && g < 190 && b < 110 && r - b > 60) {
    if (inField) ambIn += 1; else { ambOut += 1; ambOutMask[p] = 1; }
  }
  if (r > 170 && g > 100 && g < 175 && b < 80 && r - b > 100) {
    if (inField) tightIn += 1; else tightOut += 1;
  }
}
check('painted share is at least 90% (measured 94.4% — full-height placement)',
  painted / total >= 0.90, `${(100 * painted / total).toFixed(1)}%`);
check('pale mass (rendered walls) >= 3,000,000 px (measured 3,322,590)', pale >= 3000000, `${pale}`);
check('dark glass mass >= 900,000 px (measured 956,362)', dark >= 900000, `${dark}`);
check('content bbox fills the canvas height with thin plum side bands (x 20..1834, y 0..2486, ±3)',
  Math.abs(cMinX - 20) <= 3 && Math.abs(cMaxX - 1834) <= 3 && cMinY === 0 && Math.abs(cMaxY - 2486) <= 3,
  `x ${cMinX}..${cMaxX}, y ${cMinY}..${cMaxY}`);
check('dealt-amber count in the lit field >= 20,000 px (measured 24,342 — the one lit window)', ambIn >= 20000, `${ambIn}`);
check('tight-amber exists only inside the lit field (measured 13,393 in / 0 out)',
  tightIn >= 10000 && tightOut === 0, `in ${tightIn} out ${tightOut}`);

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
// Out-of-field dealt-amber measures ZERO px on the shipped
// asset (the pale rendered wall carries no amber-band
// speckle), so the component check is a strict zero at
// the family's >=64 px size.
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

console.log(failures === 0 ? 'ART-198 OK' : `ART-198: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
