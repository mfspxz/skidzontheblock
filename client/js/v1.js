import { GeneratedArt, Sprites } from './assets.js';
import { inView } from './art-runtime.js';
import { CONFIG } from './config.js';
import { Input, touchControlsLikely } from './input.js';
import { Map } from './map.js';
import { Player } from './player.js';
import { UI } from './ui.js';
import { AudioSFX } from './audio.js';
import { Entities } from './v1-entities.js';
import { Spray } from './v1-spray.js';
import { rideById, weatherFactorFor } from './v1-rides.js';
import { attachFareGate, setFareMode } from './transit.js';
import { SROS } from './v1-sros.js';
import { createZoneNetClient } from './systems/zone-net.js';
import { zoneAtAll } from './v1-corners.js';
import { createStoreClient } from './systems/store.js';
import { createEpisodeGate, EPISODE_PACKAGES } from './systems/episodes.js';
import { createTravelClient } from './systems/travel.js';
import { fetchTransport, SYNC_DIALS } from './systems/sync.js';
import { saveSlot, loadSlot } from './systems/save.js';
import { defaultStorage } from './replay.js';
import { Secret } from './v1-secret.js';
import { gameBus } from './systems/bus.js';
import { Merch } from './v1-merch.js';

const INTERACT_RANGE = 78;
let state = null;
let npcs = [];
let dog = null;
let ball = null;
let bike = null;
let rides = [];
// The MOTUS cab (rickshaw_robbery): one ride entity, placed
// from the mission's own anchors, re-seated when the choice
// lands, and restored the same way after a reload.
let motusCab = null;
let rickshaw = null;
let serviceVehicles = [];
let traffic = [];
let rival = null;
let digs = [];
let puddles = [];
let puddleImpact = null;
let spawn = null;
let fairyPhone = null;

function pointOffset(point, x, y) {
  return { x: point.x + x, y: point.y + y };
}

// The player's own body-fit rule (map.js's SPAWN_SIDEWALK
// halves over TILE, Map.isSolid) — the same test map.js's
// spawn searches run before they seat anything.
function bodyFitsAt(x, y) {
  const TILE = Map.tileSize;
  const left = Math.floor((x - 6) / TILE), right = Math.floor((x + 6 - 0.0001) / TILE);
  const top = Math.floor((y - 8) / TILE), bottom = Math.floor((y + 8 - 0.0001) / TILE);
  for (let ty = top; ty <= bottom; ty += 1) for (let tx = left; tx <= right; tx += 1) {
    if (Map.isSolid(tx, ty)) return false;
  }
  return true;
}

// Seat a point on ground the player's own body fits on,
// searching outward in rings from the wanted spot. `step` and
// `rings` bound how far the search may wander before the
// anchor is taken as-is — a mission anchor that cannot be
// reached is a defect the player pays for, not a detail.
function fitSeat(target, step = 4, rings = 12) {
  if (bodyFitsAt(target.x, target.y)) return { x: target.x, y: target.y };
  for (let ring = 1; ring <= rings; ring += 1) {
    for (let a = 0; a < 8; a += 1) {
      const x = target.x + Math.round(Math.cos(a * Math.PI / 4) * ring * step);
      const y = target.y + Math.round(Math.sin(a * Math.PI / 4) * ring * step);
      if (bodyFitsAt(x, y)) return { x, y };
    }
  }
  return { x: target.x, y: target.y };
}

// EILEEN'S SEAT (RUN-2026-002, v18): a mission NPC's seat is
// fit-tested at placement, never a bare offset. The v17 seat
// offset the 'Hastings at Main' spawn point (-60,-4) — but
// that point is itself a band-search fallback 252px south of
// the Hastings road, so she stood against a building face in
// the block interior where no directed path (road, sidewalks)
// ever came within the 78px interact range: reachable, and
// unfindable (blind repeat, Dec 5). The seat now targets the
// corner pocket's Main Street edge — inside prompt range of
// the Main roadway and its west sidewalk, on the same pocket
// ground — and resolves through the ring search map.js's own
// spawns use, so if the geometry moves again she re-seats on
// real ground instead of silently embedding.
function eileenSeat(hastings) {
  return fitSeat(pointOffset(hastings, 40, -14));
}

// RICKSHAW ROBBERY anchors (the story lead). The Rickshaw and
// Avella Foods are both real records in the dealt dataset
// (dtes-places.js: 49.2811013/-123.098369 and
// 49.2811366/-123.0985017) — the block of East Pender between
// Main and Gore, about ten real metres apart.
// Neither point is standing ground: the projection lands
// inside the block's footprints, and a body fit is not
// reachability (RUN-2026-002: a seat can be "reachable, and
// unfindable"). So each anchor is dropped onto the frontage
// band of the avenue the venue faces, and
// tools/rickshaw_robbery_test.mjs fails the build unless a
// walked route arrives at every one of them. Avella's own
// projected longitude is ~310px west of the Rickshaw's, so the
// cab stands a storefront west on the same frontage — the
// dataset's distance, not an invented offset.
const RICK_FRONTAGE_PX = 40;   // off the centreline onto the sidewalk band
function frontagePoint(street, x, side = -1) {
  return { x, y: street.centerY + side * RICK_FRONTAGE_PX };
}
function rickshawSeats(hastings) {
  const pender = (Map.streets || []).find((s) => /pender/i.test(String(s?.name)));
  const rick = (Map.places || []).find((place) => /rickshaw/i.test(String(place?.name)));
  const avella = (Map.places || []).find((place) => /avella/i.test(String(place?.name)));
  const row = pender || hastings;
  const anchor = rick || avella || pointOffset(hastings, 240, 20);
  const gate = fitSeat(frontagePoint(row, anchor.x), 8, 40);
  const lip = fitSeat(frontagePoint(row, (avella || { x: anchor.x - 310 }).x), 8, 40);
  return { gate, lip, marker: rick ? { x: rick.x, y: rick.y } : null };
}

