# GONZO M04 — Tonight’s city, with the last ride home

Lane: M04
Points: 061-080
Primary boundary: City events, repeater adapters and rides
Depends on: M02 access connectors, M01 action contract
Pinned base: release-v16 @ 5ac0727b3ee553fc684ddca1abfe0c7e6c448cfd
Full packet: release/gonzo/GONZO-TWIN-PACKET.md sha256 f3096c318ecac06bdcba9f09443b4b0d411db59452289d1f05311ddf78e9076f
Status: PROVISIONAL — EPIC2 is not validated. This lane runs against the pinned base and labelled fixtures only; its output is a patch + lane manifest for later rebase onto the validated EPIC2 tree. It is NOT release integration.

## Collision register (parent staging note)
Overlaps earlier frozen epics: client/js/transit.js (EPIC2/EPIC3). No live-tree edits are authorized from this lane's output until EPIC2 validates and the packet is rebuilt on that tree (packet §Release closure). EPIC3 remains DRAFT behind EPIC2.

## Hard constraints (estate)
Chromium 83 only (no String.prototype.replaceAll or other post-83 APIs in the boot path), vanilla JS, additive save schema only, service-worker version discipline, ORACLE-GATE criteria for any visual claim (movement = tracked NPC IDs in world coordinates). Output the applicable unified patch plus the machine-readable lane manifest the shared prompt requires. If you cannot produce a patch, return the typed blocker per point.

## Exact shared prompt (verbatim from packet)

You are a SkidZ on the Block implementation lane on the pinned base named in INPUTS. Your lane body defines the entire implementation scope. Read the actual code and audit evidence. Locate normal player entry points and callers. Find earlier estate implementations with specific relevant behavior before writing new code. Reuse canonical modules and verified predecessors, with source/hash/behavior citations. Verify the observed bug or explain what evidence is missing. Write a short plan, implement inside your owned boundary, build, run the native checks, dogfood with ordinary player inputs where available, audit the results, fix material failures and rerun. Deliver changes and executable evidence, not a proposal.

Use the shared contracts and local-first execution. All side effects must have a stable action ID and survive retries. Work with supported old saves, offline state and admitted input ranges. Use dated public sources, synthetic people and staged access for authority or payments. No unsupported live claims. Attach evidence to each point you claim. Keep untouched point IDs visible with blockers or deferred scope. A fixture can meet a fixture gate only. Do not use a teleport, inferred map coverage, generated screenshot or model assertion as gameplay proof.

Output the applicable patch or commit IDs, scope and changed paths, migrations, native commands with results, normal-control reproduction, point verdicts, assumptions and unknowns, and a rollback path. Include a machine-readable lane manifest with fields lane, base, commit_or_patch_sha256, paths, adds_contracts, consumes_contracts, points, commands, receipts, expected_captures, blockers, rollback. For each applicable capture state conditions, expected visible evidence and what would fail; name captures that are outside the lane. Completion requires independent acceptance with the exact artifact. If context is missing, make the smallest supported change and retain a typed blocker, source and next recoverable step for each point you cannot prove.

INPUTS follow. Check that their base and hashes match before making a claim.

## Lane body — Prompt 04 (verbatim from packet)

M04 owns points 061–080. Extend the existing repeater/eventd contract with normalized calendar producers. Use recorded Astoria cards for DAS MORTUARY and CLUB DEAD, an explicit Rickshaw conflicting-doors fixture, a Heatley availability case, Biltmore’s off-map case, and ambiguous and skipped Vancouver clock tests. Verify explicit dates, source identity, cancellation, freshness and replays. Keep collector authentication on the worker side. Bind Hastings/Abbott from real stop data and implement a normal board/ride/alight path with one fare and connected exit. Exercise SkyTrain and ferry through supported compatible route fixtures, and mark live legs that you cannot prove. Test out-of-bounds, no feed, stale feed and repeated event delivery. Deliver outputs for signage, dispatch and the RAG keyed to one incident. Give M05 one event-to-frontage projection and M06 the immutable capture and revision envelopes.

## The contract (verbatim from packet)

### The contract

