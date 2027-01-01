// Unifies keyboard and touch input behind the Input contract.

const MOVEMENT_KEYS = {
  KeyW: { x: 0, y: -1 },
  ArrowUp: { x: 0, y: -1 },
  w: { x: 0, y: -1 },
  W: { x: 0, y: -1 },
  KeyS: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: 1 },
  s: { x: 0, y: 1 },
  S: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  a: { x: -1, y: 0 },
  A: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  d: { x: 1, y: 0 },
  D: { x: 1, y: 0 }
};

const ACTION_KEYS = {
  KeyE: 'interact',
  e: 'interact',
  E: 'interact',
  Space: 'action',
  ' ': 'action',
  Spacebar: 'action',
  KeyJ: 'journal',
  j: 'journal',
  J: 'journal',
  KeyM: 'mute',
  m: 'mute',
  M: 'mute',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  Escape: 'pause',
  KeyG: 'spray',
  KeyC: 'color',
  Enter: 'finish',
  // U-045: dialogue option keys — the number row (and the
  // numpad) pick the dialogue box's numbered options. The
  // box's canvas rows register hit targets under the same
  // action names, so a tap and a key are one contract.
  Digit1: 'choice1',
  Digit2: 'choice2',
  Digit3: 'choice3',
  Digit4: 'choice4',
  Numpad1: 'choice1',
  Numpad2: 'choice2',
  Numpad3: 'choice3',
  Numpad4: 'choice4'
};

const ACTION_NAMES = ['interact', 'action', 'journal', 'mute', 'sprint', 'pause', 'spray', 'color', 'finish', 'choice1', 'choice2', 'choice3', 'choice4'];

// Accessibility dials (WO-X04; G3 — config, not buried constants).
// touchTargetMinPx is the single touch-target dial for the whole
// client: ui.js reads it from here for its A11Y_DIALS.
export const INPUT_DIALS = {
  joystickDeadzone: 0.15, // dial: stick travel below this reads as no input
  touchTargetMinPx: 44,   // dial: minimum touch target size, px (WCAG 2.5.8 AA floor)
};

// Pure check (headless-testable): does a rect meet the target dial?
export function meetsTouchTarget(width, height, dials = INPUT_DIALS) {
  return width >= dials.touchTargetMinPx && height >= dials.touchTargetMinPx;
}

// Enforce the dial on live elements: any element whose rect is
// under the minimum gets min-width/min-height styles so the
// browser lays it out at a tappable size. Returns how many
// elements were grown.
export function applyTouchTargets(elements, dials = INPUT_DIALS) {
  let grown = 0;
  for (const el of elements || []) {
    if (!el || typeof el.getBoundingClientRect !== 'function' || !el.style) continue;
    const rect = el.getBoundingClientRect();
    if (meetsTouchTarget(rect.width, rect.height, dials)) continue;
    if (rect.width < dials.touchTargetMinPx) el.style.minWidth = `${dials.touchTargetMinPx}px`;
    if (rect.height < dials.touchTargetMinPx) el.style.minHeight = `${dials.touchTargetMinPx}px`;
    grown += 1;
  }
  return grown;
}
// --- canvas hit targets (WO-X04 follow-through) -------------------
// Canvas-drawn prompts (ui.js) have no DOM node, so their tap
// targets live here: a registry of rects, each grown to the
// touch-target dial on registration and hit-tested on canvas
// pointerdown. Activation feeds the same press pipeline as the
// keyboard and the DOM buttons — one input contract.
const hitTargets = new Map();

// Register (or replace) a canvas hit target. The stored rect is
// the source rect grown symmetrically to at least the dial in
// both dimensions, clamped inside `bounds` when given. Returns
// the stored target, or null for a malformed rect.
export function registerHitTarget({ id, action, x, y, width, height, bounds } = {}) {
  if (!id || ![x, y, width, height].every(Number.isFinite)) return null;
  const min = INPUT_DIALS.touchTargetMinPx;
  const w = Math.max(width, min);
  const h = Math.max(height, min);
  let nx = x - (w - width) / 2;
  let ny = y - (h - height) / 2;
  if (bounds && Number.isFinite(bounds.width) && Number.isFinite(bounds.height)) {
    nx = Math.max(0, Math.min(nx, Math.max(0, bounds.width - w)));
    ny = Math.max(0, Math.min(ny, Math.max(0, bounds.height - h)));
  }
  const target = { id, action: action || null, x: nx, y: ny, width: w, height: h };
  hitTargets.set(id, target);
  return target;
}

