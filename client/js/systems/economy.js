// Owns cash, product, buying, and selling.

import { CONFIG } from '../config.js';
import { Input } from '../input.js';
import { Map } from '../map.js';

// The stall's interact radius, in real metres off the
// world's one scale — restated 2026-11-24
// (receipts/STALL-RADIUS.md). It was a raw px constant
// authored at the old 8 px/m frame: 88 px was 11 m
// then; at the shipped 32 px/m it had shrunk to
// 2.75 m, so the player had to stand implausibly
// close to work the stall. The metres below restore
// the authored 11 m.
const STALL_INTERACT_RADIUS = Math.round(11 * Map.pixelsPerMeter);
// The stall's and queue's standing geometry, in real
// metres off Map.stallAnchor / the stall — restated
// 2026-11-24 (receipts/A1-ANCHOR.md). These were raw px
// constants authored at the old 8 px/m frame (44/−34 and
// −32/44/25 px); at the shipped 32 px/m they stood the
// stall 5.16 m from the point the census record
// (npc-routines.json stallCrowds, converted exactly at
// the rescale) deals the stall's cast around, and the
// queue at a quarter of its dealt offsets. The record's
// own queue geometry (−128, +176, spacing 100) is these
// same values ×4 — the metres below reproduce both.
const STALL_X_OFFSET = Math.round(5.5 * Map.pixelsPerMeter);
const STALL_Y_OFFSET = Math.round(-4.25 * Map.pixelsPerMeter);
const QUEUE_INITIAL_SIZE = 3;
const QUEUE_MAX_SIZE = 5;
const QUEUE_SPACING = Math.round(3.125 * Map.pixelsPerMeter);
const QUEUE_X_OFFSET = Math.round(-4 * Map.pixelsPerMeter);
const QUEUE_Y_OFFSET = Math.round(5.5 * Map.pixelsPerMeter);
const SPAWN_MIN_SEC = 4;
const SPAWN_MAX_SEC = 8;
const SPAWN_DAY_STEP_SEC = 0.35;
const ORDER_MIN_AMOUNT = 1;
const ORDER_BASE_MAX_AMOUNT = 2;
const ORDER_DAY_AMOUNT_STEP = 0.5;
const ORDER_MAX_AMOUNT = 5;
const ORDER_BASE_PATIENCE_SEC = 46;
const ORDER_PATIENCE_DAY_STEP_SEC = 2;
const ORDER_MIN_PATIENCE_SEC = 20;
const ORDER_PATIENCE_RANDOM_SEC = 10;
const PRODUCT_TYPES = ['side', 'down', 'rock', 'weed'];
const BAG_TYPES = ['clean', 'fake', 'parmesan'];

// DIALOGUE: stall.sign
const STALL_SIGN = 'STALL';
// DIALOGUE: buyer.mara
const MARA_ALIAS = 'Mara';
// DIALOGUE: buyer.cole
const COLE_ALIAS = 'Cole';
// DIALOGUE: buyer.jules
const JULES_ALIAS = 'Jules';
// DIALOGUE: buyer.ren
const REN_ALIAS = 'Ren';
// DIALOGUE: buyer.tess
const TESS_ALIAS = 'Tess';
// DIALOGUE: buyer.ivo
const IVO_ALIAS = 'Ivo';

const BUYER_IDENTITIES = [
  { id: 'mara', alias: MARA_ALIAS, faction: 'down' },
  { id: 'cole', alias: COLE_ALIAS, faction: 'rock' },
  { id: 'jules', alias: JULES_ALIAS, faction: 'side' },
  { id: 'ren', alias: REN_ALIAS, faction: 'down' },
  { id: 'tess', alias: TESS_ALIAS, faction: 'side' },
  { id: 'ivo', alias: IVO_ALIAS, faction: 'rock' },
];

// The stall stands at Map.stallAnchor — a place of its
// own (the Pigeon Park corner), NOT derived from the
// spawn points: the 2026-11-23 sidewalk-spawn move
// dragged the stall out of witness sight when it was.
const spawn = Map.stallAnchor || Map.spawnPoints?.[Math.max(0, (Map.spawnPoints?.length || 1) - 1)] || { x: 0, y: 0 };
let randomSource = Math.random;
let eventHandler = null;
let wrongBagHandler = null;
let bagChecker = null;
let queue = [];
let events = [];
let activeHandoff = null;
let nextOrderId = 1;
let spawnTimer = 0;
let currentDay = 1;
let selectedProduct = null;

const stall = {
  x: spawn.x + STALL_X_OFFSET,
  y: spawn.y + STALL_Y_OFFSET,
};

