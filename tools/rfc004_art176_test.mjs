// RFC-004 ART-176 — London Hotel (way 136962412), 208 East Georgia
// Street: a two-stage red-brick hotel at the southeast corner of
// Main and East Georgia in Chinatown — a three-storey section at
// the corner likely built 1903 and a four-storey section built
// 1910 (CRHP Statement of Significance). Heritage: CRHP 7889 (the
// way's own heritage:website target, read in full) — formally
// recognized 1986/09/23 under Vancouver Charter s.582 (Community
// Heritage Register — a LISTING), listed on the Canadian Register
// 2007/08/07, Fed/Prov/Terr identifier DhRs-477, other name Pacific
// Hotel, architect/designer n/a, builder Daniel McPhalen (the
// owner, acting as his own contractor); the City heritage-sites
// dataset, queried LIVE (the cached pull is proven incomplete),
// holds exactly ONE record inside the way by point-in-polygon over
// the full live 59-record 300 m set: id 660, 208-212 E GEORGIA ST,
// "London Hotel", evaluation C, municipal designation Yes,
// provincial No, HRA Yes, covenant No (King Block id 661's point
// proven NOT inside, as contrast). The designation and HRA rest on
// City Council's 2010-01-19 public-hearing decision (minutes read
// first-hand): a Heritage Designation By-law designating 208 East
// Georgia Street as a Protected Heritage Property plus an HRA
// by-law under the Heritage Building Rehabilitation Program were
// approved unanimously; the CRHP recognition line still carries
// the original 1986 s.582 listing (its register listing date
// predates the designation) — a record-currency difference,
// disclosed on the receipt, never smoothed over. Composition
// variance, disclosed not settled: the CRHP describes TWO parts
// (the 1903 and 1910 stages); the Vancouver Heritage Foundation
// Site Finder page and a 2023 Council report describe THREE
// adjoining/contiguous heritage buildings on the site; the
// portrait follows the photographed Georgia elevation either way.
// Name/operator succession: London Hotel (the geometry's stored
// name) -> Pacific Hotel (the CRHP's other name) -> Aayin (Atira,
// from 2023) -> purchased by Beedie Group (~2025, single
// news-aggregator report) for St. Paul's Hospital Road to
// Recovery transitional beds. The portrait (the Georgia elevation,
// the addressed front, canted corner bay at the west end) is
// grounded in the building's own Commons photograph "208 east
// georgia london hotel.jpg" (SHA-1 VERIFIED
// 60de98a1cd6b40c23d04549fc012a59fbef26f57, own work by Mpeel,
// photographed 2018-09-06: unpainted red brick, dentilled cornice,
// canted corner with the principal entrance, seven widely-spaced
// segmental-headed windows on the 1903 section's Georgia front,
// four flat-lintel windows on the 1910 section, blanked pub
// windows returned to glass behind a restaurant storefront) + the
// CRHP page's own photograph (216x176, sha256 9dff365b... — the
// same viewpoint in the earlier PAINTED state, pale grey-white
// painted brick with the boarded beer-parlour ground floor;
// corroborates massing only, the current unpainted state governs)
// + the satellite composition (ONE complex, two roof masses — the
// lower tan-brown west roof of the 1903 section and the grey east
// roof of the 1910 section extending further south, light-well
// notch on the south side; the modern mid-rise east and south is
// a neighbour, fenced). CROSSED READ, disclosed: the first
// full-frame read of the Commons file returned a DIFFERENT
// building's scene (a furniture storefront and a vertical HOTEL
// blade sign) that the file's own PIL crops disprove — discarded;
// no fact rests on it, and no such sign or storefront exists on
// this building. Signs: NO glyph-legible permanent name lettering
// exists on the drawn elevation in any inspectable photograph —
// NONE portrayed; the vertical sign the CRHP records above the
// corner entry "for many years" is absent from the 2018
// photograph — recorded, not portrayed; the small hanging sign
// beside the corner door is not glyph-legible — recorded; tenant
// window lettering is dressing — recorded, not transcribed; no
// address numerals glyph-verified — none dealt. The portrait is
// master-e with ONE disclosed correction (the ART-148/166
// surplus-lit class): the master dealt TWO lit windows in the
// 1910 section's lowest upper row; the left-hand one is returned
// to the master's own dark glass (glass rectangle only, master
// rect (1311,755)-(1374,880), filled with the median glass of the
// dark window directly above it; the kept window's dealt-amber
// pixels asserted identical before/after; the returned rectangle
// asserted amber-free on both the dealt band and the looser warm
// mask its deeper-orange fill required for grouping). No
// see-through fabric is dealt, so the leak check is UNSCOPED:
// enclosed plum anywhere is a leak. Dealt-amber on the asset:
// exactly 11,431 px ALL inside the lit field
// (1830,660)-(2050,960), ZERO outside; tight-amber core ZERO
// in/out — the fill sits below the tight line, so the dealt band
// scopes the invariant (the ART-169 shape, disclosed). Asset
// 2322x1253, sha256
// 7888300dd3abff9ef9fece2e1a789a573ef620d4b9b0a0d546685558721cc106,
// deterministic across two builds, saved-file enclosed-plum leak
// ZERO under the border-mode plum definition (border plum
// measures exactly the family plum (89,25,91), border share
// 92.4%). Census thresholds carry their measured values in the
// check names; the night-mass figure reads high because the dark
// red brick itself sums under 300 — the fabric's darkness,
// disclosed, not a defect. This is the FOURTH AND LAST anomaly
// pickup: ART-172's completion lane found four unbuilt named
// polygons nearer the anchor than the chain's named next; the
// pickup order was 312 Main (ART-173), The Taylor (ART-174),
// Dougall House (ART-175), London Hotel (this suite) — the pickup
// is COMPLETE and the chain returns to Union Bank Building.
// Boundary: TEST-VERIFIED; rides v16, not live v15.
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
const src = byId.get(136962412);
check('way 136962412 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "London Hotel"', src && src.name === 'London Hotel', src && src.name);
const distinct = new Set(src.points.map(p => p.join(',')));
check('polygon has exactly 10 distinct nodes', distinct.size === 10, `${distinct.size}`);
check('registry maps 136962412 to london-hotel', BUILDING_ART.get(136962412) === 'london-hotel');
check('registry now holds 168 footprints', BUILDING_ART.size === 168, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 165 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 165,
  `${dressedNamed.length}/${named.length}`);
