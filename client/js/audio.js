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

// --- player audio prefs (Closure Lane F, Unit 5) --------------
// Mute used to be a module variable that forgot itself on
// reload, and there was no volume at all (audit §2.3). Both
// now persist in the browser's own storage, and every level
// below is a base level times the player's volume scalar.
const PREFS_KEY = 'skidz.audio.v1';
const BASE_LEVELS = { music: 0.24, duck: 0.1, sfx: 0.52, warning: 0.38, voice: 0.82 };
let volume = 1;
try {
  const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(PREFS_KEY) : null;
  const prefs = raw ? JSON.parse(raw) : null;
  if (prefs && typeof prefs === 'object') {
    muted = prefs.muted === true;
    if (Number.isFinite(prefs.volume)) volume = Math.max(0, Math.min(1, prefs.volume));
  }
} catch { /* storage refused: session-only prefs, the game still sounds */ }

function persistPrefs() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ muted, volume }));
    }
  } catch { /* same refusal rule: never let a prefs write break sound */ }
}

function setVolume(value) {
  if (!Number.isFinite(value)) return volume;
  volume = Math.max(0, Math.min(1, value));
  if (music) music.volume = BASE_LEVELS.music * volume;
  if (voice) voice.volume = BASE_LEVELS.voice * volume;
  persistPrefs();
  return volume;
}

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
  music.volume = BASE_LEVELS.music * volume;
  music.muted = muted;
  music.play().catch(() => { failed = true; });
  return true;
}

function play(id) {
  if (!SFX[id] || !unlocked) return false;
  const sound = new Audio(ROOT + SFX[id]);
  sound.volume = (id === 'warning' ? BASE_LEVELS.warning : BASE_LEVELS.sfx) * volume;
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
  voice.volume = BASE_LEVELS.voice * volume;
  voice.muted = muted;
  voice.preservesPitch = false;
  voice.playbackRate = Math.max(0.7, Math.min(1.35, Number(pitch) || 1));
  if (music) music.volume = BASE_LEVELS.duck * volume;
  voice.addEventListener('ended', () => {
    if (music) music.volume = BASE_LEVELS.music * volume;
  }, { once: true });
  voice.play().catch(() => { failed = true; });
  return true;
}

function toggleMute() {
  unlocked = true;
  muted = !muted;
  persistPrefs();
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
    volume,
    failed,
    music: musicId,
    musicPlaying: Boolean(music && !music.paused),
    voicePlaying: Boolean(voice && !voice.paused),
  };
}

window.addEventListener('keydown', unlock, { passive: true });
window.addEventListener('pointerdown', unlock, { passive: true });

export const AudioSFX = {
  unlock, playMusic, play, playVoice, toggleMute, status,
  setVolume, getVolume: () => volume, isMuted: () => muted,
};
