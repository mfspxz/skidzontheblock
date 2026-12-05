// CLOSURE Lane C acceptance — DEATH WITH CAUSES, DOWNED, OD.
// The audit's indictment (GAP-AUDIT-BODY §2): every stain was
// written cause:'dead', ghostSkin's per-cause skins were
// unreachable for player deaths, state.downed was never set by
// anything, and no OD state existed. Here: causes are plumbed
// and normalized in stain.js, ≥3 causes render distinct skins
// through the real applyDeath path, lethal survivable damage
// downs the body (the ambulance's dispatch condition), cut
// product overdoses, and naloxone reverses it.
import { createSurvival, updateSurvival, drainEvents, witness } from '../client/js/survival.js';
import {
  createEffectState, useItem, receiveDamage, takeCutProduct,
} from '../client/js/systems/effects.js';
import {
  createAccount, createCharacter, createStainStore, applyDeath, ghostSkin,
  normalizeCause, DEATH_CAUSES,
} from '../client/js/stain.js';
import { createReplayStore, createRecorder } from '../client/js/replay.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

// --- cause plumbing through the real death path -------------------
function deathWith(cause) {
  const storage = new Map();
  const adapter = { get: (k) => storage.get(k) ?? null, set: (k, v) => storage.set(k, v) };
  const account = createAccount(0);
  const character = createCharacter('green');
  const stainStore = createStainStore(adapter);
  const replayStore = createReplayStore(adapter);
  const recorder = createRecorder({ charId: 't' });
  recorder.record({ mx: 0, my: 0, act: 0, x: 1, y: 2, f: 0 });
  const log = recorder.lastSeconds(10);
  return applyDeath({
    account, character, stainStore, replayStore, replayLog: log,
    zone: 'main-hastings', x: 10, y: 20, at: 100, cause,
  });
}
{
  const skins = {};
  for (const cause of ['bus', 'cold', 'od', 'starved']) {
    const stain = deathWith(cause);
    check(`applyDeath stores the named cause '${cause}'`, stain.cause === cause);
    skins[cause] = ghostSkin(stain.cause, stain.tier).style;
  }
  check('≥3 causes produce distinct ghost skins',
    new Set(Object.values(skins)).size >= 3 && skins.bus === 'flat' && skins.cold === 'drip' && skins.od === 'ashen');
  check("aliases fold ('rain' → 'cold', 'starvation' → 'starved')",
    normalizeCause('rain') === 'cold' && normalizeCause('starvation') === 'starved');
  check('an unnameable cause falls back to plain dead', normalizeCause('???') === 'dead');
  check('the cause vocabulary is closed', DEATH_CAUSES.includes('od') && !DEATH_CAUSES.includes('???'));
}

// --- survival names its own harm ----------------------------------
{
  const s = createSurvival(); s.hunger = 0;
  updateSurvival(s, 12.5, { hourFloat: 12 }); // 0.6 game-hours starving
  check('starvation damage names lastHarmCause starved', s.lastHarmCause === 'starved' && s.damageByCause.starvation > 0);
}

// --- downed: the ambulance's condition, set at last ---------------
{
  const fx = createEffectState();
  const s = createSurvival();
  const vitals = { health: 30 };
  const hit = receiveDamage(fx, s, vitals, 50, 'rival');
  check('a survivable lethal hit DOWNS instead of killing', hit.dead === false && hit.downed === true && vitals.health === 1);
  check('state.downed is true (ambulance dispatch condition)', s.downed === true);
  const second = receiveDamage(fx, s, vitals, 50, 'rival');
  check('a lethal hit while downed kills, and names the cause', second.dead === true && second.cause === 'rival');
  const bus = receiveDamage(fx, createSurvival(), { health: 20 }, 24, 'bus');
  check('a bus hit is not survivable — it kills outright', bus.dead === true && bus.cause === 'bus');
}

// --- OD: cut product downs, the burn ticks, naloxone reverses -----
{
  const fx = createEffectState();
  const s = createSurvival();
  const vitals = { health: 100 };
  const od = takeCutProduct(fx, s, vitals, 'black_market');
  check('using cut product overdoses: downed + OD state', od.ok && s.downed === true && s.od !== null);
  check('witnessing an OD costs sanity', (() => { const w = createSurvival(); witness(w, 'witnessOd'); return w.sanity === 94; })());
  const before = s.damageByCause.od;
  updateSurvival(s, 12.5, { hourFloat: 2 }); // 1 game-hour of burn, inside the window
  drainEvents(s);
  check('the OD burns under its own cause', s.damageByCause.od > before && s.lastHarmCause === 'od');
  const rev = useItem(fx, s, vitals, 'naloxone');
  check('naloxone reverses the OD and stands the body up', rev.ok && s.od === null && s.downed === false);
  const od2 = takeCutProduct(fx, s, vitals, 'black_market');
  updateSurvival(s, 50, { hourFloat: 2 }); // past the 2-game-hour window
  check('surviving the OD window clears it', od2.ok && s.od === null && s.downed === false);
}

// --- sanity writers -------------------------------------------------
{
  const s = createSurvival();
  witness(s, 'witnessDeath');
  check('witnessing a death costs sanity (100 → 90)', s.sanity === 90);
  const rough = createSurvival();
  updateSurvival(rough, 125, { hourFloat: 2, sleeping: true, sleepTier: 'street' }); // ~10 game-hours
  check('sleeping rough costs sanity', rough.sanity < 100);
  const housed = createSurvival(); housed.sanity = 50;
  updateSurvival(housed, 125, { hourFloat: 2, sleeping: true, sleepTier: 'shelter' });
  check('sleeping housed restores sanity', housed.sanity > 50);
}

console.log(failures ? `\nDEATH-CAUSES FAILED: ${failures}` : '\nDEATH-CAUSES OK');
if (failures) process.exit(1);
