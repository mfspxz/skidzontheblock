// U-021 — Event Bus Core (WO-05, WORLD STATE).
//
// One centralized bus for game events: the loop emits,
// systems subscribe. Emission is call-driven only — this
// module starts nothing, schedules nothing, and polls
// nothing (G2). A time tick exists because the loop emitted
// one, never because anything fired in here.
//
// Every emission becomes a record { seq, type, payload }.
// seq is monotonic per bus instance and never reused, not
// even across clear(). The record is a frozen snapshot: the
// payload is deep-cloned on the way in and shallow-frozen,
// so a subscriber cannot rewrite what later subscribers —
// or the record history — see.
//
// Delivery is synchronous, in registration order: the
// type's own subscribers first, then the wildcard ('*')
// subscribers. A throwing subscriber never breaks the loop
// or the other subscribers: the failure is caught and kept
// on the bus's error list with the record's seq, in the
// open, for the host to inspect.
//
// The canonical event names live in config.js (BUS_EVENTS)
// with the other shared contracts; this module re-exports
// them for convenience. Payload shapes belong to the
// emitting call sites (wiring notes in
// receipts/U-021-laneA.md).
//
// Zero network surface by construction: the only import is
// the vocabulary from config.js. The acceptance test
// (tools/bus_test.mjs) greps this file for egress and
// scheduling tokens and fails if any appear — keep it
// clean, comments included.

import { BUS_EVENTS } from '../config.js';

export { BUS_EVENTS };
export const WILDCARD = '*';

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

export function createEventBus() {
  const subscribers = new Map(); // type -> handlers, in registration order
  const records = [];
  const errors = [];
  let seq = 0;

  function on(type, handler) {
    if (typeof type !== 'string' || !type) {
      throw new TypeError('bus.on: type must be a non-empty string');
    }
    if (typeof handler !== 'function') {
      throw new TypeError('bus.on: handler must be a function');
    }
    if (!subscribers.has(type)) subscribers.set(type, []);
    subscribers.get(type).push(handler);
    return () => off(type, handler);
  }

  function off(type, handler) {
    const list = subscribers.get(type);
    if (!list) return false;
    const idx = list.indexOf(handler);
    if (idx === -1) return false;
    list.splice(idx, 1);
    if (!list.length) subscribers.delete(type);
    return true;
  }

  function emit(type, payload) {
    if (typeof type !== 'string' || !type) {
      throw new TypeError('bus.emit: type must be a non-empty string');
    }
    seq += 1;
    const snapshot = clone(payload);
    if (snapshot && typeof snapshot === 'object') Object.freeze(snapshot);
    const record = Object.freeze({ seq, type, payload: snapshot });
    records.push(record);
    const own = subscribers.get(type) || [];
    const wild = type === WILDCARD ? [] : subscribers.get(WILDCARD) || [];
    for (const handler of [...own, ...wild]) {
      try {
        handler(record);
      } catch (err) {
        errors.push({
          seq,
          type,
          message: err && err.message ? err.message : String(err),
        });
      }
    }
    return record;
  }

  function subscriberCount(type) {
    if (type !== undefined) return (subscribers.get(type) || []).length;
    let total = 0;
    for (const list of subscribers.values()) total += list.length;
    return total;
  }

  // The record history is the host's to keep or drop:
  // clear() empties it, but seq keeps counting — a seq is
  // never reused inside one bus instance.
  function clear() {
    records.length = 0;
  }

  return {
    on,
    off,
    emit,
    subscriberCount,
    clear,
    records: () => records.slice(),
    errors: () => errors.slice(),
    lastSeq: () => seq,
  };
}

// The shared loop bus: the instance main.js emits through
// and the systems subscribe to (integration pass wires the
// call sites). Tests and tools build their own instances
// with createEventBus() so nothing leaks between runs.
export const gameBus = createEventBus();

export default createEventBus;
