// RFC-004 ART-193 — International Village (way 37111511).
// The geometry's stored name 'International Village'
// is the complex's OWN name. The live OSM way v18
// (2026-07-04) carries name 'International Village',
// addr 88 West Pender Street, building retail,
// building:levels 3, shop mall, roof flat. The way
// is the ONLY building way on its block and covers
// the WHOLE complex (bounded by Pender north,
// Abbott west, Taylor east, Keefer south): the
// three-storey retail podium with its galleria and
// cinema, the residential floors above the south
// podium, and the cinema drum at the northwest
// corner. The towers around it (Espana, Firenze,
// Paris Place) are SEPARATE ways outside this
// polygon, fenced. Council records (1999 CD-1
// report; 2001 sign report) describe 'the
// International Village shopping complex at 88
// West Pender Street'; the complex opened in
// December 1999, developed by Henderson
// Development (Canada) Ltd.; the City's hearing /
// permit record names the applicant firm
// 'International Village Architects' on behalf of
// Henderson (a named individual, Jeff Olsen, of
// that firm appears in the 1995 minutes) — carried
// as the permit-record attribution, exactly that
// class; no other architect is named in any source
// hunted. The wider 21-acre International Village
// CD-1 district (By-law 6747) is district context,
// NOT this building. The residential component
// above the Keefer podium carries the name 'Paris
// Square' (a plaque photographed on the building
// reads 'PARIS SQUARE at INTERNATIONAL VILLAGE') —
// carried beside the complex name, never
// substituted (the ART-188 shape). WIKIDATA: the
// way's Q38378070 tag resolves to 'International
// Village Cinemas' (P31 cinema; address 88 W.
// Pender Street; its coordinates convert inside
// this way) — the tag points at the CINEMA TENANT
// inside the building, verified by its own address
// and coordinates, NOT at the building itself.
// HERITAGE: NEGATIVE, proven three ways. (1) The
// City heritage-sites dataset RUN LIVE (full pull,
// 2,495 records; affine fitted from this way's own
// OSM nodes to its dealt points, max residual
// 0.024 px): ZERO records inside this way; the
// nearest record is the Arco Hotel id 2377 (81-83
// W Pender) at 99.3 m centroid distance, OUTSIDE,
// fenced. (2) The CRHP cached list (sha256
// d9f06814..., verified against the Lipsett
// Building row idm 2525): ZERO occurrences of
// 'International Village', 'Tinseltown' or '88
// West Pender'. (3) VHF Site Finder: both slug
// forms for 88 W Pender return HTTP 404. The
// Chinatown National Historic Site entry is
// district-level coverage only, not a listing of
// this 1999 building. PHOTOGRAPHS: eight frames
// judged SEQUENTIALLY (all EXIF orientation 1).
// Three ground the drawn SOUTH (Keefer) elevation:
// the curved two-level colonnade of heavy paired
// round columns under a deep entablature band
// (tenant fascias on it), the supermarket entrance
// at the west-centre, four residential floors with
// balconies and roofline pergolas above, a plain
// fin pylon toward the east. Two frames document
// the NORTHWEST drum at Abbott x Pender (a 2011
// daylight frame: pale panelled drum carrying the
// cinema tenant's 'CINEPLEX ODEON' channel letters
// and the video screen; a night frame of the
// earlier state: the animated neon 'Tinseltown'
// script — the 1998 Council sign report states the
// sign 'will identify the major tenant, a movie
// screen multiplex', i.e. TENANT signage in both
// states). The globe sculpture in the Keefer
// plaza carries 'INTERNATIONAL VILLAGE' ring
// lettering — a freestanding street-furniture
// sculpture, recorded, NOT facade lettering. Two
// galleria interiors and the neighbouring towers
// across Keefer are fenced by subject. SIGNS: no
// glyph-legible permanent BUILDING name lettering
// exists on any facade in any inspectable
// photograph — none is portrayed; all tenant
// fascias on the drawn elevation are dealt as
// plain panels; the drum signage stands on the
// UNDRAWN elevation and is recorded, not
// portrayed. GENERATION: 4 media calls, 4 masters
// landed, 0 failures. MASTER-C was chosen,
// ACCEPTED CLEAN, no correction (2736x912, sha256
// a0c91989...): pergola roofline, four residential
// floors with balconies, the entablature band, the
// paired-column colonnade, the fin at the right
// end, exactly ONE lit window, no text. Rejected:
// master-a (an extra mezzanine band between the
// glazed level and the residential floors);
// master-b (the lit window ringed by a radiating
// amber halo — surplus amber outside the pane);
// master-d (the lit window dealt as a small amber
// pane inside a larger dark window; a colonnetted
// extra level at the base). DEALT VARIATIONS
// DISCLOSED: (1) the facade's plan curve is dealt
// FLAT, the family's elevation stylization; (2)
// the level-2 glazing behind the colonnade is
// dealt within the colonnade's dark field under
// the entablature band; (3) the complex's
// residential mass steps up behind the drawn plane
// (photographed) and is not dealt in the flat
// elevation; the northwest drum, the Pender and
// Abbott faces and the plaza globe are the
// undrawn elevations / street furniture, recorded
// above. BUILD (family pipeline + the ART-162
// placement variant): content bbox by the
// plum-distance mask (euclidean distance > 28 from
// the master's own plum (86,30,67)), stable at
// thresholds 20/28/40: x 89..2634, y 63..845 ->
// 2546x783. Uncapped growth would be x 2.957 /
// y 11.516, so each axis is capped at 2.000
// (growth x 2.000 / y 2.000) and the slack is
// centred: content 5092x1566 placed at offset
// (1218, 3725) on the 7528x9017 canvas (exactly 2x
// the draw rect; heightPx 42 by the ID formula),
// plum margins standing. Background flattened onto
// family plum (89,25,91) at euclidean threshold 60
// from the master's plum — RESTATED WITH ITS
// REASON (the master's own plum sits 24.7 from
// family plum, so the threshold must clear it and
// its texture spread; the facade's fabric — cream
// concrete and near-black glass — sits >= ~113
// away, so 60 flattens no fabric): 1,380,320 px of
// the scaled content flattened. Interior pockets
// ring-median restored (4-connectivity, measured
// by this lane's own scipy pass on the placed
// canvas): 50,562 components, 496,092 px. The
// pergola is DOCUMENTED OPEN FABRIC (the
// photographs show sky through the trellis), dealt
// SEE-THROUGH: pockets fully inside the pergola
// zone (canvas rows 3725..3944) of >= 32 px STAND
// as lattice sky — 530 components, 51,812 px on
// the saved file — and the leak check below is
// scoped to that zone, stated here. Saved-file
// enclosed-plum leak OUTSIDE the pergola zone is
// ZERO; the canvas border is 100% plum;
// deterministic double-build hash-equal;
// installed via the chunked-append writer
// (readback MATCH); visual audit passed.
// CENSUS (shipped asset): painted share 10.4% (the
// placement-variant shape: the elevation strip at
// the 2x cap on the full-block canvas, plum
// margins standing — the check below is restated
// for this canvas, it does NOT carry the family
// 95% floor); pale 3,089,632 px (the cream
// concrete, columns and fin in one band); dark
// mass 3,476,612 px (the dark glass and the ink in
// one band); night mass 94.9% of all pixels (the
// plum field itself sums < 300 and dominates this
// canvas — stated, not hidden). LIT
// (FIELD-SCOPED): the lit window is split by its
// own mullions into SIX dealt-amber components
// (4,692 / 3,300 / 2,644 / 2,112 / 1,308 / 1,020
// px) whose union is x 2134..2339, y 4449..4582;
// the field is that union padded (10, 26):
// x 2124..2349, y 4423..4608. Dealt-amber 15,836
// px in-field / exactly 0 px OUTSIDE.
// Tight-amber 3,796 px in-field / exactly 0 px
// outside. Never recoloured to force a band.
// NEXT in the outward chain: Murrin Rectifier
// Station (way 136962420, 468.3 m), then
// Settlement Building (297830916, 468.6 m), then
// Woodward's pedestrian bridge (363413673,
// 471.3 m), then Gastown Hotel (136570540,
// 473.9 m) — re-verified and computed from the
// shipped geometry by this lane.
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
const src = byId.get(37111511);
check('way 37111511 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "International Village"', src && src.name === 'International Village', src && src.name);
const distinct = new Set(src.points.map(p => p.join(',')));
check('polygon has exactly 75 distinct nodes', distinct.size === 75, `${distinct.size}`);
check('registry maps 37111511 to international-village', BUILDING_ART.get(37111511) === 'international-village');
check('registry now holds 182 footprints', BUILDING_ART.size === 182, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 179 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 179,
  `${dressedNamed.length}/${named.length}`);
