# GONZO M05 — A neighbourhood with things to do at dusk

Lane: M05
Points: 081-100
Primary boundary: Population, encounters, touring and authored effects
Depends on: M02 anchors, M04 inputs, M03 UI surface
Pinned base: release-v16 @ 5ac0727b3ee553fc684ddca1abfe0c7e6c448cfd
Full packet: release/gonzo/GONZO-TWIN-PACKET.md sha256 f3096c318ecac06bdcba9f09443b4b0d411db59452289d1f05311ddf78e9076f
Status: PROVISIONAL — EPIC2 is not validated. This lane runs against the pinned base and labelled fixtures only; its output is a patch + lane manifest for later rebase onto the validated EPIC2 tree. It is NOT release integration.

## Collision register (parent staging note)
Overlaps earlier frozen epics: client/js/npc.js (EPIC2/EPIC3); client/js/jobs.js (EPIC2/EPIC3). No live-tree edits are authorized from this lane's output until EPIC2 validates and the packet is rebuilt on that tree (packet §Release closure). EPIC3 remains DRAFT behind EPIC2.

## Hard constraints (estate)
Chromium 83 only (no String.prototype.replaceAll or other post-83 APIs in the boot path), vanilla JS, additive save schema only, service-worker version discipline, ORACLE-GATE criteria for any visual claim (movement = tracked NPC IDs in world coordinates). Output the applicable unified patch plus the machine-readable lane manifest the shared prompt requires. If you cannot produce a patch, return the typed blocker per point.

## Exact shared prompt (verbatim from packet)

You are a SkidZ on the Block implementation lane on the pinned base named in INPUTS. Your lane body defines the entire implementation scope. Read the actual code and audit evidence. Locate normal player entry points and callers. Find earlier estate implementations with specific relevant behavior before writing new code. Reuse canonical modules and verified predecessors, with source/hash/behavior citations. Verify the observed bug or explain what evidence is missing. Write a short plan, implement inside your owned boundary, build, run the native checks, dogfood with ordinary player inputs where available, audit the results, fix material failures and rerun. Deliver changes and executable evidence, not a proposal.

Use the shared contracts and local-first execution. All side effects must have a stable action ID and survive retries. Work with supported old saves, offline state and admitted input ranges. Use dated public sources, synthetic people and staged access for authority or payments. No unsupported live claims. Attach evidence to each point you claim. Keep untouched point IDs visible with blockers or deferred scope. A fixture can meet a fixture gate only. Do not use a teleport, inferred map coverage, generated screenshot or model assertion as gameplay proof.

Output the applicable patch or commit IDs, scope and changed paths, migrations, native commands with results, normal-control reproduction, point verdicts, assumptions and unknowns, and a rollback path. Include a machine-readable lane manifest with fields lane, base, commit_or_patch_sha256, paths, adds_contracts, consumes_contracts, points, commands, receipts, expected_captures, blockers, rollback. For each applicable capture state conditions, expected visible evidence and what would fail; name captures that are outside the lane. Completion requires independent acceptance with the exact artifact. If context is missing, make the smallest supported change and retain a typed blocker, source and next recoverable step for each point you cannot prove.

INPUTS follow. Check that their base and hashes match before making a claim.

## Lane body — Prompt 05 (verbatim from packet)

M05 owns points 081–100. Deliver a playable dawn-to-night circuit around one approved event frontage and the guide’s 37/43 Hastings, Carnegie and Rickshaw route. Reuse deterministic resident identity and the current dialogue resolver, give regular-2 a local memory, and let one witnessed rumour travel by ordinary NPC movement. Use no real attendee or care-client data. Give one clinic schedule, alley cat, performance crowd, loading prop, political dummy chorus, fictional faction tension and Harm Production scene distinct player affordances. Implement game-only item onset and recovery plus readable reduced effects. Add a shooting-location tour beat only on a verifiable anchor with original/authorized visuals; record any unresolved Redux II or St. Paul’s details. Deliver fixed-seed displacement evidence, queue cancellation, weather response, two actor paths, and time-of-day playback.