// The cab's parked position after the choice: deterministic,
// derived from the outcome, and visible on the street when the
// save comes back — the returned cab is at the gate under
// Wings, the kept one is working the Pender run at Main.
function rickshawCabSeat(seats) {
  if (state.rickChoice === 'kept') {
    const pender = (Map.streets || []).find((s) => /pender/i.test(String(s.name)));
    const main = (Map.crossStreets || []).find((s) => /^main street/i.test(String(s.name)));
    if (pender && main) return fitSeat(frontagePoint(pender, main.centerX, 1), 6, 30);
  }
  return state.rickChoice === 'returned' || state.rick === 'returned' ? seats.gate : seats.lip;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// The last game object the host handed in — the fare
// gate (Unit 2) reads the purse through it at the
// boarding moment, which happens inside Map.update, far
// from any v1 call that receives game.
let lastGame = null;

function init(game) {
  lastGame = game;
  spawn = Map.spawnPoints[0];
  const hastings = Map.spawnPoints[1] || spawn;
  const park = Map.spawnPoints[4] || hastings;
  state = {
    time: 0,
    cash: 40,
    mission: 'start',
    ipoStatus: 'none',
    ipoPayout: 0,
    inventory: { soup: 0, phone: 0, ditch_share: 0, fare_slip: 0 },
    ritaMessages: false,
    // rickshaw_robbery: the story lead's own little state
    // machine, kept OFF state.mission so the soup run's closed
    // set (and every v19 save inside it) stays untouched.
    // Phases: null (unoffered) · word · cab · fare · choice ·
    // returned · kept. rickChoice is the one decision the
    // brief asks to survive a reload.
    rick: null,
    rickChoice: null,
    rickAboard: false,
    mounted: false,
    ride: null,
    rideEntity: null,
    downed: false,
    downedTimer: 0,
    merchCooldown: 0,
    hasBall: false,
    dogTrust: 0,
    suspicion: 0,
    slow: 0,
    hazardCooldown: 0,
    hitCooldown: 0,
    notice: null,
    noticeQueue: [],
    dialogue: null,
  };
  restoreJam();
  game.cash = state.cash;
  game.paused = false;
  rickshaw = rickshawSeats(hastings);
  rickQueue = [];
  npcs = [
    { id: 'mira', name: 'MIRA', ...pointOffset(spawn, 100, -28), color: '#e927a9', image: 'passenger', voice: 'voice/the_twenty_dollar_emergency_011.wav', pitch: 0.95, lines: ['Your tab is a personality disorder with a balance.', 'No credit until you stop financing ditches.'] },
    { id: 'marty', name: 'MARTY', ...pointOffset(spawn, 180, -28), color: '#ff941f', image: 'hustler', voice: 'voice/the_twenty_dollar_emergency_001.wav', pitch: 1.18, lines: ['Five bucks makes you a cofounder. The ditch is basically a franchise.'] },
    { id: 'roland', name: 'ROLAND', ...pointOffset(spawn, 260, -28), color: '#52634b', image: 'courier', voice: 'voice/the_twenty_dollar_emergency_004.wav', pitch: 0.78, lines: ['The pigeons have jurisdiction. The orange ball is outside their charter.'] },
    { id: 'eileen', name: 'EILEEN', ...eileenSeat(hastings), color: '#f5e84a', image: 'commercial', voice: 'voice/the_twenty_dollar_emergency_016.wav', pitch: 1.08, lines: ['Bring soup, not excuses, dear.'] },
    // Rita stood 14px from Eileen: two bodies in one 12x16 box,
    // so the corner's E almost always reached the wrong person and
    // the soup delivery was stolen by a stranger's errand. She is
    // seated a metre of sidewalk down the frontage from Eileen and
    // clear of Devon, on ground the body fits.
    { id: 'rita', name: 'RITA', ...fitSeat(pointOffset(hastings, 96, -30)), color: '#e927a9', image: 'hustler', voice: 'voice/the_twenty_dollar_emergency_010.wav', pitch: 0.86, lines: ['You look like a poorly supervised decision, kid.'] },
    { id: 'devon', name: 'DEVON', ...pointOffset(hastings, 140, -28), color: '#28d6dc', image: 'commercial', voice: 'voice/the_twenty_dollar_emergency_005.wav', pitch: 1.22, lines: ['The cameras know your sandwich. Your sandwich is compromised.'] },
    { id: 'breeki', name: 'BREEKI', ...pointOffset(hastings, 240, -28), color: '#ff941f', image: 'hustler', voice: 'voice/the_twenty_dollar_emergency_000.wav', pitch: 1.12, lines: ['GOOP BADGER! Breeki goop badger! 6up! You see the goof? The goof is the economy.'] },
    // The cab's owner, standing on his own corner. Placed
    // before the array closes because a mission anchor is a
    // seat, not a coordinate: fit-tested like Eileen's.
    { id: 'wings', name: 'WINGS', ...rickshaw.gate, color: '#f5e84a', image: 'commercial', voice: 'voice/the_twenty_dollar_emergency_007.wav', pitch: 0.72, lines: ['MOTUS Pedicabs. Two hundred dollars of Canadian steel and a chair you are not sitting in.', 'The block does not call things in. The block tells me. That is the same police, slower.'] },
    { id: 'pcgoof', name: 'PC GOOFRAT', ...pointOffset(hastings, 340, -28), color: '#e927a9', image: 'passenger', voice: 'voice/the_last_train_to_thursday_000.wav', pitch: 0.86, lines: ['7 UP! Check yo Sprite! SODA! SODA! Fishnets are regulation when chasing goofs.', 'Piggy patrol is femme, fabulous, and fundamentally opposed to nonsense.'] },
    { id: 'len', name: 'UNCLE LEN', ...pointOffset(hastings, 440, -28), color: '#77717b', image: 'courier', voice: 'voice/the_last_train_to_thursday_027.wav', pitch: 0.9, lines: ['Women are ruining the neighborhood—Mira, not you. Put away the terrifying notebook.', 'The gays control the weather. This explains why I am damp and why Piggy Patrol has better legs than mine.'] },
    { id: 'jo', name: 'JO', ...pointOffset(park, -35, 0), color: '#d9a066', image: 'rush', voice: 'voice/the_last_train_to_thursday_021.wav', pitch: 0.96, lines: ['Brisket wants the orange ball. He has municipal priorities.'] },
  ];
  dog = { x: park.x + 35, y: park.y + 10, homeX: park.x + 35, homeY: park.y + 10, mode: 'friendly' };
  ball = { x: park.x + 65, y: park.y + 12, targetX: 0, targetY: 0, mode: 'ground' };
  const entityContext = { game, notify, showDialogue, damage, changeCash, gameJournal, getState: () => state };
  Entities.init(entityContext);
  Spray.init(entityContext);
  // S6a Unit 8: the merch stalls join the loop — init is
  // fire-and-forget like the SRO stoop's (the module fetches
  // its own data and notifies if it cannot be read); buys
  // land in the jam inventory, and main.js's pool bridge
  // carries product from there into the dealing book.
  Merch.init(entityContext);
  // S6a Unit 5: the FAIRY PHONE stands in the world — a
  // tiny phone beside the curb near spawn, ringing. The
  // mission data carries no coordinates; the curb is the
  // world owner's choice (Lane A Unit 4's named seam).
  fairyPhone = pointOffset(spawn, -70, 55);
  // U-005's stoop module, imported at last (Closure Lane
  // D, Unit 3a): load is fire-and-forget — it validates
  // the bundled data, derives entrances from the map's
  // OSM footprints, and reports through the context's
  // notify if the data cannot be read.
  SROS.init(entityContext, {});
  // THE NIGHT DEPOT (Unit 4): the secret's context is
  // deliberately WITHOUT the game object — enterScene
  // would set game.paused, and main.js starves V1.update
  // while paused, which would freeze the scene's own
  // input routing mid-scene. The freeze rides Player's
  // gate instead (secretSceneHeld, published per frame),
  // and the module paints its own scene through
  // draw/drawOverlay. Its notify/showDialogue are the
  // loop's own.
  Secret.init({ notify, showDialogue, player: Player });
  const entities = Entities.getDebug();
  rides = entities.rides;
  serviceVehicles = entities.serviceVehicles;
  traffic = entities.traffic;
  bike = rides.find(ride => ride.id === 'bicycle');
  // The mission's cab joins the parked row as an ordinary
  // ride entity: mount routes through rosterIdFor → the
  // roster's pedicab, so it moves on the same physics table
  // as everything else on wheels and no second speed model
  // exists for it.
  motusCab = { id: 'pedicab', name: 'MOTUS pedicab', speed: 147, color: '#f5e84a', missionCab: true, ...rickshawCabSeat(rickshaw) };
  // The rides row is the entities module's own array and init
  // can run twice in one process (the headless suites re-boot
  // the loop); drop any cab this layer placed before adding
  // this one, so the block never grows a second stolen cab.
  for (let i = rides.length - 1; i >= 0; i -= 1) {
    if (rides[i]?.missionCab) rides.splice(i, 1);
  }
  rides.push(motusCab);
  seatRickshawCast();
  rival = { x: hastings.x + 120, y: hastings.y + 25, homeX: hastings.x + 120, homeY: hastings.y + 25 };
  digs = [
    { x: spawn.x + 160, y: spawn.y + 20, dug: false, reward: 'phone' },
    { x: hastings.x + 100, y: hastings.y + 20, dug: false, reward: 'cash' },
  ];
  puddles = [pointOffset(spawn, 60, 20), pointOffset(hastings, -120, 10)];
  puddleImpact = null;
  UI.showPrompt(touchControlsLikely()
    ? 'Stick move · USE interact · ACT action · RUN sprint (hold) · MUTE sound'
    : 'WASD move · E interact · Space action · Shift sprint · M sound');
}

function beforeUpdate(_dt, game) {
  if (!state) return;
  // U-047 (Closure Lane D): mounted speed no longer comes
  // from a flat CONFIG number — player.js's ride branch
  // consumes the mounted ride's own stats (top speed,
  // acceleration, the world's scale). CONFIG.PLAYER.speed
  // drives the FOOT branch only, so it is set from foot
  // state exactly as before.
  CONFIG.PLAYER.speed = Input.isDown('sprint') ? 255 : (state.slow > 0 ? 85 : 180);
  if (game.paused) CONFIG.PLAYER.speed = 0;
  // U-050: the weather factor rides in from the weather
  // view the entities module already derives (measured
  // rain, 0..1 — the same state traffic scaling reads);
  // player.js applies it to wheeled rides only.
  const rain = Entities.getDebug().weather?.rain ?? 0;
  Player.rideWeatherFactor = weatherFactorFor(Player.ride, rain);
  // Scene gates: the body freezes while a scene owns the
  // screen (a SkyTrain ride, an SRO interior, the Night
  // Depot). Published here because beforeUpdate is the
  // host call that runs before Player.update each frame.
  Player.frozen = sceneFrozen();
}

// The scenes that hold the body still. Each flag is a
// module fact owned by its unit below (SkyTrain ride —
// Unit 2; SRO interior — Unit 3a; the Night Depot —
// Unit 4); the gate fails open (all null/false) exactly
// like Player.sleeping does.
let trainRide = null;
let sroInteriorHeld = false;
let secretSceneHeld = false;
function sceneFrozen() {
  return Boolean(trainRide) || sroInteriorHeld || secretSceneHeld;
}

function update(dt, game) {
  if (!state || game.paused) return;
  lastGame = game;
  persistJamIfChanged();
  wireTransitFare();
  state.time += dt;
  state.slow = Math.max(0, state.slow - dt);
  state.hazardCooldown = Math.max(0, state.hazardCooldown - dt);
  state.hitCooldown = Math.max(0, state.hitCooldown - dt);
  state.suspicion = Math.max(0, state.suspicion - dt * 1.4);
  // Death is processed at the TOP of the step, before the
  // world acts: a body the death path owns is not treated,
  // billed, or revived by a service later in the same step
  // (the ambulance's completion sets health to 70 and charges
  // its fee — both belong to the living). onDeath + respawn
  // leave a fresh body at spawn; everything below then acts
  // on that body, as it did when this check stood at the
  // bottom of the step. (Integration S4, acceptance F3.)
  if (Player.stats.health <= 0) { game.onDeath?.(); respawn(); }
  // THE NIGHT DEPOT (Unit 4): the module steps every
  // frame (office discovery by proximity, the credits
  // clock), the dog's trust syncs from the loop's own
  // counter, and while its scene is up the scene owns
  // input: E advances the script, 1/2 answer the choice.
  // The module paints the scene itself (drawOverlay), so
  // the route only routes keys and runs the tail duties.
  Secret.update(dt);
  Secret.syncDogTrust(state.dogTrust);
  secretSceneHeld = Secret.getState().inScene;
  if (secretSceneHeld) {
    if (Input.isPressed('interact')) Secret.advance();
    if (Secret.getState().phase === 'choice') {
      if (Input.isPressed('choice1')) Secret.choose('keeper');
      if (Input.isPressed('choice2')) Secret.choose('light');
    }
    expireNotice();
    if (state.dialogue && state.time >= state.dialogue.until) state.dialogue = null;
    game.cash = state.cash;
    return;
  }
  // SRO INTERIOR (Unit 3a): inside, the scene owns the
  // frame — the world holds still behind the walls, E
  // steps back out, and the corridor view (drawOverlay)
  // is the screen. The tail duties that matter (notice
  // and dialogue expiry, the cash mirror, the prompt)
  // still run before the early return.
  if (sroInteriorHeld) {
    SROS.update(dt, game);
    if (Input.isPressed('interact')) interact(game);
    expireNotice();
    if (state.dialogue && state.time >= state.dialogue.until) state.dialogue = null;
    game.cash = state.cash;
    UI.showPrompt(currentPrompt());
    return;
  }
  // INTEGRATION (Stream 2, WO-004): the loop drive v1-entities
  // was built for — re-derives the clock from vancouverNow()
  // on its 1 s cadence, re-syncs the weather view, and steps
  // traffic, services and people. v1 owns the exact state
  // object it consumes (suspicion, merchCooldown, downed).
  Entities.update(dt, state);
  SROS.update(dt, game);
  stepZoneNet();
  stepEpisodeGate();
  drainTransitEvents();
  advanceTrainRide(dt);
  // S6a: the spray can wakes (it was init'd and never
  // stepped — G starts/finishes a piece, the pointer
  // paints; a finished piece is main.js's painting heat).
  Spray.update();
  // C browses a stall's stock — unless the spray can is
  // live, where C is its colour key (the spray module
  // reads the same press itself).
  if (Input.isPressed('color') && !Spray.getDebug().active) {
    const t = nearestTarget();
    if (t?.type === 'merch') Merch.cycle(t.ref);
  }
  if (Input.isPressed('interact') && !trainRide) interact(game);
  if (Input.isPressed('action') && !trainRide) action(game);
  updateDog(dt);
  if (!trainRide) {
    updateRival(dt);
    updatePuddles();
  }
  updateIpo();
  stepRickshaw();
  expireNotice();
  if (state.dialogue && state.time >= state.dialogue.until) state.dialogue = null;
  // The same check, at the step's end: a body killed
  // MID-step (traffic, puddles, the rival) is processed in
  // the step that killed it, exactly as the shipped loop
  // always did — the top check covers bodies already dead
  // when the step began, this one covers the rest, and
  // after either fires the other reads health 100 and
  // stands down. Death is processed exactly once.
  if (Player.stats.health <= 0) { game.onDeath?.(); respawn(); }
  game.cash = state.cash;
  game.hour = (7 + Math.floor(state.time / 45)) % 24;
  UI.showPrompt(currentPrompt());
}

// --- U-065 THE FARE, IN THE LOOP (Closure Lane D) --------
// The boarding model lived in transit.js and ran inside
// Map.update, but nothing in the shipped loop ever called
// Map.rideBus — buses were boardable only in the
// integration suite. The loop side is here: bus stops are
// targets, E starts the wait, Space while waiting flips
// the dealt fare mode (pay the dial, or evade and take
// the fixed heat), and the fare gate below is the
// character purse, settled through the governor's spend
// transition on the papers.js pattern (pre-flight the
// fold, propose, then mirror the purse — the books and
// the pocket never diverge). Boarding events drain into
// notices; an evasion lands its heat on the suspicion
// pool the loop already runs.
let transitFareWired = false;
let transitEventsSeen = 0;

function wireTransitFare() {
  if (transitFareWired) return;
  const boarding = Map.transit?.boarding;
  if (!boarding) return;
  transitFareWired = true;
  attachFareGate(boarding, (cents) => {
    const g = lastGame;
    if (!g?.character) return { ok: false, reason: 'no-purse' };
    if (g.character.cash < cents) return { ok: false, reason: 'insufficient-fare' };
    if (g.propose) {
      const fold = g.syncClient?.localTotals?.();
      if (fold && fold.cashHandled < cents) return { ok: false, reason: 'insufficient-fare' };
      const r = g.propose({ type: 'spend', amount: cents, purpose: 'transit-fare' });
      if (r && r.ok === false) return { ok: false, reason: r.code || 'spend-refused' };
    }
    g.character.cash -= cents;
    return { ok: true };
  });
}

function drainTransitEvents() {
  const boarding = Map.transit?.boarding;
  if (!boarding) return;
  while (transitEventsSeen < boarding.events.length) {
    const ev = boarding.events[transitEventsSeen];
    transitEventsSeen += 1;
    if (ev.type === 'fare-paid') notify(`Fare paid: ${ev.fareCents}¢.`);
    else if (ev.type === 'fare-refused') notify('No fare, no ride — the bus leaves without you.');
    else if (ev.type === 'fare-evaded') {
      state.suspicion = Math.min(100, state.suspicion + (ev.heat || 0));
      notify(`Rode free. The driver writes something down. Heat +${ev.heat}.`);
    }
  }
}

// --- THE SKYTRAIN RIDE (Closure Lane D) -------------------
// Map.trySkyTrain was an instant hop: teleport, cooldown,
// done. The hop's own shape allows the ride cheaply — two
// stations on one straight line — so the loop makes it
// continuous: trySkyTrain still runs (it owns the
// cooldown and the event), the body is put back at the
// origin, and this ride carries it along the line at the
// loop's ride speed to exactly where the hop would have
// landed, easing out and in like a train does.
const SKYTRAIN_SPEED_PX_S = 420;

function advanceTrainRide(dt) {
  if (!trainRide) return;
  trainRide.t += dt;
  const k = Math.min(1, trainRide.t / trainRide.dur);
  const e = k * k * (3 - 2 * k);
  Player.x = trainRide.x0 + (trainRide.x1 - trainRide.x0) * e;
  Player.y = trainRide.y0 + (trainRide.y1 - trainRide.y0) * e;
  if (k >= 1) {
    const name = trainRide.toName;
    trainRide = null;
    notify(`Now approaching ${name}.`);
  }
}

// --- THE UNWIRED WORLD, WIRED (Closure Lane D, Unit 3) ---
// Three services stood finished and live with no door in
// the loop: the zone Durable Objects (WO-301/302), the
// Gastown episode gate (WO-203), and federation travel
// (WO-402). Their consumption surfaces live here. All
// three are lazy and fail-open in the C3 shape: no
// identity yet, no WebSocket, no network — the world
// stays single-player and nothing pretends otherwise.

// (b) THE ZONE, LIVE — one client per zone the player
// stands in; presence out at the client's own dial rate;
// remote players drawn from remotePlayers(): SOLID
// bodies in party mode, translucent ghosts in phantom
// mode (the WO-302 contract — this client only reports,
// rendering is the loop's call). The party badge rides
// drawOverlay.
const GASTOWN_BASE_URL = 'https://gastown.cutecity.cc';
let zoneClient = null;
let zoneClientZoneId = null;
let zoneStatusCache = null;

function currentZoneId() {
  return zoneAtAll(Player.x, Player.y)?.id || null;
}

function loopIdentity() {
  return lastGame?.syncClient?.signer?.identity || null;
}

function ensureZoneClient() {
  const identity = loopIdentity();
  if (!identity || typeof WebSocket === 'undefined') return null;
  const zoneId = currentZoneId();
  if (!zoneId) return null;
  if (zoneClient && zoneClientZoneId === zoneId) return zoneClient;
  zoneClient?.disconnect();
  zoneClient = createZoneNetClient({
    identity,
    socketFactory: (url) => new WebSocket(url),
  });
  zoneClientZoneId = zoneId;
  const wsBase = SYNC_DIALS.endpoint.replace(/^http/, 'ws');
  zoneClient.connect(zoneId, `${wsBase}/v1/zones/${encodeURIComponent(zoneId)}/connect`);
  return zoneClient;
}

function stepZoneNet() {
  const client = ensureZoneClient();
  if (!client) {
    zoneStatusCache = null;
    return;
  }
  client.sendMove({ x: Player.x, y: Player.y, vx: Player.vx, vy: Player.vy });
  client.flush();
  zoneStatusCache = client.status();
}

function drawZoneRemotes(ctx) {
  if (!zoneClient || !zoneStatusCache?.connected) return;
  const party = zoneStatusCache.mode === 'party';
  for (const remote of zoneClient.remotePlayers()) {
    if (party) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(remote.x - 9, remote.y + 8, 18, 4);
      ctx.fillStyle = '#7ec3ea';
      ctx.fillRect(remote.x - 7, remote.y - 6, 14, 16);
      ctx.fillStyle = '#d9a066';
      ctx.fillRect(remote.x - 6, remote.y - 14, 12, 9);
      label(ctx, 'NEIGHBOUR', remote.x, remote.y - 22, '#7ec3ea');
    } else {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = '#aeb6b3';
      ctx.lineWidth = 2;
      ctx.strokeRect(remote.x - 7, remote.y - 6, 14, 16);
      ctx.strokeRect(remote.x - 6, remote.y - 14, 12, 9);
      ctx.restore();
    }
  }
}