check('Woodward\'s pedestrian bridge (363413673) is not dressed',
  buildingArtKey(byId.get(363413673)) === null);
check('buildingArtKey stays null for an unregistered building', buildingArtKey({ id: 363413673 }) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'international-village.png');
check('asset international-village.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-193 receipt',
  createHash('sha256').update(raw).digest('hex') === '62f37a9c042667da544ff94ecc816cce72b65623192397a79ce1c7fbbc7a1c2e');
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
check('heightPx follows the ID-based formula (42)', heightPx('37111511') === 42, `${heightPx('37111511')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('37111511'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 42))}`);

const total = width * height;
const dist = (i, r, g, b) => Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i + 1] - g), Math.abs(pixels[i + 2] - b));
let painted = 0, pale = 0, darkMass = 0, nightMass = 0;
let daIn = 0, daOut = 0, taIn = 0, taOut = 0;
const dealtOut = new Uint8Array(total);
const tightOut = new Uint8Array(total);
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
  if (dist(i, 89, 25, 91) > 12) painted += 1;
  if (r >= 150 && g >= 140 && b >= 110 && Math.max(r, g, b) - Math.min(r, g, b) <= 85) pale += 1;
  if (r < 70 && g < 75 && b < 85) darkMass += 1;
  if (r + g + b < 300) nightMass += 1;
  const x = p % width, y = Math.floor(p / width);
  const inLit = x >= 2124 && x <= 2349 && y >= 4423 && y <= 4608;
  const dealt = r >= 200 && g >= 120 && g <= 190 && b <= 120 && r - b >= 110;
  const tight = r >= 225 && g >= 165 && g <= 225 && b <= 110 && r - b >= 130;
  if (dealt) { if (inLit) daIn += 1; else { daOut += 1; dealtOut[p] = 1; } }
  if (tight) { if (inLit) taIn += 1; else { taOut += 1; tightOut[p] = 1; } }
}
check('painted share >= 10% (measured 10.4% — placement-variant canvas, see header)', painted / total >= 0.10, `${(100 * painted / total).toFixed(1)}%`);
check('pale concrete/column mass >= 3,000,000 px (measured 3,089,632)', pale >= 3000000, `${pale}`);
check('dark glass/ink mass >= 3,400,000 px (measured 3,476,612)', darkMass >= 3400000, `${darkMass}`);
check('night mass (channel sum < 300) >= 90% (measured 94.9%)', nightMass / total >= 0.90, `${(100 * nightMass / total).toFixed(1)}%`);
check('dealt-amber count in the lit field is exactly 15,836 px (the mullion-split lit window)', daIn === 15836, `${daIn}`);
check('dealt-amber count outside the lit field is exactly 0 px', daOut === 0, `${daOut}`);
check('tight-amber count in the lit field is exactly 3,796 px', taIn === 3796, `${taIn}`);
check('tight-amber count outside the lit field is exactly 0 px', taOut === 0, `${taOut}`);

