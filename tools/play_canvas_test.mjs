// CPU raster integration. Run from a checkout with Node 22+ and @napi-rs/canvas installed.
// Provides the DOM surface only. Real client entry, game loop, assets, canvas, input and player.
// No external requests. This does not exercise a browser compositor, worker, speaker or server.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const {createCanvas, Image: NativeImage} = require('@napi-rs/canvas');
const root = fileURLToPath(new URL('../client/', import.meta.url));
const out = process.argv[2];
if (out) fs.mkdirSync(out, {recursive: true});
const files = new Set(), missing = new Set(), draws = new Map(), images = new WeakMap();
const sha = data => createHash('sha256').update(data).digest('hex');
function local(url) {
  const u = new URL(url, location.href);
  if (u.protocol === 'file:') { const rel = path.relative(root,fileURLToPath(u)); if (rel.startsWith('..')) return null; return local(rel); }
  if (u.origin !== location.origin) return null;
  const rel = decodeURIComponent(u.pathname.slice(1));
  const p = path.resolve(root, rel);
  if (!p.startsWith(root) || !fs.existsSync(p) || !fs.statSync(p).isFile()) return null;
  return {rel, p};
}
function target(obj) {
  const handlers = new Map();
  obj.addEventListener = (event, cb) => {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event).add(cb);
  };
  obj.removeEventListener = (event, cb) => handlers.get(event)?.delete(cb);
  obj.dispatchEvent = ev => {
    for (const h of [...(handlers.get(ev.type) || [])]) h.call(obj, ev);
  };
  return obj;
}
function el(id = '') {
  const cls = new Set();
  const attrs = {};
  return target({id, style:{}, hidden:false, dataset:{}, children:[], textContent:'', innerHTML:'',
    classList:{add:c=>cls.add(c), remove:c=>cls.delete(c), toggle:c=>cls.has(c)?cls.delete(c):cls.add(c), contains:c=>cls.has(c)},
    appendChild(){}, remove(){}, focus(){}, setPointerCapture(){}, querySelector:()=>el(), querySelectorAll:()=>[],
    getBoundingClientRect:()=>({left:0, top:0, width:100, height:100}),
    setAttribute:(k,v)=>attrs[k]=v, getAttribute:k=>attrs[k]??null});
}
function surface(id) {
  const cv = Object.assign(createCanvas(960,540), el(id));
  cv.getBoundingClientRect = () => ({left:0,top:0,width:cv.width,height:cv.height});
  const ctx = cv.getContext('2d'), paint = ctx.drawImage.bind(ctx);
  ctx.drawImage = (img,...args) => {
    const result = paint(img,...args);
    const url = images.get(img);
    if (id === 'game' && url) draws.set(url,(draws.get(url)||0)+1);
    return result;
  };
  return cv;
}
const canvas = surface('game'), nodes = new Map([['game',canvas]]);
const node = id => { if (!nodes.has(id)) nodes.set(id,el(id)); return nodes.get(id); };
node('boot-failure').hidden = true;
globalThis.document = target({getElementById:node, body:el(), documentElement:el(), hidden:false,
  querySelector:()=>el(), querySelectorAll:()=>[], createElement:tag=>tag === 'canvas' ? surface('offscreen') : el()});
