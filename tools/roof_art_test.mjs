// Isolated rendering regression, run with Node 22+ and @napi-rs/canvas.
// Uses the checkout's PNGs, asset registry and both real map passes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Socket } from 'node:net';
const { createCanvas, Image: NativeImage } = createRequire(import.meta.url)('@napi-rs/canvas');
const noNetwork = () => { throw Error('network disabled'); };
Socket.prototype.connect = noNetwork;
globalThis.fetch = noNetwork;
globalThis.WebSocket = class { constructor() { noNetwork(); } };
globalThis.Image = class extends NativeImage {
  set src(url) {
    assert.match(url, /^assets\//);
    super.src = readFileSync(new URL('../client/' + url, import.meta.url));
  }
};
const { Map: city } = await import('../client/js/map.js');
const { Sprites } = await import('../client/js/assets.js');
const { buildingArtKey } = await import('../client/js/building-art.js');
const rows = Sprites.snapshot({all:true}).assets;
const roof = rows.filter(a => a.keys.some(k => k.startsWith('gen:roof_roof_')));
assert.equal(roof.length, 6);
const portrait = city.buildings.find(b => buildingArtKey(b) === 'rickshaw');
assert.ok(portrait);
const face = rows.find(a => a.keys.includes('building:rickshaw'));
const images = new Map();
for (const row of [...roof, face]) {
  const img = await Sprites.acquire(row.url);
  assert.ok(img, row.url);
  images.set(img, row.keys[0].split('_').slice(2).join('_') || 'portrait');
}
const spawn = city.spawnPoints[0];
const view = {x: spawn.x - 600, y: spawn.y - 337.5, width:1200, height:675};
function pass(method, v = view) {
  const ctx = createCanvas(v.width, v.height).getContext('2d');
  const paint = ctx.drawImage.bind(ctx), calls = [];
  ctx.drawImage = (img, x, y, w, h) => {
    if (images.has(img)) {
      const m = ctx.getTransform();
      calls.push([images.get(img), Math.round(x + m.e), Math.round(y + m.f), w, h]);
    }
    paint(img, x, y, w, h);
  };
  city[method](ctx, v);
  assert.equal(ctx.globalAlpha, 1);
  return {calls, pixel:(x,y) => [...ctx.getImageData(x,y,1,1).data]};
}
const ground = pass('drawGround'), cap = pass('drawDepthCaps');
assert.deepEqual(cap.calls, ground.calls, 'cap and ground agree on raised positions');
for (const key of ['surface', 'vent', 'ac_unit']) assert.ok(cap.calls.some(([k])=>k===key),key);
assert.ok(cap.calls.length <= 20, 'spawn draw budget per pass');
const [,x,y,w,h] = cap.calls.find(([k])=>k==='ac_unit');
assert.equal(w, 3 * city.pixelsPerMeter);
assert.deepEqual(ground.pixel(x+30,y+20), cap.pixel(x+30,y+20));
assert.notDeepEqual(cap.pixel(x+30,y+20), cap.pixel(x+40,y+30), 'visible detail within AC');
assert.equal(cap.pixel(605,340)[3], 0, 'no street spill');
const panned = pass('drawDepthCaps',{...view,x:view.x+15,y:view.y+10});
assert.deepEqual(panned.pixel(x+15,y+10), cap.pixel(x+30,y+20), 'world locked');
assert.deepEqual(pass('drawDepthCaps',{...view,x:-5000,y:-5000}).calls, []);
city.zoomBy(0.5);
assert.deepEqual(pass('drawDepthCaps').calls, []);
city.zoomBy(2);
city.buildings.splice(0,city.buildings.length, portrait);
const v = { ...view, x: portrait.bounds.x, y: portrait.bounds.y - portrait.heightPx };
for (const method of ['drawGround','drawDepthCaps']) {
  assert.deepEqual(pass(method,v).calls.map(c=>c[0]), ['portrait'], method);
}
console.log('PASS roof art, real spawn draws per pass', cap.calls.length, 'AC', [x,y,w,h],
  'ground/cap alignment, pixel detail, clipping, camera movement, zoom, culling, portrait priority');