## The contract (verbatim from packet)

### The contract

SkidZ distributes the estate through play. The cabinet is the arcade, the street is the press, and the block is the directory. Keep RFC-001’s game-first, offline-print-run, signed-publication and local-first rules. No crypto on storefront surfaces. Zack owns THE CUTE CITY RAG. Everybody else can publish beside it through their own paper, newspaper box, wall, building or street. Product credits are earned by a player-verifiable effect backed by a capability and receipt. Preserve the original arcade appetite for readable dares, secrets and fast runs and develop an original Vancouver vocabulary of venues, housing, weather and grudges.

**Evidence labels.** LIVE means observed through shipped player controls on an identified run. ARCHIVE means present in a recovered source or authored record. FIELD means externally sourced, dated and scoped. PROPOSED means specified in this RFC. Use Proven, Unknown or Disproven for individual claims, with a source and reason. A capture proves its visible state. A paired capture plus matched entity trace can prove displacement. A code reference proves a dependency exists in that snapshot. A receipt proves the event it actually describes. An official listing proves an advertised event and says nothing about who attended. Crowd bodies, drug effects, clinical encounter schedules, rumours and fictional accusations are game simulation. Published facts and real persons retain their own provenance. Political targets are mechanical campaign dummies. Harm Production and all affected persons in its story are fictional.

**Player inputs to preserve.** Mira and Eileen already make a good opening route. Cordova east → Main south → the approach from below Eileen worked. Pender → Columbia/Hastings hit occlusion and a movement trap. A bought bowl plus the free bowl yielded two $20 payments in one run. A separate run showed $65, mission delivered, then refresh → spawn at $40 with the opening objective. Traffic hit the player during Dusty’s choices. There were useful miniatures already in Marty’s investment, the $8 one-shot dig, the $10 recovered phone, the tote spread and the orange-ball clue. The free-roam pass found the Bridge Keeper refusal, Marugame and Nuba map pins without shop interaction at tested points, regular-2 with a talk prompt but no authored encounter, the landscaped frontage, overlapping labels, and eastward stalling past Abbott on Keefer. The Field Manuals shelf worked via keyboard, a frozen pause toast covered it, and J did not open a visible Journal at two positions. R opened the same visible front page in two places. Cambie road-centred glows and the simulated-transit upstream error were visible. Cause of the blockers, live feature denominator, current matrix cells, full asset history, deployed feeds, paid entry and 100% completion are Unknown.

**Release closure.** Keep EPIC3 DRAFT until EPIC2 is validated and the packet is rebuilt on that exact tree. The supplied Muse handoff reports 496,883 characters and a rehashed draft. Regenerate and measure the packet after the rebase. Preserve objective 13 and the failing examples in the supplied release contract. EPIC2 has a frozen packet and uses the retroactive harness procedure below. This RFC extends release policy when adopted. It is an execution input with proposed gates, not evidence that any campaign shipped.

**Technical shape.** One graph identity across GIS, navigation, POIs and the journal. One simulation clock, named seeded random streams and separately versioned content. One mutation path per owned domain. Existing game-native client code and interfaces stay at the browser boundary. Existing Rust estate services own service contracts where recovered. Do not add a second mission engine, renderer, receipt chain, feed bus, rules engine or shadow authority. Local play works through stored or authored state when Lucidota is absent. Providers never own world transitions. Use deterministic logic for state, routing, settlement and evidence. Let inference and learned ranking supply bounded, optional presentation or suggestions.

**Order.** First secure the playable base, geometry and visual oracle. Then prove two vertical routes. Route A is Mira → Eileen → checkpoint → one RAG slip. Route B is 37/43 W Hastings → local show frontage → grounded tour stop → bounded transit or bike → one replayable local history. B can begin on recorded feeds. Keep both routes playable on the supported phone and offline. Expand districts and estate interactions on top of the same primitives. The number ranges below are work ownership boundaries and stable acceptance identifiers.

