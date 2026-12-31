// Exercise actual scene transitions and audio controls with a silent media
// sink. No audio bytes are read, decoded or played.
import assert from 'node:assert/strict';
globalThis.fetch = undefined;
globalThis.window = { addEventListener() {} };
globalThis.document = { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [] };
let prefs = '{"volume":0.5,"muted":true}';
globalThis.localStorage = {
  getItem: key => key === 'skidz.audio.v1' ? prefs : null,
  setItem(key, value) { if (key === 'skidz.audio.v1') prefs = value; },
};
const elements = [];
globalThis.Audio = class {
  constructor(url) {
    assert.equal(url, 'data/secret/secret_ending.wav');
    this.src = url;
    this.starts = 0;
    elements.push(this);
  }
  async play() {
    assert.equal(this.muted, false);
    assert.equal(this.volume, 0.12);
    this.starts++;
  }
  pause() { this.paused = true; }
};
const { AudioSFX } = await import('../client/js/audio.js');
const { Secret } = await import('../client/js/v1-secret.js');
Secret.init();
assert.equal(Secret.knockTwice().entered, false);
assert.equal(AudioSFX.isMuted(), true);
AudioSFX.unlock();
assert.equal(Secret.qaSeed().transition.entered,true);
assert.equal(elements.length,0);
AudioSFX.toggleMute();
assert.equal(elements.length,0);
AudioSFX.setVolume(0);
assert.equal(Secret.qaSeed().transition.entered,true);
assert.equal(elements.length,0);
console.log('PASS muted entry, unmute without new playback, zero gain');
AudioSFX.setVolume(0.5);
assert.equal(Secret.qaSeed().transition.entered,true);
assert.equal(elements.length,1);
const cue = elements[0];
assert.equal(cue.loop,true);
AudioSFX.setVolume(0.25);
assert.equal(cue.volume,0.06);
AudioSFX.toggleMute();
assert.equal(cue.muted,true);
AudioSFX.toggleMute();
assert.equal(cue.muted,false);
assert.equal(cue.starts,1);
assert.equal(elements.length,1);
console.log('PASS scene gain and live mute with no restart');
for (let n=0; n<50 && Secret.getState().phase !== 'choice'; n++) Secret.advance();
assert.equal(Secret.choose('light'),true);
assert.equal(Secret.finishCredits(),true);
assert.equal(cue.paused,true);
assert.equal(cue.src,'');
AudioSFX.setVolume(0.5);
AudioSFX.toggleMute();
assert.equal(cue.volume,0.06);
assert.equal(cue.muted,false);
AudioSFX.toggleMute();
assert.equal(Secret.qaSeed().transition.entered,true);
Secret.reset();
assert.equal(elements[1].paused,true);
assert.equal(elements[1].src,'');
console.log('PASS credits and reset detach the existing scene cue');
