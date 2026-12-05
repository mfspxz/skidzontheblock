// Version-stamped saves over the estate storage adapter
// (WO-011 readiness: save hygiene for the offline bundle).
//
// The adapter is the shape replay.js's defaultStorage() returns —
// { get(k) -> string|null, set(k, v), remove(k) }, string values,
// JSON payloads. stain.js and replay.js write BARE payloads today
// (an account object straight under its key, no envelope). This
// module wraps saves in a stamped envelope from now on:
//
//   { saveVersion: 1, savedAt: <ms>, data: <payload> }
//
// loadSlot() migrates forward on read: a bare payload is a legacy
// version-0 save; migration 0 -> 1 is the wrap itself — the payload
// becomes `data` UNCHANGED (locker contents included, value-for-
// value), and the migrated envelope is written back so the next
// load is clean. A save from a NEWER version than this build, a
// corrupt payload, or a missing migration step all load as null —
// refused, never guessed at. (Honest failure over silent damage:
// the caller decides what a null load means.)
//
// stain.js is untouched: its bare saves are exactly the legacy
// shape this loader migrates.

export const SAVE_VERSION = 1;
const LEGACY_VERSION = 0;

// Migration steps, keyed by the version they migrate FROM:
// MIGRATIONS[n] takes a version-n payload to version n+1.
// 0 -> 1 changes no data; the envelope is the change.
const MIGRATIONS = {
  0: (data) => data,
};

export function stampSave(data, now = Date.now()) {
  return { saveVersion: SAVE_VERSION, savedAt: now, data };
}

export function isStampedSave(value) {
  return !!value
    && typeof value === 'object'
    && Number.isInteger(value.saveVersion)
    && 'data' in value;
}

// Pure migration: parsed JSON in, { data, version, migratedFrom }
// out (migratedFrom is null when no migration was needed), or null
// when the save cannot be brought to SAVE_VERSION.
export function migrateSave(parsed) {
  if (parsed === null || typeof parsed !== 'object') return null;
  let version = isStampedSave(parsed) ? parsed.saveVersion : LEGACY_VERSION;
  let data = isStampedSave(parsed) ? parsed.data : parsed;
  const from = version;
  while (version < SAVE_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) return null;
    data = step(data);
    version += 1;
  }
  if (version !== SAVE_VERSION) return null; // from the future
  return { data, version, migratedFrom: from === SAVE_VERSION ? null : from };
}

export function saveSlot(storage, key, data, now = Date.now()) {
  const envelope = stampSave(data, now);
  storage.set(key, JSON.stringify(envelope));
  return envelope;
}

export function loadSlot(storage, key) {
  let raw;
  try {
    raw = storage.get(key);
  } catch {
    return null;
  }
  if (raw === null || raw === undefined) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const migrated = migrateSave(parsed);
  if (!migrated) return null;
  if (migrated.migratedFrom !== null) {
    // Write the migrated envelope forward so the next load is clean.
    saveSlot(storage, key, migrated.data);
  }
  return migrated;
}
