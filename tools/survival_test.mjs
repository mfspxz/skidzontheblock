// WO-008 acceptance tests for client/js/survival.js (headless, node).
// Weather fixtures are REAL survivalEffects() output from weather.js
// fed fabricated LIVE states — the same numbers the game will consume.
import {
  SURVIVAL_DIALS, createSurvival, updateSurvival, applyEat,
  hazardPressure, isServiceHour, restedness, drainEvents,
} from '../client/js/survival.js';
import { createWeatherClient, survivalEffects } from '../client/js/weather.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}
const near = (a, b, eps = 0.011) => Math.abs(a - b) <= eps;

// --- weather fixtures -------------------------------------------------
function effectsFor({ temp, precip, code }) {
  const w = createWeatherClient();
  w.mode = 'LIVE';
  w.temperature = temp;
  w.precipitation = precip;
  w.rain = precip;
  w.weatherCode = code;
  return survivalEffects(w);
}
const STORM = effectsFor({ temp: -12, precip: 4, code: 65 }); // driving rain, deep cold
const BENIGN = effectsFor({ temp: 15, precip: 0, code: 1 });  // mild, dry
check('storm fixture is a real exposure (wetRate 1, coldRate 1.5)', STORM.wetRate === 1 && near(STORM.coldRate, 1.5));
check('benign fixture has no exposure', BENIGN.wetRate === 0 && BENIGN.coldRate === 0);

// --- the night curve (spec §3.5), pure --------------------------------
const D = SURVIVAL_DIALS;
check('midday sits at the day floor', near(hazardPressure(12), D.hazardDayFloor));
check('22:00 is still the floor (the rise starts there)', near(hazardPressure(22), D.hazardDayFloor));
check('pressure rises through the late night', hazardPressure(23.5) > hazardPressure(22.5));
check('01:00 is most of the way up', hazardPressure(1) > 0.6);
check('03:00–04:00 is the peak', near(hazardPressure(3), D.hazardPeak) && near(hazardPressure(3.5), D.hazardPeak) && near(hazardPressure(4), D.hazardPeak));
check('pressure falls after the peak', hazardPressure(5.5) < hazardPressure(4) && hazardPressure(5.5) > D.hazardDayFloor);
check('07:00 breaks back to the floor', near(hazardPressure(7), D.hazardDayFloor));
let monotone = true;
let prev = -1;
for (const h of [22, 23, 0, 1, 2, 3]) { const v = hazardPressure(h); if (v < prev) monotone = false; prev = v; }
check('rise 22:00→03:00 is monotone', monotone);
prev = Infinity;
monotone = true;
for (const h of [4, 5, 6, 7]) { const v = hazardPressure(h); if (v > prev) monotone = false; prev = v; }
check('fall 04:00→07:00 is monotone', monotone);

// --- daylight service hours -------------------------------------------
check('services open in daylight', isServiceHour(7) && isServiceHour(12) && isServiceHour(21.9));
check('services closed at night', !isServiceHour(22) && !isServiceHour(3) && !isServiceHour(6.9));

// --- simulated 24 h: the curve as the state sees it --------------------
{
  const s = createSurvival();
  const seen = [];
  for (let step = 0; step < 120; step += 1) {
    const hourFloat = (7 + step * 0.2) % 24;
    updateSurvival(s, 2.5, { hourFloat, effects: BENIGN });
    seen.push({ hourFloat, hazard: s.hazard, servicesOpen: s.servicesOpen });
  }
  const at = (h) => seen.reduce((best, r) => (Math.abs(r.hourFloat - h) < Math.abs(best.hourFloat - h) ? r : best), seen[0]);
  check('24 h sim: hazard peaks in the 03:00–04:00 window', at(3.5).hazard > 0.99);
  check('24 h sim: hazard is at the floor by day', at(12).hazard <= D.hazardDayFloor + 0.001);
  check('24 h sim: services open by day, closed at 03:00', at(12).servicesOpen === true && at(3).servicesOpen === false);
}

// --- a character who ignores all three pressures dies of it ------------
{
  const s = createSurvival();
  let health = 100;
  let deathHour = null;
  for (let step = 0; step < 120; step += 1) {
    const hourFloat = (7 + step * 0.2) % 24;
    const { damage } = updateSurvival(s, 2.5, { hourFloat, effects: STORM });
    health -= damage;
    if (health <= 0 && deathHour === null) { deathHour = hourFloat; break; }
  }
  check(`ignored everything → dead within the 24 h (at hour ${deathHour})`, deathHour !== null);
  check('all three pressures contributed to the death',
    s.damageByCause.starvation > 0 && s.damageByCause.exposure > 0 && s.damageByCause.exhaustion > 0);
  check('exhaustion collapse fired on the way (§3.6)', s.collapsed === true
    || drainEvents(s).some((e) => e.type === 'collapse'));
  check('hunger, wet, cold all bottomed/top out', s.hunger <= 0 && s.wet >= 99 && s.cold >= 99);
}

// --- a character who eats and sleeps survives the same 24 h ------------
{
  const s = createSurvival();
  let health = 100;
  for (let step = 0; step < 120; step += 1) {
    const hourFloat = (7 + step * 0.2) % 24;
    if (s.hunger < 40) applyEat(s);
    const sleeping = hourFloat >= 23 || hourFloat < 7;
    const { damage } = updateSurvival(s, 2.5, { hourFloat, effects: BENIGN, sleeping, sheltered: sleeping });
    health -= damage;
  }
  check('eats + sleeps → survives 24 h untouched', health === 100);
  check('restedness maps to the sleep stat (ends rested)', restedness(s) > 90);
}

// --- pressure mechanics -------------------------------------------------
{
  // Exposure needs BOTH loads: soaked but warm is miserable, not lethal.
  const s = createSurvival();
  s.wet = 100; s.cold = 0; s.hunger = 100;
  const { causes } = updateSurvival(s, 12.5, { hourFloat: 12, effects: BENIGN });
  check('wet alone (cold below threshold) deals no exposure damage', causes.exposure === 0);
}
{
  // Sheltered bodies ignore the storm entirely.
  const s = createSurvival();
  updateSurvival(s, 12.5, { hourFloat: 2, effects: STORM, sheltered: true });
  check('sheltered → no wet/cold gain in a storm', s.wet === 0 && s.cold === 0);
}
{
  // Wet sleep degrades (§3.5): same hour of sleep, less restore.
  const dry = createSurvival(); dry.exhaustion = 80;
  const wet = createSurvival(); wet.exhaustion = 80; wet.wet = 90;
  updateSurvival(dry, 12.5, { hourFloat: 3, effects: BENIGN, sleeping: true, sheltered: true });
  updateSurvival(wet, 12.5, { hourFloat: 3, effects: BENIGN, sleeping: true, sheltered: true });
  check('wet sleep restores less than dry sleep', wet.exhaustion > dry.exhaustion && dry.exhaustion === 66);
}
{
  // Eating restores hunger by the dial and reports it.
  const s = createSurvival(); s.hunger = 50;
  const ev = applyEat(s);
  check('applyEat restores by the eatRestore dial', s.hunger === 50 + SURVIVAL_DIALS.eatRestore && ev.type === 'eat');
}

console.log(failures === 0 ? 'SURVIVAL OK' : `SURVIVAL FAIL: ${failures} check(s) failed`);
process.exitCode = failures === 0 ? 0 : 1;
