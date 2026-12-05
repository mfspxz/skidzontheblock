// Weather + world clock (dev-plan WO-004).
//
// World clock is America/Vancouver, always: vancouverNow() formats the
// real system clock in that zone on every call, so there is no game-side
// accumulator to drift (acceptance: drift vs real time < 1 s by
// construction — the value IS real time, re-derived per call).
//
// Weather is Open-Meteo current conditions for the twin's coordinates.
// Honest fallback: any fetch failure drops to the offline model (the
// same rain 0.35 prior the jam baseline used) and mode says so —
// 'OFFLINE MODEL' is a label, never a silent lie. Between the two
// sits 'STALE' (U-020): the service worker (U-018) answers an outage
// with the last real reading, labelled with its true age in headers
// and a skidzCache body field; refreshWeather surfaces that as mode
// 'STALE' with staleAgeS — real numbers, never dressed as live.
// Rain/cold states are
// exposed as numbers for the survival model (WO-008) via
// survivalEffects(). No timers in this module: the game loop calls
// updateWeather(), which refetches only past the refreshMs dial — the
// 10-minute floor from the work order (one writer, cached upstream).

export const WEATHER_CONFIG = {
  lat: 49.2815,                 // dial: twin centre (matches baseline)
  lon: -123.1000,
  timezone: 'America/Vancouver',
  refreshMs: 600000,            // dial: 10-min floor, never poll faster
  coldThresholdC: 2,            // dial: at/below this, cold bites
  wetRatePerMm: 0.25,           // dial: wetness gain per mm of rain
  offlineRain: 0.35,            // dial: offline model's rain prior
  wetRateRainingBump: 0.1,      // dial: wet-rate bump when raining but no mm rate is measured
  offlineWetRateFactor: 0.5,    // dial: offline wet rate = offlineRain × this factor
  coldRatePerDegree: 0.1,       // dial: cold-rate slope per °C below the threshold
  coldRateOffsetC: 1,           // dial: cold-rate curve offset (rate at threshold = offset × slope)
  nightStartHour: 22,           // dial: world-clock night window start (local)
  nightEndHour: 7,              // dial: world-clock night window end (local)
  rushWindows: [[7, 9], [16, 18]], // dial: rush windows [start, end) local hours
};

const FIELDS = 'temperature_2m,precipitation,rain,weather_code,wind_speed_10m';

export function weatherUrl(cfg = WEATHER_CONFIG) {
  const tz = encodeURIComponent(cfg.timezone);
  return `https://api.open-meteo.com/v1/forecast?latitude=${cfg.lat}&longitude=${cfg.lon}&current=${FIELDS}&timezone=${tz}`;
}

export function createWeatherClient(options = {}) {
  const cfg = { ...WEATHER_CONFIG, ...options };
  return {
    cfg,
    mode: 'OFFLINE MODEL',      // 'LIVE' | 'STALE' | 'OFFLINE MODEL'
    stale: false,               // true when mode is 'STALE' (U-020)
    staleAgeS: null,            // true age (s) of a stale reading, from the SW label
    cachedAt: null,             // epoch ms the stale reading was cached by the SW
    temperature: null,          // °C
    precipitation: 0,           // mm (interval)
    rain: cfg.offlineRain,      // 0..1 exposure prior offline; mm live
    weatherCode: null,          // WMO code
    wind: null,                 // km/h
    observedAt: null,           // ISO string from the API (Vancouver time)
    lastAttemptAt: 0,
    lastError: null,
  };
}

