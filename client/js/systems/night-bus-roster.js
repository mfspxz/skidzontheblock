// night-bus-roster.js — LANE B: who comes off the NightBus, how often,
// and what they do once they are on the pavement.
//
// THE UNIT. A visit is an accepted bus arrival, dealt by the host in the
// shared build-contract shape { day, route, direction, vehicle, trip, stop,
// ordinal, atMs, point }. The roster turns an accepted visit into at most
// `dials.specialsPerArrival` encounters —
// { id, visitId, kind, personaId, createdAt, exitsAt, state, point } —
// and nothing else. It is the roster's own decision who walks off the bus;
// the bus schedule, the dwell and the ride are transit.js's and
// map.js's business and are not re-derived here.
//
// THE THREE NAMES (kind ids of record — lane E owns how they look):
//   mr-mrsa        Mr MRSA         mutant/infection body, bus-borne
//   mr-pokey       Mr Pokey        the giant slime-ball virus man
//   illuminaughty  Illuminaughty   the tinfoil lizard-suit illuminato
// The block's AMBIENT populations are separate records owned elsewhere and
// this module neither reads, counts, moves nor replaces them: the two MRSA
// clusters dealt by client/data/street-life.json (`mutants-oppenheimer`,
// `mutants-piss-alley`) and the sewer `illuminati-cultist` cryptids in
// client/data/sewers.json. A roster body is a `special`, never `mutant` and
// never `cryptid`; ambient bodies passed in ctx.ambient are ignored for
// every cap and never enter the roster's census or its save. No new
// mechanics of any kind are added here — the roster has no numbers to fight
// with, only names, places and clocks.
//
// THE BAG (no rolls). One seeded draw per accepted visit, from a finite bag
// of the available kinds: an FNV-1a + xorshift32 Fisher-Yates permutation
// (the dealt-bag idiom of systems/percyphon-wire.js's dealVoiceBag), drawn
// without replacement, refilled when empty. Consequences, both proven in
// tools/night_bus_roster_test.mjs:
//   • every available kind is dealt EXACTLY ONCE PER PASS — no kind can be
//     starved, whatever the weather or the refusal pattern does to the order;
//   • the shuffle-bag bound caps a kind's worst gap at 2n−1 turns, and
//     dials.fairnessWindowTurns forces an overdue kind as a safety net;
//   • no immediate repeat: when a refill (or a swap) would put last night's
//     name first, the bag is swapped, never re-rolled.
// Weather enters the bag SEED only (systems/weather.js's coarse condition,
// normalized here the way npc.js's weatherStateOf normalizes it), so rain
// reorders the queue and cannot change the counts.
//
// SATURATION NEVER BURNS A NAME. The caps (one special per arrival,
// dials.maxActivePerBlock per block, dials.maxActiveInView inside the view
// rect the caller supplies, dials.maxActiveTotal overall) and the exit search
// are all evaluated BEFORE the bag is touched. A refused or deferred arrival
// advances no cursor, so the next accepted visit gets precisely the name the
// refused one would have had. This is the property the brief asks for and it
// is asserted against an unsaturated control run.
//
// THE GROUND. A special stands on a walkable pavement EXIT beside the actual
// stop: searched outward in rings from dials.exitMinM to dials.exitMaxM over
// dials.exitBearings directions, in a bearing order rotated by a hash of the
// visit's own identity (deterministic per visit — the same visit always gets
// the same exit, so nothing is re-rolled per frame). A candidate must clear
// the collision box, every dealt roadway rect (the sidewalk predicate as
// stated in map.js's offRoadway), the boarding keepout around the stop, and
// the other live specials. No viable exit means DEFER — the arrival is kept
// pending, retried every deferRetryMs while the ground changes, and EXPIRED
// after deferTtlMs. Nothing is placed in a lane and nothing is invented.
//
// THE STATES are real and clock-driven: approach → cue → talk → leave, with
// timeout replacing leave when the moment passes untalked. Transitions are
// computed against absolute world ms, so the run is identical at 16.7 ms and
// 100 ms frames, and the reducer reads neither a render rate nor a camera:
// the caller supplies `nowMs` and, optionally, a plain view rect.
//
// THE SAVE is minimal and bounded (systems/save.js's stamped envelope): seed,
// bag (epoch, order, cursor), last name, per-kind counts, draw count and a
// bounded LRU of served visit ids. That LRU is what defeats reload farming —
// reloading and replaying the arrival is refused as a duplicate, so a player
// cannot re-roll a name, and a restored roster continues the bag exactly
// where it stopped. A save from a newer version, or one whose shape does not
// check out, is refused and the roster starts clean rather than guessing.
//
// Zero network surface by construction: the only import is the save envelope.

