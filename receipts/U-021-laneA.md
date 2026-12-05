# Receipt — U-021 EVENT BUS CORE (Lane A, Wave 9, Unit 1)

Package: docs/production-package/PRODUCTION-PACKAGE.md U-021
(files: client/js/main.js, client/js/config.js; deps: none; test:
all game events — movement, collision, time tick — emit through a
centralized bus with subscriber registration). The lane deliverable
is the bus itself as a module, client/js/systems/bus.js, plus the
canonical vocabulary registered in config.js. Wiring the live
loop's emissions into main.js is the coordinator's integration
pass; the exact call sites are specified below.

## Built

- `client/js/config.js` — `BUS_EVENTS = { MOVEMENT: 'movement',
  COLLISION: 'collision', TIME_TICK: 'time-tick' }`, registered
  beside SW_CACHE in the same exported-registry style. The names
  are the contract subscribers register against; payload shapes
  belong to the emitting call sites.
- `client/js/systems/bus.js` — `createEventBus()` →
  `{ on, off, emit, subscriberCount, clear, records, errors,
  lastSeq }`, plus a shared `gameBus` instance for the loop and
  a `WILDCARD` ('*') export. bus.js re-exports BUS_EVENTS from
  config.js (the test asserts it is the same object).
  - `on(type, handler)` registers and returns an unsubscribe
    function; `off(type, handler)` removes and reports.
  - `emit(type, payload)` builds a record `{ seq, type,
    payload }`: seq monotonic per bus instance, never reused
    (clear() empties the history, seq keeps counting). The
    payload is deep-cloned on the way in and the record (and
    payload shell) frozen — a subscriber cannot rewrite what
    later subscribers or the history see.
  - Delivery is synchronous, in registration order: the type's
    own subscribers first, then wildcard subscribers.
  - A throwing subscriber never breaks the loop or the other
    subscribers: the failure is caught and kept on `errors()`
    with the record's seq and type, in the open.
  - Call-driven only (G2): no timers, no polling, no clock of
    its own. Zero network surface by construction — the only
    import is the vocabulary from config.js.

## Acceptance — tools/bus_test.mjs, 40/40

- Vocabulary: the three package events carry the canonical
  names; the bus's re-export IS config.js's registry object.
- Registration order proven with three handlers; a scripted
  movement → collision → time-tick sequence arrives with seq
  1, 2, 3 intact, payloads verbatim, and `records()` holds the
  same record objects `emit` returned.
- Unsubscribe (returned function) and `off()` both stop
  delivery, each reported honestly.
- Wildcard subscribers receive every type, after the typed
  subscribers.
- Payload snapshot: mutating the source object after emit
  does not rewrite the record.
- Throwing subscriber: emit does not throw, later subscribers
  still receive the record, and the failure lands on the
  error list with its seq.
- Zero surface, grep-asserted like the telemetry suite: no
  fetch / XMLHttpRequest / sendBeacon / WebSocket /
  EventSource / http: / https: / navigator / socket /
  request( / setTimeout / setInterval /
  requestAnimationFrame / setImmediate; every import is a
  relative local module.
- Boot: `node tools/boot_test.mjs` — BOOT OK (180 frames).

## Wiring notes for the integration pass (main.js)

1. Import the shared bus once:
   `import { gameBus, BUS_EVENTS } from './systems/bus.js';`
2. TIME_TICK — one emission per fixed step, in `frame()`'s
   `while (accumulator >= FIXED_DT)` loop, beside the
   `update(FIXED_DT)` call, payload `{ dt: FIXED_DT, hour:
   game.hour }`. Emitting in frame() (not inside update())
   gives subscribers a uniform tick across menu/play/dead
   states; update() early-returns outside 'play'.
3. MOVEMENT — in `update()`, immediately after
   `Player.update(dt)`: compare Player.x / Player.y against
   the previous step's position and emit when either changed,
   payload `{ x, y, facing, vx, vy }`. The recorder.record()
   call a few lines below already captures the same fields
   per step — the emission belongs beside it, and the
   recorder is the natural first wildcard subscriber if the
   pass wants one record stream feeding both.
4. COLLISION — the exact site is inside `Player.update`
   (player.js), where `canOccupy()` blocks an axis and vx/vy
   is zeroed: the axis is known there and nowhere else.
   Payload `{ axis: 'x' | 'y', x, y }`. If the pass prefers
   not to emit from player.js, the main.js fallback is
   inference: input held (Input.getMoveVector() non-zero)
   with displacement short of speed × dt on an axis means
   that axis was blocked. The player.js site is recommended —
   inference can misfire on axis-separated movement.

## Gates

G1: no invariant touched (pure local transport). G2: no
timers/polling anywhere — emission is call-driven. G3: no
tuning numbers in the module (the vocabulary strings are
contract, registered in config.js). G4: this receipt is the
unit's documentation; a manual section can fold the bus into
§WORLD STATE when Lane D's census next runs.
