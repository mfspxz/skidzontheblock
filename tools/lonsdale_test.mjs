// WO-7 headless proof — the off-map ride (Lonsdale).
// Proves, against the module + the data it consumes:
//   - the castle dressing stands on WO-2's Waterfront apron,
//     the landing dressing on WO-2's Lonsdale apron, and the
//     far shore beyond the apron is open water (WO-2 boundary).
//   - the crossing sequence is deterministic and its positions
//     ARE waterfront.js's seabusPosition (consumed, not forked).
//   - the death fires exactly under WO-7's condition — a
//     boarded northbound ride completing at Lonsdale — and
//     under no other: not before landfall, not unboarded, not
//     southbound, not on a missed last sailing, not standing
//     on either apron.
//   - the death message is byte-identical to the data carried
//     in waterfront.js (WO7_DEATH_MESSAGE) and to WO-7's text.
// Run: node tools/lonsdale_test.mjs
import {
  CASTLE, LANDING, LONSDALE_DIALS, RIDE_CAUSE, DEATH_MESSAGE,
  planRide, boardAt, rideStateAt, rideOutcome, landingScene, isLandingPoint,
} from '../client/js/systems/lonsdale.js';
import {
  WATERFRONT_STATION, LONSDALE_TERMINAL, WO7_DEATH_MESSAGE,
  seabusPosition, seabusDepartures, isWaterPoint, isWalkableShore,
} from '../client/js/systems/waterfront.js';
import LONSDALE_DATA from '../client/data/lonsdale.json' with { type: 'json' };

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; } else console.log('  ok', label);
}
const Mm = (m) => m * 32; // metres -> px at the compiled frame
const WO7_TEXT = 'the people of north van paid them to feed you to the crabs.';

console.log('WO-7: the message, byte-identical everywhere it lives');
ok(WO7_DEATH_MESSAGE === WO7_TEXT, 'waterfront.js carries WO-7’s message verbatim');
ok(LONSDALE_DATA.death.message === WO7_DEATH_MESSAGE, 'lonsdale.json death.message is byte-identical to the carried data');
ok(DEATH_MESSAGE === WO7_DEATH_MESSAGE, 'the module returns waterfront.js’s constant, not a copy');
ok(RIDE_CAUSE === 'crabs' && LONSDALE_DATA.death.cause === 'crabs', 'the WO-7 cause id is crabs (data + module agree)');

console.log('WO-7: the castle stands on the station apron');
const sa = WATERFRONT_STATION.apron;
ok(CASTLE.style === 'disney-castle', 'the dressing is the Disney castle, as ordered');
ok(CASTLE.pieces.length >= 8, `castle is dressed in pieces (${CASTLE.pieces.length})`);
ok(CASTLE.pieces.every((p) => p.x >= sa.x - Mm(2) && p.x + p.width <= sa.x + sa.width + Mm(2)
  && p.y >= sa.y - Mm(2) && p.y + p.height <= sa.y + sa.height + Mm(2)),
' every castle footprint stands on the station apron (2 m tolerance)');
const spire = CASTLE.pieces.find((p) => p.id === 'centre-spire');
ok(spire && spire.heightPx === Mm(52), 'the centre spire rises 52 m over the station');
ok(CASTLE.pieces.every((p) => p.heightPx > 0 && p.width > 0 && p.height > 0), 'every piece has real geometry');

console.log('WO-7: the far shore is the dressed landing, and only the landing');
const la = LONSDALE_TERMINAL.apron;
ok(LANDING.pieces.length >= 5, `landing is dressed (${LANDING.pieces.length} pieces)`);
ok(LANDING.pieces.every((p) => p.x >= la.x && p.x + p.width <= la.x + la.width
  && p.y >= la.y && p.y + p.height <= la.y + la.height),
'every landing piece stands on the Lonsdale apron');
ok(LANDING.pieces.some((p) => p.id === 'the-people-of-north-van'), 'the people of north van are on the landing, waiting');
const scene = landingScene();
ok(scene.ground === 'apron-only' && /uncompiled/.test(scene.beyond), 'the scene declares apron-only ground, uncompiled beyond');
const lcx = la.x + la.width / 2; const lcy = la.y + la.height / 2;
ok(isLandingPoint(lcx, lcy) && isWalkableShore(lcx, lcy), 'the apron centre is landing ground');
ok(!isLandingPoint(lcx, lcy - Mm(100)) && isWaterPoint(lcx, lcy - Mm(100)) && !isWalkableShore(lcx, lcy - Mm(100)),
  '100 m north of the apron is open water, not ground (North Shore uncompiled)');
