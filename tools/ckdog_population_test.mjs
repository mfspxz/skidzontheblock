// Regression check for the Qoder resident stream in the active street renderer.
// No remote service, live reseed, API key, or drawing context is needed.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { liveCitizen, liveCitizens, villageRoot, sessionRoot, genesisMeta } from '../client/js/systems/percyphon-live.js';
import { ordinalForBody } from '../client/js/systems/resident-render.js';
import { citizenKey } from '../client/js/systems/spritegen.js';
import { presentBody, getOutfitCanvas, residentForSlot } from '../client/js/systems/percyphon-wire.js';

assert.match(villageRoot,/^[a-f0-9]{64}$/);
assert.equal(villageRoot, genesisMeta().villageRoot);
const baseline = liveCitizen(5001);
const same = liveCitizen(5001, villageRoot);
assert.equal(baseline, same);
assert.notEqual(liveCitizen(5001,sessionRoot('different street')).ckdog.lookHash, baseline.ckdog.lookHash);
const looks = new Set(), anchors = new Set(), layers = new Set();
for (const citizen of liveCitizens(5001, 200)) {
  looks.add(JSON.stringify(citizen.files));
  anchors.add(citizen.anchor.symbol);
  for (const file of Object.values(citizen.files).flat()) {
    assert.ok(existsSync(new URL('../client/assets/layers/'+file, import.meta.url)), file);
    layers.add(file);
  }
}
assert.ok(looks.size > 150);
assert.ok(anchors.size > 100);
const bodies = [{id:'hastings:12',role:'regular',type:'regular'}, {id:'hastings:12',role:'vendor',type:'regular'}, {id:'main:8',role:'dealer',type:'dealer'}];
for (const b of bodies) {
  const ordinal=ordinalForBody(b), expected=liveCitizen(ordinal);
  const day=presentBody({...b},{daySeed:'day-1'});
  const night=presentBody({...b},{daySeed:'day-2'});
  assert.equal(day.outfit.sheetKey, citizenKey(expected));
  assert.equal(day.outfit.sheetKey, night.outfit.sheetKey);
  assert.equal(day.persona.ordinal,ordinal);
  assert.deepEqual(day.persona.root414, expected.anchor);
  assert.deepEqual(day.persona.ckdog, expected.ckdog);
  assert.equal(day.persona.anchor,expected.persona.anchor);
  assert.equal(day.id,b.id);
  assert.equal(day.role,b.role);
  assert.equal(day.type,b.type);
  assert.equal(residentForSlot(b.id,b).citizen, expected);
  assert.equal(getOutfitCanvas(day),null);
}
console.log('CKDOG1 street render integration passed', JSON.stringify({residents:200,looks:looks.size,anchors:anchors.size,files:layers.size}));
