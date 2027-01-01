// Acceptance for the night-bus arrival observer (lane A). Node-only: the
// observer is a pure reducer, so the fixture feeds recorded frames instead
// of booting the world.
import assert from 'node:assert/strict';
import {
  createVisitObserver, observeVisits, visitState, restoreVisitState, VISIT_CONFIG,
} from '../client/js/systems/night-bus-visit.js';

let checks = 0;
let failures = 0;
function ok(name, fn) {
  checks += 1;
  try { fn(); console.log(`PASS ${name}`); }
  catch (err) { failures += 1; console.log(`FAIL ${name} — ${err.message}`); }
}

const STOPS = [
  { id: 'hastings-0', name: 'Cambie Street / Hastings', x: 1000, y: 5000, route: '14 / R5' },
  { id: 'hastings-1', name: 'Carrall Street / Hastings', x: 3000, y: 5000, route: '20 / 16' },
  { id: 'hastings-2', name: 'Main Street / Hastings', x: 5000, y: 5000, route: '14 / R5' },
];

function bus(id, x, { dwelling = false, kind = 'bus', routeId = 'R5', tripId = null, bearing = 90, speed = 4 } = {}) {
  return { id, routeId, tripId, kind, label: routeId, x, y: 5000, bearing, speed, dwelling, atStopIndex: 0, simulated: true };
}

// A bus that arrives, dwells `dwell` frames, then drives off.
function runPast(state, startMs, vehiclesAt, dwell, day = 41) {
  const visits = [];
  let ms = startMs;
  for (const frame of vehiclesAt(dwell)) {
    const delta = observeVisits(state, frame, STOPS, ms, day);
    visits.push(...delta.visits);
    ms += 16;
  }
  return { visits, endMs: ms };
}

const approachThenDwellThenLeave = (id, stopX, dwell) => () => {
  const frames = [];
  for (let i = 6; i > 0; i -= 1) frames.push([bus(id, stopX - i * 90)]); // rolling in
  for (let i = 0; i < dwell; i += 1) frames.push([bus(id, stopX, { dwelling: true, speed: 0 })]);
  for (let i = 1; i <= 6; i += 1) frames.push([bus(id, stopX + i * 90)]); // rolling away
  return frames;
};

ok('one arrival at one stop counts exactly once', () => {
  const state = createVisitObserver();
  const { visits } = runPast(state, 1000, approachThenDwellThenLeave('v1', 1000, 30), 30);
  assert.equal(visits.length, 1, `got ${visits.length}`);
  assert.equal(visits[0].stop, 'hastings-0');
  assert.equal(visits[0].route, 'R5');
  assert.equal(visits[0].ordinal, 1);
  assert.equal(visits[0].vehicle, 'v1');
  assert.equal(visits[0].day, 41);
  assert.deepEqual(visits[0].point, { x: 1000, y: 5000 });
});

ok('the contract fields are all present and typed', () => {
  const state = createVisitObserver();
  const { visits } = runPast(state, 1000, approachThenDwellThenLeave('v9', 5000, 4), 4);
  const v = visits[0];
  for (const field of ['day', 'route', 'direction', 'vehicle', 'trip', 'stop', 'ordinal', 'atMs', 'point']) {
    assert.ok(field in v, `missing ${field}`);
  }
  assert.equal(typeof v.day, 'number');
  assert.equal(typeof v.atMs, 'number');
  assert.ok([1, -1].includes(v.direction), `direction ${v.direction}`);
  assert.equal(v.trip, null, 'sim trips are null, not invented');
});

ok('600 dwell frames still count once', () => {
  const state = createVisitObserver();
  const { visits } = runPast(state, 1000, approachThenDwellThenLeave('v2', 3000, 600), 600);
  assert.equal(visits.length, 1, `600 dwelling frames produced ${visits.length} visits`);
});

