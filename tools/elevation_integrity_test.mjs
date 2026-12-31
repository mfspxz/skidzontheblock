// Node 22+ in a fresh process. Uses the shipped module with simulated browser I/O.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
const bytes = readFileSync(new URL('../client/data/elevation.json', import.meta.url));
assert.equal(createHash('sha256').update(bytes).digest('hex'), '9bb294ee2743450e6b9d291d23579e28ab98ef7afe13ea330e0a1fb2a2d14758');
const doc = JSON.parse(bytes);
const corrupt = {...doc, data:'B'+doc.data.slice(1)};
const E = await import('../client/js/elevation.js');
const health = () => E.elevationHealth();
assert.equal(health().phase, 'idle');
assert.equal(E.heightAt(320,320),0);
assert.equal(E.slopeSpeedFactor(320,320,1,1),1);
assert.deepEqual(E.slopeAt(320,320),{gx:0, gy:0, grade:0});
let count = 0;
function rejects(d, reason) {
  assert.equal(E.installElevationGrid(d), false);
  assert.equal(health().error, reason);
  assert.equal(E.elevationReady(), false);
  assert.equal(E.elevationMeta(), null);
  count++;
}
rejects(null, 'document');
for (const key of Object.keys(doc.meta)) {
  rejects({...doc, meta:{...doc.meta, [key]:null}}, 'metadata.'+key);
}
rejects({...doc, data:doc.data.slice(4)}, 'length');
rejects({...doc, data:doc.data.slice(0,-1)+'='}, 'length');
rejects({...doc, data:'!'+doc.data.slice(1)}, 'base64');
rejects(corrupt, 'checksum');
console.log('PASS rejected before publication', count);
const valid = structuredClone(doc);
assert.equal(E.installElevationGrid(valid), true);
valid.meta.cols = 1;
assert.deepEqual(E.elevationMeta(), doc.meta);
assert.equal(health().verification, 'crc32');
const raw = Buffer.from(doc.data, 'base64');
const spacing = doc.meta.cellM * doc.meta.pixelsPerMeter;
let checked = 0;
for (let y=0; y<doc.meta.rows; y++) {
  for (let x=0; x<doc.meta.cols; x++) {
    const expected = raw.readInt16LE(2*(y*doc.meta.cols+x))/10;
    assert.equal(E.heightAt((x+0.5)*spacing, (y+0.5)*spacing), expected);
    checked++;
  }
}
console.log('PASS every cell centre against signed little-endian source', checked);
assert.equal(health().verifiedPayloadSha256, null);
assert.equal(E.installElevationGrid(corrupt), false);
assert.equal(health().phase, 'retained');
assert.equal(health().ready, true);
assert.equal(E.installElevationGrid(doc), true);
assert.equal(health().error, null);
console.log('PASS synchronous offline, immutable metadata, retention, recovery');
globalThis.window = {};
let index=0;
const response = d => async () => ({ok:true, json:async () => d});
async function start(fetch, crypto=webcrypto) {
  globalThis.fetch = fetch;
  Object.defineProperty(globalThis,'crypto',{value:crypto,configurable:true});
  return import('../client/js/elevation.js?test='+(++index));
}
async function check(fetch, error, verification=null, crypto=webcrypto) {
  const instance=await start(fetch,crypto);
  for (let t=0;t<200 && instance.elevationHealth().phase==='loading';t++)
    await new Promise(resolve=>setTimeout(resolve,5));
  const state=instance.elevationHealth();
  assert.equal(state.error,error);
  assert.equal(state.ready,!error);
  assert.equal(state.verification,verification);
  assert.equal(!!state.verifiedPayloadSha256, verification==='sha256');
  console.log('PASS simulated load', error || verification);
}
await check(null,'fetch-unavailable');
await check(async()=>{throw Error()},'fetch');
await check(async()=>({ok:false,status:404}),'http.404');
await check(async()=>({ok:true,json:async()=>{throw Error()}}),'json');
await check(response(corrupt),'checksum');
await check(response(doc),null,'sha256');
await check(response(doc),null,'crc32',null);
await check(response(doc),'digest',null,{subtle:{digest(){throw Error()}}});
let fail;
const stale=await start(()=>new Promise((_,reject)=>{fail=reject}));
assert.equal(stale.installElevationGrid(doc),true);
fail(Error());
await new Promise(resolve=>setImmediate(resolve));
assert.equal(stale.elevationHealth().phase,'ready');
console.log('PASS late failure after manual install');
