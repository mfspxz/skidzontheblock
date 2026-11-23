// Boots the V1 game loop and owns the game state machine.

import { CONFIG } from './config.js';
import { Input } from './input.js';
import { Map } from './map.js';
import { Player } from './player.js';
import { UI } from './ui.js';
import { AudioSFX } from './audio.js';
import { V1 } from './v1.js';
import { Juice } from './juice.js';
import { Rag } from './rag.js';

const FIXED_DT = 1 / 60;
const MAX_FRAME_DELTA = 0.05;
const fallbackCamera = { x: 0, y: 0 };

const game = {
  state: 'play',
  day: 1,
  hour: CONFIG.DAY.startHour,
  player: Player,
  paused: false,
  journal: {
    legit: [],
    burns: [],
  },
};
window.__eastVanGame = game;

let canvas;
let ctx;
let previousTime = null;
let accumulator = 0;
let actionHeld = false;
let prevHealth = null;

function setState(state) {
  game.state = state;
  UI.showMenu(state);
}

function update(dt) {
  const actionPressed = game.state === 'play' ? false : Input.isPressed('action');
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

  if (game.state !== 'play') return;

  if (Input.isPressed('pause')) V1.togglePause(game);
  if (Input.isPressed('mute')) {
    const muted = AudioSFX.toggleMute();
    UI.showPrompt(muted ? 'Sound muted' : 'Sound enabled');
  }
  UI.update(dt, game);
  if (game.paused) return;

  V1.beforeUpdate(dt, game);
  Player.update(dt);
  Map.update?.(dt, Player, game.hour);
  V1.update(dt, game);
  Juice.update(dt);
  if (prevHealth !== null && Player.stats.health < prevHealth) {
    Juice.hurt();
    Juice.shake(0.3);
  }
  prevHealth = Player.stats.health;

  if (Player.stats.health <= 0) setState('dead');
}

function draw() {
  const camera = Map.camera || fallbackCamera;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  Juice.applyShake(ctx);
  Map.draw(ctx, camera);
  V1.draw(ctx, camera);
  Player.draw(ctx, camera);
  Juice.drawWorld(ctx, camera);
  Juice.restoreShake(ctx);
  Juice.drawScreen(ctx, canvas.width, canvas.height);
  UI.setHUD(game);
  V1.drawOverlay(ctx);
}

function frame(time) {
  if (previousTime === null) previousTime = time;

  const frameDelta = Math.min((time - previousTime) / 1000, MAX_FRAME_DELTA);
  previousTime = time;
  accumulator += frameDelta * Juice.timeScale();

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

  V1.init(game);
  Rag.init(game);
  UI.showMenu(game.state);
  UI.setHUD(game);
  document.body.dataset.gameReady = 'true';
  const params = new URLSearchParams(window.location.search);
  if (params.has('demo')) V1.demo(game, params.get('demo') || 'mira');
  requestAnimationFrame(frame);
  if (params.has('v1test')) {
    import('./v1-test.js').then(({ runV1Tests }) => runV1Tests(game));
  }
}

boot();
