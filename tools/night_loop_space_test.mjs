// Headless proof — S6b F1 (Session One finding F1): diggers can
// never dig in the shipped loop. Digger routes live in sleep.js's
// route frame (1000×920); the loop's placements live in map.js's
// world pixels (220,589×181,675 at the 32 px/m life-size frame;
// 21,494×13,804 when this suite was written), >1,000 px from any
// route point — Session One measured 0 digs in 2,400 dealt
// nights. The fix is
// the seam in main.js's beginNightSleep: the placement is
// projected into route space (projectPlacementToRouteSpace —
// uniform scale, letterboxed, dig math untouched) for the
// simulation only; the sleeper's rendered record keeps world
// coordinates.
// This suite drives the loop's OWN placements (the four spots
// main.js registers from Map.spawnPoints, plus in-place collapse
// placements at the spawn points) through that exact seam.
// Run: node tools/night_loop_space_test.mjs
import { Map } from '../client/js/map.js';
import { createAccount, createCharacter } from '../client/js/stain.js';
import {
  ROUTE_SPACE, projectPlacementToRouteSpace, createSpot, createSpotRegistry,
  placementFor, simulateNight, SLEEP_DIALS,
} from '../client/js/sleep.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

console.log('S6b F1: the route frame and the projection seam');
ok(ROUTE_SPACE.width === 1000 && ROUTE_SPACE.height === 920,
  'route frame is the routes\' own extent (1000×920)');
{
  // A real loop placement inside the DTES slice (the Hastings &
  // Main spawn). The original fixture point (4650, 2747) was an
  // old-frame coordinate; at the 32 px/m frame that ground is
  // open territory north-west of the slice, off every route.
  const sx = Map.spawnPoints[1].x;
  const sy = Map.spawnPoints[1].y;
  const world = { kind: 'spot', spotId: 'x', tier: 'squat', zone: 'core', x: sx, y: sy, physics: null };
  const p = projectPlacementToRouteSpace(world, Map);
  ok(world.x === sx && world.y === sy, 'projection does not mutate the world placement');
  ok(p.tier === 'squat' && p.spotId === 'x' && p.kind === 'spot',
    'projection carries tier/spotId/kind through unchanged');
  ok(p.x >= 0 && p.x <= ROUTE_SPACE.width && p.y >= 0 && p.y <= ROUTE_SPACE.height,
    'projected placement lands inside the route frame');
  ok(projectPlacementToRouteSpace(world, null) === world,
    'no world extents → placement passes through (module callers unaffected)');
}

// The loop's spot registry, exactly as main.js builds it.
const spotRegistry = createSpotRegistry([
  createSpot({ id: 'spot-shelter-carnegie', zone: 'core', x: Map.spawnPoints[0].x, y: Map.spawnPoints[0].y, tier: 'shelter', label: 'Carnegie shelter bed' }),
  createSpot({ id: 'spot-doorway-main', zone: 'core', x: Map.spawnPoints[1].x, y: Map.spawnPoints[1].y, tier: 'doorway', label: 'Main St doorway' }),
  createSpot({ id: 'spot-couch-cordova', zone: 'core', x: Map.spawnPoints[2].x, y: Map.spawnPoints[2].y, tier: 'couch', label: 'Cordova couch (a favour owed)' }),
  createSpot({ id: 'spot-squat-pigeon', zone: 'core', x: Map.spawnPoints[4].x, y: Map.spawnPoints[4].y, tier: 'squat', label: 'Pigeon Park squat' }),
]);

function loopPlacement(spotId, atSpawnIdx = 0) {
  const character = createCharacter('loop');
  character.zone = 'core';
  character.x = Map.spawnPoints[atSpawnIdx].x;
  character.y = Map.spawnPoints[atSpawnIdx].y;
  if (spotId) character.sleepSpotId = spotId;
  return placementFor(character, spotRegistry);
}

const NIGHTS = 600;
function runArm(label, placement, project) {
  let digs = 0; let dugNights = 0; let exposureNights = 0; let causeOk = true;
  for (let i = 0; i < NIGHTS; i += 1) {
    const account = createAccount(0);
    const character = createCharacter('loop');
    character.cash = 1000; character.zone = 'core';
    const sim = project ? projectPlacementToRouteSpace(placement, Map) : placement;
    const report = simulateNight({ account, character, placement: sim, seed: 41000 + i });
    digs += report.digs.length;
    if (report.dug) dugNights += 1;
    if (report.exposures.some((e) => e.exposure > 0)) exposureNights += 1;
    for (const d of report.digs) {
      if (!d.diggerId || !d.routeId || typeof d.hour !== 'number'
        || !(d.exposure >= SLEEP_DIALS.detectionThreshold) || !d.cause) causeOk = false;
    }
  }
  console.log(`  ${label}: ${digs} digs, ${dugNights} dug nights, ${exposureNights} exposure nights / ${NIGHTS}`);
  return { digs, dugNights, exposureNights, causeOk };
}

console.log('S6b F1: the regression guard — unprojected, the loop still cannot be dug');
{
  const raw = runArm('squat (world px, no projection)', loopPlacement('spot-squat-pigeon'), false);
  ok(raw.digs === 0 && raw.exposureNights === 0,
    'world-pixel placements see zero digs and zero exposure (the F1 defect, reproduced)');
}

console.log('S6b F1: through the seam, dealt nights reach loop sleepers');
const arms = [
  ['shelter spot', loopPlacement('spot-shelter-carnegie')],
  ['doorway spot', loopPlacement('spot-doorway-main')],
  ['couch spot', loopPlacement('spot-couch-cordova')],
  ['squat spot', loopPlacement('spot-squat-pigeon')],
  ['in-place at Hastings & Main', loopPlacement(null, 1)],
  ['in-place at Pigeon Park', loopPlacement(null, 4)],
];
let totalDigs = 0; let totalExposureNights = 0; let allCausesOk = true;
const perArm = {};
for (const [label, placement] of arms) {
  const r = runArm(label, placement, true);
  perArm[label] = r;
  totalDigs += r.digs;
  totalExposureNights += r.exposureNights;
  if (!r.causeOk) allCausesOk = false;
}
ok(totalDigs > 0, `digs occur across dealt nights in the shipped loop's placements (${totalDigs} total)`);
ok(perArm['doorway spot'].digs > 0 && perArm['squat spot'].digs > 0,
  'the rough spots (doorway, squat) are genuinely dug');
ok(perArm['in-place at Hastings & Main'].digs > 0,
  'a body collapsed in the street at Hastings & Main is dug');
ok(totalExposureNights > 0,
  `exposure records accumulate (${totalExposureNights} nights with exposure > 0) — T4's cause half has evidence again`);
ok(allCausesOk, 'every dig names digger, route, hour and exposure at/over threshold');

console.log('S6b F1: determinism survives the seam');
{
  const placement = loopPlacement('spot-squat-pigeon');
  const run = () => {
    const account = createAccount(0);
    const character = createCharacter('loop');
    character.cash = 1000; character.zone = 'core';
    return simulateNight({
      account, character,
      placement: projectPlacementToRouteSpace(placement, Map),
      seed: '2026-11-22:0:replay',
    });
  };
  const a = run(); const b = run();
  ok(JSON.stringify(a) === JSON.stringify(b),
    'same dealt night + same loop spot = identical report through the projection');
}

console.log(`\nNIGHT LOOP SPACE: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
