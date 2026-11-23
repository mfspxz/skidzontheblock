// U-021 acceptance tests for client/js/systems/bus.js
// (headless, node). The package test: all game events
// (movement, collision, time tick) emit through a
// centralized bus with subscriber registration. Proven
// here: registration order, unsubscribe, a scripted
// movement/collision/tick sequence with its sequence
// numbers intact, wildcard delivery, payload snapshots,
// throwing-subscriber isolation, and — by grep, like the
// telemetry suite — zero network/timer surface.
import { readFileSync } from 'node:fs';
import { createEventBus, gameBus, BUS_EVENTS, WILDCARD } from '../client/js/systems/bus.js';
import { BUS_EVENTS as CONFIG_BUS_EVENTS } from '../client/js/config.js';

let failures = 0;
let checks = 0;
function check(name, cond) {
  checks += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

// --------------------------------------------- vocabulary
check('config.js BUS_EVENTS is the registry the bus re-exports', BUS_EVENTS === CONFIG_BUS_EVENTS);
check("movement event name is 'movement'", BUS_EVENTS.MOVEMENT === 'movement');
check("collision event name is 'collision'", BUS_EVENTS.COLLISION === 'collision');
check("time tick event name is 'time-tick'", BUS_EVENTS.TIME_TICK === 'time-tick');
check("wildcard is '*'", WILDCARD === '*');

// ------------------------------------ registration order
{
  const bus = createEventBus();
  const order = [];
  bus.on(BUS_EVENTS.MOVEMENT, () => order.push('first'));
  bus.on(BUS_EVENTS.MOVEMENT, () => order.push('second'));
  bus.on(BUS_EVENTS.MOVEMENT, () => order.push('third'));
  bus.emit(BUS_EVENTS.MOVEMENT, { x: 1, y: 2 });
  check('subscribers receive in registration order', order.join(',') === 'first,second,third');
  check('subscriberCount counts the type', bus.subscriberCount(BUS_EVENTS.MOVEMENT) === 3);
  check('subscriberCount totals across types', bus.subscriberCount() === 3);
}

// ------------------------------------------ the sequence
{
  const bus = createEventBus();
  const seen = [];
  for (const type of [BUS_EVENTS.MOVEMENT, BUS_EVENTS.COLLISION, BUS_EVENTS.TIME_TICK]) {
    bus.on(type, (record) => seen.push(record));
  }
  const r1 = bus.emit(BUS_EVENTS.MOVEMENT, { x: 10, y: 20, facing: 'left' });
  const r2 = bus.emit(BUS_EVENTS.COLLISION, { axis: 'x', tileX: 4, tileY: 9 });
  const r3 = bus.emit(BUS_EVENTS.TIME_TICK, { step: 1, dt: 1 / 60 });
  check('sequence is monotonic from 1', r1.seq === 1 && r2.seq === 2 && r3.seq === 3);
  check('subscribers saw the same records emit returned',
    seen[0] === r1 && seen[1] === r2 && seen[2] === r3);
  check('record types ride in order',
    seen.map((r) => r.type).join(',') === 'movement,collision,time-tick');
  check('record payloads arrive intact',
    seen[0].payload.facing === 'left' && seen[1].payload.axis === 'x' && seen[2].payload.step === 1);
  check('history holds the whole sequence', bus.records().length === 3 && bus.lastSeq() === 3);
  bus.clear();
  const r4 = bus.emit(BUS_EVENTS.TIME_TICK, { step: 2, dt: 1 / 60 });
  check('clear() empties history but seq is never reused', bus.records().length === 1 && r4.seq === 4);
}

// ------------------------------------------- unsubscribe
{
  const bus = createEventBus();
  let hits = 0;
  const handler = () => { hits += 1; };
  const unsubscribe = bus.on(BUS_EVENTS.COLLISION, handler);
  bus.emit(BUS_EVENTS.COLLISION, {});
  unsubscribe();
  bus.emit(BUS_EVENTS.COLLISION, {});
  check('the returned unsubscribe stops delivery', hits === 1);
  check('off() reports a real removal once', bus.off(BUS_EVENTS.COLLISION, handler) === false);
  bus.on(BUS_EVENTS.COLLISION, handler);
  check('off() removes a registered handler', bus.off(BUS_EVENTS.COLLISION, handler) === true);
  bus.emit(BUS_EVENTS.COLLISION, {});
  check('a removed handler stays removed', hits === 1);
}

// ---------------------------------------------- wildcard
{
  const bus = createEventBus();
  const order = [];
  bus.on(WILDCARD, (record) => order.push(`wild:${record.type}`));
  bus.on(BUS_EVENTS.MOVEMENT, () => order.push('typed'));
  bus.emit(BUS_EVENTS.MOVEMENT, {});
  bus.emit(BUS_EVENTS.TIME_TICK, {});
  check('wildcard receives every type, after the typed subscribers',
    order.join(',') === 'typed,wild:movement,wild:time-tick');
}

// --------------------------------------- payload snapshot
{
  const bus = createEventBus();
  const payload = { x: 5, nested: { hp: 10 } };
  const record = bus.emit(BUS_EVENTS.MOVEMENT, payload);
  payload.x = 999;
  payload.nested.hp = 0;
  check('records are snapshots: later mutation does not rewrite them',
    record.payload.x === 5 && record.payload.nested.hp === 10);
  check('records are frozen', Object.isFrozen(record) && Object.isFrozen(record.payload));
}

// --------------------------------- throwing subscribers
{
  const bus = createEventBus();
  const reached = [];
  bus.on(BUS_EVENTS.TIME_TICK, () => { throw new Error('boom'); });
  bus.on(BUS_EVENTS.TIME_TICK, () => reached.push('after'));
  let returned = null;
  let threw = false;
  try {
    returned = bus.emit(BUS_EVENTS.TIME_TICK, { step: 7 });
  } catch {
    threw = true;
  }
  check('a throwing subscriber never breaks emit', !threw && returned && returned.seq === 1);
  check('later subscribers still receive the record', reached.join(',') === 'after');
  const errs = bus.errors();
  check('the failure is kept on the error list with its seq',
    errs.length === 1 && errs[0].seq === 1 && errs[0].type === 'time-tick' && errs[0].message === 'boom');
}

// ------------------------------------------- shared bus
check('the shared gameBus exists and starts empty',
  gameBus && gameBus.lastSeq() === 0 && gameBus.records().length === 0);

// -------------------------------- zero network/timer surface
console.log('zero network/timer surface (grep evidence)');
const src = readFileSync(new URL('../client/js/systems/bus.js', import.meta.url), 'utf8');
const banned = ['fetch', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource',
  'http:', 'https:', 'navigator', 'socket', 'request(',
  'setTimeout', 'setInterval', 'requestAnimationFrame', 'setImmediate'];
for (const token of banned) {
  check(`module source contains no '${token}'`, !src.includes(token));
}
const importLines = src.split('\n').filter((l) => l.startsWith('import '));
check('every import is a relative local module',
  importLines.length > 0 && importLines.every((l) => /from\s+'\.\./.test(l)));

console.log(failures === 0 ? `BUS OK: ${checks} checks, ALL PASS` : `BUS FAIL: ${failures}/${checks} failed`);
process.exitCode = failures === 0 ? 0 : 1;