check('anomaly pickup complete — null example returns to Pender Community Health Centre (299756768), not dressed',
  buildingArtKey(byId.get(1190904678)) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', 'london-hotel.png');
check('asset london-hotel.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-176 receipt',
  createHash('sha256').update(raw).digest('hex') === '7888300dd3abff9ef9fece2e1a789a573ef620d4b9b0a0d546685558721cc106');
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
check('heightPx follows the ID-based formula (34)', heightPx('136962412') === 34, `${heightPx('136962412')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('136962412'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 34))}`);

const total = width * height;
const dist = (i, r, g, b) => Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i + 1] - g), Math.abs(pixels[i + 2] - b));
let painted = 0, brick = 0, glass = 0, nightMass = 0;
let daIn = 0, daOut = 0, taIn = 0, taOut = 0;
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
  if (dist(i, 89, 25, 91) > 12) painted += 1;
  if (r >= 120 && r - g >= 40 && g - b >= 0 && b <= 130) brick += 1;
  if (r < 70 && g < 75 && b < 85) glass += 1;
  if (r + g + b < 300) nightMass += 1;
  const x = p % width, y = Math.floor(p / width);
  const inField = x >= 1830 && x <= 2050 && y >= 660 && y <= 960;
  if (r >= 200 && g >= 120 && g <= 190 && b <= 120 && r - b >= 110) {
    if (inField) daIn += 1; else daOut += 1;
  }
  if (r >= 225 && g >= 165 && g <= 225 && b <= 110 && r - b >= 130) {
    if (inField) taIn += 1; else taOut += 1;
  }
}
check('painted share >= 75% (measured 80.0%)', painted / total >= 0.75, `${(100 * painted / total).toFixed(1)}%`);
check('red brick facade >= 1,000,000 px (measured 1,106,959)', brick >= 1000000, `${brick}`);
check('dark glass + storefront >= 950,000 px (measured 1,066,087)', glass >= 950000, `${glass}`);
check('night mass (channel sum < 300) >= 95% (measured 98.8% — the dark red brick itself sums under 300)', nightMass / total >= 0.95, `${(100 * nightMass / total).toFixed(1)}%`);
check('dealt-amber band count in-field is exactly 11,431 px (the one lit window)', daIn === 11431, `${daIn}`);
check('dealt-amber band count outside the lit field is ZERO', daOut === 0, `${daOut}`);
check('tight-amber core in-field is ZERO (muted fill — dealt band scopes the invariant)', taIn === 0, `${taIn}`);
check('tight-amber core outside the lit field is ZERO', taOut === 0, `${taOut}`);

// enclosed-plum components, UNSCOPED: no see-through fabric is
// dealt on this building, so any enclosed plum pixel is a LEAK.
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
check('enclosed-plum leak is ZERO (unscoped — no see-through fabric dealt)', leak === 0, `${leak}`);

console.log(failures === 0 ? 'ART-176 OK' : `ART-176: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
