// Exercise every registered URL in isolation. Never count this as gameplay.
// Use Node 22+ with @napi-rs/canvas. Redirect stdout to keep the per-image evidence.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createArtRuntime } from '../client/js/art-runtime.js';
import { Sprites } from '../client/js/assets.js';
const {Image,createCanvas} = createRequire(import.meta.url)('@napi-rs/canvas');
const sha = b => createHash('sha256').update(b).digest('hex');
const root = new URL('../client/',import.meta.url);
const src = Sprites.snapshot({all:true}).assets;
const rows = [];
for (const item of src) {
  const location = new URL(item.url,root);
  if (!location.href.startsWith(root.href+'assets/')) throw new Error('Unscoped URL');
  const row = {url:item.url};
  try {
    const file = readFileSync(location);
    row.sha256 = sha(file);
    const runtime = createArtRuntime([{key:'subject',url:item.url}],{
      imageFactory:()=>new class extends Image{set src(url){super.src=file;}}()
    });
    const image = await runtime.acquire(item.url);
    if (!image) throw new Error('No image decoded');
    const {naturalWidth:w,naturalHeight:h} = image;
    row.size = [w,h];
    const k = Math.min(1,256/Math.max(w,h));
    const canvas = createCanvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));
    const ctx = canvas.getContext('2d');
    if (!runtime.drawImage(ctx,image,0,0,canvas.width,canvas.height)) throw new Error('Draw rejected');
    const pixels = ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let visible = 0;
    for (let i=3;i<pixels.length;i+=4) if (pixels[i]) visible++;
    Object.assign(row,{sample:[canvas.width,canvas.height],rgbaSHA256:sha(pixels),nontransparent:visible});
    if (!visible) throw new Error('Fully transparent sample');
  } catch(e) { row.failure=String(e.message); }
  rows.push(row);
  if (rows.length%20===0) { await new Promise(r=>setImmediate(r)); globalThis.gc?.(); }
}
const failures=rows.filter(r=>r.failure);
console.log(JSON.stringify({scope:'Isolated CPU draws, no simulation or gameplay',urls:rows.length, failures:failures.length,rows}));
if (!rows.length || failures.length) process.exitCode=1;
