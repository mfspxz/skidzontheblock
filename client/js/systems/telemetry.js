// Owns the local telemetry log (WO-X02): a plain event list
// layered on top of the governor's receipts, and nothing else.
//
// Ethics shape, per RFC-001 C6 (player data is minimal and
// local-first) and the playtest protocol: this is NOT behavioural
// harvesting. Every event in the log is derived from a receipt
// the governor already issued to the player — the same numbers
// the game itself showed them. The log lives in the player's own
// local storage, behind the versioned save wrapper (save.js).
// It leaves the machine only when the player exports it as a
// file and hands that file over themselves.
//
// This module has ZERO network surface by construction: it makes
// no requests, opens no connections, and imports nothing but the
// save wrapper and the storage adapter. The acceptance test
// (tools/telemetry_test.mjs) greps this file for the usual
// egress tokens and fails if any appear — keep it that way,
// comments included.
//
// Derivation rules:
//   - One event per governor receipt, keyed by the receipt's
//     seal. Ingesting is idempotent: re-ingesting a chain adds
//     nothing, so the log can be topped up after every phase of
//     play and after a life is archived (ingestArchived).
//   - An event's summary is a projection of fields the receipt
//     itself carries. Claimed totals never appear: the governor
//     never put them on a receipt, so they cannot leak in here.
//   - Order is ingest order: account chain first, then life
//     chain, then any archived lives the caller hands over.

import { saveSlot, loadSlot, SAVE_VERSION } from './save.js';
import { defaultStorage } from '../replay.js';

export const TELEMETRY_KEY = 'skidz.telemetry.v1';
export const TELEMETRY_EVENT_VERSION = 1;

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

// The summary is the receipt, projected. Only fields the
// governor itself wrote are copied; anything else on the
// receipt body stays on the receipt.
function summarize(receipt) {
  const data = receipt.data || {};
  switch (receipt.type) {
    case 'rep-grant':
      return { amount: data.amount, source: data.source ?? null };
    case 'cash-handled':
      return { amount: data.amount, source: data.source ?? null };
    case 'faction-action':
      return { action: data.action, effects: clone(data.effects || []) };
    case 'faction-adjust':
      return { faction: data.faction, effects: clone(data.effects || []), source: data.source ?? null };
    case 'burn':
      return { faction: data.faction, effects: clone(data.effects || []) };
    case 'burn-note':
      return { faction: data.faction };
    case 'promotion':
      return {
        fromTier: data.fromTier,
        toTier: data.toTier,
        evidence: clone(data.evidence || null),
      };
    default:
      return {};
  }
}

export function createTelemetryLog(options = {}) {
  const storage = options.storage || defaultStorage();
  const key = options.key || TELEMETRY_KEY;
  const now = options.now || (() => Date.now());

  let events = [];
  let seq = 0;
  const seen = new Set(); // receipt seals already in the log

  function appendFromReceipt(receipt) {
    if (!receipt || typeof receipt.seal !== 'string' || receipt.seal === '') return null;
    if (seen.has(receipt.seal)) return null;
    seen.add(receipt.seal);
    seq += 1;
    const event = {
      v: TELEMETRY_EVENT_VERSION,
      seq,
      at: now(),
      scope: receipt.scope,
      type: receipt.type,
      receiptSeq: receipt.seq,
      seal: receipt.seal,
      prev: receipt.prev,
      summary: summarize(receipt),
    };
    events.push(event);
    return event;
  }

  function ingestChain(chain) {
    let added = 0;
    for (const receipt of chain || []) {
      if (appendFromReceipt(receipt)) added += 1;
    }
    return added;
  }

  return {
    // Top the log up from the governor's live chains (account,
    // then life). Returns how many events were added.
    ingest(governor) {
      const all = governor.receipts();
      return ingestChain(all.account) + ingestChain(all.life);
    },
    // Archived lives leave the live chains at death (startLife);
    // their receipts still belong in the player's log.
    ingestArchived(governor, index) {
      return ingestChain(governor.archivedLife(index));
    },
    events() {
      return clone(events);
    },
    get length() {
      return events.length;
    },
    // Persist through the versioned save wrapper (save.js).
    save() {
      return saveSlot(storage, key, { events, seq }, now());
    },
    // Restore a saved log. Returns false when there is nothing
    // loadable; the in-memory log is left untouched on failure.
    load() {
      const loaded = loadSlot(storage, key);
      if (!loaded || !loaded.data || !Array.isArray(loaded.data.events)) return false;
      events = clone(loaded.data.events);
      seq = Number.isSafeInteger(loaded.data.seq) ? loaded.data.seq : events.length;
      seen.clear();
      for (const event of events) seen.add(event.seal);
      return true;
    },
    // The player's own file: a JSON string the shell can hand to
    // the player as a download. Producing the string is all this
    // module does — where it goes is the player's business.
    exportText() {
      return JSON.stringify({
        kind: 'skidz-telemetry',
        version: TELEMETRY_EVENT_VERSION,
        saveVersion: SAVE_VERSION,
        exportedAt: now(),
        events,
      }, null, 2);
    },
  };
}

export default createTelemetryLog;
