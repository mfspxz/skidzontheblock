// night-bus.js — the one seam the world calls. Arrivals are counted from the
// live transit feed, handed to the roster (who comes off), then to the cast
// (the three street encounters) and the crowd layer (everyone else at the
// stop). Every lane keeps its own reducer; this file only feeds them in the
// order that makes the chain honest: a body exists because a bus arrived.
//
// Nothing here renders or reads the camera for game logic. The world frame is
// Map's (32 px/m), the clock and weather come from the host, and the only
// mutation is of state this module created.

import { Map } from '../map.js';
import { createVisitObserver, observeVisits, visitState, restoreVisitState } from './night-bus-visit.js';
import { createNightBusRoster, createMapGroundProbe, readRosterState, writeRosterState } from './night-bus-roster.js';
import { createNightBusCast } from './night-bus-cast.js';
import { createNightBusPeople } from './night-bus-people.js';

export const NIGHT_BUS_SEAM_VERSION = 1;

export function createNightBus(options = {}) {
  const seed = String(options.seed || 'skidz-night-bus');
  // The host passes its own storage adapter (the app's `storage`, which has
  // get/set). Node exposes a globalThis.localStorage with a different shape,
  // so there is no safe default: with no adapter the roster simply starts a
  // fresh bag instead of writing somewhere it does not understand.
  const storage = options.storage && typeof options.storage.set === 'function' ? options.storage : null;
  const world = {
    observer: createVisitObserver(),
    roster: createNightBusRoster({
      seed: `roster|${seed}`,
      ground: createMapGroundProbe(options.city || Map),
      persisted: storage ? readRosterState(storage) : null,
      // The cast keys its personas by the kind id, and the roster default derives
      // an anonymous id the cast cannot resolve — so the identity is the kind.
      personaFor: (kind) => kind,
    }),
    cast: createNightBusCast({
      isSolid: typeof Map.isSolid === 'function' ? Map.isSolid : undefined,
      sprites: options.sprites,
      tile: 32,
    }),
    people: createNightBusPeople(),
  };
  const tally = { frames: 0, steps: 0, arrivals: 0, rejections: 0, cancelled: 0, crowdMinute: -1 };

  function step(ctx) {
    tally.frames += 1;
    const dtMs = Number.isFinite(ctx.dtMs) ? Math.max(0, ctx.dtMs) : 0;
    const nowMs = Number.isFinite(ctx.nowMs) ? ctx.nowMs : Date.now();
    const vehicles = typeof Map.transitVehicles === 'function' ? Map.transitVehicles() : [];
    const stops = Map.busStops || [];

    // 1. Arrivals, from the same vehicle records the renderer draws.
    const seen = observeVisits(world.observer, vehicles, stops, nowMs, ctx.day ?? 1);
    tally.arrivals += seen.visits.length;
    tally.rejections += seen.cancelled.length;

    // 2. Who comes off. One deal per arrival, then the walk-on/walk-off reducer.
    for (const visit of seen.visits) {
      world.roster.accept(visit, { nowMs, weather: ctx.weather, view: ctx.view });
    }
    world.roster.step(dtMs, { nowMs, weather: ctx.weather, view: ctx.view });

    // 3. The three encounters live in the cast, driven by the roster's records.
    const records = world.roster.active();
    world.cast.sync(records, ctx);
    world.cast.update(dtMs / 1000, ctx);

    // 4. Everyone else standing at the stop, from the timetable and the zone
    // cast. The crowd is dealt at minute granularity — that is the resolution
    // the timetable and the zone spawners work at — so re-dealing it every
    // frame costs a zone build per frame for no new information. Arrivals,
    // the roster and the cast still step every frame above.
    const minute = Math.floor(ctx.minuteOfDay ?? 0);
    if (minute !== tally.crowdMinute) {
      tally.crowdMinute = minute;
      world.people.sync({
        minuteOfDay: minute,
        weekday: ctx.weekday ?? 1,
        date: ctx.date ?? new Date(),
        day: ctx.day ?? 1,
        hour: ctx.hour ?? 0,
        weather: ctx.weather,
        player: ctx.player,
        view: ctx.view,
      });
    }

    tally.steps += 1;
    return api;
  }

  function bodies() {
    const cast = world.cast.bodies().map((b) => ({ ...b, nightBusLayer: 'cast', nightBusPersona: true }));
    const crowd = world.people.active().map((b) => ({ ...b, nightBusLayer: 'crowd' }));
    return [...cast, ...crowd];
  }

  const api = {
    version: NIGHT_BUS_SEAM_VERSION,
    step,
    bodies,
    systems: world,
    prompt(body, opts = {}) {
      if (body?.nightBusPersona) return world.cast.prompt(body, opts);
      return world.people.promptFor ? world.people.promptFor(body, opts) : null;
    },
    interact(body, opts = {}) {
      if (body?.nightBusPersona) return world.cast.interact(body, opts);
      return { ok: false, reason: 'not-a-night-bus-body' };
    },
    draw(ctx, body, world_) {
      if (body?.nightBusLayer === 'cast') return world.cast.draw(ctx, body, world_);
      if (body?.nightBusLayer === 'crowd' && world.people.draw) return world.people.draw(ctx, body, world_);
      return false;
    },
    chooseActive(optionId, opts) { return world.cast.chooseActive(optionId, opts); },
    pressAction(name, source) { world.cast.pressAction(name, source); },
    stats() {
      return {
        ...tally,
        visits: world.observer.stats.visits,
        visitRejections: { ...world.observer.stats.rejected },
        roster: world.roster.stats(),
        encounters: world.cast.bodies().length,
        crowd: world.people.counts ? world.people.counts() : null,
      };
    },
    encode() {
      // The roster keeps its own slot (lane B's key, so a reload continues the
      // bag exactly); this blob carries the layers that have no slot of their own.
      if (storage) writeRosterState(storage, world.roster, Date.now());
      return {
        version: NIGHT_BUS_SEAM_VERSION,
        visits: visitState(world.observer),
        roster: world.roster.encode(),
        people: world.people.saveState(),
      };
    },
    restore(state) {
      if (!state || typeof state !== 'object') return api;
      if (state.visits) restoreVisitState(world.observer, state.visits);
      if (state.people) world.people.loadState(state.people);
      return api;
    },
  };
  return api;
}

export default createNightBus;
