// Sleep — sleep spots, placements, the dealt night, digger
// movement, detection, and the night simulation. WO-009
// (spec §3.6) + CHANCE DOCTRINE (docs/CHANCE-DOCTRINE.md,
// 2026-11-23): chance is INPUT, never OUTPUT.
//
// THE OLD MODEL IS DELETED: no digChanceByTier, no
// prowlChancePerHour, no hazardChancePerHour, no flat find roll
// anywhere. A night is DEALT before the player commits — the
// digger roster, their routes and active windows, the weather,
// the sweep — drawn from finite seeded bags without replacement
// and exposed whole as scoutable street knowledge (dealNight).
// Resolution is then simulated, deterministically: diggers move
// along real routes inside real windows; detection accumulates
// only while a digger is actually near and searching, at a rate
// set by the sleeper's PHYSICAL exposure — concealment, light,
// noise, and the barrier time-cost the digger must spend at the
// spot before searching even counts. A dig fires through
// digSleeper (stain.js) only when accumulated detection crosses
// the threshold inside the digger's window. Same dealt night +
// same spot = same outcome, provable by replaying the seed.
// Every dig in the report names its cause: digger, route, hour,
// exposure total.
//
// THE RULES (spec §3.6): a character must sleep. Log off — or
// collapse from exhaustion — and the character sleeps WHERE THEY
// LIE, or at their chosen sleep spot if one is set. The body
// stays in the world, visible, for the duration. Sleepers can be
// DUG for 10–90% of cash on hand (digSleeper, stain.js), never
// of locker contents, never of rep. Spot quality is physics,
// never a percentage. A character who sleeps un-dug banks the
// night's surviving cash toward status (§3.2 consumes the
// report).
//
// Dials live in SLEEP_DIALS (G3: config, not constants).

import { digSleeper } from './stain.js';
import { defaultStorage } from './replay.js';

export const SLEEP_DIALS = {
  nightHours: 8,           // hourly ticks per night, 22:00 → 06:00
  ticksPerHour: 6,         // simulation resolution: 10-minute ticks
  maxDigsPerNight: 2,      // the block is cruel, not infinite
  // Detection algebra (doctrine rule 2): exposure × time ×
  // perception, accumulated and capped at the threshold.
  detectionPerHour: 3.4,   // base rate at visibility 1, perception 1
  detectionThreshold: 1.0, // accumulated exposure that becomes a dig
  // The dealt night (doctrine rules 1 + 3): finite bags, drawn
  // without replacement. Composition is public knowledge.
  rosterDraws: 3,          // cards drawn from the roster bag
  rosterBlankCards: 2,     // 'empty street' cards in the roster bag
  weatherBag: [            // the 7-card weather bag
    { id: 'clear', count: 3 }, { id: 'rain', count: 2 },
    { id: 'wind', count: 1 }, { id: 'storm', count: 1 },
  ],
  sweepBag: [              // the 4-card sweep bag
    { id: 'sweep', count: 1 }, { id: 'none', count: 3 },
  ],
  sweepSpeedPxPerHour: 420, // the sweep crew moves fast and lit
  sweepRadiusPx: 110,
  // 5.6 since the Wave-3 move-on repair (was 3.2). The
  // sweep has 6 ticks in its hour; per-tick exposure is
  // rate × visibility / 6. At 3.2 the doorway tier peaked
  // at 0.718 on the best pass the old deal could produce
  // (probe-measured) — under the 1.0 threshold always, so
  // the tier could never be moved on. At 5.6 the tiers
  // part by ticks-in-radius (clear weather): street
  // crosses at 2 ticks (1.36), doorway at 3 (1.20); a
  // one-tick glance — ten minutes inside the lamp — stays
  // under for both (0.68 street, 0.40 doorway).
  // Calibrated against the tick geometry, not raised
  // until it fired. See SWEEP_START_FRACTIONS for the
  // repair's other half.
  sweepDetectionPerHour: 5.6,
  roughTiers: ['street', 'doorway'], // the sweep only moves on rough sleepers
  // §3.6 ladder as PHYSICS, worst → best tier. concealment and
  // noise are 0..1 properties of the spot; light is 0..1;
  // barrierMin is the time a digger must spend at the spot
  // before any detection counts — a digger whose barrier budget
  // is smaller walks on, deterministically.
  spotPhysics: {
    street: { concealment: 0.05, light: 0.90, noise: 0.70, barrierMin: 0 },
    doorway: { concealment: 0.30, light: 0.70, noise: 0.60, barrierMin: 3 },
    squat: { concealment: 0.55, light: 0.40, noise: 0.50, barrierMin: 8 },
    shelter: { concealment: 0.70, light: 0.50, noise: 0.40, barrierMin: 20 },
    couch: { concealment: 0.80, light: 0.30, noise: 0.35, barrierMin: 35 },
    lockup: { concealment: 0.85, light: 0.25, noise: 0.30, barrierMin: 45 },
  },
};