SkidZ distributes the estate through play. The cabinet is the arcade, the street is the press, and the block is the directory. Keep RFC-001’s game-first, offline-print-run, signed-publication and local-first rules. No crypto on storefront surfaces. Zack owns THE CUTE CITY RAG. Everybody else can publish beside it through their own paper, newspaper box, wall, building or street. Product credits are earned by a player-verifiable effect backed by a capability and receipt. Preserve the original arcade appetite for readable dares, secrets and fast runs and develop an original Vancouver vocabulary of venues, housing, weather and grudges.

**Evidence labels.** LIVE means observed through shipped player controls on an identified run. ARCHIVE means present in a recovered source or authored record. FIELD means externally sourced, dated and scoped. PROPOSED means specified in this RFC. Use Proven, Unknown or Disproven for individual claims, with a source and reason. A capture proves its visible state. A paired capture plus matched entity trace can prove displacement. A code reference proves a dependency exists in that snapshot. A receipt proves the event it actually describes. An official listing proves an advertised event and says nothing about who attended. Crowd bodies, drug effects, clinical encounter schedules, rumours and fictional accusations are game simulation. Published facts and real persons retain their own provenance. Political targets are mechanical campaign dummies. Harm Production and all affected persons in its story are fictional.

**Player inputs to preserve.** Mira and Eileen already make a good opening route. Cordova east → Main south → the approach from below Eileen worked. Pender → Columbia/Hastings hit occlusion and a movement trap. A bought bowl plus the free bowl yielded two $20 payments in one run. A separate run showed $65, mission delivered, then refresh → spawn at $40 with the opening objective. Traffic hit the player during Dusty’s choices. There were useful miniatures already in Marty’s investment, the $8 one-shot dig, the $10 recovered phone, the tote spread and the orange-ball clue. The free-roam pass found the Bridge Keeper refusal, Marugame and Nuba map pins without shop interaction at tested points, regular-2 with a talk prompt but no authored encounter, the landscaped frontage, overlapping labels, and eastward stalling past Abbott on Keefer. The Field Manuals shelf worked via keyboard, a frozen pause toast covered it, and J did not open a visible Journal at two positions. R opened the same visible front page in two places. Cambie road-centred glows and the simulated-transit upstream error were visible. Cause of the blockers, live feature denominator, current matrix cells, full asset history, deployed feeds, paid entry and 100% completion are Unknown.

**Release closure.** Keep EPIC3 DRAFT until EPIC2 is validated and the packet is rebuilt on that exact tree. The supplied Muse handoff reports 496,883 characters and a rehashed draft. Regenerate and measure the packet after the rebase. Preserve objective 13 and the failing examples in the supplied release contract. EPIC2 has a frozen packet and uses the retroactive harness procedure below. This RFC extends release policy when adopted. It is an execution input with proposed gates, not evidence that any campaign shipped.

**Technical shape.** One graph identity across GIS, navigation, POIs and the journal. One simulation clock, named seeded random streams and separately versioned content. One mutation path per owned domain. Existing game-native client code and interfaces stay at the browser boundary. Existing Rust estate services own service contracts where recovered. Do not add a second mission engine, renderer, receipt chain, feed bus, rules engine or shadow authority. Local play works through stored or authored state when Lucidota is absent. Providers never own world transitions. Use deterministic logic for state, routing, settlement and evidence. Let inference and learned ranking supply bounded, optional presentation or suggestions.

**Order.** First secure the playable base, geometry and visual oracle. Then prove two vertical routes. Route A is Mira → Eileen → checkpoint → one RAG slip. Route B is 37/43 W Hastings → local show frontage → grounded tour stop → bounded transit or bike → one replayable local history. B can begin on recorded feeds. Keep both routes playable on the supported phone and offline. Expand districts and estate interactions on top of the same primitives. The number ranges below are work ownership boundaries and stable acceptance identifiers.

## Owned RFC points 061-080 (verbatim from packet)

## 61–80 · Transit, feeds and the city’s calendar

