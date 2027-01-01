// SKZ-D-08 — NIM draft fixture, SkidZ night-bus batch 20261231
// Topic: Actual weather vs 0.08 cosmetic rain
// Kind: cross-feature integration test
// Model: nvidia/nemotron-3-nano-omni-30b-a3b-reasoning (governed route)
// Verified: node --check + own tests PASS (node SKZ-D-08.mjs), extracted unedited
// Draft for Qoder review — not wired into the game.

// Minimal WeatherState and pure functions based on source facts
class WeatherState {
  constructor({ lat, lon, timezone, mode, condition, precip, offline, offlineRain }) {
    this.lat = lat;
    this.lon = lon;
    this.timezone = timezone;
    this.mode = mode; // 'live' | 'STALE' | 'OFFLINE MODEL'
    this.condition = condition; // weather_code
    this.precip = precip; // mm, real precipitation
    this.offline = offline; // bool
    this.offlineRain = offlineRain; // mm prior
  }
}

// deriveCondition: codes 61‑67 or 80‑82 => 'rain'
function deriveCondition(code) {
  return (code >= 61 && code <= 67) || (code >= 80 && code <= 82) ? 'rain' : '';
}

// isRaining: only condition matters (cosmetic rain not in precip)
function isRaining(state) {
  return state.condition === 'rain';
}

// survivalEffects: expose raining, rainMm, wetRate
function survivalEffects(state) {
  const wetRatePerMm = 0.25;
  const wetRateRainingBump = 0.1;
  const offlineWetRateFactor = 0.5;
  const wetRate = state.condition === 'rain' ? state.precip * wetRatePerMm : 0;
  const wetRateOffline = state.offline ? state.offlineRain * wetRatePerMm * offlineWetRateFactor : 0;
  return {
    raining: isRaining(state),
    rainMm: state.precip,
    wetRate: wetRate + wetRateOffline,
  };
}

// Helper to create a state with default config values
function makeState(overrides = {}) {
  const cfg = {
    lat: 49.2815,
    lon: -123.1000,
    timezone: 'America/Vancouver',
    mode: 'live',
    condition: 60,
    precip: 0,
    offline: false,
    offlineRain: 0,
    ...overrides,
  };
  return new WeatherState(cfg);
}

// Tests
function runTests() {
  // 1. Live mode, no rain
  const s1 = makeState({ condition: 60, precip: 0 });
  const e1 = survivalEffects(s1);
  if (e1.raining !== false) throw new Error('Test 1: isRaining should be false');
  if (e1.wetRate !== 0) throw new Error('Test 1: wetRate should be 0');

  // 2. Offline model with prior rain
  const s2 = makeState({
    mode: 'OFFLINE MODEL',
    offline: true,
    offlineRain: 0.35,
    precip: 0,
  });
  const e2 = survivalEffects(s2);
  const expectedWetRate = s2.offlineRain * 0.25 * 0.5; // 0.35*0.25*0.5
  if (e2.wetRate !== expectedWetRate) throw new Error('Test 2: wetRate mismatch');

  // 3. Cosmetic rain (0.08) should not affect survival
  const s3 = makeState({ precip: 0.08, condition: 60 });
  const e3 = survivalEffects(s3);
  if (e3.raining !== false) throw new Error('Test 3: cosmetic rain should not set isRaining');
  if (e3.wetRate !== 0) throw new Error('Test 3: wetRate should be 0 despite 0.08 precip');

  console.log('PASS');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  runTests();
}
