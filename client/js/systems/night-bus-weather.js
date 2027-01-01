// NIGHT-BUS WEATHER — the block's weather LAYER (Lane D).
//
// What this module is
// -------------------
// One snapshot, read by every other lane, of what the sky is doing to
// this street right now: the condition and its strength, the honest
// provenance of that reading, the ground state it has produced, and the
// visual/crowd consequences derived from it — roster bias, shelter,
// reflections, spray, splash, fog. It is the consumer layer F03 asks
// for (docs/features/F03-live-weather.md): "a small state object
// (condition, temperature, precipitation, fetched-at) that survival,
// NPC routines, traffic, and prices all read — authored once, reacted
// to everywhere."
//
// One source, read never fetched
// ------------------------------
// The weather client is SHARED, not owned. main.js's createDayCycle()
// already holds one (client/js/systems/day.js) and v1-entities.js
// createWeatherClient() holds the entities' copy; this layer is handed
// one of those (or a day cycle it can lift the client out of) and reads
// it. With nothing injected it falls back to its own client built at
// the canon dial — the headless/boot path. Either way the layer makes
// ZERO network requests of its own and owns no timers and no frame
// callbacks: the host's updateWeather() throttle (weather.js) is the
// only thing that ever fetches, and the 600000 ms refresh floor is
// preserved — if an injected client arrives with a floor below the
// canon, the layer RAISES it to the floor (never the other way), so
// this file cannot become the polling bug F03's whole doctrine is
// written against.
//
// Provenance is honesty
// ---------------------
// LIVE, STALE and OFFLINE come straight out of weather.js's mode and
// label (survivalEffects + modeText): LIVE and STALE are both measured
// readings — STALE is a real reading wearing its true age — and OFFLINE
// is a labelled PRIOR, not an observation. The layer never contradicts
// the source: `condition`, `raining` and `effects` are weather.js's own
// values, passed through. Under OFFLINE the layer paints no rain it was
// not told about, thins nobody's roster (a prior is not intel the
// player can act on), and leaves the street at the prior's damp level
// with the label attached. A dry clear reading renders DRY AND CLEAR:
// the nonzero 0.08 rain floor inside v1-entities.js weatherView() is a
// traffic-scaling cosmetic and this layer deliberately does not inherit
// it (dry clear scores intensity 0 here).
//
// Derived, never rolled
// ---------------------
// Nothing in this file rolls a die or schedules anything. Intensity is
// a function of the reading (WMO condition + measured mm against
// dials); wetness is an INTEGRATED state — a street wets fast and dries
// slowly, so a cleared sky leaves reflections behind — and every flag
// (reflections, spray, splash, shelter, fog, ice) is that state read
// through dials. Transitions EASE toward the reading instead of
// stepping; a boot, a resume or a stalled loop ADOPTS the reading
// instead of replaying frames that never happened, and nothing about an
// offline gap is simulated (the day.js U-023 doctrine, same rule).
//
// Reduced motion (prefers-reduced-motion) removes the animated ramps
// and cuts the particle budget to a quarter; the static readability
// cues — the fog sheet, the wet sheen — survive, because those carry
// information rather than motion.
//
// No second survival penalty
// --------------------------
// weather.js survivalEffects() OWNS wet and cold (client/js/weather.js,
// consumed by survival.js and systems/effects.js). This layer exposes
// that surface verbatim under `effects` / `survival.effects` and applies
// nothing of its own: `survival.appliesPenalty` is false and there is
// no second wetRate or coldRate on the snapshot. A consumer that reads
// this layer and ALSO feeds survival.js gets one penalty, not two.
//
// One law for shelter
// -------------------
// Crowd shelter is npc.js's U-035 law, not a second one: `shelter.on`
// is exactly the `raining` value npc.js weatherDecisionFor() keys on,
// `shelter.destination` is that law's own cover zone, and
// layer.shelterDecisionFor(state) delegates to weatherDecisionFor so
// there is one door for both.
//
// Art
// ---
// Only shipped keys from client/assets/drive/generated-art.json are
// named: fx_rain_drizzle, fx_rain_streaks, fx_rain_storm, fx_fog_sheet,
// fx_snow_fall, fx_splash, fx_splatter, and the puddle props
// prop_puddle_b / prop_puddle_c. Sprite keys are the assets.js form
// (`gen:` + name). Reflections are clipped to the street by clipToStreet().