// §3.6 quality ladder, worst → best. Rank is the defence order:
// open street < doorway < squat < shelter bed < couch (faction
// favour) < locker room / trike cab. The ladder is now carried
// by spotPhysics above — better spots are physically harder to
// search, not luckier.
export const SPOT_TIERS = ['street', 'doorway', 'squat', 'shelter', 'couch', 'lockup'];

export function tierRank(tier) { return SPOT_TIERS.indexOf(tier); }

// Physical exposure of a spot under dealt weather. The composed
// visibility the detection rate is built from — a true number,
// shown as-is (doctrine rule 4).
export function spotVisibility(physics, weather = NIGHT_WEATHER.clear) {
  const noise = Math.min(1, physics.noise * (weather ? weather.noiseMult : 1));
  return (1 - physics.concealment)
    * (0.35 + 0.65 * physics.light)
    * (0.4 + 0.6 * noise);
}

export function physicsForTier(tier, dials = SLEEP_DIALS) {
  return dials.spotPhysics[tier] || dials.spotPhysics.street;
}

// --- seeded rng + bags (doctrine rule 3) --------------------------------
// Deterministic PRNG (mulberry32) so a dealt night replays
// exactly from its seed. Bags are finite arrays of cards,
// shuffled once, drawn without replacement — no streaks the
// composition didn't deal.

