// Offline Node 22+. Real V1.update, V1.draw and AudioSFX. Stub the DOM,
// image decoding and audio sink. Check source PNG headers and emitted WAV.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const noop = () => {};
const element = {
  addEventListener: noop, removeEventListener: noop, style: {}, classList: { add: noop, remove:noop },
  getBoundingClientRect: () => ({ left:0, top:0, width:960, height:540 }),
};
const canvas = { ...element, id:'game', width:960, height:540 };
globalThis.window = element;
globalThis.document = {
  ...element, getElementById: id => id === 'game' ? canvas : null, querySelectorAll: () => [],
  querySelector: () => null, createElement: () => ({ ...element, getContext: () => null }),
};
globalThis.fetch = async url => {
  const name = String(url).split('/').at(-1);
  if (!['merch-block.json','sros.json'].includes(name)) return new Response('{}', { status:404 });
  return new Response(readFileSync(new URL('../client/data/' + name, import.meta.url)));
};
const plays = [];
globalThis.Audio = class {
  constructor(src) { this.src = src; this.paused = true; }
  async play() { plays.push(this); }
  pause() {}
};
const png = /\/(prop_puddle|fx_splash|fx_splash_1)\.png$/;
globalThis.Image = class {
  set src(url) {
    const id = png.exec(url)?.[1];
    if (!id) return this.onerror?.();
    const bytes = readFileSync(new URL('../client/' + url, import.meta.url));
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG');
    this.naturalWidth = bytes.readUInt32BE(16);
    this.naturalHeight = bytes.readUInt32BE(20);
    this.id = id;
    this.onload();
  }
};
const { V1 } = await import('../client/js/v1.js');
const { Player } = await import('../client/js/player.js');
const { AudioSFX } = await import('../client/js/audio.js');
const { Sprites } = await import('../client/js/assets.js');
const game = { state: 'play', paused:false };
V1.init(game);
const { state, puddles:[p] } = V1.getDebugState();
const camera = { x:p.x - 480, y:p.y - 270, width:960, height:540 };
const blits = [], ellipses = [], droplets = [];
let fail = false;
const ctx = new Proxy({
  canvas, globalAlpha: 1, isContextLost: () => false,
  getTransform: () => ({ a:1, b:0, c:0, d:1, e:-camera.x, f:-camera.y }),
  drawImage(image, ...args) {
    if (fail) throw Error('fixture: unavailable artwork');
    blits.push([image.id, ...args]);
  },
  measureText: () => ({width:20}),
  ellipse(x,y,rx,ry) { if (x===p.x && y===p.y) ellipses.push([rx,ry]); },
  fillRect(x,y,w,h) { if (w===3 && h===4) droplets.push([x,y]); },
}, {get: (t,k) => t[k] ?? noop});
const draw = () => V1.draw(ctx, camera);
const step = (dt = 1/60) => V1.update(dt, game);
const sounds = () => plays.filter(a => a.src.startsWith('data:audio/wav;base64,'));
const row = name => Sprites.snapshot().assets.find(a => a.keys.includes('gen:' + name));
Player.x = p.x + 20;
Player.y = p.y;
Player.stats.health = 100;
assert.equal(AudioSFX.play('splash'),false);
AudioSFX.unlock();
AudioSFX.setVolume(0.25);
step();
draw();
assert.equal(state.hazardCooldown, 0);
assert.equal(Player.stats.health, 100);
assert.equal(sounds().length, 0);
assert.equal(row('fx_splash').draws, 0);
assert.deepEqual(blits[0], ['prop_puddle',4,40,48,20,p.x-22,p.y-10,44,20]);
Player.x = p.x + 19;
step();
assert.equal(Player.stats.health,96);
assert.equal(state.hazardCooldown,8);
assert.equal(state.slow,3);
assert.equal(sounds().length,1);
assert.equal(plays.filter(a => a.src.endsWith('/warning.wav')).length,1);
assert.equal(sounds()[0].volume,0.13);
assert.equal(sounds()[0].muted,false);
draw();
draw();
assert.ok(row('fx_splash').gameDraws >= 2);
assert.equal(row('fx_splash_1').draws,0);
fail=true;
draw();
assert.ok(ellipses.some(([w,h])=>w===22 && h===10));
assert.ok(droplets.some(([x,y])=>x===p.x-17 && y===p.y-9));
fail=false;
step(0.22);
draw();
assert.ok(row('fx_splash_1').gameDraws > 0);
const effectDraws = () => row('fx_splash').draws + row('fx_splash_1').draws;
const count = effectDraws();
step(0.25);
draw();
assert.equal(effectDraws(),count);
assert.equal(Player.stats.health,96);
assert.equal(sounds().length,1);
console.log('PASS radius boundary, accepted damage, slowdown, cooldown and two splash frames, fallback and expiry');
const pcm = Buffer.from(sounds()[0].src.split(',')[1],'base64');
assert.equal(pcm.toString('ascii',0,4),'RIFF');
assert.equal(pcm.readUInt32LE(4),pcm.length-8);
assert.equal(pcm.readUInt32LE(24),22050);
assert.equal(pcm.readUInt16LE(22),1);
assert.equal(pcm.readUInt16LE(34),16);
assert.equal(pcm.readUInt32LE(40),2*Math.round(0.315*22050));
assert.equal(pcm.readInt16LE(44),0);
assert.equal(pcm.readInt16LE(pcm.length-2),0);
let peak = 0;
for (let i=44;i<pcm.length;i+=2) peak=Math.max(peak,Math.abs(pcm.readInt16LE(i)));
assert.ok(peak>500 && peak<32767);
console.log(JSON.stringify({clip:'splash',bytes:pcm.length,peak,sha256:createHash('sha256').update(pcm).digest('hex')}));
for (const control of ['mute','zero','audible']) {
  if (control === 'mute') AudioSFX.toggleMute();
  if (control === 'zero') { AudioSFX.toggleMute(); AudioSFX.setVolume(0); }
  if (control === 'audible') AudioSFX.setVolume(0.5);
  state.hazardCooldown = 0;
  step();
  assert.equal(sounds().length,control === 'audible' ? 2 : 1);
}
assert.equal(Player.stats.health,84);
assert.equal(sounds()[1].volume,0.26);
console.log('PASS one splash per accepted hit, gesture, mute, zero and restored gain');
