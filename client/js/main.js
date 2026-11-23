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
  applyDeath, stainPlayback, ghostSkin, drawGhost, mergeStains,
} from './stain.js';
import { createGovernor } from './systems/governor.js';
import { statusOf } from './systems/character.js';
import { createSyncClient, loadOrCreateIdentity, fetchTransport } from './systems/sync.js';
import { saveSlot, loadSlot } from './systems/save.js';
import { createDayCycle } from './systems/day.js';
import {
  createSurvival, updateSurvival, restedness, drainEvents,
} from './survival.js';
import {
  dealNight, simulateNight, createSpotRegistry, createSpot,
  placementFor, createSleeperStore, beginSleep, drawSleeper, createSeededRng,
} from './sleep.js';
import { createDawnLedger, settlementHeadline } from './dawn.js';
import { createPieceStore, createBuffCrewStore, runDawnBuff } from './buff.js';
import { createDepotLedger } from './depot.js';
import { createJobSystem, createStreetGraph } from './jobs.js';
import { transitionFromReceipt } from './systems/adapter.js';
import { gameBus, BUS_EVENTS } from './systems/bus.js';
import { createZoneStatusFeed } from './v1-corners.js';
import { createHauntingClient } from './systems/haunting.js';
import {
  PLAYER_STATE_KEY, loadPlayerState, savePlayerState,
  snapshotPlayerState, applyPlayerState,
} from './player.js';
import * as Manuals from './systems/manuals.js';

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
let prevPlayerX = null;
let prevPlayerY = null;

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

// --- INTEGRATION (coordinator's pass, Stream 1) -------------------
// The modules below were proven in composition by the WO-011
// full-life harness (46/46) and its live twin (119/119). This
// block wires the shipped loop to them. Receipt:
// receipts/INTEGRATION-S1.md.

// The governor (WO-005): every value-bearing change in the loop
// is a proposed transition folded from receipt chains. Chains
// persist in the save.js envelope and restore through the
// governor's own audited wholesale door (restoreChains).
const GOVERNOR_KEY = 'skidz.governor.v1';
const governor = createGovernor();
{
  const savedChains = loadSlot(storage, GOVERNOR_KEY);
  if (savedChains && savedChains.data) {
    const restored = governor.restoreChains(savedChains.data);
    if (!restored.ok) {
      console.warn('Governor chain restore refused:', restored.code, restored.scope || '');
    }
  }
}
function persistGovernor() {
  saveSlot(storage, GOVERNOR_KEY, {
    account: governor.receipts('account'),
    life: governor.receipts('life'),
    archived: governor.archivedLives(),
  });
}
game.governor = governor;

// The canonical character facade (harness GAP-1): one object
// every system reads. The locker lives on the ACCOUNT (spec
// §3.7 ruling); tier is a getter over the governor's fold
// (GAP-3 ruling — callers never hold a stale tier); cash is
// the mortal purse in cents, filled by jobs, emptied by digs
// and death. Rep truth is the governor's account chain
// (GAP-4 ruling) — handleDeath mirrors it onto the stain
// account only so stain.js's own tithe arithmetic runs on
// the canonical number, then lands the tithe as a transition.
const character = {
  name: 'green',
  alive: true,
  cash: 0,
  inventory: [],
  respect: { DEALERS: 0, OUTREACH: 0, SECURITY: 0, LAW: 0 },
  sleepSpotId: null,
  zone: ZONE,
  x: 0,
  y: 0,
  get tier() { return governor.totals().tier; },
  get locker() { return account.locker; },
};
game.character = character;

// The zone status feed (U-027): created here beside the
// governor, per Lane C's wiring note. Per-step updates ride
// in update(); the census is Stream 2's spawner bodies when
// they land on game.npcBodies, else the feed derives from
// governor meters + standing affinity alone (its named mode).
const zoneFeed = createZoneStatusFeed({ governor });
UI.setZoneFeed(zoneFeed);
game.zoneFeed = zoneFeed;

// The manuals shelf (WO-108): the in-world reader surface,
// exposed beside the RAG's THE BOOKS (Rag.setBooks is fed the
// governor at every dawn settlement, chunk 2).
game.manuals = Manuals;
game.manualShelf = Manuals.sections('part-v').length
  ? Manuals.sections('part-v')
  : Manuals.sections();

game.integration = {
  sync: 'booting',
  divergence: null,
  haunting: 'booting',
};

// --- F1/F2: the clock, the sync client, the dawn rite ------------
// U-023: the day cycle is seeded with the save envelope's
// savedAt, read raw (loadSlot does not surface it — the
// receipt's named one-liner). Missed 07:00 breaks then fire
// as rollovers on the first update, one per day, in order.
function readSavedAt() {
  try {
    const raw = storage.get(PLAYER_STATE_KEY);
    const envelope = raw ? JSON.parse(raw) : null;
    return envelope && Number.isFinite(envelope.savedAt) ? envelope.savedAt : undefined;
  } catch { return undefined; }
}
const dayCycle = createDayCycle({ resumeFromMs: readSavedAt() });
game.dayCycle = dayCycle;

function savePlayerNow() {
  savePlayerState(storage, snapshotPlayerState(Player, {
    inventory: { cash: character.cash, items: [] },
  }));
}

// The night the loop is currently living, folded at dawn:
// stains laid and dig reports since the last settlement.
let tonight = { stains: [], digReports: [] };
const dawnLedger = createDawnLedger();
const depotLedger = createDepotLedger();
const pieceStore = createPieceStore(storage);
const crewStore = createBuffCrewStore(storage);
game.dawnLedger = dawnLedger;
game.depotLedger = depotLedger;

