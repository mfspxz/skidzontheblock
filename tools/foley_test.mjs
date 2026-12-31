// Node 22+ test. Real map, spray, player, transit and AudioSFX modules.
// Only the browser, audio sink and fixture vehicle positions are simulated.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const target = () => {
  const events = new Map();
  return {
    addEventListener(name, fn) {
      if (!events.has(name)) events.set(name, []);
      events.get(name).push(fn);
    },
    send(name, args = {}) {
      for (const fn of events.get(name) || []) fn(args);
    },
  };
};
const canvas = {
  ...target(), width:960, height:540,
  getBoundingClientRect: () => ({ left:0, top:0, width:960, height:540 }),
};
globalThis.window = target();
globalThis.document = {
  ...target(), getElementById: id => id === 'game' ? canvas : null,
  querySelectorAll: () => [],
};
globalThis.fetch = undefined;
let prefs = null;
globalThis.localStorage = {getItem: () => prefs, setItem(key, val) { prefs = val; }};
const plays = [];
globalThis.Audio = class {
  constructor(source) {
    assert.match(source, /^data:audio\/wav;base64,/);
    this.pcm = Buffer.from(source.split(',')[1],'base64');
    this.paused = true;
  }
  async play() { this.paused = false; plays.push(this); }
};
const { AudioSFX } = await import('../client/js/audio.js');
const { Map: City } = await import('../client/js/map.js');
const { Spray } = await import('../client/js/v1-spray.js');
const { Player } = await import('../client/js/player.js');
const { beginWait, attachFareGate } = await import('../client/js/transit.js');
assert.equal(AudioSFX.play('spray'), false);
window.send('pointerdown',{target:null});
assert.equal(AudioSFX.status().unlocked, true);
const messages = [];
Spray.init({ notify: text => messages.push(text) });
function press(code) {
  const event = { code, preventDefault() {} };
  window.send('keydown',event);
  Spray.update();
  window.send('keyup',event);
}
const wall = City.buildings.find(b => b.name !== 'DTES building') || City.buildings[0];
[Player.x, Player.y] = wall.points[0];
press('KeyG');
assert.ok(Spray.getDebug().active);
canvas.send('pointerdown', {clientX:10,clientY:10});
assert.equal(plays.length,0);
for (let x = 440; x < 535; x++) {
  canvas.send('pointermove', {clientX:x,clientY:260});
  Spray.update();
}
assert.equal(plays.length,1);
assert.ok(Spray.getDebug().active.points.length > 1);
window.send('pointercancel', {pointerId:1});
const n = Spray.getDebug().active.points.length;
canvas.send('pointermove', {clientX:570,clientY:240});
assert.equal(Spray.getDebug().active.points.length,n);
press('KeyC');
assert.equal(plays.length,2);
const texts = [];
const translations = [];
const noOp = () => {};
const ctx = {
  canvas, save:noOp, restore:noOp, strokeRect:noOp, fillRect:noOp,
  beginPath:noOp, rect:noOp, arc:noOp, clip:noOp, moveTo:noOp, lineTo:noOp,
  stroke:noOp, fill:noOp, closePath:noOp,
  translate:(x,y) => translations.push([x,y]), fillText:text => texts.push(text),
};
Spray.drawOverlay(ctx);
assert.ok(texts.includes('CYAN'));
press('Enter');
assert.equal(Spray.getDebug().active,null);
Spray.drawWorld(ctx,{x:250,y:300});
assert.deepEqual(translations,[[-250,-300]]);
assert.equal(Spray.getDebug().strokes.size,1);
console.log('PASS real map wall, accepted drag, cancel, colour name, world transform');
AudioSFX.setVolume(0.25);
assert.equal(plays[0].volume,0.13);
AudioSFX.toggleMute();
assert.ok(plays.every(sound=>sound.muted));
press('KeyG');
press('KeyC');
assert.equal(plays.length,2);
assert.equal(Spray.getDebug().active.colorIndex,1);
assert.equal(Spray.handleEscape(),true);
assert.equal(Spray.getDebug().strokes.size,1);
assert.deepEqual(JSON.parse(prefs),{muted:true,volume:0.25});
AudioSFX.toggleMute();
AudioSFX.setVolume(0);
assert.equal(AudioSFX.play('refused'),false);
AudioSFX.setVolume(0.25);
console.log('PASS gesture, mute, persisted gain, zero volume and silent colour change');
const [origin, destination] = City.busStops;
const state = City.transit;
state.lastAttemptAt = Date.now();
state.timetableLoadAttempted = true;
state.mode = 'live'; // in-memory fixture through interpolation, no provider
const bus = { id:'fixture', routeId:'14', kind:'bus', x:origin.x, y:origin.y, ts:null, speed:0 };
state.vehicles.set(bus.id,bus);
const step = () => City.updateBuses(1/60).map(e=>e.type);
beginWait(state.boarding,origin);
attachFareGate(state.boarding,()=>({ok:true}));
assert.deepEqual(step(),['fare-paid','boarded']);
assert.equal(plays.length,3);
assert.deepEqual(step(),[]);
assert.equal(plays.length,3);
Object.assign(bus, {x:destination.x,y:destination.y});
assert.deepEqual(step(),['alighted']);
assert.equal(plays.length,4);
beginWait(state.boarding,destination);
attachFareGate(state.boarding,()=>({ok:false}));
assert.deepEqual(step(),['fare-refused']);
assert.deepEqual(step(),[]);
assert.equal(plays.length,5);
console.log('PASS paid boarding, dwell, alight and decline with one cue per transition');
const unique = new Set();
for (const {pcm} of plays) {
  assert.equal(pcm.toString('ascii',0,4),'RIFF');
  assert.equal(pcm.readUInt32LE(4),pcm.length-8);
  assert.equal(pcm.toString('ascii',8,16),'WAVEfmt ');
  assert.equal(pcm.readUInt16LE(20),1);
  assert.equal(pcm.readUInt16LE(22),1);
  assert.equal(pcm.readUInt32LE(24),22050);
  assert.equal(pcm.readUInt16LE(34),16);
  assert.equal(pcm.readUInt32LE(40),pcm.length-44);
  assert.equal(pcm.readInt16LE(44),0);
  assert.equal(pcm.readInt16LE(pcm.length-2),0);
  let peak = 0;
  for (let i=44;i<pcm.length;i+=2) peak=Math.max(peak,Math.abs(pcm.readInt16LE(i)));
  assert.ok(peak>500 && peak<32767);
  unique.add(createHash('sha256').update(pcm).digest('hex'));
}
assert.equal(unique.size,5);
console.log('PASS five distinct PCM clips with nonzero signal, bounded peaks and zero endpoints');
