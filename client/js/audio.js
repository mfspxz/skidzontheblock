const ROOT = 'assets/audio/';
// Music channel: REMOVED 2026-11-24 on Zack's order ("FUCK your
// soundtrack") — the four generated loops (title/explore/night/
// chase) and every wire that played them are out of the shipped
// game; the files are archived, not deleted (see
// receipts/SOUNDTRACK-REMOVAL.md). A replacement soundtrack is
// sourced separately through a music MCP and gets its own lane.
// What remains here is SFX and voice, which were never the
// soundtrack. Until new music lands, the game ships silent on
// the music channel by design, not by bug.
const SFX = {
  cash: 'soundtrack/cash.wav',
  success: 'soundtrack/success.wav',
  warning: 'soundtrack/warning.wav',
  click: 'soundtrack/click.wav',
};

// Short, locally generated foley. A single PCM clip per action reuses
// the existing Audio channel, gesture gate and persisted gain controls.
// Nothing here draws from the simulation's random stream.
const FOLEY_MS = { spray: 205, rattle: 122, board: 245, alight: 273, refused: 124, splash: 315 };
const foley = new Map();

function foleyClip(id) {
  const rate = 22050;
  const count = Math.round(rate * FOLEY_MS[id] / 1000);
  const bytes = new Uint8Array(44 + 2 * count);
  const out = new DataView(bytes.buffer);
  const u16 = (i, v) => out.setUint16(i, v, true);
  const u32 = (i, v) => out.setUint32(i, v, true);
  function label(i, s) {
    for (let k = 0; k < s.length; k++) bytes[i + k] = s.charCodeAt(k);
  }
  label(0, 'RIFF'); u32(4, bytes.length - 8); label(8, 'WAVEfmt ');
  u32(16, 16); u16(20, 1); u16(22, 1); u32(24, rate);
  u32(28, rate * 2); u16(32, 2); u16(34, 16);
  label(36, 'data'); u32(40, count * 2);
  let seed = 0x6e482d;
  let low = 0;
  let body = 0;
  for (let i = 0; i < count; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += 0.37 * (noise - low);
    body += 0.069 * (low - body);
    const t = i / rate;
    const snap = (at, fall) => t < at ? 0 : Math.exp(-(t - at) / fall);
    const air = low - body;
    const edge = noise - low;
    let sample;
    if (id === 'spray') {
      sample = 0.65 * body * snap(0, 0.018) + (0.15 * edge + 0.42 * air) * snap(0.009, 0.19);
    } else if (id === 'rattle') {
      sample = (0.4 * edge + 0.35 * air) * (snap(0, 0.011) + 0.8 * snap(0.043, 0.009) + 0.5 * snap(0.079, 0.012));
    } else if (id === 'splash') {
      // Boot displacement, spreading hiss, then scattered water drops.
      // All three are filtered noise, independent of simulation state.
      const drops = snap(0.074, 0.012) + 0.7 * snap(0.119, 0.018)
        + 0.49 * snap(0.187, 0.011) + 0.32 * snap(0.235, 0.015);
      sample = 1.48 * body * snap(0, 0.047)
        + 0.57 * air * (1 - Math.exp(-t / 0.009)) * snap(0, 0.096)
        + (0.46 * air + 0.19 * edge) * drops;
    } else if (id === 'refused') {
      sample = (body + 0.2 * air) * (snap(0, 0.025) + snap(0.061, 0.021));
    } else {
      // Door piston then latch on entry, latch then vent on exit.
      const closing = id === 'board';
      sample = 0.38 * air * snap(closing ? 0 : 0.037, 0.12)
        + 1.65 * body * snap(closing ? 0.158 : 0, 0.035);
    }
    const fade = Math.min(1, i / 35, (count - 1 - i) / 350);
    out.setInt16(44 + 2 * i, 28672 * fade * Math.max(-1, Math.min(1, sample)), true);
  }
  return 'data:audio/wav;base64,' + btoa(String.fromCharCode(...bytes));
}

