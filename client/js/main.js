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
import { createRecorder, createReplayStore, defaultStorage } from './replay.js';
import {
  createAccount, loadAccount, saveAccount, createStainStore,
  applyDeath, stainPlayback, ghostSkin, drawGhost,
} from './stain.js';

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

// --- WO-010 haunting integration (Lane C modules, coordinator wiring) ---
// The baseline has one map; stains live in a single zone until zones land.
const ZONE = 'core';
const storage = defaultStorage();
let account = loadAccount(storage);
if (!account) {
  account = createAccount(Date.now());
  saveAccount(storage, account);
}
const stainStore = createStainStore(storage);
const replayStore = createReplayStore(storage);
let recorder = createRecorder({ charId: 'v1' });
let stainVisuals = [];

game.account = account;
game.stainStore = stainStore;
game.onDeath = handleDeath;

function refreshStainVisuals() {
  stainVisuals = stainStore.list(ZONE)
    .map((stain) => ({
      stain,
      player: stainPlayback(stain, replayStore),
      skin: ghostSkin(stain.cause, stain.tier),
      touched: false,
    }))
    .filter((visual) => visual.player);
}

// Runs at the v1.js respawn point: the stain is written and the tithe
// taken BEFORE the respawn wakes the next character at spawn.
function handleDeath() {
  recorder.record({
    mx: 0, my: 0, act: 0, x: Player.x, y: Player.y, f: Player.facing, ev: 'death',
  });
  const character = {
    name: 'green',
    tier: 'T0',
    cash: game.cash || 0,
    inventory: [],
    respect: { DEALERS: 0, OUTREACH: 0, SECURITY: 0, LAW: 0 },
    alive: true,
  };
  try {
    applyDeath({
      account, character, stainStore, replayStore,
      replayLog: recorder.lastSeconds(600),
      zone: ZONE, x: Player.x, y: Player.y, at: Date.now(), cause: 'dead',
    });
    saveAccount(storage, account);
  } catch (err) {
    console.warn('WO-010 death recording failed:', err);
  }
  recorder = createRecorder({ charId: 'v1' });
  refreshStainVisuals();
}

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
  game.transitLabel = Map.transitLabel(); // U-010: statusLine() verbatim, never hardcoded
  const mv = Input.getMoveVector();
  recorder.record({
    mx: mv.x, my: mv.y, act: Input.isDown('action') ? 1 : 0,
    x: Player.x, y: Player.y, f: Player.facing,
  });
  V1.update(dt, game);
  for (const visual of stainVisuals) {
    if (visual.player.ended) visual.player.restart();
    visual.player.step(dt);
    const dist = Math.hypot(Player.x - visual.stain.x, Player.y - visual.stain.y);
    if (dist < 28 && !visual.touched) {
      stainStore.touch(visual.stain.id);
      visual.touched = true;
    } else if (dist > 44) {
      visual.touched = false;
    }
  }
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
  for (const visual of stainVisuals) {
    ctx.save();
    ctx.fillStyle = 'rgba(120, 10, 10, 0.55)';
    ctx.beginPath();
    ctx.ellipse(visual.stain.x - camera.x, visual.stain.y - camera.y, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawGhost(ctx, visual.player.stateAt(visual.player.timeSec), visual.skin, camera);
  }
  Player.draw(ctx, camera);
  Juice.drawWorld(ctx, camera);
  Juice.restoreShake(ctx);
  Juice.drawScreen(ctx, canvas.width, canvas.height);
  UI.setHUD(game);
  // U-010 transit honesty label, drawn under the HUD exactly as
  // statusLine() worded it — the sim/live truth is never rephrased here.
  if (game.transitLabel) {
    ctx.save();
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10, 12, 14, 0.55)';
    ctx.fillRect(6, 70, ctx.measureText(game.transitLabel).width + 12, 16);
    ctx.fillStyle = '#e8e4c8';
    ctx.fillText(game.transitLabel, 12, 82);
    ctx.restore();
  }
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
  refreshStainVisuals();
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