// (c) THE BRIDGE GATE — the Gastown package's zones are
// derived zones west of Carrall; crossing into one asks
// the WO-203 gate ONCE per entry. The gate decides from
// the store fold alone. Entitled: the package intro,
// once. Refused: the Bridge Keeper's own closed lines,
// and the body is put back on the last ground it stood
// on outside the district. Withheld (the books cannot be
// read): closed too, with the code named — a gate that
// cannot read its books does not wave people through.
const EPISODE_ZONE_IDS = new Set(EPISODE_PACKAGES.flatMap((pkg) => pkg.content.zones));
let storeClientCache = null;
let episodeVerdict = null;
// The last COMPLETED gate answer, kept after the working
// verdict clears on exit — the gate's answer is a fact
// about the books, and surfaces (HUD, suites) read it
// here rather than racing the pushback frame.
let lastEpisodeVerdict = null;
let episodeIntroShownFor = null;
let lastOutsideEpisodePos = null;

function stepEpisodeGate() {
  const zoneId = currentZoneId();
  if (!zoneId || !EPISODE_ZONE_IDS.has(zoneId)) {
    lastOutsideEpisodePos = { x: Player.x, y: Player.y };
    episodeVerdict = null;
    return;
  }
  if (episodeVerdict?.zoneId === zoneId) {
    if (episodeVerdict.decision === 'closed') pushOutOfEpisode();
    return;
  }
  episodeVerdict = { zoneId, decision: 'pending' };
  askEpisodeGate(zoneId);
}

function pushOutOfEpisode() {
  if (lastOutsideEpisodePos) {
    Player.x = lastOutsideEpisodePos.x;
    Player.y = lastOutsideEpisodePos.y;
  }
}

async function askEpisodeGate(zoneId) {
  const pkg = EPISODE_PACKAGES.find((p) => p.content.zones.includes(zoneId));
  const identity = loopIdentity();
  if (!pkg || !identity) {
    episodeVerdict = { zoneId, decision: 'closed', code: 'no-identity' };
    lastEpisodeVerdict = { ...episodeVerdict };
    showDialogue('THE BRIDGE KEEPER', 'Bridge is closed to you, friend — no name on the books yet.', null, 1);
    pushOutOfEpisode();
    return;
  }
  if (!storeClientCache) {
    storeClientCache = createStoreClient({ identity, transport: fetchTransport(), storage: defaultStorage() });
  }
  const gate = createEpisodeGate({ storeClient: storeClientCache });
  const verdict = await gate.enter({ accountId: identity.accountId, skuId: pkg.skuId });
  if (currentZoneId() !== zoneId) return; // walked away mid-ask; the next entry re-asks
  if (verdict.ok) {
    episodeVerdict = { zoneId, decision: 'open', code: null };
    lastEpisodeVerdict = { ...episodeVerdict };
    if (episodeIntroShownFor !== pkg.skuId) {
      episodeIntroShownFor = pkg.skuId;
      const lines = Array.isArray(verdict.episode?.intro) ? verdict.episode.intro : [];
      showDialogue('THE BRIDGE KEEPER', lines.slice(0, 2).join(' ') || 'The bridge is open to you.', null, 1);
    }
    return;
  }
  episodeVerdict = { zoneId, decision: 'closed', code: verdict.code || 'closed' };
  lastEpisodeVerdict = { ...episodeVerdict };
  const closedLines = verdict.closed?.lines || [];
  const storeNote = verdict.store
    ? ` ${verdict.store.name} — $${(verdict.store.priceCents / 100).toFixed(2)} via ${verdict.store.soldVia}.`
    : '';
  showDialogue('THE BRIDGE KEEPER',
    `${closedLines.join(' ') || 'The bridge is closed.'}${verdict.withheld ? ` (The books cannot be read: ${verdict.code}.)` : storeNote}`,
    null, 1);
  pushOutOfEpisode();
}

// (d) THE TRAVEL DESK — WO-402's attestation flow at the
// Main Street–Science World station: attest at home,
// arrive at Gastown, and the weighted standing the other
// block computed is the answer, spoken at the desk. The
// services are live; this is only their door.
let travelClientCache = null;
let lastTravel = null;

async function runTravelDesk() {
  const identity = loopIdentity();
  if (!identity) {
    showDialogue('TRAVEL DESK', 'The desk is dark. No name is registered on this block yet — the desk carries nobody it cannot name.', null, 1);
    return;
  }
  if (!travelClientCache) {
    travelClientCache = createTravelClient({
      identity, transportFor: (base) => fetchTransport(base), storage: defaultStorage(),
    });
  }
  notify('The desk stamps your name…');
  const att = await travelClientCache.attest(SYNC_DIALS.endpoint, 'gastown');
  if (!att.ok) {
    lastTravel = { ok: false, code: att.code, stage: 'attest' };
    notify(`Travel desk: home would not attest (${att.code}).`);
    return;
  }
  const arr = await travelClientCache.arrive(GASTOWN_BASE_URL, att.attestation);
  if (!arr.ok) {
    lastTravel = { ok: false, code: arr.code, stage: 'arrive' };
    notify(`Travel desk: Gastown would not land you (${arr.code}).`);
    return;
  }
  lastTravel = { ok: true, standing: arr.standing, carried: arr.carried || null };
  showDialogue('TRAVEL DESK',
    `Your name landed in Gastown. Standing there: REP ${arr.standing.weighted} — raw ${arr.standing.raw} at trust ${arr.standing.trust}. The block keeps your shape while you are gone.`,
    null, 1);
}

function currentPrompt() {
  const target = nearestTarget();
  const touch = touchControlsLikely();
  if (!target) return touch
    ? 'Stick move · USE interact · ACT action · RUN sprint (hold) · JOBS board · PAUSE'
    : 'WASD move · E interact · Space action · Shift sprint · J journal · Esc pause · +/− zoom';
  if (target.type === 'npc') {
    const extra = target.ref.id === 'mira' ? (touch ? ' · ACT buy soup/sell phone' : ' · Space buy soup/sell phone') : '';
    return `${touch ? 'USE' : 'E'} talk to ${target.ref.name}${extra}`;
  }
  if (target.type === 'population') return Entities.populationPrompt(target.ref);
  if (target.type === 'merch') return Merch.prompt(target.ref);
  if (target.type === 'fairy-phone') {
    const cur = lastGame?.missions?.current('fairy_phone');
    if (cur) return `E answer the fairy phone · ${cur.objective.prompt}`;
    const done = lastGame?.missions?.completions().some((c) => c.id === 'fairy_phone');
    return done ? 'The tiny phone is quiet now' : 'E answer the tiny ringing phone';
  }
  if (target.type === 'sro-exit') return 'E step back out to the street';
  if (target.type === 'sro') return `E step inside ${target.ref.name}`;
  if (target.type === 'sro-resident') return SROS.prompt(target);
  if (target.type === 'secret-office') return Secret.prompt();
  if (target.type === 'ball') return 'E pick up orange ball · Space throw';
  if (target.type === 'dog') return `E greet Brisket · trust ${state.dogTrust}`;
  if (target.type === 'mount') {
    if (state.mounted) return `E dismount ${target.ref.name || 'ride'}`;
    const def = rideById(rosterIdFor(target.ref));
    return def ? `E mount ${def.name} · ${def.topSpeedMps} m/s` : 'E mount';
  }
  if (target.type === 'dig') return target.ref.dug ? 'Nothing left but suspicious dirt' : 'Space dig for something questionable';
  if (target.type === 'bus-stop') {
    const boarding = Map.transit?.boarding;
    if (boarding?.phase === 'waiting' && boarding.stop?.id === target.ref.id) {
      return boarding.fareMode === 'evade'
        ? `Waiting · riding free when it comes (heat +${Map.transit.cfg.evasionHeat}) · Space pay instead`
        : `Waiting · fare ${Map.transit.cfg.fareCents}¢ when it comes · Space ride free instead`;
    }
    if (boarding?.phase === 'riding') return 'Riding · you get off at the next stop it dwells at';
    return `E wait for the bus · ${target.ref.route} · fare ${Map.transit.cfg.fareCents}¢`;
  }
  if (target.type === 'station') return `E SkyTrain to ${target.ref.shortName}`;
  if (target.type === 'travel-desk') return 'E travel desk · visit another block';
  if (target.type === 'rival') return 'E talk · Space start an extremely avoidable argument';
  return '';
}

// The roster id a world ride entity mounts as. The
// parked row west of spawn carries the roster's own ids;
// a vendor-sold bicycle is the roster's bicycle whatever
// its instance id says. Anything else mounts nothing —
// Player.mount refuses it by name.
function rosterIdFor(entity) {
  if (!entity || typeof entity.id !== 'string') return null;
  if (entity.id.startsWith('vendor-bike')) return 'bicycle';
  return rideById(entity.id) ? entity.id : null;
}