function finite(value, fallback = 0) {
  return Number.isFinite(value) ? value : fallback;
}

function random() {
  return Math.max(0, Math.min(0.999999999, finite(randomSource(), 0.5)));
}

function randomInt(minimum, maximum) {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function emit(type, details = {}) {
  const event = { type, ...details };
  events.push(event);
  eventHandler?.(event);
  return event;
}

function patienceForDay() {
  return Math.max(
    ORDER_MIN_PATIENCE_SEC,
    ORDER_BASE_PATIENCE_SEC - (currentDay - 1) * ORDER_PATIENCE_DAY_STEP_SEC,
  );
}

function createOrder() {
  const identity = BUYER_IDENTITIES[randomInt(0, BUYER_IDENTITIES.length - 1)];
  const factionProducts = identity.faction === 'rock'
    ? ['rock', 'rock', 'weed']
    : identity.faction === 'down'
      ? ['down', 'down', 'weed']
      : ['side', 'side', 'weed'];
  const product = factionProducts[randomInt(0, factionProducts.length - 1)];
  const maximum = Math.min(
    ORDER_MAX_AMOUNT,
    ORDER_BASE_MAX_AMOUNT + Math.floor((currentDay - 1) * ORDER_DAY_AMOUNT_STEP),
  );
  const amount = randomInt(ORDER_MIN_AMOUNT, maximum);
  const patience = patienceForDay() + random() * ORDER_PATIENCE_RANDOM_SEC;
  const order = {
    id: nextOrderId,
    buyerId: identity.id,
    alias: identity.alias,
    faction: identity.faction,
    product,
    amount,
    bag: BAG_TYPES[randomInt(0, BAG_TYPES.length - 1)],
    patience,
    remaining: patience,
    state: 'waiting',
    day: currentDay,
  };
  nextOrderId += 1;
  return order;
}

function spawnBuyer() {
  if (queue.length >= QUEUE_MAX_SIZE) return null;
  const order = createOrder();
  queue.push(order);
  emit('buyer-arrived', { order: { ...order } });
  return order;
}

function resetSpawnTimer() {
  const dayScale = Math.max(0.45, 1 - (currentDay - 1) * SPAWN_DAY_STEP_SEC / SPAWN_MAX_SEC);
  spawnTimer = (SPAWN_MIN_SEC + random() * (SPAWN_MAX_SEC - SPAWN_MIN_SEC)) * dayScale;
}

function removeOrder(order, reason) {
  const index = queue.indexOf(order);
  if (index >= 0) queue.splice(index, 1);
  if (activeHandoff?.order === order) activeHandoff = null;
  emit('buyer-left', { order: { ...order }, reason });
}

function settleHandoff(result) {
  if (!activeHandoff) return;
  const handoff = activeHandoff;
  const order = handoff.order;
  const clean = Boolean(result?.clean);
  const wrongBag = clean && handoff.product !== order.product;
  activeHandoff = null;
  order.state = 'done';

  if (wrongBag) {
    const details = {
      order: { ...order },
      expected: order.product,
      received: handoff.product,
      bag: handoff.bag,
    };
    wrongBagHandler?.(details);
    emit('wrong-bag', details);
  } else if (clean) {
    // The checker's verdict rides the event (closure wave):
    // systems/dealing.js's bag check flags a hot shot here —
    // the engine reports it, the dealing layer receipts it.
    emit('served', { order: { ...order }, bag: handoff.bag, fill: result.fill, verdict: result.verdict || null, hotShot: Boolean(result.hotShot) });
  } else {
    emit('missed-bag', { order: { ...order }, bag: handoff.bag, fill: result?.fill || 0, verdict: result?.verdict || null });
  }
  removeOrder(order, wrongBag ? 'wrong-bag' : clean ? 'served' : 'missed-bag');
}

function isNearStall(player) {
  if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y)) return false;
  return Math.hypot(player.x - stall.x, player.y - stall.y) <= STALL_INTERACT_RADIUS;
}

function init(options = {}) {
  randomSource = options.rng || randomSource;
  eventHandler = options.onEvent || eventHandler;
  wrongBagHandler = options.onWrongBag || wrongBagHandler;
  bagChecker = options.bagChecker || bagChecker;
  if (Number.isFinite(options.x)) stall.x = options.x;
  if (Number.isFinite(options.y)) stall.y = options.y;
  if (options.reset !== false) reset({ day: options.day || 1 });
  return Economy;
}

