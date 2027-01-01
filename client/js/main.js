import { markTierOnBody } from './compat.js';
// Boots the V1 game loop and owns the game state machine.

import { drawPonyWorld } from './systems/sparkle-pony.js';
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { Map } from './map.js';
import { Player } from './player.js';
import { UI } from './ui.js';
import { Selection } from './select.js';
import { CREDITS_WALL, panelText } from './credits.js';
import { refreshOwned, currentAppearance } from './systems/appearance.js';
import { darknessAt } from './ui.js';
import { AudioSFX } from './audio.js';
import { V1 } from './v1.js';
import { GTA2 } from './gta2-drive.js';
import { Juice } from './juice.js';
import { Rag } from './rag.js';
import { createRecorder, createReplayStore, defaultStorage } from './replay.js';
import {
  createAccount, loadAccount, saveAccount, createStainStore,
  applyDeath, stainPlayback, ghostSkin, drawGhost, mergeStains, curatedHauntings,
} from './stain.js';
import { createGovernor, FACTION_IDS } from './systems/governor.js';
import { Factions } from './systems/factions.js';
import { Trust } from './systems/trust.js';
import { createDealing } from './systems/dealing.js';
import { Economy as JamEconomy } from './systems/economy.js';
import { Economy as V1Economy } from './v1-economy.js';
import { createWitnessSystem, WITNESS_DIALS } from './systems/witness.js';
import { visibilityOfBody } from './systems/stealth.js';
import {
  createEffectState, useItem, tickEffects, createFoodLine, receiveDamage,
} from './systems/effects.js';
import { Merch } from './v1-merch.js';
import { Spray } from './v1-spray.js';
import { zonesByKind } from './v1-corners.js';
import { statusOf, tryPromote } from './systems/character.js';
import { createQuestLog, createMissionBook, QUEST_DIALS, MISSION_DEFS } from './systems/quests.js';
import { createSyncClient, loadOrCreateIdentity, fetchTransport } from './systems/sync.js';
import { saveSlot, loadSlot } from './systems/save.js';
import { createDayCycle } from './systems/day.js';
import {
  createSurvival, updateSurvival, restedness, drainEvents, resetSurvival,
  witness as survivalWitness,
} from './survival.js';
import {
  dealNight, simulateNight, createSpotRegistry, createSpot,
  placementFor, createSleeperStore, beginSleep, drawSleeper, createSeededRng,
  projectPlacementToRouteSpace,
} from './sleep.js';
import {
  PORT_GEO, PORT_SPOT, createPortState, updatePort, dealPortSleepCard,
  drawPortGround, drawPortCranes, drawPortLights,
} from './systems/port.js';
import { createDawnLedger, settlementHeadline } from './dawn.js';
import { createPieceStore, createBuffCrewStore, runDawnBuff } from './buff.js';
import { createDepotLedger } from './depot.js';
import { createJobSystem, createStreetGraph } from './jobs.js';
import { transitionFromReceipt } from './systems/adapter.js';
import { gameBus, BUS_EVENTS } from './systems/bus.js';
import { DIALOGUE_EVENTS } from './systems/dialogue.js';
import { Entities } from './v1-entities.js';
import { createZoneStatusFeed, zoneAtAll, zoneById } from './v1-corners.js';
import { createHauntingClient } from './systems/haunting.js';
import {
  PLAYER_STATE_KEY, loadPlayerState, savePlayerState,
  snapshotPlayerState, applyPlayerState,
} from './player.js';
import * as Manuals from './systems/manuals.js';
import { gateDepthCap } from './landmarks.js';

// WO-3: the Millennium Gate's canopy is a registered depth cap
// (spec §5) — drawn over the bodies by Map.drawDepthCaps, so the
// player walks behind, under, and in front of it by position.
Map.addDepthCap(gateDepthCap);