import { saveSlot, loadSlot } from './save.js';

export const NIGHT_BUS_ROSTER_VERSION = 1;
export const NIGHT_BUS_SAVE_KEY = 'skidz.night-bus-roster.v1';

// Canon frame (docs/WORLD-SCALE.md): 32 px per metre. A probe may restate it.
export const WORLD_PX_PER_M = 32;

export const NIGHT_BUS_KIND_IDS = Object.freeze(['mr-mrsa', 'mr-pokey', 'illuminaughty']);

// Art direction of record, verified against the shipped corpus. Lane E owns
// the drawing; this table is the citation, not a sprite sheet. Every `file`
// is a repo path that exists and every `name` is an entry in
// client/assets/drive/generated-art.json.
export const NIGHT_BUS_KINDS = Object.freeze([
  Object.freeze({
    kind: 'mr-mrsa',
    name: 'Mr MRSA',
    type: 'special',
    look: 'A body the infection took the shape of and then handed back: swollen, wrapped, walking wrong. The bus version stands apart from the park cluster — it arrived, it did not live here.',
    vectorDetail: ['wrap-bandage wrap over the forearms', 'swollen joint silhouette', 'sick-sweet sheen highlight'],
    artRefs: [
      { name: 'fx_splatter', why: 'the shipped magenta ball with two drip legs — the blob silhouette to build on' },
      { name: 'ui_icon_rep', why: 'the yellow two-lobed body with two black eyes' },
      { file: 'client/assets/enemies/official/hobo-warmage-concept.png', why: 'the world\'s own glowing-orb read' },
    ],
    because: [
      'the bus-borne special, kept independent of the ambient MRSA clusters dealt by the street record',
    ],
  }),
  Object.freeze({
    kind: 'mr-pokey',
    name: 'Mr Pokey',
    type: 'special',
    look: 'A giant slime ball with a virus man inside it — the cart-load of glowing orbs given one body and an opinion.',
    vectorDetail: ['single big dome body with two lobes', 'internal orb cluster', 'drip legs, two, uneven'],
    artRefs: [
      { file: 'client/assets/enemies/official/hobo-warmage-concept.png', why: 'the cage of glowing purple orbs on the Warmage\'s cart — the world\'s slime' },
      { name: 'fx_splatter', why: 'the shipped blob with two drip legs' },
      { name: 'ui_icon_wanted', why: 'the yellow two-lobed body, two black eyes' },
      { name: 'critter_seagull', why: 'the white blob read for the highlight' },
    ],
    because: ['the slime is already in the world\'s own art; nothing new is invented'],
  }),
  Object.freeze({
    kind: 'illuminaughty',
    name: 'Illuminaughty',
    type: 'special',
    look: 'The tinfoil-wearing lizard-suit illuminato: white hair, red eyes, pointed ears, white suit, crimson-lined cape.',
    vectorDetail: [
      'tinfoil hood — drawn detail, faceted panels, no soft edges (no tinfoil asset exists in the corpus)',
      'pointed ears and red eyes over the Inbro Society Pig\'s white hair',
      'crimson cape lining against the white suit',
    ],
    artRefs: [
      { file: 'client/assets/enemies/official/pig-powers.png', why: 'the Inbro Society Pig — white hair, red eyes, pointed ears, white suit, crimson-lined cape' },
    ],
    because: [
      'enemy_chauv_lizard_* is a tan humanoid, not a reptile — the name is misleading and is NOT cited',
      'the only literal lizard silhouette in the corpus is shambhala_icon_recycle, a green gecko misfiled under recycling',
      'tinfoil art exists nowhere in the corpus, so the foil is vector detail owned by lane E',
    ],
  }),
]);

export const NIGHT_BUS_STATES = Object.freeze(['approach', 'cue', 'talk', 'leave', 'timeout']);

export const NIGHT_BUS_REFUSALS = Object.freeze([
  'invalid-visit', 'unknown-stop', 'not-night', 'duplicate', 'no-name-left',
  'saturated-block', 'saturated-view', 'saturated-total', 'no-exit', 'deferred',
]);