function nearestTarget() {
  if (!state) return null;
  if (sroInteriorHeld) return { type: 'sro-exit', ref: SROS.interiorState(), distance: 0 };
  // The settle-the-cab beat is a conversation, not a ride.
  // A mounted player would otherwise get a dismount from every
  // E they aimed at a person (and the number keys they need
  // for the choice do not exist on a phone), so while the block
  // is deciding E reaches whoever is standing there and the
  // mission cab is not a mount target at all.
  const deciding = state.rick === 'choice';
  if (state.mounted && !deciding) return { type: 'mount', ref: state.rideEntity, distance: 0 };
  const targets = [];
  for (const npc of npcs) targets.push({ type: 'npc', ref: npc, distance: distance(Player, npc) });
  // INTEGRATION (Stream 2, U-028/U-033): the dealt population
  // — spawner bodies for the player's zone plus bar crowds —
  // stands in the same target space; interact routes them
  // through the encounter runner.
  for (const body of Entities.populationBodies()) targets.push({ type: 'population', ref: body, distance: distance(Player, body) });
  // S6a Unit 8: the merch stalls stand in the same target
  // space (Merch.nearestTarget returns its own target
  // record: { type:'merch', ref: stall, distance }).
  const merchTarget = Merch.nearestTarget(Player);
  if (merchTarget) targets.push(merchTarget);
  // S6a Unit 5: the fairy phone, ringing beside the curb.
  if (fairyPhone) targets.push({ type: 'fairy-phone', ref: fairyPhone, distance: distance(Player, fairyPhone) });
  if (ball.mode === 'ground') targets.push({ type: 'ball', ref: ball, distance: distance(Player, ball) });
  targets.push({ type: 'dog', ref: dog, distance: distance(Player, dog) });
  // U-047: the whole parked roster is mountable, not just
  // the bicycle — every ambient ride entity is a target,
  // and mounting routes through Player.mount (the roster).
  for (const ride of rides) {
    if (deciding && ride === motusCab) continue;
    targets.push({ type: 'mount', ref: ride, distance: distance(Player, ride) });
  }
  targets.push({ type: 'rival', ref: rival, distance: distance(Player, rival) });
  for (const dig of digs) targets.push({ type: 'dig', ref: dig, distance: distance(Player, dig) });
  for (const station of Map.skyTrainStations || []) targets.push({ type: 'station', ref: station, distance: distance(Player, station) });
  // Unit 3d: the travel desk stands at the Main Street–
  // Science World station — federation's door.
  const deskStation = (Map.skyTrainStations || []).find((s) => s.id === 'main-science-world');
  if (deskStation) {
    const desk = { x: deskStation.x + 34, y: deskStation.y - 30 };
    targets.push({ type: 'travel-desk', ref: deskStation, distance: distance(Player, desk) });
  }
  // U-065: the five Hastings stops are targets — E starts
  // the wait Map.rideBus owns (nothing in the loop called
  // it before this unit).
  for (const stop of Map.busStops || []) targets.push({ type: 'bus-stop', ref: stop, distance: distance(Player, stop) });
  // Unit 3a: the SRO stoop — entrances and the residents
  // whose rotation is on — stands in the same target
  // space, on the module's own range and distances.
  const sroTarget = SROS.nearestTarget();
  if (sroTarget) targets.push(sroTarget);
  // Unit 4: the lost-property office is a target when the
  // module itself says there is something to do there
  // (its prompt is null beyond its own range).
  if (Secret.prompt()) {
    const office = Secret.getState().office;
    targets.push({ type: 'secret-office', ref: office, distance: distance(Player, office) });
  }
  return targets.filter(target => target.distance <= INTERACT_RANGE).sort((a, b) => a.distance - b.distance)[0] || null;
}

function interact(game) {
  // S6a host seams (main.js owns them; the game.onDeath
  // pattern): the closure surfaces whose conditions are
  // state, not targets — serving at the stall, answering
  // the grandmothers' summons, the grey car's offer. Each
  // returns true only when its own condition held, so an
  // E press the closure does not claim falls through to
  // the jam's targets untouched.
  if (lastGame?.loopServe?.()) return;
  if (lastGame?.loopCourt?.()) return;
  if (lastGame?.loopGreyCar?.()) return;
  const target = nearestTarget();
  if (!target) {
    notify('Nothing here but wet pavement and poor impulse control.');
    return;
  }
  if (target.type === 'npc') return talk(target.ref);
  if (target.type === 'population') {
    // Lane G's counterplay: reaching a witness whose
    // report is still travelling stops the report.
    lastGame?.loopWitnessReach?.(target.ref);
    return Entities.encounterInteract(target.ref);
  }
  if (target.type === 'merch') { Merch.interact(target.ref); return; }
  if (target.type === 'fairy-phone') return fairyPhoneInteract();
  if (target.type === 'sro-exit') {
    SROS.exitInterior();
    sroInteriorHeld = false;
    notify('Back on the street.');
    return;
  }
  if (target.type === 'sro-resident') {
    SROS.interact(target);
    return;
  }
  if (target.type === 'sro') {
    // The door loads the interior (Unit 3a). If the
    // interior cannot open, the module's housing note is
    // the fallback surface — the door is never dead.
    const entered = SROS.enterInterior(target.ref.id);
    if (entered.ok) {
      sroInteriorHeld = true;
      notify(`Inside ${entered.interior.name}. ${entered.interior.presentCount} of ${entered.interior.rooms.length} home. E steps back out.`);
    } else {
      SROS.interact(target);
    }
    return;
  }
  if (target.type === 'ball') {
    state.hasBall = true;
    ball.mode = 'held';
    notify('Orange ball acquired. Brisket has noticed.');
    AudioSFX.play('click');
    return;
  }
  if (target.type === 'dog') {
    if (state.hasBall) return throwBall();
    showDialogue('BRISKET', 'Woof. Orange ball. Now. The city council can wait.', null, 1);
    return;
  }
  if (target.type === 'mount') {
    if (state.mounted) {
      const entity = state.rideEntity;
      if (entity) {
        entity.x = Player.x;
        entity.y = Player.y + 18;
      }
      Player.dismount();
      state.mounted = false;
      state.rideEntity = null;
      state.ride = null;
      notify('Dismounted. The ride stays where you left it.');
    } else {
      const result = Player.mount(rosterIdFor(target.ref));
      if (!result.ok) {
        notify(`That one won't carry you (${result.reason}).`);
        return;
      }
      state.mounted = true;
      state.rideEntity = target.ref;
      // v1-entities' draw() skips the mounted entity on
      // this field; the loop's own draw does the same via
      // rideEntity.
      state.ride = target.ref;
      notify(`${result.ride.name} mounted · ${result.ride.stats.topSpeedMps} m/s on a good street. E dismounts.`);
    }
    AudioSFX.play('click');
    return;
  }
  if (target.type === 'bus-stop') {
    const boarding = Map.transit?.boarding;
    if (boarding?.phase === 'waiting') {
      notify('Already waiting. Buses run on their own theology.');
      return;
    }
    const result = Map.rideBus(Player);
    if (result?.type === 'wait') {
      notify(`Waiting at ${target.ref.name}. Fare ${Map.transit.cfg.fareCents}¢ when it comes — Space rides free and takes the heat.`);
    } else {
      notify('The stop is not taking riders right now.');
    }
    return;
  }
  if (target.type === 'station') {
    const origin = { x: Player.x, y: Player.y };
    const event = Map.trySkyTrain(Player);
    if (!event) {
      notify('SkyTrain cooldown. The delay is being artisanal.');
      return;
    }
    const dest = (Map.skyTrainStations || []).find((s) => s.id === event.to);
    if (!dest) return;
    // The ride replaces the cut: the body goes back to the
    // platform and advanceTrainRide carries it to exactly
    // where the hop landed it (see the ride's own note).
    trainRide = {
      x0: origin.x, y0: origin.y, x1: dest.x, y1: dest.y, t: 0,
      dur: Math.max(0.5, Math.hypot(dest.x - origin.x, dest.y - origin.y) / SKYTRAIN_SPEED_PX_S),
      toName: dest.name || event.to.replaceAll('-', ' '),
    };
    Player.x = origin.x;
    Player.y = origin.y;
    showDialogue('SKYTRAIN', `Now boarding. Next stop ${trainRide.toName}. Mind the gap between income and rent.`, 'voice/the_last_train_to_thursday_000.wav', 1.04);
    return;
  }
  if (target.type === 'travel-desk') {
    runTravelDesk();
    return;
  }
  if (target.type === 'secret-office') {
    // The module decides what the door does today:
    // inspect it, ask the clerk about the phrase, or —
    // with the invitation in hand — knock twice and go in.
    const result = Secret.interact();
    if (result.text) showDialogue('LOST PROPERTY', result.text, null, 1);
    if (result.entered) notify('The crooked cyan door opens.');
    return;
  }
  if (target.type === 'rival') {
    showDialogue('RIVAL', 'You are standing in my extremely hypothetical territory.', 'voice/the_twenty_dollar_emergency_013.wav', 0.85);
    return;
  }
  if (target.type === 'dig') notify('Space digs. E only judges the dirt.');
}

function action(_game) {
  // U-065: while waiting, Space is the fare decision —
  // the dealt flip between paying the dial and evading
  // for the fixed heat. It is made at the stop, before
  // the bus comes, and never rolled (chance doctrine).
  const boarding = Map.transit?.boarding;
  if (boarding?.phase === 'waiting' && !state.hasBall) {
    const next = boarding.fareMode === 'evade' ? 'pay' : 'evade';
    setFareMode(boarding, next);
    notify(next === 'evade'
      ? `Riding free when it comes: no fare, +${Map.transit.cfg.evasionHeat} heat.`
      : `Paying the ${Map.transit.cfg.fareCents}¢ fare like a citizen.`);
    return;
  }
  if (state.hasBall) return throwBall();
  const target = nearestTarget();
  if (target?.type === 'npc' && target.ref.id === 'mira') {
    if (state.inventory.phone > 0) {
      state.inventory.phone -= 1;
      changeCash(10);
      notify('Mira bought the phone for $10. Absolutely no follow-up questions.');
      AudioSFX.play('cash');
    } else if (state.cash >= 3) {
      changeCash(-3);
      state.inventory.soup += 1;
      notify('Bought soup for $3. Eileen has a delivery for you.');
      AudioSFX.play('cash');
    } else {
      notify('You need $3. The notebook is unmoved.');
      AudioSFX.play('warning');
    }
    return;
  }
  if (target?.type === 'dig') {
    const dig = target.ref;
    if (dig.dug) return notify('Already dug. The dirt has filed a complaint.');
    dig.dug = true;
    if (dig.reward === 'phone') {
      state.inventory.phone += 1;
      notify('Found a fictional phone. Mira resells phones with Space.');
    } else {
      changeCash(8);
      notify('Found $8 and one deeply regrettable bottle cap.');
    }
    AudioSFX.play('success');
    return;
  }
  if (target?.type === 'rival') {
    state.suspicion = Math.min(100, state.suspicion + 35);
    rival.x += Player.x < rival.x ? 45 : -45;
    notify('The argument becomes a limited civic engagement. Suspicion rising.');
    AudioSFX.play('warning');
    return;
  }
  if (target?.type === 'dog') {
    showDialogue('BRISKET', 'BORK. Translation: ball, or I become a neighborhood event.', null, 1);
    return;
  }
  // S6a Unit 8: Space at a stall is the sell side of the
  // blanket (Merch.action), as its prompt has always said.
  if (target?.type === 'merch') { Merch.action(target.ref); return; }
  // S6a host seams, in the fallthrough's own order: the
  // dig verb claims Space beside a sleeper at night; the
  // eat verb claims it while food is held. Only a press
  // neither claims becomes the swing — and the swing is
  // a crime act now (Lane G): the loop hears it on the bus
  // and the witnesses decide what it was worth.
  if (lastGame?.loopDigStep?.()) return;
  if (lastGame?.loopEatHeld?.()) return;
  gameBus.emit('loop-act', { kind: 'violence', x: Player.x, y: Player.y });
  notify('You swing at the atmosphere. The atmosphere wins on points.');
}

