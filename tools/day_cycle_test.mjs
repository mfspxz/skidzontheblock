// U-019 acceptance tests for client/js/systems/day.js (headless, node).
// A scripted 24h walk over the real vancouverNow() clock must cross
// exactly one 07:00 day boundary; hour and weather phase must agree
// with weather.js's own outputs at every step; offline-model weather
// must drive the same day shape as live-shaped weather.
import {
  createDayCycle, dayKeyFor, phaseFor, DAY_DIALS,
} from '../client/js/systems/day.js';
import {
  createWeatherClient, refreshWeather, survivalEffects, vancouverNow,
} from '../client/js/weather.js';
import { isSettlementHour, DAWN_DIALS } from '../client/js/dawn.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

// Land exactly on Vancouver 08:00, 2026-11-23, whatever the host
// tz database says the offset is (derived, never hardcoded).
const probe = Date.parse('2026-11-23T00:00:00Z');
const base = probe + Math.round((8 - vancouverNow(probe).hourFloat) * 3600000);
check('walk base is Vancouver 08:00', vancouverNow(base).hourFloat === 8);

const liveBody = {
  timezone: 'America/Vancouver',
  current: { time: '2026-11-23T08:00', temperature_2m: 5.3, precipitation: 0.0, rain: 0.0, weather_code: 3, wind_speed_10m: 8.3 },
};
const liveFetch = async () => ({ ok: true, status: 200, json: async () => liveBody });

// A weather client pinned by its refresh dial so the scripted walk
// never refetches: the walk tests the day cycle, not the network.
async function pinnedClient(live) {
  const client = createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER });
  if (live) await refreshWeather(client, liveFetch);
  return client;
}

async function walk(live) {
  const client = await pinnedClient(live);
  const day = createDayCycle({ weatherClient: client });
  const events = [];
  let agree = true;
  for (let step = 0; step <= 24; step += 1) {
    const ms = base + step * 3600000;
    events.push(...day.update(ms));
    const now = vancouverNow(ms);
    const snap = day.snapshot();
    if (day.hourFloat() !== now.hourFloat) agree = false;
    if (snap.text !== now.text || snap.dayKey !== dayKeyFor(now)) agree = false;
    if (snap.effects.condition !== survivalEffects(client).condition) agree = false;
    if (snap.weatherPhase !== snap.effects.condition) agree = false;
    if (snap.phase !== phaseFor(now)) agree = false;
    if (snap.weatherMode !== client.mode) agree = false;
  }
  return { events, agree, day };
}

// --- live-shaped walk ---------------------------------------------------
const liveWalk = await walk(true);
check('live walk: hour/phase/effects agree with weather.js at all 25 steps', liveWalk.agree);
check('live walk: exactly one day-rollover in 24h', liveWalk.events.length === 1);
const roll = liveWalk.events[0] || {};
check('rollover fires at the 07:00 break', roll.type === 'day-rollover' && roll.hourFloat === 7 && roll.text === '07:00');
const day2 = vancouverNow(base + 23 * 3600000);
check('rollover names the new game day and the previous one',
  roll.day === `${day2.year}-${String(day2.month).padStart(2, '0')}-${String(day2.day).padStart(2, '0')}`
  && roll.previousDay === dayKeyFor(vancouverNow(base)));
check('first update fires nothing (baseline only)', (() => {
  const day = createDayCycle({ weatherClient: createWeatherClient({ refreshMs: Number.MAX_SAFE_INTEGER }) });
  return day.update(base).length === 0 && day.dayKey() === dayKeyFor(vancouverNow(base));
})());

// --- offline-model walk: same shape, honest mode -------------------------
const offWalk = await walk(false);
check('offline walk: hour/phase/effects agree at all 25 steps', offWalk.agree);
check('offline walk: exactly one rollover, identical event shape',
  JSON.stringify(offWalk.events) === JSON.stringify(liveWalk.events));
check('offline walk really ran the offline model', offWalk.day.snapshot().weatherMode === 'OFFLINE MODEL'
  && liveWalk.day.snapshot().weatherMode === 'LIVE');

// --- pure helpers ---------------------------------------------------------
check('day key: 06:59 belongs to the day that started yesterday',
  dayKeyFor({ year: 2026, month: 11, day: 23, hourFloat: 6.99 }) === '2026-11-22');
check('day key: 07:00 starts the new day',
  dayKeyFor({ year: 2026, month: 11, day: 23, hourFloat: 7 }) === '2026-11-23');
check('day key: month boundary (Mar 1, 03:00 → Feb 28)',
  dayKeyFor({ year: 2026, month: 3, day: 1, hourFloat: 3 }) === '2026-02-28');
check('day-start dial matches dawn.js settleHour (one break, two names)',
  DAY_DIALS.dayStartHour === DAWN_DIALS.settleHour);
let dawnAgree = true;
for (let h = 0; h < 24; h += 0.25) {
  const synthetic = { hourFloat: h, isNight: h >= 22 || h < 7, rush: (h >= 7 && h < 9) || (h >= 16 && h < 18) };
  if ((phaseFor(synthetic) === 'dawn') !== isSettlementHour(h)) dawnAgree = false;
}
check('phase dawn window == dawn.js settlement window across 24h', dawnAgree);
check('phase: 03:00 is night, 12:00 is day, 08:00 is rush',
  phaseFor({ hourFloat: 3, isNight: true, rush: false }) === 'night'
  && phaseFor({ hourFloat: 12, isNight: false, rush: false }) === 'day'
  && phaseFor({ hourFloat: 8, isNight: false, rush: true }) === 'rush');

// --- weather delegation rides weather.js's own throttle (G2) -------------
const realFetch = globalThis.fetch;
let fetches = 0;
globalThis.fetch = async () => { fetches += 1; return liveFetch(); };
const delegating = createDayCycle({ weatherClient: createWeatherClient() });
// Real-clock times: refreshWeather stamps lastAttemptAt with
// Date.now(), so the throttle is exercised on the wall clock (the
// scripted walk above pins the dial instead — same seam, two sides).
const t0 = Date.now();
delegating.update(t0);
delegating.update(t0 + 1000);
delegating.update(t0 + 300000);
check('three updates inside refreshMs fetch once', fetches === 1);
delegating.update(t0 + 605000);
check('update past refreshMs fetches again', fetches === 2);
globalThis.fetch = realFetch;

console.log(failures ? `DAY CYCLE FAIL: ${failures}` : 'DAY CYCLE OK');
process.exitCode = failures ? 1 : 0;
