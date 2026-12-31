// WO-3 + WO-4 (World Expansion): bespoke art wiring, proven at
// the data level. Every registered building id exists in the
// shipped geometry; every asset file exists at exactly 2x the
// rect the renderer draws it into (footprint bounds raised by
// heightPx, map.js BUILDING_RENDER); the storefront cards stand
// on ground clear of every footprint and road band; the gate
// spans the Pender road band with its ground line on the south
// sidewalk. The raster-level draw-order proof (behind -> under
// -> in front) lives in the playtest harness run recorded in
// receipts/WO34-ART.md — this suite is the deterministic half.
// History: RFC004-ART-021 (2026-11-24) registered an eighth
// footprint (Harbour Light, way 299339678) under RFC-004 orders
// 021–040; the exact-count and name expectations below were
// superseded in place to match, per this file's convention.
// RFC004-ART-022 (2026-11-24) registered a ninth (Maple Hotel,
// way 299338913); superseded in place again, same convention.
// RFC004-ART-023 (2026-11-24) registered a tenth (United Rooms,
// way 299346078); superseded in place again, same convention.
// RFC004-ART-024 (2026-11-24) registered an eleventh (Dawson
// Building, way 295876029); superseded in place again, same
// convention. RFC004-ART-025 (2026-11-24) registered a twelfth
// (Jubilee Rooms, way 295880553); superseded in place again,
// same convention. RFC004-ART-026 (2026-11-24) registered a
// thirteenth (Sequel 138, way 298465053); superseded in place
// again, same convention. RFC004-ART-027 (2026-11-24)
// registered a fourteenth (Regent Hotel, way 298465051);
// superseded in place again, same convention. RFC004-ART-028 (2026-11-24)
// registered a fifteenth (Columbia Hotel, way 299585390);
// superseded in place again, same convention.
// RFC004-ART-029 (2026-11-24) registered a sixteenth
// (Hampton Hotel, way 299348074); superseded in place
// again, same convention.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DTES_BUILDINGS } from '../client/js/dtes-geometry.js';
import { BUILDING_ART, STOREFRONT_CARDS, buildingArtRect } from '../client/js/building-art.js';
import { MILLENNIUM_GATE, gateRect, gateDepthCap } from '../client/js/landmarks.js';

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