let unlocked = false;
let muted = false;
let voice = null;
let sceneCue = null;
let failed = false;

// --- player audio prefs (Closure Lane F, Unit 5) --------------
// Mute used to be a module variable that forgot itself on
// reload, and there was no volume at all (audit §2.3). Both
// now persist in the browser's own storage, and every level
// below is a base level times the player's volume scalar.
const PREFS_KEY = 'skidz.audio.v1';
const BASE_LEVELS = { sfx: 0.52, warning: 0.38, voice: 0.82 };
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

// The scene owns its existing media and lifetime. This binding only
// scales its gain and follows mute, without starting or restarting it.
function bindSceneCue(element) {
  sceneCue = element;
  if (sceneCue) {
    sceneCue.volume = 0.24 * volume;
    sceneCue.muted = muted;
  }
}

function setVolume(value) {
  if (!Number.isFinite(value)) return volume;
  volume = Math.max(0, Math.min(1, value));
  if (voice) voice.volume = BASE_LEVELS.voice * volume;
  if (sceneCue) sceneCue.volume = 0.24 * volume;
  for (const sound of foley.values()) sound.volume = BASE_LEVELS.sfx * volume;
  persistPrefs();
  return volume;
}

function unlock() {
  if (unlocked) return;
  unlocked = true;
}

function play(id) {
  if (Object.prototype.hasOwnProperty.call(FOLEY_MS, id)) {
    if (!unlocked || muted || volume === 0 || typeof Audio === 'undefined') return false;
    try {
      let sound = foley.get(id);
      if (!sound) {
        sound = new Audio(foleyClip(id));
        foley.set(id, sound);
      }
      if (!sound.paused && !sound.ended) return false;
      if (sound.currentTime) sound.currentTime = 0;
      sound.volume = BASE_LEVELS.sfx * volume;
      sound.muted = false;
      sound.play().catch(() => { failed = true; });
      return true;
    } catch (_) {
      failed = true;
      return false;
    }
  }
  if (!SFX[id] || !unlocked || typeof Audio === 'undefined') return false;
  const sound = new Audio(ROOT + SFX[id]);
  sound.volume = (id === 'warning' ? BASE_LEVELS.warning : BASE_LEVELS.sfx) * volume;
  sound.muted = muted;
  sound.play().catch(() => { failed = true; });
  return true;
}

function playVoice(path, pitch = 1) {
  if (!unlocked || !path || typeof Audio === 'undefined') return false;
  if (voice) {
    voice.pause();
    voice.src = '';
  }
  voice = new Audio(ROOT + path);
  voice.volume = BASE_LEVELS.voice * volume;
  voice.muted = muted;
  voice.preservesPitch = false;
  voice.playbackRate = Math.max(0.7, Math.min(1.35, Number(pitch) || 1));
  voice.play().catch(() => { failed = true; });
  return true;
}

function toggleMute() {
  unlocked = true;
  muted = !muted;
  persistPrefs();
  if (voice) voice.muted = muted;
  if (sceneCue) sceneCue.muted = muted;
  for (const sound of foley.values()) sound.muted = muted;
  return muted;
}

function status() {
  return {
    unlocked,
    muted,
    volume,
    failed,
    voicePlaying: Boolean(voice && !voice.paused),
  };
}

if (typeof window !== 'undefined' && window.addEventListener) {
  // Capture phase: start-screen.js dismisses on window keydown and stops
  // propagation before the bubble phase, so a bubble listener never fires.
  window.addEventListener('keydown', unlock, { passive: true, capture: true });
  window.addEventListener('pointerdown', unlock, { passive: true });
}

export const AudioSFX = {
  unlock, play, playVoice, toggleMute, status, bindSceneCue,
  setVolume, getVolume: () => volume, isMuted: () => muted,
};