export function unregisterHitTarget(id) {
  return hitTargets.delete(id);
}

export function clearHitTargets() {
  hitTargets.clear();
}

export function getHitTargets() {
  return [...hitTargets.values()].map((t) => ({ ...t }));
}

// Topmost (most recently registered) target containing the point.
export function hitTestTargets(x, y) {
  let hit = null;
  for (const t of hitTargets.values()) {
    if (x >= t.x && x <= t.x + t.width && y >= t.y && y <= t.y + t.height) hit = t;
  }
  return hit;
}

// A canvas tap is a press, not a hold: press + release through
// the shared pipeline leaves exactly one pending press for
// isPressed() consumers. Returns the activated target or null.
export function activateHitTarget(x, y) {
  const target = hitTestTargets(x, y);
  if (!target) return null;
  if (target.action && actionSources.has(target.action)) {
    const source = `canvas:${target.id}`;
    pressAction(target.action, source);
    releaseAction(target.action, source);
  }
  return target;
}

// --- client -> canvas coordinate conversion -----------------------
// Hit targets live in the canvas's INTERNAL pixel space (the
// 960x540 the renderer draws in), but pointer events report
// CLIENT (CSS) pixels, and style.css scales the canvas element
// to the viewport — on a phone the element displays at ~390 CSS
// px wide, so a raw client offset is off by the display scale
// (~2.46x) and a tap almost never lands on the row it touched.
// (On a desktop whose window happens to size the element to
// exactly 960 CSS px the two spaces coincide, which is why the
// bug only bites on real phones.) Every client->canvas
// conversion goes through here so the spaces can never drift
// apart again. Pure given a canvas-shaped object; null when the
// element has no layout box yet.
export function canvasPointFromClient(canvas, clientX, clientY) {
  if (!canvas || typeof canvas.getBoundingClientRect !== 'function') return null;
  const rect = canvas.getBoundingClientRect();
  if (!rect || !(rect.width > 0) || !(rect.height > 0)) return null;
  const w = canvas.width || rect.width;
  const h = canvas.height || rect.height;
  return {
    x: (clientX - rect.left) * (w / rect.width),
    y: (clientY - rect.top) * (h / rect.height),
  };
}

// True when the touch control cluster is the player's control
// surface (coarse pointer / touch present) — the prompt lines
// read this to teach the controls the player actually has
// instead of keyboard keys they don't.
export function touchControlsLikely() {
  try {
    if (typeof window === 'undefined') return false;
    if (typeof window.matchMedia === 'function'
      && window.matchMedia('(pointer: coarse)').matches) return true;
    return 'ontouchstart' in window;
  } catch {
    return false;
  }
}

// Capability gate for the touch cluster (style.css reads this
// class). The media query alone is not enough: a touch device
// whose browser reports a fine pointer, and a desktop whose
// window is merely narrow, need the opposite of what a width
// test gives them. One truth source — the same reading
// dialogue/prompt lines use — so the controls a player can see
// always match the controls the text teaches.
if (typeof document !== 'undefined' && document.documentElement
  && typeof document.documentElement.classList?.add === 'function'
  && touchControlsLikely()) {
  document.documentElement.classList.add('touch-surface');
}

const movementKeys = new Set();
const actionSources = new Map(ACTION_NAMES.map(name => [name, new Set()]));
const pendingPresses = new Map(ACTION_NAMES.map(name => [name, 0]));
const actionPointers = new Map();
const touchMove = { x: 0, y: 0 };
const joystickZone = document.getElementById('joystick-zone');
const joystick = document.getElementById('joystick');
const joystickKnob = document.getElementById('joystick-knob');
let joystickPointer = null;
let actionHeldSince = null;

function now() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function keyFor(event) {
  return event.code && event.code !== 'Unidentified' ? event.code : event.key;
}

