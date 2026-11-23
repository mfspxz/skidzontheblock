// Headless acceptance test — CURATED HAUNTINGS SLOT
// (the remaining WO-011 scope). WO-011's bundle ships
// "curated hauntings"; this proves the slot exists and
// behaves: client/data/hauntings-curated.json loads through
// stain.js as a read-only haunt layer in the stain record
// shape, merges with player stains under a flag, survives
// prune cycles untouched, is never counted as the player's
// own (the store never returns one), and the ghost sampler
// can draw curated entries — flagged as curated.
// Run: node tools/hauntings_curated_test.mjs
import { readFileSync } from 'node:fs';
import {
  createRecorder, createReplayStore, createMemoryStorage,
} from '../client/js/replay.js';
import {
  createStainStore, sampleGhosts, CURATED_HAUNTINGS, curatedHauntings,
  isCurated, mergeStains,
} from '../client/js/stain.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- the file on disk is the source ----------
console.log('WO-011 curated hauntings: the shipped file');
const onDisk = JSON.parse(readFileSync(new URL('../client/data/hauntings-curated.json', import.meta.url), 'utf8'));
ok(Array.isArray(onDisk.stains) && onDisk.stains.length === CURATED_HAUNTINGS.length,
  'client/data/hauntings-curated.json loads and matches the stain.js export (bundle carries this file)');
ok(CURATED_HAUNTINGS.length >= 5, `a small curated set ships (${CURATED_HAUNTINGS.length} stains)`);
{
  const shape = ['zone', 'x', 'y', 'at', 'cause', 'tier', 'charName', 'replayRef', 'views'];
  ok(CURATED_HAUNTINGS.every((s) => shape.every((k) => s[k] !== undefined)),
    'every curated record carries the full stain record shape');
  ok(CURATED_HAUNTINGS.every((s) => isCurated(s) && typeof s.source === 'string' && s.source.length > 0),
    'every curated record is flagged curated and names its source');
  ok(new Set(CURATED_HAUNTINGS.map((s) => s.id)).size === CURATED_HAUNTINGS.length, 'curated ids are unique');
  ok(CURATED_HAUNTINGS.some((s) => s.id === 'cur_hero-bus' && s.cause === 'bus' && s.zone === 'main-hastings'),
    'the WO-010 fixture stain (the hero\'s bus death) haunts the shipped set');
  ok(CURATED_HAUNTINGS.some((s) => s.zone === 'pigeon-park' && s.cause === 'rain'),
    'the U-014 cinema vocabulary haunts the venue (rain stain at Pigeon Park)');
  const copies = curatedHauntings();
  copies[0].views = 12345;
  ok(curatedHauntings()[0].views !== 12345 && Object.isFrozen(CURATED_HAUNTINGS),
    'the shipped layer is read-only — handed-out copies cannot rewrite it');
}

// ---------- merge: flagged, never the player's own ----------
console.log('WO-011 curated hauntings: merge + store separation');
const storage = createMemoryStorage();
const replayStore = createReplayStore(storage);
const stainStore = createStainStore(storage);
const rec = createRecorder({ seed: 4242, charId: 'walker' });
for (let i = 0; i < 120; i += 1) rec.record({ mx: 1, my: 0, x: 100 + i, y: 200, f: 'right', ev: '' });
const ref = replayStore.save(rec.log({ startedAt: 1000 }));
const own = stainStore.write({ zone: 'pigeon-park', x: 6900, y: 2760, at: 5000, cause: 'cold', tier: 'T1', charName: 'walker', replayRef: ref });
{
  const merged = mergeStains(stainStore.list('pigeon-park'), curatedHauntings().filter((s) => s.zone === 'pigeon-park'));
  ok(merged.length === 1 + 3, 'merge layers the zone\'s curated stains under the player\'s own');
  ok(merged[0].id === own.id && !isCurated(merged[0]), 'the player\'s stain leads, unflagged');
  ok(merged.slice(1).every(isCurated), 'every merged-in shipped stain carries the curated flag');
  ok(stainStore.list('pigeon-park').length === 1 && stainStore.list().every((s) => !isCurated(s)),
    'the store itself never returns a curated stain — they are not the player\'s own');
  ok(CURATED_HAUNTINGS.every((c) => stainStore.get(c.id) === null), 'no curated id resolves in the player\'s store');
}

// ---------- prune: curated stains are untouchable ----------
console.log('WO-011 curated hauntings: prune cycles');
{
  const before = curatedHauntings();
  for (let i = 0; i < 6; i += 1) {
    stainStore.write({ zone: 'pigeon-park', x: i, y: 0, at: 100 + i, cause: 'unknown', replayRef: ref });
  }
  const faded = stainStore.prune('pigeon-park', 2);
  ok(faded.length > 0 && stainStore.list('pigeon-park').length === 2, 'the player\'s own stains prune down to the cap');
  ok(deepEq(curatedHauntings(), before), 'the curated layer is byte-identical after the prune cycle');

  // Structural: even a curated record seeded INSIDE a store
  // list is skipped by prune (defence in depth — the layer is
  // read-only wherever it is found).
  const seeded = createMemoryStorage();
  const seededStore = createStainStore(seeded, 'test.stains');
  const curated = curatedHauntings().find((s) => s.zone === 'pigeon-park');
  const rows = [curated];
  for (let i = 0; i < 5; i += 1) {
    rows.push({ id: `s_seed${i}`, zone: 'pigeon-park', x: i, y: 0, at: 10 + i, cause: 'unknown', tier: 'T0', charName: 'seed', replayRef: ref, views: 0 });
  }
  seeded.set('test.stains', JSON.stringify(rows));
  seededStore.prune('pigeon-park', 1);
  const survivors = seededStore.list('pigeon-park');
  ok(survivors.some((s) => s.id === curated.id), 'prune skips a curated record even inside the store — it never fades');
  ok(survivors.length === 2, 'prune still fades the player\'s unviewed down to the cap around it');
}

// ---------- the sampler can draw the shipped haunts ----------
console.log('WO-011 curated hauntings: the ghost sampler');
{
  const fresh = createStainStore(createMemoryStorage());
  const none = sampleGhosts({ stainStore: fresh, zone: 'pigeon-park', rng: lcg(3) });
  ok(none.length === 0, 'default sampling is the player\'s own hauntings only (empty store → no ghosts)');
  const shipped = sampleGhosts({ stainStore: fresh, zone: 'pigeon-park', rng: lcg(3), includeCurated: true });
  ok(shipped.length === 3 && shipped.every((g) => g.curated === true),
    'with the layer on, the sampler draws the zone\'s curated stains — each flagged curated');
  ok(shipped.every((g) => typeof g.source === 'string' && g.source.length > 0),
    'each drawn curated ghost carries its named source');
  ok(shipped.some((g) => g.skin.style === 'drip'), 'the curated rain stain draws with its drip skin (U-014 vocabulary)');

  const mixed = sampleGhosts({ stainStore, zone: 'pigeon-park', rng: lcg(9), includeCurated: true, max: 10 });
  ok(mixed.some((g) => g.curated) && mixed.some((g) => !g.curated),
    'a lived-in zone samples player and curated haunts together, flags apart');
}

console.log(`HAUNTINGS CURATED TEST DONE: ${checks} checks, ${process.exitCode ? 'FAILURES ABOVE' : 'ALL PASS'}`);
