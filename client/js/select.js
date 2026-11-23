// Character creation (Closure Lane F, Unit 4).
//
// This file used to be a one-line stub — the select screen
// was drawn by ui.js from constants, and there was nothing
// to select: one hardcoded name, one hardcoded figure. The
// choices now live here, over the appearance module's data:
//
//   - a NAME, picked from the authored street names
//     (appearance.RUNNER_NAMES);
//   - a LOOK, picked from the palette variants
//     (appearance.LOOKS) — Player.draw consumes the pick
//     through appearance.currentLook().
//
// Picks apply LIVE (appearance persists on every cycle), so
// the host's ACTION-to-play needs no confirm hook: what you
// see on the select screen is already who you are.
//
// Input: main.js polls poll() from its DRAW side while the
// select state is up (the S4 haunt-pointer precedent — a
// draw-side poll owns no game state). Keyboard: Left/Right
// cycle the cursor row, Up/Down switch rows; keys 1-4 and
// the canvas hit targets ui.js registers cycle directly
// (1/2 = name, 3/4 = look).

import { Input } from './input.js';
import {
  LOOKS, RUNNER_NAMES, currentAppearance, setRunnerName, setLook,
} from './systems/appearance.js';

let cursor = 0; // 0 = name row, 1 = look row
let prevSignX = 0;
let prevSignY = 0;

function nameIndex() {
  const i = RUNNER_NAMES.indexOf(currentAppearance().name);
  return i >= 0 ? i : 0;
}

function lookIndex() {
  const i = LOOKS.findIndex((l) => l.id === currentAppearance().look.id);
  return i >= 0 ? i : 0;
}

export function cycleName(dir) {
  const next = (nameIndex() + dir + RUNNER_NAMES.length) % RUNNER_NAMES.length;
  return setRunnerName(RUNNER_NAMES[next]);
}

export function cycleLook(dir) {
  const next = (lookIndex() + dir + LOOKS.length) % LOOKS.length;
  return setLook(LOOKS[next].id);
}

export function setCursor(row) {
  cursor = row === 1 ? 1 : 0;
  return cursor;
}

export function getSelectionView() {
  const appearance = currentAppearance();
  return {
    name: appearance.name,
    nameIndex: nameIndex(),
    nameCount: RUNNER_NAMES.length,
    look: appearance.look,
    lookIndex: lookIndex(),
    lookCount: LOOKS.length,
    cursor,
    cosmetics: appearance.cosmetics,
  };
}

// Draw-side input poll (see the header): consumes only the
// presses the select screen itself owns. ACTION is the
// host's — poll never touches it.
export function poll() {
  if (Input.isPressed('choice1')) cycleName(-1);
  if (Input.isPressed('choice2')) cycleName(1);
  if (Input.isPressed('choice3')) cycleLook(-1);
  if (Input.isPressed('choice4')) cycleLook(1);
  const move = Input.getMoveVector();
  const signX = Math.sign(move.x || 0);
  const signY = Math.sign(move.y || 0);
  if (signY !== 0 && prevSignY === 0) setCursor(signY > 0 ? 1 : 0);
  if (signX !== 0 && prevSignX === 0) {
    if (cursor === 0) cycleName(signX); else cycleLook(signX);
  }
  prevSignX = signX;
  prevSignY = signY;
}

export const Selection = { poll, getSelectionView, cycleName, cycleLook, setCursor };
export default Selection;