export function createSeededRng(seed) {
  let a = (typeof seed === 'string' ? seedHash(seed) : (seed >>> 0)) || 0x9e3779b9;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedHash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function buildBag(entries) {
  const bag = [];
  for (const e of entries) for (let i = 0; i < e.count; i += 1) bag.push(e.value);
  return bag;
}

function shuffled(bag, rng) {
  const b = bag.slice();
  for (let i = b.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

// --- routes ---------------------------------------------------------------
// Digger routes are real paths through the twin. A digger starts
// at the route's first waypoint when their window opens and
// ping-pongs the path at their speed while the window lasts
// (travel pauses while they are engaged at a spot).

export const ROUTES = [
  { id: 'route-hastings', label: 'Hastings crawl', waypoints: [[0, 40], [1000, 40]] },
  { id: 'route-alleys', label: 'Alley loop', waypoints: [[80, 80], [920, 80], [920, 920], [80, 920], [80, 80]] },
  { id: 'route-pender', label: 'Pender drift', waypoints: [[1000, 300], [0, 300]] },
];

export function routeById(id) { return ROUTES.find((r) => r.id === id) || null; }

// --- route space (S6b F1 fix) ---------------------------------------------
// The routes above live in this module's own design frame — the
// block model every dial is tuned to (digger speeds 230–260 px/h,
// search radii 80–95 px, sweep 420 px/h). The shipped loop's
// placements sat >1,000 px from every route point, so no dealt
// night in the loop could ever dig or move on a sleeper
// (Session One F1: 0 digs in 2,400 dealt nights). The seam is a
// projection at the loop's one simulateNight call site: the
// placement is scaled UNIFORMLY (route-frame width / window
// width) and letterboxed vertically, so distances in the frame
// stay true — a search radius remains a radius and the dig math
// is untouched. The sleeper's world record (beginSleep) keeps
// world coordinates for rendering; only the simulation sees the
// projected placement. Determinism is preserved: the projection
// is a pure function of the placement and the world's extents.
//
// The window is the DTES slice the route frame was tuned
// against — NOT the full world. The original seam projected
// over the whole GIS world, which was the slice itself
// (21,494 × 13,804 px at 8 px/m). The 32 px/m life-size rescale
// kept the slice's east/south edges and moved the origin NW
// (world now 220,589 × 181,675), so the full-world projection
// shrank the slice ~10× and dropped the DTES cluster into the
// alley loop's dead interior, 184–249 px from the nearest route
// against a largest search radius of 95 px — zero digs in 3,600
// dealt nights, mathematically forced (receipts/
// SMALL-REMAINDERS-V13.md §3). The slice's extents are read off
// the world's own dealt network: every avenue starts at the
// slice's west edge and every cross street at its north edge,
// and both run to the world's far edges. Placements in the open
// territory west/north of the slice project outside the route
// frame — no route passes there; that is the honest geography.
// A world with no dealt network (module callers) keeps the
// full-extents projection it always had.
export const ROUTE_SPACE = {
  width: Math.max(...ROUTES.flatMap((r) => r.waypoints.map((w) => w[0]))),
  height: Math.max(...ROUTES.flatMap((r) => r.waypoints.map((w) => w[1]))),
};

export function projectPlacementToRouteSpace(placement, world) {
  if (!placement || !world || !(world.width > 0) || !(world.height > 0)) return placement;
  // The projection window: the DTES slice, read off the world's
  // dealt street network when it offers one (avenues start at
  // the slice's west edge, cross streets at its north edge);
  // the full extents otherwise.
  let winX = 0;
  let winY = 0;
  let winW = world.width;
  let winH = world.height;
  const avenue = Array.isArray(world.streets) ? world.streets[0] : null;
  const cross = Array.isArray(world.crossStreets) ? world.crossStreets[0] : null;
  if (avenue && cross
    && avenue.x > 0 && avenue.x < world.width
    && cross.y > 0 && cross.y < world.height) {
    winX = avenue.x;
    winY = cross.y;
    winW = world.width - winX;
    winH = world.height - winY;
  }
  const scale = ROUTE_SPACE.width / winW;
  const offsetY = (ROUTE_SPACE.height - winH * scale) / 2;
  return {
    ...placement,
    x: ((placement.x || 0) - winX) * scale,
    y: ((placement.y || 0) - winY) * scale + offsetY,
  };
}

function routeLength(route) {
  let L = 0;
  for (let i = 1; i < route.waypoints.length; i += 1) {
    L += Math.hypot(
      route.waypoints[i][0] - route.waypoints[i - 1][0],
      route.waypoints[i][1] - route.waypoints[i - 1][1],
    );
  }
  return L;
}

// Position at a travelled distance, ping-ponging at the ends.
export function routePosition(route, distPx) {
  const L = routeLength(route);
  if (L === 0) return { x: route.waypoints[0][0], y: route.waypoints[0][1] };
  let d = distPx % (2 * L);
  if (d < 0) d += 2 * L;
  if (d > L) d = 2 * L - d;
  for (let i = 1; i < route.waypoints.length; i += 1) {
    const [x0, y0] = route.waypoints[i - 1];
    const [x1, y1] = route.waypoints[i];
    const seg = Math.hypot(x1 - x0, y1 - y0);
    if (d <= seg) {
      const t = seg === 0 ? 0 : d / seg;
      return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t };
    }
    d -= seg;
  }
  const last = route.waypoints[route.waypoints.length - 1];
  return { x: last[0], y: last[1] };
}

// --- digger archetypes ------------------------------------------------------
// Named SP diggers. `hours` is the span their dealt window is
// trimmed from. perception scales the detection rate;
// barrierBudgetMin is the most barrier time they will spend at
// a spot before walking on (the old 'nerve', as a time rule);
// searchRadiusPx is how near their route must pass.

export const DIGGERS = [
  { id: 'digger-shovel', name: 'Shovel', hours: [0, 7], perception: 1.3, barrierBudgetMin: 120, searchRadiusPx: 95, speedPxPerHour: 230 },
  { id: 'digger-marla', name: 'Marla', hours: [2, 6], perception: 1.15, barrierBudgetMin: 45, searchRadiusPx: 85, speedPxPerHour: 260 },
  { id: 'digger-kidgloves', name: 'Kid Gloves', hours: [0, 3], perception: 0.85, barrierBudgetMin: 10, searchRadiusPx: 80, speedPxPerHour: 240 },
];

// Window trim cards: drawn one per rostered digger, without
// replacement, and applied to the digger's span.
export const WINDOW_TRIMS = [
  { start: 0, end: 0 }, { start: 1, end: 0 }, { start: 0, end: 1 },
  { start: 1, end: 1 }, { start: 2, end: 0 }, { start: 0, end: 2 },
];

// --- dealt weather ------------------------------------------------------------

export const NIGHT_WEATHER = {
  clear: { id: 'clear', label: 'Clear night', perceptionMult: 1.0, noiseMult: 1.0 },
  rain: { id: 'rain', label: 'Rain off the harbour', perceptionMult: 0.85, noiseMult: 1.3 },
  wind: { id: 'wind', label: 'Wind down the alleys', perceptionMult: 1.0, noiseMult: 0.6 },
  storm: { id: 'storm', label: 'Storm front', perceptionMult: 0.7, noiseMult: 1.4 },
};

// --- the dealt night ------------------------------------------------------------
// dealNight(seed) is the WHOLE situation, dealt before anyone
// sleeps: roster (who is out), routes (where they walk), windows
// (when), weather, and the sweep. It is scoutable street
// knowledge — the caller shows it BEFORE a spot is chosen, and
// the player prices the night from it. Pure in the seed.

export function dealNight(seed = 0, dials = SLEEP_DIALS) {
  const rng = createSeededRng(seed);

  // Weather: one card from the 7-card bag.
  const weatherBag = shuffled(buildBag(dials.weatherBag.map((e) => ({ value: e.id, count: e.count }))), rng);
  const weather = NIGHT_WEATHER[weatherBag.pop()] || NIGHT_WEATHER.clear;

  // Roster: rosterDraws cards from a bag of one card per digger
  // plus blank 'empty street' cards. Drawn diggers are out.
  const rosterBag = shuffled(buildBag([
    ...DIGGERS.map((d) => ({ value: d.id, count: 1 })),
    { value: null, count: dials.rosterBlankCards },
  ]), rng);
  const drawn = [];
  for (let i = 0; i < dials.rosterDraws && rosterBag.length; i += 1) {
    const card = rosterBag.pop();
    if (card) drawn.push(card);
  }

  // Routes: one card per route, drawn without replacement.
  let routeBag = shuffled(ROUTES.map((r) => r.id), rng);
  // Windows: one trim card per digger, without replacement.
  let trimBag = shuffled(WINDOW_TRIMS.map((_, i) => i), rng);

  const roster = drawn.map((diggerId) => {
    const d = DIGGERS.find((x) => x.id === diggerId);
    if (!routeBag.length) routeBag = shuffled(ROUTES.map((r) => r.id), rng);
    if (!trimBag.length) trimBag = shuffled(WINDOW_TRIMS.map((_, i) => i), rng);
    const routeId = routeBag.pop();
    const trim = WINDOW_TRIMS[trimBag.pop()];
    let windowStart = d.hours[0] + trim.start;
    let windowEnd = d.hours[1] - trim.end;
    if (windowStart > windowEnd) { windowStart = d.hours[0]; windowEnd = d.hours[1]; }
    return {
      diggerId: d.id, name: d.name, routeId,
      windowStart, windowEnd,
      perception: d.perception, barrierBudgetMin: d.barrierBudgetMin,
      searchRadiusPx: d.searchRadiusPx, speedPxPerHour: d.speedPxPerHour,
    };
  });

  // Sweep: one card from the 4-card bag; if dealt, a route, an
  // hour and a start offset are drawn from their own bags.
  const sweepBag = shuffled(buildBag(dials.sweepBag.map((e) => ({ value: e.id, count: e.count }))), rng);
  let sweep = null;
  if (sweepBag.pop() === 'sweep') {
    const sRouteBag = shuffled(ROUTES.map((r) => r.id), rng);
    const sHourBag = shuffled([1, 2, 3, 4, 5], rng);
    const routeId = sRouteBag.pop();
    // Wave-3 move-on repair: the start offset. The sweep used
    // to ALWAYS enter its route at position 0 at its dealt
    // hour, so in its single hour it covered at most 350px of
    // travel (420 px/h, last tick at hour+5/6) — while
    // sleepers lay where hours of walking put them, hundreds
    // of px further along. Measured of the old deal over 600
    // nights at the loop's own placements: the sweep never
    // once came within its 110px radius (best approach
    // 184px); move-ons at rough placements were unreachable
    // by construction. A crew starts its hour where the
    // route needs it — the bag deals that start, face-up.
    const sStartBag = shuffled(SWEEP_START_FRACTIONS, rng);
    sweep = {
      routeId,
      hour: sHourBag.pop(),
      startPx: Math.round(sStartBag.pop() * routeLength(routeById(routeId))),
    };
  }

  return {
    seed,
    weather,
    roster,
    sweep,
    // The bags' composition is public: the player knows the deck
    // the night was dealt from, not just the hand.
    bag: {
      rosterCards: DIGGERS.length + dials.rosterBlankCards,
      rosterDraws: dials.rosterDraws,
      weatherCards: dials.weatherBag.reduce((s, e) => s + e.count, 0),
      sweepCards: dials.sweepBag.reduce((s, e) => s + e.count, 0),
    },
  };
}

// The sweep's start offsets: a finite bag of fractions of
// the route's length, dealt face-up on the night card (the
// sweep record's startPx). See dealNight's sweep draw.
// Eighths, not quarters: the sweep moves 70px per tick, and
// at quarter starts the loop's doorway placement drew at
// most 2 in-radius ticks on any pass (the third missed the
// window's edge by <2px at both ends) — under the doorway
// tier's 3-tick crossing no matter the rate. A crew can
// enter its route anywhere; the bag deals eighths.
export const SWEEP_START_FRACTIONS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];

// --- sleep spots -------------------------------------------------------
// A spot is a world entity: a doorway, a squat, a shelter bed.
// Spots are content (zones place them); the store is a registry.
// A spot may override its tier's physics (a couch behind a
// locked door is not every couch).

export function createSpot({ id, zone, x = 0, y = 0, tier, label = '', physics = null }) {
  if (!SPOT_TIERS.includes(tier)) throw new Error(`unknown sleep tier: ${tier}`);
  return { id, zone, x, y, tier, label, physics };
}

export function createSpotRegistry(spots = []) {
  const byId = new globalThis.Map(spots.map((s) => [s.id, s]));
  return {
    add(spot) { byId.set(spot.id, spot); return spot; },
    get(id) { return byId.get(id) || null; },
    list(zone) {
      const all = [...byId.values()];
      return zone ? all.filter((s) => s.zone === zone) : all;
    },
    nearest(x, y, zone) {
      let best = null; let bestD = Infinity;
      for (const s of byId.values()) {
        if (zone && s.zone !== zone) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestD) { bestD = d; best = s; }
      }
      return best;
    },
  };
}