ok('two same-minute buses both count', () => {
  const state = createVisitObserver();
  const t0 = 60_000;
  // Two different routes, same stop, inside the same minute of the clock.
  const a = runPast(state, t0, approachThenDwellThenLeave('vA', 5000, 20), 20);
  const b = runPast(state, t0 + 21_000, approachThenDwellThenLeave('vB', 5000, 20, ), 20);
  assert.equal(a.visits.length + b.visits.length, 2, 'the second bus was swallowed');
  const ordinals = [...a.visits, ...b.visits].map((v) => v.ordinal).sort();
  assert.deepEqual(ordinals, [1, 2], `ordinals ${ordinals}`);
  assert.ok(b.visits[0].atMs - a.visits[0].atMs < 60_000, 'fixture is not same-minute');
});

ok('an express that never dwells counts zero', () => {
  const state = createVisitObserver();
  const frames = () => {
    const out = [];
    for (let i = 12; i >= -12; i -= 1) out.push([bus('express', 5000 + i * 120, { speed: 11 })]);
    return out;
  };
  const { visits } = runPast(state, 1000, frames, 0);
  assert.equal(visits.length, 0, 'a bus through the stop was counted as an arrival');
});

ok('a loop that comes back counts again', () => {
  const state = createVisitObserver();
  const first = runPast(state, 1000, approachThenDwellThenLeave('loop', 1000, 10), 10);
  const second = runPast(state, 90_000, approachThenDwellThenLeave('loop', 1000, 10), 10);
  assert.equal(first.visits.length, 1);
  assert.equal(second.visits.length, 1, 'the same vehicle returning was refused');
  assert.equal(second.visits[0].ordinal, 2, 'the loop did not advance the ordinal');
});

ok('a dwell shorter than the debounce is jitter, not an arrival', () => {
  const state = createVisitObserver({ dwellFrames: 3 });
  const frames = () => [[bus('v3', 1000, { dwelling: true, speed: 0 })], [bus('v3', 1000)]];
  const { visits } = runPast(state, 1000, frames, 0);
  assert.equal(visits.length, 0);
});

ok('skytrain and seabus are not bus arrivals', () => {
  const state = createVisitObserver();
  let ms = 1000;
  for (const kind of ['skytrain', 'seabus']) {
    const frames = () => {
      const out = [];
      for (let i = 0; i < 20; i += 1) out.push([bus(`k-${kind}`, 1000, { dwelling: true, speed: 0, kind })]);
      return out;
    };
    const { visits } = runPast(state, ms, frames, 20);
    ms += 20 * 16 + 1000;
    assert.equal(visits.length, 0, `${kind} produced an arrival`);
  }
  assert.ok(state.stats.rejected.kind >= 40, 'non-bus kinds were not tallied');
});

ok('a vehicle off the grid never counts', () => {
  const state = createVisitObserver();
  const frames = () => Array.from({ length: 20 }, () => [bus('ghost', null, { dwelling: true, speed: 0 })]);
  const { visits } = runPast(state, 1000, frames, 20);
  assert.equal(visits.length, 0);
  assert.ok(state.stats.rejected.offGrid >= 20);
});

ok('stale replay does not retrigger', () => {
  const state = createVisitObserver();
  const live = runPast(state, 100_000, approachThenDwellThenLeave('v4', 3000, 10), 10);
  assert.equal(live.visits.length, 1);
  // Feed jumps backwards (rewound recording / restored session).
  const back = observeVisits(state, [bus('v4', 3000, { dwelling: true, speed: 0 })], STOPS, 50_000, 41);
  assert.equal(back.visits.length, 0, 'a rewound clock produced an arrival');
  assert.equal(state.stats.rejected.rewound, 1);
});

ok('a bus that vanishes mid-dwell is cancelled, not counted', () => {
  const state = createVisitObserver({ staleMs: 500 });
  observeVisits(state, [bus('v5', 5000, { dwelling: true, speed: 0 })], STOPS, 1000, 41);
  const later = observeVisits(state, [], STOPS, 5000, 41);
  assert.equal(later.visits.length, 0);
  assert.equal(state.stats.cancelled, 1, 'the pending dwell was not cancelled');
});

