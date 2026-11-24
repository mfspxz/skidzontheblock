import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';
import { createWeatherClient, updateWeather, survivalEffects, vancouverNow } from './weather.js';
import {
  createZoneSpawner, dealBarCrowds, dealStallCrowds, dealGrandmothers, dealDealerCourt, dealTribes, dialogueGroupFor,
  vendorStateAt, vendorRecordFor, NPC_IDENTITIES,
} from './npc.js';
import { Economy as V1Economy } from './v1-economy.js';
import { zoneAtAll } from './v1-corners.js';
import { createEncounterRunner } from './minigames.js';
import { createNpcExchange } from './npc-exchange.js';
import { Factions } from './systems/factions.js';
import { createDialogueEngine } from './systems/dialogue.js';
import { gameBus } from './systems/bus.js';

const RIDE_SPECS = [
  ['wheelchair', 'Wheelchair', 32], ['electric-wheelchair', 'Electric wheelchair', 64],
  ['mobility-scooter', 'Mobility scooter', 56], ['scooter', 'Scooter', 72],
  ['trick-scooter', 'Trick scooter', 82], ['electric-scooter', 'Electric scooter', 96],
  ['bmx', 'BMX', 88], ['bicycle', 'Bicycle', 80], ['ebike', 'E-bike', 112],
  ['skateboard', 'Skateboard', 64], ['eskate', 'E-skate', 96], ['crutches', 'Crutches', 28],
  ['dog-skate', 'Skate towed by dog', 100], ['rollerblades', 'Rollerblades', 76],
];
const VEHICLE_TYPES = [
  ['car', 28], ['taxi', 10], ['cybertruck', 6], ['ups', 7], ['fedex', 7],
  ['pedicab', 8], ['amazon', 7], ['canada-post', 7], ['transport', 7],
  ['creepy-van', 6], ['spray-box', 7],
];
// Car traffic's hit tuning (Zack's ruling, 2026-11-23: cars run
// you over too). A moving vehicle whose body reaches the
// player's body connects at hitDamage through the damage funnel
// with the 'traffic' cause — the same machinery that names bus
// deaths; the old centre-distance clip survives as the
// near-miss tier at clipDamage.
export const CAR_TUNING = {
  hitDamage: 20,
  clipDamage: 5,
  hitCooldownS: 2, // per vehicle, shared by both tiers
  playerHalfWidth: 6, // the bus hazard's body box (BUS_TUNING)
  playerHalfHeight: 8,
};
// Drawn size is hit size: one table for drawTraffic and the
// collision rect, so what you see is what runs you over.
function vehicleSize(type) {
  const long = ['transport', 'amazon', 'canada-post', 'ups', 'fedex', 'spray-box'].includes(type);
  return { lengthPx: long ? 52 : (type === 'cybertruck' ? 38 : 30), widthPx: long ? 22 : 18 };
}
const PEOPLE_ROLES = ['neighbor', 'neighbor', 'neighbor', 'vendor', 'courier', 'punk', 'student', 'musician', 'sex-worker', 'pig-cop', 'shopkeeper', 'pharmacist'];
const COLORS = ['#e927a9', '#28d6dc', '#ff941f', '#f5e84a', '#77717b', '#52634b', '#d9a066'];
const AMBIENT = [
  'GOOP BADGER! Breeki goop badger!',
  '6up! The goof has entered the jurisdiction.',
  '7 UP! Check yo Sprite! SODA! SODA!',
  'City Hall is a parking meter with a pension.',
  'Alcohol is a subscription to worse decisions.',
  'God is not on the lease, but the soup is still due at noon.',
  'Piggy Patrol has better legs than City Council.',
  'Mira owns my bicycle, my ditch, and my remaining shame.',
];

let context = null;
let rides = [];
let serviceVehicles = [];
let traffic = [];
let people = [];
// WO-004 wiring: weather + the world clock come from weather.js —
// the Open-Meteo client (mode labelled 'LIVE' / 'OFFLINE MODEL',
// verbatim) and the real America/Vancouver clock. `weather` below is
// a view refreshed from the client on every update; its display
// fields are read from survivalEffects(), per the WO-004 receipt.
let weatherClient = createWeatherClient();
let weather = weatherView();
let clock = { hour: 12, minute: 0, weekday: 1, text: '12:00', rush: false };
let clockTimer = 0;
// INTEGRATION (Stream 2, U-028/U-033/U-035): the dealt
// population in the loop. The spawner (cast + identities,
// derived zones included) syncs against the zone under the
// player's feet; bar crowds deal from the same clock. The
// governor is read lazily off the game object — Stream 1
// boots it in main.js — and the surfaces rebuild when it
// appears or changes. No governor → neutral meters, exactly
// the shipped behaviour.
let spawner = null;
let spawnerGovernor = undefined;
let encounterRunner = null;
// U-043 HOOKUP (Lane C, Wave 20): the dialogue engine,
// built beside the encounter runner on the shared
// gameBus (the instance main.js owns). Dealer bodies
// open the authored 'dealer-approach' conversation
// instead of taking a bare quote from the runner; the
// body a session belongs to is held here so the host's
// choice keys can advance it (Entities.dialogueChoose)
// and a walk-away can be named.
let dialogue = null;
let dialogueBody = null;
let population = [];
let barCrowdBodies = [];
let stallCrowdBodies = [];
let grandmotherBodies = [];
let courtBodies = [];
let tribeBodies = [];
// WO-006 patrol pressure, blended into updatePolice. The
// no-governor record is the identity blend (floor 0, scale
// 1, the shipped 150 px observe distance).
let patrolPressureNow = { level: 1, suspicionFloor: 0, patrolSpeedScale: 1, aggroRadiusPx: 150, law: null, source: 'no-governor' };

function liveGovernor() {
  return context?.game?.governor || null;
}

function ensurePopulationSurfaces() {
  const gov = liveGovernor();
  if (spawner && gov === spawnerGovernor) return;
  spawnerGovernor = gov;
  spawner = createZoneSpawner({ governor: gov, routines: true });
  encounterRunner = createEncounterRunner({
    governor: gov,
    // npc-exchange refuses to exist without a governor —
    // without one, talk encounters report 'no-exchange'
    // through the runner, named, per the U-029 receipt.
    exchange: gov ? createNpcExchange({ governor: gov }) : null,
  });
}

function updatePopulation() {
  ensurePopulationSurfaces();
  const gov = spawnerGovernor;
  patrolPressureNow = gov
    ? { ...Factions.patrolPressure(gov), source: 'governor' }
    : { level: 1, suspicionFloor: 0, patrolSpeedScale: 1, aggroRadiusPx: 150, law: null, source: 'no-governor' };
  const zone = zoneAtAll(Player.x, Player.y);
  const minuteOfDay = clock.hour * 60 + clock.minute;
  // Weather overrides ride the sync input (U-035): the
  // survivalEffects surface is one of weatherStateOf's
  // three honest shapes.
  const { active } = spawner.sync({
    zone, hour: clock.hour, minuteOfDay, weather: weather.effects,
  });
  population = active;
  barCrowdBodies = dealBarCrowds({ weekday: clock.weekday, minuteOfDay });
  // Wave-3: the dealing stall's own street cast — the
  // stall stands in no zone, so this dealt layer (not the
  // spawner) is what puts bystanders within witness range
  // of a serve during dealing hours.
  stallCrowdBodies = dealStallCrowds({ minuteOfDay });
  // Wave-3 Unit 3: the grandmothers' dealt presence —
  // bench corners, daytime-weighted (npc.js
  // dealGrandmothers). The bench-sight summons and the
  // reaction table's grandmother row attach to these.
  grandmotherBodies = dealGrandmothers({ minuteOfDay });
  // Wave-4 Unit 1: the dealer-court's holder — the
  // Connection, dealt at the east blanket around the
  // midnight sitting (npc.js dealDealerCourt). The tree
  // had a mouth (the goof choice) but no body to open it;
  // now the court's own ground deals its judge.
  courtBodies = dealDealerCourt({ minuteOfDay });
  // Wave-4 Unit 2: the tribes' dealt presence — rock on
  // the east blanket, down on the benches, side on the
  // north corners (npc.js dealTribes). The goof economy's
  // tribe rung resolves against these bodies.
  tribeBodies = dealTribes({ minuteOfDay });
  // S6a: walking out of earshot walks from a pending dealer
  // offer — the walk half of check-first/trust-or-walk.
  if (pendingDealerOffer && distance(Player, pendingDealerOffer.body) > 140) {
    pendingDealerOffer = null;
  }
}

