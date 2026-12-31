// Verify the idle frame against its source, pixel by pixel. No game or services.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createArtRuntime } from '../client/js/art-runtime.js';
import { Sprites } from '../client/js/assets.js';
const {Image,createCanvas} = createRequire(import.meta.url)('@napi-rs/canvas');
const key = 'gen:people_player_skid_down_0';
const {url} = Sprites.snapshot({all:true}).assets.find(item=>item.keys.includes(key));
const png = readFileSync(new URL('../client/'+url,import.meta.url));
let reads=0;
globalThis.document={createElement(tag){
  assert.equal(tag,'canvas');
  reads++;
  return createCanvas(1,1);
}};
const art=createArtRuntime([{key,url}],{
  imageFactory:()=>new class extends Image { set src(value){ super.src=png; } }()
});
const image=await art.acquire(url);
const ctx=createCanvas(96,128).getContext('2d');
ctx.drawImage(image,0,0);
const sample=()=>ctx.getImageData(0,0,96,128).data;
const source=sample();
ctx.clearRect(0,0,96,128);
assert.ok(art.draw(ctx,key,0,0,96,128));
const masked=sample();
let clear=0;
for (let i=0;i<source.length;i+=4) {
  if (source[i]===63 && source[i+1]===58 && source[i+2]===77 && source[i+3]===255) {
    assert.equal(masked[i+3],0);
    clear++;
  } else assert.deepEqual(masked.subarray(i,i+4),source.subarray(i,i+4));
}
assert.equal(clear,6192);
assert.ok(art.draw(ctx,key,0,0,48,64));
assert.equal(reads,1);
ctx.fillStyle='#ffffff';
ctx.fillRect(0,0,1,1);
assert.equal(sample()[3],255,'mask must not leak to other objects');
console.log('PASS idle frame, 6192 matte pixels removed, 6096 figure pixels preserved, one readback and clip restored');
