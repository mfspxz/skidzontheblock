// Boots the game loop and owns the game state machine.

import { CONFIG } from './config.js';
import { Input } from './input.js';
import { Map } from './map.js';
import { Player } from './player.js';
import { UI } from './ui.js';

const FIXED_DT = 1 / 60;
const MAX_FRAME_DELTA = 0.05;
const fallbackCamera = { x: 0, y: 0 };

const game = {
  state: 'play',
  day: 1,
  hour: CONFIG.DAY.startHour,
  player: Player,
  journal: {
    legit: [],
    burns: [],
  },
};

let canvas;
let ctx;
let previousTime = null;
let accumulator = 0;
let actionHeld = false;

function setState(state) {
  game.state = state;
  UI.showMenu(state);
}

function update(dt) {
  const actionPressed = Input.isPressed('action');
  const actionStarted = actionPressed && !actionHeld;
  actionHeld = actionPressed;

  if (actionStarted) {
    if (game.state === 'menu') {
      setState('select');
    } else if (game.state === 'select') {
      setState('play');
    } else if (game.state === 'dead' || game.state === 'win') {
      setState('menu');
    }
  }

  if (game.state !== 'play') {
    return;
  }

  Player.update(dt);
  Map.update?.(dt, Player);

  if (Player.stats.health <= 0) {
    setState('dead');
  }
}

function draw() {
  const camera = Map.camera || fallbackCamera;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  Map.draw(ctx, camera);
  Player.draw(ctx, camera);
  UI.setHUD(game);
}

function frame(time) {
  if (previousTime === null) {
    previousTime = time;
  }

  const frameDelta = Math.min((time - previousTime) / 1000, MAX_FRAME_DELTA);
  previousTime = time;
  accumulator += frameDelta;

  while (accumulator >= FIXED_DT) {
    update(FIXED_DT);
    accumulator -= FIXED_DT;
  }

  draw();
  requestAnimationFrame(frame);
}

function boot() {
  canvas = document.getElementById('game');
  canvas.width = 960;
  canvas.height = 540;
  ctx = canvas.getContext('2d');

  UI.showMenu(game.state);
  UI.setHUD(game);
  requestAnimationFrame(frame);
}

boot();