## Owned RFC points 081-100 (verbatim from packet)

## 81–100 · Residents, nightlife and daily indignities

081. **Stable resident seeds.** Percyphon identities preserve actor ID, anchors, routine and appropriate provenance through reload. Compare the same actor twice and a different actor under the same scene seed.
082. **Borrowed personas.** Show deliberately composed synthetic personas in one authored encounter and record their component lineage. Verify that changing the composite leaves both base records stable.
083. **Regular-2 learns the block.** Replace fake talk affordance with a real context line or explicitly label passersby. Give one regular a routine, one local recollection and one disagreement that can surface elsewhere.
084. **Context and register.** Extend the archived U-044 zone resolution through existing selectors. Test same NPC, two places, fixed seed and unchanged identity with different permitted lines.
085. **Rumour propagation.** An audible conversation emits a seeded social event. Follow who heard it within range and time, who inferred a different version and who later corrects it.
086. **Guide route.** Walk a small group through 37/43 Hastings, Carnegie and Rickshaw using timed waypoint beats, crowd pace and weather. Tour followers can disperse and regroup without blocking sidewalks.
087. **Spotlight the right door.** Trigger a brief pole- or stage-anchored façade highlight and source citation per stop. Check wrong frontage, peer obstruction and readability at night.
088. **X-Files location pass.** Start with the sourced Redux II Water Street lead. Verify episode, exact block and shot orientation separately. Research the St. Paul’s lead as a distinct scene and mark unsupported anchors Unknown.
089. **Scully freeze beat.** At an approved shot location, cue a freeze frame from authorized material or an original illustrated homage, with episode/source and real-versus-fictional geography. The “this is Washington” gag survives offline.
090. **Cats with routes.** Add alley cats with shelter, weather, night traffic and curiosity behavior. Play one harmless tailing secret that teaches a walkable alley shortcut.
091. **Rest and fatigue animations.** Author distinct waiting, exhausted, sleeping and shelter-seeking poses for synthetic people. Avoid repetitive clones; track state and transitions in fixed-weather replay.
092. **Fictional faction friction.** Build rival crews with internal classes, grudges, alliances, access and supply pressure. Handle conflict through dialogue, reputation and authored arcade encounters. Differentiate behaviour from a person’s health status.
093. **Harm Production.** Invent a red-vest skull-token bureaucracy handing out game-only contraband, foam props and contradictory permits. Stage a sad/funny scene about paperwork creating the shortage it claims to solve.
094. **Fictional clinic clock.** Use synthetic 05:00, 08:00, 11:00 and 13:00 shifts with weather, queue spill and alternate services. Timing is authored; no link to real clients, medicines or pickup schedules.
095. **Consumable state machine.** Give fictional meals and substances onset, duration, competing buffs, withdrawal and recovery as visible game mechanics. Test saturation, ordering and save/resume with fictional values and no real dosing advice.
096. **Readability of impairment.** Toggle trails, blur, rumble and flashes independently. Provide equivalent status icons/captions and a playable route under all impairment accessibility modes.
097. **Conga and chorus.** Recover the archived Hastings formation and bro chorus. Stage a political street gag using fictionalized parade dialogue and a score combo on breakaway mechanical campaign dummies.
098. **Nightlife by doorstep.** Author punk, metal, goth, dance and pop queues with distinct signage, arrival rhythms, load-out and consent-respecting venue atmosphere. Admission and egress remain readable on a small screen.
099. **A day of living.** Run a free-roam circuit at dawn, midday, doors and last transit. Give each stop a distinct reason to linger, room to pass, a witness and at least one ordinary action.
100. **Fiction/readback audit.** Audit every named person, listed event, historical statement, licensed asset and invented quote through the publishing process. Show source and simulation labels at the point where confusion could arise.

## Pinned source inventory (sha256, base gonzo-twin @ release-v16)

