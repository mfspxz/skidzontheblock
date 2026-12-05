// WO-2 headless proof — the waterfront extension + SeaBus.
// Proves, against the module and the GTFS-extracted data:
//   - the inlet is water and solid; the shore band is walkable;
//     the station apron stands as a pier over the waterline.
//   - Waterfront Station + Lonsdale Quay stand on the feed's
//     real coordinates (GTFS stops 12034 / 99958).
//   - the SeaBus series has the published shape: full regular
//     departures per day type from the feed (26SEP_20261120),
//     12-minute crossings, headways inside the feed's own range,
//     first/last sailings as published.
// Run: node tools/waterfront_test.mjs
import {
  WATERFRONT_STATION, LONSDALE_TERMINAL, SEABUS, WO7_DEATH_MESSAGE,
  waterlineYAt, isWaterPoint, isPromenadePoint, isWalkableShore,
  seabusDepartures, nextSeabus, seabusPosition, seabusShapePx,
  dealHarbourTraffic, WATERFRONT_META,
} from '../client/js/systems/waterfront.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}
const M = 32; // px per metre at the compiled frame

console.log('WO-2: terminals stand where the real ones stand (GTFS feed)');
ok(WATERFRONT_META.feedVersion === '26SEP_20261120', 'data is the WO-1 feed (26SEP_20261120)');
ok(WATERFRONT_STATION.station.lat === 49.285687 && WATERFRONT_STATION.station.lon === -123.111773,
  'Waterfront Station at the feed station point (49.285687, -123.111773)');
ok(WATERFRONT_STATION.station.x === 135202 && WATERFRONT_STATION.station.y === 122231,
  'station projects to (135202, 122231) at 32 px/m from origin 49.320/-123.170');
ok(WATERFRONT_STATION.northboundDeparture.stopId === '8035' && WATERFRONT_STATION.southboundArrival.stopId === '8038',
  'SeaBus berths are the feed platform stops 8035/8038');
ok(LONSDALE_TERMINAL.station.lat === 49.310142 && LONSDALE_TERMINAL.station.lon === -123.083309,
  'Lonsdale Quay at the feed station point (49.310142, -123.083309)');
ok(LONSDALE_TERMINAL.northboundArrival.stopId === '8036' && LONSDALE_TERMINAL.southboundDeparture.stopId === '8037',
  'Lonsdale berths are the feed stops 8036/8037');
ok(WATERFRONT_META.exceptionTrips === 24, 'exception-service SeaBus trips counted (24), not dealt');
ok(/UNKNOWN/.test(WATERFRONT_META.helijet), 'Helijet honestly UNKNOWN in the data — not placed, not invented');

console.log('WO-2: water is water, the shore walks');
const midHarbour = seabusPosition('weekday', 'northbound', 361 + 6);
ok(isWaterPoint(midHarbour.x, midHarbour.y) && !isWalkableShore(midHarbour.x, midHarbour.y),
  'mid-inlet on the crossing track is water and not walkable');
const sx = WATERFRONT_STATION.station.x;
ok(!isWaterPoint(sx, waterlineYAt(sx) + 5 * M) && isPromenadePoint(sx, waterlineYAt(sx) + 5 * M),
  'the promenade 5 m south of the waterline at the station walks and is not water');
ok(isWalkableShore(WATERFRONT_STATION.station.x, WATERFRONT_STATION.station.y),
  'the station stands on its apron');
const apronNorth = { x: sx, y: WATERFRONT_STATION.apron.y + 2 * M };
ok(isWaterPoint(apronNorth.x, apronNorth.y) && isWalkableShore(apronNorth.x, apronNorth.y),
  'the apron\'s north edge is a pier: water underneath, walkable on top');
ok(!isPromenadePoint(sx, waterlineYAt(sx) + 60 * M),
  '60 m south of the waterline is city ground, not this module\'s shore');
ok(isWalkableShore(LONSDALE_TERMINAL.station.x, LONSDALE_TERMINAL.station.y),
  'the Lonsdale landing apron walks');