// WO-102 sync: identity is WebCrypto Ed25519, device-local.
// The client applies proposals to the local governor at once
// (provisional, §6.7) and queues them for settlement. Until
// the client exists, proposals go straight to the governor
// (local-only) and are flagged, so the boot continuation
// knows not to rehydrate over them.
let syncClient = null;
let hauntingClient = null;
let syncReady = false;
let localActivityBeforeSync = false;
const pendingRollovers = [];

function proposeViaSync(transition) {
  if (syncClient) {
    const result = syncClient.propose(transition);
    if (result.ok) persistGovernor();
    return result;
  }
  localActivityBeforeSync = true;
  const result = governor.propose(transition);
  if (result.ok) persistGovernor();
  return result;
}

function startLifeViaSync() {
  if (syncClient) {
    const result = syncClient.startLife();
    persistGovernor();
    return result;
  }
  localActivityBeforeSync = true;
  const result = governor.startLife();
  persistGovernor();
  return result;
}
game.propose = proposeViaSync;

// The dawn rite (U-011 + DAWN-LIVE composition): settleDawn
// is handed a governor whose propose() IS the sync client's
// propose, so settlement's one governor move — the buff
// longevity rep-grant — applies locally and queues for the
// wire in the same call. Exactly-once is dawn.js's own
// refusal: a night settles once, under its key.
function settleNight(nightKey) {
  const buffResult = runDawnBuff({
    pieceStore, crewStore, accountsById: {}, at: Date.now(),
  });
  const result = dawnLedger.settleDawn({
    night: nightKey,
    at: Date.now(),
    stains: tonight.stains,
    digReports: tonight.digReports,
    buffResult,
    depotLedger,
    governor: { propose: (t) => proposeViaSync(t) },
  });
  if (result.ok) {
    game.lastSettlement = result.settlement;
    UI.showPrompt(settlementHeadline(result.settlement));
    Rag.setBooks(governor);
    tonight = { stains: [], digReports: [] };
    savePlayerNow();
  }
  return result;
}
game.settleNight = settleNight;

// Consume one day-cycle rollover: the night that ended is
// previousDay. Before sync is ready the event queues — the
// boot continuation settles the backlog in order.
function consumeRollover(ev) {
  if (!syncReady) { pendingRollovers.push(ev); return; }
  settleNight(ev.previousDay);
}

async function bootSync() {
  try {
    const made = await loadOrCreateIdentity(storage);
    if (!made.ok) {
      game.integration.sync = `unavailable: ${made.code}`;
      syncReady = true; // local-only from here; rollovers settle locally
      for (const ev of pendingRollovers.splice(0)) settleNight(ev.previousDay);
      return;
    }
    syncClient = createSyncClient({
      identity: made.identity, governor, transport: fetchTransport(), storage,
    });
    game.syncClient = syncClient;
    hauntingClient = createHauntingClient({
      identity: made.identity, transport: fetchTransport(), storage,
    });
    game.hauntingClient = hauntingClient;
    if (!localActivityBeforeSync) {
      // The contract: drain, pull canonical chains, preserve
      // local archives, rehydrate. Offline it refuses at the
      // sync stage and touches nothing.
      const res = await syncClient.resolveDivergence();
      game.integration.divergence = res.ok
        ? (res.noop ? 'canonical' : 'resolved')
        : `refused: ${res.code} @ ${res.stage || '?'}`;
      if (res.ok && !res.noop) persistGovernor();
    } else {
      game.integration.divergence = 'deferred: local activity preceded sync';
      await syncClient.sync();
    }
    game.integration.sync = syncClient.status().registered ? 'registered' : 'local (offline-first)';
    syncReady = true;
    for (const ev of pendingRollovers.splice(0)) settleNight(ev.previousDay);
    if (typeof refreshHauntings === 'function') refreshHauntings();
  } catch (err) {
    game.integration.sync = `error: ${err && err.message}`;
    syncReady = true;
    for (const ev of pendingRollovers.splice(0)) settleNight(ev.previousDay);
  }
}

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
  // U-021 MOVEMENT emission, beside the recorder (its receipt's
  // named site): position changed this step -> the bus hears it.
  if (Player.x !== prevPlayerX || Player.y !== prevPlayerY) {
    gameBus.emit(BUS_EVENTS.MOVEMENT, {
      x: Player.x, y: Player.y, facing: Player.facing, vx: mv.x, vy: mv.y,
    });
  }
  prevPlayerX = Player.x;
  prevPlayerY = Player.y;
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

  // U-019/U-023: the real Vancouver day cycle advances once
  // per frame; every 07:00 rollover it reports — including
  // the offline gap's backlog on the first frame — is
  // consumed in order by the dawn rite.
  for (const ev of dayCycle.update(Date.now())) consumeRollover(ev);

  const frameDelta = Math.min((time - previousTime) / 1000, MAX_FRAME_DELTA);
  previousTime = time;
  accumulator += frameDelta * Juice.timeScale();

  while (accumulator >= FIXED_DT) {
    update(FIXED_DT);
    // U-021 TIME_TICK emission: one per fixed step, emitted in
    // frame() so subscribers see a uniform tick across states.
    gameBus.emit(BUS_EVENTS.TIME_TICK, { dt: FIXED_DT, hour: game.hour });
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
  // U-022: a saved player state resumes where it was left.
  const savedPlayer = loadPlayerState(storage);
  if (savedPlayer) applyPlayerState(savedPlayer.state, Player);
  // U-018: register the service worker — the offline shell is
  // inert without this call. Guarded: no SW surface, no call.
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { type: 'module' })
      .catch((err) => console.warn('Service worker registration failed:', err));
  }
  refreshStainVisuals();
  bootSync();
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