061. **Shared event envelope.** Use canonical source and venue IDs, URI, source capture, valid time, recorded time, content hash, revision, status and confidence. Save raw evidence using existing custody paths.
062. **TransLink ownership.** Static GTFS owns stops, platforms, routes, calendars and scheduled trips. Fresh GTFS Realtime overlays positions, trip changes and alerts. Keep secrets and polling in the existing repeater.
063. **Clear feed modes.** Present LIVE, RECORDED, SCHEDULED, SIMULATED and UNAVAILABLE with source and age. Reproduce the upstream error, cached operation and recovery with distinct player-facing states.
064. **Directional stop binding.** Bind the Hastings/Abbott stop to a GTFS ID and accessible sidewalk; verify it is on the correct street and direction. Position and prompt identify the same service.
065. **Actual bus riding.** Warn before boarding, charge the game fare once, attach the player to the trip, display stops and accept alight. Reload mid-ride and recover without another charge.
066. **SkyTrain and ferry.** Use platform and dock connectors, boarding windows and independent fare policy. Prove one valid rail leg and one ferry leg only with supported destinations; record unavailable legs visibly.
067. **Travel bounds.** Use boundedRideStops or equivalent verified contract. Clip at the first unsafe/unmapped stop, guarantee a connected exit and fall back to a valid prior alighting if a target disappears.
068. **Printed transfers.** Give the player a timed transfer receipt, explain expiry and verify valid reuse, missed connection and single-charge behavior.
069. **Service disruption.** An alert delays a delivery, repopulates waiting areas and can create a RAG item. Replay it at fixed time and show the pre-alert and changed route with the same job ID.
070. **Astoria adapter.** Reuse the prototype DOM extractor for first-party cards and run preserved DAS MORTUARY and CLUB DEAD captures. Empty/broken source yields unavailable. It does not cancel the calendar.
071. **Rickshaw adapter.** Normalize detail pages, preserving conflicts such as 11:59 p.m. versus 7 p.m. doors. Quarantine conflicts for editorial review, with neither a queue nor a fake precise start.
072. **Heatley adapter.** Establish authoritative time-stamped listing coverage or use a reviewed explicitly dated feed/entry. Show venue identity without inventing a calendar.
073. **Biltmore adapter.** Resolve first-party/ticketing references and Prince Edward frontage. Inside the DTES slice use trip demand, printed references or rumour; place a physical queue only in a map that covers its entrance.
074. **Discovery and RSS.** Ticketmaster is supplemental with reviewed venue-ID crosswalk and server paging; RSS accepts explicit event occurrence independent of article publication date. Reject unresolved places and vague starts.
075. **Time correctness.** Pin Vancouver’s post-transition UTC−7 rule and historical DST behavior per capture. Test ambiguous repeated hour, skipped hour, winter shows and old handset zone data.
076. **Revision and deduplication.** Merge cross-posts only with defensible identity links. Preserve first-party cancellation, reschedule and late update evidence. A replay before correction shows the earlier known state.
077. **Queue ecology.** Spawn synthetic agents along safe ingress before doors, spread arrivals according to authored profiles and disperse after an explicit end. Provide two venue-specific styles and test event cancellation.
078. **Backstage and loading.** Give fictional crews and tour buses legal loading anchors, no overlap with active bike lanes or stops. Differentiate observed road restrictions from authored artist logistics.
079. **Public signals.** Route weather, city alerts, roadworks and public events through existing collectors and eventd. Use bounded backfill and fixture replay during outages, and never infer attendance or track real individuals.
080. **One event, three effects.** Demonstrate signage, dispatch and a news draft consuming one event. Verify that one slow subscriber neither delays the others nor duplicates a published bulletin on reconnect.

## Pinned source inventory (sha256, base gonzo-twin @ release-v16)

- client/js/bus-schedule.js — 5350 bytes — sha256 8b20d042d16460efc1a2f345b45c2bd14fd9da68ab6d62f244d3732b3d84d866
- client/js/bus-timetable.js — 2670 bytes — sha256 622de6be8ed29d098ceadc4d851992c70be308c7cb8ba6f3c81209bdb8e7dbdf
- client/js/transit.js — 35021 bytes — sha256 c0a524e6be365bcda838648514f66457b2675ab056950fa4bf1c8d01b886bbb3 EPIC2 EPIC3
- client/js/systems/day.js — 7182 bytes — sha256 a9b30cfc439ef74b7ab8668c565618d499d157a5a375cb6eaf306b37748a1fec

## Source excerpts (pinned base; files not excerpted are inventoried above — read them at the pinned base and verify hashes before claiming)

### client/js/bus-schedule.js — sha256 8b20d042d16460efc1a2f345b45c2bd14fd9da68ab6d62f244d3732b3d84d866