// --- S6a Unit 5: THE FAIRY PHONE, ANSWERABLE -------------
// Lane A Unit 4's spec, verbatim shape: the first press
// starts the mission from its data; each press after
// advances the current objective; the returned events
// render through the loop's own dialogue surface. Lane C's
// battery writer rides along: a call costs 4 from the
// phone dial's suggestion, charged on USE, never on time —
// at 0 the phone verbs refuse, named 'phone-dead'.
const PHONE_BATTERY_PER_CALL = 4;
function renderMissionEvent(ev) {
  if (ev.type === 'briefing') {
    showDialogue(ev.speaker || 'FAIRY PHONE', ev.text, null, 1);
  } else if (ev.type === 'dialogue') {
    const m = /^([A-Z][A-Z ']*):\s*(.*)$/.exec(ev.text);
    if (m) showDialogue(m[1], m[2], null, 1);
    else showDialogue('FAIRY PHONE', ev.text, null, 1);
  } else if (ev.type === 'objective-complete') {
    notify(ev.text);
  } else if (ev.type === 'quest-complete') {
    showDialogue('FAIRY PHONE', ev.text, null, 1);
    AudioSFX.play('success');
  }
}

function fairyPhoneInteract() {
  const book = lastGame?.missions;
  if (!book) { notify('A tiny phone. It is not ringing for you.'); return; }
  if (book.completions().some((c) => c.id === 'fairy_phone')) {
    showDialogue('FAIRY PHONE', book.def('fairy_phone')?.after_text || 'The tiny phone is quiet.', null, 1);
    return;
  }
  if (Player.stats.battery <= 0) {
    notify('phone-dead — the fairy phone refuses. Charge it at a pharmacy or a till.');
    AudioSFX.play('warning');
    return;
  }
  const cur = book.current('fairy_phone');
  const result = cur
    ? book.advance('fairy_phone', cur.objective.id, {})
    : book.start('fairy_phone');
  if (!result.ok) {
    notify(`The fairy phone fumbles: ${result.code}.`);
    return;
  }
  Player.stats.battery = Math.max(0, Player.stats.battery - PHONE_BATTERY_PER_CALL);
  for (const ev of result.events || []) renderMissionEvent(ev);
}

// S6a Unit 5 (delegation swap): the jam's Mira/Eileen
// literals ARE the mission data's lines — read them from
// the data (game.missionData, the defs quests.js loaded),
// so the data is the text now and the two can never drift.
// The data's lines carry their speaker prefix; showDialogue
// takes the speaker separately, so the prefix comes off.
function missionLine(missionId, objectiveId, index, fallback) {
  const defs = lastGame?.missionData;
  const def = Array.isArray(defs) ? defs.find((m) => m.id === missionId) : null;
  const objective = def?.objectives?.find((o) => o.id === objectiveId);
  const line = objective?.dialogue?.[index];
  if (!line) return fallback;
  return line.replace(/^[A-Z][A-Z ']*:\s*/, '');
}

// Unit 4: per-NPC talk counters — every conversation is
// a distinct relationship event in the secret's ledger
// (recordRelationship dedupes by event id, so the counter
// IS the honesty: the same talk never counts twice, and
// no talk is ever invented).
const talkCounts = { mira: 0, devon: 0, eileen: 0, rita: 0 };

// --- RICKSHAW ROBBERY (the story lead) --------------------
// Division of labour, deliberately the same one the soup run
// uses: this layer owns the world facts (who stands where, what
// the player is riding, how far the corner is) and the mission
// book owns the authored flow. The beats below hand the book a
// named context and let its onReward pay through the governor,
// so nothing here mints a dollar by hand the way the soup's
// changeCash(20) does — every rickshaw number lands as a
// receipt in a verified chain.
const RICK_RANGE = 92;   // px: find/deliver radius, same order as the 78px interact range
let rickQueue = [];      // authored lines still to be spoken (transient, never saved)

function rickDef() {
  const defs = lastGame?.missionData;
  return Array.isArray(defs) ? defs.find((m) => m.id === 'rickshaw_robbery') : null;
}

// The box a beat's lines live in: an outcome branch's own box
// when the beat was a choice, the objective otherwise. Mirrors
// how quests.js resolves the same data.
function rickBox(objectiveId, outcome) {
  const objective = rickDef()?.objectives?.find((o) => o.id === objectiveId);
  if (!objective) return null;
  return outcome && objective.outcomes?.[outcome]
    ? { ...objective, ...objective.outcomes[outcome] }
    : objective;
}

// Beat lines, still carrying their "SPEAKER:" tag so the box
// can name who is talking (missionLine strips it for the one
// line the soup run speaks; a choice is worth the full script).
function rickLines(objectiveId, outcome) {
  return (rickBox(objectiveId, outcome)?.dialogue || []).slice();
}

function queueRickLines(objectiveId, outcome) {
  const lines = rickLines(objectiveId, outcome);
  rickQueue = lines.map((raw) => {
    const split = String(raw).indexOf(':');
    const speaker = split > 0 && /^[A-Z][A-Z '()]*$/.test(raw.slice(0, split))
      ? raw.slice(0, split).trim()
      : null;
    const text = speaker ? raw.slice(split + 1).trim() : raw;
    const npc = speaker ? npcs.find((n) => n.name === speaker) : null;
    return { speaker: speaker || 'CITY', text, voice: npc?.voice || null, pitch: npc?.pitch || 1 };
  });
  speakRickNext();
}

function speakRickNext() {
  const next = rickQueue.shift();
  if (!next) return;
  showDialogue(next.speaker, next.text, next.voice, next.pitch);
}

// A restored save and a live playthrough seat the same bodies
// from the phase alone, so the choice is visible on the street
// after a reload, not only true in a data field.
function seatRickshawCast() {
  if (!rickshaw) return;
  const breeki = npcById('breeki');
  const eileen = npcById('eileen');
  if (!breeki) return;
  const corner = eileen || { x: rickshaw.lip.x, y: rickshaw.lip.y };
  if (state.rick === 'cab') {
    breeki.x = rickshaw.lip.x + 16;
    breeki.y = rickshaw.lip.y - 6;
  } else if (state.rick === 'choice' || state.rickChoice === 'kept') {
    breeki.x = corner.x + 30;
    breeki.y = corner.y + 10;
  } else if (state.rickChoice === 'returned') {
    // The punishment is a job: Breeki works the gate now.
    breeki.x = rickshaw.gate.x + 34;
    breeki.y = rickshaw.gate.y + 10;
  }
}

function npcById(id) {
  return npcs.find((npc) => npc.id === id) || null;
}

// Hand a beat to the book and report a refusal instead of
// swallowing it: a rejected beat is a wiring bug the player
// would otherwise only feel as a mission that never ends. The
// jam's real inventory rides along, so an authored grant or
// consume moves the item the save slice stores — once, at the
// beat that earns it (main.js's reload re-sync takes a scratch
// inventory instead, so a restored save never re-grants).
function rickBeat(objectiveId, ctx) {
  const book = lastGame?.missions;
  if (!book) return { ok: false, code: 'no-book' };
  const result = book.advance('rickshaw_robbery', objectiveId, { inventory: state.inventory, ...(ctx || {}) }, {});
  if (!result.ok) gameJournal(`Rickshaw beat refused: ${objectiveId} (${result.code}).`);
  return result;
}

// The offer, taken at the gate: Wings' briefing becomes the
// book's briefing event and the fare slip changes hands.
function beginRickshaw() {
  const book = lastGame?.missions;
  if (!book) return false;
  const started = book.start('rickshaw_robbery');
  if (!started.ok && started.code !== 'already-active') return false;
  state.rick = 'cab';
  gameJournal(rickDef()?.briefing || 'Wings lost his cab and is hiring nobody to find it.');
  queueRickLines('hear_the_word');
  rickBeat('hear_the_word');
  seatRickshawCast();
  lastJamSignature = null;
  persistJam();
  return true;
}

function stepRickshaw() {
  if (!state || !rickshaw || !motusCab) return;
  // One authored line at a time, drained when the box's own
  // timer runs out (the expiry update() already runs).
  if (!state.dialogue && rickQueue.length) speakRickNext();
  if (state.rick === 'cab' && distance(Player, motusCab) <= RICK_RANGE) {
    state.rick = 'fare';
    gameJournal(rickBox('find_the_cab')?.complete_text || 'Found the cab.');
    queueRickLines('find_the_cab');
    rickBeat('find_the_cab');
    seatRickshawCast();
    return;
  }
  if (state.rick === 'fare') {
    const aboard = state.mounted && state.rideEntity === motusCab;
    state.rickAboard = aboard;
    if (aboard) {
      const breeki = npcById('breeki');
      if (breeki) {
        // The passenger rides with the cab, which rides with
        // the player: no second position model.
        breeki.x = Player.x + 9;
        breeki.y = Player.y - 4;
      }
      const eileen = npcById('eileen');
      if (eileen && distance(Player, eileen) <= RICK_RANGE) {
        state.rick = 'choice';
        state.rickAboard = false;
        gameJournal(rickBox('run_the_fare')?.complete_text || 'Fare run, corner reached.');
        queueRickLines('run_the_fare');
        rickBeat('run_the_fare', { ride: 'pedicab', recipient: 'eileen' });
        seatRickshawCast();
        AudioSFX.play('success');
      }
    }
    return;
  }
  if (state.rick === 'choice') {
    // Both doors, one decision: the numbered keys for a
    // keyboard (the same choice1/choice2 the Night Depot
    // scene uses) and talking to the two men for touch, where
    // there are no number keys. Whichever door a player walks
    // through, resolveRickshaw runs the identical beat.
    if (Input.isPressed('choice1')) resolveRickshaw('returned');
    else if (Input.isPressed('choice2')) resolveRickshaw('kept');
    return;
  }
}

// The one decision the mission exists for. Both branches are
// paid, recorded and persisted; neither is a text effect.
function resolveRickshaw(choice) {
  if (state.rick !== 'choice' || state.rickChoice) return;
  state.rickChoice = choice;
  state.rick = choice;
  const seat = rickshawCabSeat(rickshaw);
  motusCab.x = seat.x;
  motusCab.y = seat.y;
  if (state.mounted && state.rideEntity === motusCab) {
    Player.dismount();
    state.mounted = false;
    state.rideEntity = null;
    state.ride = null;
  }
  gameJournal(rickBox('the_choice', choice)?.complete_text || `Rickshaw settled: ${choice}.`);
  rickBeat('the_choice', { outcome: choice });
  queueRickLines('the_choice', choice);
  seatRickshawCast();
  lastJamSignature = null;
  persistJam();
  AudioSFX.play(choice === 'returned' ? 'success' : 'cash');
}

function talk(npc) {
  if (npc.id === 'mira') {
    Secret.recordRelationship('mira', `talk:mira:${++talkCounts.mira}`);
    if (state.ritaMessages) {
      state.ritaMessages = false;
      Secret.recordFavor('rita-messages');
      gameJournal('Carried Rita’s messages to Mira. Comprehensible-ish, as promised.');
      showDialogue('MIRA', 'Rita’s messages. All of them. Even the ridiculous ones. Especially those.', npc.voice, npc.pitch);
      return;
    }
    if (state.mission === 'soup_done' && !Secret.getState().favors['mira-stock']) {
      Secret.recordFavor('mira-stock');
      gameJournal('Mira counted her stock with you and kept the receipt.');
      showDialogue('MIRA', 'Count it with me. Every can, every claim slip. People think the notebook is the business. The notebook is the receipt.', npc.voice, npc.pitch);
      return;
    }
    if (state.mission === 'start') {
      state.mission = 'deliver_soup';
      state.inventory.soup += 1;
      gameJournal('Mira asked you to deliver soup to Eileen near Hastings and Main.');
      showDialogue('MIRA', missionLine('soup_courier', 'collect_soup', 0,
        'Take this soup to Eileen near Hastings and Main. She pays twenty. Do not eat the merchandise.'), npc.voice, npc.pitch);
    } else {
      showDialogue('MIRA', state.mission === 'deliver_soup' ? 'Eileen. Hastings and Main. Soup is not a long-term investment.' : npc.lines[0], npc.voice, npc.pitch);
    }
    return;
  }
  if (npc.id === 'eileen') {
    Secret.recordRelationship('eileen', `talk:eileen:${++talkCounts.eileen}`);
    if (state.mission === 'deliver_soup' && state.inventory.soup > 0) {
      // The mission delivery: the $20 is the one-time mission
      // bonus, keyed to the deliver_soup objective's own
      // transition (player audit P1: it previously paid per
      // bowl carried, so a second bowl collected a second $20).
      state.inventory.soup -= 1;
      state.mission = 'soup_done';
      Secret.recordFavor('eileen-basement');
      changeCash(20);
      gameJournal('Delivered Mira’s soup to Eileen. Earned $20 and disturbing church-basement credibility.');
      showDialogue('EILEEN', missionLine('soup_courier', 'deliver_soup', 0,
        'Hot soup and no excuses. You are learning, dear. Twenty dollars.'), npc.voice, npc.pitch);
      AudioSFX.play('success');
    } else if (state.inventory.soup > 0) {
      // Repeat trade, its own price and acknowledgement: an
      // extra bowl is bought at Mira's price ($3), never at
      // the mission bonus again.
      state.inventory.soup -= 1;
      changeCash(3);
      gameJournal('Sold Eileen an extra bowl for $3. The twenty was for the errand, once.');
      showDialogue('EILEEN', 'One bowl was the errand, dear, and the twenty was for the errand. This one I buy for three, like anyone.', npc.voice, npc.pitch);
      AudioSFX.play('cash');
    } else {
      showDialogue('EILEEN', 'Mira has the soup, dear. I have the twenty dollars and the gossip.', npc.voice, npc.pitch);
    }
    return;
  }
  if (npc.id === 'marty') {
    if (state.ipoStatus === 'none' && state.cash >= 5) {
      changeCash(-5);
      state.inventory.ditch_share = 1;
      state.ipoStatus = 'pending';
      state.ipoPayout = state.time + 20;
      gameJournal('Invested $5 in Marty’s ditch-based convenience sector.');
      showDialogue('MARTY', 'Five bucks. Twenty seconds. Twelve back. Do not ask which twenty seconds.', npc.voice, npc.pitch);
    } else if (state.ipoStatus === 'pending') {
      showDialogue('MARTY', 'The valuation is maturing. Financial cheese takes time, buddy.', npc.voice, npc.pitch);
    } else {
      showDialogue('MARTY', state.cash < 5 ? 'Come back with five bucks and fewer ethics.' : 'Your portfolio is now liquid. Mostly because it was in a ditch.', npc.voice, npc.pitch);
    }
    return;
  }
  if (npc.id === 'devon') {
    Secret.recordRelationship('devon', `talk:devon:${++talkCounts.devon}`);
    if (state.inventory.phone > 0) {
      // The fictional phone goes home instead of to
      // Mira's resale — the player's choice between $10
      // and a favor is the game's, not the wiring's.
      state.inventory.phone -= 1;
      Secret.recordFavor('devon-phone');
      gameJournal('Returned Devon’s fictional phone instead of selling it.');
      showDialogue('DEVON', 'My phone! The sandwich cameras saw nothing. You are a saint of lost property.', npc.voice, npc.pitch);
    } else {
      showDialogue('DEVON', npc.lines[Math.floor(state.time / 5) % npc.lines.length], npc.voice, npc.pitch);
    }
    return;
  }
  if (npc.id === 'rita') {
    Secret.recordRelationship('rita', `talk:rita:${++talkCounts.rita}`);
    if (!state.ritaMessages && !Secret.getState().favors['rita-messages']) {
      state.ritaMessages = true;
      showDialogue('RITA', 'Take these messages to Mira, sweetheart. All of them. Especially the ridiculous ones.', npc.voice, npc.pitch);
    } else {
      showDialogue('RITA', npc.lines[Math.floor(state.time / 5) % npc.lines.length], npc.voice, npc.pitch);
    }
    return;
  }
  if (npc.id === 'jo') {
    // The module decides what Jo has for you: an ordinary
    // line, the ticket remark, or — when the ladder is
    // climbed — the invitation itself (which the module
    // delivers through the loop's own dialogue surface).
    const result = Secret.talkTo('jo');
    if (result?.type !== 'invitation') {
      showDialogue('JO', result?.text || npc.lines[0], npc.voice, npc.pitch);
    }
    return;
  }
  if (npc.id === 'wings') {
    if (state.rick === 'choice') {
      resolveRickshaw('returned');
      return;
    }
    if (state.rickChoice === 'returned') {
      showDialogue('WINGS', 'Board, chain, shift. Ask for a ride when the tier says you are a name and not a rumour.', npc.voice, npc.pitch);
      return;
    }
    if (state.rickChoice === 'kept') {
      showDialogue('WINGS', 'Every fare you work, I hear about it. The block has one subject and it is me.', npc.voice, npc.pitch);
      return;
    }
    if (state.rick) {
      showDialogue('WINGS', 'My cab. Two doors that way. If you have it, put it back; if you lost it, you are useless to me twice over.', npc.voice, npc.pitch);
      return;
    }
    // The gate condition is the data's available_after, read
    // from the mission file rather than hardcoded as a string:
    // the soup run is the block's errand, and a man with a
    // missing cab is not going to hire a stranger who has not
    // even carried soup yet.
    const after = rickDef()?.available_after;
    const afterDone = !after || (after === 'soup_courier' && state.mission === 'soup_done');
    if (!afterDone) {
      showDialogue('WINGS', 'Bring the corner some soup first. Then we can talk about my bicycle.', npc.voice, npc.pitch);
      return;
    }
    beginRickshaw();
    return;
  }
  if (npc.id === 'breeki') {
    if (state.rick === 'choice') {
      resolveRickshaw('kept');
      return;
    }
    if (state.rickChoice === 'kept') {
      showDialogue('BREEKI', 'THE PENDER RUN. Dave, I am wearing a hat now. I have a hat and a route and no employer.', npc.voice, npc.pitch);
      return;
    }
    if (state.rickChoice === 'returned') {
      showDialogue('BREEKI', 'I am employed. I am EMPLOYED, Dave. This is a uniform. It smells like soup.', npc.voice, npc.pitch);
      return;
    }
  }
  const index = Math.floor(state.time / 5) % npc.lines.length;
  showDialogue(npc.name, npc.lines[index], npc.voice, npc.pitch);
}

function throwBall() {
  state.hasBall = false;
  ball.mode = 'flying';
  ball.x = Player.x;
  ball.y = Player.y;
  const direction = Player.facing === 'left' ? -1 : 1;
  ball.targetX = Player.x + direction * 130;
  ball.targetY = Player.y + (Player.facing === 'up' ? -100 : (Player.facing === 'down' ? 100 : 0));
  dog.mode = 'chase';
  notify('Ball launched. Brisket is on the case.');
  AudioSFX.play('click');
}

function updateDog(dt) {
  if (ball.mode === 'flying') {
    moveToward(ball, { x: ball.targetX, y: ball.targetY }, 280, dt);
    if (distance(ball, { x: ball.targetX, y: ball.targetY }) < 4) ball.mode = 'ground';
  }
  if (dog.mode === 'chase') {
    moveToward(dog, ball, 180, dt);
    if (distance(dog, ball) < 18) {
      dog.mode = 'return';
      ball.mode = 'carried';
    }
  } else if (dog.mode === 'return') {
    moveToward(dog, Player, 170, dt);
    ball.x = dog.x + 10;
    ball.y = dog.y - 8;
    if (distance(dog, Player) < 28) {
      dog.mode = 'friendly';
      ball.mode = 'ground';
      ball.x = dog.x + 20;
      ball.y = dog.y + 8;
      // Unit 4: the return is a secret-ledger event too —
      // the id carries the running count, so each real
      // return counts exactly once (the module dedupes).
      Secret.recordDogReturn(`ball-return:${state.dogTrust}`);
      state.dogTrust += 1;
      changeCash(1);
      notify(`Brisket returned the ball. Trust ${state.dogTrust}. Paid $1 in civic respect.`);
      AudioSFX.play('success');
    }
  } else {
    const target = distance(dog, Player) < 180 ? Player : { x: dog.homeX, y: dog.homeY };
    if (distance(dog, target) > 65) moveToward(dog, target, 50, dt);
  }
}

function updateRival(dt) {
  if (state.suspicion > 20 && distance(rival, Player) < 220) {
    moveToward(rival, Player, 100, dt);
    if (distance(rival, Player) < 22 && state.hitCooldown <= 0) {
      state.hitCooldown = 1.2;
      damage(10, 'Rival argument connected. Health -10.', 'rival');
    }
  } else if (distance(rival, { x: rival.homeX, y: rival.homeY }) > 4) {
    moveToward(rival, { x: rival.homeX, y: rival.homeY }, 45, dt);
  }
}

function updatePuddles() {
  if (state.hazardCooldown > 0) return;
  for (const puddle of puddles) {
    if (distance(Player, puddle) < 20) {
      state.hazardCooldown = 8;
      state.slow = 3;
      damage(4, 'Suspicious puddle. Health -4 and three seconds of regret.', 'puddle');
      // Only this accepted hazard event emits a splash. Neither a draw
      // nor remaining inside the cooldown can trigger another sound.
      puddleImpact = { puddle, at: state.time };
      AudioSFX.play('splash');
      return;
    }
  }
}

function updateIpo() {
  if (state.ipoStatus === 'pending' && state.time >= state.ipoPayout) {
    state.ipoStatus = 'paid';
    state.inventory.ditch_share = 0;
    changeCash(12);
    gameJournal('Marty’s ditch share paid $12. Nobody calls it a bubble except the actual ditch water.');
    notify('DITCH IPO PAID $12. Financial history has been made damp.');
    AudioSFX.play('cash');
  }
}

function damage(amount, text, cause) {
  // S6a / Lane C Unit 3: the funnel routes through the
  // host's lethal-damage door when the loop provides one —
  // a survivable lethal hit downs the body (the ambulance
  // answers downed bodies) instead of killing it, and a
  // killing hit's cause is plumbed for the stain. Without
  // the door, the shipped subtraction stands.
  if (lastGame?.loopDamage) {
    const result = lastGame.loopDamage(amount, cause);
    notify(result.downed ? `DOWN. ${text}` : text);
    AudioSFX.play('warning');
    return result;
  }
  Player.stats.health = Math.max(0, Player.stats.health - amount);
  notify(text);
  AudioSFX.play('warning');
  return null;
}

function respawn() {
  // Death costs flow ONLY through applyDeath + governor
  // transitions (main.js handleDeath, the GAP-4 composition).
  // The jam build's silent $10 "sidewalk service charge" skim
  // lived here (Session Zero F4); it is removed — respawn
  // itself takes no cash, ever.
  Player.stats.health = 100;
  Player.x = spawn.x;
  Player.y = spawn.y;
  Player.vx = 0;
  Player.vy = 0;
  // Death cancels the call: a medical service dispatched
  // for the dying body (ambulance/fire, 'responding' or
  // mid-treatment 'medical') is stood down here, so its
  // completion fee can never land on the next life — the
  // death window is billed by applyDeath + the governor's
  // receipts alone (Session Zero F4 / acceptance F3; the
  // fee itself is a living player's price, unchanged in
  // v1-entities.js). v1 holds the entities module's own
  // serviceVehicles array (taken in init via
  // Entities.getDebug()), so this writes the same vehicle
  // records updateMedical reads; 'return' + timer 0 is
  // the state a completed treatment leaves behind.
  // state.downed clears with the body: it is the other
  // half of updateMedical's dispatch condition.
  for (const vehicle of serviceVehicles) {
    if ((vehicle.type === 'ambulance' || vehicle.type === 'fire')
      && (vehicle.state === 'medical' || vehicle.state === 'responding')) {
      vehicle.state = 'return';
      vehicle.timer = 0;
    }
  }
  state.downed = false;
  state.mounted = false;
  state.rideEntity = null;
  state.ride = null;
  Player.dismount();
  trainRide = null;
  if (sroInteriorHeld) {
    SROS.exitInterior();
    sroInteriorHeld = false;
  }
  state.suspicion = 0;
  state.slow = 0;
  state.hasBall = false;
  ball.mode = 'ground';
  ball.x = dog.x + 25;
  ball.y = dog.y + 10;
  gameJournal('Respawned at Cordova and Cambie.');
  notify('Respawned.');
}

// EILEEN RUN (v17): the jam layer's own slice of the save.
// Before this, init() rebuilt the jam state from scratch on
// every load — a delivered soup, its $20 and the mission
// itself evaporated on refresh while the account, governor
// and player saves around it persisted. The slice rides the
// save.js envelope under a new key (additive: no existing
// envelope changes shape), written whenever the slice moves.
const JAM_SAVE_KEY = 'skidz.jam.v1';
function persistJam() {
  if (!state) return;
  try {
    saveSlot(defaultStorage(), JAM_SAVE_KEY, {
      mission: state.mission,
      cash: state.cash,
      time: state.time,
      ipoStatus: state.ipoStatus,
      ipoPayout: state.ipoPayout,
      inventory: {
        soup: state.inventory.soup,
        phone: state.inventory.phone,
        ditch_share: state.inventory.ditch_share,
        fare_slip: state.inventory.fare_slip,
      },
      rick: state.rick,
      rickChoice: state.rickChoice,
      ritaMessages: state.ritaMessages === true,
    });
  } catch { /* storage unavailable: the session still plays */ }
}
function restoreJam() {
  try {
    const loaded = loadSlot(defaultStorage(), JAM_SAVE_KEY);
    const d = loaded?.data;
    if (!d || typeof d !== 'object') return;
    if (!['start', 'deliver_soup', 'soup_done'].includes(d.mission)) return;
    if (!Number.isFinite(d.cash) || d.cash < 0) return;
    // The rickshaw slice is its own closed set, validated
    // before anything is applied: an unknown phase or a torn
    // record (a terminal phase whose choice does not match it)
    // is rejected whole, exactly like an unknown mission value,
    // so a corrupt save degrades to a fresh jam instead of
    // stranding the player mid-ride. A v19 save simply has no
    // rick fields and is untouched by this.
    const phases = [null, 'cab', 'fare', 'choice', 'returned', 'kept'];
    const choices = [null, 'returned', 'kept'];
    if ('rick' in d && !phases.includes(d.rick)) return;
    if ('rickChoice' in d && !choices.includes(d.rickChoice)) return;
    if (['returned', 'kept'].includes(d.rick) && d.rickChoice !== d.rick) return;
    if (d.rickChoice && !['returned', 'kept'].includes(d.rick)) return;
    const inv = d.inventory || {};
    const count = (n) => (Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0);
    state.mission = d.mission;
    state.cash = d.cash;
    if (Number.isFinite(d.time) && d.time >= 0) state.time = d.time;
    if (['none', 'pending', 'paid'].includes(d.ipoStatus)) state.ipoStatus = d.ipoStatus;
    if (Number.isFinite(d.ipoPayout) && d.ipoPayout >= 0) state.ipoPayout = d.ipoPayout;
    state.inventory.soup = count(inv.soup);
    state.inventory.phone = count(inv.phone);
    state.inventory.ditch_share = count(inv.ditch_share);
    state.inventory.fare_slip = count(inv.fare_slip);
    state.rick = 'rick' in d ? d.rick : null;
    state.rickChoice = 'rickChoice' in d ? d.rickChoice : null;
    state.ritaMessages = d.ritaMessages === true;
  } catch { /* a bad jam save falls back to a fresh jam */ }
}

function changeCash(amount) {
  state.cash = Math.max(0, state.cash + amount);
}

// The slice is written from update() on a change signature,
// not from the mutation sites: several flows move cash and
// inventory in separate statements (buying soup charges first,
// then increments), and a write taken mid-flow would persist
// a state that never existed for the player.
let lastJamSignature = null;
function persistJamIfChanged() {
  if (!state) return;
  const sig = [state.mission, state.cash, state.inventory.soup, state.inventory.phone,
    state.inventory.ditch_share, state.inventory.fare_slip, state.ipoStatus, state.ritaMessages,
    state.rick, state.rickChoice].join('|');
  if (sig === lastJamSignature) return;
  lastJamSignature = sig;
  persistJam();
}

function gameJournal(text) {
  if (!window.__eastVanGame) return;
  window.__eastVanGame.journal.legit.push(text);
}

// Notice discipline (PHONE PLAYTEST FIX, 2026-11-24): the
// notice slot used to be winner-take-all — every notify()
// overwrote the text on screen, so in a busy moment (68 call
// sites) popups clobbered each other mid-sentence and most
// were never read at all (the cybertruck banner's 323-in-180 s
// flood was this same contention, damped at its source). Now
// a notice shows for its full duration and the rest wait in
// a FIFO queue: one at a time, arrival order, no overlaps.
// A consecutive repeat of the text already showing or last
// queued adds nothing and is dropped; the queue is capped
// and sheds its OLDEST pending entry, never the one showing.
const NOTICE_QUEUE_MAX = 4;

function notify(text, seconds = 3.5) {
  const entry = { text: String(text), seconds };
  if (!state.notice) {
    state.notice = { text: entry.text, until: state.time + entry.seconds };
    return;
  }
  const lastQueued = state.noticeQueue[state.noticeQueue.length - 1];
  if (state.notice.text === entry.text || (lastQueued && lastQueued.text === entry.text)) return;
  if (state.noticeQueue.length >= NOTICE_QUEUE_MAX) state.noticeQueue.shift();
  state.noticeQueue.push(entry);
}

// Retire the showing notice when its time is up and promote
// the next queued one, if any — the only place state.notice
// is cleared, so the queue can never be stranded behind a
// stale slot.
function expireNotice() {
  if (!state.notice || state.time < state.notice.until) return;
  const next = state.noticeQueue.shift();
  state.notice = next ? { text: next.text, until: state.time + next.seconds } : null;
}

function showDialogue(speaker, text, voicePath, pitch) {
  state.dialogue = { speaker, text, until: state.time + Math.max(4, text.length / 24) };
  if (voicePath) AudioSFX.playVoice(voicePath, pitch);
  else AudioSFX.play('click');
}

function moveToward(entity, target, speed, dt) {
  const dx = target.x - entity.x;
  const dy = target.y - entity.y;
  const length = Math.hypot(dx, dy);
  if (length < 0.001) return;
  const step = Math.min(length, speed * dt);
  entity.x += dx / length * step;
  entity.y += dy / length * step;
}

function togglePause(game) {
  game.paused = !game.paused;
  UI.showMenu(game.paused ? 'pause' : 'play');
  notify(game.paused ? 'Paused.' : 'Back to poor decisions.');
}

function drawPuddle(ctx, puddle) {
  const { x, y } = puddle;
  if (!inView(ctx, x - 34, y - 36, 68, 54)) return;
  // Request both splash frames while approaching. No effect plays here.
  if (Sprites.state('gen:fx_splash') === 'idle') Sprites.get('gen:fx_splash');
  if (Sprites.state('gen:fx_splash_1') === 'idle') Sprites.get('gen:fx_splash_1');
  ctx.save();
  // Original source cells have transparent padding. Crop to the wet
  // pixels so the centre stays at the existing hazard coordinate.
  if (!Sprites.draw(ctx, 'gen:prop_puddle', 4, 40, 48, 20, x - 22, y - 10, 44, 20)) {
    ctx.fillStyle = 'rgba(40, 214, 220, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#a6fbff';
  ctx.fillRect(x - 14, y - 5, 9, 2);
  ctx.fillRect(x + 9, y + 4, 5, 2);
  const age = puddleImpact?.puddle === puddle ? state.time - puddleImpact.at : Infinity;
  if (age >= 0 && age < 0.44) {
    const phase = age / 0.44;
    const lift = Math.round(4 * phase * (1 - phase) * 11);
    const spread = 20 + Math.round(phase * 12);
    ctx.globalAlpha = Math.min(1, (1 - phase) * 3);
    ctx.strokeStyle = '#a6fbff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, spread, spread * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    const key = phase < 0.42 ? 'gen:fx_splash' : 'gen:fx_splash_1';
    if (!Sprites.draw(ctx, key, 4, 44, 44, 16, x - spread, y - lift - 13, spread * 2, 16)) {
      for (const sign of [-1, 1]) ctx.fillRect(x + sign * (spread - 3), y - lift - 9, 3, 4);
    }
  } else {
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#16253b';
    ctx.fillText('?', x + 1, y + 5);
    ctx.fillStyle = '#f5e84a';
    ctx.fillText('?', x, y + 4);
  }
  ctx.restore();
}

function draw(ctx, camera) {
  if (!state) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.imageSmoothingEnabled = false;
  for (const puddle of puddles) drawPuddle(ctx, puddle);
  for (const dig of digs) {
    ctx.fillStyle = dig.dug ? '#171426' : '#ff941f';
    ctx.fillRect(dig.x - 10, dig.y - 5, 20, 10);
    ctx.fillStyle = '#f1f0d8';
    ctx.fillText(dig.dug ? '·' : 'X', dig.x - 4, dig.y + 5);
  }
  for (const npc of npcs) drawPerson(ctx, npc);
  // The entities module's own world: traffic (pedicabs
  // included), service vehicles (the PIGGY patrol cars) and
  // the legacy street people. drawWorld is draw() minus the
  // parked rides — those stay drawRides below (U-047).
  Entities.drawWorld(ctx);
  Entities.drawPopulation(ctx);
  drawRival(ctx);
  drawRides(ctx);
  SROS.draw(ctx);
  drawZoneRemotes(ctx);
  drawDog(ctx);
  if (trainRide) {
    ctx.fillStyle = '#2764a5';
    ctx.fillRect(Player.x - 32, Player.y - 16, 64, 26);
    ctx.fillStyle = '#e0f780';
    ctx.fillRect(Player.x - 27, Player.y - 5, 54, 5);
    ctx.fillStyle = '#11151c';
    ctx.fillRect(Player.x - 32, Player.y + 10, 64, 4);
    label(ctx, 'EXPO LINE', Player.x, Player.y - 24, '#7ec3ea');
  }
  if (ball.mode !== 'held') drawBall(ctx, ball.x, ball.y);
  if (state.hasBall) drawBall(ctx, Player.x + 10, Player.y - 16);
  ctx.restore();
  // S6a Unit 8: the merch stalls stand in the world (the
  // module translates by the camera itself, like the
  // office below).
  Merch.draw(ctx, camera);
  // Unit 4: the office stands in the world (the module
  // translates by the camera itself, and only draws in
  // free-roam — inside the scene its overlay is the view).
  Secret.draw(ctx, camera);
}

const STORY_NPC_SPRITE = {
  hustler: 'npc_08', passenger: 'npc_01', commercial: 'npc_07',
  courier: 'npc_02', rush: 'npc_11',
};

function drawPerson(ctx, npc) {
  const x = Math.round(npc.x - 16), y = Math.round(npc.y - 40);
  const portrait = npc.id === 'eileen' && Sprites.draw(ctx, 'gen:people_eileen_down_0', x, y, 32, 48);
  const art = !portrait && Sprites.get(STORY_NPC_SPRITE[npc.image] || 'npc_01');
  const width = art && art.height ? Math.round(58 * art.width / art.height) : 0;
  const painted = width && Sprites.drawImage(ctx, art, Math.round(npc.x - width / 2), Math.round(npc.y - 50), width, 58);
  if (!portrait && !painted) {
    // RENDERER-SPEC §4.2: the fallback figure fills the
    // same 32x48 box the sprite path draws — a missing
    // sprite must not shrink the person.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(npc.x - 13, npc.y + 6, 26, 4);
    ctx.fillStyle = '#17151f';
    ctx.fillRect(npc.x - 10, npc.y + 3, 9, 5);
    ctx.fillRect(npc.x + 1, npc.y + 3, 9, 5);
    ctx.fillStyle = '#24202a';
    ctx.fillRect(npc.x - 9, npc.y - 6, 8, 10);
    ctx.fillRect(npc.x + 1, npc.y - 6, 8, 10);
    ctx.fillStyle = '#17151f';
    ctx.fillRect(npc.x - 12, npc.y - 26, 24, 19);
    ctx.fillStyle = npc.color;
    ctx.fillRect(npc.x - 10, npc.y - 26, 20, 17);
    ctx.fillRect(npc.x - 14, npc.y - 24, 4, 12);
    ctx.fillRect(npc.x + 10, npc.y - 24, 4, 12);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(npc.x - 14, npc.y - 13, 4, 4);
    ctx.fillRect(npc.x + 10, npc.y - 13, 4, 4);
    ctx.fillRect(npc.x - 8, npc.y - 40, 16, 15);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(npc.x - 7, npc.y - 38, 14, 12);
    ctx.fillStyle = '#171426';
    ctx.fillRect(npc.x - 8, npc.y - 40, 16, 6);
  }
  label(ctx, npc.name, npc.x, npc.y - 50, '#f5e84a');
}

function drawRival(ctx) {
  // RENDERER-SPEC §4.2: the rival is a standard body too.
  const color = state.suspicion > 20 ? '#df6b5f' : '#77717b';
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(rival.x - 13, rival.y + 8, 26, 4);
  ctx.fillStyle = '#17151f';
  ctx.fillRect(rival.x - 10, rival.y + 5, 9, 5);
  ctx.fillRect(rival.x + 1, rival.y + 5, 9, 5);
  ctx.fillStyle = '#24202a';
  ctx.fillRect(rival.x - 9, rival.y - 4, 8, 10);
  ctx.fillRect(rival.x + 1, rival.y - 4, 8, 10);
  ctx.fillStyle = '#17151f';
  ctx.fillRect(rival.x - 12, rival.y - 24, 24, 19);
  ctx.fillStyle = color;
  ctx.fillRect(rival.x - 10, rival.y - 24, 20, 17);
  ctx.fillRect(rival.x - 14, rival.y - 22, 4, 12);
  ctx.fillRect(rival.x + 10, rival.y - 22, 4, 12);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(rival.x - 14, rival.y - 11, 4, 4);
  ctx.fillRect(rival.x + 10, rival.y - 11, 4, 4);
  ctx.fillRect(rival.x - 8, rival.y - 38, 16, 15);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(rival.x - 7, rival.y - 36, 14, 12);
  ctx.fillStyle = '#171426';
  ctx.fillRect(rival.x - 8, rival.y - 38, 16, 6);
  label(ctx, 'RIVAL', rival.x, rival.y - 44, '#df6b5f');
}

// U-047: the parked roster is VISIBLE — until now only
// the bicycle was ever drawn (Entities.draw has no caller
// in the shipped loop), so thirteen rideable rides stood
// west of spawn as pure data. Every parked ride draws
// with its name when the player is near; the mounted ride
// draws at the player's feet.
function drawRides(ctx) {
  for (const ride of rides) {
    if (state.mounted && state.rideEntity === ride) continue;
    // WO-18: a parked ride leans at its dealt angle — locked to
    // the frontage, never squared up like stock on a shelf.
    // The mounted ride below rides at the player's own angle
    // (none: it draws at the player's feet, as it always has).
    if (ride.angle) {
      ctx.save();
      ctx.translate(ride.x, ride.y);
      ctx.rotate(ride.angle);
      drawRideGlyph(ctx, ride, 0, 0);
      ctx.restore();
    } else {
      drawRideGlyph(ctx, ride, ride.x, ride.y);
    }
  }
  // Name labels after the glyphs, staggered: a locked pair
  // (WO-18) stands ~17px apart, so two labels at the same
  // height print through each other — each label that would
  // collide with an earlier one lifts a line instead.
  const labelled = rides.filter((ride) => !(state.mounted && state.rideEntity === ride)
    && distance(Player, ride) <= 140);
  labelled.forEach((ride, index) => {
    const lift = labelled.slice(0, index)
      .filter((other) => Math.abs(other.x - ride.x) < 76 && Math.abs(other.y - ride.y) < 24).length * 12;
    label(ctx, String(ride.name).toUpperCase(), ride.x, ride.y - 14 - lift, '#aeb6b3');
  });
  if (state.mounted && state.rideEntity) {
    drawRideGlyph(ctx, state.rideEntity, Player.x, Player.y);
  }
}

function drawRideGlyph(ctx, ride, x, y) {
  if (!inView(ctx, x - 20, y - 20, 40, 40)) return;
  const id = ride.id.startsWith('vendor-bike') ? 'vendor-bike' : ride.id;
  // The player is drawn separately. Use the empty frame under the
  // rider so a second baked-in character never masks their cosmetics.
  const facing = state.mounted && state.rideEntity === ride ? Player.facing : undefined;
  const key = GeneratedArt.rideKey(id, facing);
  if (Sprites.has(key) && Sprites.draw(ctx, key, x - 16, y - 16, 32, 32)) return;
  ctx.lineWidth = 3;
  if (ride.id === 'bicycle' || ride.id.startsWith('vendor-bike')) {
    ctx.strokeStyle = '#28d6dc';
    ctx.beginPath();
    ctx.arc(x - 10, y + 8, 7, 0, Math.PI * 2);
    ctx.arc(x + 10, y + 8, 7, 0, Math.PI * 2);
    ctx.moveTo(x - 10, y + 8);
    ctx.lineTo(x, y - 3);
    ctx.lineTo(x + 10, y + 8);
    ctx.lineTo(x - 10, y + 8);
    ctx.stroke();
    return;
  }
  ctx.strokeStyle = ride.color || '#aeb6b3';
  if (ride.id === 'pedicab') {
    // The MOTUS cab reads as the thing it is: chair and canopy
    // in front, pedals and a moustache behind. Two wheels, a
    // frame, a box, an arc — legible at native 960x540 size
    // without a sprite sheet, matching the rest of the row.
    ctx.beginPath();
    ctx.arc(x + 12, y + 9, 5.5, 0, Math.PI * 2);
    ctx.moveTo(x - 6.5, y + 9);
    ctx.arc(x - 12, y + 9, 5.5, 0, Math.PI * 2);
    ctx.moveTo(x - 12, y + 3.5);
    ctx.lineTo(x + 4, y - 7);
    ctx.lineTo(x + 12, y + 3.5);
    ctx.moveTo(x - 21, y - 7);
    ctx.lineTo(x - 21, y + 2);
    ctx.lineTo(x - 9, y + 2);
    ctx.lineTo(x - 9, y - 7);
    ctx.closePath();
    ctx.moveTo(x - 8, y - 7);
    ctx.arc(x - 15, y - 7, 7, 0, Math.PI);
    ctx.stroke();
  } else if (ride.id.includes('wheelchair') || ride.id.includes('scooter')) {
    ctx.strokeRect(x - 12, y - 2, 24, 12);
    ctx.beginPath();
    ctx.arc(x - 8, y + 11, 5, 0, Math.PI * 2);
    ctx.arc(x + 8, y + 11, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ride.id.includes('skate') || ride.id === 'rollerblades' || ride.id === 'crutches') {
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 8);
    ctx.lineTo(x + 14, y + 3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x - 10, y + 8, 6, 0, Math.PI * 2);
    ctx.arc(x + 10, y + 8, 6, 0, Math.PI * 2);
    ctx.moveTo(x - 10, y + 8);
    ctx.lineTo(x, y - 2);
    ctx.lineTo(x + 10, y + 8);
    ctx.stroke();
  }
}

function drawDog(ctx) {
  if (!Sprites.draw(ctx, 'gen:critter_dog', dog.x - 16, dog.y - 18, 32, 32)) {
    ctx.fillStyle = '#b86b3d';
    ctx.fillRect(dog.x - 12, dog.y - 5, 24, 12);
    ctx.fillRect(dog.x + 7, dog.y - 13, 12, 12);
    ctx.fillStyle = '#e6ad67';
    ctx.fillRect(dog.x + 12, dog.y - 7, 8, 5);
    ctx.fillStyle = '#171426';
    ctx.fillRect(dog.x + 15, dog.y - 10, 2, 2);
    ctx.fillRect(dog.x - 9, dog.y + 7, 4, 6);
    ctx.fillRect(dog.x + 6, dog.y + 7, 4, 6);
    ctx.fillRect(dog.x - 16, dog.y - 9, 4, 7);
  }
  label(ctx, dog.mode === 'friendly' ? 'BRISKET' : dog.mode.toUpperCase(), dog.x, dog.y - 23, '#ff941f');
}

function drawBall(ctx, x, y) {
  ctx.fillStyle = '#ff941f';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e84a';
  ctx.fillRect(x - 1, y - 3, 2, 6);
}

function label(ctx, text, x, y, color) {
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawOverlay(ctx) {
  if (!state) return;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ctx.save();
  ctx.strokeStyle = 'rgba(110,180,220,0.16)';
  ctx.lineWidth = 1;
  for (let index = 0; index < 70; index += 1) {
    const x = (index * 137 + state.time * 170) % (width + 80) - 40;
    const y = (index * 79 + state.time * 260) % (height + 60) - 30;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 13);
    ctx.stroke();
  }
  // WO-17: this panel used to sit at a fixed y=76 — under a
  // 66px HUD that worked; under the grid HUD plus the zone
  // plate it landed ON the transit label and the F2 status
  // box, and their text bled around its edges. Now the whole
  // under-HUD stack is slotted off the UI's measured top
  // stack (last completed draw — the heights change rarely
  // and discretely): transit +2, status +20, haunt +54
  // (main.js's slots), this panel +84, party +152, notice
  // +198. No slot can touch another.
  const stackBase = Math.max(UI.getTopStackHeight(), 96);
  const panelY = stackBase + 84;
  panel(ctx, 12, panelY, 300, 62);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0f780';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`${missionText()}`, 24, panelY + 20);
  ctx.fillStyle = '#f1f0d8';
  ctx.fillText(`Soup ${state.inventory.soup} · Phones ${state.inventory.phone} · Brisket ${state.dogTrust}`, 24, panelY + 40);
  if (state.suspicion > 1) {
    ctx.fillStyle = '#df6b5f';
    ctx.fillText(`SUSPICION ${Math.round(state.suspicion)}%`, 24, panelY + 58);
  } else {
    ctx.fillStyle = '#aeb6b3';
    ctx.fillText('M mute · Esc pause', 24, panelY + 58);
  }
  // WO-302's badge, consumed (Unit 3b): the player's zone
  // is throwing a block party — the mode the DO reports,
  // in the player's face, while it lasts.
  if (zoneStatusCache?.mode === 'party') {
    panel(ctx, 12, stackBase + 152, 300, 34);
    centered(ctx, `BLOCK PARTY · ${(zoneStatusCache.zone || '').replaceAll('-', ' ').toUpperCase()}`, 162, stackBase + 174, '#e0f780', 'bold 12px monospace');
  }
  // Interactive dialogue already owns the lower panel and its choices.
  // A second caption or notification must never cover those hit targets.
  const dialoguePanel = UI.getDialogueView();
  if (state.notice && !dialoguePanel) {
    panel(ctx, width / 2 - 280, stackBase + 198, 560, 44);
    centered(ctx, state.notice.text, width / 2, stackBase + 226, '#f5e84a', 'bold 14px monospace');
  }
  if (state.dialogue && !dialoguePanel) {
    // Leave the actual (wrapping, scalable) input prompt visible and clickable.
    const prompt = UI.getLayoutBoxes().find(box => box.id === 'prompt');
    const base = Math.min(height - 36, (prompt?.y ?? height) - 8);
    panel(ctx, 110, base - 116, width - 220, 116);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#28d6dc';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(state.dialogue.speaker, 132, base - 86);
    ctx.fillStyle = '#f1f0d8';
    ctx.font = '14px monospace';
    const lines = wrapText(state.dialogue.text, 74);
    lines.slice(0, 3).forEach((line, index) => ctx.fillText(line, 132, base - 58 + index * 20));
  }
  SROS.drawOverlay(ctx);
  // The interior is a full-screen scene: it draws last,
  // over the street view it replaced.
  if (sroInteriorHeld) SROS.drawInterior(ctx, { width, height });
  ctx.restore();
  // Unit 4: the Night Depot's scene/credits overlay is
  // the topmost surface in the game while it runs (the
  // module no-ops in free-roam).
  Secret.drawOverlay(ctx);
}

function missionText() {
  // The rickshaw line reads its prompt from the mission file
  // through the book's own current objective, so the HUD and
  // the data cannot drift apart (a hand-copied HUD line is how
  // an authored objective silently stops being the objective).
  if (state.rick === 'cab' || state.rick === 'fare' || state.rick === 'choice') {
    const current = lastGame?.missions?.current?.('rickshaw_robbery');
    const line = current?.objective?.prompt;
    if (line) return line;
  }
  if (state.rickChoice === 'returned') return 'Cab home · your name is on the MOTUS board';
  if (state.rickChoice === 'kept') return 'Cab working the Pender run · the block has opinions';
  if (state.mission === 'deliver_soup') return 'Deliver soup to Eileen at Hastings/Main';
  if (state.mission === 'soup_done') return 'Soup delivered · talk to WINGS at the Rickshaw door on Pender';
  return 'Talk to Mira · find something to do';
}

function panel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(15,15,29,0.9)';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = '#52634b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
}

function centered(ctx, text, x, y, color, font) {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const index = lines.length - 1;
    if ((lines[index] + ' ' + word).trim().length > maxChars) lines.push(word);
    else lines[index] = (lines[index] + ' ' + word).trim();
  }
  return lines;
}

function demo(game, npcId = 'mira') {
  const npc = npcs.find(candidate => candidate.id === npcId) || npcs[0];
  Player.x = npc.x - 30;
  Player.y = npc.y;
  talk(npc);
}

function getDebugState() {
  return {
    state, npcs, dog, ball, bike, rival, digs, puddles, trainRide,
    rickshaw, motusCab,
    zoneStatus: zoneStatusCache, lastTravel,
    // The instruction the player actually reads, through the
    // same debug seam everything else is inspected through.
    hud: missionText(),
    episodeVerdict: lastEpisodeVerdict ? { ...lastEpisodeVerdict } : (episodeVerdict ? { ...episodeVerdict } : null),
  };
}

export const V1 = { init, beforeUpdate, update, interact, action, draw, drawOverlay, togglePause, demo, getDebugState };