import { createWeatherClient, survivalEffects, modeText, WEATHER_CONFIG } from '../weather.js';
import { weatherDecisionFor, NPC_WEATHER_DIALS } from '../npc.js';

export const NIGHT_BUS_WEATHER_DIALS = Object.freeze({
  // --- fetch discipline (F03: event-driven reads, 10-minute floor) --------
  fetchFloorMs: 600000,        // the canon weather.js refresh floor, never lowered
  // --- easing -------------------------------------------------------------
  easeSeconds: 1.2,            // intensity time-constant toward the reading
  wetRisePerSecond: 0.35,      // a street wets fast (fraction of full per second)
  wetFallPerSecond: 0.03,      // it dries an order of magnitude slower
  maxStepMs: 5000,             // a step past this ADOPTS the reading (a stall is not weather)
  // --- strength of the fall (mm/h that reads as a full downpour) ----------
  mmFullRain: 5,               // same divisor weatherView's cosmetic uses
  drizzleStrength: 0.3,
  rainStrengthFloor: 0.45,     // raining by code with no measured mm still falls
  stormStrength: 0.9,
  snowStrength: 0.55,
  stormKeyAt: 0.66,            // rain at/above this takes the streak art
  // --- the ground ---------------------------------------------------------
  wetBase: 0.35,               // wetness a light rain converges on
  wetSpan: 0.65,               // plus this × intensity
  offlineWetness: 0.3,         // the labelled prior: a damp Vancouver default
  offlineVisualIntensity: 0.18,
  freezeAtC: 0,                // at/below this, a wet street is ice
  icyWetness: 0.15,
  reflectionMinWet: 0.12,      // below this sheen the street mirrors nothing
  priorSheenScale: 0.6,        // a prior's reflections are fainter
  icySheen: 1.2,               // ice mirrors harder than water
  sprayMin: 0.15,
  // --- readability --------------------------------------------------------
  fogStrength: 0.75,
  fogAlphaScale: 0.45,         // the sheet never paints past this alpha
  rainHazeScale: 0.1,          // how much a downpour flattens a silhouette
  minSilhouetteContrast: 0.5,  // the floor the sheet and the haze are capped to
  // --- particles ----------------------------------------------------------
  maxParticles: 96,
  fogParticleScale: 0.5,
  reducedMotionFxScale: 0.25,  // juice.js's own FX_SCALE for the same preference
  // --- roster bias (lane C turns these into cast counts) ------------------
  // The multiplier a role takes at FULL severity; 1 means the role turns
  // out whatever the hour dealt. Outreach and security work the weather —
  // they are the block's services, not its crowd.
  rosterFloor: Object.freeze({ vendor: 0.55, dealer: 0.8, regular: 0.45, outreach: 1, security: 1 }),
  snowRosterFloor: Object.freeze({ vendor: 0.35, dealer: 0.7, regular: 0.4, outreach: 1, security: 1 }),
  fogRosterFloor: Object.freeze({ vendor: 0.85, dealer: 0.9, regular: 0.8, outreach: 1, security: 1 }),
  icyRosterBonus: 0.2,         // ice empties the block beyond the snowfall itself
});

const ROSTER_TYPES = ['vendor', 'dealer', 'regular', 'outreach', 'security'];

function clamp01(v) {
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
}

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

/** 'LIVE' | 'STALE' | 'OFFLINE' from a weather.js mode label; null if unknown. */
export function provenanceFor(mode) {
  if (mode === 'LIVE') return 'LIVE';
  if (mode === 'STALE') return 'STALE';
  if (mode === 'OFFLINE MODEL') return 'OFFLINE';
  return null;
}

/**
 * The street-relative rect a reflection pass may paint inside: the
 * intersection of the view with the street band. Reflections never climb
 * onto the sidewalk, the planters or the buildings — a body's mirror
 * exists only on wet asphalt. Returns null when the view misses.
 */