// Do not open a real zone/presence socket in this offline test.
globalThis.WebSocket = undefined;
globalThis.window = target(globalThis);
globalThis.location = new URL('http://localhost/');
const raf = [], storage = new Map();
globalThis.requestAnimationFrame = cb => raf.push(cb);
globalThis.cancelAnimationFrame = () => {};
globalThis.localStorage = {getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'SkidZ raster fixture',maxTouchPoints:0},configurable:true});
globalThis.fetch = async url => {
  const f = local(url);
  if (!f) return new Response('{}',{status:404});
  return new Response(fs.readFileSync(f.p),{headers:{'Content-Type':f.rel.endsWith('.json')?'application/json':'application/octet-stream'}});
};
globalThis.Image = class extends NativeImage {
  get src(){ return images.get(this); }
  set src(url) {
    const f = local(url);
    if (!f) {missing.add(url); queueMicrotask(()=>this.onerror?.(new Error('image unavailable')));return;}
    files.add(f.rel); images.set(this,f.rel);
    super.src = fs.readFileSync(f.p);
  }
};
const faults = [], frames = [], audio = [];
// Capture the game's sound requests and bind each URL to its checkout bytes.
// Playback is intentionally silent.
globalThis.Audio = class {
  constructor(src){this.src=src;this.paused=true;this.volume=1;}
  pause(){this.paused=true;}
  play(){
    const wav = /^data:audio\/wav;base64,([a-zA-Z0-9+/=]+)$/.exec(this.src);
    const f = wav ? null : local(this.src);
    const bytes = wav ? Buffer.from(wav[1], 'base64') : f ? fs.readFileSync(f.p) : null;
    audio.push({path:wav?'generated.wav':f?.rel??null,sha256:bytes?sha(bytes):null,volume:this.volume,muted:this.muted});
    this.paused=false;
    return Promise.resolve();
  }
};
const logError = console.error.bind(console);
// Node's own startup warnings arrive through console.error and are not frame
// faults; an untyped package.json (what `npm install` writes) otherwise makes
// this harness fail itself before the game runs.
const external = /^\((node|npm):?\d*\)/;
console.error = (...args) => { const m = String(args[0]); if (external.test(m)) return logError(...args); if (faults.length < 3) logError(...args); faults.push(m); };
const key = (type,code) => window.dispatchEvent({type,key:code,code,target:document.body,preventDefault(){},stopPropagation(){}});
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const watch = html.split('<script id="skidz-paint-watch">')[1]?.split('</script>')[0];
if (watch) vm.runInThisContext(watch);
export async function runRaster() {
  await import('../client/js/main.js');
  await import('../client/js/start-screen.js');
  const {Sprites} = await import('../client/js/assets.js');
  await Sprites.load();
  const game = window.__eastVanGame;
  const {V1} = await import('../client/js/v1.js');
  const progress = () => {
    const s = V1.getDebugState().state;
    return {mission:s.mission,soup:s.inventory.soup,speaker:s.dialogue?.speaker??null};
  };
  let i = 0;
  async function step(n) {
    for (let count=0;count<n;count++) {
      const work = raf.splice(0);
      assert.ok(work.length,'game loop stopped');
      for (const cb of work) cb(i*50);
      i++;
      if (faults.length) throw new Error('frame fault');
      await new Promise(resolve=>setImmediate(resolve));
    }
  }
  function snap(name) {
    const png = canvas.toBuffer('image/png');
    if (out) fs.writeFileSync(path.join(out,name+'.png'),png);
    const {x,y} = game.player;
    frames.push({name,...progress(),frame:i,state:game.state,x,y,sha256:sha(png),...document.body.dataset});
  }
  await step(2);
  const cover = node('start-screen');
  cover.dispatchEvent({type:'click',target:cover});
  if (!cover.hidden) cover.dispatchEvent({type:'pointerdown',target:cover});
  assert.ok(cover.hidden);
  await step(7);
  snap('entered');
  // Read the finished frame. A successful draw call alone used to miss
  // the facade overpainting the entire left half of the idle player's cap.
  const idle = Sprites.snapshot().assets.find(a => a.keys.includes('player_down_0'));
  assert.ok(idle?.lastGameDraw, 'missing initial runner');
  const [left,top,right,bottom] = idle.lastGameDraw.box;
  const center = Math.round((left+right)/2);
  // Check both sides of the EV jacket after the final depth pass.
  const mid = Math.floor(top + (bottom - top) * 0.35);
  const cap = canvas.getContext('2d').getImageData(center-13, mid, 26, 16).data;
  const pixels = [0,0];
  for (let i=0;i<cap.length;i+=4) {
    const r=cap[i], g=cap[i+1], b=cap[i+2];
    if (r>146 && r>1.7*g && b>g+22) pixels[(i/4)%26<13?0:1]++;
  }
  frames[0].jacket = {center,top:Math.floor(top),pinkPixels:pixels};
  assert.ok(pixels.every(n=>n>=15), 'idle jacket obscured in final image: '+pixels);

  for (const code of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']) {
    key('keydown',code); await step(7); key('keyup',code); await step(2); snap(code);
  }
  // Several characters share this corner. Walk up to Mira using only
  // keyboard input. Never warp the player or call a mission method.
  const target = V1.getDebugState().npcs.find(n=>n.id==='mira');
  assert.ok(target);
  // At 32px the street interaction can still resolve to Vic. Walk closer.
  const miraDistance = () => Math.hypot(target.x-game.player.x,target.y-game.player.y);
  for (let n=0;n<32 && miraDistance()>8;n++) {
    const dx=target.x-game.player.x, dy=target.y-game.player.y;
    const code=Math.abs(dx)>Math.abs(dy) ? (dx>0?'ArrowRight':'ArrowLeft') : (dy>0?'ArrowDown':'ArrowUp');
    key('keydown',code); await step(1); key('keyup',code);
  }
  console.log('Mira distance', miraDistance());
  assert.ok(miraDistance()<=8, 'could not reach Mira using the arrow keys');
  key('keydown','KeyE'); await step(1); key('keyup','KeyE'); await step(3); snap('interact');
  assert.equal(frames[0].mission,'start');
  assert.equal(frames[0].soup,0);
  assert.deepEqual(progress(), {mission:'deliver_soup',soup:1,speaker:'MIRA'});
  const mira = audio.find(a => a.path==='assets/audio/voice/the_twenty_dollar_emergency_011.wav');
  assert.ok(mira && !mira.muted && mira.volume>0 && mira.sha256,'Mira voice request missing');
  assert.ok(frames.every(f=>f.state==='play'));
  assert.ok(frames.some(f=>Math.hypot(f.x-frames[0].x,f.y-frames[0].y)>8),'no player movement');
  assert.equal(new Set(frames.map(f=>f.sha256)).size,frames.length);
  assert.ok(watch && frames.every(f=>f.gameReady==='true'&&parseInt(f.worldPixels,10)>=648&&parseInt(f.outputPixels,10)>=648));
  const art = window.SkidzArt?.snapshot({all:true});
  const report = {engine:'Node + @napi-rs/canvas',node:process.version,version:require('@napi-rs/canvas/package.json').version,
    scope:'DOM stand-ins, no service worker, service, audio device or browser compositor',ticks:i,frames,faults,audio,
    attemptedImages:files.size,missing:[...missing],directDraws:Object.fromEntries(draws),art};
  if (out) fs.writeFileSync(path.join(out,'raster.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({...report,art:art?.summary,directDraws:draws.size,missing:missing.size},null,2));
  const hit = audio.filter(a=>a.path==='generated.wav' && !a.muted && a.volume>0);
  assert.equal(hit.length,1,'expected one puddle sound request');
  assert.equal(hit[0].sha256, '6dd4f898379d65fe1c7b9c757c29ab5e7cb28f6c32d78ed7c30f075849089129');
  for (const name of ['prop_puddle','fx_splash','fx_splash_1','roof_roof_surface']) {
    assert.ok(art.assets.some(a=>a.keys.includes('gen:'+name) && a.gameDraws>0),'missing scene art: '+name);
  }
  assert.equal(art.summary.failed,0);
  assert.equal(art.summary.drawErrors,0);
  assert.ok(art?.summary.gameDrawn > 0);
  assert.ok(art.assets.some(a=>a.gameDraws > 0 && a.keys.some(k=>/^player_(down|left|right|up)_[01]$/.test(k))),'no player PNG on screen');
  assert.ok(draws.size > 0,'no source images reached the canvas');
  return i;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runRaster().then(()=>process.exit(0)).catch(e=>{logError(e);process.exit(1);});
}