function isTypingTarget(target) {
  return Boolean(target && (
    target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
  ));
}

function pressAction(name, source) {
  const sources = actionSources.get(name);
  if (!sources || sources.has(source)) return;

  const wasInactive = sources.size === 0;
  sources.add(source);
  if (!wasInactive) return;

  pendingPresses.set(name, pendingPresses.get(name) + 1);
  if (name === 'action') actionHeldSince = now();
}

function releaseAction(name, source) {
  const sources = actionSources.get(name);
  if (!sources) return;

  sources.delete(source);
  if (name === 'action' && sources.size === 0) actionHeldSince = null;
}

function onKeyDown(event) {
  const key = keyFor(event);
  const movement = MOVEMENT_KEYS[key];
  const action = ACTION_KEYS[key];
  if (!movement && !action) return;
  if (isTypingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;

  event.preventDefault();
  if (movement) movementKeys.add(key);
  else pressAction(action, `keyboard:${key}`);
}

function onKeyUp(event) {
  const key = keyFor(event);
  const movement = MOVEMENT_KEYS[key];
  const action = ACTION_KEYS[key];
  if (!movement && !action) return;
  if (!isTypingTarget(event.target)) event.preventDefault();

  if (movement) movementKeys.delete(key);
  else releaseAction(action, `keyboard:${key}`);
}

function capturePointer(element, pointerId) {
  try {
    element.setPointerCapture(pointerId);
  } catch {}
}

function releasePointerCapture(element, pointerId) {
  try {
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  } catch {}
}

function updateJoystick(event) {
  const bounds = joystick.getBoundingClientRect();
  const radius = Math.min(bounds.width, bounds.height) / 2;
  if (radius <= 0) return;

  const dx = event.clientX - (bounds.left + bounds.width / 2);
  const dy = event.clientY - (bounds.top + bounds.height / 2);
  const distance = Math.hypot(dx, dy);
  const clampScale = distance > radius ? radius / distance : 1;
  const clampedX = dx * clampScale;
  const clampedY = dy * clampScale;
  const rawX = clampedX / radius;
  const rawY = clampedY / radius;
  const magnitude = Math.hypot(rawX, rawY);
  const travel = Math.max(0, (joystick.clientWidth - joystickKnob.offsetWidth) / 2);

  joystickKnob.style.transform = `translate(${rawX * travel}px, ${rawY * travel}px)`;

  if (magnitude < INPUT_DIALS.joystickDeadzone) {
    touchMove.x = 0;
    touchMove.y = 0;
    return;
  }

  const scaledMagnitude = (magnitude - INPUT_DIALS.joystickDeadzone) / (1 - INPUT_DIALS.joystickDeadzone);
  touchMove.x = rawX / magnitude * scaledMagnitude;
  touchMove.y = rawY / magnitude * scaledMagnitude;
}

function resetJoystick(pointerId = joystickPointer, shouldReleaseCapture = true) {
  if (pointerId === null || pointerId !== joystickPointer) return;

  joystickPointer = null;
  touchMove.x = 0;
  touchMove.y = 0;
  joystickKnob.style.transform = '';
  if (shouldReleaseCapture) releasePointerCapture(joystickZone, pointerId);
}

function releaseActionPointer(pointerId, shouldReleaseCapture = true) {
  const pointer = actionPointers.get(pointerId);
  if (!pointer) return;

  actionPointers.delete(pointerId);
  releaseAction(pointer.action, pointer.source);
  if (shouldReleaseCapture) releasePointerCapture(pointer.element, pointerId);
}

function onPointerEnd(event) {
  resetJoystick(event.pointerId);
  releaseActionPointer(event.pointerId);
}

function resetAll() {
  movementKeys.clear();
  resetJoystick();
  for (const pointerId of [...actionPointers.keys()]) releaseActionPointer(pointerId);
  for (const sources of actionSources.values()) sources.clear();
  for (const name of ACTION_NAMES) pendingPresses.set(name, 0);
  actionHeldSince = null;
}

function getMoveVector() {
  let x = touchMove.x;
  let y = touchMove.y;

  for (const key of movementKeys) {
    x += MOVEMENT_KEYS[key].x;
    y += MOVEMENT_KEYS[key].y;
  }

  const magnitude = Math.hypot(x, y);
  if (magnitude > 1) {
    x /= magnitude;
    y /= magnitude;
  }

  return { x, y };
}

function isPressed(name) {
  const count = pendingPresses.get(name) || 0;
  if (count === 0) return false;

  pendingPresses.set(name, count - 1);
  return true;
}

function isDown(name) {
  return (actionSources.get(name)?.size || 0) > 0;
}

function getHoldTime() {
  return actionHeldSince === null ? 0 : Math.max(0, (now() - actionHeldSince) / 1000);
}

window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('pointerup', onPointerEnd);
window.addEventListener('pointercancel', onPointerEnd);
window.addEventListener('blur', resetAll);
window.addEventListener('pagehide', resetAll);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetAll();
});

