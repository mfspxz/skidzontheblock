// WO-011 readiness test (Lane B, Wave 2): systems/save.js must
// load a CURRENT unversioned save (the bare account JSON stain.js
// writes today under 'skidz.account.v1'), migrate it forward to
// the stamped envelope, and leave the locker contents deep-equal.
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../client/js/replay.js';
import { SAVE_VERSION, stampSave, isStampedSave, migrateSave, saveSlot, loadSlot } from '../client/js/systems/save.js';

let checks = 0;
let failures = 0;
function check(name, fn) {
  checks += 1;
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (e) {
    failures += 1;
    console.log(`FAIL  ${name} — ${e.message}`);
  }
}

const ACCOUNT_KEY = 'skidz.account.v1'; // stain.js's key, verbatim

// The current save shape, exactly as stain.js's createAccount +
// saveAccount write it today: bare payload, no envelope. Locker
// carries real contents so the migration has something to lose.
function currentSave() {
  return {
    v: 1,
    rep: 137,
    cosmetics: ['gold-chain'],
    locker: [{ id: 'trike-key', label: 'spare trike key' }, 'sealed-photo', null, { id: 'note', text: 'owes me forty' }],
    papers: ['rag-001'],
    paint: [],
    dreamStains: [],
    deaths: 3,
    createdAt: 1760000000000,
  };
}

check('a current unversioned save loads and migrates forward', () => {
  const storage = createMemoryStorage();
  const original = currentSave();
  storage.set(ACCOUNT_KEY, JSON.stringify(original)); // today's write
  const loaded = loadSlot(storage, ACCOUNT_KEY);
  assert.ok(loaded, 'load returned null');
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.migratedFrom, 0);
});

check('locker contents are deep-equal after migration', () => {
  const storage = createMemoryStorage();
  const original = currentSave();
  storage.set(ACCOUNT_KEY, JSON.stringify(original));
  const loaded = loadSlot(storage, ACCOUNT_KEY);
  assert.deepStrictEqual(loaded.data.locker, original.locker);
});

check('the whole payload is deep-equal after migration (nothing re-shaped)', () => {
  const storage = createMemoryStorage();
  const original = currentSave();
  storage.set(ACCOUNT_KEY, JSON.stringify(original));
  const loaded = loadSlot(storage, ACCOUNT_KEY);
  assert.deepStrictEqual(loaded.data, original);
});

check('migration writes the stamped envelope forward', () => {
  const storage = createMemoryStorage();
  const original = currentSave();
  storage.set(ACCOUNT_KEY, JSON.stringify(original));
  loadSlot(storage, ACCOUNT_KEY);
  const stored = JSON.parse(storage.get(ACCOUNT_KEY));
  assert.ok(isStampedSave(stored), 'stored value is not a stamped envelope');
  assert.equal(stored.saveVersion, SAVE_VERSION);
  assert.deepStrictEqual(stored.data, original);
  const again = loadSlot(storage, ACCOUNT_KEY);
  assert.equal(again.migratedFrom, null, 'second load should need no migration');
  assert.deepStrictEqual(again.data, original);
});

check('fresh stamped saves round-trip with no migration', () => {
  const storage = createMemoryStorage();
  const data = currentSave();
  saveSlot(storage, ACCOUNT_KEY, data);
  const loaded = loadSlot(storage, ACCOUNT_KEY);
  assert.equal(loaded.migratedFrom, null);
  assert.deepStrictEqual(loaded.data, data);
});

check('stampSave stamps the current version', () => {
  const env = stampSave({ a: 1 }, 123);
  assert.equal(env.saveVersion, SAVE_VERSION);
  assert.equal(env.savedAt, 123);
  assert.deepStrictEqual(env.data, { a: 1 });
});

check('missing key loads as null', () => {
  const storage = createMemoryStorage();
  assert.equal(loadSlot(storage, 'skidz.nothing.here'), null);
});

check('corrupt JSON loads as null, never a guess', () => {
  const storage = createMemoryStorage();
  storage.set(ACCOUNT_KEY, '{not json');
  assert.equal(loadSlot(storage, ACCOUNT_KEY), null);
});

check('a save from a future version is refused, not downgraded', () => {
  const storage = createMemoryStorage();
  storage.set(ACCOUNT_KEY, JSON.stringify({ saveVersion: SAVE_VERSION + 99, savedAt: 1, data: currentSave() }));
  assert.equal(loadSlot(storage, ACCOUNT_KEY), null);
  assert.equal(migrateSave({ saveVersion: SAVE_VERSION + 1, data: {} }), null);
});

console.log(`\nWO-011 SAVE ${failures === 0 ? 'OK' : 'FAILED'}: ${checks - failures}/${checks} checks pass`);
if (failures > 0) process.exitCode = 1;