// WMO weather codes → coarse condition the game reasons about.
export function deriveCondition(code) {
  if (code === null || code === undefined) return 'unknown';
  if (code === 0) return 'clear';
  if (code <= 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

export function isRaining(state) {
  const c = deriveCondition(state.weatherCode);
  return c === 'rain' || c === 'drizzle' || c === 'storm' || state.precipitation > 0;
}

export function isCold(state, cfg = WEATHER_CONFIG) {
  return state.temperature !== null && state.temperature <= cfg.coldThresholdC;
}

// The survival-model surface (WO-008 consumes these numbers; dials, G3).
export function survivalEffects(state) {
  const { cfg } = state;
  const raining = isRaining(state);
  // LIVE and STALE are both measured readings (STALE is a real
  // reading with its age labelled); only OFFLINE MODEL is a prior.
  const hasReading = state.mode === 'LIVE' || state.mode === 'STALE';
  const rainMm = hasReading ? state.precipitation : 0;
  const wetRate = hasReading
    ? Math.min(1, rainMm * cfg.wetRatePerMm) + (raining ? cfg.wetRateRainingBump : 0)
    : cfg.offlineRain * cfg.offlineWetRateFactor;
  const cold = isCold(state, cfg);
  return {
    condition: deriveCondition(state.weatherCode),
    raining,
    rainMm,
    wetRate: Math.min(1, wetRate),                    // 0..1 per-minute exposure
    cold,
    coldRate: cold ? (cfg.coldThresholdC - state.temperature + cfg.coldRateOffsetC) * cfg.coldRatePerDegree : 0,
    windKmh: state.wind,
    temperatureC: state.temperature,
    mode: state.mode,
    stale: state.mode === 'STALE',
    staleAgeS: state.mode === 'STALE' ? (state.staleAgeS ?? null) : null,
  };
}

// True-age formatting for labels: sub-minute ages are exact seconds;
// minute/hour ages round UP, so a label never understates how old a
// stale reading is (CHANCE-DOCTRINE rule 4: numbers shown are true).
export function formatAge(ageS) {
  if (!Number.isFinite(ageS) || ageS < 0) return 'UNKNOWN AGE';
  if (ageS < 60) return `${Math.ceil(ageS)}S`;
  if (ageS < 3600) return `${Math.ceil(ageS / 60)}M`;
  return `${(Math.ceil(ageS / 360) / 10).toFixed(1)}H`;
}

// The full mode label for display: LIVE and OFFLINE MODEL pass
// through verbatim; STALE carries its true age ('STALE 47M OLD').
export function modeText(state) {
  if (state.mode === 'STALE') return `STALE ${formatAge(state.staleAgeS)} OLD`;
  return state.mode;
}

export async function refreshWeather(state, fetchFn = fetch) {
  state.lastAttemptAt = Date.now();
  try {
    const res = await fetchFn(weatherUrl(state.cfg));
    if (!res.ok) throw new Error(`Weather HTTP ${res.status}`);
    const body = await res.json();
    const cur = body.current;
    if (!cur) throw new Error('Weather payload missing current');
    state.temperature = cur.temperature_2m ?? null;
    state.precipitation = cur.precipitation ?? 0;
    state.rain = cur.rain ?? 0;
    state.weatherCode = cur.weather_code ?? null;
    state.wind = cur.wind_speed_10m ?? null;
    state.observedAt = cur.time ?? null;
    // U-020: consume the service worker's stale contract (U-018) —
    // the skidzCache body field and/or the X-Skidz-Weather-* headers
    // mark this payload as the last real reading, not a live one.
    // The age is the SW's true composed age, passed through as-is.
    const mark = body.skidzCache && body.skidzCache.stale === true ? body.skidzCache : null;
    const headerStale = typeof res.headers?.get === 'function'
      && res.headers.get('X-Skidz-Weather-Stale') === '1';
    if (mark || headerStale) {
      const headerAge = headerStale ? Number(res.headers.get('X-Skidz-Weather-Age-S')) : NaN;
      state.mode = 'STALE';
      state.stale = true;
      state.staleAgeS = mark && Number.isFinite(mark.ageS) ? mark.ageS
        : (Number.isFinite(headerAge) ? headerAge : null);
      state.cachedAt = mark && Number.isFinite(mark.cachedAt) ? mark.cachedAt : null;
    } else {
      state.mode = 'LIVE';
      state.stale = false;
      state.staleAgeS = null;
      state.cachedAt = null;
    }
    state.lastError = null;
  } catch (e) {
    state.mode = 'OFFLINE MODEL';
    state.stale = false;
    state.staleAgeS = null;
    state.cachedAt = null;
    state.temperature = null;
    state.precipitation = 0;
    state.rain = state.cfg.offlineRain;
    state.weatherCode = null;
    state.wind = null;
    state.observedAt = null;
    state.lastError = String(e.message || e);
  }
  return state;
}

// Loop entry point: throttled by the refreshMs dial, fire-and-forget.
export function updateWeather(state, nowMs = Date.now()) {
  if (nowMs - state.lastAttemptAt >= state.cfg.refreshMs) {
    refreshWeather(state).catch(() => {});
  }
  return survivalEffects(state);
}

// ---------------------------------------------------------------------
// World clock — America/Vancouver, re-derived from the real clock.
// ---------------------------------------------------------------------
const vanFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: WEATHER_CONFIG.timezone,
  hour12: false,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});

export function vancouverNow(nowMs = Date.now(), cfg = WEATHER_CONFIG) {
  const parts = {};
  for (const p of vanFormat.formatToParts(new Date(nowMs))) parts[p.type] = p.value;
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  const second = Number(parts.second);
  return {
    hour, minute, second,
    day: Number(parts.day), month: Number(parts.month), year: Number(parts.year),
    text: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    // Game-facing fractions for curves (WO-008 night curve keys off these).
    hourFloat: hour + minute / 60 + second / 3600,
    isNight: hour >= cfg.nightStartHour || hour < cfg.nightEndHour,
    rush: cfg.rushWindows.some(([start, end]) => hour >= start && hour < end),
  };
}