export const NIGHT_BUS_DIALS = Object.freeze({
  specialsPerArrival: 1,      // the brief's default: one special per arrival
  maxActivePerBlock: 2,       // the brief's default: two active per block
  maxActiveInView: 2,         // and two inside the view rect the caller supplies
  maxActiveTotal: 6,          // the whole block's ceiling
  fairnessWindowTurns: 6,     // safety net at 2n; the bag carries fairness anyway
  maxSeenVisitIds: 64,        // bounded LRU — the reload-farming guard
  maxDeferred: 4,
  deferRetryMs: 5_000,
  deferTtlMs: 90_000,
  approachMs: 4_000,          // off the door, onto the pavement
  cueMs: 6_000,               // the signal: it says what it came to say
  talkMs: 45_000,             // the window it is available in
  leaveMs: 5_000,             // back to the door
  timeoutMs: 4_000,           // nobody came; the moment passes
  exitMinM: 4.5,              // past the boarding keepout
  exitMaxM: 14,               // still beside the stop
  exitStepM: 0.5,
  exitBearings: 16,
  boardingKeepoutM: 4,        // the stop's own boarding space stays clear
  separationM: 2,             // specials do not stand inside each other
  bodyHalfWidthPx: 6,         // the standing body box, as map.js states it
  bodyHalfHeightPx: 8,
  requireNight: false,        // the host may gate the roster to the night window
  nightStartHour: 21,
  nightEndHour: 5,
});

