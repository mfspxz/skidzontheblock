// Run with node tools/street_anchors_test.mjs. Exercise the real street,
// stall, census, witness and patrol code without a server or live weather.
import assert from 'node:assert/strict';

globalThis.fetch = async () => new Response(null, { status: 503 });
globalThis.window = { addEventListener() {}, removeEventListener() {} };
globalThis.document = {
  getElementById: () => null, querySelectorAll: () => [],
  addEventListener() {}, removeEventListener() {},
};
Date.now = () => Date.UTC(2026, 10, 23, 4); // 20:00 in Vancouver
const { Map: city } = await import('../client/js/map.js');
const { Economy } = await import('../client/js/systems/economy.js');
const { dealStallCrowds, STALL_CROWDS } = await import('../client/js/npc.js');
const { createWitnessSystem } = await import('../client/js/systems/witness.js');
const { visibilityOfBody } = await import('../client/js/systems/stealth.js');
const { darknessAt } = await import('../client/js/ui.js');
const { Entities } = await import('../client/js/v1-entities.js');

function road(name) {
  const matches = [...city.crossStreets, ...city.streets].filter(r => r.name === name);
  assert.equal(matches.length, 1, name);
  return matches[0];
}
const ppm = city.pixelsPerMeter;
const { stall } = Economy;
const census = STALL_CROWDS.find(r => r.id === 'pigeon-park-stall');
assert.ok(census);
const offset = Math.hypot(stall.x - census.stall.x, stall.y - census.stall.y);
// The census stores rounded map coordinates. A tenth of a metre allows
// that rounding while rejecting a shift by even one parking space.
assert.ok(offset < 0.1 * ppm, `stall is ${offset / ppm} m from its own crowd anchor`);
assert.equal(city.stallAnchor.x, road('Carrall Street').centerX + Math.round(11.25 * ppm));
assert.equal(city.stallAnchor.y, road('Hastings Street').centerY + Math.round(10.625 * ppm));
const stops = ['Cambie Street', 'Carrall Street', 'Main Street', 'Heatley Avenue', 'Clark Drive'];
assert.deepEqual(city.busStops.map(s => s.name), stops.map(name => name + ' / Hastings'));
assert.deepEqual(city.busStops.map(s => s.x), stops.map(name => road(name).centerX));
for (const [spawnName, streetName] of [
  ['Hastings at Cambie', 'Cambie Street'], ['Hastings at Main', 'Main Street'],
  ['Cordova at Carrall', 'Carrall Street'], ['Main Street–Science World', 'Main Street'],
]) {
  const spawn = city.spawnPoints.find(s => s.name === spawnName);
  assert.ok(spawn && Math.abs(spawn.x - road(streetName).centerX) < 15 * ppm, spawnName);
}
const south = road('Keefer Street').centerY + 12 * ppm;
assert.equal(city.getZone(road('Gore Avenue').centerX - 12 * ppm, south), 'Chinatown');
assert.notEqual(city.getZone(road('Gore Avenue').centerX + 12 * ppm, south), 'Chinatown');

// Use this particular act and guard. Ambient streetlife can independently
// alert the same witness, so generic awareness alone cannot prove sight.
const crowd = dealStallCrowds({ minuteOfDay: 20 * 60 });
const guard = crowd.find(b => b.crowdId === census.id && b.faction === 'SECURITY');
assert.ok(guard);
const witnesses = createWitnessSystem();
// The census uses wall time. Player visibility follows the independent
// opening game hour (v1.js), as in the full integration test.
const { CONFIG } = await import('../client/js/config.js');
const light = 1 - darknessAt(CONFIG.DAY.startHour);
const { visibility } = visibilityOfBody({ vx: 0, vy: 0, carryingOpenly: true }, light);
const act = { id: 'stall-geometry', kind: 'dealing', x: stall.x, y: stall.y, visibility };
for (let i = 0; i < 150; i++) witnesses.observe(act, crowd, { dtS: 1 / 60 });
const report = witnesses.travellingReports().find(r => r.actId === act.id && r.witnessId === guard.id);
assert.ok(report, 'the on-duty guard can report a serve at the actual stall');

// Run a real patrol step with the same truck on Main and on the former
// positional lookup (Cambie). The turn belongs only to Main.
const state = { inventory: {}, merchCooldown: 0, suspicion: 0 };
Entities.init({ game: {}, getState: () => state, notify() {}, showDialogue() {} });
const truck = Entities.getDebug().serviceVehicles.find(v => v.type === 'garbage');
assert.ok(truck);
for (const [street, turn] of [['Main Street', 35], ['Cambie Street', 0]]) {
  truck.x = road(street).centerX;
  truck.y = 2000;
  Entities.update(1 / 60, state);
  assert.equal(truck.y, 2000 + turn, 'city truck at ' + street);
}
console.log('STREET ANCHORS OK', JSON.stringify({ offsetPx: offset, stall, witness: report.witnessId, stops }));

// A western block must not be generated twice as the street set expands.
const lots = city.buildings.filter(b => b.id > 900000000 && b.id < 900001000).map(b => b.bounds);
assert.ok(lots.length > 0);
for (const [i,a] of lots.entries()) for (const b of lots.slice(i+1)) {
  assert.ok(a.x+a.width<=b.x || b.x+b.width<=a.x || a.y+a.height<=b.y || b.y+b.height<=a.y,
    'overlapping west lots');
}
console.log('Non-overlapping west lots', lots.length);
