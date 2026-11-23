// TRANSIT FARE (U-065, Closure Lane D) — the boarding
// model settles the fare at the boarding moment, through
// the host's purse gate, chance-doctrine clean: the price
// is the fareCents dial, paying is the purse's arithmetic,
// evading is a dealt choice with the fixed evasionHeat
// cost named on its event. No gate = unmetered (module
// composition). A refused bus is not re-asked while it
// dwells; the next bus is a fresh ask. Alighting is free.
// Run: node tools/transit_fare_test.mjs
import {
  TRANSIT_CONFIG, createBoarding, beginWait, updateBoarding,
  attachFareGate, setFareMode,
} from '../client/js/transit.js';

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

const cfg = { ...TRANSIT_CONFIG };
const STOPS = [
  { id: 'a', name: 'A / Hastings', x: 0, y: 0, routes: ['R5'] },
  { id: 'b', name: 'B / Hastings', x: 500, y: 0, routes: ['R5'] },
];
const busAt = (id, stop) => ({
  id, routeId: 'R5', kind: 'bus', x: stop.x, y: stop.y,
  speed: 0, dwelling: true, simulated: true,
});

// --- unmetered: no gate attached --------------------------
{
  const b = createBoarding(cfg);
  beginWait(b, STOPS[0]);
  const events = updateBoarding(b, [busAt('v1', STOPS[0])], STOPS, cfg);
  const boarded = events.find((e) => e.type === 'boarded');
  check('unmetered boarding still boards', b.phase === 'riding' && !!boarded);
  check('unmetered boarded event carries fareCents 0 / fareMode unmetered',
    boarded?.fareCents === 0 && boarded?.fareMode === 'unmetered', JSON.stringify(boarded));
  check('unmetered emits no fare events', !events.some((e) => e.type.startsWith('fare-')));
}

// --- paid: the gate is charged exactly the dial -----------
{
  const b = createBoarding(cfg);
  const calls = [];
  attachFareGate(b, (cents, ride) => { calls.push({ cents, ride }); return { ok: true }; });
  beginWait(b, STOPS[0]);
  const events = updateBoarding(b, [busAt('v2', STOPS[0])], STOPS, cfg);
  const paid = events.find((e) => e.type === 'fare-paid');
  const boarded = events.find((e) => e.type === 'boarded');
  check('paying rider boards', b.phase === 'riding');
  check('gate charged exactly the fareCents dial (310)', calls.length === 1 && calls[0].cents === 310,
    JSON.stringify(calls));
  check('gate was told the ride (vehicle, route, stop)',
    calls[0]?.ride.vehicleId === 'v2' && calls[0]?.ride.routeId === 'R5' && calls[0]?.ride.stopId === 'a');
  check('fare-paid event precedes boarded, both carry the fare',
    events.indexOf(paid) < events.indexOf(boarded) && paid?.fareCents === 310 && boarded?.fareMode === 'paid');
  // ride to B and alight: no second charge, ever
  const alight = updateBoarding(b, [busAt('v2', STOPS[1])], STOPS, cfg);
  check('alighting at the next stop is free (gate still called once)',
    alight.some((e) => e.type === 'alighted') && calls.length === 1, `calls=${calls.length}`);
}

// --- refused: no ride, no re-ask while it dwells ----------
{
  const b = createBoarding(cfg);
  let calls = 0;
  attachFareGate(b, () => { calls += 1; return { ok: false, reason: 'insufficient-fare' }; });
  beginWait(b, STOPS[0]);
  const first = updateBoarding(b, [busAt('v3', STOPS[0])], STOPS, cfg);
  check('refused rider does not board', b.phase === 'waiting' && !first.some((e) => e.type === 'boarded'));
  const refused = first.find((e) => e.type === 'fare-refused');
  check('fare-refused names the purse reason and the price',
    refused?.reason === 'insufficient-fare' && refused?.fareCents === 310, JSON.stringify(refused));
  const second = updateBoarding(b, [busAt('v3', STOPS[0])], STOPS, cfg);
  check('the dwelling refused bus is not re-asked (gate called once, no repeat events)',
    calls === 1 && second.length === 0, `calls=${calls} events=${second.length}`);
  const third = updateBoarding(b, [busAt('v4', STOPS[0])], STOPS, cfg);
  check('the NEXT bus is a fresh ask', calls === 2 && third.some((e) => e.type === 'fare-refused'));
}

// --- evasion: a dealt choice, fixed named heat ------------
{
  const b = createBoarding(cfg);
  let calls = 0;
  attachFareGate(b, () => { calls += 1; return { ok: true }; });
  check('setFareMode accepts evade', setFareMode(b, 'evade').ok === true);
  check('setFareMode refuses invented modes', setFareMode(b, 'teleport').ok === false && b.fareMode === 'evade');
  beginWait(b, STOPS[0]);
  const events = updateBoarding(b, [busAt('v5', STOPS[0])], STOPS, cfg);
  const evaded = events.find((e) => e.type === 'fare-evaded');
  const boarded = events.find((e) => e.type === 'boarded');
  check('evading rider boards without the gate ever being asked', b.phase === 'riding' && calls === 0);
  check('fare-evaded names the fixed heat (25) and the fare dodged (310)',
    evaded?.heat === 25 && evaded?.fareCents === 310, JSON.stringify(evaded));
  check('boarded event records fareMode evade, fareCents 0',
    boarded?.fareMode === 'evade' && boarded?.fareCents === 0);
}

// --- the dial is the price --------------------------------
{
  const cheap = { ...TRANSIT_CONFIG, fareCents: 125 };
  const b = createBoarding(cheap);
  let charged = null;
  attachFareGate(b, (cents) => { charged = cents; return { ok: true }; });
  beginWait(b, STOPS[0]);
  updateBoarding(b, [busAt('v6', STOPS[0])], STOPS, cheap);
  check('a different fareCents dial charges that dial, not a buried constant', charged === 125, `charged=${charged}`);
}

console.log(`\n${total - failures}/${total} transit fare checks passed`);
process.exit(failures ? 1 : 0);