- client/js/systems/day.js — 7182 bytes — sha256 a9b30cfc439ef74b7ab8668c565618d499d157a5a375cb6eaf306b37748a1fec
- client/js/weather.js — 9583 bytes — sha256 7da87729e48543b4f2c885b4f727dab11dbcbb5d5e18e323d312d9cf90ea4fbb
- client/js/systems/dialogue.js — 26599 bytes — sha256 0566dc67cf24b6851b18458f36edb4d38cdc8e19c2a549408e058aa7c9bee531
- client/js/npc.js — 80293 bytes — sha256 60169be043512182d1a17ffa55acc1ce932d53da09aaae08408da75826434b07 EPIC2 EPIC3

## Source excerpts (pinned base; files not excerpted are inventoried above — read them at the pinned base and verify hashes before claiming)

### client/js/systems/day.js — sha256 a9b30cfc439ef74b7ab8668c565618d499d157a5a375cb6eaf306b37748a1fec

````
// Day cycle (production package U-019): the one object the loop asks
// about time. Binds weather.js's real America/Vancouver clock to the
// weather client's state and answers, deterministically from those
// two inputs alone:
//
//   - the Vancouver hour (hourFloat / text) — re-derived per call by
//     vancouverNow(), never accumulated, so it cannot drift;
//   - the game day and its 07:00 boundary — a game day runs from
//     07:00 Vancouver to the next 07:00, and crossing that break
//     fires exactly one 'day-rollover' event per crossing, which is
//     the event the dawn settlement (dawn.js, settleHour 7) consumes;
//   - the phase of the day ('dawn' in the settlement window, else
//     'night' / 'rush' / 'day' from the clock's own flags);
//   - the weather phase (survivalEffects' condition) and the full
//     survival-effects surface, passed through from weather.js.
//
// No timers, no polling (G2): the loop calls update(nowMs); weather
// refetches ride weather.js's own refreshMs throttle. Same inputs
// (clock readings + weather state) in = same snapshot out — there is
// no randomness here to deal (CHANCE-DOCTRINE: the clock and the sky
// are inputs, read before anything commits).
//
// Cross-session continuity (U-023): a cycle created WITHOUT a resume
// point baselines silently on its first update (U-019). A cycle
// created with `resumeFromMs` — the previous session's save instant
// (the save.js envelope's savedAt the host read back) — starts from
// THAT instant's game day instead, so the first update() after a
// reload emits exactly the 07:00 rollovers the gap crossed: one per
// missed break, in order, never compressed into one and never
// skipped. Real Vancouver time is the only clock; nothing about the
// gap is simulated or caught up — the rollovers are the accounting.

import {
  createWeatherClient, updateWeather, survivalEffects, vancouverNow,
} from '../weather.js';

export const DAY_DIALS = {
  // dial: the game day breaks at 07:00 Vancouver — the same break
  // dawn.js's DAWN_DIALS.settleHour names for the settlement rite.
  dayStartHour: 7,
};

function pad2(n) { return String(n).padStart(2, '0'); }