// S6a / Lane G hookup 1: population bodies carry `facing`,
// and the SAME body objects come back every call — the
// witness system keys its perception state on the object
// (a WeakMap), so a per-call copy would reset every cone
// on the block each tick. Bar-crowd wrappers are cached on
// their source body for the same reason. A body with no
// facing of its own faces the street ('down', +y) — the
// dealt default witness.js's facingOf would otherwise
// assume east for.
// S6a witness-identity fix: the spawner re-deals the cast
// into NEW objects whenever a dealt position changes —
// identity routines move every game minute and the sync
// signature covers positions — while Lane G's witness
// system keys its perception state by body OBJECT. Keyed
// by object, attention wiped every re-deal, faster than
// any act's window: no witness could ever finish seeing
// anything. The census therefore hands out wrappers keyed
// by body ID — stable for as long as the body stands,
// each reading through to the body's current dealt object
// (positions stay live). A body that leaves the census
// loses its wrapper, and its witness state with it: it
// left.
const stableBodies = new globalThis.Map(); // (Map here is the game's map module)
function stableBody(ref, source) {
  if (!ref || ref.id == null) return ref;
  let entry = stableBodies.get(ref.id);
  if (!entry) {
    const holder = { ref, source };
    const proxy = new Proxy(holder, {
      get(h, k) {
        if (k === 'populationSource') return h.source;
        const v = h.ref[k];
        if (k === 'type') return v || h.ref.role;
        if (k === 'zoneId' && h.source === 'bar-crowd' && v === undefined) return null;
        return v;
      },
      set(h, k, v) { h.ref[k] = v; return true; },
      has(h, k) { return k in h.ref; },
    });
    entry = { holder, proxy };
    stableBodies.set(ref.id, entry);
  }
  entry.holder.ref = ref;
  entry.holder.source = source;
  return entry.proxy;
}

function populationBodies() {
  const all = [
    ...population.map((body) => stableBody(body, 'spawner')),
    ...barCrowdBodies.map((body, index) => stableBody(
      body?.id ? body : { ...body, id: `bar-crowd-${index}` }, 'bar-crowd')),
    ...stallCrowdBodies.map((body) => stableBody(body, 'stall-crowd')),
    ...grandmotherBodies.map((body) => stableBody(body, 'grandmother')),
    ...courtBodies.map((body) => stableBody(body, 'dealer-court')),
    ...tribeBodies.map((body) => stableBody(body, 'tribe')),
  ];
  const seen = new Set(all.map((body) => body.id));
  for (const id of [...stableBodies.keys()]) {
    if (!seen.has(id)) stableBodies.delete(id);
  }
  // Lane G hookup 1: population bodies carry a facing (the
  // witness cone reads it) — a body the deal left faceless
  // faces down, the block's reading direction.
  for (const body of all) {
    if (body.facing == null && !Number.isFinite(body.vx)) body.facing = 'down';
  }
  return all;
}

// S6a / Lane B Unit 5.4: the vendor state a body already
// deals — built from the identity the body carries, at the
// loop's own clock, with the transit layer's arrivals when
// the frame carries them (U-037's wiring; absent arrivals
// deal the base cycle, named by npc.js itself).
function vendorStateFor(body) {
  if (!body?.identityId) return null;
  if (!vendorRecordFor(body.identityId)) return null;
  const identity = NPC_IDENTITIES.find((i) => i.id === body.identityId);
  if (!identity) return null;
  const minuteOfDay = clock.hour * 60 + clock.minute;
  return vendorStateAt(identity, minuteOfDay, {}, -1, undefined, {});
}

// S6a / Lane B Unit 5.3: a dealer offer inspected and not
// yet committed. The check was shown; the next E on the
// same body commits trust, and walking out of earshot
// walks — the two steps the spec names, on the one key
// the loop has.
let pendingDealerOffer = null;

function populationPrompt(body) {
  if (!body) return '';
  if (body.populationSource === 'bar-crowd') return `E talk to ${body.name || 'the uni kids'}`;
  if (body.type === 'connection') return `E take the court's audience — ${body.name}`;
  if (pendingDealerOffer && pendingDealerOffer.body === body) {
    return `E trust ${body.name}'s bag ($${pendingDealerOffer.offer.price}) · walk away to walk`;
  }
  if (body.identityId && vendorRecordFor(body.identityId) && context?.game?.dealing) {
    return `E buy from ${body.name} (dealt stock)`;
  }
  ensurePopulationSurfaces();
  const kind = encounterRunner.encounterKindFor(body);
  if (kind === 'buy') return `E buy from ${body.name}`;
  if (kind === 'negotiate') return `E talk to ${body.name}`;
  return `E talk to ${body.name}`;
}

// The interact path for spawner bodies (U-029): the
// encounter runner decides the scene from the cast row;
// outcomes surface through the jam context. take:true
// closes a deal on the direct path — the confirm surface
// that passes it is the host's (Stream 1 / UI); the
// default interact quotes only, per the runner's own
// law. Dealer bodies leave this path for the dialogue
// engine (U-043 hookup, below): their deal closes
// through the conversation's buy effect instead.
function encounterInteract(body, opts = {}) {
  if (body.populationSource === 'bar-crowd') {
    const group = dialogueGroupFor(body.dialogueTag);
    const lines = group ? group.resolvedLines : [];
    if (lines.length) {
      const line = lines[Math.floor(context.getState().time / 5) % lines.length];
      context.showDialogue(body.name || 'UNI KIDS', line.text, null, 1);
    } else {
      context.notify('The uni kids are mid-sentence with each other.');
    }
    return { kind: 'talk', outcome: 'bar-crowd', npcName: body.name || null, line: null };
  }
  ensurePopulationSurfaces();
  // S6a / Lane B Unit 5.3, step 2: an inspected offer is
  // standing on this body — this press commits trust, and
  // the SAME dealt bag (same seed) enters holdings.
  if (pendingDealerOffer && pendingDealerOffer.body === body && context?.game?.loopDealerCommit) {
    const pending = pendingDealerOffer;
    pendingDealerOffer = null;
    const result = context.game.loopDealerCommit(body, true);
    if (result.ok) {
      context.notify(`${body.name}: trusted. ${result.bag.product} in holdings — the check you read is the bag you hold.`);
      AudioSFX.play('cash');
    } else {
      context.notify(`${body.name}: the buy failed (${result.code}). Nothing moved.`);
    }
    return { kind: 'dealing', outcome: result.outcome || result.code, npcName: body.name || null, result };
  }
  // S6a / Lane B Unit 5.4: Eli + Tina sell from their dealt
  // ledgers. One press buys the first stocked good; the
  // result names what is left (remaining / sold-out).
  if (body.identityId && vendorRecordFor(body.identityId) && context?.game?.loopVendorBuy) {
    const vs = vendorStateFor(body);
    const goods = vs?.vendor?.goods || [];
    const stocked = goods.find((g) => g.held > 0)
      || (vs?.vendor?.merch ? { itemId: vs.vendor.merch } : null);
    if (!stocked) {
      context.notify(`${body.name}: nothing on the blanket to sell you right now.`);
      return { kind: 'vendor', outcome: 'no-stock', npcName: body.name || null };
    }
    const result = context.game.loopVendorBuy(body, stocked.itemId);
    if (result.ok) {
      context.notify(`${body.name}: ${stocked.itemId} — $${result.price}. ${result.remaining} left on the dealt stock.`);
      AudioSFX.play('cash');
    } else {
      context.notify(`${body.name}: ${result.message || result.code}`);
    }
    return { kind: 'vendor', outcome: result.outcome || result.code, npcName: body.name || null, result };
  }
  // U-043 HOOKUP: a dealer's cast row routes to the
  // conversation, not a bare quote — the negotiation the
  // runner prices is reached through the tree's buy
  // effect (routeDialogueEffect, below). opts.take no
  // longer applies to dealers: the conversation IS the
  // confirm surface now.
  // The law's authored conversation is the stop itself:
  // a law body (Sergeant Park, when the patrol deal stands
  // him on the ground) opens 'law-stop' — his tree, the
  // pockets, the weather, and the word — not the runner's
  // bare talk bark.
  if (body.type === 'law') {
    return dialogueInteract(body, 'law-stop');
  }
  // Wave-4 Unit 1: the Connection's body opens his own
  // court — the dealer-court tree, the audience the
  // approach graduates into. Until this body was dealt,
  // the tree could only be started through the host's
  // seam; now the court's ground deals its judge and the
  // interact is the door (Dusty's word vouches you in —
  // the vouch is the ritual, the body is the room).
  if (body.type === 'connection') {
    return dialogueInteract(body, 'dealer-court');
  }
  if (encounterRunner.encounterKindFor(body) === 'negotiate') {
    return dialogueInteract(body);
  }
  const result = encounterRunner.interact(body, { hour: clock.hour, take: opts.take === true });
  return surfaceEncounterResult(body, result);
}

