// Headless acceptance test — PERCYPHON CHARACTER GENERATOR (WO-11).
//
// Proves, against the REAL module (client/js/systems/charactergen.js):
//   1. ENGINE FIDELITY: the JS port reproduces the Rust Percyphon
//      engine byte for byte — vuuid, anchor, and all 128 slot
//      coords/valences/roles for every persona in the golden
//      fixture (tools/fixtures-percyphon-golden.jsonl, generated
//      by a harness running engine.rs's own derivation with the
//      real sha2 + xxhash-rust crates).
//   2. DETERMINISM: same (seed, env, index) → the same resident,
//      byte-identical under residentKey(), across repeated calls.
//   3. VARIETY, NO REPEATS: 200 residents from one seed/env are
//      200 distinct people — unique ids, unique canonical forms,
//      and a real spread of looks and temperaments (not one
//      resident photocopied).
//   4. APPEARANCE REALITY: every layer file a resident names
//      exists in client/assets/layers/ on disk.
// Run: node tools/charactergen_test.mjs

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  generatePersona, generateResident, residentKey, personaKey,
  LAYER_TABLE, LAYER_DOWN_ONLY, SLOT_COUNT,
} from '../client/js/systems/charactergen.js';

const here = dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ok ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${detail}`); }
};

// ---- 1. engine fidelity vs the golden fixture
console.log('engine fidelity (Rust golden vectors):');
const golden = readFileSync(join(here, 'fixtures-percyphon-golden.jsonl'), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l));
check('golden fixture has personas', golden.length >= 4, `got ${golden.length}`);
let slotMismatches = 0, personaMismatches = 0;
for (const g of golden) {
  const p = generatePersona(g.seed, g.env, g.index);
  if (p.vuuid !== g.vuuid || p.anchor !== g.anchor) personaMismatches++;
  g.slots.forEach((gs, i) => {
    const s = p.slots[i];
    if (!s || s.coord !== gs.coord || s.valence !== gs.valence || s.role !== gs.role) slotMismatches++;
  });
  if (personaKey(p) !== JSON.stringify({ vuuid: g.vuuid, anchor: g.anchor, index: g.index, slots: g.slots })) {
    personaMismatches++;
  }
}
check(`all ${golden.length} golden personas byte-identical (vuuid + anchor)`, personaMismatches === 0,
  `${personaMismatches} mismatched`);
check(`all ${golden.length * SLOT_COUNT} golden slots byte-identical (coord + valence + role)`,
  slotMismatches === 0, `${slotMismatches} mismatched`);

// ---- 2. determinism
console.log('determinism:');
const a = generateResident('skidz', 'dtes', 42);
const b = generateResident('skidz', 'dtes', 42);
check('same inputs → identical residentKey', residentKey(a) === residentKey(b));
const c = generateResident('skidz', 'dtes', 43);
check('next index → different resident', residentKey(a) !== residentKey(c));
const d = generateResident('skidz', 'gastown', 42);
check('different env → different resident (fresh lineage)', residentKey(a) !== residentKey(d));

// ---- 3. variety across 200 residents
console.log('variety (200 residents):');
const residents = [];
for (let i = 0; i < 200; i++) residents.push(generateResident('skidz', 'dtes', i));
const ids = new Set(residents.map((r) => r.id));
check('200 unique vuuids', ids.size === 200, `got ${ids.size}`);
const keys = new Set(residents.map((r) => residentKey(r)));
check('200 unique canonical residents (no repeats)', keys.size === 200, `got ${keys.size}`);
const looks = new Set(residents.map((r) =>
  [r.appearance.head, r.appearance.top, r.appearance.bottom, r.appearance.feet, r.appearance.acc].join('/')));
const lookSpace = LAYER_TABLE.head.length * LAYER_TABLE.top.length * LAYER_TABLE.bottom.length *
  LAYER_TABLE.feet.length * LAYER_TABLE.acc.length;
check(`appearance spread: >= 100 distinct looks of ${lookSpace} possible`, looks.size >= 100, `got ${looks.size}`);
const temperaments = new Set(residents.map((r) => r.persona.temperament));
check('temperament spread: all three bands appear', temperaments.size === 3,
  `got ${[...temperaments].join(',')}`);
const trunkRoles = new Set(residents.map((r) => r.persona.trunkRole));
check('trunk-role spread: >= 10 distinct trunk roles', trunkRoles.size >= 10, `got ${trunkRoles.size}`);
const anchors = new Set(residents.map((r) => r.anchor));
check('anchor spread: >= 40 distinct anchor words', anchors.size >= 40, `got ${anchors.size}`);

// ---- 4. appearance files exist on disk
console.log('appearance reality (files on disk):');
const layersDir = join(here, '..', 'client', 'assets', 'layers');
let missing = 0, named = 0;
for (const r of residents) {
  for (const dir of ['down', 'up', 'left', 'right']) {
    for (const f of r.files[dir]) {
      named++;
      if (!existsSync(join(layersDir, f))) missing++;
    }
  }
}
check(`all ${named} layer files named by 200 residents exist`, missing === 0, `${missing} missing`);
// every variant in the table has its files (the table IS the disk;
// LAYER_DOWN_ONLY names the one variant the art lane shipped
// down-only — acc_bag_shoulder has no _up frame on disk)
let tableMissing = 0;
for (const [cat, variants] of Object.entries(LAYER_TABLE)) {
  for (const v of variants) {
    if (v === 'none') continue;
    if (!existsSync(join(layersDir, `${cat}_${v}_down.png`))) tableMissing++;
    if (!LAYER_DOWN_ONLY.has(`${cat}:${v}`) &&
        !existsSync(join(layersDir, `${cat}_${v}_up.png`))) tableMissing++;
  }
}
check('every LAYER_TABLE variant has its files on disk (down always, up unless down-only)',
  tableMissing === 0, `${tableMissing} missing`);

console.log(`\ncharactergen: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