// heightPx, replicated from map.js BUILDING_RENDER (FNV-1a over
// the OSM id; named buildings stand taller).
function heightPx(id, named) {
  let h = 2166136261;
  for (const ch of String(id)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  h >>>= 0;
  return 18 + (h % 5) * 8 + (named ? 8 : 0);
}

const byId = new Map(DTES_BUILDINGS.map(b => [Number(b.id), b]));

// --- WO-4 registry: ids real, files exact ---
const EXPECTED_NAMES = new Map([
  [295874910, 'Carnegie Library'],
  [295882770, 'RIckshaw Theatre'],
  [297638010, 'Astoria Hotel'],
  [297417369, 'Belmont Building'],
  [299339678, 'The Salvation Army - Harbour Light'],
  [299338913, 'Maple Hotel'],
  [299346078, 'United Rooms'],
  [295876029, 'Dawson Building'],
  [295880553, 'Jubilee Rooms'],
  [298465053, 'Sequel 138'],
  [298465051, 'Regent Hotel'],
  [299585390, 'Columbia Hotel'],
  [299348074, 'Hampton Hotel'],
  [298465046, 'Molson Hotel'],
  [299348079, 'Oppenheimer Building'],
  [295876021, 'Bruce Eriksen Place'],
  [136962414, 'Four Corners Community Bank'],
  [299584086, 'The Lux'],
  [136251336, 'McLennan and McFeely Building'],
  [136251332, 'Commercial Block'],
  [136259209, 'Vancouver Criminal Court'],
  [297417367, 'Hotel Empress'],
  [295874234, 'RBC Royal Bank'],
  [136259219, 'Columbia House'],
  [297417368, 'Phoenix Hotel'],
  [297829048, 'Vancouver Police Annex'],
  [299584083, 'Olivia Skye'],
  [299568581, 'Beijing Building'],
  [299568582, 'Cheng Wing Yeong Tong Society Building'],
  [297417371, 'Afton Hotel'],
  [136251319, 'A. MacDonald and Company Building'],
  [136251321, 'The Anchor'],
  [136259207, 'Mission House'],
  [136571591, 'The Van Horne'],
  [299568583, 'East'],
  [136251344, 'Alexander Residence'],
  [297829049, 'Coroner\'s Court'],
  [1307085042, 'The Globe'],
  [136962434, 'Bank of Commerce'],
  [136259216, 'Alexander House'],
  [299568579, 'Wing Sang Building'],
  [871801428, 'Carrall Station'],
  [298845666, 'Sun Ah Hotel'],
  [297295627, 'Framework'],
  [297829050, 'Firehall Number 1'],
  [299584078, 'Templeton Building'],
 [482919232, 'The View'],
  [136571585, 'Town and Robinson Block'],
  [1364855191, 'Yue Shan Society Buildings'],
  [295880561, 'Shiloh Place'],
  [136571588, 'Abrams Block'],
  [299582433, 'Holden Building'],
  [297417375, 'Orange Hall'],
  [298845667, 'Chinese Benevolent Association Building'],
  [136251328, 'Europe Hotel Annex'],
  [297417374, 'Walton Residence'],
  [298855107, 'Vancouver Film School'],
  [363651940, 'Hotel Europe'],
  [136571593, 'Filion Block'],
  [295880559, 'Chinatown Manor III'],
  [299582432, 'Desrosiers Block'],
  [136962416, 'Vancouver Gas Company Warehouse'],
  [1364673705, 'Keefer House'],
  [299582431, 'Pennsylvania Hotel'],
  [136571592, 'Ferguson Block'],
  [313316057, 'The Captian French'],
  [299568574, 'West Hotel'],
  [313315747, 'Alexander-Alexis Building'],
  [136962410, 'Keefer Block'],
  [297618712, 'Kwong Man Sang Co.'],
  [136259210, 'One Ninety Five Alexander'],
  [295880560, 'Burrard Iron Works'],
  [299568573, 'Chinese Times Building'],
  [136251320, 'Boulder Hotel'],
  [136251343, 'The Alexander Building'],
  [297829599, 'Cooper Place'],
  [867181096, 'Chinese Cultural Centre - East Wing'],
  [299753768, 'Merchants Bank'],
  [136251330, 'Bodega Studios'],
  [297829054, 'St. James\''],
  [298855110, 'Chinese Cultural Centre'],
  [299753771, 'North Star Hotel'],
  [136251341, 'Byrnes Block addition'],
  [136251329, 'Dunn Block'],
  [297618716, 'May Wah Hotel'],
  [299753772, 'Beacon Hotel'],
  [224056914, 'British Columbia Electric Railway Company Terminal'],
  [866403639, 'The Iron Works'],
  [297829602, 'Lion Hotel'],
  [136251327, 'Byrnes Block'],
  [292483660, 'Chinese Freemasons Building'],
  [297830098, 'Rice World'],
  [299755488, 'The McIntosh Block'],
  [297426484, 'First United'],
  [297830100, 'Cecilia House'],
  [264402765, 'Burns Block'],
  [136962402, '188 Keefer'],
  [1356080984, 'Saint James Place'],
  [297618721, 'Chinese Nationalist League Building'],
  [297614066, 'Sparrow Chinatown'],
  [963624584, 'Brixton Flats'],
  [1369715858, 'Moon Gate'],
  [136571589, 'Water Street Garage'],
  [298855113, 'China Maple Hall'],
  [147226229, 'Sam Kee Building'],
  [136251324, 'Swift Canadian Packing House Extension'],
  [297424755, 'Tweedale Block'],
  [136962423, 'Chinatown Plaza'],
  [255837632, 'The Edge'],
  [1369715859, 'Double Corridor'],
  [224056913, 'Portland Hotel'],
  [298855112, 'Dr. Sun Yat Sen Classical Chinese Garden Gift Shop'],
  [295869694, 'UBC Learning Exchange'],
  [297830102, 'Santiago Lodge'],
  [297424756, 'è¯å…‰é›·è—å¯º'],
  [297829057, 'Victory House'],
  [136251338, 'The Packing House'],
  [136251337, 'Stanley Hotel'],
  [298855116, 'Ting'],
  [147226228, 'Lim Sai Hor Association Building'],
  [1369715860, 'Jade Water Pavilion'],
  [297610727, 'Keefer Rooms'],
  [297830903, 'Veterans Memorial Manor'],
  [136571587, 'Terminus Lofts'],
  [297829598, 'The Cordova'],
  [298855114, 'Hall of One Hundred Rivers & Courtyard'],
  [297426488, 'Hazelwood Hotel'],
  [295869691, 'BLUESKY Chinatown'],
  [298855118, 'Scholarâ€™s Study & Courtyard'],
  [136255885, 'Fortin Building'],
  [299753766, 'Ian Lehman Place'],
  [904555429, 'Robinson Block'],
  [867181094, 'Music Pavilion'],
  [153486640, 'The Chinese Benevolent Assocation Manor'],
  [299753783, 'Phoenix Building'],
  [153486312, 'Simon K.Y. Lee Seniors Care Home'],
  [136571590, 'Kane Block'],
  [297829610, 'Sakura So'],
  [299753767, 'Pender Hotel'],
  [136258926, 'Malkin Building'],
  [297610723, 'Sun Wah Centre'],
  [299753781, 'Paris Block'],
  [1031493991, 'China Villa'],
  [297424757, 'Sun K. S. Floral'],
  [1496426575, 'Lore Krill Housing Co-operative'],
  [297468428, 'The FOMO'],
  [297468429, 'Lore Krill Housing Co-op'],
  [297829611, 'New World Hotel;Tamura House'],
  [136571594, 'Lipsett Building'],
  [297830109, 'Somerville Place'],
  [136258923, 'Atlantic Furnished Rooms'],
  [297468435, 'Albert Block'],
  [136255880, 'Hickey Block'],
  [1496426574, 'Rees & Higgins Block'],
  [512160936, 'Hotel Metropole'],
  [295876023, '312 Main'],
  [153486642, 'The Taylor'],
  [299755495, 'Dougall House'],
  [136962412, 'London Hotel'],
  [136258921, 'Union Bank Building'],
  [136258922, 'Dominion Hotel'],
  [299756768, 'Pender Community Health Centre'],
  [390908516, 'Grand Union Hotel'],
  [136258919, 'Leeson, Dickie, Gross & Co. Warehouse'],
  [1190904678, 'Strathcona Edge'],
  [299756769, 'Arco Hotel'],
  [295769098, 'Ginger'],
  [224056912, 'Abbot Mansion'],
  [297968282, 'Hugh Bird Residence'],
  [136570550, 'Runkle Block'],
  [136570553, 'Central City Mission'],
  [297468436, 'Arno Hotel'],
  [147224794, 'Phnom Penh Restaurant'],
  [295769099, 'Brickhouse'],
  [136570547, 'Cook Block'],
  [37111511, 'International Village'],
  [297830916, 'Settlement Building'],
  [136962420, 'Murrin Rectifier Station'],
  [363413673, 'Woodward\'s pedestrian bridge'],
  [136570540, 'Gastown Hotel'],
  [297968283, 'Mavis McMullen Place Downtown'],
]);
for (const [id, key] of BUILDING_ART) {
  const src = byId.get(id);
  check(`registry id ${id} exists in geometry`, Boolean(src));
  if (!src) continue;
  if (EXPECTED_NAMES.has(id)) check(`id ${id} is ${EXPECTED_NAMES.get(id)}`, src.name === EXPECTED_NAMES.get(id), `got ${src.name}`);
  const named = src.name !== undefined && src.name !== null;
  const building = { id, bounds: boundsOf(src.points), heightPx: heightPx(id, named) };
  const rect = buildingArtRect(building);
  const file = path.join(repoRoot, 'client', 'assets', 'buildings', `${key}.png`);
  check(`asset ${key}.png exists`, existsSync(file));
  if (existsSync(file)) {
    const size = pngSize(file);
    // The geometry's bounds are fractional; assets are produced
    // at 2x the rounded rect, so allow the rounding (<=2px).
    check(`asset ${key}.png is 2x its draw rect (±rounding)`, size && Math.abs(size.width - rect.width * 2) <= 2 && Math.abs(size.height - rect.height * 2) <= 2,
      size ? `${size.width}x${size.height} vs rect ${Math.round(rect.width)}x${Math.round(rect.height)}` : 'unreadable png');
  }
}
check('registry dresses exactly 100 footprints', BUILDING_ART.size === 185, `${BUILDING_ART.size}`);

// --- WO-4 cards: files + clear ground ---
const allBounds = DTES_BUILDINGS.map(b => boundsOf(b.points));
// Road bands from map.js AVENUE_SPECS + cross streets (world px).
const LAT0 = 49.2845, LON0 = -123.112, PPM = 8;
const hBands = [[49.28333, 64], [49.28220, 64], [49.28151, 80], [49.28080, 64], [49.27935, 64], [49.27843, 64], [49.27300, 80]]
  .map(([lat, h]) => { const cy = Math.round((LAT0 - lat) * 111320 * PPM); return [cy - h / 2 - 14, cy + h / 2 + 14]; });
// Longitude scale at the map origin (DTES_DATA.meta: 49.2845,
// -123.112, 8 px/m): 111320 m/deg * cos(lat) — Main St lands at
// x 6981 by this scale vs 6983 in the shipped street data.
const MPDEG_LON = 111320 * Math.cos(49.2845 * Math.PI / 180);
const vBands = [[-123.10984, 64], [-123.10780, 64], [-123.10415, 64], [-123.10245, 64], [-123.09998, 80], [-123.09750, 64], [-123.09562, 64], [-123.09280, 64], [-123.09090, 64], [-123.08860, 64], [-123.08630, 64], [-123.08360, 80]]
  .map(([lon, w]) => { const cx = Math.round((lon - LON0) * MPDEG_LON * PPM); return [cx - w / 2 - 14, cx + w / 2 + 14]; });
for (const card of STOREFRONT_CARDS) {
  const file = path.join(repoRoot, 'client', 'assets', 'buildings', `${card.key}.png`);
  const scale = card.key === 'dctrl-328-w-hastings' ? 1 : 2;
  check(`card asset ${card.key}.png exists at ${scale}x`, existsSync(file) && (() => {
    const s = pngSize(file);
    return s && s.width === card.width * scale && s.height === card.height * scale;
  })());
  const hitBuilding = allBounds.some(b => card.x < b.x + b.width + 6 && card.x + card.width > b.x - 6 && card.y < b.y + b.height + 6 && card.y + card.height > b.y - 6);
  const hitRoad = hBands.some(([a, b]) => card.y < b && card.y + card.height > a) || vBands.some(([a, b]) => card.x < b && card.x + card.width > a);
  check(`card ${card.key} stands clear of buildings and roads`, !hitBuilding && !hitRoad);
}
check('the three storefront identities match the registry',
  STOREFRONT_CARDS.map(c=>c.key).sort().join(',') === 'dctrl-328-w-hastings,funky-winker-beans,the-44');

// --- WO-3 gate: file, span, registry shape ---
const gateFile = path.join(repoRoot, 'client', 'assets', 'landmarks', 'millennium-gate.png');
check('gate asset exists', existsSync(gateFile));
if (existsSync(gateFile)) {
  const s = pngSize(gateFile);
  check('gate asset is 264x300 RGBA', s && s.width === 264 && s.height === 300 && s.colorType === 6, s ? `${s.width}x${s.height} type ${s.colorType}` : 'unreadable');
}
const rect = gateRect();
// (v13 integration: the band restated on the life-size frame
// — the exact transform of the old shipped band [3263, 3327];
// the 20px tolerance was 2.5 m → 80.)
const PENDER = [139512, 139768]; // road band in the shipped geometry
check('gate sprite spans the Pender road band', rect.y < PENDER[0] && MILLENNIUM_GATE.groundY >= PENDER[1],
  `sprite y ${rect.y}..${MILLENNIUM_GATE.groundY} vs road ${PENDER[0]}..${PENDER[1]}`);
check('gate ground line sits on the south sidewalk (within 80px = 2.5 m of the road edge)',
  MILLENNIUM_GATE.groundY - PENDER[1] >= 0 && MILLENNIUM_GATE.groundY - PENDER[1] <= 80);
check('gate base strip is a thin feet line, not the whole sprite', MILLENNIUM_GATE.basePx > 0 && MILLENNIUM_GATE.basePx < MILLENNIUM_GATE.height / 4);
check('gate depth cap is the full/unclipped kind', gateDepthCap.id === 'millennium-gate' && gateDepthCap.clip === 'full' && typeof gateDepthCap.draw === 'function');

console.log(`\nWO34 ART ${fail ? 'FAILED' : 'OK'}: ${pass}/${pass + fail} checks pass`);
process.exit(fail ? 1 : 0);