// Surface a runner result through the jam context — the
// one rendering shape every encounter outcome uses,
// whether the runner was reached directly (vendors,
// outreach, the bar crowd's neighbours) or through a
// conversation effect (a dealer's buy).
function surfaceEncounterResult(body, result) {
  if (result.line && result.line.text) {
    context.showDialogue(body.name, result.line.text, null, 1);
  } else if (result.outcome === 'bought' || result.outcome === 'deal-closed') {
    context.notify(`${body.name}: ${result.itemId} — $${result.price}. Done.`);
    AudioSFX.play('cash');
  } else if (result.kind === 'buy' || result.kind === 'negotiate') {
    const tail = result.because && result.because.length ? result.because[result.because.length - 1] : 'no sale';
    context.notify(`${body.name}: ${tail}`);
  } else if (result.because && result.because.length) {
    context.notify(result.because[result.because.length - 1]);
  }
  return result;
}

function ensureDialogue() {
  if (!dialogue) dialogue = createDialogueEngine({ bus: gameBus });
  return dialogue;
}

// U-043 HOOKUP: open (or re-show) the dealer conversation
// for a spawner body. The session context is folded from
// live state at start: the zone the BODY stands in
// (zoneAtAll over both compiled layers), the governor's
// tier, and the faction meters as plain numbers
// (Factions.meters — the engine reads numbers, never the
// governor). No governor → T0 and empty meters, which the
// engine reads as neutral standing: warmth is never
// granted by omission, and the shipped behaviour holds.
function dialogueInteract(body, treeId = 'dealer-approach') {
  const engine = ensureDialogue();
  if (engine.activeSession) {
    if (dialogueBody === body) {
      const view = engine.current();
      if (view) context.showDialogue(body.name, view.text, null, 1);
      return { kind: 'dialogue', outcome: 'session-active', npcName: body.name || null, view };
    }
    // Talking to someone else: the host ends the open
    // conversation first (the engine's session law),
    // and the ending is named on the bus.
    engine.end('walked-away');
    dialogueBody = null;
  }
  const gov = liveGovernor();
  const zone = zoneAtAll(body.x, body.y);
  const started = engine.start(treeId, {
    npcId: body.id || body.name,
    zoneId: zone ? zone.id : null,
    tier: gov ? gov.totals().tier : 'T0',
    factionMeters: gov ? Factions.meters(gov) : {},
  });
  if (!started.ok) {
    return { kind: 'dialogue', outcome: started.reason, npcName: body.name || null };
  }
  dialogueBody = body;
  context.showDialogue(body.name, started.session.text, null, 1);
  return { kind: 'dialogue', outcome: 'started', npcName: body.name || null, view: started.session };
}

// Advance the open conversation — the seam the host's
// choice keys call (main.js routes the U-045 box's
// choice handler here). Each new node view renders
// through the same showDialogue shape; when the session
// ends, its effect routes to its consumer.
function dialogueChoose(optionId) {
  const engine = ensureDialogue();
  const body = dialogueBody;
  if (!body || !engine.activeSession) return { ok: false, reason: 'no-session' };
  const result = engine.choose(optionId);
  if (!result.ok) return result;
  if (result.session) {
    context.showDialogue(body.name, result.session.text, null, 1);
  }
  if (result.ended) {
    dialogueBody = null;
    routeDialogueEffect(body, result.ended.effect);
  }
  return result;
}

// Effects are data (U-041): the conversation reports
// them, this path executes the ones with a consumer.
// { kind: 'encounter', verb: 'buy' } is the runner's —
// the negotiated deal closes through the same interact
// the bare quote used, take and all, and surfaces the
// same way. A reputation/vouch effect has no consumer
// built yet: it stays on the chose/ended bus records,
// named in the U-043 hookup receipt, and is never
// silently treated as done.
function routeDialogueEffect(body, effect) {
  if (!effect) return null;
  if (effect.kind === 'encounter' && effect.verb === 'buy') {
    // S6a / Lane B Unit 5.3, step 1: when the dealing
    // system is live and the body carries an ask, the
    // conversation's buy does NOT settle blind — it deals
    // the bag behind the ask and shows its check first.
    // Trust is the next press (encounterInteract); walk is
    // walking away. The runner's one-step blind buy remains
    // for bodies with no ask and for loops with no dealing.
    if (body.askItem && context?.game?.loopDealerInspect) {
      const offer = context.game.loopDealerInspect(body);
      if (offer.ok) {
        pendingDealerOffer = { body, offer };
        const c = offer.check;
        context.showDialogue(body.name,
          `The bag, on the scale: ${c.trueGrams}g against ${c.nominalGrams}g nominal. ${c.tells.length ? c.tells.map((t) => t.text).join(' ') : 'No tells.'} Read: ${c.purityRead}${c.hotShotRisk ? ' — HOT SHOT RISK' : ''}. $${offer.price}. E trusts it; walk away to walk.`,
          null, 1);
        return { kind: 'dealing', outcome: 'offer-inspected', offer };
      }
    }
    ensurePopulationSurfaces();
    const result = encounterRunner.interact(body, { hour: clock.hour, take: true });
    return surfaceEncounterResult(body, result);
  }
  return null;
}

const POPULATION_COLORS = {
  vendor: '#ff941f', dealer: '#e927a9', outreach: '#28d6dc',
  security: '#f5e84a', law: '#aeb6b3', regular: '#77717b', student: '#d9a066',
};

// New per-frame draw, wired by the integration pass and
// measured (PERF5 caution): simple glyphs for the dealt
// population only — Entities.draw/drawOverlay remain
// uncalled, as shipped.
function drawPopulation(ctx) {
  for (const body of population) drawPopulationBody(ctx, body);
  for (const body of barCrowdBodies) drawPopulationBody(ctx, body);
}

function drawPopulationBody(ctx, body) {
  const color = POPULATION_COLORS[body.type] || POPULATION_COLORS[body.role] || '#77717b';
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(body.x - 9, body.y + 8, 18, 4);
  ctx.fillStyle = color;
  ctx.fillRect(body.x - 7, body.y - 6, 14, 16);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(body.x - 6, body.y - 14, 12, 9);
  if (body.name) label(ctx, String(body.name).toUpperCase(), body.x, body.y - 20, color);
}

function weatherView() {
  const fx = survivalEffects(weatherClient);
  return {
    mode: fx.mode,
    // 0..1 rain factor for traffic scaling — the baseline's own
    // normalization (live mm/5 clamped to [0.08, 1]; offline prior),
    // now computed off the weather client's state.
    rain: weatherClient.mode === 'LIVE' || weatherClient.mode === 'STALE'
      ? Math.max(0.08, Math.min(1, (weatherClient.rain || weatherClient.precipitation || 0) / 5))
      : weatherClient.cfg.offlineRain,
    temperature: fx.temperatureC,
    wind: fx.windKmh,
    code: weatherClient.weatherCode,
    effects: fx,
  };
}

function syncWeather() {
  updateWeather(weatherClient);
  weather = weatherView();
}
let vendorSequence = 0;
let personSequence = 0;