ok(!isLandingPoint(lcx - Mm(200), lcy) && isWaterPoint(lcx - Mm(200), lcy), 'west of the apron is open water too');

console.log('WO-7: the ride — deterministic, and riding waterfront.js’s own positions');
const plan1 = planRide('northbound', 'weekday', 600); // 10:00 weekday
const plan2 = planRide('northbound', 'weekday', 600);
ok(plan1.ok && JSON.stringify(plan1) === JSON.stringify(plan2), 'planning the same minute twice deals the same ride');
const ride = plan1.ride;
ok(ride.arrivesAt - ride.departsAt === 12, 'the crossing takes the feed’s 12 minutes');
const mid = rideStateAt(ride, ride.departsAt + 6);
const wfMid = seabusPosition('weekday', 'northbound', ride.departsAt + 6);
ok(mid.phase === 'crossing' && wfMid && mid.position.x === wfMid.x && mid.position.y === wfMid.y
  && mid.position.progress === wfMid.progress,
'mid-crossing position IS seabusPosition (consumed, not forked)');
ok(JSON.stringify(rideStateAt(ride, ride.departsAt + 6)) === JSON.stringify(mid), 'the crossing state is deterministic');
ok(rideStateAt(ride, ride.departsAt - 1).phase === 'waiting', 'before departure the ride waits at the berth');
ok(seabusDepartures('weekday', 'northbound').includes(ride.departsAt), 'the ride sails on a published departure');

console.log('WO-7: boarding is at the berth, on a real sailing');
const berth = WATERFRONT_STATION.northboundDeparture;
ok(boardAt(berth.x, berth.y, 'weekday', 600).ok, 'standing on the berth boards');
ok(boardAt(berth.x + Mm(LONSDALE_DIALS.boardRadiusM) + 1, berth.y, 'weekday', 600).reason === 'too-far-from-berth',
  'one metre past the board radius does not board');
const sundayPlan = boardAt(berth.x, berth.y, 'sunday', 420);
ok(sundayPlan.ok && sundayPlan.ride.departsAt === 496,
  'Sunday 07:00 plans the first sailing of the day (08:16) — the day types are the feed’s');
ok(boardAt(berth.x, berth.y, 'weekday', 1500).reason === 'no-sailing',
  'after the last sailing (25:00) the berth boards nobody');

console.log('WO-7: the killing — exactly WO-7’s condition, and no other');
const death = rideOutcome(ride, ride.arrivesAt);
ok(death && death.dead === true && death.cause === 'crabs', 'a completed boarded crossing kills, cause crabs');
ok(death.message === WO7_DEATH_MESSAGE && death.message === WO7_TEXT, 'the death leaves WO-7’s message, verbatim');
ok(death.x === LONSDALE_TERMINAL.northboundArrival.x && death.y === LONSDALE_TERMINAL.northboundArrival.y,
  'the death lands at the Lonsdale berth');
ok(rideOutcome(ride, ride.arrivesAt - 1) === null, 'one minute before landfall: still alive');
ok(rideOutcome(ride, ride.departsAt) === null, 'at the departure minute: still alive');
ok(rideOutcome(ride, ride.departsAt + 6) === null, 'mid-crossing: still alive');
ok(rideOutcome(null, ride.arrivesAt) === null, 'no ride, no death — a sailing completing unboarded kills nobody');
ok(planRide('southbound', 'weekday', 600).ok === false
  && planRide('southbound', 'weekday', 600).reason === 'no-living-boarding-at-lonsdale',
'there is no southbound ride to die on — no living boarding at Lonsdale');
ok(planRide('northbound', 'weekday', 1500).ok === false
  && planRide('northbound', 'weekday', 1500).reason === 'no-sailing',
'missing the last sailing strands you alive at Waterfront');
const boarded = boardAt(berth.x, berth.y, 'weekday', 600).ride;
ok(rideOutcome(boarded, (boarded.departsAt + boarded.arrivesAt) / 2) === null,
  'a boarded ride mid-crossing has not killed yet');

console.log(`\nLONSDALE (WO-7): ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