// --- placement -----------------------------------------------------------
// Log-off and collapse are the same placement: the chosen spot if
// set and known, else where they lie (street tier, worst defence).

export function placementFor(character, registry) {
  if (character.sleepSpotId && registry) {
    const spot = registry.get(character.sleepSpotId);
    if (spot) {
      return {
        kind: 'spot', spotId: spot.id, tier: spot.tier,
        zone: spot.zone, x: spot.x, y: spot.y,
        physics: spot.physics || null,
      };
    }
  }
  return {
    kind: 'in-place', spotId: null, tier: 'street',
    zone: character.zone || 'core', x: character.x || 0, y: character.y || 0,
    physics: null,
  };
}

// --- sleeper bodies --------------------------------------------------------
// The body remains in the world for the sleep duration: a record
// other systems (diggers, phantoms, the dawn count) can see.

const SLEEPER_KEY = 'skidz.sleepers.v1';

function readJSON(storage, key, fallback) {
  try {
    const raw = storage.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function writeJSON(storage, key, value) {
  storage.set(key, JSON.stringify(value));
}

export function createSleeperStore(storage = defaultStorage(), key = SLEEPER_KEY) {
  function all() { return readJSON(storage, key, []); }
  function persist(list) { writeJSON(storage, key, list); }
  return {
    put(sleeper) {
      const list = all().filter((s) => s.id !== sleeper.id);
      list.push(sleeper);
      persist(list);
      return sleeper;
    },
    get(id) { return all().find((s) => s.id === id) || null; },
    list(zone) {
      const list = all();
      return zone ? list.filter((s) => s.zone === zone) : list;
    },
    remove(id) {
      const list = all();
      const gone = list.find((s) => s.id === id) || null;
      persist(list.filter((s) => s.id !== id));
      return gone;
    },
  };
}

export function beginSleep({ character, placement, at = 0 }) {
  return {
    id: 'sl_' + character.name + '_' + at,
    charName: character.name,
    zone: placement.zone, x: placement.x, y: placement.y,
    tier: placement.tier, spotId: placement.spotId,
    startedAt: at,
  };
}

// --- the night -----------------------------------------------------------------
// One simulated night over 10-minute ticks, resolved against a
// dealt night. Deterministic: the only rng consumed is the dig
// fraction inside digSleeper (what a dig DOES, per the doctrine
// — unchanged), and by default even that stream is seeded from
// the night's seed, so a whole night replays from the seed.

export function simulateNight({
  account, character, placement, night = null, seed = 0,
  rng = null, at = 0, replayRefFor = null, dials = SLEEP_DIALS,
}) {
  const dealt = night || dealNight(seed, dials);
  const digRng = rng || createSeededRng(`dig:${dealt.seed}`);
  const physics = { ...physicsForTier(placement.tier, dials), ...(placement.physics || {}) };
  const visibility = spotVisibility(physics, dealt.weather);
  const cashBefore = character.cash;
  const report = {
    tier: placement.tier, spotId: placement.spotId, kind: placement.kind,
    night: dealt,
    physics, visibility,
    hours: [], digs: [], hazards: [], exposures: [], totalStolen: 0,
    cashBefore, cashAfter: cashBefore, dug: false,
    soaked: (dealt.weather.id === 'rain' || dealt.weather.id === 'storm') && placement.tier === 'street',
    movedOn: null,
    cashBankedTowardStatus: 0,
  };
  if (dealt.sweep) report.hazards.push({ hour: dealt.sweep.hour, id: 'sweep', routeId: dealt.sweep.routeId, dealt: true });

  // Per-digger simulation state.
  const states = dealt.roster.map((entry) => ({
    entry,
    route: routeById(entry.routeId),
    travelH: 0,          // hours of travel banked (pauses while engaged)
    barrierPaidMin: 0,    // barrier time spent at this spot
    exposure: 0,          // accumulated detection, capped at threshold
    gaveUp: false,        // barrier budget spent without entry
    done: false,          // dug this sleeper (or finished with them)
    engagedTicks: 0,
  }));
  const sweepState = dealt.sweep
    ? { route: routeById(dealt.sweep.routeId), exposure: 0 }
    : null;

  const dtH = 1 / dials.ticksPerHour;
  const totalTicks = dials.nightHours * dials.ticksPerHour;
  let nightOver = false;

  for (let tick = 0; tick < totalTicks && !nightOver; tick += 1) {
    const elapsedH = tick * dtH;
    const hour = Math.floor(elapsedH);
    if (!report.hours[hour]) report.hours[hour] = { hour, searchers: [], dig: null, hazard: null };
    const tickRec = report.hours[hour];
    if (dealt.sweep && hour === dealt.sweep.hour) tickRec.hazard = 'sweep';

    // The sweep works its dealt hour on its dealt route,
    // entering at the dealt start offset (startPx). Nights
    // dealt before the repair carry no startPx and read 0 —
    // the old deal, kept honest.
    if (sweepState && hour === dealt.sweep.hour && dials.roughTiers.includes(placement.tier)) {
      const pos = routePosition(sweepState.route, (dealt.sweep.startPx || 0) + dials.sweepSpeedPxPerHour * (elapsedH - hour));
      if (Math.hypot(pos.x - placement.x, pos.y - placement.y) <= dials.sweepRadiusPx) {
        sweepState.exposure = Math.min(
          dials.detectionThreshold,
          sweepState.exposure + dials.sweepDetectionPerHour * visibility * dtH,
        );
        if (sweepState.exposure >= dials.detectionThreshold) {
          report.movedOn = {
            routeId: dealt.sweep.routeId, hour, exposure: sweepState.exposure,
            startPx: dealt.sweep.startPx || 0,
            cause: `city sweep on ${dealt.sweep.routeId} reached the sleeper at hour ${hour} (exposure ${sweepState.exposure.toFixed(2)})`,
          };
          nightOver = true;
          break;
        }
      }
    }

    for (const st of states) {
      if (st.done || st.gaveUp) continue;
      const e = st.entry;
      if (elapsedH < e.windowStart || elapsedH > e.windowEnd) continue;
      const pos = routePosition(st.route, e.speedPxPerHour * st.travelH);
      const dist = Math.hypot(pos.x - placement.x, pos.y - placement.y);
      if (dist > e.searchRadiusPx || report.digs.length >= dials.maxDigsPerNight) {
        st.travelH += dtH; // passing by, not engaged
        continue;
      }
      // Engaged: the digger stops at the spot. Travel pauses.
      if (!tickRec.searchers.includes(e.diggerId)) tickRec.searchers.push(e.diggerId);
      st.engagedTicks += 1;
      if (st.barrierPaidMin < physics.barrierMin) {
        // Paying the barrier: no detection counts yet.
        st.barrierPaidMin += dtH * 60;
        if (st.barrierPaidMin >= e.barrierBudgetMin && st.barrierPaidMin < physics.barrierMin) {
          st.gaveUp = true; // won't spend what this spot costs — walks on
        }
        continue;
      }
      // Searching: detection accumulates from physical exposure.
      const rate = dials.detectionPerHour * e.perception * visibility
        * (dealt.weather ? dealt.weather.perceptionMult : 1);
      st.exposure = Math.min(dials.detectionThreshold, st.exposure + rate * dtH);
      if (st.exposure >= dials.detectionThreshold && character.cash > 0) {
        const dig = digSleeper(account, character, {
          rng: digRng,
          diggerId: e.diggerId,
          replayRef: replayRefFor ? replayRefFor(e.diggerId) : null,
          at: at + hour,
        });
        const entry = {
          hour,
          diggerId: e.diggerId, diggerName: e.name, routeId: e.routeId,
          exposure: st.exposure,
          stolen: dig.stolen, fraction: dig.fraction,
          cause: `${e.name} on ${e.routeId} searched from hour ${e.windowStart}–${e.windowEnd}; `
            + `exposure ${st.exposure.toFixed(2)} crossed ${dials.detectionThreshold} at hour ${hour} `
            + `(barrier ${physics.barrierMin} min paid, visibility ${visibility.toFixed(2)}, weather ${dealt.weather.id})`,
        };
        tickRec.dig = entry;
        report.digs.push(entry);
        report.totalStolen += dig.stolen;
        report.dug = true;
        st.done = true;
      }
    }
  }

  report.exposures = states.map((st) => ({
    diggerId: st.entry.diggerId, diggerName: st.entry.name, routeId: st.entry.routeId,
    windowStart: st.entry.windowStart, windowEnd: st.entry.windowEnd,
    exposure: st.exposure, barrierPaidMin: Math.min(st.barrierPaidMin, physics.barrierMin),
    gaveUp: st.gaveUp, dug: st.done,
  }));
  report.cashAfter = character.cash;
  // §3.6: sleep is also the save — what survives the night intact
  // is what banks toward status (§3.2 consumes this figure). A
  // moved-on sleeper keeps their cash but banks nothing extra —
  // the night was cut short, and the report says why.
  report.cashBankedTowardStatus = report.dug ? 0 : report.cashAfter;
  return report;
}

// --- rendering helper (wiring aid for main.js) -------------------------------
// A sleeper renders as a body lying where it lies. Plain canvas
// calls only; safe under the boot-test ctx stub.

export function drawSleeper(ctx, sleeper, camera = { x: 0, y: 0 }) {
  if (!sleeper) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.translate(Math.round(sleeper.x), Math.round(sleeper.y));
  // RENDERER-SPEC §4.2: the sleeper is the standard body
  // lying down — ~56px long, the standing figure on its side.
  ctx.fillStyle = '#5a6270';
  ctx.fillRect(-26, -4, 40, 9);  // body, lying down
  ctx.fillRect(13, -5, 11, 11);  // head
  ctx.fillStyle = '#cfe8ff';
  ctx.fillRect(17, -16, 3, 3);   // the first Z
  ctx.fillRect(22, -22, 4, 4);   // the second Z, drifting off
  ctx.restore();
}