function reset(options = {}) {
  Economy.cash = CONFIG.ECONOMY.startCash;
  Economy.product = CONFIG.ECONOMY.startProduct;
  queue = [];
  events = [];
  activeHandoff = null;
  selectedProduct = null;
  nextOrderId = 1;
  currentDay = Math.max(1, Math.floor(finite(options.day, 1)));
  resetSpawnTimer();
  for (let index = 0; index < QUEUE_INITIAL_SIZE; index += 1) spawnBuyer();
  return Economy;
}

function setDay(day) {
  currentDay = Math.max(1, Math.floor(finite(day, 1)));
}

function selectProduct(product) {
  if (!PRODUCT_TYPES.includes(product)) return false;
  selectedProduct = product;
  return true;
}

function serveNext(options = {}) {
  if (activeHandoff) return { ok: false, reason: 'handoff-active' };
  const order = queue.find(candidate => candidate.state === 'waiting');
  if (!order) return { ok: false, reason: 'queue-empty' };
  const checker = options.bagChecker || bagChecker;
  if (typeof checker !== 'function') return { ok: false, reason: 'bag-check-unavailable' };

  const product = options.product || selectedProduct || order.product;
  const bag = options.bag || order.bag;
  order.state = 'serving';
  activeHandoff = { order, product, bag };
  checker(settleHandoff, {
    product,
    expected: order.product,
    bag,
    amount: order.amount,
    order: { ...order },
  });
  emit('handoff-started', { order: { ...order }, product, bag });
  return { ok: true, order };
}

/** Advance order timers/spawns; E near the stall serves the first waiting buyer. */
function update(dt, context = {}) {
  const elapsed = Math.max(0, finite(dt, 0));
  if (Number.isFinite(context.day) && context.day !== currentDay) setDay(context.day);

  if (!activeHandoff) {
    for (const order of [...queue]) {
      if (order.state !== 'waiting') continue;
      order.remaining = Math.max(0, order.remaining - elapsed);
      if (order.remaining <= 0) removeOrder(order, 'timeout');
    }
    spawnTimer -= elapsed;
    if (spawnTimer <= 0) {
      spawnBuyer();
      resetSpawnTimer();
    }
  }

  const controls = context.input || Input;
  const player = context.player;
  if ((context.canServe === true || isNearStall(player)) && controls.isPressed('interact')) {
    serveNext({ product: context.product, bagChecker: context.bagChecker });
  }
  return getQueue();
}

function getQueue() {
  return queue.map(order => ({ ...order }));
}

function consumeEvents() {
  const pending = events;
  events = [];
  return pending;
}

/** Draw the stall and its local queue in world space; main supplies the camera. */
function draw(ctx, camera = Map.camera || { x: 0, y: 0 }) {
  if (!ctx) return;
  ctx.save();
  ctx.translate(-finite(camera.x, 0), -finite(camera.y, 0));
  ctx.fillStyle = '#17191d';
  ctx.fillRect(stall.x - 25, stall.y - 10, 50, 25);
  ctx.fillStyle = '#b76442';
  ctx.fillRect(stall.x - 29, stall.y - 16, 58, 9);
  ctx.fillStyle = '#eadfc8';
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(STALL_SIGN, stall.x, stall.y - 20);

  queue.forEach((order, index) => {
    const x = stall.x + QUEUE_X_OFFSET;
    const y = stall.y + QUEUE_Y_OFFSET + index * QUEUE_SPACING;
    ctx.fillStyle = order.faction === 'rock' ? '#a05a50' : order.faction === 'down' ? '#6179a0' : '#729568';
    ctx.fillRect(x - 7, y - 12, 14, 17);
    ctx.fillStyle = '#d5a06e';
    ctx.fillRect(x - 5, y - 19, 10, 8);
    ctx.fillStyle = '#11171c';
    ctx.fillRect(x + 11, y - 19, 74, 17);
    ctx.fillStyle = order.remaining <= 8 ? '#e87562' : '#eee5cf';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${order.product.toUpperCase()} x${order.amount} ${Math.ceil(order.remaining)}s`, x + 15, y - 7);
  });
  ctx.restore();
}

export const Economy = {
  cash: CONFIG.ECONOMY.startCash,
  product: CONFIG.ECONOMY.startProduct,
  stall,
  init,
  reset,
  update,
  draw,
  setDay,
  selectProduct,
  serveNext,
  isNearStall,
  getQueue,
  consumeEvents,
};

// The dealing layer (systems/dealing.js) deals in these
// vocabularies; they are this module's data, exported so
// the bag check and the queue can never drift apart.
export { PRODUCT_TYPES, BAG_TYPES };

Economy.reset();
