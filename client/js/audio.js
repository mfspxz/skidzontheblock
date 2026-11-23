const ROOT = 'assets/audio/';
const MUSIC = {
  title: 'soundtrack/title.wav',
  explore: 'soundtrack/explore.wav',
  night: 'soundtrack/night.wav',
  chase: 'soundtrack/chase.wav',
};
const SFX = {
  cash: 'soundtrack/cash.wav',
  success: 'soundtrack/success.wav',
  warning: 'soundtrack/warning.wav',
  click: 'soundtrack/click.wav',
};

let unlocked = false;
let muted = false;
let music = null;
let voice = null;
let musicId = 'explore';
let failed = false;

function unlock() {
  if (unlocked) return;
  unlocked = true;
  playMusic(musicId);
}

function playMusic(id) {
  if (!MUSIC[id]) return false;
  musicId = id;
  if (!unlocked) return false;
  if (music) {
    music.pause();
    music.src = '';
  }
  music = new Audio(ROOT + MUSIC[id]);
  music.loop = true;
  music.volume = 0.24;
  music.muted = muted;
  music.play().catch(() => { failed = true; });
  return true;
}

function play(id) {
  if (!SFX[id] || !unlocked) return false;
  const sound = new Audio(ROOT + SFX[id]);
  sound.volume = id === 'warning' ? 0.38 : 0.52;
  sound.muted = muted;
  sound.play().catch(() => { failed = true; });
  return true;
}

function playVoice(path, pitch = 1) {
  if (!unlocked || !path) return false;
  if (voice) {
    voice.pause();
    voice.src = '';
  }
  voice = new Audio(ROOT + path);
  voice.volume = 0.82;
  voice.muted = muted;
  voice.preservesPitch = false;
  voice.playbackRate = Math.max(0.7, Math.min(1.35, Number(pitch) || 1));
  if (music) music.volume = 0.1;
  voice.addEventListener('ended', () => {
    if (music) music.volume = 0.24;
  }, { once: true });
  voice.play().catch(() => { failed = true; });
  return true;
}

function toggleMute() {
  unlocked = true;
  muted = !muted;
  if (music) {
    music.muted = muted;
    if (!muted && music.paused) music.play().catch(() => {});
  }
  if (voice) voice.muted = muted;
  if (!muted && !music) playMusic(musicId);
  return muted;
}

function status() {
  return {
    unlocked,
    muted,
    failed,
    music: musicId,
    musicPlaying: Boolean(music && !music.paused),
    voicePlaying: Boolean(voice && !voice.paused),
  };
}

window.addEventListener('keydown', unlock, { passive: true });
window.addEventListener('pointerdown', unlock, { passive: true });

export const AudioSFX = { unlock, playMusic, play, playVoice, toggleMute, status };