ok('a bus that vanishes after arriving closes as lost', () => {
  const state = createVisitObserver({ staleMs: 500 });
  let ms = 1000;
  let visits = 0;
  // Dwell only — no drive-off frames — so the only way the visit can close is
  // the feed dropping it.
  for (let i = 0; i < 6; i += 1) visits += observeVisits(state, [bus('v6', 5000, { dwelling: true, speed: 0 })], STOPS, ms += 16, 41).visits.length;
  assert.equal(visits, 1);
  const later = observeVisits(state, [], STOPS, ms + 4000, 41);
  assert.equal(later.closed.length, 1, 'the visit never closed');
  assert.equal(later.closed[0].reason, 'lost');
});

ok('replayed frames at the same clock do not double count', () => {
  const state = createVisitObserver();
  const dwellFrame = [bus('v7', 1000, { dwelling: true, speed: 0 })];
  let total = 0;
  for (let i = 0; i < 12; i += 1) total += observeVisits(state, dwellFrame, STOPS, 1000 + i * 16, 41).visits.length;
  // A stutter in the feed re-delivers frames it already delivered. Same clock,
  // same records: still one arrival.
  for (let i = 0; i < 40; i += 1) total += observeVisits(state, dwellFrame, STOPS, 1000 + 11 * 16, 41).visits.length;
  assert.equal(total, 1, `replay produced ${total} visits`);
});

ok('same frames give the same visits (determinism)', () => {
  const trace = approachThenDwellThenLeave('v8', 3000, 14);
  const run = () => {
    const state = createVisitObserver();
    const out = [];
    let ms = 1000;
    for (const frame of trace()) { out.push(...observeVisits(state, frame, STOPS, ms += 16, 41).visits); }
    return out;
  };
  assert.deepEqual(run(), run());
});

ok('save/restore keeps ordinals and drops pending debounces', () => {
  const state = createVisitObserver();
  runPast(state, 1000, approachThenDwellThenLeave('v10', 5000, 8), 8);
  const saved = JSON.parse(JSON.stringify(visitState(state)));
  const fresh = createVisitObserver();
  restoreVisitState(fresh, saved);
  const again = observeVisits(fresh, [bus('v10', 5000, { dwelling: true, speed: 0 })], STOPS, 50_000, 42);
  assert.equal(again.visits.length, 0, 'a half-finished dwell survived the reload');
  const next = runPast(fresh, 60_000, approachThenDwellThenLeave('v11', 5000, 8), 8, 42);
  assert.equal(next.visits[0].ordinal, 2, `ordinal ${next.visits[0]?.ordinal} did not continue past the save`);
});

ok('tracked set stays bounded under a flood', () => {
  const state = createVisitObserver({ maxTracked: 8 });
  const frame = Array.from({ length: 60 }, (_, i) => bus(`flood-${i}`, 1000 + (i % 3) * 2000, { dwelling: true, speed: 0 }));
  for (let f = 0; f < 6; f += 1) observeVisits(state, frame, STOPS, 1000 + f * 16, 41);
  assert.ok(state.tracked.size <= 8, `tracked ${state.tracked.size}`);
});

ok('the shipped default radius is the world frame, not the old 8 px/m one', () => {
  assert.ok(VISIT_CONFIG.arrivalRadiusPx >= 96 && VISIT_CONFIG.arrivalRadiusPx <= 320,
    `arrivalRadiusPx ${VISIT_CONFIG.arrivalRadiusPx} is not a 32 px/m figure`);
});

console.log(`\nNIGHT BUS VISIT: ${checks - failures}/${checks} checks pass, ${failures} failures`);
process.exit(failures ? 1 : 0);