// component scope: NO dealt-amber or tight-amber component of
// >= 30 px exists outside the lit field.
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
check('dealt-amber components >= 30 px outside the lit field: ZERO', bigComponents(dealtOut, 30) === 0);
check('tight-amber components >= 30 px outside the lit field: ZERO', bigComponents(tightOut, 30) === 0);

// enclosed-plum leak, SCOPED to the pergola zone (canvas rows
// 3725..3944): the pergola is documented open fabric dealt
// see-through, so enclosed plum FULLY inside the zone is the
// lattice sky and stands (exactly 51,812 px); any enclosed plum
// component reaching outside the zone is a LEAK. The analysis
// runs on the window x 1000..6600, y 3500..5500 whose boundary
// is entirely plum (asserted first), so components touching the
// window boundary are border-connected on the full canvas.
const WX0 = 1000, WX1 = 6600, WY0 = 3500, WY1 = 5500;
const WW = WX1 - WX0, WH = WY1 - WY0;
const wplum = new Uint8Array(WW * WH);
for (let y = 0; y < WH; y += 1) {
  for (let x = 0; x < WW; x += 1) {
    const p = (WY0 + y) * width + (WX0 + x);
    wplum[y * WW + x] = dist(p * 4, 89, 25, 91) <= 12 ? 1 : 0;
  }
}
let boundaryPlum = true;
for (let x = 0; x < WW; x += 1) {
  if (!wplum[x] || !wplum[(WH - 1) * WW + x]) boundaryPlum = false;
}
for (let y = 0; y < WH; y += 1) {
  if (!wplum[y * WW] || !wplum[y * WW + WW - 1]) boundaryPlum = false;
}
check('leak-analysis window boundary is entirely plum', boundaryPlum);
const wseen = new Uint8Array(WW * WH);
let leakOut = 0, skyIn = 0;
const wstack = [];
for (let s = 0; s < WW * WH; s += 1) {
  if (!wplum[s] || wseen[s]) continue;
  let touches = false, size = 0, minRow = Infinity, maxRow = -Infinity;
  wstack.push(s); wseen[s] = 1;
  while (wstack.length) {
    const c = wstack.pop(); size += 1;
    const cx = c % WW, cy = Math.floor(c / WW);
    if (cx === 0 || cy === 0 || cx === WW - 1 || cy === WH - 1) touches = true;
    const gy = WY0 + cy;
    if (gy < minRow) minRow = gy;
    if (gy > maxRow) maxRow = gy;
    if (cx > 0 && wplum[c - 1] && !wseen[c - 1]) { wseen[c - 1] = 1; wstack.push(c - 1); }
    if (cx < WW - 1 && wplum[c + 1] && !wseen[c + 1]) { wseen[c + 1] = 1; wstack.push(c + 1); }
    if (cy > 0 && wplum[c - WW] && !wseen[c - WW]) { wseen[c - WW] = 1; wstack.push(c - WW); }
    if (cy < WH - 1 && wplum[c + WW] && !wseen[c + WW]) { wseen[c + WW] = 1; wstack.push(c + WW); }
  }
  if (touches) continue;
  if (minRow >= 3725 && maxRow <= 3944) skyIn += size;
  else leakOut += size;
}
check('enclosed-plum leak OUTSIDE the pergola zone is ZERO (scoped — pergola dealt see-through)', leakOut === 0, `${leakOut}`);
check('enclosed plum inside the pergola zone is exactly 51,812 px (the standing lattice sky)', skyIn === 51812, `${skyIn}`);

console.log(failures === 0 ? 'ART-193 OK' : `ART-193: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
