// RFC-004 ART-173 — 312 Main (way 295876023), the
// Vancouver Public Safety Building, 312 Main Street
// at Cordova, Downtown Eastside. ANOMALY PICKUP: the
// outward march's named next after ART-172 was the
// Union Bank Building (420.2 m), but ART-172's
// completion lane measured over the full shipped
// geometry that FOUR named polygons are unbuilt at
// SMALLER anchor distances — 312 Main (134.4 m), The
// Taylor (416.6 m), Dougall House (417.0 m), London
// Hotel (417.9 m) — with no reason for their
// exclusion recorded in any receipt. The chain picks
// them up explicitly, nearest-first: 312 Main here,
// then The Taylor, Dougall House, London Hotel, then
// Union Bank Building. FIRST VERIFY (this lane,
// before anything else): (a) way 295876023 IS in the
// 353 named-polygon audit set — the shipped geometry
// stores its name as "312 Main" (read
// programmatically), 11 distinct nodes, bounds
// 1209.05 x 1536.76 game px, anchor distance 134.4 m
// by the distinct-node-centroid convention; the other
// anomaly distances re-measured and matching (Taylor
// 416.6, Dougall 417.0, London 417.9, Union Bank
// 420.2). (b) It is genuinely UNDRESSED:
// client/js/building-art.js holds ZERO occurrences of
// 295876023, BUILDING_ART.size was 159 without it,
// and the way carries no building:part tag (its
// dressed neighbours 295876029 Dawson Building and
// 295876021 Bruce Eriksen Place are different
// polygons). The geometry's stored name is an
// ADDRESS-as-name: "312 Main" is the building's
// current operating name (the operator's own site is
// 312main.ca, "312 Main | A Centre for Social and
// Economic Innovation"); the building's register name
// is the VANCOUVER PUBLIC SAFETY BUILDING (= the
// way's old_name). The distinction is stated plainly
// here and on the receipt. Identity proven fresh from
// the OSM way XML (name "312 Main", addr:housenumber
// 312, addr:street "Main Street",
// building=commercial, description "Former Vancouver
// Police headquarters until 2011", heritage:website
// pointing at CRHP id 8782, old_name "Vancouver
// Public Safety Building", start_date 1953, website
// https://312main.ca/; node span lat 49.28176..
// 49.28219, lon -123.09943..-123.09891, about 37.8 m
// E-W x 48 m N-S, matching the game-px bounds;
// centroid about (49.28196, -123.09917); one node
// carries entrance=main) + the Canadian Register
// entry CRHP 8782 (read in full LIVE at the way's own
// heritage:website target) + the City heritage-sites
// dataset record id 1132 (LIVE query, below).
// HERITAGE at its true level: CRHP 8782 — Vancouver
// Public Safety Building, 312 Main Street, Vancouver,
// V6A; Formally Recognized 1996/08/27 (Recognition
// Authority City of Vancouver, Recognition Statute
// Vancouver Charter, s.582, Recognition Type
// Community Heritage Register — a LISTING, not a
// s.593 designation), Listed on the Canadian Register
// 2008/02/13, Construction Date 1953/01/01,
// Significant Date 1954 (the addition); Other Name(s):
// Vancouver Public Safety Building, Vancouver City
// Police Building; Architect/Designer field: TOWNLEY
// MATHESON AND PARTNERS (register-named — the
// strongest class); Builder: n/a; Federal/Provincial/
// Territorial Identifier DhRs-242. Dataset record
// id 1132 (live opendata.vancouver.ca query, 300 m,
// 115 records): buildingnamespecifics "Public Safety
// Building", streetnumber 312, streetname MAIN ST,
// category HERITAGE BUILDINGS, evaluationgroup B,
// municipal designation No, provincial No, HRA No,
// conservation covenant No, federal No, status
// Active, dateoflastupdate 2020-09-18, localarea
// Strathcona; its point (-123.09916556168008,
// 49.28197069974341) is proven INSIDE this way by an
// explicit point-in-polygon test — the ONLY record of
// the 115 inside the way. The s.582 Community
// Heritage Register listing and the dataset's
// municipal designation No are consistent when each
// is read at its own level; both are stated exactly,
// neither flattened (the ART-156/153 discipline). The
// cached estate CRHP list (~/workspace/
// skidz-art142-scratch/crhp-list-raw.json, sha256
// d9f068146402465be45f9ab368b38847b59881ebb0fe
// 84cd66c0dfc7bfe77000) contains this building's own row
// (Vancouver Public Safety Building, 312 Main Street,
// idm 8782, lat 49.282, lon -123.099) — POSITIVE
// corroboration only; the finding rests on the live
// CRHP read + the live dataset query (the ART-172
// cached-pull rule). The City's 1996 register-
// amendment document (council.vancouver.ca, read in
// full) proposed the building for the register in the
// B evaluation category, calls it "an early example
// of the International style in Vancouver", and
// states TOWNLEY AND MATHESON designed the building
// (1953) AND the addition (1954). THE BUILDING
// (CRHP 8782, read in full): "a four-storey
// rectangular block on the southeast corner of
// Cordova and Main Streets in Vancouver's Downtown
// Eastside, and a six-storey extension to the south.
// The building is stone-faced with polished red
// granite facing at the base." — ONE polygon covering
// TWO COORDINATED BUILDINGS of one commission (the
// ART-173 composition shape). Heritage value: austere
// Modernist / International style; cast-in-place
// concrete; flat roofs; horizontal strip banks of
// windows with concrete spandrels and a protruding
// concrete frame; cladding of Haddington Island
// andesite and polished red granite; the 1953 block's
// fenestration differing for the main floor
// (lobby/reception) vs the floors above (offices);
// the south portion vertical in massing with grouped
// vertical window bands and a small-window stair
// tower; zero setbacks, construction to the lot line;
// unembellished alcoves with stairs to the front
// entrances; brass stair railings; SIMPLE LETTERING
// identifying the building (character-defining);
// FLAGPOLE ON THE ROOF AT THE CORNER. The register
// text names "the 1954 addition by Dawson and Hall":
// DAWSON AND HALL RESOLVED — Dawson and Hall Ltd. was
// a Vancouver CONSTRUCTION company (incorporated 1946
// as the Dawson Group's building division, per
// dawsongroup.ca's own corporate history), so the
// register's phrase names the addition's BUILDER; the
// City's amendment document names Townley and
// Matheson as designers of BOTH parts. Carried
// exactly so: Townley Matheson and Partners =
// architect (register + City); Dawson and Hall =
// builder of the 1954 addition, never promoted. A
// secondary source (Scout Magazine) names the firm's
// principal, architect FRED TOWNLEY, and an official
// opening of March 3, 1956 — single-source, labelled
// as such, not merged into the register's attribution.
// NAME/OCCUPANCY record: Vancouver Police Department
// headquarters from the 1950s; the VPD departure year
// is a THREE-WAY VARIANCE, disclosed, never settled —
// 2010 (the House of Commons brief: "sitting vacant
// since 2010"), 2011 (the way's own description:
// headquarters "until 2011"), 2012 (Scout: the VPD
// abandoned the building in 2012). The site history
// Scout records (site settled early 1951; a separate
// later detention annex planned at 330 Main Street)
// and the 324 Main jail/annex facilities in the City's
// 2010 VPD report are NEIGHBOURING fabric, fenced. A
// Facebook post found in search results describing
// "VANCOUVER POLICE" raised letters at 236 E Cordova
// is a DIFFERENT building — fenced, not imported.
// Current operation: 312 Main, a Centre for Social and
// Economic Innovation, led by Vancity Community
// Foundation under a long-term management agreement
// with the City of Vancouver (2013), community
// opening spring 2019 with phases from 2018 (BC Gov
// News + the 312 Main overview). The DRAWN ELEVATION
// is the WEST (Main Street) facade: from Main looking
// east, the 4-storey 1953 block stands at the NORTH
// (left) and the 6-storey extension at the SOUTH
// (right); the register treats the north and west
// facades similarly. The polygon's southwest corner
// carries a notch (the southern west-edge nodes step
// east) — observed and recorded. The mass split along
// Main is dealt at about 54% (1953 block) / 46%
// (extension) as disclosed JUDGEMENT — the satellite
// could not fix the split (below).
// PHOTOGRAPHS, judged sequentially with PIL crops:
// (1) The CRHP page's OWN photograph (hpimages
// 32255_Medium, 216x176, sha256 60038b13da1dca8c223
// fc1223785498bf161c81a4374f0a53fd35833be5b79ec,
// captioned "Oblique view looking southeast") — the
// 4-storey 1953 block from the northwest corner:
// polished red granite base, a ground floor of tall
// narrower separated windows, three strip-window
// floors above with pale spandrels, flat parapet, the
// flagpole at the corner roof, and the taller
// extension mass behind/right (south) with
// small-window tower fabric. A GROUNDING photograph
// for the 1953 block (the ART-147/156/168 shape).
// (2) The CRHP page's thumbnails 25892 / 25896 /
// 47428 (100x100, hash-recorded in-lane, judged
// sequentially): ALL THREE depict NEIGHBOURING
// buildings (a red corner building; a brown brick
// building with Chinese-style balconies; a large grey
// loft building) — nearby-places carousel class,
// FENCED. (3) The building's OWN SITE photographs
// (312main.ca media library — the ART-169 shape):
// 312-exterior.jpg (400x266, sha256 33b1c1a99ca3e471
// b81d9a59aed688d87a6f4150baebc7062146b4dcb20cd771)
// and 312-main-st-1.jpg (600x400, sha256 b4e0ad2d5f8f
// 41f9c4b8256d89378ced6f79da0073fa7daac89c383094ef
// 384) — current-condition northwest corner views:
// red granite base, pale andesite stone, tall narrow
// ground-floor windows, three strip floors, flat
// parapet, the corner flagpole (no flag flying); the
// south extension rises behind/right with grouped
// vertical window bands and a small-window stair
// tower. PIL crops judged sequentially: the
// extension's west face (grouped vertical window
// bands — vertical strips in groups separated by wide
// stone piers; small single square windows on the
// protruding stair tower; an open concrete frame
// structure at the rooftop south end); the block's
// upper floors (strip windows with narrow vertical
// mullions, pale spandrel bands, the protruding
// concrete frame around the top strip, the flagpole
// base at the corner); the ground floor (polished red
// granite base; tall narrow separated windows in pale
// stone; a wide dark opening with a transom band of
// small square panes at the junction between the
// masses — a renovation-era/boarded opening at photo
// time, recorded, not dealt as an entrance).
// WIKIMEDIA COMMONS HOLDS NO PHOTOGRAPH of this
// building: geosearch 500 m returned 50 files, none of
// this building (nearest named hits are neighbours),
// and title searches for "312 Main Vancouver",
// "Public Safety Building Vancouver" and "312 Main
// Street" returned no photograph of the building —
// hunt limit, disclosed. The VHF Site Finder page for
// this address was NOT LOCATED — disclosed (the
// ART-171 shape); identity rests on CRHP + dataset +
// way. SATELLITE (Esri z20, polygon drawn): the
// polygon covers ONE complex of flat roofs — a large
// white membrane roof over the north portion (red
// rooftop elements, skylights, HVAC) and darker/grey
// roofs over the south portion — consistent with one
// complex of two masses, no other building inside the
// polygon. DISCLOSED LIMIT: the imagery-to-polygon
// registration carries a visible offset of several
// metres at the west edge, so the roof split between
// the masses is NOT fixed from the satellite; the
// composition rests on the register text + the street
// photographs, which are unambiguous.
// SIGNS: the register lists "simple lettering
// identifying building" as character-defining, but NO
// glyph-legible lettering was found in ANY inspectable
// photograph — NO lettering is portrayed and none
// invented; the current operator's signage is
// operator dressing, recorded, not portrayed. No
// address numerals are glyph-verified on the drawn
// elevation — none dealt.
// MASTERS: twelve generated (a-l), judged
// sequentially with PIL crops and dark-band
// projections. a NOT chosen (strongest first-round
// composition but the left mass deals ground + 4
// strips and the right 7 band rows; growth y 2.218
// over the bound). b NOT chosen (left 5 levels; the
// extension's strips run uninterrupted, floor count
// unreadable; tower 9 small windows). c NOT chosen
// (left ground + 5 strips; THREE lit elements).
// d NOT chosen (left ground + 6 strips, plus a notch
// defect; tower windows dealt in pairs). e NOT chosen
// (both masses dealt the SAME height; left 6 levels;
// two lit tower windows). f NOT chosen (the left mass
// PERFECT — ground + exactly 3 strips, flagpole,
// base — but the right mass deals about 12-13 thin
// window rows and growth x 2.368). g NOT chosen (left
// ground + 8 strips; two lit elements). h CHOSEN WITH
// THREE DISCLOSED CORRECTIONS (below) — measured
// fabric by dark-band projection: LEFT strips at rows
// (482,656), (783,946), (1054,1230), (1358,1509) +
// ground floor (1594,1943) = ground + FOUR strips
// (ONE surplus strip); RIGHT bands at (334,514),
// (575,721), (783,1000), (1062,1305), (1366,1543),
// (1605,1943) = EXACTLY SIX, as documented; exactly
// ONE lit window (dealt-amber 1,153 px, bbox
// (959,1072)-(977,1145), a narrow vertical window in
// the extension's band 4; the master's TIGHT-amber
// count is ZERO — a soft amber gradient fill, the
// ART-169 shape). i NOT chosen (left 5 levels, right
// about 9 rows, TWO lit window groups). j NOT chosen
// (left ground + 8 strips, right 11 rows). k NOT
// chosen (left 6 levels, MANY lit windows in both
// masses). l NOT chosen (left ground + 7 strips plus
// a spurious open frame on the LEFT mass's roof — the
// frame belongs on the extension only; the extension
// dealt louvred).
// CORRECTIONS to master-h, all of the family's
// disclosed classes: (1) COLUMN PLAN (the ART-097
// width remedy): master-h's content is 1152 px wide
// and the growth bound needs >= 1209; the junction
// pier's plain interior slice (columns [592,608) —
// measured plain at every row: sky above, stone pier,
// granite base; 163 dark px in 11 rows, all thin
// HORIZONTAL ink lines — the extension roofline and
// the base band lines — which column duplication
// carries consistently; the facade edge lines at
// 588-589 and the extension's at 619+ are excluded)
// is inserted FOUR times after column 608: +64 fabric
// columns, width 1152 -> 1216, growth x = 2418/1216 =
// 1.988. The flagpole (x about 74) and the lit window
// (x 959-977) are untouched by the insertion.
// (2) FLOOR-UNIT DELETION (the ART-169/172 class),
// COLUMN-SCOPED to the 1953 block: strip unit 2 (rows
// [783,1054) — strip 783-946 + its spandrel 947-1053,
// 271 rows) is deleted over the block's columns
// [0,590) only. The split is the MEASURED facade edge:
// the block's strips run to x 588 with its black edge
// line at 588-589, the junction pier spans 590-618,
// the extension's fabric starts at 619. The slab held
// ZERO dealt-amber px (asserted in the build; the lit
// window is in the extension at x 959-977). The
// extension's columns are never touched by the
// deletion. (3) PLAIN-ROW COMPENSATION (row plan):
// the deletion would raise the block's base 271 rows
// above the extension's shared base line; the 271
// rows are returned inside the block's own PLAIN
// zones by proportional row duplication, each zone
// stretched with its own rows only: the sky+pole+
// parapet zone [126,482) +55 (the pole is INSIDE this
// zone, so it stays attached to the roof), the
// spandrel gaps [657,783) +72, [960,1087) +72 and the
// ground header [1239,1323) +72 (post-deletion
// coordinates); the granite base band itself is NOT
// stretched; the bases re-align at the shared ground
// line (verified on the built asset). After all three
// corrections the dealt-amber census is IDENTICAL to
// the uncorrected master (1,153 px; bbox shifted
// rigidly by the column plan to (1023,1072)-
// (1041,1145)) and tight-amber remains ZERO — the lit
// unit untouched (the ART-169/172 assertion shape).
// FIRST-BUILD DEFECT, disclosed: the first build ran
// the deletion at split 545 and the column plan on
// slice [548,580), both read off a mis-scaled junction
// crop; it cut the block's strips at x 545-588 and
// duplicated strip glass into the junction, leaving a
// stepped remnant — caught on the built asset's
// VISUAL AUDIT (the ART-166 rule), the first asset
// (sha256 600c5b21...) DISCARDED, never installed, and
// the build re-run with the projection-measured split
// and pier slice; a crop's scale must be re-derived
// before it moves a boundary.
// DEALT VARIATIONS disclosed: (1) five ground-floor
// windows dealt on the 1953 block vs about seven
// photographed on the west face; (2) the block's
// parapet dealt as a deep double pale band; (3) the
// stair tower dealt with about 11 alternating small
// windows/panels vs about one small window per floor
// photographed; (4) the extension's ground band dealt
// with strips running to the base (its ground floor
// is photograph-occluded behind the 1953 block and
// trees; the register's main-floor fenestration
// distinction is documented for the 1953 block);
// (5) the junction pier widened from 25 to 89 master
// px by the column plan; (6) the block's spandrels,
// parapet zone and ground header deepened by the row
// compensation (spandrels about 170-199 px, about the
// strip height — consistent with the register
// photograph's deep spandrels); (7) the mass split
// along Main dealt at about 54/46 as JUDGEMENT
// (above).
// BUILD: corrected master 1216x2048, master plum
// (91,42,79) measured from its own corner; content
// 1216x1818 (bbox (0,126)-(1215,1943)); flattened
// 379,976 px at threshold 30 to family plum
// (89,25,91); interior pockets 86 components /
// 16,485 px — enclosed plum speckle in the stone and
// glass — restored by ring median (the ART-163
// interior-slot correction class); post-place pass 0
// px; saved-file leak ZERO on the saved file under
// the border-mode plum definition, the border plum
// measuring EXACTLY family plum (89,25,91) (the
// ART-172 strongest form of the check); built asset
// visually audited clean (two masses, four levels
// left, six bands right, one lit window, bases
// aligned, no stray text, flat plum field). Growth
// x 1.988 / y 1.746; heightPx 50 by the family's
// ID-based formula. Asset 312-main.png 2418x3174,
// 1,381,780 bytes, sha256 ac38a6b55d301b2189af2183
// b0bb065e3829c639add1ded5884b49d15c93a750,
// deterministic across two runs, installed by
// chunked-append with readback sha256 MATCH; painted
// 83.5%; pale andesite stone 2,761,225 px; dark glass
// 2,427,825 px; polished red granite 119,295 px
// (tight box r 80..180, g 20..90, b 20..80, r-g>=35,
// r-b>=15 — the box excludes family plum, whose r-b
// is -2); night mass 51.7%; the register's flagpole
// stands at the corner (4,298 non-plum px in its
// measured zone x 146..160, y 10..350, against ZERO
// in a control sky zone). LIT: exactly ONE lit window
// (the extension's band 4); the invariant is scoped
// to the DEALT-AMBER band (r>=200, 120<=g<=190,
// b<=120, r-b>=110): exactly 4,022 px on the asset,
// ALL inside the lit field x 1950..2150, y 1580..1850,
// ZERO outside (dealt bbox (2035,1652)-(2072,1780));
// the family's tight-amber core (r>=225, 165<=g<=225,
// b<=110, r-b>=130) counts ZERO px in-field and ZERO
// outside — the fill is a soft amber gradient under
// the tight line; the dealt band carries the
// invariant, both numbers disclosed (the ART-169
// shape). Boundary: TEST-VERIFIED; rides v16, not
// live v15.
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
const src = byId.get(295876023);
check('way 295876023 exists in the shipped geometry', Boolean(src));
check('stored name is exactly "312 Main"', src && src.name === '312 Main', src && src.name);
const distinct = new Set(src.points.map(p => p.join(',')));
check('polygon has exactly 11 distinct nodes', distinct.size === 11, `${distinct.size}`);
check('registry maps 295876023 to 312-main', BUILDING_ART.get(295876023) === '312-main');
check('registry now holds 167 footprints', BUILDING_ART.size === 167, `${BUILDING_ART.size}`);