function random(seed) {
  let value = seed | 0;
  value = Math.imul(value ^ value >>> 16, 0x45d9f3b);
  value = Math.imul(value ^ value >>> 16, 0x45d9f3b);
  value ^= value >>> 16;
  return (value >>> 0) / 4294967296;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function moveToward(entity, target, speed, dt) {
  const dx = target.x - entity.x;
  const dy = target.y - entity.y;
  const length = Math.hypot(dx, dy);
  if (length < 0.01) return true;
  const step = Math.min(length, speed * dt);
  entity.x += dx / length * step;
  entity.y += dy / length * step;
  return length <= speed * dt + 0.01;
}

function weightedVehicle(index) {
  const total = VEHICLE_TYPES.reduce((sum, entry) => sum + entry[1], 0);
  let roll = random(index * 977 + 41) * total;
  for (const [type, weight] of VEHICLE_TYPES) {
    roll -= weight;
    if (roll <= 0) return type;
  }
  return 'car';
}

function walkable(x, y) {
  return !Map.isSolid(Math.floor(x / Map.tileSize), Math.floor(y / Map.tileSize));
}

function nearestWalkable(x, y) {
  if (walkable(x, y)) return { x, y };
  for (let radius = 16; radius <= 96; radius += 16) {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      const candidate = { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
      if (walkable(candidate.x, candidate.y)) return candidate;
    }
  }
  return Map.spawnPoints[0];
}

// --- WO-18: PARKED RIDES, THE WAY THE BLOCK PARKS THEM --------
// The roster used to stand in ONE straight row west of spawn —
// every ride on the same baseline, 40px apart, colours cycling
// in roster order: a sprite sheet, not a street (Zack, playing
// the shipped game: "lined up like a fucking sprite sheet").
// Now placement is DEALT onto block frontages — the sidewalk
// lines where things actually get locked up — under rules that
// make a row impossible by construction:
//   · anchors are block-edge points ≥170px apart, so no two
//     clusters can ever read as one line;
//   · an anchor holds ONE ride, or TWO locked to the same
//     frontage — never three;
//   · a pair never shares a pose family or a colour;
//   · no two rides within 130px share a colour (the colour is
//     dealt from a shuffled bag with the neighbourhood excluded);
//   · every ride leans at its own dealt angle off the frontage.
// Pose family mirrors the draw branches in v1.js's glyph
// renderer, so "pose" here is the pose on the glass.
export function ridePoseFamily(id) {
  if (id === 'bicycle' || id.startsWith('vendor-bike')) return 'bike';
  if (id.includes('wheelchair') || id.includes('scooter')) return 'chair';
  if (id.includes('skate') || id === 'rollerblades' || id === 'crutches') return 'board';
  return 'generic';
}

// Candidate lock-up points: along each block's edges, inset to
// the building line. North/south edges run along the avenues
// (base angle 0); east/west edges along the cross streets (π/2).
export function rideParkingAnchors() {
  const anchors = [];
  for (const block of Map.blocks) {
    if (block.width < 120 || block.height < 120) continue;
    for (const frac of [0.28, 0.55, 0.82]) {
      anchors.push({ x: block.x + block.width * frac, y: block.y + 12, baseAngle: 0, along: 'x' });
      anchors.push({ x: block.x + block.width * frac, y: block.y + block.height - 12, baseAngle: 0, along: 'x' });
    }
    anchors.push({ x: block.x + 12, y: block.y + block.height * 0.5, baseAngle: Math.PI / 2, along: 'y' });
    anchors.push({ x: block.x + block.width - 12, y: block.y + block.height * 0.5, baseAngle: Math.PI / 2, along: 'y' });
  }
  return anchors;
}

// A point can sit on a walkable tile yet inside a footprint
// polygon's sliver (the collision grid is coarser than the
// outline). A parked ride must clear the outline itself.
function insideFootprint(x, y) {
  for (const building of Map.buildings) {
    const b = building.bounds;
    if (x < b.x || x > b.x + b.width || y < b.y || y > b.y + b.height) continue;
    let inside = false;
    const pts = building.points;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

function parkingSpot(x, y) {
  const first = nearestWalkable(x, y);
  if (!insideFootprint(first.x, first.y)) return first;
  for (let radius = 16; radius <= 128; radius += 16) {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      const candidate = { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
      if (walkable(candidate.x, candidate.y) && !insideFootprint(candidate.x, candidate.y)) return candidate;
    }
  }
  return first;
}

export function planRideParking(specs = RIDE_SPECS) {
  let dealStep = 0;
  const deal = () => random(9182 + (dealStep += 1) * 131);
  // Deterministic shuffle of the anchor candidates, then a
  // greedy pick under the separation rule — the picked set is
  // the dealt geography, same every boot.
  const candidates = rideParkingAnchors()
    .map((anchor, index) => ({ anchor, key: random(5511 + index * 77) }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.anchor);
  const picked = [];
  for (const anchor of candidates) {
    if (picked.length >= specs.length + 4) break;
    if (picked.every((other) => Math.hypot(other.x - anchor.x, other.y - anchor.y) >= 170)) picked.push(anchor);
  }
  // Colour bag: dealt without replacement, reshuffled when out.
  let bag = [];
  const dealColor = (forbidden) => {
    for (let attempt = 0; attempt < 14; attempt += 1) {
      if (!bag.length) {
        bag = COLORS.map((color, index) => ({ color, key: random(3311 + index * 41 + attempt * 977 + picked.length) }))
          .sort((a, b) => a.key - b.key).map((entry) => entry.color);
      }
      const color = bag.pop();
      if (!forbidden.has(color)) return color;
      bag.unshift(color); // wrong colour for this spot: back to the bottom of the bag
    }
    return COLORS.find((color) => !forbidden.has(color)) || COLORS[0];
  };
  const placed = [];
  const remaining = specs.map(([id, name, speed]) => ({ id, name, speed, pose: ridePoseFamily(id) }));
  const placeAt = (anchor, spec, slot) => {
    const alongJitter = (deal() - 0.5) * 30;
    const lean = (deal() - 0.5) * 0.6;
    let x = anchor.x + (anchor.along === 'x' ? alongJitter : 0);
    let y = anchor.y + (anchor.along === 'y' ? alongJitter : 0);
    let angle = anchor.baseAngle + lean;
    if (slot === 2) {
      // The second ride on a frontage locks across the rack from
      // the first: stepped along, pushed to the other side of
      // the line, and leaned the other way by construction
      // (≥0.55 rad from its partner, whatever the deal gave).
      const first = placed[placed.length - 1];
      x += anchor.along === 'x' ? 14 : 9;
      y += anchor.along === 'y' ? 14 : 9;
      const away = deal() < 0.5 ? -1 : 1;
      angle = first.angle + away * (0.55 + deal() * 0.4);
    }
    const spot = parkingSpot(x, y);
    const forbidden = new Set();
    for (const other of placed) {
      if (Math.hypot(other.x - spot.x, other.y - spot.y) <= 130) forbidden.add(other.color);
    }
    placed.push({
      id: spec.id, name: spec.name, speed: spec.speed, pose: spec.pose,
      color: dealColor(forbidden), x: spot.x, y: spot.y, angle,
      anchor: { x: anchor.x, y: anchor.y },
    });
  };
  for (const anchor of picked) {
    if (!remaining.length) break;
    placeAt(anchor, remaining.shift(), 1);
    // A pair only when the deal asks AND a remaining ride can
    // stand there without matching the first's pose — if none
    // can, the anchor stays a single, honestly.
    if (remaining.length > 1 && deal() < 0.55) {
      const first = placed[placed.length - 1];
      const partnerIndex = remaining.findIndex((spec) => spec.pose !== first.pose);
      if (partnerIndex >= 0) placeAt(anchor, remaining.splice(partnerIndex, 1)[0], 2);
    }
  }
  // Capacity guard: the separation pick always yields at least
  // specs.length anchors on this map; if a future map shrank,
  // leftover rides fall back to their own anchors rather than
  // ever re-forming a row.
  for (const spec of remaining) {
    const corner = Map.spawnPoints[placed.length % Map.spawnPoints.length];
    placeAt({ x: corner.x + 26, y: corner.y + 18, baseAngle: 0, along: 'x' }, spec, 1);
  }
  return placed;
}

function init(entityContext) {
  context = entityContext;
  const spawn = Map.spawnPoints[0];
  const hastings = Map.streets[2];
  rides = planRideParking();
  const policeBase = { x: spawn.x - 450, y: spawn.y - 40 };
  const medicalBase = { x: spawn.x - 600, y: spawn.y + 120 };
  const fireBase = { x: spawn.x - 750, y: spawn.y + 160 };
  serviceVehicles = [
    { type: 'police', name: 'PIGGY 6UP', x: policeBase.x, y: policeBase.y, base: policeBase, state: 'patrol', timer: 0, cooldown: 0, speed: 125, direction: 1 },
    { type: 'police', name: 'PIGGY 7UP', x: policeBase.x - 60, y: policeBase.y + 25, base: policeBase, state: 'patrol', timer: 0, cooldown: 0, speed: 125, direction: 1 },
    { type: 'police', name: 'PIGGY SASHAY', x: policeBase.x - 120, y: policeBase.y + 50, base: policeBase, state: 'patrol', timer: 0, cooldown: 0, speed: 125, direction: 1 },
    { type: 'ambulance', name: 'AMBULANCE', x: medicalBase.x, y: medicalBase.y, base: medicalBase, state: 'return', timer: 0, cooldown: 0, speed: 150, direction: 1 },
    { type: 'fire', name: 'FIRE TRUCK', x: fireBase.x, y: fireBase.y, base: fireBase, state: 'return', timer: 5, cooldown: 0, speed: 135, direction: 1 },
    { type: 'garbage', name: 'CITY GARBAGE', x: spawn.x + 700, y: spawn.y - 40, base: { x: spawn.x + 700, y: spawn.y - 40 }, state: 'patrol', timer: 0, cooldown: 0, speed: 75, direction: 1 },
    { type: 'engineering', name: 'WHITE CITY ENGINEERING', x: spawn.x + 900, y: spawn.y - 40, base: { x: spawn.x + 900, y: spawn.y - 40 }, state: 'patrol', timer: 0, cooldown: 0, speed: 85, direction: 1 },
    { type: 'sweeper', name: 'STREET SWEEPER', x: spawn.x + 1100, y: spawn.y - 40, base: { x: spawn.x + 1100, y: spawn.y - 40 }, state: 'patrol', timer: 0, cooldown: 0, speed: 60, direction: 1 },
  ];
  traffic = Array.from({ length: 84 }, (_, index) => {
    const horizontal = index % 4 !== 0;
    const road = horizontal ? Map.streets[index % Map.streets.length] : Map.crossStreets[index % Map.crossStreets.length];
    const type = weightedVehicle(index + 1);
    return {
      id: `traffic-${index}`,
      type,
      road,
      horizontal,
      x: horizontal ? random(index * 31 + 7) * Map.width : road.centerX + (index % 2 ? -15 : 15),
      y: horizontal ? road.centerY + (index % 2 ? -18 : 18) : random(index * 37 + 9) * Map.height,
      direction: index % 2 ? 1 : -1,
      baseSpeed: 60 + random(index * 43 + 11) * 75,
      ...vehicleSize(type),
      active: true,
      state: 'cruise',
      timer: 0,
      cooldown: 0,
      angle: 0,
    };
  });
  people = [];
  const hastingsY = hastings.centerY;
  for (let index = 0; index < 96; index += 1) {
    const role = index % 9 === 0 ? 'vendor' : 'neighbor';
    const x = 200 + random(index * 53 + 17) * (Map.width - 400);
    const y = hastingsY + (index % 2 ? -48 : 48) + (random(index * 67 + 19) - 0.5) * 28;
    addPerson(role, x, y, index);
  }
  for (const [placeIndex, place] of Map.places.entries()) {
    if (place.kind !== 'convenience') continue;
    for (let index = 0; index < 2; index += 1) addPerson(index === 0 ? 'neighbor' : 'vendor', place.x + index * 22 - 10, place.y + 18, personSequence + placeIndex * 7 + index);
  }
  for (let index = 0; index < 52; index += 1) {
    const role = PEOPLE_ROLES[index % PEOPLE_ROLES.length];
    const x = 150 + random(index * 73 + 23) * (Map.width - 300);
    const y = 150 + random(index * 79 + 29) * (Map.height - 300);
    addPerson(role, x, y, personSequence);
  }
  updateClock();
  syncWeather();
}

function addPerson(role, x, y, seed) {
  const point = nearestWalkable(x, y);
  const id = `person-${personSequence++}`;
  people.push({
    id, role, x: point.x, y: point.y, homeX: point.x, homeY: point.y,
    color: COLORS[seed % COLORS.length], speed: 12 + random(seed * 83 + 5) * 22,
    direction: random(seed * 89 + 7) * Math.PI * 2, phase: random(seed * 97 + 13) * 10,
    offer: null, offerCooldown: random(seed * 101 + 17) * 10,
    name: role === 'pig-cop' ? 'PIGGY PATROL' : role.replaceAll('-', ' ').toUpperCase(),
  });
}

function updateClock() {
  const now = vancouverNow();
  clock.hour = now.hour;
  clock.minute = now.minute;
  clock.weekday = new Date(Date.UTC(now.year, now.month - 1, now.day)).getUTCDay();
  clock.text = now.text;
  // The baseline's rush windows, now fed by weather.js's hourFloat.
  clock.rush = (now.hourFloat >= 7 && now.hourFloat < 9.5) || (now.hourFloat >= 15 && now.hourFloat < 18.5);
  if (context?.game) context.game.hour = now.hourFloat;
}

function update(dt, state) {
  clockTimer -= dt;
  if (clockTimer <= 0) {
    clockTimer = 1;
    updateClock();
  }
  // weather.js throttles itself by its refreshMs dial (10-min floor).
  syncWeather();
  updatePopulation();
  updateTraffic(dt, state);
  updateServices(dt, state);
  updatePeople(dt, state);
}

function updateTraffic(dt, state) {
  const activeCount = Math.min(traffic.length, Math.round((clock.rush ? 72 : (clock.hour < 6 || clock.hour > 22 ? 30 : 52)) * (1 + weather.rain * 0.25)));
  const speedScale = (clock.rush ? 0.42 : 0.85) * (1 - weather.rain * 0.3);
  for (const [index, vehicle] of traffic.entries()) {
    vehicle.active = index < activeCount;
    if (!vehicle.active) continue;
    vehicle.cooldown = Math.max(0, vehicle.cooldown - dt);
    if (vehicle.type === 'cybertruck') {
      updateCybertruck(vehicle, dt, state, speedScale);
      continue;
    }
    const speed = vehicle.baseSpeed * speedScale;
    if (vehicle.horizontal) {
      vehicle.x += vehicle.direction * speed * dt;
      if (vehicle.x < -150) vehicle.x = Map.width + 150;
      if (vehicle.x > Map.width + 150) vehicle.x = -150;
    } else {
      vehicle.y += vehicle.direction * speed * dt;
      if (vehicle.y < -150) vehicle.y = Map.height + 150;
      if (vehicle.y > Map.height + 150) vehicle.y = -150;
    }
    if (vehicle.cooldown <= 0) {
      // The run-over (Zack's ruling, 2026-11-23): a moving car
      // whose body reaches the player's body connects at full
      // weight. S6a / Lane C Unit 3: the damage funnel carries
      // its cause — traffic names this one for the stain.
      const along = vehicle.horizontal ? Player.x - vehicle.x : Player.y - vehicle.y;
      const cross = vehicle.horizontal ? Player.y - vehicle.y : Player.x - vehicle.x;
      const overlap = Math.abs(along) < vehicle.lengthPx / 2 + CAR_TUNING.playerHalfWidth
        && Math.abs(cross) < vehicle.widthPx / 2 + CAR_TUNING.playerHalfHeight;
      if (overlap) {
        vehicle.cooldown = CAR_TUNING.hitCooldownS;
        context.damage(CAR_TUNING.hitDamage, `${vehicleName(vehicle.type)} ran you over. Health -${CAR_TUNING.hitDamage}.`, 'traffic');
      } else if (distance(vehicle, Player) < 22 && Math.abs(cross) > vehicle.widthPx / 2 + CAR_TUNING.playerHalfHeight) {
        // A graze is a pass BESIDE the body. Head-on, the clip's
        // centre-distance reach fires a frame before the rects
        // meet and its cooldown would eat the run-over — so a
        // vehicle on a collision line never clips, it connects.
        vehicle.cooldown = CAR_TUNING.hitCooldownS;
        context.damage(CAR_TUNING.clipDamage, `${vehicleName(vehicle.type)} clipped your personal space. Health -${CAR_TUNING.clipDamage}.`, 'traffic');
      }
    }
  }
}

function updateCybertruck(vehicle, dt, state, speedScale) {
  vehicle.timer -= dt;
  if (vehicle.state === 'telegraph') {
    if (vehicle.timer <= 0) {
      vehicle.state = 'swerve';
      vehicle.timer = 1.5;
    }
    return;
  }
  if (vehicle.state === 'swerve') {
    const target = nearestPerson(vehicle) || Player;
    moveToward(vehicle, target, 170 * speedScale, dt);
    if (distance(vehicle, target) < 20 && vehicle.cooldown <= 0) {
      vehicle.cooldown = 4;
      // The swerve connects with whoever it aimed at — the
      // damage bills only when that body is the player's.
      // (Defect found by the spawn & traffic proofs, 2026-11-23:
      // the truck swerved at pedestrians anywhere on the block
      // and the player paid the 12 from across the map — the
      // phantom hits the sessions measured at spawn.)
      if (target === Player) {
        context.damage(12, 'Reckless Cybertruck swerve. Health -12. Its driver calls it innovation.', 'traffic');
      }
    }
    if (vehicle.timer <= 0) vehicle.state = 'cruise';
    return;
  }
  const target = nearestPerson(vehicle);
  if (target && distance(vehicle, target) < 240) {
    vehicle.state = 'telegraph';
    vehicle.timer = 0.65;
    context.notify('CYBERTRUCK SWERVING — MOVE, YOU BEAUTIFUL IDIOT.');
    return;
  }
  if (vehicle.horizontal) vehicle.x += vehicle.direction * vehicle.baseSpeed * speedScale * dt;
  else vehicle.y += vehicle.direction * vehicle.baseSpeed * speedScale * dt;
}

function nearestPerson(vehicle) {
  let target = distance(vehicle, Player) < 260 ? Player : null;
  let nearest = target ? distance(vehicle, Player) : 260;
  for (const person of people) {
    const current = distance(vehicle, person);
    if (current < nearest) {
      nearest = current;
      target = person;
    }
  }
  return target;
}

function updateServices(dt, state) {
  state.merchCooldown = Math.max(0, state.merchCooldown - dt);
  for (const vehicle of serviceVehicles) {
    vehicle.cooldown = Math.max(0, vehicle.cooldown - dt);
    vehicle.timer -= dt;
    if (vehicle.type === 'police') updatePolice(vehicle, dt, state);
    else if (vehicle.type === 'ambulance' || vehicle.type === 'fire') updateMedical(vehicle, dt, state);
    else updateCityTruck(vehicle, dt, state);
  }
}

function updatePolice(vehicle, dt, state) {
  // WO-006 blend: the LAW band's floor, speed scale and
  // aggro radius compose with moment-to-moment suspicion.
  // No governor → the identity blend, shipped behaviour.
  const effSuspicion = Math.max(state.suspicion, patrolPressureNow.suspicionFloor);
  if (effSuspicion > 60) {
    vehicle.state = 'pack';
    moveToward(vehicle, Player, vehicle.speed * patrolPressureNow.patrolSpeedScale, dt);
    if (distance(vehicle, Player) < 28) {
      context.changeCash(-Math.min(15, context.getState().cash));
      state.suspicion = 0;
      Player.x = vehicle.base.x;
      Player.y = vehicle.base.y;
      // S6a / Lane B Unit 5.7: arrest confiscates product —
      // every held bag and good leaves through the dealing
      // ledger's takers' hooks, so the loss is receipted,
      // not silent.
      const dealing = context?.game?.dealing;
      if (dealing) {
        for (const bag of dealing.getHoldings().bags) dealing.loseBag(bag.id, 'arrest-confiscation');
        for (const [itemId, qty] of Object.entries(dealing.getHoldings().goods)) {
          dealing.loseGoods(itemId, qty, 'arrest-confiscation');
        }
      }
      context.gameJournal('Piggy Patrol took you to the fantasy holding cell. $15 processing fee.');
      context.notify('PIGGY PATROL TOOK YOU TO JAIL. Fishnets were immaculate.');
    }
    return;
  }
  if (effSuspicion > 10) {
    if (distance(vehicle, Player) > patrolPressureNow.aggroRadiusPx) moveToward(vehicle, Player, vehicle.speed * 0.65 * patrolPressureNow.patrolSpeedScale, dt);
    else vehicle.state = 'observe';
    return;
  }
  vehicle.state = 'patrol';
  patrol(vehicle, dt, 0.65 * patrolPressureNow.patrolSpeedScale);
}

function updateMedical(vehicle, dt, state) {
  const needsHelp = Player.stats.health < 45 || state.downed;
  if (vehicle.state === 'medical') {
    if (vehicle.timer <= 0) {
      Player.stats.health = Math.max(Player.stats.health, 70);
      state.downed = false;
      context.changeCash(-Math.min(5, context.getState().cash));
      vehicle.state = 'return';
      context.notify(`${vehicle.name}: medical complete. Back into traffic.`);
    }
    return;
  }
  if (needsHelp) {
    vehicle.state = 'responding';
    if (moveToward(vehicle, Player, vehicle.speed, dt) || distance(vehicle, Player) < 34) {
      vehicle.state = 'medical';
      vehicle.timer = vehicle.type === 'fire' ? 1.8 : 3;
      context.notify(`${vehicle.name} is providing fictional roadside assistance.`);
    }
    return;
  }
  if (vehicle.type === 'fire' && vehicle.timer <= 0) {
    vehicle.state = 'jackknife';
    vehicle.timer = 2.2;
    context.notify('FIRE TRUCK JACKKNIFED ACROSS TRAFFIC. It returns to base theatrically.');
  }
  if (vehicle.state === 'jackknife') {
    vehicle.angle = Math.PI / 2;
    return;
  }
  vehicle.angle = 0;
  if (moveToward(vehicle, vehicle.base, vehicle.speed * 0.85, dt)) {
    vehicle.base = { x: vehicle.base.x + (vehicle.base.x < Map.width / 2 ? Map.width * 0.65 : -Map.width * 0.65), y: vehicle.base.y };
    if (vehicle.type === 'fire') vehicle.timer = 8;
  }
}

function updateCityTruck(vehicle, dt, state) {
  patrol(vehicle, dt, 0.55);
  const inventory = context.getState().inventory;
  if (distance(vehicle, Player) < 28 && state.merchCooldown <= 0) {
    const item = ['phone', 'soup', 'ditch_share'].find(id => inventory[id] > 0);
    if (item) {
      inventory[item] -= 1;
      state.merchCooldown = 15;
      context.notify(`${vehicle.name} confiscated one ${item.replaceAll('_', ' ')}. Municipal convenience.`);
      AudioSFX.play('warning');
    }
  }
}

function patrol(vehicle, dt, scale) {
  vehicle.x += vehicle.direction * vehicle.speed * scale * dt;
  if (vehicle.x > Map.width - 100) vehicle.direction = -1;
  if (vehicle.x < 100) vehicle.direction = 1;
  if (Math.abs(vehicle.x - Map.crossStreets[4].centerX) < 8) vehicle.y += 35;
  vehicle.y = Math.max(40, Math.min(Map.height - 40, vehicle.y));
}

function updatePeople(dt, state) {
  for (const person of people) {
    person.phase += dt;
    person.offerCooldown = Math.max(0, person.offerCooldown - dt);
    if (person.role === 'vendor' && !person.offer && person.offerCooldown <= 0 && distance(person, Player) < 180) {
      const offerType = vendorSequence++ % 4;
      person.offer = [
        { id: 'bicycle', price: 20, label: 'slightly theoretical bicycle' },
        { id: 'phone', price: 6, label: 'phone with one owner and twelve cousins' },
        { id: 'soup', price: 4, label: 'artisanal emergency soup' },
        { id: 'collectible', price: 9, label: 'rare municipal bottle cap' },
      ][offerType];
    }
    if (person.role === 'vendor' && person.offer && distance(person, Player) > 35 && distance(person, Player) < 220) {
      moveToward(person, Player, person.speed * 1.5, dt);
    } else if (person.role !== 'pig-cop' && Math.sin(person.phase * 0.35 + person.direction) > 0.4) {
      const next = { x: person.x + Math.cos(person.direction) * person.speed * dt, y: person.y + Math.sin(person.direction) * person.speed * dt };
      if (walkable(next.x, next.y) && distance(next, { x: person.homeX, y: person.homeY }) < 90) {
        person.x = next.x;
        person.y = next.y;
      } else {
        person.direction += Math.PI * 0.65;
      }
    }
  }
}

function nearestTarget() {
  const targets = [];
  for (const person of people) targets.push({ type: 'person', ref: person, distance: distance(Player, person) });
  for (const place of Map.places) targets.push({ type: 'place', ref: place, distance: distance(Player, place) });
  return targets.filter(target => target.distance <= 70).sort((a, b) => a.distance - b.distance)[0] || null;
}

function prompt(target) {
  if (target.type === 'person') {
    return target.ref.offer ? `E buy ${target.ref.offer.label} ($${target.ref.offer.price})` : `E talk to ${target.ref.name}`;
  }
  const status = businessStatus(target.ref);
  return `${status.open ? 'E enter' : 'CLOSED'} ${target.ref.name} · ${status.text}`;
}

function interact(target) {
  if (target.type === 'person') return interactPerson(target.ref);
  return interactPlace(target.ref);
}

function interactPerson(person) {
  if (person.offer) {
    const offer = person.offer;
    if (context.getState().cash < offer.price) {
      context.showDialogue(person.name, `You need $${offer.price}. Come back when your portfolio is less embarrassing.`, null, 1);
      return;
    }
    context.changeCash(-offer.price);
    if (offer.id === 'bicycle') {
      const ride = { id: `vendor-bike-${vendorSequence}`, name: 'Vendor bicycle', speed: 76, color: '#ff941f', x: person.x + 20, y: person.y + 10 };
      rides.push(ride);
      context.getState().inventory.vendor_bike = (context.getState().inventory.vendor_bike || 0) + 1;
    } else if (offer.id === 'collectible') {
      context.getState().inventory.collectible = (context.getState().inventory.collectible || 0) + 1;
    } else {
      context.getState().inventory[offer.id] = (context.getState().inventory[offer.id] || 0) + 1;
    }
    person.offer = null;
    person.offerCooldown = 28;
    AudioSFX.play('cash');
    context.showDialogue(person.name, 'Pleasure doing allegedly legitimate business with you.', null, 1);
    return;
  }
  const line = person.role === 'pig-cop'
    ? '7 UP! Check yo Sprite! Fishnets are regulation. Goop Badger is off-duty.'
    : person.role === 'sex-worker'
      ? 'Adults only, safe commerce, no free advice. Mira still owes me forty dollars.'
      : AMBIENT[Math.floor(context.getState().time / 4 + person.phase) % AMBIENT.length];
  context.showDialogue(person.name, line, null, 1);
}

function businessStatus(place) {
  const decimal = clock.hour + clock.minute / 60;
  const hours = place.hours;
  if (hours === '24/7') return { open: true, text: '24/7 listed hours' };
  const defaultRange = place.kind === 'pharmacy' ? [9, 18] : (place.kind === 'convenience' ? [8, 23] : [10, 23]);
  const match = String(hours || '').match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  let start = defaultRange[0];
  let end = defaultRange[1];
  if (match) {
    start = Number(match[1]) + Number(match[2]) / 60;
    end = Number(match[3]) + Number(match[4]) / 60;
  }
  const open = end >= start ? decimal >= start && decimal < end : decimal >= start || decimal < end;
  return { open, text: hours ? `listed ${hours}` : `typical ${start}:00–${end}:00` };
}

function interactPlace(place) {
  const status = businessStatus(place);
  if (!status.open) {
    context.showDialogue(place.name.toUpperCase(), `Closed. ${status.text}. The rain remains open.`, null, 1);
    return;
  }
  // S6a / Lane C Unit 4 (phone battery writer, host rule):
  // a dying phone charges at a pharmacy or a till — +25
  // for $1 (Lane C's suggested dial values), and the press
  // means the charge while the battery is low.
  if ((place.kind === 'pharmacy' || place.kind === 'convenience')
    && Player.stats.battery <= 75 && context.getState().cash >= 1) {
    context.changeCash(-1);
    Player.stats.battery = Math.min(100, Player.stats.battery + 25);
    context.notify('Phone charged +25 for $1. The fairy phone approves of outlets.');
    AudioSFX.play('cash');
    return;
  }
  // S6a / Lane C Unit 1: the Overdose Prevention Society
  // hands out naloxone free, as it should — into the
  // economy book, where the use verb reads it.
  if (/overdose prevention/i.test(place.name || '')) {
    V1Economy.addItem('naloxone', 1, 'ops', place.id);
    context.notify('The OPS hands you a naloxone kit. Free, no form. It rides in your book.');
  }
  // S6a / Lane C Unit 1: food places WORK now. The day's
  // line (main.js's createFoodLine over the DTES places)
  // deals finite servings; services and named food banks
  // serve free into the book, kitchens sell at the catalog
  // price through the book. An empty line says so.
  const foodLine = context?.game?.foodLine;
  if (foodLine && ['food', 'services', 'pub'].includes(place.kind)) {
    const key = place.id || place.name;
    const menu = foodLine.menuAt(key);
    if (menu) {
      if (menu.servingsLeft <= 0) {
        context.showDialogue(place.name.toUpperCase(), 'The line is done for today. The block feeds people early — come at dawn.', null, 1);
        return;
      }
      if (!menu.free) {
        const bought = V1Economy.buy('meal', 1, { reason: 'food-line', source: key });
        if (!bought.ok) {
          context.notify(`The kitchen's meal is on the board, but the book says no (${bought.code}).`);
          return;
        }
        foodLine.serve(key);
        context.showDialogue(place.name.toUpperCase(), `A hot meal — ${menu.servingsLeft - 1} left on today's line. Space eats it when the street gives you a breath.`, null, 1);
      } else {
        const served = foodLine.serve(key);
        if (!served.ok) {
          context.showDialogue(place.name.toUpperCase(), 'The line is done for today. The block feeds people early — come at dawn.', null, 1);
          return;
        }
        V1Economy.addItem('meal', 1, 'food-line', key);
        context.showDialogue(place.name.toUpperCase(), `A meal, free — ${served.servingsLeft} left on today's line. Space eats it when the street gives you a breath.`, null, 1);
      }
      AudioSFX.play('cash');
      return;
    }
  }
  if (place.kind === 'pharmacy') {
    if (context.getState().cash < 5) {
      context.notify('Fictional recovery costs $5. No medical advice is being sold.');
      return;
    }
    context.changeCash(-5);
    Player.stats.health = Math.min(100, Player.stats.health + 25);
    context.getState().slow = 0;
    // S6a / Lane C Unit 1: the pharmacy adds a free naloxone
    // kit to the book with every visit — as it is, free.
    V1Economy.addItem('naloxone', 1, 'pharmacy', place.id);
    AudioSFX.play('success');
    context.showDialogue('PHARMACY', 'Fictional recovery +25 HP, and a naloxone kit for the book — free. For actual emergencies, use actual emergency services.', null, 1);
    return;
  }
  if (place.kind === 'convenience') {
    const state = context.getState();
    if (state.inventory.phone > 0) {
      state.inventory.phone -= 1;
      context.changeCash(10);
      context.showDialogue(place.name.toUpperCase(), 'Phone for $10. No receipt, no questions, no warranty.', null, 1);
      AudioSFX.play('cash');
    } else if (state.cash >= 3) {
      context.changeCash(-3);
      state.inventory.soup += 1;
      context.showDialogue(place.name.toUpperCase(), 'Soup for $3. Real business hours, fictional accounting.', null, 1);
      AudioSFX.play('cash');
    } else {
      // S6a / Lane C Unit 1: the till's stock list gains the
      // catalog's snack + energy drink, at catalog prices,
      // settled in the economy book (the purse the catalog
      // keeps) when the hand is short for soup.
      const snack = V1Economy.buy('snack', 1, { reason: 'convenience', source: place.id });
      if (snack.ok) {
        context.showDialogue(place.name.toUpperCase(), 'A snack from the book — $2. It eats like it matters, because it does.', null, 1);
        AudioSFX.play('cash');
        return;
      }
      const drink = V1Economy.buy('energy_drink', 1, { reason: 'convenience', source: place.id });
      if (drink.ok) {
        context.showDialogue(place.name.toUpperCase(), 'An energy drink from the book — $5. Sleep is a rumour anyway.', null, 1);
        AudioSFX.play('cash');
        return;
      }
      context.showDialogue(place.name.toUpperCase(), 'You need $3. The register is not a charity.', null, 1);
    }
    return;
  }
  context.showDialogue(place.name.toUpperCase(), `${place.address}. ${place.legacy ? 'Fictional legacy placement; current address unverified.' : 'OpenStreetMap-listed location.'}`, null, 1);
}

function vehicleName(type) {
  return ({ cybertruck: 'Tesla Cybertruck', ups: 'UPS', fedex: 'FedEx', pedicab: 'MOTUS pedicab', amazon: 'Amazon truck', 'canada-post': 'Canada Post', transport: 'Transport truck', 'creepy-van': 'Creepy white van', 'spray-box': 'Spray-paint box truck', taxi: 'Yellow-orange-black cab' })[type] || 'Car';
}

function draw(ctx, state) {
  for (const ride of rides) {
    if (state.mounted && state.ride === ride) continue;
    drawRide(ctx, ride);
  }
  for (const vehicle of traffic) if (vehicle.active) drawTraffic(ctx, vehicle);
  for (const vehicle of serviceVehicles) drawService(ctx, vehicle);
  for (const person of people) drawPerson(ctx, person);
}

function drawRide(ctx, ride) {
  ctx.strokeStyle = ride.color;
  ctx.lineWidth = 3;
  if (ride.id.includes('wheelchair') || ride.id.includes('scooter')) {
    ctx.strokeRect(ride.x - 12, ride.y - 2, 24, 12);
    ctx.beginPath();
    ctx.arc(ride.x - 8, ride.y + 11, 5, 0, Math.PI * 2);
    ctx.arc(ride.x + 8, ride.y + 11, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ride.id.includes('skate') || ride.id === 'rollerblades' || ride.id === 'crutches') {
    ctx.beginPath();
    ctx.moveTo(ride.x - 14, ride.y + 8);
    ctx.lineTo(ride.x + 14, ride.y + 3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(ride.x - 10, ride.y + 8, 7, 0, Math.PI * 2);
    ctx.arc(ride.x + 10, ride.y + 8, 7, 0, Math.PI * 2);
    ctx.moveTo(ride.x - 10, ride.y + 8);
    ctx.lineTo(ride.x, ride.y - 3);
    ctx.lineTo(ride.x + 10, ride.y + 8);
    ctx.lineTo(ride.x - 10, ride.y + 8);
    ctx.stroke();
  }
  label(ctx, ride.name.toUpperCase(), ride.x, ride.y - 12, ride.color);
}

function drawTraffic(ctx, vehicle) {
  const x = vehicle.x;
  const y = vehicle.y;
  const type = vehicle.type;
  const long = ['transport', 'amazon', 'canada-post', 'ups', 'fedex', 'spray-box'].includes(type);
  const { lengthPx: width, widthPx: height } = vehicleSize(type);
  const colors = { car: '#596773', taxi: '#ff941f', cybertruck: '#aeb6b3', ups: '#5c3a24', fedex: '#35145d', pedicab: '#f5e84a', amazon: '#23364a', 'canada-post': '#df3b35', transport: '#77717b', 'creepy-van': '#f1f0d8', 'spray-box': '#e927a9' };
  ctx.fillStyle = colors[type] || '#596773';
  if (type === 'cybertruck') {
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 8);
    ctx.lineTo(x - 14, y - 9);
    ctx.lineTo(x + 8, y - 13);
    ctx.lineTo(x + 20, y - 2);
    ctx.lineTo(x + 17, y + 9);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x - width / 2, y - height / 2, width, height);
  }
  ctx.fillStyle = '#171426';
  ctx.fillRect(x - width / 2 + 4, y - 3, width - 8, 5);
  if (type === 'taxi' || type === 'pedicab') {
    ctx.fillStyle = type === 'taxi' ? '#171426' : '#f1f0d8';
    for (let index = -2; index <= 2; index += 1) ctx.fillRect(x + index * 7 - 2, y + 5, 4, 4);
  }
  if (type === 'pedicab') {
    ctx.strokeStyle = '#f5e84a';
    ctx.beginPath();
    ctx.arc(x - 15, y + 12, 5, 0, Math.PI * 2);
    ctx.arc(x + 15, y + 12, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (long || type !== 'car') label(ctx, type === 'pedicab' ? 'MOTUS' : vehicleName(type).toUpperCase(), x, y - 17, vehicle.state === 'telegraph' ? '#f5e84a' : '#f1f0d8');
}

function drawService(ctx, vehicle) {
  const x = vehicle.x;
  const y = vehicle.y;
  const color = { police: '#35145d', ambulance: '#f1f0d8', fire: '#df6b5f', garbage: '#52634b', engineering: '#f1f0d8', sweeper: '#f5e84a' }[vehicle.type];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(vehicle.angle || 0);
  ctx.fillStyle = color;
  ctx.fillRect(-27, -10, 54, 20);
  ctx.fillStyle = vehicle.type === 'ambulance' ? '#df3b35' : '#171426';
  ctx.fillRect(-19, -6, 20, 8);
  if (vehicle.type === 'police') {
    ctx.fillStyle = '#e6ad67';
    ctx.fillRect(9, -14, 13, 10);
    ctx.fillStyle = '#e927a9';
    ctx.fillRect(11, -9, 3, 14);
    ctx.fillRect(17, -9, 3, 14);
    ctx.fillStyle = '#f1f0d8';
    ctx.fillRect(11, -2, 3, 2);
    ctx.fillRect(17, 1, 3, 2);
  }
  if (vehicle.type === 'fire') {
    ctx.strokeStyle = '#f1f0d8';
    ctx.beginPath();
    ctx.moveTo(-20, -13);
    ctx.lineTo(20, -13);
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, vehicle.name, x, y - 22, vehicle.state === 'observe' ? '#f5e84a' : '#f1f0d8');
}

function drawPerson(ctx, person) {
  const sitting = person.role === 'neighbor';
  ctx.fillStyle = person.color;
  ctx.fillRect(person.x - 5, person.y - (sitting ? 2 : 7), 10, sitting ? 9 : 15);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(person.x - 4, person.y - (sitting ? 9 : 16), 8, 7);
  if (person.role === 'pig-cop') {
    ctx.fillStyle = '#e6ad67';
    ctx.fillRect(person.x - 5, person.y - 18, 10, 8);
    ctx.fillStyle = '#e927a9';
    ctx.fillRect(person.x - 4, person.y - 6, 3, 13);
    ctx.fillRect(person.x + 2, person.y - 6, 3, 13);
  }
  if (person.role === 'vendor' && person.offer) label(ctx, `$${person.offer.price}`, person.x, person.y - 26, '#f5e84a');
}

function label(ctx, text, x, y, color) {
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawOverlay(ctx) {
  const x = ctx.canvas.width - 310;
  ctx.fillStyle = 'rgba(15,15,29,0.86)';
  ctx.fillRect(x, 204, 298, 62);
  ctx.strokeStyle = '#52634b';
  ctx.strokeRect(x + 1, 205, 296, 60);
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#e0f780';
  ctx.fillText(`${clock.text} · ${weather.mode}`, x + 10, 224);
  ctx.fillStyle = '#aeb6b3';
  const temperature = weather.temperature === null ? 'offline rain model' : `${weather.temperature}°C · wind ${weather.wind} km/h`;
  ctx.fillText(temperature, x + 10, 242);
  ctx.fillText(`${clock.rush ? 'RUSH HOUR' : 'NORMAL FLOW'} · modeled traffic`, x + 10, 258);
}

function getDebug() {
  return {
    rides, serviceVehicles, traffic, people, weather, clock, weatherClient,
    population, barCrowds: barCrowdBodies, stallCrowds: stallCrowdBodies, grandmothers: grandmotherBodies, court: courtBodies, tribes: tribeBodies, patrol: patrolPressureNow,
    zoneNow: zoneAtAll(Player.x, Player.y)?.id ?? null,
    encounterLedger: encounterRunner ? encounterRunner.ledger : [],
    dialogue: {
      active: dialogue ? dialogue.activeSession : null,
      bodyName: dialogueBody ? dialogueBody.name : null,
    },
  };
}

export const Entities = {
  init, update, nearestTarget, prompt, interact, businessStatus, draw, drawOverlay, getDebug,
  populationBodies, populationPrompt, encounterInteract, dialogueChoose, drawPopulation,
  // S6a seams: the host starts authored trees on bodies the
  // loop names (the grandmothers' court) and reads the
  // vendor state a body deals (Lane B Unit 5.4's shape).
  startDialogue: (body, treeId) => dialogueInteract(body, treeId),
  vendorStateFor,
};