// ---------------------------------------------------------------- hashing
// FNV-1a — the block's dealt hash (map.js hashId, percyphon-wire.js fnv1a).
export function fnv1a(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// A finite bag: deterministic Fisher-Yates permutation of [0..n) keyed by the
// seed text. Same inputs → same order. No rolls at pick time, ever.
export function dealtOrder(seedText, n) {
  let state = (fnv1a(seedText) || 0x9e3779b9) >>> 0;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5; state >>>= 0;
    return state;
  };
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = next() % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

const clampList = (list, known) => {
  if (!Array.isArray(list)) return null;
  const seen = new Set();
  for (const k of list) if (known.has(k)) seen.add(k);
  return seen.size ? [...seen] : null;
};

// ------------------------------------------------------------ weather read
// Accepts a day.js snapshot, a survivalEffects() surface, or a plain
// { raining, condition } — the three shapes the host can honestly hold, and
// the normalization npc.js's weatherStateOf performs. Weather only seeds the
// bag; it never picks a name directly.
export function weatherRegimeOf(weather) {
  if (!weather || typeof weather !== 'object') return { raining: false, condition: null, regime: 'none' };
  const fx = weather.effects || weather;
  const condition = fx.condition || weather.weatherPhase || weather.condition || null;
  const raining = typeof fx.raining === 'boolean'
    ? fx.raining
    : (condition === 'rain' || condition === 'drizzle' || condition === 'storm');
  return { raining, condition, regime: condition || (raining ? 'wet' : 'dry') };
}

const vancouverHour = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Vancouver', hour: 'numeric', hour12: false });
function nightHourOf(atMs) {
  const raw = Number(vancouverHour.format(new Date(atMs)).replace(/\D/g, ''));
  return Number.isFinite(raw) ? raw % 24 : null;
}

// --------------------------------------------------------------- the probe
// The ground the roster needs, supplied by the host so this module never
// imports the map: { stops?, stopById(id), walkable(x,y), blockOf(x,y),
// pixelsPerMeter? }. `walkable` means the standing body box fits and the
// point is off every roadway.
export function createMapGroundProbe(city, probeDials = NIGHT_BUS_DIALS) {
  const roads = [...(city.streets || []), ...(city.crossStreets || [])];
  const blocks = city.blocks || [];
  const stops = city.busStops || [];
  const hw = probeDials.bodyHalfWidthPx;
  const hh = probeDials.bodyHalfHeightPx;
  const tile = city.tileSize || WORLD_PX_PER_M;
  const solidBox = (x, y) => {
    const left = Math.floor((x - hw) / tile);
    const right = Math.floor((x + hw - 1e-4) / tile);
    const top = Math.floor((y - hh) / tile);
    const bottom = Math.floor((y + hh - 1e-4) / tile);
    for (let ty = top; ty <= bottom; ty += 1) {
      for (let tx = left; tx <= right; tx += 1) if (city.isSolid(tx, ty)) return true;
    }
    return false;
  };
  const offRoadway = (x, y) => {
    for (const road of roads) {
      if (x >= road.x && x < road.x + road.width && y >= road.y && y < road.y + road.height) return false;
      if (x - hw < road.x + road.width && x + hw > road.x
        && y - hh < road.y + road.height && y + hh > road.y) return false;
    }
    return true;
  };
  return {
    stops,
    pixelsPerMeter: city.pixelsPerMeter || WORLD_PX_PER_M,
    stopById: (id) => stops.find((s) => s.id === id) || null,
    walkable: (x, y) => !solidBox(x, y) && offRoadway(x, y),
    blockOf: (x, y) => {
      for (const b of blocks) {
        if (x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height) return b.name;
      }
      return null;
    },
  };
}

// ------------------------------------------------------------------ roster
export function createNightBusRoster(options = {}) {
  const dials = { ...NIGHT_BUS_DIALS, ...(options.dials || {}) };
  const ground = options.ground || null;
  const ppm = (options.pixelsPerMeter || (ground && ground.pixelsPerMeter) || WORLD_PX_PER_M);
  const allKinds = NIGHT_BUS_KINDS.filter((spec) => spec && NIGHT_BUS_KIND_IDS.includes(spec.kind));
  const known = new Set(NIGHT_BUS_KIND_IDS);
  // presentation seam: the host injects the persona engine's own vuuid
  // (systems/percyphon-wire.js residentForSlot(k).resident.id). The default
  // derives the same 0x + 16-hex shape from the block's own FNV-1a hash.
  const personaFor = typeof options.personaFor === 'function'
    ? options.personaFor
    : (kind, slotKey) => `0x${(fnv1a(`persona|${slotKey}`) >>> 0).toString(16).padStart(8, '0')}${(fnv1a(`persona2|${slotKey}`) >>> 0).toString(16).padStart(8, '0')}`;

  let seed = typeof options.seed === 'string' && options.seed ? options.seed : 'night-bus';
  let bag = { epoch: 0, order: [], cursor: 0, for: [] };
  let last = null;
  let counts = {};
  let draws = 0;
  let visited = [];
  for (const id of NIGHT_BUS_KIND_IDS) counts[id] = 0;

  const actives = [];
  const deferred = [];
  const turns = {};
  for (const id of NIGHT_BUS_KIND_IDS) turns[id] = 0;
  const stats = { accepted: 0, refused: 0, deferred: 0, expired: 0 };
  let clock = 0;
  let idSeq = 0;

  // --- restore: minimal, bounded, refused rather than guessed at ------------
  const persisted = options.persisted;
  if (persisted && typeof persisted === 'object' && persisted.v === NIGHT_BUS_ROSTER_VERSION) {
    if (typeof persisted.seed === 'string' && persisted.seed) seed = persisted.seed;
    const pBag = persisted.bag;
    const order = clampList(pBag && pBag.order, known);
    const cursor = pBag && Number.isInteger(pBag.cursor) ? pBag.cursor : -1;
    const epoch = pBag && Number.isInteger(pBag.epoch) ? pBag.epoch : 0;
    const lastOk = typeof persisted.last === 'string' && known.has(persisted.last) ? persisted.last : null;
    const drawsOk = Number.isInteger(persisted.draws) && persisted.draws >= 0 ? persisted.draws : -1;
    const visitedOk = Array.isArray(persisted.visited)
      ? persisted.visited.filter((s) => typeof s === 'string').slice(-dials.maxSeenVisitIds) : null;
    if (order && cursor >= 0 && cursor <= order.length && drawsOk >= 0 && visitedOk) {
      bag = { epoch, order, cursor, for: [...order] };
      last = lastOk;
      draws = drawsOk;
      visited = visitedOk;
      if (persisted.counts && typeof persisted.counts === 'object') {
        for (const id of NIGHT_BUS_KIND_IDS) {
          const n = persisted.counts[id];
          counts[id] = Number.isInteger(n) && n >= 0 ? n : 0;
        }
      }
    }
    // Anything else about the envelope is ignored, loudly, by the caller's
    // own read of stats().draws === 0 on a save that will not load.
  }

  const nowOf = (ctx) => (ctx && Number.isFinite(ctx.nowMs) ? ctx.nowMs : clock);

  // --- the bag --------------------------------------------------------------
  function availableKinds(ctx) {
    const wanted = clampList(ctx && ctx.available, known);
    return wanted || [...NIGHT_BUS_KIND_IDS];
  }

  function newBag(available, regime) {
    bag.epoch += 1;
    const order = dealtOrder(`${seed}|bag|${bag.epoch}|${available.join(',')}|${regime}`, available.length)
      .map((i) => available[i]);
    bag = { epoch: bag.epoch, order, cursor: 0, for: [...available] };
  }

  function sameBag(available) {
    if (bag.order.length !== available.length || bag.cursor > bag.order.length) return false;
    const a = [...bag.for].sort().join(',');
    const b = [...available].sort().join(',');
    return a === b;
  }

  // One draw. Advances the cursor exactly once, and only for a name that is
  // actually going to stand on the pavement.
  function drawKind(available, regime) {
    if (!available.length) return null;
    if (!sameBag(available)) newBag(available, regime);
    if (bag.cursor >= bag.order.length) newBag(available, regime);
    const swap = (i, j) => { const t = bag.order[i]; bag.order[i] = bag.order[j]; bag.order[j] = t; };
    // Safety net: a kind overdue past the window takes the next turn. It can
    // never be the last name (its counter is the largest), so it cannot
    // collide with the no-immediate-repeat rule below.
    if (available.length > 1) {
      let pick = -1;
      let worst = -1;
      for (const k of available) {
        if (turns[k] >= dials.fairnessWindowTurns && turns[k] > worst) { pick = k; worst = turns[k]; }
      }
      if (pick !== -1) {
        const at = bag.order.indexOf(pick, bag.cursor);
        if (at === -1) newBag(available, regime);
        else swap(bag.cursor, at);
      }
    }
    // No immediate repeat: if the next card is last night's name, take the
    // next differing card in this pass instead. A bag of one kind is exempt —
    // there is nothing else to send.
    if (available.length > 1 && bag.order[bag.cursor] === last) {
      let j = bag.cursor + 1;
      while (j < bag.order.length && bag.order[j] === last) j += 1;
      if (j < bag.order.length) swap(bag.cursor, j);
      else newBag(available, regime);
    }
    const kind = bag.order[bag.cursor];
    if (!kind) return null;
    bag.cursor += 1;
    for (const k of NIGHT_BUS_KIND_IDS) if (k !== kind) turns[k] += 1;
    turns[kind] = 0;
    last = kind;
    counts[kind] += 1;
    draws += 1;
    const spec = allKinds.find((s) => s.kind === kind);
    const slotKey = `${seed}|${kind}|${draws}`;
    return { kind, spec, personaId: personaFor(kind, slotKey), position: bag.cursor - 1, pass: bag.epoch };
  }

  // --- placement ------------------------------------------------------------
  function resolveStop(visit) {
    if (visit.stop && typeof visit.stop === 'object' && Number.isFinite(visit.stop.x)) return visit.stop;
    const id = typeof visit.stop === 'string' ? visit.stop : (visit.stop && visit.stop.id) || null;
    if (!id) return null;
    if (ground && typeof ground.stopById === 'function') return ground.stopById(id);
    return null;
  }

  function findExit(stop, visit) {
    const bearings = Math.max(4, dials.exitBearings | 0);
    const start = fnv1a(`${visitIdOf(visit)}|exit`) % bearings;
    const keepout = dials.boardingKeepoutM * ppm;
    const separ = dials.separationM * ppm;
    const stepM = Math.max(0.1, dials.exitStepM);
    for (let rM = dials.exitMinM; rM <= dials.exitMaxM + 1e-9; rM += stepM) {
      for (let k = 0; k < bearings; k += 1) {
        const angle = (((start + k) % bearings) * (Math.PI * 2)) / bearings;
        const x = Math.round(stop.x + Math.cos(angle) * rM * ppm);
        const y = Math.round(stop.y + Math.sin(angle) * rM * ppm);
        if (Math.hypot(x - stop.x, y - stop.y) < keepout) continue;
        if (ground && typeof ground.walkable === 'function' && !ground.walkable(x, y)) continue;
        let crowded = false;
        for (const e of actives) {
          if (Math.hypot(e.point.x - x, e.point.y - y) < separ) { crowded = true; break; }
        }
        if (crowded) continue;
        const block = (ground && typeof ground.blockOf === 'function' && ground.blockOf(x, y))
          || (stop.id ? `stop:${stop.id}` : 'unzoned');
        return { x, y, block };
      }
    }
    return null;
  }

  // --- encounters -----------------------------------------------------------
  const visitIdOf = (visit) => `${visit.trip ?? visit.vehicle ?? 'visit'}|${visit.stop?.id ?? visit.stop ?? 'stop'}|${visit.ordinal}`;

  function publish(e) {
    return Object.freeze({
      id: e.id,
      visitId: e.visitId,
      kind: e.kind,
      personaId: e.personaId,
      createdAt: e.createdAt,
      exitsAt: e.exitsAt,
      state: e.state,
      point: e.point,
      block: e.block,
      stopId: e.stopId,
      sinceMs: e.sinceMs,
      talkedAtMs: e.talkedAtMs,
      because: e.because,
    });
  }

  function makeEncounter(visit, stop, exit, drawn, atMs) {
    idSeq += 1;
    const spec = drawn.spec;
    return {
      id: `nightbus:${seed}:${idSeq}:${drawn.kind}`,
      visitId: visitIdOf(visit),
      kind: drawn.kind,
      personaId: drawn.personaId,
      createdAt: atMs,
      exitsAt: atMs + dials.approachMs + dials.cueMs + dials.talkMs + dials.leaveMs,
      state: 'approach',
      point: Object.freeze({ x: exit.x, y: exit.y }),
      block: exit.block,
      stopId: stop?.id ?? null,
      sinceMs: 0,
      talkedAtMs: null,
      phaseUntil: atMs + dials.approachMs,
      phaseAt: atMs,
      because: [
        `night-bus arrival ${visitIdOf(visit)} (route ${visit.route ?? '?'}, direction ${visit.direction ?? '?'}, ordinal ${visit.ordinal})`,
        `bag ${drawn.pass}, position ${drawn.position} of ${bag.order.length}: ${drawn.kind} — dealt from the seeded bag, no roll at pick time`,
        `persona ${drawn.personaId} — ${spec ? spec.name : drawn.kind}`,
        `exit ${exit.x},${exit.y} on ${exit.block}: walkable pavement, off every roadway, clear of the boarding space at ${stop?.id}`,
      ],
    };
  }

  function inView(e, view) {
    return !!view && Number.isFinite(view.x) && Number.isFinite(view.width)
      && e.point.x >= view.x && e.point.x < view.x + view.width
      && e.point.y >= view.y && e.point.y < view.y + view.height;
  }

  const countBlock = (block) => actives.reduce((n, e) => (e.block === block ? n + 1 : n), 0);

  // --- accept ---------------------------------------------------------------
  // Pure in the caller's data: the visit is never written to, and the delta
  // says exactly what happened, including what was NOT consumed.
  function accept(visit, ctx = {}) {
    const atMs = nowOf(ctx);
    clock = Math.max(clock, atMs);
    const refusal = (code, because, extra = {}) => {
      stats.refused += 1;
      return { accepted: false, encounter: null, refusal: { code, because: [because] }, deferred: null, drew: null, ...extra };
    };
    if (!visit || typeof visit !== 'object') {
      return refusal('invalid-visit', 'the arrival is not a visit record');
    }
    const hasPoint = visit.point && Number.isFinite(visit.point.x) && Number.isFinite(visit.point.y);
    if (!Number.isFinite(visit.atMs) || !hasPoint
      || visit.ordinal === undefined || visit.stop === undefined || visit.stop === null) {
      return refusal('invalid-visit', 'the arrival is missing atMs, point, stop or ordinal');
    }
    if (dials.specialsPerArrival < 1) {
      return refusal('no-name-left', 'dials.specialsPerArrival is below one — the roster sends nobody');
    }
    const visitId = visitIdOf(visit);
    if (visited.includes(visitId)) {
      stats.refused += 1;
      return {
        accepted: false, encounter: null, drew: null, deferred: null,
        refusal: {
          code: 'duplicate',
          because: [`${visitId} was served already — the id is kept in the bounded save, so a reload cannot re-roll it`],
        },
      };
    }
    if (dials.requireNight) {
      const hour = nightHourOf(visit.atMs);
      const night = hour !== null && (dials.nightStartHour > dials.nightEndHour
        ? (hour >= dials.nightStartHour || hour < dials.nightEndHour)
        : (hour >= dials.nightStartHour && hour < dials.nightEndHour));
      if (!night) return refusal('not-night', `hour ${hour} is outside the ${dials.nightStartHour}–${dials.nightEndHour} night window`);
    }
    const stop = resolveStop(visit);
    if (!stop) return refusal('unknown-stop', `no stop resolves for ${visit.stop}`);

    // Caps first, always, so saturation cannot burn a name.
    if (actives.length >= dials.maxActiveTotal) {
      return refusal('saturated-total', `${dials.maxActiveTotal} specials are already on the block — the bag was not touched`);
    }
    if (deferred.some((d) => d.visitId === visitId)) {
      stats.refused += 1;
      return {
        accepted: false, encounter: null, drew: null, deferred: null,
        refusal: { code: 'deferred', because: [`${visitId} is already pending a viable exit`] },
      };
    }
    const exit = findExit(stop, visit);
    if (!exit) {
      if (deferred.length >= dials.maxDeferred) {
        return refusal('no-exit', `no walkable exit at ${stop.id} and the pending list is full`);
      }
      stats.deferred += 1;
      const entry = {
        visitId, atMs, stop, visit,
        attempts: 0, nextRetryMs: atMs + dials.deferRetryMs, expiresAt: atMs + dials.deferTtlMs,
      };
      deferred.push(entry);
      return {
        accepted: false, encounter: null, drew: null,
        refusal: {
          code: 'no-exit',
          because: [`no walkable pavement exit beside ${stop.id} inside ${dials.exitMinM}–${dials.exitMaxM} m — deferred until ${entry.expiresAt}, then expired. The bag was not touched.`],
        },
        deferred: { visitId, attempts: entry.attempts, expiresAt: entry.expiresAt },
      };
    }
    const inBlock = countBlock(exit.block);
    if (inBlock >= dials.maxActivePerBlock) {
      return refusal('saturated-block', `${inBlock}/${dials.maxActivePerBlock} specials already stand in ${exit.block} — the bag was not touched`);
    }
    if (ctx.view && actives.reduce((n, e) => (inView(e, ctx.view) ? n + 1 : n), 0) >= dials.maxActiveInView) {
      return refusal('saturated-view', `${dials.maxActiveInView} specials are already in view — the bag was not touched`);
    }

    // Only now is a name consumed.
    const drawn = drawKind(availableKinds(ctx), weatherRegimeOf(ctx.weather).regime);
    if (!drawn) return refusal('no-name-left', 'no kind is available to send');
    const encounter = makeEncounter(visit, stop, exit, drawn, atMs);
    actives.push(encounter);
    stats.accepted += 1;
    markVisited(visitId);
    return {
      accepted: true,
      encounter: publish(encounter),
      refusal: null,
      deferred: null,
      drew: { kind: drawn.kind, pass: drawn.pass, position: drawn.position, bagLength: bag.order.length },
      bag: { epoch: bag.epoch, cursor: bag.cursor, remaining: bag.order.length - bag.cursor },
    };
  }

  function markVisited(visitId) {
    const at = visited.indexOf(visitId);
    if (at !== -1) visited.splice(at, 1);
    visited.push(visitId);
    while (visited.length > dials.maxSeenVisitIds) visited.shift();
  }

  // --- step -----------------------------------------------------------------
  // Absolute-ms driven. A big dt walks through every state it crossed and
  // reports each transition, so 16.7 ms and 100 ms frames agree exactly.
  function step(dtMs, ctx = {}) {
    const atMs = ctx && Number.isFinite(ctx.nowMs) ? ctx.nowMs : clock + (Number(dtMs) || 0);
    clock = Math.max(clock, atMs);
    const started = [];
    const advanced = [];
    const ended = [];
    const expired = [];

    for (let i = actives.length - 1; i >= 0; i -= 1) {
      const e = actives[i];
      let guard = 0;
      while (atMs >= e.phaseUntil && guard < 8) {
        guard += 1;
        let to;
        if (e.state === 'approach') to = 'cue';
        else if (e.state === 'cue') to = 'talk';
        else if (e.state === 'talk') to = e.talkedAtMs === null ? 'timeout' : 'leave';
        else { to = null; }
        if (to === null) {
          const reason = e.state === 'leave' ? 'left' : 'timeout';
          actives.splice(i, 1);
          ended.push({ encounter: publish(e), reason });
          break;
        }
        const from = e.state;
        const beganAt = e.phaseUntil;
        e.state = to;
        e.phaseAt = beganAt;
        e.sinceMs = 0;
        if (to === 'cue') e.phaseUntil = beganAt + dials.cueMs;
        else if (to === 'talk') e.phaseUntil = beganAt + dials.talkMs;
        else if (to === 'leave') { e.phaseUntil = beganAt + dials.leaveMs; e.exitsAt = e.phaseUntil; }
        else if (to === 'timeout') { e.phaseUntil = beganAt + dials.timeoutMs; e.exitsAt = e.phaseUntil; }
        if (to === 'talk' && e.talkedAtMs !== null && e.talkedAtMs <= beganAt) e.phaseUntil = beganAt + dials.talkMs;
        advanced.push({ id: e.id, from, to, atMs: beganAt });
      }
      if (actives[i] === e) e.sinceMs = Math.max(0, atMs - e.phaseAt);
    }

    // Deferred arrivals retry; nothing is drawn before a viable exit exists.
    for (let i = deferred.length - 1; i >= 0; i -= 1) {
      const d = deferred[i];
      if (atMs >= d.expiresAt) {
        deferred.splice(i, 1);
        stats.expired += 1;
        expired.push({
          visitId: d.visitId,
          reason: 'no-exit',
          attempts: d.attempts,
          atMs: d.expiresAt,
          because: [`no walkable exit became viable within ${dials.deferTtlMs} ms — the arrival expired, and no name was burned`],
        });
        continue;
      }
      if (atMs < d.nextRetryMs) continue;
      d.attempts += 1;
      d.nextRetryMs = atMs + dials.deferRetryMs;
      const exit = findExit(d.stop, d.visit);
      if (!exit) continue;
      if (countBlock(exit.block) >= dials.maxActivePerBlock) continue;
      if (ctx.view && actives.reduce((n, e) => (inView(e, ctx.view) ? n + 1 : n), 0) >= dials.maxActiveInView) continue;
      const drawn = drawKind(availableKinds(ctx), weatherRegimeOf(ctx.weather).regime);
      if (!drawn) continue;
      deferred.splice(i, 1);
      const encounter = makeEncounter(d.visit, d.stop, exit, drawn, atMs);
      actives.push(encounter);
      stats.accepted += 1;
      markVisited(d.visitId);
      started.push(publish(encounter));
    }

    return {
      started, advanced, ended, expired,
      deferred: deferred.map((d) => ({ visitId: d.visitId, attempts: d.attempts, expiresAt: d.expiresAt })),
      active: actives.map(publish),
      nowMs: atMs,
    };
  }

  // The host says a player is actually talking to one of them.
  function contact(encounterId, ctx = {}) {
    const e = actives.find((x) => x.id === encounterId);
    if (!e) return null;
    const atMs = nowOf(ctx);
    if (e.talkedAtMs === null) e.talkedAtMs = atMs;
    const advanced = [];
    if (e.state === 'approach' || e.state === 'cue') {
      const from = e.state;
      e.state = 'talk';
      e.phaseAt = atMs;
      e.sinceMs = 0;
      e.phaseUntil = atMs + dials.talkMs;
      advanced.push({ id: e.id, from, to: 'talk', atMs });
    }
    return { encounter: publish(e), advanced };
  }

  function encode() {
    return {
      v: NIGHT_BUS_ROSTER_VERSION,
      seed,
      bag: { epoch: bag.epoch, order: [...bag.order], cursor: bag.cursor },
      last,
      counts: { ...counts },
      draws,
      visited: [...visited],
    };
  }

  return {
    version: NIGHT_BUS_ROSTER_VERSION,
    dials,
    kindIds: NIGHT_BUS_KIND_IDS,
    kinds: NIGHT_BUS_KINDS,
    states: NIGHT_BUS_STATES,
    accept,
    step,
    contact,
    active: () => actives.map(publish),
    deferred: () => deferred.map((d) => ({ visitId: d.visitId, attempts: d.attempts, expiresAt: d.expiresAt })),
    lastDraw: () => (last ? { kind: last, turn: turns[last], pass: bag.epoch, draws } : null),
    stats: () => ({
      draws, accepted: stats.accepted, refused: stats.refused,
      deferred: stats.deferred, expired: stats.expired,
      counts: { ...counts }, bag: { ...bag }, active: actives.length, pending: deferred.length,
    }),
    encode,
  };
}

// ---------------------------------------------------------------- persistence
// The roster never touches storage itself: these two helpers put the encoded
// state through systems/save.js's stamped, versioned envelope, which is what
// the rest of the game already trusts.
export function writeRosterState(storage, roster, now) {
  if (!roster || typeof roster.encode !== 'function') return false;
  saveSlot(storage, NIGHT_BUS_SAVE_KEY, roster.encode(), now);
  return true;
}

export function readRosterState(storage) {
  const loaded = loadSlot(storage, NIGHT_BUS_SAVE_KEY);
  return loaded && loaded.data ? loaded.data : null;
}