// The game-day key (YYYY-MM-DD) a vancouverNow() reading belongs to:
// the calendar date of the most recent dayStartHour break. Before the
// break, the reading belongs to the day that started yesterday.
export function dayKeyFor(now, dials = DAY_DIALS) {
  let { year, month, day } = now;
  if (now.hourFloat < dials.dayStartHour) {
    const prev = new Date(Date.UTC(year, month - 1, day));
    prev.setUTCDate(prev.getUTCDate() - 1);
    year = prev.getUTCFullYear();
    month = prev.getUTCMonth() + 1;
    day = prev.getUTCDate();
  }
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

// Phase of the day from the clock reading alone. The settlement
// window [dayStartHour, dayStartHour + 1) is 'dawn' and wins over the
// night flag (07:xx is where the night breaks); then the clock's own
// night/rush flags; then plain 'day'.
export function phaseFor(now, dials = DAY_DIALS) {
  if (now.hourFloat >= dials.dayStartHour && now.hourFloat < dials.dayStartHour + 1) return 'dawn';
  if (now.isNight) return 'night';
  if (now.rush) return 'rush';
  return 'day';
}

// The day key one day after `key` (YYYY-MM-DD), via UTC date math
// (day keys are calendar dates; UTC keeps the increment DST-free).
function nextDayKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`;
}

// The rollover events between two game-day keys, oldest first: one
// per 07:00 break crossed, each naming the day that ended and the
// day that began. A backwards clock (fromKey after toKey) cannot be
// un-crossed; it reports the single step back, as before U-023.
function rolloverEvents(fromKey, toKey, now, nowMs) {
  const events = [];
  const make = (day, previousDay) => ({
    type: 'day-rollover', day, previousDay, at: nowMs, hourFloat: now.hourFloat, text: now.text,
  });
  if (fromKey === toKey) return events;
  if (fromKey > toKey) {
    events.push(make(toKey, fromKey));
    return events;
  }
  let cursor = fromKey;
  // The guard only trips on a corrupt key: real gaps are days, not
  // centuries, and a runaway loop must never hang the frame.
  for (let guard = 0; guard < 4000 && cursor !== toKey; guard += 1) {
    const next = nextDayKey(cursor);
    events.push(make(next, cursor));
    cursor = next;
  }
  if (cursor !== toKey) {
    events.length = 0;
    events.push(make(toKey, fromKey));
  }
  return events;
}

export function createDayCycle(options = {}) {
  const dials = { ...DAY_DIALS, ...(options.dials || {}) };
  const weather = options.weatherClient || createWeatherClient(options.weatherOptions);
  const clock = options.clock || vancouverNow;
  let snap = null;
  // The baseline: null for a fresh cycle (first update baselines
  // silently), or the game day of the resume instant when the host
  // passes resumeFromMs (U-023) — then the first update emits the
  // gap's missed rollovers instead of swallowing them.
  let lastDayKey = null;
  let resumeDayKey = null;
  if (Number.isFinite(options.resumeFromMs)) {
    resumeDayKey = dayKeyFor(clock(options.resumeFromMs, weather.cfg), dials);
    lastDayKey = resumeDayKey;
  }

  // Advance the cycle to nowMs. Returns the events this call fired
  // (usually []): one { type: 'day-rollover', day, previousDay, at,
  // hourFloat, text } per 07:00 crossing since the previous call —
  // or, on the first call of a resumed cycle, per crossing the
  // offline gap contained. A fresh cycle's first call only
  // establishes the baseline — it fires nothing, so it never
  // invents a settlement for a day it did not watch end.
  function update(nowMs = Date.now()) {
    updateWeather(weather, nowMs);
    const now = clock(nowMs, weather.cfg);
    const key = dayKeyFor(now, dials);
    const events = lastDayKey === null ? [] : rolloverEvents(lastDayKey, key, now, nowMs);
    lastDayKey = key;
    snap = {
      now,
      hour: now.hour,
      minute: now.minute,
      hourFloat: now.hourFloat,
      text: now.text,
      dayKey: key,
      isNight: now.isNight,
      rush: now.rush,
      phase: phaseFor(now, dials),
      weatherPhase: null, // filled below from the effects surface
      weatherMode: weather.mode,
      effects: survivalEffects(weather),
    };
    snap.weatherPhase = snap.effects.condition;
    return events;
  }

  return {
    dials,
    weather,
    update,
    // The last snapshot built by update() (null before the first).
    snapshot: () => snap,
    now: () => (snap ? snap.now : null),
    hourFloat: () => (snap ? snap.hourFloat : null),
    dayKey: () => lastDayKey,
    // The game day this cycle resumed from (null when fresh).
    resumeDayKey: () => resumeDayKey,
    phase: () => (snap ? snap.phase : null),
    // Survival surface, recomputed from the live weather state on
    // every read (survivalEffects is a pure function of the client).
    effects: () => survivalEffects(weather),
  };
}

````

### client/js/weather.js — sha256 7da87729e48543b4f2c885b4f727dab11dbcbb5d5e18e323d312d9cf90ea4fbb

````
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

````