const named = DTES_BUILDINGS.filter(b => b.name);
const dressedNamed = named.filter(b => BUILDING_ART.has(Number(b.id)));
check('audit: exactly 164 of 353 named polygons dressed', named.length === 353 && dressedNamed.length === 164,
  `${dressedNamed.length}/${named.length}`);
check('null example moved on: Leeson, Dickie, Gross & Co. Warehouse (136258919) is not dressed',
  buildingArtKey(byId.get(136258919)) === null);

const file = path.join(repoRoot, 'client', 'assets', 'buildings', '312-main.png');
check('asset 312-main.png exists', existsSync(file));
const raw = readFileSync(file);
check('asset sha256 matches the ART-173 receipt',
  createHash('sha256').update(raw).digest('hex') === 'ac38a6b55d301b2189af2183b0bb065e3829c639add1ded5884b49d15c93a750');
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
check('heightPx follows the ID-based formula (50)', heightPx('295876023') === 50, `${heightPx('295876023')}`);
check('asset is exactly 2x the draw rect',
  width === Math.round(2 * bw) && height === Math.round(2 * (bh + heightPx('295876023'))),
  `${width}x${height} vs ${Math.round(2 * bw)}x${Math.round(2 * (bh + 50))}`);

const total = width * height;
const dist = (i, r, g, b) => Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i + 1] - g), Math.abs(pixels[i + 2] - b));
let painted = 0, stone = 0, glass = 0, granite = 0, nightMass = 0, pole = 0;
let daIn = 0, daOut = 0, taIn = 0, taOut = 0;
for (let p = 0, i = 0; p < total; p += 1, i += 4) {
  const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
  if (dist(i, 89, 25, 91) > 12) painted += 1;
  if (r > 190 && g > 180 && b > 170 && Math.abs(r - g) < 30) stone += 1;
  if (r < 70 && g < 75 && b < 85) glass += 1;
  if (r >= 80 && r <= 180 && g >= 20 && g <= 90 && b >= 20 && b <= 80 && r - g >= 35 && r - b >= 15) granite += 1;
  if (r + g + b < 300) nightMass += 1;
  const x = p % width, y = Math.floor(p / width);
  if (x >= 146 && x <= 160 && y >= 10 && y <= 350 && dist(i, 89, 25, 91) > 12) pole += 1;
  const inField = x >= 1950 && x <= 2150 && y >= 1580 && y <= 1850;
  if (r >= 200 && g >= 120 && g <= 190 && b <= 120 && r - b >= 110) {
    if (inField) daIn += 1; else daOut += 1;
  }
  if (r >= 225 && g >= 165 && g <= 225 && b <= 110 && r - b >= 130) {
    if (inField) taIn += 1; else taOut += 1;
  }
}
check('painted share >= 78% (measured 83.5%)', painted / total >= 0.78, `${(100 * painted / total).toFixed(1)}%`);
check('pale andesite stone >= 2,200,000 px (measured 2,761,225)', stone >= 2200000, `${stone}`);
check('dark glass >= 1,900,000 px (measured 2,427,825)', glass >= 1900000, `${glass}`);
check('polished red granite >= 90,000 px (measured 119,295)', granite >= 90000, `${granite}`);
check('night mass (channel sum < 300) >= 45% (measured 51.7%)', nightMass / total >= 0.45, `${(100 * nightMass / total).toFixed(1)}%`);
check('corner flagpole present (>= 3,000 non-plum px in its zone; measured 4,298)', pole >= 3000, `${pole}`);
check('dealt-amber band count in-field is exactly 4,022 px (the one lit window)', daIn === 4022, `${daIn}`);
check('dealt-amber band count outside the lit field is ZERO', daOut === 0, `${daOut}`);
check('tight-amber core in-field is exactly ZERO (soft gradient fill — dealt band scopes the invariant)', taIn === 0, `${taIn}`);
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

console.log(failures === 0 ? 'ART-173 OK' : `ART-173: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