const northOfLonsdale = { x: LONSDALE_TERMINAL.station.x, y: LONSDALE_TERMINAL.station.y - 500 * M / 10 };
ok(isWaterPoint(northOfLonsdale.x, northOfLonsdale.y) && !isWalkableShore(northOfLonsdale.x, northOfLonsdale.y),
  'beyond the far landing is open water — North Shore ground is not compiled (WO-7 off-map)');
ok(waterlineYAt(200000) === Math.round((49.32 - 49.2843) * 111320 * M)
  && waterlineYAt(200000) > waterlineYAt(sx),
  'east of Cambie the waterline is the port band\'s (PORT_DIALS.shoreLat) — the extension joins it');

console.log('WO-2: the SeaBus runs the published shape');
ok(SEABUS.crossingMinutes === 12, 'crossing is 12 minutes (every sailing in the feed)');
const wd = seabusDepartures('weekday', 'northbound');
ok(wd.length === 81 && wd[0] === 361 && wd[wd.length - 1] === 1486,
  'weekday northbound: 81 sailings, first 06:01, last 24:46');
const gaps = wd.slice(1).map((d, i) => d - wd[i]);
ok(Math.min(...gaps) >= 10 && Math.max(...gaps) <= 30, 'weekday headways stay inside the feed range (10–30 min)');
ok(gaps.filter((g) => g === 15).length >= 30, 'the 15-minute daytime headway dominates the weekday series');
const sb = seabusDepartures('weekday', 'southbound');
ok(sb.length === 81 && sb[0] === 347 && sb[sb.length - 1] === 1472,
  'weekday southbound: 81 sailings, first 05:47, last 24:32');
const sat = seabusDepartures('saturday', 'northbound');
ok(sat.length === 67 && sat[0] === 376 && sat[sat.length - 1] === 1522,
  'saturday northbound: 67 sailings, first 06:16, last 25:22');
const sun = seabusDepartures('sunday', 'northbound');
ok(sun.length === 57 && sun[0] === 496 && sun[sun.length - 1] === 1402,
  'sunday northbound: 57 sailings, first 08:16, last 23:22');
const nxt = nextSeabus('weekday', 'northbound', 360);
ok(nxt && nxt.departsAt === 361 && nxt.arrivesAt === 373, 'next boat after 06:00 is the 06:01, arriving 06:13');
ok(nextSeabus('weekday', 'northbound', 1487) === null, 'after the last sailing there is no next boat');
const end = seabusPosition('weekday', 'northbound', 373);
const endDistM = Math.hypot(end.x - LONSDALE_TERMINAL.northboundArrival.x, end.y - LONSDALE_TERMINAL.northboundArrival.y) / M;
ok(end.progress === 1 && endDistM < 150, `a completed crossing lands at the Lonsdale berth (${endDistM.toFixed(0)} m from the feed stop)`);
ok(seabusPosition('weekday', 'northbound', 200) === null, 'no boat mid-inlet before the first sailing');
const shape = seabusShapePx('northbound');
const shapeStartDistM = Math.hypot(shape.pts[0].x - WATERFRONT_STATION.northboundDeparture.x, shape.pts[0].y - WATERFRONT_STATION.northboundDeparture.y) / M;
ok(shapeStartDistM < 200, `the feed shape starts at the Waterfront berth (${shapeStartDistM.toFixed(0)} m)`);
ok(WO7_DEATH_MESSAGE === 'the people of north van paid them to feed you to the crabs.',
  'WO-7\'s message is carried verbatim as data');

console.log('WO-2: harbour traffic deals deterministically, on water');
const t1 = dealHarbourTraffic('2026-11-24');
const t2 = dealHarbourTraffic('2026-11-24');
ok(JSON.stringify(t1) === JSON.stringify(t2), 'same date = same harbour (port doctrine)');
ok(t1.length >= 2 && t1.every((v) => isWaterPoint(v.x, v.y) && !isWalkableShore(v.x, v.y)),
  'every dealt vessel floats on water, none on walkable shore');
ok(t1.every((v) => v.kind === 'anchored-freighter' || v.kind === 'tug'), 'traffic is freighters at anchor + working tugs');

console.log(`\nWATERFRONT: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
