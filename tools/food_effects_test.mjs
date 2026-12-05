// CLOSURE Lane C acceptance — FOOD + POWERUPS.
// The audit's indictment (GAP-AUDIT-BODY §1/§3/§6.1): applyEat
// had zero callers, food had no effects, hunger/wet/cold were
// invisible and unfixable, the hazard curve was read by
// nothing. Here: the EAT/USE verb folds held food from every
// acquisition path into the body; timed buffs run by the clock;
// hazard becomes exposure; the food line deals finite meals.
import { createSurvival, updateSurvival, drainEvents } from '../client/js/survival.js';
import {
  ITEM_EFFECTS, createEffectState, useItem, tickEffects, buffActive,
  exposureFactor, priceCalmFactor, createFoodLine,
} from '../client/js/systems/effects.js';
import { Economy } from '../client/js/v1-economy.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}
const near = (a, b, eps = 0.011) => Math.abs(a - b) <= eps;

// --- acquisition path 1: buy through the economy, then EAT ------
Economy.reset();
{
  const fx = createEffectState();
  const s = createSurvival();
  s.hunger = 20; s.cold = 60; s.wet = 30;
  const vitals = { health: 90 };
  const bought = Economy.buy('soup', 1, { source: 'encounter:vendor' });
  check('vendor sells soup into the economy inventory', bought.ok && Economy.inventory.soup === 1);
  const receipt = useItem(fx, s, vitals, 'soup');
  check('EAT: soup receipt is ok and names its hunger delta', receipt.ok && receipt.deltas.hunger === 35);
  check('EAT: hunger restored 20 → 55', s.hunger === 55);
  check('EAT: soup warms (cold 60 → 40) and dries (wet 30 → 20)', s.cold === 40 && s.wet === 20);
  check('EAT: soup health delta lands on the vitals pool', vitals.health === 92);
}

// --- acquisition path 2: the food-bank line ----------------------
{
  const places = [
    { id: 'fb1', name: 'Union Gospel Mission', kind: 'services', zoneId: 'merch_block_south' },
    { id: 'rest1', name: "Abdul's BBQ", kind: 'food', zoneId: 'merch_block_main_east' },
    { id: 'pharm1', name: 'Owl Drugs', kind: 'pharmacy', zoneId: 'nw_corner' },
  ];
  const line = createFoodLine(places, '2026-11-23');
  const line2 = createFoodLine(places, '2026-11-23');
  check('the line deals the same day identically (dealt, not rolled)',
    line.menuAt('fb1').servingsLeft === line2.menuAt('fb1').servingsLeft);
  check('pharmacy runs no food line', line.menuAt('pharm1') === null);
  const fbMenu = line.menuAt('fb1');
  check('the food bank serves free, zone-flavoured', fbMenu && fbMenu.free === true && fbMenu.zoneId === 'merch_block_south');
  let served = 0;
  while (line.serve('fb1').ok) served += 1;
  check('the line is finite and dealt without replacement', served === fbMenu.servingsLeft && line.serve('fb1').code === 'line-empty');
  // and the served meal EATS like a meal
  const s = createSurvival(); s.hunger = 10;
  const r = useItem(createEffectState(), s, { health: 80 }, 'meal');
  check('a line meal restores serious hunger (10 → 80)', r.ok && s.hunger === 80);
}

// --- acquisition path 3: convenience / Mira (jam-side goods) -----
// The verb does not care which purse bought the item — a held
// itemId is a held itemId. Coffee from a convenience till:
{
  const fx = createEffectState();
  const s = createSurvival(); s.exhaustion = 60;
  const r = useItem(fx, s, { health: 100 }, 'coffee');
  check('coffee restores restedness (exhaustion 60 → 35)', r.ok && s.exhaustion === 35);
  check('coffee starts the wired buff', buffActive(fx, 'wired'));
  tickEffects(fx, 121);
  check('the wired buff expires by the clock', !buffActive(fx, 'wired'));
}

// --- powerups: weed calm + acid immunity --------------------------
{
  const fx = createEffectState();
  const s = createSurvival(); s.sanity = 50;
  updateSurvival(s, 0, { hourFloat: 3.5 }); // hazard peak 1.0
  const base = exposureFactor(s, fx);
  check('hazard is consumed: peak-night exposure is 2.5×', near(base.factor, 2.5));
  useItem(fx, s, { health: 100 }, 'weed');
  check('weed restores sanity (50 → 62)', s.sanity === 62);
  check('weed calm softens NPC prices (×0.95)', priceCalmFactor(fx) === 0.95);
  check('weed calm shaves exposure (2.5 → 2.25)', near(exposureFactor(s, fx).factor, 2.25));
  useItem(fx, s, { health: 100 }, 'acid');
  const acid = exposureFactor(s, fx);
  check('acid zeroes the hazard contribution (invincibility window)', acid.factor === 1
    && acid.sources.some((x) => x.includes('acid')));
  check('daylight exposure is the floor, buff or not', (() => {
    const d = createSurvival(); updateSurvival(d, 0, { hourFloat: 12 });
    return near(exposureFactor(d, createEffectState()).factor, 1 + 0.08 * 1.5);
  })());
}

// --- every design consumable has an effect ------------------------
for (const id of ['soup', 'meal', 'snack', 'coffee', 'energy_drink', 'weed', 'acid', 'cigarettes', 'naloxone']) {
  check(`catalog consumable '${id}' carries an effect definition`, Boolean(ITEM_EFFECTS[id]) && Boolean(Economy.getItem(id)));
}
check('an unknown item refuses honestly', useItem(createEffectState(), createSurvival(), { health: 1 }, 'nope').code === 'no-effect');
check('naloxone with no overdose refuses honestly',
  useItem(createEffectState(), createSurvival(), { health: 50 }, 'naloxone').code === 'no-overdose');

console.log(failures ? `\nFOOD/EFFECTS FAILED: ${failures}` : '\nFOOD/EFFECTS OK');
if (failures) process.exit(1);