````
// bus-schedule.js — THE REAL SCHEDULE (Zack's ruling, 2026-11-23).
//
// Buses run when buses run: according to the real TransLink
// schedule for the block's routes. The schedule of record is the
// GTFS timetable (client/data/bus-timetables.json, dealt by
// transit.js via bus-timetable.js — WO-1); this headway table is
// the FALLBACK deck for the bundled simulation (transit.js),
// consulted only when the timetable data has not loaded or a
// route is not in it. When the repeater's GTFS-RT feed IS live,
// the vehicles on the street are the real vehicles at their
// real positions — the schedule by construction — and neither
// table is consulted.
//
// Why a table at all: the repeater serves GTFS-RT snapshots only
// (/v1/vehicles, /v1/trips, /v1/alerts — probed 2026-11-23; there
// is no schedule or headway endpoint, and the feed currently
// answers 503 key_not_configured). The numbers below are
// TransLink's published weekday headways, never invented:
//
//   Sources (retrieved 2026-11-23):
//   - Canada Transit Atlas route pages, which republish
//     TransLink's published GTFS (valid through 2027-01-03) as
//     average headways by daypart and direction:
//       transit.kevinnewman.ca/translink/r5
//       transit.kevinnewman.ca/translink/19
//   - Route 3: TransLink's own timetable (translink.ca route 3
//     schedule — Marine Drive Station departure board: midday
//     departures every 15 min, PM peak every ~12-13, evening
//     every ~16, last trip 1:30am), cross-checked against
//     Moovit's published ranges (weekday 12-16 min to Marine Dr
//     Station, 12-18 to Waterfront; hours 05:23-02:02 southbound,
//     first northbound departure 4:48am). The Atlas page for
//     route 3 timed out on retrieval; the daypart series below
//     is the terminus-board series, applied to both directions
//     (the two directions' published ranges overlap throughout).
//
// Dayparts (the Atlas's bands, hours of the service day):
//   early 3-6 · AM rush 6-9 · midday 9-15 · PM rush 15-19 ·
//   evening 19-24 · overnight 0-3.
// Directions: 'a' runs the sim path forward (R5/19: eastbound;
// 3: southbound), 'b' runs it back. firstMin/lastMin are minutes
// after midnight of the service day; lastMin past 1440 is an
// after-midnight last trip. Outside [firstMin, lastMin] the route
// does not run — the street is empty of its buses, as it is on
// the real street.

export const BUS_DAYPARTS = [
  { id: 'overnight', from: 0, to: 3 },
  { id: 'early', from: 3, to: 6 },
  { id: 'am-rush', from: 6, to: 9 },
  { id: 'midday', from: 9, to: 15 },
  { id: 'pm-rush', from: 15, to: 19 },
  { id: 'evening', from: 19, to: 24 },
];

// headwayMin arrays are in BUS_DAYPARTS order:
// [overnight, early, am-rush, midday, pm-rush, evening].
export const BUS_SCHEDULE = {
  source: 'TransLink published GTFS via Canada Transit Atlas (R5, 19) + TransLink route 3 timetable, retrieved 2026-11-23',
  routes: {
    R5: {
      // Hastings St RapidBus. a = to SFU (eastbound), b = to Burrard Station.
      firstMin: { a: 291, b: 298 }, // 4:51 / 4:58
      lastMin: { a: 1536, b: 1487 }, // 1:36 / 0:47
      headwayMin: {
        a: [21, 11, 6, 9, 7, 14],
        b: [21, 12, 6, 12, 7, 16],
      },
    },
    19: {
      // Kingsway, on Pender through the block. a = to Metrotown, b = to Stanley Park.
      firstMin: { a: 290, b: 305 }, // 4:50 / 5:05
      lastMin: { a: 1530, b: 1595 }, // 1:30 / 2:35
      headwayMin: {
        a: [35, 17, 9, 11, 10, 13],
        b: [26, 16, 10, 12, 11, 16],
      },
    },
    3: {
      // Main. a = to Marine Dr Station (southbound), b = to Waterfront.
      firstMin: { a: 323, b: 288 }, // 5:23 / 4:48
      lastMin: { a: 1562, b: 1530 }, // 2:02 / 1:30
      headwayMin: {
        a: [22, 18, 12, 14, 13, 16],
        b: [22, 18, 12, 14, 13, 16],
      },
    },
  },
};

