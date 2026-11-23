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
