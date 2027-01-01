// SKZ-D-01 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Actual weather vs 0.08 cosmetic rain
// Kind: interface sketch
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-D-01.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// utils.js
export function deriveCondition(code) {
  // 61‑67 and 80‑82 indicate rain in the source spec
  if ((code >= 61 && code <= 67) || [80, 81, 82].includes(code)) {
    return 'rain';
  }
  return 'clear';
}

/**
 * Create a minimal weather state for tests.
 * @param {Object} opts
 * @param {number} [opts.rain=0]            // real precipitation (mm)
 * @param {number} [opts.weather_code=60]   // condition code
 * @param {boolean} [opts.cosmeticRainAlpha=false] // cosmetic flag (not used)
 * @returns {Object}
 */
export function createState({ rain = 0, weather_code = 60, cosmeticRainAlpha = false } = {}) {
  return {
    rain,
    weather_code,
    cosmeticRainAlpha,
  };
}

/**
 * Guard: determine if it is actually raining.
 * Cosmetic rain does NOT affect this result.
 * @param {Object} state
 * @returns {boolean}
 */
export function isRaining(state) {
  const realRain = state.rain ?? 0;
  const condition = deriveCondition(state.weather_code);
  return condition === 'rain' || realRain > 0;
}

/**
 * Survival effects expose whether it is raining,
 * the measured rain amount, and a placeholder wet rate.
 * Cosmetic rain cannot alter any of these.
 * @param {Object} state
 * @returns {{raining: boolean, rainMm: number, wetRate: number}}
 */
export function survivalEffects(state) {
  return {
    raining: isRaining(state),
    rainMm: state.rain ?? 0,
    wetRate: 0,
  };
}

/* ---------- Test Guard ---------- */
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  function runTests() {
    const assert = (cond, msg) => {
      if (!cond) throw new Error('FAIL: ' + msg);
    };

    // 1. No rain, no rain condition → not raining
    const s1 = createState({ rain: 0, weather_code: 60 });
    assert(!isRaining(s1), 's1 should not be raining');

    // 2. Real rain → raining
    const s2 = createState({ rain: 0.05, weather_code: 60 });
    assert(isRaining(s2), 's2 should be raining due to rain');

    // 3. Cosmetic rain flag present but no real rain → still not raining
    const s3 = createState({ rain: 0, weather_code: 60, cosmeticRainAlpha: true });
    assert(!isRaining(s3), 'cosmetic rain must not affect isRaining');

    // 4. survivalEffects raining flag matches isRaining
    const s4 = createState({ rain: 0, weather_code: 61 });
    const eff = survivalEffects(s4);
    assert(eff.raining === isRaining(s4), 'survivalEffects raining mismatch');

    console.log('PASS');
  }

  runTests();
}