// Canvas taps route to the hit-target registry (WO-X04
// follow-through): ui.js registers its drawn prompts, a tap on
// one fires its action through the shared press pipeline.
// Coordinates convert through canvasPointFromClient — the
// canvas is CSS-scaled, so client px are NOT canvas px.
const gameCanvas = document.getElementById('game');
if (gameCanvas && typeof gameCanvas.addEventListener === 'function') {
  gameCanvas.addEventListener('pointerdown', (event) => {
    const pt = canvasPointFromClient(gameCanvas, event.clientX, event.clientY);
    if (pt) activateHitTarget(pt.x, pt.y);
  });
}

// Overlay routing (phone playtest fix, 2026-11-24): the touch
// control cluster overlays the canvas (#touch-controls sits
// above #game), and its joystick zone (left half, bottom 75%)
// and button container intercept pointerdown before it can
// reach the canvas — the dialogue box renders bottom-centre
// UNDER that zone, so a tap on a numbered option row started
// the joystick instead of picking the number. A capture-phase
// pass hit-tests every tap that lands on an overlay element:
// if the tap is on a registered canvas target, the target wins
// (activate + stop the overlay's own handler); if it isn't,
// the event falls through untouched and the joystick/buttons
// behave exactly as before. Real DOM controls (action buttons,
// the shell's panels and menus) are never routed around — they
// handle their own taps.
if (gameCanvas && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('pointerdown', (event) => {
    if (!event || event.target === gameCanvas) return;
    const target = event.target;
    if (target && typeof target.closest === 'function'
      && target.closest('[data-action], #account-panel, #start-screen, #menu')) return;
    const pt = canvasPointFromClient(gameCanvas, event.clientX, event.clientY);
    if (!pt || !hitTestTargets(pt.x, pt.y)) return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
    activateHitTarget(pt.x, pt.y);
  }, true);
}

if (joystickZone && joystick && joystickKnob) {
  joystickZone.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    if (joystickPointer !== null) return;

    joystickPointer = event.pointerId;
    capturePointer(joystickZone, joystickPointer);
    updateJoystick(event);
  });

  joystickZone.addEventListener('pointermove', event => {
    if (event.pointerId !== joystickPointer) return;
    event.preventDefault();
    updateJoystick(event);
  });

  joystickZone.addEventListener('lostpointercapture', event => {
    resetJoystick(event.pointerId, false);
  });
}

const actionButtons = [...document.querySelectorAll('[data-action]')];
applyTouchTargets(actionButtons);
if (joystickZone) applyTouchTargets([joystickZone]);

for (const button of actionButtons) {
  const action = button.dataset.action;
  if (!actionSources.has(action)) continue;

  button.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    if (actionPointers.has(event.pointerId)) return;

    const source = `pointer:${event.pointerId}`;
    actionPointers.set(event.pointerId, { action, element: button, source });
    capturePointer(button, event.pointerId);
    pressAction(action, source);
  });

  button.addEventListener('lostpointercapture', event => {
    releaseActionPointer(event.pointerId, false);
  });
}

const Input = {
  getMoveVector, isPressed, isDown, getHoldTime,
  registerHitTarget, unregisterHitTarget, clearHitTargets, getHitTargets,
  hitTestTargets, activateHitTarget,
  canvasPointFromClient, touchControlsLikely,
};

export { Input };