export function daypartIndexAt(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  for (let i = 0; i < BUS_DAYPARTS.length; i += 1) {
    if (h >= BUS_DAYPARTS[i].from && h < BUS_DAYPARTS[i].to) return i;
  }
  return 0;
}

// The scheduled headway (minutes) for a route/direction at an
// absolute service-day time in minutes (may exceed 1440 for
// after-midnight trips of the same service day). null when the
// route is not running at that time.
export function scheduledHeadwayMin(routeId, direction, serviceMin) {
  const route = BUS_SCHEDULE.routes[routeId];
  if (!route) return null;
  if (serviceMin < route.firstMin[direction] || serviceMin > route.lastMin[direction]) return null;
  const hourFloat = (serviceMin / 60) % 24;
  return route.headwayMin[direction][daypartIndexAt(hourFloat)];
}

// The day's departure series (minutes of the service day) for a
// route/direction: first departure, then each next departure one
// scheduled headway later, walking the dayparts as they change,
// through the last departure. Deterministic — the same table
// deals the same day, every day.
export function departureSeriesMin(routeId, direction) {
  const route = BUS_SCHEDULE.routes[routeId];
  if (!route) return [];
  const out = [];
  let t = route.firstMin[direction];
  while (t <= route.lastMin[direction]) {
    out.push(t);
    const headway = scheduledHeadwayMin(routeId, direction, t);
    if (!headway) break;
    t += headway;
  }
  return out;
}

````

### client/js/bus-timetable.js — sha256 622de6be8ed29d098ceadc4d851992c70be308c7cb8ba6f3c81209bdb8e7dbdf

````
// bus-timetable.js — WO-1: the real timetable, as data.
//
// The data of record is client/data/bus-timetables.json, imported
// from TransLink's published static GTFS by
// tools/build_bus_timetables.mjs (feed 26SEP_20261120, the cycle
// that began September 7, 2026): all ten NightBus routes, every
// day route serving a stop inside the mapped world, route
// geometry, and the service calendars reduced to the feed's three
// regular day types (weekday = Mon-Fri service, saturday, sunday).
// This module is the pure read side: day-type arithmetic and
// per-route/direction/day-type trip lookup. transit.js deals the
// trips; nothing here invents a time.

export const DAY_TYPES = ['weekday', 'saturday', 'sunday'];
const WEEKDAY_CYCLE = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

// GTFS service days: a trip timed 25:39 belongs to the service
// day that began the previous clock day. The sim asks for the
// day types of "today's" service day and yesterday's; weekday
// names (from the real Vancouver clock) map to day types here.
export function dayTypeForWeekday(weekday) {
  if (weekday === 'saturday') return 'saturday';
  if (weekday === 'sunday') return 'sunday';
  return 'weekday';
}

export function previousWeekday(weekday) {
  const i = WEEKDAY_CYCLE.indexOf(weekday);
  if (i < 0) return null;
  return WEEKDAY_CYCLE[(i + WEEKDAY_CYCLE.length - 1) % WEEKDAY_CYCLE.length];
}

// The Vancouver weekday name for an epoch-ms instant, matching
// weather.js's world clock (America/Vancouver, always).
const vanWeekdayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Vancouver', weekday: 'long' });
export function vancouverWeekday(nowMs = Date.now()) {
  return vanWeekdayFormat.format(new Date(nowMs)).toLowerCase();
}

export function timetableRoute(data, routeId) {
  return data?.routes?.[routeId] || null;
}

// Trips for one route / sim direction / day type:
// [{ dep, end, pts: [[stopIndex, arrMin, depMin], ...] }] with
// times in service-day minutes (may exceed 1440). The direction
// record's stops array resolves stopIndex -> { id, name, lat, lon }.
export function timetableTrips(data, routeId, simDir, dayType) {
  const dir = timetableRoute(data, routeId)?.dirs?.[simDir];
  if (!dir) return [];
  return dir.trips?.[dayType] || [];
}

export function timetableStops(data, routeId, simDir) {
  return timetableRoute(data, routeId)?.dirs?.[simDir]?.stops || [];
}

// Origin departure series (service-day minutes) for a day type.
export function timetableSeries(data, routeId, simDir, dayType) {
  return timetableRoute(data, routeId)?.dirs?.[simDir]?.series?.[dayType] || [];
}

````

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