const FIXED_DT = 1 / 60;
const MAX_FRAME_DELTA = 0.05;
// F5's pointer lifetime (Integration S4): how long the
// death pointer stays on the glass after a respawn — long
// enough to read and set out by, short enough to stop
// being news. A named dial, single-sited here with the
// loop's other timing constants; reaching the stain
// clears it sooner (see draw()).
const HAUNT_POINTER_SECONDS = 20;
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
let hauntPointer = null;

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
const NIGHT_BUS_KEY = 'skidz.night-bus.v1';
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
  // The night-bus chain rides the same save beat: the arrival ledger and the
  // crowd's greeted faces. Null before the seam is built, so boot stays clean.
  const nightBusState = Entities.nightBusEncode();
  if (nightBusState) saveSlot(storage, NIGHT_BUS_KEY, nightBusState);
}
// The night-bus blob is held by Entities until the seam exists (it needs
// Map.busStops, which only exists after map init), so restoring here is safe.
Entities.nightBusBindStorage(storage);
{
  const savedNightBus = loadSlot(storage, NIGHT_BUS_KEY);
  if (savedNightBus && savedNightBus.data) Entities.nightBusRestore(savedNightBus.data);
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
  // WO-F2 (Closure Lane F's named item): the facade's name
  // is the picked runner's name — appearance.js is the
  // creation surface's own store, read live so a name pick
  // lands on stains and ghost skins in the same session.
  get name() { return currentAppearance().name.toLowerCase(); },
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

// --- U-045: the dialogue box glue (Integration S5) ---------------
// Lane C's hookup (receipts/U-043-HOOKUP-laneC.md) runs the
// conversations: v1-entities' dialogue engine stands beside the
// encounter runner and emits its node records on this same
// gameBus, while rendering each line through the jam prompt.
// The U-045 box (ui.js) is the conversation surface proper —
// a pure renderer of host-set state, wired here on the
// zone-feed pattern: the host subscribes, the host sets.
//   NODE  -> the box shows the node view as emitted (speaker
//            role, the line resolved through faction -> zone
//            -> register, the authored options). The box
//            supplies the bank's OSM attribution itself.
//   ENDED -> the box clears. A terminal node's line still
//            reaches the player: the engine emits NODE before
//            ENDED and v1-entities renders every node through
//            the jam prompt — the box's contract is the live
//            conversation, and a cleared box is how the loop
//            says it is over.
gameBus.on(DIALOGUE_EVENTS.NODE, (record) => {
  UI.setDialogueView(record.payload);
});
gameBus.on(DIALOGUE_EVENTS.ENDED, () => {
  UI.setDialogueView(null);
});
// Choices route back the other way: ui.js's update turns a
// number-key press or an option-row tap (one contract, two
// surfaces) into a call on this handler with the option's
// id, and the handler calls the entities choice seam — the
// same Entities.dialogueChoose the loop suite drives. The
// engine's answer comes back on the bus as the next NODE (or
// ENDED), which the subscriptions above render; the handler
// itself paints nothing.
UI.setDialogueChoiceHandler((optionId) => Entities.dialogueChoose(optionId));

// --- The front door (Closure Lane F) -------------------------
// The shell's host wiring, on the zone-feed pattern: ui.js
// renders and routes; the host owns the state it names.
//   - the credits wall's data (credits.js imports ui.js for
//     its dials, so the wall travels by setter — no cycle);
//   - the pause surface's RESUME (unpausing is V1's toggle,
//     which also re-shows the right menu) and its isPaused
//     probe (surfaces opened from pause return to it).
UI.setCreditsEntries(CREDITS_WALL.map((entry) => panelText(entry)));
UI.setShellHandlers({
  onResume: () => { if (game.paused) V1.togglePause(game); },
  isPaused: () => game.paused,
});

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

let lastPlayerSaveAt = 0;
function savePlayerNow() {
  lastPlayerSaveAt = Date.now();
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
  // S6a Unit 6: the waves are dealt at settlement, from the
  // day seed — tonight's stains are read before the ledger
  // consumes them (a night the block lost somebody summons).
  dealWaves(nightKey, tonight.stains.length);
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
    refreshDayDeals(); // S6a: the new day re-deals its queue, lines and nights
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

// --- F1: survival, sleep, the dealt night -----------------------
// WO-008 survival is consumed here: its returned damage lands
// on the character's health pool (Player.stats.health — the
// character owns the pool, per the harness ruling), and
// restedness IS the HUD sleep stat. At exhaustion 100 the
// collapse event fires (§3.6): the character sleeps where
// they lie — or at their chosen spot — and the DEALT night
// (WO-009 + CHANCE-DOCTRINE) resolves against the body.
const survival = createSurvival();
game.survival = survival;
let sleeping = false;
let currentSleeper = null;
const sleeperStore = createSleeperStore(storage);
game.sleeperStore = sleeperStore;

// Sleep spots are content: real places on the block, one per
// reachable tier of the §3.6 ladder's lower half.
const spotRegistry = createSpotRegistry([
  createSpot({ id: 'spot-shelter-carnegie', zone: ZONE, x: Map.spawnPoints[0].x, y: Map.spawnPoints[0].y, tier: 'shelter', label: 'Carnegie shelter bed' }),
  createSpot({ id: 'spot-doorway-main', zone: ZONE, x: Map.spawnPoints[1].x, y: Map.spawnPoints[1].y, tier: 'doorway', label: 'Main St doorway' }),
  createSpot({ id: 'spot-couch-cordova', zone: ZONE, x: Map.spawnPoints[2].x, y: Map.spawnPoints[2].y, tier: 'couch', label: 'Cordova couch (a favour owed)' }),
  createSpot({ id: 'spot-squat-pigeon', zone: ZONE, x: Map.spawnPoints[4].x, y: Map.spawnPoints[4].y, tier: 'squat', label: 'Pigeon Park squat' }),
  // WO-5: the port yard spot — street tier by the ladder, but
  // the piles are a barrier and a blind: custom physics, and
  // a hazard all its own (see beginNightSleep).
  createSpot({
    id: PORT_SPOT.id, zone: ZONE, x: PORT_SPOT.x, y: PORT_SPOT.y, tier: 'street',
    label: PORT_SPOT.label,
    physics: { concealment: 0.75, light: 0.55, noise: 0.45, barrierMin: 15 },
  }),
]);
game.spotRegistry = spotRegistry;

// --- WO-5: the port -------------------------------------------------
// The set piece north of the block. The pile field is dealt
// per in-game day (the day cycle's key is the seed); cranes
// work it continuously. Blocked slots are the real warehouse
// footprints inside the fence — Map.isSolid is the judge.
const portSlotBlocked = (slot) => {
  const T = CONFIG.TILE;
  const solid = (x, y) => Map.isSolid(Math.floor(x / T), Math.floor(y / T));
  return solid(slot.x + slot.width / 2, slot.y + slot.height / 2)
    || solid(slot.x + 8, slot.y + 8) || solid(slot.x + slot.width - 8, slot.y + 8)
    || solid(slot.x + 8, slot.y + slot.height - 8) || solid(slot.x + slot.width - 8, slot.y + slot.height - 8);
};
let portState = createPortState({ dateKey: dayCycle.dayKey() || 'day', slotBlocked: portSlotBlocked });
game.portState = portState;
game.portGeo = PORT_GEO;

function beginNightSleep() {
  sleeping = true;
  Player.sleeping = true; // S3's gate: Player.update refuses movement while set
  const placement = placementFor(character, spotRegistry);
  const nightSeed = `${dayCycle.dayKey() || 'night'}:${account.deaths}:${Date.now()}`;
  const dealt = dealNight(nightSeed);
  const sleeper = beginSleep({ character, placement, at: Date.now() });
  sleeperStore.put(sleeper);
  currentSleeper = sleeper;
  // S6b F1: the loop's placements live in map.js's world pixels;
  // the night simulation runs in sleep.js's route frame. Project
  // at this seam (uniform scale, letterboxed) — the sleeper
  // record above keeps world coordinates for rendering, and the
  // report's tier/spotId/kind ride through the projection
  // unchanged. Without this, no dealt night could ever reach a
  // loop sleeper (Session One F1).
  const report = simulateNight({
    account, character,
    placement: projectPlacementToRouteSpace(placement, Map),
    night: dealt, at: Date.now(),
  });
  tonight.digReports.push(report);
  game.lastNight = report;
  // Lane C Unit 4 host spec: being dug is a sanity event
  // with a writer at last (survival.js SANITY_DELTAS).
  if (report.dug) survivalWitness(survival, 'witnessDig');
  if (report.dug && report.digs.length) {
    // Doctrine rule 5: every loss is traceable — the morning
    // prompt names the dig's cause, not just its amount.
    UI.showPrompt(`Dug in the night. ${report.digs[0].cause}`);
  } else if (report.movedOn) {
    UI.showPrompt(`Moved on in the night. ${report.movedOn.cause}`);
  }
  // WO-5: sleeping at the port deals the port's own card —
  // from the night's seed, out of the public hazard bag
  // (systems/port.js PORT_DIALS.sleepHazardBag). The card is
  // receipted on the night report. A death card is processed
  // through the standing death door itself — v1's own
  // composition (game.onDeath + a fresh body at spawn):
  // a death merely SET here (health 0) would strand, because
  // this runs in stepIntegration, after V1.update, and
  // update()'s end-of-frame check would flip state to 'dead'
  // before v1's health check could ever collect the body —
  // no stain, no tithe, the sleeper left in the store.
  if (placement.spotId === PORT_SPOT.id) {
    const card = dealPortSleepCard(nightSeed);
    report.portHazard = card;
    if (card.death) {
      report.cashBankedTowardStatus = 0; // cargo banks nothing
      game.lastDeathCause = card.cause;
      UI.showPrompt(card.text);
      game.onDeath?.();
      // respawn()'s placement half (v1.js): the new life
      // stands up at a sidewalk spawn, full health.
      Player.stats.health = 100;
      const spawn = Map.spawnPoints[0];
      if (spawn) { Player.x = spawn.x; Player.y = spawn.y; Player.vx = 0; Player.vy = 0; }
    } else if (card.movedOn) {
      report.movedOn = report.movedOn || { cause: card.text, portRoust: true };
      UI.showPrompt(card.text);
    }
  }
}

function endNightSleep() {
  sleeping = false;
  Player.sleeping = false; // S3's gate released: the body is its own again
  if (currentSleeper) sleeperStore.remove(currentSleeper.id);
  currentSleeper = null;
}

// Per-step F1 consumption, called from update() after
// V1.update (game.hour is the jam clock there).
let prevJamHour = null;
function stepIntegration(dt) {
  character.x = Player.x;
  character.y = Player.y;

  // Standing at a sleep spot marks it as the chosen spot
  // (§3.6 placement: chosen spot if set, else where they lie).
  const nearSpot = spotRegistry.nearest(Player.x, Player.y, ZONE);
  if (nearSpot && Math.hypot(nearSpot.x - Player.x, nearSpot.y - Player.y) <= 30) {
    character.sleepSpotId = nearSpot.id;
  }

  // WO-5: the cranes work, and a new day re-deals the yard.
  const portDayKey = dayCycle.dayKey() || 'day';
  if (portState.dateKey !== portDayKey) {
    portState = createPortState({ dateKey: portDayKey, slotBlocked: portSlotBlocked });
    game.portState = portState;
  }
  updatePort(portState, dt);

  const snap = dayCycle.snapshot();
  const result = updateSurvival(survival, dt, {
    hourFloat: game.hour,
    effects: snap ? snap.effects : null,
    sleeping,
    sheltered: false,
    // Lane C Unit 4 host spec: the sleep-tier drift reads
    // the placement the ladder dealt this body tonight.
    sleepTier: placementFor(character, spotRegistry).tier,
  });
  if (result.damage > 0) {
    Player.stats.health = Math.max(0, Player.stats.health - result.damage);
  }
  Player.stats.sleep = restedness(survival);
  for (const ev of drainEvents(survival)) {
    if (ev.type === 'collapse' && !sleeping) beginNightSleep();
    if (ev.type === 'recovered' && sleeping) endNightSleep();
  }

  // The jam day's own 07:00 break: the in-session night
  // settles under a jam:-prefixed key, so it can never
  // collide in the dawn ledger with a real-clock rollover
  // settlement (U-019/U-023 own those, consumed in frame()).
  if (prevJamHour === 6 && game.hour === 7) {
    game.day += 1;
    settleNight(`jam:day-${game.day - 1}`);
  }
  prevJamHour = game.hour;

  // F2 (playtest gate T2): the HUD's standing numbers ARE
  // the governor's fold. GLOBAL REP reads game.globalRep;
  // the status line drawn in draw() reads game.status —
  // statusOf(governor), folded from receipts at this step.
  const totals = governor.totals();
  game.globalRep = totals.rep;
  game.status = statusOf(governor);

  // U-027: the zone feed is fed the player's position per
  // step; the census is Stream 2's spawner bodies when they
  // land on game.npcBodies, else an empty census (the feed's
  // meters + standing-affinity derivation still runs).
  zoneFeed.update(Player.x, Player.y, Array.isArray(game.npcBodies) ? game.npcBodies : []);

  // U-045: the dialogue box's offline flag rides the loop's
  // actual connectivity truth — the weather client's mode off
  // the same day-cycle snapshot survival reads, the state the
  // weather/transit honesty labels are driven from. LIVE is
  // the only online mode; STALE and OFFLINE MODEL set the
  // flag, and the box LABELS it while rendering the identical
  // local words (RFC-001 C3: fallbacks are named, never
  // silent). No snapshot yet reads as offline — the client
  // has not spoken, so the loop claims no connection.
  UI.setDialogueOffline(!snap || snap.weatherMode !== 'LIVE');

  // F3: the job pump — active jobs advance along their
  // routes; completions land as receipts, collected here.
  jobs.update(dt);
  collectJobReceipts();

  // The quest log's active entries track the running jobs.
  for (const job of jobs.activeJobs()) {
    const offerId = jobOfferIds.get(job.id);
    if (offerId) questLog.progress(offerId, { phase: job.phaseIdx, distancePx: Math.round(job.distancePx) });
  }

  // Closure Lane A: the promotion wire + the mission book's
  // observation of the jam soup run (see both functions).
  checkPromotion();
  observeJamMissions();

  // --- S6a per-step wiring ----------------------------------
  // The census the zone feed and the witness system both
  // read: Stream 2's spawner bodies, refreshed here (the
  // feed above read last step's census; one step of lag in
  // a derived plate is the shipped behaviour).
  game.npcBodies = Entities.populationBodies();
  // The street-tax registry rides the merch data; when it
  // lands, taxed ground starts accruing on the next sale.
  const taxRegistry = Merch.registry ? Merch.registry() : null;
  if (taxRegistry?.streetTax?.byZone) streetTaxLive.byZone = taxRegistry.streetTax.byZone;
  // The dealing queue spawns and ages (Lane B Unit 5.1:
  // input stubbed inside — serving is the player's act).
  dealing.tick(dt, game.day);
  tickEffects(fx, dt);
  // Lane C: survival.downed is the flag the ambulance
  // dispatches on — mirror it onto the jam state the
  // entities module reads, every step.
  const jamNow = V1.getDebugState().state;
  if (jamNow) jamNow.downed = survival.downed;
  // A recovered body sheds its last named wound: the death
  // cause is the killing system's name, not an old scar's.
  if (Player.stats.health > 50) game.lastDeathCause = null;
  // Witnesses: the player's exposure is computed from the
  // dealt light + this step's motion; live acts observe
  // against the census; travelling reports land on the
  // governor by themselves (Lane G hookup 2).
  game.exposure = computeExposure(dt);
  for (let i = liveActs.length - 1; i >= 0; i -= 1) {
    const act = liveActs[i];
    const records = witnesses.observe(
      { id: act.id, kind: act.kind, x: act.x, y: act.y, visibility: game.exposure.visibility },
      game.npcBodies,
      { dtS: dt },
    );
    // Wave-3 Unit 3: the bench-sight summons — the waves
    // data's standing trigger (encounters-waves.json,
    // grandmother-summons: "selling within sight of the
    // benches"). A grandmother body (Wave-3's dealt cast)
    // who SEES a dealing act calls the court in: the
    // summons stands, named bench-sight, and loopCourt
    // convenes the tree. S6a wired the burn and dawn
    // triggers; this one had no body to attach to until
    // the grandmothers stood in the cast.
    if (act.kind === 'dealing' && !waves.summons.pending && !waves.courtClosed
      && records.some((r) => r.type === 'grandmother' && r.verdict === 'saw')) {
      waves.summons.pending = true;
      waves.summons.benchSight = true;
    }
    act.left -= dt;
    if (act.left <= 0) liveActs.splice(i, 1);
  }
  // WO-10: the street's own acts — ODs, fights, arrests,
  // hustles dealt by systems/streetlife.js — are observed
  // against the same census by the same witness system.
  // The block reacts to itself, not only to the player:
  // a grandmother watches a hustle, the law hears a fight,
  // and the records land exactly where player-act records
  // land.
  if (Entities.ambientActs) {
    for (const act of Entities.ambientActs()) {
      witnesses.observe(
        { id: act.id, kind: act.kind, x: act.x, y: act.y, noise: act.noise, visibility: act.visibility },
        game.npcBodies,
        { dtS: dt },
      );
    }
  }
  for (const landed of witnesses.update(dt)) {
    UI.showPrompt(`${landed.cause} — the LAW meter moves.`);
  }
  watchPainting();
  waveTick(dt);
  // The closure prompt stands over the jam prompt when one
  // of its surfaces is live (stepIntegration runs after
  // V1.update's own showPrompt — the last word is the
  // closure's, exactly while its condition holds).
  const prompt = loopPrompt();
  if (prompt) UI.showPrompt(prompt);
}

// --- F3: the earn loops (WO-007 jobs, in the loop) --------------
// The job system rides a street graph built from the twin's
// own spawn points. J starts the next loop in rotation
// (errand -> depot -> trike) when no job is running; the
// facade's tier getter gates trike at T1 exactly as jobs.js
// reads it. Every completion receipt's governor transition
// is normalized (GAP-2: jobs emit nested, the governor reads
// flat — adapter.js is the bridge) and proposed through the
// sync client; depot receipts are also counted into the
// depot ledger, the book dawn settles (DEPOT-SWAP parity:
// the jobs receipt's transition is the one proposed — the
// ledger's own transition is never proposed twice).
const jobNodes = Map.spawnPoints.map((p, i) => ({ id: `sp${i}`, x: p.x, y: p.y }));
const jobGraph = createStreetGraph(jobNodes, [
  ['sp0', 'sp1'], ['sp1', 'sp2'], ['sp2', 'sp3'], ['sp1', 'sp4'], ['sp0', 'sp2'],
]);
const jobs = createJobSystem({
  graph: jobGraph,
  rng: createSeededRng(Date.now()),
  places: Map.spawnPoints.map((p, i) => ({ node: `sp${i}`, name: p.name })),
  governor,
});
game.jobs = jobs;
const jobRotation = ['errand', 'depot', 'trike', 'paper-route', 'commission', 'crew-job'];
let receiptsSeen = 0;

// --- Closure Lane A: the quest log + the mission book -------
// quests.js is the data layer the audit found ABSENT: offers,
// active jobs with progress, completion records (game.quests),
// and the authored missions driven by their data file
// (game.missions; the raw defs ride game.missionData for the
// jam layer's delegation — see observeJamMissions below).
// Mission rewards are authored in dollars; the conversion to
// the governor's cents happens here, at the QUEST_DIALS dial,
// and lands as a cash-handled transition through the sync
// client like every other earning in the loop.
const questLog = createQuestLog();
const missionBook = createMissionBook({
  onReward: ({ missionId, reward, record }) => {
    const tag = record?.outcome ? `${missionId}:${record.outcome}` : missionId;
    const cents = Math.round((reward.cash || 0) * QUEST_DIALS.rewardCentsPerDollar);
    if (cents > 0) {
      character.cash += cents;
      proposeViaSync({ type: 'cash-handled', amount: cents, source: `mission:${tag}` });
    }
    // An authored reward is more than a number in a text
    // file: rep and a faction meter move through the same
    // governor door every other earning in the loop uses, so
    // a mission's consequence is a receipt in a verified
    // chain (replayable, persisted with the chains) rather
    // than a value in memory. A branch pays its own branch.
    if (Number.isInteger(reward.rep) && reward.rep !== 0) {
      proposeViaSync({ type: 'rep-grant', amount: reward.rep, source: `mission:${tag}` });
    }
    const adjust = reward.factionAdjust;
    if (adjust && FACTION_IDS.includes(adjust.faction) && Number.isInteger(adjust.delta) && adjust.delta !== 0) {
      proposeViaSync({
        type: 'faction-adjust',
        faction: adjust.faction,
        delta: adjust.delta,
        source: adjust.source || `mission:${tag}`,
      });
    }
    if (cents > 0) savePlayerNow();
    UI.showPrompt(`Mission complete: ${missionId}${record?.outcome ? ` (${record.outcome})` : ''} (+${cents}¢).`);
  },
});
game.quests = questLog;
game.missions = missionBook;
game.missionData = MISSION_DEFS;

// --- S6a INTEGRATION: THE CLOSURE IN THE SHIPPED LOOP -------
// Wave 1 built every system at module level; this block is
// the loop wiring the lanes spec'd in their receipts
// (CLOSURE-DEALING Unit 5, CLOSURE-WITNESS hookups,
// CLOSURE-BODY host specs, CLOSURE-JOBS Unit 4, CLOSURE-SHELL
// named items). The seams are functions on the game object:
// v1.js's interact/action call them before their own routing
// (the game.onDeath pattern), so a key press and a test drive
// the same code. Receipt: receipts/S6A-INTEGRATION.md.

// The governor door the closure systems propose through:
// totals read the real fold; propose rides the sync client
// (applied locally at once, queued for settlement, persisted
// with the chains) — the tryPromote facade's shape, shared.
const governorDoor = {
  totals: () => governor.totals(),
  propose: (transition) => proposeViaSync(transition),
};

// Lane C: the effect state (buffs, the use log) boots beside
// survival; tickEffects runs in stepIntegration.
const fx = createEffectState();
game.effects = fx;

// --- Unit 1: dealing in the loop (Lane B Unit 5) -----------
// The street-tax registry arrives with the merch data
// (async); the live record's byZone is re-read from the
// registry in stepIntegration, so a sale settles under the
// tax whenever the registry has landed — accrualFor reads
// byZone at serve time, never at boot.
const streetTaxLive = { byZone: {} };
const dealing = createDealing({
  governor: governorDoor, economy: V1Economy, jamEconomy: JamEconomy,
  streetTax: streetTaxLive,
});
game.dealing = dealing;

// One seed family for the day's dealt content: the jam
// queue, the food lines, the dig nights, the waves.
let tonightSeed = `${dayCycle.dayKey() || 'day'}:${game.day}`;
let foodLine = createFoodLine(Map.places, tonightSeed);
game.foodLine = foodLine;

function refreshDayDeals() {
  tonightSeed = `${dayCycle.dayKey() || 'day'}:${game.day}`;
  dealing.initJam(tonightSeed, game.day);
  foodLine = createFoodLine(Map.places, tonightSeed);
  game.foodLine = foodLine;
}
dealing.initJam(tonightSeed, game.day);

// --- Unit 3: witnesses in the loop (Lane G hookups) --------
const witnesses = createWitnessSystem({ governor: governorDoor, bus: gameBus });
game.witnesses = witnesses;

// Live crime acts: an act is registered when it resolves and
// observed per step while its window stands, under a stable
// id, so exposure accumulates exactly as Lane G spec'd.
let actSeq = 0;
const liveActs = [];
function registerAct(kind, x, y, seconds) {
  actSeq += 1;
  liveActs.push({ id: `act-${actSeq}`, kind, x, y, left: seconds });
  return actSeq;
}
game.registerAct = registerAct;
// v1.js emits its acts on the bus (the swing verb); the loop
// owns the registry, so they land here.
gameBus.on('loop-act', (record) => {
  const act = record?.payload || record;
  if (act && act.kind) {
    registerAct(act.kind, act.x ?? Player.x, act.y ?? Player.y, act.kind === 'violence' ? 1.2 : 2);
  }
});

// Suspicion lives in the jam state (v1 owns it); the closure
// systems return heat and the HOST adds it — Lane B's rule.
function addSuspicion(delta) {
  const jam = V1.getDebugState().state;
  if (jam && Number.isFinite(delta)) {
    jam.suspicion = Math.min(100, Math.max(0, jam.suspicion + delta));
  }
}
game.addSuspicion = addSuspicion;

function zoneAtPlayer() {
  const zone = zoneAtAll(Player.x, Player.y);
  return zone ? zone.id : null;
}

// --- Unit 8: the pool bridge --------------------------------
// Stall buys (v1-merch) land in the JAM inventory; the
// dealing system's bagFromCatalog reads the v1-economy
// book. The bridge is one conversion at the dealing
// boundary: jam-held product units move into the book,
// receipted by the book's own ledger (reason 'pool-bridge'),
// and the jam count zeroes — a unit exists in exactly one
// pool after the crossing, never both, never neither.
const PRODUCT_ITEM_IDS = ['green_label', 'black_market', 'weed'];
function bridgeJamProduct() {
  const jam = V1.getDebugState().state;
  const moved = {};
  if (!jam) return { moved };
  for (const itemId of PRODUCT_ITEM_IDS) {
    const n = jam.inventory[itemId] || 0;
    if (n > 0) {
      jam.inventory[itemId] = 0;
      V1Economy.addItem(itemId, n, 'pool-bridge', 'jam-inventory');
      moved[itemId] = n;
    }
  }
  return { moved };
}
game.loopBridgeProduct = bridgeJamProduct;

// --- the serve prompt + the sale ----------------------------
// Lane B Unit 5.2, verbatim shape. The queue lives at the
// stall (the jam engine draws it there), so the spec's two
// standings — at the stall, beside a queued buyer — are one
// place in the shipped geometry: isNearStall is the read.
function servePromptState() {
  const queue = dealing.queue().filter((o) => o.state === 'waiting' || !o.state);
  if (!queue.length) return null;
  if (!JamEconomy.isNearStall(Player)) return null;
  return { order: queue[0], holdings: dealing.getHoldings() };
}

function servePromptText(st) {
  const bags = st.holdings.bags.map((bag) => {
    const check = dealing.inspectBag(bag);
    return `${bag.product} ${check.trueGrams}g ${check.purityRead}`;
  });
  return `E serve ${st.order.alias || st.order.buyerId} — wants ${st.order.product} · you hold: ${bags.length ? bags.join(', ') : 'nothing'}`;
}

function loopServe() {
  const st = servePromptState();
  if (!st) return false;
  bridgeJamProduct();
  let holdings = dealing.getHoldings();
  if (!holdings.bags.length) {
    const itemId = PRODUCT_ITEM_IDS.find((id) => (V1Economy.inventory[id] || 0) > 0);
    if (itemId) dealing.bagFromCatalog(itemId, `${tonightSeed}:serve`);
    holdings = dealing.getHoldings();
  }
  // The press is claimed only when a serve can actually be
  // attempted — a bag in hand (the gate's refusal and the
  // wrong-bag return are then the press's real outcomes).
  // Empty-handed at the stall, E belongs to the jam's own
  // targets (the ball, the dog, the dirt) — a refusal
  // prompt must never eat somebody else's interaction.
  if (!holdings.bags.length) return false;
  const bag = holdings.bags.find((b) => b.product === st.order.product) || holdings.bags[0];
  const sale = dealing.serveNext({
    bagId: bag ? bag.id : null,
    zoneId: zoneAtPlayer(),
    lawLevel: Factions.patrolPressure(governor).level,
    minutes: 1,
  });
  if (sale.heat) addSuspicion(sale.heat.delta);
  if (!sale.ok) {
    if (sale.code === 'dealing-gated') {
      UI.showPrompt(`The queue refuses you: dealing needs ${sale.gate?.required || 'T2'} standing.`);
    } else if (sale.code === 'no-bag-held') {
      UI.showPrompt('Nothing to serve with. Buy product first — a dealer, a stall, Eli, Tina.');
    } else {
      UI.showPrompt(`No sale: ${sale.outcome || sale.code}`);
    }
    return true;
  }
  registerAct('dealing', Player.x, Player.y, 2.5);
  if (sale.outcome === 'served') {
    UI.showPrompt(`Served ${sale.bag.product} — $${sale.dollars}.${sale.hotShot ? ' It was cut. The LAW meter heard about it.' : ''}`);
  } else if (sale.outcome === 'burned') {
    registerAct('burn', Player.x, Player.y, 2.5);
    game.journal.burns.push(`Burned at the stall: the ${sale.bag.product} read as fake. DEALERS −30, rep −10.`);
    if (!waves.summons.burn) {
      waves.summons.burn = true;
      waves.summons.pending = true; // the court's first trigger (Unit 6)
    }
    UI.showPrompt('BURNED — the buyer read the fake at handoff. DEALERS −30, rep −10. The account remembers.');
  }
  return true;
}
game.loopServe = loopServe;

// --- dealer + vendor seams (Lane B Unit 5.3/5.4) -----------
// The two-step dealer flow's loop side: inspect deals the
// bag behind the ask and returns its check BEFORE money
// moves; commit re-deals the same seed — the same bag.
function dealerSeedFor(body) { return `${tonightSeed}:${body.id || body.name}`; }
game.loopDealerInspect = (body) => dealing.inspectDealerOffer(body, dealerSeedFor(body));
game.loopDealerCommit = (body, trust) => {
  // The goof economy's first rung, as a gate: a dealer who
  // heard the word has closed the blanket — no dealer trade
  // settles until the court prices the word (the CHOSE
  // handler below stands the mark; the court's end clears
  // it). The check can still be READ (inspect is ungated);
  // the blanket is about settlement, not sight.
  if (waves.goof?.blanketClosed) {
    UI.showPrompt('The blanket is closed to you. The word you spoke is unpriced — the grandmothers\' court clears it, nothing else does.');
    return { ok: false, code: 'blanket-closed' };
  }
  // The step-2 press IS the trust decision: the player saw
  // the check at step 1 and pressed E again instead of
  // walking (walking away is the walk — distance clears
  // the pending offer). commitDealerBuy's own default is
  // the walk, so the seam defaults trust on; only an
  // explicit false walks.
  const result = dealing.commitDealerBuy(body, dealerSeedFor(body), { trust: trust !== false });
  if (result.heat) addSuspicion(result.heat.delta);
  // A public deal is a dealing act (Unit 3: the acts are
  // fed by unit 1's surfaces) — registered where it
  // happened, at the dealer's position, where the census
  // actually stands. (The serve's act registers at the
  // stall; see the receipt for the stall's witness
  // geometry.)
  if (result.ok) registerAct('dealing', body.x, body.y, 2.5);
  return result;
};
game.loopVendorBuy = (body, itemId) => {
  // Eli + Tina sell off the blanket too (DEALERS both) —
  // the closed blanket closes their ledgers with it.
  if (waves.goof?.blanketClosed) {
    return { ok: false, code: 'blanket-closed', message: 'the blanket is closed to you until the court clears the word you spoke' };
  }
  const vs = Entities.vendorStateFor ? Entities.vendorStateFor(body) : null;
  if (!vs) return { ok: false, code: 'no-vendor-state' };
  return dealing.buyFromVendor(vs, itemId);
};

// --- the dig verb (Lane B Unit 5.5) -------------------------
// Population bodies at night are the sleeper surface the
// spec names. Space plans first (the read IS the resolve's
// own math), Space again confirms.
let pendingDig = null;
function isNightHour(hour) { return hour >= 21 || hour < 5; }
function sleeperNear() {
  if (!isNightHour(game.hour)) return null;
  const bodies = Array.isArray(game.npcBodies) ? game.npcBodies : [];
  // Wave-3: dealt standing presences (the stall crowd, the
  // grandmothers) stand awake on purpose — a body the deal
  // marks `standing` is never a sleeper, however close it
  // stands. (The spawner's cast carries no such mark; its
  // bodies remain the dig surface S6a named.)
  return bodies.find((b) => b.standing !== true
    && Math.hypot(b.x - Player.x, b.y - Player.y) <= 60) || null;
}
function loopDigStep() {
  const body = sleeperNear();
  if (!body) { pendingDig = null; return false; }
  const night = dealNight(tonightSeed);
  const spot = { id: `sleeper:${body.id}`, x: body.x, y: body.y, tier: 'street' };
  const hour = Math.floor(game.hour);
  if (!pendingDig || pendingDig.bodyId !== body.id) {
    const plan = dealing.planDig({ night, spot, hour });
    pendingDig = { bodyId: body.id, plan };
    UI.showPrompt(`Dig ${body.name || 'the sleeper'}? ${plan.riskRead} — Space again to dig.`);
    return true;
  }
  pendingDig = null;
  // The sleeper's cash is dealt by the host from the night
  // seed (Lane B's spec) — the same seed deals the same purse.
  const cash = 5 + Math.floor(createSeededRng(`dig-cash:${tonightSeed}:${body.id}`)() * 40);
  const sleeper = { name: body.name || 'a sleeper', cash };
  const result = dealing.resolveDig({
    night, spot, hour, sleeperAccount: { dreamStains: [] }, sleeper,
  });
  if (result.heat) addSuspicion(result.heat.delta);
  registerAct('digging', Player.x, Player.y, 3);
  if (result.ok) {
    game.journal.legit.push(`Dug ${sleeper.name} for $${result.stolen}. The dream stain names the player as the digger.`);
    UI.showPrompt(`Dug $${result.stolen} off ${sleeper.name}. The dream stain names you.`);
  } else {
    UI.showPrompt('Spotted digging — nothing taken, and the block saw.');
  }
  return true;
}
game.loopDigStep = loopDigStep;

// --- the eat/use verb (Lane C host spec) --------------------
// Hold food — from a vendor, a till, Mira, or the line — and
// use it. The host removes the unit from whichever pool
// holds it (the verb is purse-blind, per Lane C's proof) and
// folds the item's data through useItem; a refused use puts
// the unit back.
const CONSUMABLE_IDS = ['meal', 'soup', 'snack', 'coffee', 'energy_drink', 'weed', 'acid', 'cigarettes', 'naloxone'];
function heldPool(itemId) {
  if ((V1Economy.inventory[itemId] || 0) > 0) return 'book';
  const jam = V1.getDebugState().state;
  if (jam && (jam.inventory[itemId] || 0) > 0) return 'jam';
  return null;
}
function loopEat(itemId) {
  const pool = heldPool(itemId);
  if (!pool) return false;
  if (pool === 'book') V1Economy.removeItem(itemId, 1, 'eat', 'player');
  else V1.getDebugState().state.inventory[itemId] -= 1;
  const receipt = useItem(fx, survival, Player.stats, itemId);
  if (!receipt.ok) {
    if (pool === 'book') V1Economy.addItem(itemId, 1, 'eat-refused', 'player');
    else V1.getDebugState().state.inventory[itemId] += 1;
    UI.showPrompt(`Cannot use ${itemId}: ${receipt.code}.`);
    return true;
  }
  const deltas = receipt.deltas
    ? Object.entries(receipt.deltas).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(' · ')
    : (receipt.special || 'used');
  UI.showPrompt(`Used ${itemId}: ${deltas}.`);
  return true;
}
game.loopEat = loopEat;
game.loopEatHeld = () => {
  for (const itemId of CONSUMABLE_IDS) if (heldPool(itemId)) return loopEat(itemId);
  return false;
};

// --- the lethal-damage door (Lane C Unit 3) -----------------
// v1.js's damage funnel routes here: a survivable lethal hit
// leaves the body DOWNED at 1 HP (the ambulance's dispatch
// flag) instead of dead; a killing hit names its cause for
// the stain. Player.stats IS the vitals pool.
game.loopDamage = (amount, cause) => {
  const result = receiveDamage(fx, survival, Player.stats, amount, cause);
  if (cause && amount > 0) game.lastDeathCause = cause;
  if (result.downed) UI.showPrompt('You are DOWN. Whether you get up is the block\'s business now.');
  return result;
};

// --- the witness counterplay (Lane G hookup 2) --------------
// Reach the witness first: E on a body whose report is still
// travelling stops it cold.
game.loopWitnessReach = (body) => {
  const id = body?.id ?? body?.npcId ?? body?.name;
  if (id == null) return false;
  const stopped = witnesses.interrupt(String(id));
  if (stopped) UI.showPrompt('You reach them first. The report dies in their pocket.');
  return stopped;
};

// --- Unit 6: the waves, dawn-dealt --------------------------
// Lane E's encounters-waves.json, consumed: the summons, the
// standing, the searchlight, the grey car. Everything is
// dealt at settlement from the day seed — no scripts, no
// rolls at trigger time.
const waves = {
  summons: { pending: false, burn: false, deathNight: false, benchSight: false },
  goof: null, // the spoken word's account: { day, speeches, heardBy (dealer/grandmother/tribe/law), blanketClosed, adjudicated, tribeAnswered }
  treaty: false,
  courtClosed: false, closureOutreach: false,
  cps: null, greyCar: null, takings: 0, blockProtected: false, lastGreyCarDay: -10,
};
game.waves = waves;

function courtAnchor() {
  const bench = zonesByKind('benches')[0];
  return bench?.centroid || Map.spawnPoints[0];
}
function witnessedGround(x, y) {
  const radius = waves.blockProtected ? 220 : 110;
  const anchor = courtAnchor();
  if (Math.hypot(x - anchor.x, y - anchor.y) <= radius) return true;
  const frontage = Map.spawnPoints[0]; // the lit Carnegie frontage
  return Math.hypot(x - frontage.x, y - frontage.y) <= radius;
}
function nearestWitnessDistance(x, y) {
  const anchor = courtAnchor();
  const frontage = Map.spawnPoints[0];
  return Math.min(Math.hypot(x - anchor.x, y - anchor.y), Math.hypot(x - frontage.x, y - frontage.y));
}

function dealWaves(nightKey, stainsTonight) {
  if (stainsTonight > 0 && !waves.summons.pending && !waves.courtClosed) {
    waves.summons.pending = true;
    waves.summons.deathNight = true; // dawn after a night the block lost somebody
  }
  if (waves.courtClosed && waves.closureOutreach) {
    waves.courtClosed = false;
    waves.closureOutreach = false;
    game.journal.legit.push('A dawn and an outreach shift later, the court will hear you again.');
  }
  const rng = createSeededRng(`waves:${nightKey}`);
  // The searchlight: the sleep bag's own proportions — one
  // sweep card in four nights (sleep.js sweepBag 1:3).
  if (rng() < 0.25) {
    const blanket = zoneById('merch_block_south');
    const route = [Map.spawnPoints[0], blanket?.centroid, Map.spawnPoints[2]]
      .filter(Boolean).map((p) => ({ x: p.x, y: p.y }));
    waves.cps = { filed: 0, route, t: rng(), x: route[0].x, y: route[0].y };
    UI.showPrompt('A tiny phone rings somewhere: tonight, a searchlight walks the block.');
  } else {
    waves.cps = null;
  }
  // The grey car: rare, never two nights running — horror
  // is dealt, not rolled (the data file's own doctrine).
  if (game.day - waves.lastGreyCarDay > 1 && rng() < 0.2) {
    waves.lastGreyCarDay = game.day;
    const street = Map.crossStreets[Math.floor(rng() * Map.crossStreets.length)] || Map.crossStreets[0];
    waves.greyCar = { x: street.centerX + 60, y: street.centerY ?? Map.spawnPoints[0].y, broken: false };
    UI.showPrompt('A tiny phone rings somewhere: tonight, do not walk the dark side alone.');
  } else {
    waves.greyCar = null;
  }
}

// TAKEN — the ministry and the car take the same price: one
// day, everything carried that was not legal, never the name.
function takenBy(who) {
  for (const bag of dealing.getHoldings().bags) dealing.loseBag(bag.id, `${who}-taken`);
  for (const [itemId, qty] of Object.entries(dealing.getHoldings().goods)) {
    dealing.loseGoods(itemId, qty, `${who}-taken`);
  }
  for (const itemId of PRODUCT_ITEM_IDS) {
    const n = V1Economy.inventory[itemId] || 0;
    if (n > 0) V1Economy.removeItem(itemId, n, `${who}-taken`, who);
  }
  waves.takings += 1;
  if (waves.takings >= 3 && !waves.blockProtected) {
    waves.blockProtected = true; // the block escalates: witness stance range doubles
    game.journal.legit.push('Three takings. The block starts hiding you on its own — witnessed ground reaches twice as far now.');
  }
  waves.cps = null;
  waves.greyCar = null;
  Player.x = Map.spawnPoints[0].x;
  Player.y = Map.spawnPoints[0].y;
  game.journal.burns.push(who === 'cps'
    ? 'TAKEN by the ministry searchlight. One day gone; what you carried that was not legal is gone. Your name is not.'
    : 'The grey car took the day. You wake at Carnegie with soup and a form-shaped hole in the week. Your name is not taken.');
  game.day += 1;
  settleNight(`${who}-taken:day-${game.day - 1}`);
  UI.showPrompt(who === 'cps'
    ? 'TAKEN. The ministry takes the day — never your name.'
    : 'You wake at Carnegie. The day is gone. Your name is not.');
}

const CPS_BEAM_PX_PER_S = 420 / 45; // sleep.js sweep speed, at the jam clock's 45 s per game-hour
function waveTick(dt) {
  const night = isNightHour(game.hour);
  if (waves.cps && night && waves.cps.route.length > 1) {
    const cps = waves.cps;
    // The beam walks its dealt route (Cordova → the blanket
    // → Pender), back and forth, all night.
    const legs = [];
    let total = 0;
    for (let i = 0; i + 1 < cps.route.length; i += 1) {
      const len = Math.hypot(cps.route[i + 1].x - cps.route[i].x, cps.route[i + 1].y - cps.route[i].y);
      legs.push(len); total += len;
    }
    if (total > 0) {
      cps.t = (cps.t + (CPS_BEAM_PX_PER_S * dt) / total) % 2;
      const tt = cps.t > 1 ? 2 - cps.t : cps.t;
      let at = tt * total;
      for (let i = 0; i < legs.length; i += 1) {
        if (at <= legs[i] || i === legs.length - 1) {
          const f = legs[i] > 0 ? Math.min(1, at / legs[i]) : 0;
          cps.x = cps.route[i].x + (cps.route[i + 1].x - cps.route[i].x) * f;
          cps.y = cps.route[i].y + (cps.route[i + 1].y - cps.route[i].y) * f;
          break;
        }
        at -= legs[i];
      }
    }
    // Contact is exposure × time inside the cone; witnessed
    // ground (a standing grandmother's reach) stops the fill.
    const d = Math.hypot(Player.x - cps.x, Player.y - cps.y);
    if (d <= 110 && !witnessedGround(Player.x, Player.y)) {
      cps.filed = Math.min(1, cps.filed + dt / 12);
      if (cps.filed >= 1) { takenBy('cps'); return; }
    } else {
      cps.filed = Math.max(0, cps.filed - dt / 24);
    }
  }
  const car = waves.greyCar;
  if (car && night) {
    const d = Math.hypot(Player.x - car.x, Player.y - car.y);
    if (d < 220 && witnessedGround(Player.x, Player.y)) {
      waves.greyCar = null;
      game.journal.legit.push('The grey car left at the speed of shame. Witnessed ground broke it.');
      UI.showPrompt('The grey car leaves. Witnessed ground is armour.');
    }
  }
}

// The summons, answered: E at the benches while a summons
// stands convenes the court where it stands — the authored
// grandmother-court tree through the dialogue engine, with
// the session's DEALERS meter (the engine folds it itself).
function loopCourt() {
  if (!waves.summons.pending || waves.courtClosed) return false;
  const anchor = courtAnchor();
  // Wave-3 Unit 3: the court convenes where a grandmother
  // STANDS, when one stands near — the census body herself,
  // not a synthetic name at the anchor. The anchor body
  // remains the fallback for the hours the benches stand
  // empty (a burn summons at 3 AM still has a court).
  const gran = (game.npcBodies || []).find((b) => b.type === 'grandmother'
    && Math.hypot(Player.x - b.x, Player.y - b.y) <= 130);
  if (!gran && Math.hypot(Player.x - anchor.x, Player.y - anchor.y) > 110) return false;
  const body = gran
    ? { id: gran.id, name: gran.name, x: gran.x, y: gran.y }
    : { id: 'grandmother-court', name: 'THE GRANDMOTHERS', x: anchor.x, y: anchor.y };
  const started = Entities.startDialogue ? Entities.startDialogue(body, 'grandmother-court') : null;
  if (started && started.outcome === 'started') {
    waves.summons.pending = false; // convened; the tree's end decides treaty or closure
    return true;
  }
  return false;
}
game.loopCourt = loopCourt;

// The grey car's offer, accepted: E at the car, off
// witnessed ground. On witnessed ground the offer cannot
// be made at all — distance to witnesses is the mechanic.
function loopGreyCar() {
  const car = waves.greyCar;
  if (!car || !isNightHour(game.hour)) return false;
  if (Math.hypot(Player.x - car.x, Player.y - car.y) > 46) return false;
  if (witnessedGround(Player.x, Player.y)) return false;
  takenBy('grey-car');
  return true;
}
game.loopGreyCar = loopGreyCar;

// The court's verdict lands on the bus: treaty or closure
// ride the tree's own ends (the choices the player made).
gameBus.on(DIALOGUE_EVENTS.ENDED, (record) => {
  const ended = record?.payload || record;
  if (!ended || ended.treeId !== 'grandmother-court') return;
  // The court is the only body that can invoice the word:
  // a standing goof is adjudicated by the hearing itself,
  // whatever the verdict — treaty or closure, the word has
  // been priced, and the blanket reopens.
  if (waves.goof && !waves.goof.adjudicated) {
    waves.goof.adjudicated = true;
    waves.goof.blanketClosed = false;
    game.journal.legit.push('The court heard the word and priced it. The blanket opens again; the block does not forget, it files.');
  }
  // The engine records choices as { nodeId, optionId } —
  // read the option ids. (As shipped, this handler compared
  // the records against bare strings, so no verdict could
  // ever land: the treaty never granted and the closure
  // never closed. Found by the last-remainders lane, in the
  // machinery the goof's adjudication rides.)
  const choseIds = (ended.choices || []).map((c) => (typeof c === 'string' ? c : c?.optionId));
  if (choseIds.includes('treaty')) {
    waves.treaty = true;
    game.journal.legit.push('The grandmothers granted the treaty: bench-watched sleep and blanket price protection stand.');
  } else if (choseIds.includes('refuse')) {
    waves.treaty = false;
    waves.courtClosed = true;
    waves.closureOutreach = false;
    game.journal.burns.push('The court closed. No treaty until a dawn passes and an outreach shift is worked.');
  }
});

// --- the spoken goof (waves data: goof-economy) ----------
// The word is a dialogue CHOICE — dealer-court and law-stop
// carry the 'goof' option — and the CHOSE record is the
// speech act: a debt issued against the speaker's own life,
// resolved by who HEARS it, in the data's escalation order:
//   (1) a dealer who hears it closes their blanket until a
//       court clears it (the gates at loopDealerCommit /
//       loopVendorBuy above; the court's end, above,
//       reopens it);
//   (2) the nearest grandmother convenes the court — the
//       summons stands here, loopCourt convenes it where a
//       grandmother stands (the anchor is the fallback);
//   (3) a tribe member who hears it with no grandmother in
//       earshot answers it physically — the jam
//       confrontation's own path (dialogue.js LINES:
//       confrontation.insult / confrontation.stab): a
//       knife through the lethal-damage door, cause
//       'rival'. Wave-4 dealt the tribes their bodies
//       (rock / down / side, npc.js dealTribes), so this
//       rung has hearers now; a grandmother in earshot is
//       the only thing that stands between the word and
//       the answer — the court prices it instead;
//   (4) the law who hears it takes the player in first —
//       arrest as rescue (dlg-065), confiscation as usual.
// The word is never rolled and never expires on its own:
// it cannot be unspoken, only adjudicated.
const GOOF_EARSHOT_PX = WITNESS_DIALS.noiseRadiusPx.loud; // Lane G's loud noise radius — a shouted word carries like a shout (DEAD-FRAME SWEEP 2026-11-24: read from WITNESS_DIALS, restated there in metres × the world's one scale — never a second literal)
function speakGoof(treeId) {
  const bodies = Array.isArray(game.npcBodies) ? game.npcBodies : [];
  const heardBy = { dealer: treeId === 'dealer-court', grandmother: false, tribe: false, law: treeId === 'law-stop' };
  for (const b of bodies) {
    if (Math.hypot(b.x - Player.x, b.y - Player.y) > GOOF_EARSHOT_PX) continue;
    if (b.type === 'grandmother') heardBy.grandmother = true;
    // The Connection IS the dealer above the dealers —
    // his ear closes the blanket like any dealer's.
    else if (b.type === 'dealer' || b.type === 'connection') heardBy.dealer = true;
    else if (b.tribe) heardBy.tribe = true;
    else if (b.type === 'law') heardBy.law = true;
  }
  if (!waves.goof) {
    waves.goof = {
      day: game.day, speeches: 0,
      heardBy: { dealer: false, grandmother: false, tribe: false, law: false },
      blanketClosed: false, adjudicated: false, tribeAnswered: 0,
    };
  }
  const goof = waves.goof;
  goof.speeches += 1;
  // A new speech is a new debt: an old adjudication priced
  // the old word, not this one.
  goof.adjudicated = false;
  goof.heardBy.dealer = goof.heardBy.dealer || heardBy.dealer;
  goof.heardBy.grandmother = goof.heardBy.grandmother || heardBy.grandmother;
  goof.heardBy.tribe = goof.heardBy.tribe || heardBy.tribe;
  goof.heardBy.law = goof.heardBy.law || heardBy.law;
  // (1) the blanket closes.
  if (heardBy.dealer) goof.blanketClosed = true;
  // (2) the court is called in.
  if (!waves.courtClosed) {
    waves.summons.pending = true;
    waves.summons.goof = true;
  }
  // (3) a tribe hand answers — unless a grandmother heard
  // it too, in which case the word is the court's, and
  // the tribes hold their hands for her sentence. The
  // answer is the jam confrontation's own weight (the
  // rival's hit: 10, cause 'rival') through the lethal-
  // damage door, and the journal keeps the jam's words
  // for it — confrontation.insult, then confrontation.stab.
  if (heardBy.tribe && !heardBy.grandmother) {
    goof.tribeAnswered = (goof.tribeAnswered || 0) + 1;
    game.journal.burns.push('You insulted them. They pulled a knife! STABBED! Choose your words more carefully. (A tribe hand answered the word before the court could price it.)');
    game.loopDamage(10, 'rival');
  }
  // (4) the law takes you in before the corner can.
  if (heardBy.law) {
    for (const bag of dealing.getHoldings().bags) dealing.loseBag(bag.id, 'arrest-confiscation');
    for (const [itemId, qty] of Object.entries(dealing.getHoldings().goods)) {
      dealing.loseGoods(itemId, qty, 'arrest-confiscation');
    }
    game.journal.burns.push('Sergeant Park took you in before the corner took you apart — the word, confiscated as usual. Arrest as rescue.');
  }
  game.journal.burns.push(`You said it. Out loud${heardBy.grandmother ? ', in front of a grandmother' : ''}. The block heard; the court will price it.`);
  UI.showPrompt('The word is out. It cannot be unspoken — only adjudicated.');
}
gameBus.on(DIALOGUE_EVENTS.CHOSE, (record) => {
  const chose = record?.payload || record;
  if (!chose || chose.optionId !== 'goof') return;
  speakGoof(chose.treeId);
});

// The standing prompt for the closure surfaces, in S4's
// one-prompt discipline: the haunt pointer (a canvas record)
// outranks all of these and is untouched; among prompts the
// court outranks the car, the car outranks the stall, the
// stall outranks the dig.
function loopPrompt() {
  if (waves.summons.pending && !waves.courtClosed) {
    const anchor = courtAnchor();
    const nearGran = (game.npcBodies || []).some((b) => b.type === 'grandmother'
      && Math.hypot(Player.x - b.x, Player.y - b.y) <= 110);
    if (nearGran || Math.hypot(Player.x - anchor.x, Player.y - anchor.y) <= 110) {
      return 'The grandmothers are calling you in. E answer the summons.';
    }
  }
  const car = waves.greyCar;
  if (car && isNightHour(game.hour)) {
    const d = Math.hypot(Player.x - car.x, Player.y - car.y);
    if (d <= 90 && !witnessedGround(Player.x, Player.y)) {
      return `A grey car, engine off. “Room. Shower. A meal. A charger.” Witnesses: ${Math.round(nearestWitnessDistance(Player.x, Player.y))}px — E get in · lit ground breaks it.`;
    }
  }
  const st = servePromptState();
  if (st) return servePromptText(st);
  if (pendingDig) return 'Space dig — the read was the resolve\'s own math.';
  if (sleeperNear()) return 'Space dig the sleeper — the night is dealt, and the read comes first.';
  return null;
}

// Painting watcher (Lane B Unit 5.6): a completed piece is
// a stroke landing in the spray module's book; the heat is
// trust.js's exposure algebra, and the piece is a witness act.
let sprayStrokeCount = 0;
function watchPainting() {
  const dbg = Spray.getDebug ? Spray.getDebug() : null;
  let count = 0;
  if (dbg?.strokes) for (const arr of dbg.strokes.values()) count += arr.length;
  if (count > sprayStrokeCount) {
    const heat = Trust.exposureFor('painting', {
      lawLevel: Factions.patrolPressure(governor).level, minutes: 2,
    });
    if (heat) addSuspicion(heat.delta * (count - sprayStrokeCount));
    registerAct('painting', Player.x, Player.y, 3);
  }
  sprayStrokeCount = count;
}

// The player's exposure profile for this step (Lane G
// hookup 2): stealth.visibilityOfBody over the dealt light
// (Lane F's darkness on the game clock), the step's own
// speed, and whether product rides in the open hand.
let lastWitnessPos = null;
function computeExposure(dt) {
  let speed = 0;
  if (lastWitnessPos) {
    speed = Math.hypot(Player.x - lastWitnessPos.x, Player.y - lastWitnessPos.y) / Math.max(dt, 1e-6);
  }
  lastWitnessPos = { x: Player.x, y: Player.y };
  const light = 1 - darknessAt(Number.isFinite(game.hour) ? game.hour : 12);
  return visibilityOfBody(
    { vx: speed, vy: 0, carryingOpenly: dealing.getHoldings().bags.length > 0 },
    light,
  );
}

// The boards are browsable offers in the log: errand postings
// and commission offers register by id (idempotent — a board
// refresh updates faces, never duplicates). Jobs taken any
// other way register at start. jobOfferIds maps a running
// job back to the offer its completion closes.
const jobOfferIds = new globalThis.Map(); // Map is the game-map module here
function syncQuestOffers() {
  for (const post of jobs.board) {
    questLog.offer({
      id: post.id, kind: 'errand', payCents: post.payCents,
      title: `Errand: ${post.item} — ${post.fromName} → ${post.toName}`,
    });
  }
  for (const def of jobs.commissions) {
    questLog.offer({
      id: def.id, kind: 'commission', payCents: def.payCents, giver: def.giver,
      title: `Commission (${def.giver}): ${def.fromName} → ${def.toName}`,
    });
  }
}
syncQuestOffers();

function nearestJobNode(x, y) {
  let best = jobNodes[0].id;
  let bestD = Infinity;
  for (const n of jobNodes) {
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { bestD = d; best = n.id; }
  }
  return best;
}

function cycleJob() {
  if (jobs.activeJobs().length) {
    UI.showPrompt('A job is already running — finish it first.');
    return;
  }
  const kind = jobRotation.shift();
  jobRotation.push(kind);
  const from = nearestJobNode(Player.x, Player.y);
  let result;
  let offerId = null;
  if (kind === 'errand') {
    const post = jobs.board[0];
    offerId = post ? post.id : null;
    result = post
      ? jobs.startErrand(character, post.id, from)
      : { ok: false, code: 'empty-board' };
  } else if (kind === 'depot') {
    result = jobs.startDepotRun(character, from, ['sp0', 'sp4'], 'sp1');
  } else if (kind === 'trike') {
    result = jobs.startTrikeShift(character, from);
  } else if (kind === 'paper-route') {
    result = jobs.startPaperRoute(character, from);
  } else if (kind === 'commission') {
    const def = jobs.commissions[0];
    offerId = def ? def.id : null;
    result = def
      ? jobs.startCommission(character, def.id, from)
      : { ok: false, code: 'empty-board' };
  } else {
    result = jobs.startCrewJob(character, from);
  }
  if (result.ok) {
    // The quest log tracks the run: board offers accept by
    // their board id; the rest register under the job's id.
    if (!offerId) {
      offerId = result.job.id;
      questLog.offer({ id: offerId, kind, title: `Job: ${kind} (${result.job.id})` });
    }
    questLog.accept(offerId, { jobId: result.job.id });
    jobOfferIds.set(result.job.id, offerId);
  }
  UI.showPrompt(result.ok
    ? `Job started: ${kind} (${result.job.id}). It runs the route — watch your purse.`
    : `${kind} unavailable: ${result.code}${result.need ? ` — needs ${result.need}` : ''}${result.gate ? ` — gate ${result.gate}` : ''}`);
}

function collectJobReceipts() {
  while (receiptsSeen < jobs.receipts.length) {
    const receipt = jobs.receipts[receiptsSeen];
    receiptsSeen += 1;
    const transition = transitionFromReceipt(receipt);
    if (transition) proposeViaSync(transition);
    // A commission's receipt carries its giver's faction
    // action: proposed flat through the same door, so the
    // meters move by the dials' own effects.
    if (receipt.factionAction) {
      proposeViaSync({ type: 'faction-action', action: receipt.factionAction });
    }
    // S6a Unit 6: an outreach-giver commission is the
    // outreach shift the closed court waits for (with a dawn).
    if (waves.courtClosed && receipt.kind === 'commission' && receipt.factionAction === 'outreach-work') {
      waves.closureOutreach = true;
    }
    // The quest log closes the run's entry with its pay.
    const offerId = jobOfferIds.get(receipt.jobId);
    if (offerId) {
      questLog.complete(offerId, { paidCents: receipt.paidCents ?? receipt.cashHandled ?? 0 });
      jobOfferIds.delete(receipt.jobId);
    }
    if (receipt.kind === 'depot') {
      depotLedger.recordRun({
        runId: receipt.jobId,
        containers: receipt.containers,
        rejects: receipt.rejects,
        at: Date.now(),
        characterId: character.name,
      });
      UI.showPrompt(receipt.status === 'review'
        ? `Depot: ${receipt.containers} counted, rejects over the line — ${receipt.heldCents}¢ held for review.`
        : `Depot paid: driver share ${receipt.paidCents}¢ of ${receipt.grossCents}¢ gross.`);
    } else if (receipt.kind === 'errand') {
      UI.showPrompt(`Errand done: ${receipt.item} delivered, +${receipt.paidCents}¢.`);
    } else if (receipt.kind === 'trike') {
      UI.showPrompt(`Fare ${receipt.fareNumber}: ${receipt.passenger}, +${receipt.paidCents}¢ (tip ${receipt.tipCents}¢).`);
    } else if (receipt.kind === 'paper-route') {
      UI.showPrompt(`Paper route done: ${receipt.stops.length} boxes, +${receipt.paidCents}¢.`);
    } else if (receipt.kind === 'commission') {
      UI.showPrompt(`Commission done for ${receipt.giver}: +${receipt.paidCents}¢.`);
    } else if (receipt.kind === 'crew-job') {
      UI.showPrompt(`Crew job done at ${receipt.siteName}: +${receipt.paidCents}¢.`);
    }
  }
  syncQuestOffers();
}

// --- Closure Lane A, Unit 1: THE PROMOTION WIRE -------------
// The audit's keystone: requestPromotion had zero call sites
// and the ladder was frozen at T0. Now, every step after the
// job receipts land, the loop asks tryPromote — which reads
// the fold through statusOf and proposes ONLY when every
// condition for the next tier is already met (the governor
// re-checks from receipts; a met fold is the only trigger,
// so the door is never spammed and never writes a refusal).
// The proposal rides proposeViaSync: applied locally at
// once, queued for settlement, persisted with the chains.
// The player is told, in the prompt and in the journal,
// exactly what opened.
function checkPromotion() {
  const attempt = tryPromote({
    totals: () => governor.totals(),
    propose: (transition) => proposeViaSync(transition),
  });
  if (attempt.promoted) {
    const line = `Promoted: ${attempt.from} → ${attempt.to}. Unlocked: ${attempt.opened.join(', ') || 'the next rung'}.`;
    UI.showPrompt(line);
    game.journal.legit.push(line);
  }
}

// --- Closure Lane A, Unit 3: the data-driven soup courier ---
// v1-missions.json is loaded by quests.js and the mission
// book runs missions FROM it. The jam layer's hardcoded soup
// run (v1.js talk()) still performs the errand in its own
// pool; the loop observes its state transitions through the
// debug seam and the book records the SAME mission from the
// data — briefing, objectives, completion text — with
// observed:true, so the jam's pay is never doubled. The
// mirror inventory tracks only the mission's own grant /
// consume (the jam's soup count moves identically).
let jamMissionSeen = 'start';
const jamQuestInventory = { soup: 0 };
// The rickshaw's beats are advanced live by the jam layer
// (v1.js owns the world facts), so the loop's only job here is
// the boot re-sync: a restored save rebuilds the book's view of
// the mission from the persisted phase, with a scratch inventory
// and observed:true. Live beats pay; a replay of a beat that
// already paid must not.
let rickBookSynced = false;
function syncRickshawBook(jam) {
  if (rickBookSynced) return;
  rickBookSynced = true;
  const phase = jam.rick ?? null;
  if (!phase) return;
  const scratch = { soup: 0, phone: 0, ditch_share: 0, fare_slip: 0 };
  missionBook.start('rickshaw_robbery');
  const steps = [['hear_the_word', {}]];
  if (['fare', 'choice', 'returned', 'kept'].includes(phase)) steps.push(['find_the_cab', {}]);
  if (['choice', 'returned', 'kept'].includes(phase)) steps.push(['run_the_fare', { ride: 'pedicab', recipient: 'eileen' }]);
  if (['returned', 'kept'].includes(phase)) steps.push(['the_choice', { outcome: jam.rickChoice }]);
  for (const [objectiveId, ctx] of steps) {
    missionBook.advance('rickshaw_robbery', objectiveId, { ...ctx, inventory: scratch }, { observed: true });
  }
}
function observeJamMissions() {
  const jam = V1.getDebugState().state;
  if (!jam) return;
  syncRickshawBook(jam);
  if (jam.mission === jamMissionSeen) return;
  jamMissionSeen = jam.mission;
  if (jam.mission === 'deliver_soup') {
    jamQuestInventory.soup = 0;
    missionBook.start('soup_courier');
    missionBook.advance('soup_courier', 'collect_soup',
      { inventory: jamQuestInventory, npc: 'mira' }, { observed: true });
  } else if (jam.mission === 'soup_done') {
    missionBook.advance('soup_courier', 'deliver_soup',
      { inventory: jamQuestInventory, recipient: 'eileen' }, { observed: true });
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
  // The merged list surface (own + curated, deduped by id):
  // what a returning player is pointed at. Visuals above stay
  // own-stain-only — curated replays are provenance refs
  // (curated:<slug>), not logs in the local replay store.
  game.stainList = mergeStains(stainStore.list(ZONE));
}

// F5: the haunting pool for the zone — local stains, the
// curated hauntings, and the WO-103 registry's, merged by
// the haunting client. Offline it degrades to the labelled
// local-only pool (RFC-001 C3); the loop's own stain visuals
// stay local (their replays live in the local store).
async function refreshHauntings() {
  if (!hauntingClient) { game.integration.haunting = 'local-only (no client)'; return; }
  try {
    const result = await hauntingClient.fetchZone(ZONE, {
      localStains: stainStore.list(ZONE),
      curatedStains: curatedHauntings(),
    });
    game.hauntingPool = result.pool;
    game.integration.haunting = result.ok ? 'server' : `local-only (${result.code})`;
  } catch (err) {
    game.integration.haunting = `local-only (${err && err.message})`;
  }
}

// Runs at the v1.js respawn point: the stain is written and the tithe
// taken BEFORE the respawn wakes the next character at spawn.
//
// F4: death costs flow through applyDeath + governor
// transitions ONLY. The jam respawn's old silent cash skim
// lived in v1.js's respawn() — that line is Stream 2's file;
// the cross-call is named in receipts/INTEGRATION-S1.md.
// Nothing in this handler takes cash outside a receipt.
//
// GAP-4 composition (proven by full_life_live, 119/119): the
// stain account's rep is first set to the governor's fold —
// the canonical number — so stain.js's tithe arithmetic runs
// on it; the tithe then lands as a negative rep-grant
// through the sync client, and start-life rides the queue
// behind it. Both ledgers read the same rep after death.
function handleDeath() {
  recorder.record({
    mx: 0, my: 0, act: 0, x: Player.x, y: Player.y, f: Player.facing, ev: 'death',
  });
  const replayLog = recorder.lastSeconds(600);
  const repBefore = governor.totals().rep;
  account.rep = repBefore;
  let stain = null;
  try {
    stain = applyDeath({
      account, character, stainStore, replayStore,
      replayLog,
      zone: ZONE, x: Player.x, y: Player.y, at: Date.now(),
      // S6a / Closure Lane C Unit 3: the cause is PLUMBED,
      // not hardcoded — the killing system named it (a
      // damage applier set game.lastDeathCause, or
      // survival's own harm ledger did), and stain.js
      // normalizes it into the closed vocabulary whose
      // ghost skins were unreachable while this said 'dead'.
      cause: game.lastDeathCause || survival.lastHarmCause || 'dead',
    });
    saveAccount(storage, account);
  } catch (err) {
    console.warn('WO-010 death recording failed:', err);
  }
  if (stain) {
    tonight.stains.push(stain);
    const tithe = repBefore - account.rep;
    if (tithe > 0) {
      proposeViaSync({ type: 'rep-grant', amount: -tithe, source: 'death-tithe' });
    }
    if (hauntingClient) {
      hauntingClient.submitDeath(stain, replayLog)
        .catch(() => { /* queued in the client; retried on flush */ });
    }
    game.lastStain = stain;
  }
  // S6b F2: the next character is born with a fresh BODY. The
  // survival singleton otherwise carries the dead body's loads
  // (starving/soaked/frozen/spent) into the new life, which
  // death-looped at the spawn in Session One. The account —
  // stains, rep, governor chain — persists by design; only the
  // body resets (resetSurvival, survival.js). A death in sleep
  // ends the night first: the 'recovered' event that wakes a
  // sleeper keys off the collapsed flag the reset clears, so
  // without this the new body would lie sleeping forever.
  if (sleeping) endNightSleep();
  resetSurvival(survival);
  game.lastDeathCause = null; // the cause dies with the life that earned it
  startLifeViaSync();
  character.alive = true; // the next character is born at respawn
  savePlayerNow();
  recorder = createRecorder({ charId: 'v1' });
  refreshStainVisuals();
  if (stain) {
    // F5: a returning player is POINTED at their stain.
    // The pointer is a CANVAS record drawn by draw(), not
    // a UI prompt: the jam loop's per-step prompt
    // (v1.js's UI.showPrompt(currentPrompt())) overwrites
    // a prompt in the very step the death fires, so the
    // old prompt pointer reached zero drawn frames
    // (acceptance F4: 0 of 13,780 post-death texts).
    // draw() renders this record every frame until
    // HAUNT_POINTER_SECONDS runs out or the player
    // reaches the stain.
    hauntPointer = {
      stainId: stain.id,
      x: stain.x,
      y: stain.y,
      drawnFrames: 0,
      text: `You died. Your stain waits at (${Math.round(stain.x)}, ${Math.round(stain.y)}) — go and meet yourself.`,
      untilMs: Date.now() + HAUNT_POINTER_SECONDS * 1000,
    };
  }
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

  if (Input.isPressed('pause') && !Spray.handleEscape()) V1.togglePause(game);
  if (Input.isPressed('journal')) cycleJob();
  if (Input.isPressed('mute')) {
    const muted = AudioSFX.toggleMute();
    UI.showPrompt(muted ? 'Sound muted' : 'Sound enabled');
  }
  UI.update(dt, game);
  if (game.paused) return;

  if (Date.now() - lastPlayerSaveAt >= 5000) savePlayerNow();
  V1.beforeUpdate(dt, game);
  GTA2.update(dt, game);
  if (!GTA2.driving) Player.update(dt);
  const mapEvents = Map.update?.(dt, Player, game.hour) || [];
  // The bus names its own cause — by event, not by proxy.
  // stepTransit's hit event rides back on Map.update's
  // return (map.js threads it now); a hit event IS the
  // naming. Buses are the only vehicles on this channel:
  // cars name 'traffic' through loopDamage, and no other
  // health fall in this call can mint the cause. (The old
  // read — health fell + a bus centre within 40px — missed
  // any hit whose bus centre stood further off, which is
  // most of a 104px bus.)
  if (mapEvents.some((e) => e && e.type === 'hit')) {
    game.lastDeathCause = 'bus';
  }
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
  stepIntegration(dt);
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

function draw(time) {
  const camera = Map.camera || fallbackCamera;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // VIEW SCALE (phone playtest fix, 2026-11-24): the camera
  // view (MAP_RENDER_DIALS: 1200x675 world px) is wider than
  // the 960x540 canvas, so one scale at this seam maps the
  // whole world pass onto the canvas — every pass inside
  // draws in world space or in world-minus-camera space, so
  // the single transform carries them all. Screen-space
  // passes (Juice.drawScreen, the HUD, the status lines)
  // stay outside the scale, unscaled, below.
  const viewScale = canvas.width / (camera.width || canvas.width);
  ctx.save();
  ctx.scale(viewScale, viewScale);
  Juice.applyShake(ctx);
  // RENDERER-SPEC §2: ground pass here, bodies next, and the
  // depth caps after the player (below).
  Map.drawGround(ctx, camera);
  // WO-5: the port's ground paints over the twin's blank
  // north band — water, Crab Park, the dock, the yard, the
  // piles — under everything that walks.
  drawPortGround(ctx, camera, portState);
  V1.draw(ctx, camera);
  GTA2.drawWorld(ctx, camera);
  // S6a: the dealing stall and its queue stand in the world
  // (the jam engine draws them; nobody called its draw).
  JamEconomy.draw(ctx, camera);
  // S6a Unit 6: the night's dealt threats are visible —
  // the searchlight is a light, the grey car is a shape in
  // the dark. Both drawn plainly, in world space.
  if (waves.cps) {
    ctx.save();
    ctx.fillStyle = 'rgba(245, 232, 74, 0.20)';
    ctx.beginPath();
    ctx.ellipse(waves.cps.x - camera.x, waves.cps.y - camera.y, 110, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 232, 74, 0.85)';
    ctx.fillRect(waves.cps.x - camera.x - 3, waves.cps.y - camera.y - 3, 6, 6);
    ctx.restore();
  }
  if (waves.greyCar) {
    ctx.save();
    ctx.fillStyle = '#23252b';
    ctx.fillRect(waves.greyCar.x - camera.x - 26, waves.greyCar.y - camera.y - 11, 52, 22);
    ctx.fillStyle = '#3a3d45';
    ctx.fillRect(waves.greyCar.x - camera.x - 16, waves.greyCar.y - camera.y - 16, 30, 8);
    ctx.fillStyle = '#e8e4c8';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GREY CAR · ENGINE OFF', waves.greyCar.x - camera.x, waves.greyCar.y - camera.y - 22);
    ctx.restore();
  }
  for (const visual of stainVisuals) {
    ctx.save();
    ctx.fillStyle = 'rgba(120, 10, 10, 0.55)';
    ctx.beginPath();
    ctx.ellipse(visual.stain.x - camera.x, visual.stain.y - camera.y, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawGhost(ctx, visual.player.stateAt(visual.player.timeSec), visual.skin, camera);
  }
  for (const sleeper of sleeperStore.list(ZONE)) drawSleeper(ctx, sleeper, camera);
  Player.draw(ctx, camera);
  // Depth caps (RENDERER-SPEC §3.3): the far caps of tall
  // buildings — and any registered overhead structure — draw
  // over the bodies, before the night and the juice.
  // Keep the controlled runner readable right against a tall facade.
  // Exclude only a foot-anchored oval from the *second* roof pass.
  // The textured ground-pass roof stays underneath. Geometry, gates,
  // NPC depth and collision remain in world coordinates.
  const focusX = Math.round(Player.x) - camera.x;
  const focusY = Math.round(Player.y) - camera.y;
  const tracking = game.state === 'play' && Number.isFinite(focusX+focusY);
  if (tracking) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-128, -128, camera.width+256, camera.height+256);
    ctx.moveTo(focusX+27, focusY-21);
    ctx.ellipse(focusX, focusY-21, 27, 41, 0, 0, Math.PI*2);
    ctx.clip('evenodd');
    ctx.beginPath();
  }
  Map.drawDepthCaps(ctx, camera);
  if (tracking) {
    ctx.restore();
    // A small two-tone marker remains legible against wet pavement,
    // roof tiles and the crowd. It shares the player's camera and shake.
    ctx.save();
    ctx.translate(focusX, focusY);
    ctx.beginPath();
    ctx.moveTo(-9,-68);
    ctx.lineTo(0,-61);
    ctx.lineTo(9,-68);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#160f22';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = '#ffde57';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }
  Spray.drawWorld(ctx, camera);
  // WO-5: the cranes go OVER things — bridges, hooks, and
  // whatever pile is currently airborne.
  drawPortCranes(ctx, camera, portState);
  if (tracking && !game.paused) drawPonyWorld(ctx, camera);
  Juice.drawWorld(ctx, camera);
  Juice.restoreShake(ctx);
  // U-088 night lighting (Closure Lane F): one overlay pass
  // over the drawn world — darkness from the game clock,
  // streetlight pools on the lit streets, interiors lit.
  // The screen juice and HUD draw over it, as they should:
  // the night is the world's, the frame is the shell's.
  // The lighting overlay works in view units (it fills the
  // view and pools lamps at world-minus-camera), so it takes
  // the camera's dims, not the canvas's — under the view
  // scale the two differ.
  UI.drawLighting(ctx, { hour: game.hour, camera, width: camera.width || canvas.width, height: camera.height || canvas.height });
  // WO-5: the port's lights are on all the time — they draw
  // over the night, not under it.
  drawPortLights(ctx, camera);
  ctx.restore();
  if (window.skidzPaint) window.skidzPaint.world(ctx, time);
  Juice.drawScreen(ctx, canvas.width, canvas.height);
  UI.setHUD(game);
  if (game.paused) return;
  // WO-17: everything under the HUD stacks off the stack the
  // UI just drew — HUD + zone plate, measured this frame. The
  // fixed y's these lines used to sit at (70/90/130) were
  // guesses against a 66px HUD; the grid HUD is taller and
  // grows with text scale, and the guesses collided with the
  // plate, the V1 panel, and each other.
  const topStack = UI.getTopStackHeight();
  // U-010 transit honesty label, drawn under the HUD exactly as
  // statusLine() worded it — the sim/live truth is never rephrased here.
  if (game.transitLabel) {
    ctx.save();
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10, 12, 14, 0.55)';
    ctx.fillRect(6, topStack + 2, ctx.measureText(game.transitLabel).width + 12, 16);
    ctx.fillStyle = '#e8e4c8';
    ctx.fillText(game.transitLabel, 12, topStack + 14);
    ctx.restore();
  }
  // F2 status line: the player's standing, folded from
  // governor receipts (statusOf) — the surface T2's gate
  // compares against the chains. Drawn under the transit
  // label in the same style; HANDLED is the life fold in
  // cents, PURSE is the character's cash on hand in cents.
  if (game.status) {
    const s = game.status;
    const line = `${s.tier} · REP ${s.rep} · HANDLED ${s.cashHandled}¢ · PURSE ${character.cash}¢`;
    // The two purses, labelled (Closure Lane F, Unit 5): the
    // line above is the governor's book; the HUD's CASH is
    // the jam's money in hand. The gloss rides the same box
    // (grown downward) so the pair can never be read as one
    // number — and the F2 line itself is word-for-word what
    // it was, because gates compare against it.
    const gloss = 'CASH (top bar) = the hand tonight · PURSE = the governor book';
    ctx.save();
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10, 12, 14, 0.55)';
    ctx.fillRect(6, topStack + 20, Math.max(ctx.measureText(line).width, ctx.measureText(gloss).width * 0.82) + 12, 30);
    ctx.fillStyle = '#e8e4c8';
    ctx.fillText(line, 12, topStack + 32);
    ctx.font = '9px monospace';
    ctx.fillStyle = 'rgba(232, 228, 200, 0.75)';
    ctx.fillText(gloss, 12, topStack + 44);
    ctx.restore();
  }
  // F5 haunt pointer (Integration S4): drawn on the canvas
  // itself, under the HUD's standing lines, in the stain's
  // own red — in the frame stream every frame while it
  // stands, so no per-step prompt can overwrite it before
  // it is seen. Expiry is checked here, where the record
  // is consumed.
  if (hauntPointer) {
    // Arrival clears the pointer — but only once it has
    // been DRAWN at least once. The check lives here, not
    // in update()'s touch: a player who dies where they
    // stand respawns within touch range of their own
    // stain, and an update-side clear fired in the death
    // step itself, before the first frame could show the
    // pointer (the acceptance probe's geometry exactly).
    const arrived = hauntPointer.drawnFrames >= 1
      && Math.hypot(Player.x - hauntPointer.x, Player.y - hauntPointer.y) < 28;
    if (Date.now() > hauntPointer.untilMs || arrived) {
      hauntPointer = null;
    } else {
      ctx.save();
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      const w = ctx.measureText(hauntPointer.text).width + 24;
      ctx.fillStyle = 'rgba(40, 6, 8, 0.78)';
      // Below the status box's slot in the top stack
      // (WO-17): the pointer keeps its own air under the
      // stack, wherever the stack's bottom fell this frame.
      // Text and lifetime are untouched.
      ctx.fillRect((canvas.width - w) / 2, topStack + 54, w, 22);
      ctx.fillStyle = '#ff9a8a';
      ctx.fillText(hauntPointer.text, canvas.width / 2, topStack + 70);
      ctx.restore();
      hauntPointer.drawnFrames += 1;
    }
  }
  // Closure Lane F, draw-side (the S4 precedent above: the
  // frame stream is where frame-consumed records live; none
  // of this touches the fixed-step update).
  // The creation screen's input poll: picks apply live in
  // the appearance module while the select state is up.
  if (game.state === 'select') Selection.poll();
  // The title's restore line is key 4: the account panel
  // opens over the title — the fresh-boot import path.
  if (game.state === 'menu' && Input.isPressed('choice4')) UI.openAccountPanel();
  // THE WIN (Unit 2): reaching T4 with the ladder complete
  // sets the win state, once. statusOf's `next` is null only
  // at the top of the ladder, so this is a pure read of the
  // fold Lane A's promotion wiring feeds — the draw side
  // only notices the summit. Guarded by winReached so the
  // screen shows on arrival, not on every frame at T4;
  // ACTION on the win screen returns to 'menu' through the
  // standing dead/win transition, and a fresh life (startLife
  // folds a new chain) is how the legend walks again.
  if (game.state === 'play' && !game.winReached
    && game.status?.tier === 'T4' && game.status?.next === null) {
    game.winReached = true;
    setState('win');
  }
  V1.drawOverlay(ctx);
  GTA2.drawOverlay(ctx, topStack);
  if (game.state === 'play' && !game.paused) Spray.drawOverlay(ctx);
}

// FRAME-HARDENING (the DEPLOY-V15 receipt's named remainder):
// frame() used to schedule the next frame AFTER update/draw,
// so one mid-play throw anywhere in the frame body skipped
// the requestAnimationFrame call and the loop froze silently
// — the v15 boot watchdog backstops boot only, never mid-play.
// The loop now schedules FIRST: a callback registered from
// inside a running frame fires on the next frame either way,
// so the happy path is unchanged (one frame per tick, same
// update-then-draw order, same rAF timestamp), while a throw
// can no longer unschedule the future. The body additionally
// runs under a catch that logs each distinct error message
// once — a fault that recurs every frame must not spam the
// console sixty times a second — and lets the next scheduled
// frame proceed.
const frameErrorMessages = new Set();

function frame(time) {
  requestAnimationFrame(frame);
  try {
    if (previousTime === null) previousTime = time;

    // U-019/U-023: the real Vancouver day cycle advances once
    // per frame; every 07:00 rollover it reports — including
    // the offline gap's backlog on the first frame — is
    // consumed in order by the dawn rite.
    for (const ev of dayCycle.update(Date.now())) consumeRollover(ev);

    const frameDelta = Math.min((time - previousTime) / 1000, MAX_FRAME_DELTA);
    previousTime = time;
    // Draw beneath the cabinet, but hold simulation and damage until Play.
    const covered = window.skidzPaint && document.getElementById("start-screen")?.hidden === false;
    if (!covered) accumulator += frameDelta * Juice.timeScale();

    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      // U-021 TIME_TICK emission: one per fixed step, emitted in
      // frame() so subscribers see a uniform tick across states.
      gameBus.emit(BUS_EVENTS.TIME_TICK, { dt: FIXED_DT, hour: game.hour });
      accumulator -= FIXED_DT;
    }

    draw(time);
    if (window.skidzPaint) window.skidzPaint.complete(ctx, time);
  } catch (err) {
    if (window.skidzPaint) window.skidzPaint.fail('frame');
    const message = err && err.message ? err.message : String(err);
    if (!frameErrorMessages.has(message)) {
      frameErrorMessages.add(message);
      console.error('frame(): a frame fault was caught; the loop continues:', err);
    }
  }
}

function boot() {
  canvas = document.getElementById('game');
  canvas.width = 960;
  canvas.height = 540;
  ctx = canvas.getContext('2d');
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    Map.zoomBy(event.deltaY < 0 ? 1.18 : 1 / 1.18);
  }, { passive: false });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Equal' || event.code === 'NumpadAdd') Map.zoomBy(1.18);
    else if (event.code === 'Minus' || event.code === 'NumpadSubtract') Map.zoomBy(1 / 1.18);
  });

  V1.init(game);
  GTA2.init(game);
  Rag.init(game);
  // U-022: a saved player state resumes where it was left.
  const savedPlayer = loadPlayerState(storage);
  if (savedPlayer) {
    applyPlayerState(savedPlayer.state, Player);
    character.cash = savedPlayer.state.inventory.cash;
  }
  // U-018: register the service worker — the offline shell is
  // inert without this call. Guarded: no SW surface, no call.
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { type: 'module' })
      .catch((err) => console.warn('Service worker registration failed:', err));
  }
  refreshStainVisuals();
  bootSync();
  // The worn fold (Closure Lane F): the store entitlements
  // read starts at boot so the player's cosmetics are warm
  // by the time the figure draws; offline it resolves to
  // the store client's persisted local fold, labelled.
  refreshOwned();
  UI.showMenu(game.state);
  UI.setHUD(game);
  markTierOnBody();
  function saveIfPlaying() { if (game.state === 'play') savePlayerNow(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveIfPlaying(); });
  window.addEventListener('pagehide', saveIfPlaying);
  if (window.skidzPaint) window.skidzPaint.start();
  const params = new URLSearchParams(window.location.search);
  if (params.has('demo')) V1.demo(game, params.get('demo') || 'mira');
  requestAnimationFrame(frame);
  if (params.has('v1test')) {
    import('./v1-test.js').then(({ runV1Tests }) => runV1Tests(game));
  }
}

try {
  boot();
} catch (err) {
  if (window.skidzPaint) window.skidzPaint.fail('boot');
  throw err;
}
