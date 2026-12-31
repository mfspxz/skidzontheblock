// Machine 001 uses the game cabinet sprite for the start screen and the in-world machine.
// Retain the archived close-up dimensions for callers that reference that asset.
// This is a SHELL surface, like the account panel: it lives in
// index.html's DOM, not the canvas, because it stands in front
// of the game before the loop's own menu ever runs (a fresh
// boot goes straight to 'play'; the canvas title menu only
// follows death/win). It shows once per page load, dismisses
// on the ACTION gestures (tap/click, Enter, Space, E), and
// never returns — death and win keep their own screens.
//
// Honesty rules, same as everywhere else in this tree: if the
// art fails to load, the screen says so and still lets the
// player through — a missing picture never locks the door.

export const START_SCREEN_DIALS = Object.freeze({
  closeupUrl: 'assets/machine-001/closeup-play-screen.jpg',
  spriteUrl: 'assets/machine-001/sprite.jpg',
  // The close-up's own measured frame (Zack-supplied asset,
  // sha256 deabede7…): the layout math keys off these, and the
  // test pins them against the file on disk.
  closeupWidth: 945,
  closeupHeight: 1659,
  spriteWidth: 1024,
  spriteHeight: 1536,
  loadTimeoutMs: 5000,
});

export const MACHINE_SPRITE = Object.freeze({
  url: START_SCREEN_DIALS.spriteUrl,
  width: START_SCREEN_DIALS.spriteWidth,
  height: START_SCREEN_DIALS.spriteHeight,
});

// Contain-fit: the whole picture, as itself, inside the box —
// the largest rect of the art's own aspect that fits, centred.
// Pure; the test pins the portrait-in-landscape case (the art
// is 945x1659 portrait, the shell is landscape: height binds).
export function containRect(imgW, imgH, boxW, boxH) {
  const scale = Math.min(boxW / imgW, boxH / imgH);
  const w = Math.floor(imgW * scale);
  const h = Math.floor(imgH * scale);
  return { x: Math.floor((boxW - w) / 2), y: Math.floor((boxH - h) / 2), w, h, scale };
}

const DISMISS_KEYS = new Set(['Enter', ' ', 'Spacebar', 'e', 'E']);

// The screen's state machine, DOM-free so the test can drive
// it: 'showing' -> 'dismissed' (exactly once; later gestures
// are no-ops). A failed art load flips `artOk` false and the
// surface renders its labelled fallback — dismissal still works.
export function createStartScreen({ onDismiss } = {}) {
  let state = 'showing';
  let artOk = null; // null = not settled yet
  return {
    get state() { return state; },
    get artOk() { return artOk; },
    artLoaded() { artOk = true; },
    artFailed() { artOk = false; },
    dismiss(cause) {
      if (state !== 'showing') return false;
      state = 'dismissed';
      if (onDismiss) onDismiss(cause);
      return true;
    },
    dismissKey(key) {
      return DISMISS_KEYS.has(key) ? this.dismiss(`key:${key}`) : false;
    },
  };
}

// Load one image with the tree's standing cap (assets.js uses
// the same 5 s idiom); resolves null on error/timeout/headless.
export function loadArt(url, timeoutMs = START_SCREEN_DIALS.loadTimeoutMs) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') { resolve(null); return; }
    const image = new Image();
    let settled = false;
    const done = (value) => { if (!settled) { settled = true; resolve(value); } };
    const timer = setTimeout(() => done(null), timeoutMs);
    image.onload = () => { clearTimeout(timer); done(image); };
    image.onerror = () => { clearTimeout(timer); done(null); };
    image.src = url;
  });
}

// Mount the screen into the shell. `root` is the #start-screen
// section from index.html; returns the state machine (or null
// when there is no DOM — headless callers get the pure parts).
const mountedScreens = new WeakMap();
export function mountStartScreen(root) {
  if (!root || typeof document === 'undefined') return null;
  if (mountedScreens.has(root)) return mountedScreens.get(root);
  const img = root.querySelector('img.start-art');
  const note = root.querySelector('.start-note');
  const screen = createStartScreen({
    onDismiss() {
      root.hidden = true;
      root.setAttribute('aria-hidden', 'true');
      window.removeEventListener('keydown', onKey, true);
      root.removeEventListener('click', onPointer);
      if (window.skidzPaint) window.skidzPaint.dismiss();
    },
  });
  const onKey = (ev) => { if (screen.dismissKey(ev.key)) { ev.preventDefault(); ev.stopPropagation?.(); } };
  window.addEventListener('keydown', onKey, true);
  const onPointer = () => screen.dismiss('pointer');
  root.addEventListener('click', onPointer);
  mountedScreens.set(root, screen);
  if (window.skidzPaint) window.skidzPaint.arm();
  if (img) {
    loadArt(START_SCREEN_DIALS.spriteUrl).then((loaded) => {
      if (loaded) {
        screen.artLoaded();
        if (img.getAttribute('src') !== START_SCREEN_DIALS.spriteUrl) {
          img.src = START_SCREEN_DIALS.spriteUrl;
        }
      } else {
        screen.artFailed();
        root.classList.add('art-missing');
        if (note) note.textContent = 'THE CABINET ART DID NOT LOAD — THE BLOCK IS STILL IN THERE. PRESS ACTION.';
      }
    });
  }
  return screen;
}

// Boot entry: index.html loads this module after main.js. The
// overlay is already in the DOM (visible by default — the game
// starts ON it); mounting only wires dismissal + the art check.
if (typeof document !== 'undefined') {
  const root = document.getElementById('start-screen');
  if (root) mountStartScreen(root);
}