export function clipToStreet(view, street) {
  if (!view || !street) return null;
  const x0 = Math.max(view.x, street.x);
  const y0 = Math.max(view.y, street.y);
  const x1 = Math.min(view.x + view.w, street.x + street.w);
  const y1 = Math.min(view.y + view.h, street.y + street.h);
  if (x1 <= x0 || y1 <= y0) return null;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** prefers-reduced-motion, read once from the host (test-injectable). */
function detectReducedMotion() {
  try {
    const host = globalThis.window || globalThis;
    return !!(host && typeof host.matchMedia === 'function'
      && host.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

/**
 * The night-bus weather layer. Inject `weatherClient` (the shared
 * client), or `dayCycle` (systems/day.js — its client is reused by
 * identity), or nothing at all (headless/boot fallback at the canon
 * dial). `resumeFromMs` is the previous session's instant; it makes the
 * first snapshot report the gap honestly and adopt the reading instead
 * of ramping into it.
 */
export function createNightBusWeather(options = {}) {
  const dials = { ...NIGHT_BUS_WEATHER_DIALS, ...(options.dials || {}) };
  let source;
  let sourceKind;
  if (options.weatherClient) {
    source = options.weatherClient;
    sourceKind = 'weatherClient';
  } else if (options.dayCycle && options.dayCycle.weather) {
    source = options.dayCycle.weather;
    sourceKind = 'dayCycle';
  } else {
    source = createWeatherClient(options.weatherOptions);
    sourceKind = 'fallback';
  }
  // Preserve the floor: never below this layer's dial and never below
  // weather.js's own refresh dial, whichever is the longer wait. Raising a
  // too-eager dial is the only write this layer ever makes to its source,
  // and it can only ever slow fetching down.
  const floorMs = Math.max(dials.fetchFloorMs, WEATHER_CONFIG.refreshMs);
  let floorPreserved = true;
  if (!(source.cfg && Number.isFinite(source.cfg.refreshMs)) || source.cfg.refreshMs < floorMs) {
    source.cfg = { ...(source.cfg || {}), refreshMs: floorMs };
    floorPreserved = source.cfg.refreshMs >= floorMs;
  }
  const reducedMotion = options.reducedMotion === undefined
    ? detectReducedMotion()
    : options.reducedMotion === true;
  const resumeFromMs = Number.isFinite(options.resumeFromMs) ? options.resumeFromMs : null;

  // The layer's own integrated state.
  let lastAt = null;
  let intensity = 0;
  let fogStrength = 0;
  let wetness = 0;
  let snap = null;

  /**
   * Advance the layer to `nowMs` and return the snapshot. The layer does
   * not fetch and does not schedule: the host advances the shared client
   * (dayCycle.update → updateWeather) and calls this once per step.
   */
  function update(nowMs = Date.now()) {
    const t = Number.isFinite(nowMs) ? nowMs : Date.now();
    const first = lastAt === null;
    const rawDt = first ? 0 : Math.max(0, t - lastAt);
    lastAt = t;
    const gapMs = first && resumeFromMs !== null ? Math.max(0, t - resumeFromMs) : null;
    // A boot, a resume, a stalled loop or reduced motion ADOPTS the
    // reading; mid-session changes ease toward it. Nothing is replayed.
    const snapped = reducedMotion || first || rawDt > dials.maxStepMs;
    const dtSeconds = snapped ? 0 : rawDt / 1000;

    const fx = survivalEffects(source);            // weather.js owns wet + cold
    const provenance = provenanceFor(source.mode);
    const hasReading = provenance === 'LIVE' || provenance === 'STALE';
    const mmStrength = clamp01((fx.rainMm || 0) / dials.mmFullRain);

    // Strength of the fall, from the reading only. An offline prior gets
    // its own labelled, reduced number; clear / cloudy / fog / unknown
    // score zero — no cosmetic rain floor borrowed from weatherView.
    let targetIntensity = 0;
    if (!hasReading) targetIntensity = dials.offlineVisualIntensity;
    else if (fx.condition === 'drizzle') targetIntensity = Math.max(dials.drizzleStrength, mmStrength);
    else if (fx.condition === 'rain') targetIntensity = Math.max(dials.rainStrengthFloor, mmStrength);
    else if (fx.condition === 'storm') targetIntensity = Math.max(dials.stormStrength, mmStrength);
    else if (fx.condition === 'snow') targetIntensity = Math.max(dials.snowStrength, mmStrength);
    targetIntensity = clamp01(targetIntensity);
    const targetFog = hasReading && fx.condition === 'fog' ? dials.fogStrength : 0;

    const falling = fx.raining || fx.condition === 'snow';
    const targetWetness = !hasReading
      ? dials.offlineWetness
      : falling ? clamp01(dials.wetBase + dials.wetSpan * targetIntensity) : 0;

    if (snapped) {
      intensity = targetIntensity;
      fogStrength = targetFog;
      wetness = targetWetness;
    } else {
      const k = 1 - Math.exp(-dtSeconds / dials.easeSeconds);
      intensity += (targetIntensity - intensity) * k;
      fogStrength += (targetFog - fogStrength) * k;
      const wetStep = targetWetness >= wetness
        ? dials.wetRisePerSecond * dtSeconds
        : dials.wetFallPerSecond * dtSeconds;
      if (targetWetness >= wetness) wetness = Math.min(targetWetness, wetness + wetStep);
      else wetness = Math.max(targetWetness, wetness - wetStep);
    }

    const temperatureC = fx.temperatureC;
    const icy = temperatureC !== null && temperatureC !== undefined
      && temperatureC <= dials.freezeAtC && wetness >= dials.icyWetness;
    const snowing = fx.condition === 'snow';
    const fogging = fx.condition === 'fog';
    const pouring = (fx.condition === 'rain' || fx.condition === 'storm')
      && intensity >= dials.stormKeyAt;

    // Ground-derived visuals.
    const sheenScale = icy ? dials.icySheen : hasReading ? 1 : dials.priorSheenScale;
    const reflectionStrength = clamp01(wetness * sheenScale);
    const sprayStrength = clamp01(wetness * intensity);
    const reflections = reflectionStrength >= dials.reflectionMinWet;
    // Spray and splash are liquid — they need measured wet ground, and a
    // frozen street throws no spray and raises no splash.
    const spray = hasReading && !icy && sprayStrength >= dials.sprayMin;
    const splash = hasReading && !icy && wetness >= dials.reflectionMinWet;

    const fogAlpha = clamp01(fogStrength * dials.fogAlphaScale);
    const silhouetteContrast = clamp01((1 - fogAlpha) * (1 - intensity * dials.rainHazeScale));

    // The shipped sheet this condition paints (assets.js keys: gen:<name>).
    let fxKey = null;
    if (snowing) fxKey = 'fx_snow_fall';
    else if (fogging) fxKey = 'fx_fog_sheet';
    else if (fx.raining) {
      if (fx.condition === 'drizzle') fxKey = 'fx_rain_drizzle';
      else if (fx.condition === 'storm') fxKey = 'fx_rain_storm';
      else fxKey = intensity >= dials.stormKeyAt ? 'fx_rain_streaks' : 'fx_rain_drizzle';
    }
    let particleStrength = 0;
    if (fxKey && !fogging) particleStrength = clamp01(intensity);
    else if (fogging) particleStrength = clamp01(fogStrength * dials.fogParticleScale);
    const baseBudget = Math.round(dials.maxParticles * particleStrength);
    const budget = reducedMotion
      ? Math.round(baseBudget * dials.reducedMotionFxScale)
      : baseBudget;

    // Roster bias, off the READING (never off the eased frame value, so a
    // paused tab and a running one deal the same crowd). A prior biases
    // nothing: nobody is moved off a number that was not measured.
    let table = null;
    let severity = 0;
    if (hasReading && snowing) {
      table = dials.snowRosterFloor;
      severity = clamp01(targetIntensity + (icy ? dials.icyRosterBonus : 0));
    } else if (hasReading && fogging) {
      table = dials.fogRosterFloor;
      severity = clamp01(targetFog);
    } else if (hasReading && fx.raining) {
      table = dials.rosterFloor;
      severity = clamp01(targetIntensity);
    }
    const rosterBias = {};
    for (const type of ROSTER_TYPES) {
      const floor = table && table[type] !== undefined ? table[type] : 1;
      rosterBias[type] = round4(1 - (1 - floor) * severity);
    }

    const label = modeText(source);
    const because = [
      `${label}: ${fx.condition}${hasReading ? '' : ' (prior — no reading this session)'}`,
      `strength ${round4(intensity)} of ${round4(targetIntensity)}${snapped ? ' (adopted)' : ' (easing)'} from ${hasReading ? `${fx.rainMm || 0} mm/h + code ${source.weatherCode}` : 'the offline prior'}`,
      `ground ${round4(wetness)} wet${icy ? ', frozen' : ''}`,
      severity > 0
        ? `roster biased by ${round4(severity)} severity`
        : 'roster stands as dealt',
    ];

    snap = {
      at: t,
      // --- provenance (labels pass through; freshness is never claimed) ---
      provenance,
      mode: source.mode,
      label,
      ageS: provenance === 'STALE' ? (source.staleAgeS ?? null) : null,
      prior: provenance === 'OFFLINE',
      source: sourceKind,
      // --- the sky, as weather.js reads it ---
      condition: fx.condition,
      raining: fx.raining,
      intensity: round4(intensity),
      targetIntensity: round4(targetIntensity),
      weatherCode: source.weatherCode,
      temperatureC,
      windKmh: fx.windKmh,
      rainMm: fx.rainMm,
      // --- the ground (integrated state, not a per-frame read) ---
      wetness: round4(wetness),
      targetWetness: round4(targetWetness),
      ground: icy && wetness >= dials.reflectionMinWet
        ? 'icy'
        : wetness >= 0.75 ? 'flooded' : wetness >= dials.reflectionMinWet ? 'wet' : wetness > 0.02 ? 'damp' : 'dry',
      // --- derived flags every lane reads ---
      flags: {
        raining: fx.raining,
        drizzling: fx.condition === 'drizzle',
        pouring,
        snowing,
        fogging,
        wet: wetness >= dials.reflectionMinWet,
        icy,
        reflections,
        spray,
        splash,
        shelter: fx.raining,
        reducedMotion,
      },
      // --- the render plan: shipped art only ---
      fx: {
        key: fxKey,
        spriteKey: fxKey ? `gen:${fxKey}` : null,
        alpha: round4(clamp01(0.25 + 0.75 * (fogging ? fogStrength : intensity))),
        budget,
        groundKey: splash ? 'fx_splash' : null,
        splatterKey: pouring || intensity >= dials.stormKeyAt ? 'fx_splatter' : null,
        puddleKeys: wetness >= 0.5 ? ['prop_puddle_b', 'prop_puddle_c'] : [],
      },
      reflections: {
        on: reflections,
        strength: reflections ? round4(reflectionStrength) : 0,
        clipTo: 'street',
      },
      spray: { on: spray, strength: spray ? round4(sprayStrength) : 0, from: 'wet ground × falling water' },
      fog: { on: fogging, strength: round4(fogStrength), alpha: round4(fogAlpha) },
      splash: {
        on: splash,
        groundKey: splash ? 'fx_splash' : null,
        spriteKey: splash ? 'gen:fx_splash' : null,
        every: 'footstep',
      },
      readability: {
        readable: silhouetteContrast >= dials.minSilhouetteContrast,
        silhouetteContrast: round4(silhouetteContrast),
        fogAlpha: round4(fogAlpha),
        minSilhouetteContrast: dials.minSilhouetteContrast,
      },
      rosterBias,
      shelter: {
        on: fx.raining,
        strength: round4(intensity),
        destination: fx.raining ? NPC_WEATHER_DIALS.coverZoneId : null,
        reasons: [because[0]],
      },
      motion: { reducedMotion, easeSeconds: dials.easeSeconds, snapped, eased: !snapped },
      fetch: { floorMs, floorPreserved, layerFetches: 0 },
      // --- survival honesty: weather.js owns the penalty, this does not ---
      effects: fx,
      survival: { appliesPenalty: false, ownedBy: 'weather.js:survivalEffects', effects: fx },
      // --- resume / gap accounting (nothing inside a gap is simulated) ---
      resumed: first && resumeFromMs !== null,
      gapMs,
      simulatedGap: false,
      because,
    };
    return snap;
  }

  /**
   * A splash request for one footfall. Splashes are synced to footsteps:
   * a step that does not land raises nothing, and a dry or frozen street
   * raises nothing however hard the foot comes down. Sixty frames of
   * standing still is sixty no-draws — never a roll per frame.
   */
  function splashAt(footfall = {}) {
    if (!snap) return { draw: false, reason: 'the layer has not read the sky yet' };
    if (footfall.landed !== true) return { draw: false, reason: 'no footfall landed' };
    if (snap.flags.icy) return { draw: false, reason: 'the street is frozen' };
    if (!snap.flags.splash) return { draw: false, reason: 'the street is dry' };
    return {
      draw: true,
      spriteKey: 'gen:fx_splash',
      alpha: round4(clamp01(0.4 + 0.6 * snap.wetness)),
      reason: 'a footstep landed on a wet street',
    };
  }

  return {
    dials,
    weather: source,
    source: sourceKind,
    reducedMotion,
    update,
    snapshot: () => snap,
    splashAt,
    fetch: () => ({ floorMs, floorPreserved, layerFetches: 0 }),
    /** npc.js's U-035 law, delegated — one door, one law. */
    shelterDecisionFor: (state, dialOverrides = {}) => weatherDecisionFor(state, snap, dialOverrides),
    clipReflections: (view, street) => clipToStreet(view, street),
  };
}
