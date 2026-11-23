import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';

const DATA_URL = new URL('../data/merch-block.json', import.meta.url);
const INTERACT_RANGE = 72;
const SIDEWALK_OFFSET = 16;
const MAX_SALES_RECORDS = 120;

let context = null;
let source = null;
let stalls = [];
let sales = [];
let loadError = null;
let loadPromise = Promise.resolve(false);
let elapsed = 0;
let transactionSequence = 0;

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function road(name, collection) {
  const result = collection.find(candidate => candidate.name === name);
  if (!result) throw new Error(`Merch layout road is missing: ${name}`);
  return result;
}

function positionFor(spec) {
  const layout = source.layouts[spec.layout];
  if (!layout) throw new Error(`Merch layout is missing: ${spec.layout}`);
  if (!Number.isFinite(spec.along) || spec.along < 0 || spec.along > layout.maximumAlong) {
    throw new Error(`Merch stall ${spec.id} is outside ${spec.layout}`);
  }
  if (spec.layout === 'hastings-south') {
    const avenue = road(layout.avenue, Map.streets);
    const from = road(layout.from, Map.crossStreets);
    const to = road(layout.to, Map.crossStreets);
    return {
      x: from.centerX + (to.centerX - from.centerX) * spec.along,
      y: avenue.centerY + avenue.height / 2 + SIDEWALK_OFFSET,
    };
  }
  if (spec.layout === 'main-east') {
    const crossStreet = road(layout.crossStreet, Map.crossStreets);
    const from = road(layout.from, Map.streets);
    const to = road(layout.to, Map.streets);
    return {
      x: crossStreet.centerX + crossStreet.width / 2 + SIDEWALK_OFFSET,
      y: from.centerY + (to.centerY - from.centerY) * spec.along,
    };
  }
  throw new Error(`Unsupported merch layout: ${spec.layout}`);
}

function validateItem(stallId, item) {
  if (!item.itemId || !item.label || !Number.isInteger(item.stock) || item.stock < 0 ||
      !Number.isFinite(item.buyPrice) || !Number.isFinite(item.sellPrice) ||
      item.buyPrice < 0 || item.sellPrice < 0) {
    throw new Error(`Invalid inventory at ${stallId}`);
  }
}

function install(data) {
  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.stalls) || data.stalls.length === 0) {
    throw new Error('Unsupported merch-block data');
  }
  source = data;
  const ids = new Set();
  stalls = data.stalls.map(spec => {
    if (!spec.id || ids.has(spec.id) || !['blanket', 'cardboard', 'bag'].includes(spec.kind)) {
      throw new Error(`Invalid or duplicate merch stall: ${spec.id || '(unnamed)'}`);
    }
    if (!Array.isArray(spec.inventory) || spec.inventory.length === 0) {
      throw new Error(`Merch stall ${spec.id} has no inventory`);
    }
    ids.add(spec.id);
    for (const item of spec.inventory) validateItem(spec.id, item);
    return {
      ...spec,
      ...positionFor(spec),
      inventory: spec.inventory.map(item => ({ ...item, initialStock: item.stock })),
      selected: 0,
      unitsSold: 0,
      grossSales: 0,
      buybacks: 0,
      phase: stalls.length * 0.73,
    };
  });
  sales = [];
  loadError = null;
  return true;
}

function init(entityContext, suppliedData = null) {
  context = entityContext;
  elapsed = 0;
  transactionSequence = 0;
  if (suppliedData) {
    install(suppliedData);
    loadPromise = Promise.resolve(true);
    return loadPromise;
  }
  loadPromise = fetch(DATA_URL, { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error(`Merch data HTTP ${response.status}`);
      return response.json();
    })
    .then(install)
    .catch(error => {
      loadError = error.message;
      stalls = [];
      context?.notify?.('Merch Block could not load its local inventory. Other play remains available.');
      console.error('Merch Block initialization failed:', error);
      return false;
    });
  return loadPromise;
}

function ready() {
  return loadPromise;
}

function update(dt) {
  if (Number.isFinite(dt)) elapsed += Math.max(0, dt);
}

function nearestTarget(point = Player, range = INTERACT_RANGE) {
  let nearest = null;
  for (const stall of stalls) {
    const current = distance(point, stall);
    if (current <= range && (!nearest || current < nearest.distance)) {
      nearest = { type: 'merch', ref: stall, distance: current };
    }
  }
  return nearest;
}

function resolveStall(target) {
  if (!target) return nearestTarget()?.ref || null;
  if (typeof target === 'string') return stalls.find(stall => stall.id === target) || null;
  if (target.ref) return stalls.find(stall => stall.id === target.ref.id) || null;
  return stalls.find(stall => stall.id === target.id) || null;
}

function selectedItem(stall) {
  return stall?.inventory[stall.selected] || null;
}

function prompt(target) {
  const stall = resolveStall(target);
  const item = selectedItem(stall);
  if (!stall || !item) return '';
  const stock = item.stock > 0 ? `$${item.buyPrice}` : 'SOLD OUT';
  return `E ${item.label} ${stock} · Space sell $${item.sellPrice} · C browse (${stall.selected + 1}/${stall.inventory.length})`;
}

function record(type, stall, item, amount) {
  const entry = {
    id: `merch-sale-${++transactionSequence}`,
    type,
    stallId: stall.id,
    itemId: item.itemId,
    unitPrice: amount,
    at: elapsed,
  };
  sales.push(entry);
  if (sales.length > MAX_SALES_RECORDS) sales.shift();
  return entry;
}

function result(ok, reason, stall, item, extra = {}) {
  return { ok, reason, stallId: stall?.id || null, itemId: item?.itemId || null, ...extra };
}

function buy(target, itemId = null) {
  const stall = resolveStall(target);
  const item = itemId ? stall?.inventory.find(candidate => candidate.itemId === itemId) : selectedItem(stall);
  if (!stall || !item) return result(false, 'no-stall', stall, item);
  if (item.stock <= 0) {
    context?.notify?.(`${stall.vendor}: ${item.label} is sold out. C browses the rest.`);
    return result(false, 'sold-out', stall, item);
  }
  const state = context?.getState?.();
  if (!state || !Number.isFinite(state.cash)) return result(false, 'no-game-state', stall, item);
  if (state.cash < item.buyPrice) {
    context?.notify?.(`${stall.vendor}: You need $${item.buyPrice} for ${item.label}.`);
    AudioSFX.play('warning');
    return result(false, 'insufficient-cash', stall, item);
  }
  context.changeCash(-item.buyPrice);
  item.stock -= 1;
  state.inventory[item.itemId] = (state.inventory[item.itemId] || 0) + 1;
  stall.unitsSold += 1;
  stall.grossSales += item.buyPrice;
  const sale = record('sale', stall, item, item.buyPrice);
  AudioSFX.play('cash');
  context?.notify?.(`${stall.vendor}: ${item.label} sold for $${item.buyPrice}. ${item.stock} left.`);
  return result(true, 'sold', stall, item, { amount: item.buyPrice, sale });
}

function sell(target, itemId = null) {
  const stall = resolveStall(target);
  const item = itemId ? stall?.inventory.find(candidate => candidate.itemId === itemId) : selectedItem(stall);
  if (!stall || !item) return result(false, 'no-stall', stall, item);
  const state = context?.getState?.();
  if (!state || !Number.isFinite(state.cash)) return result(false, 'no-game-state', stall, item);
  if ((state.inventory[item.itemId] || 0) <= 0) {
    context?.notify?.(`${stall.vendor}: You have no ${item.label} to sell.`);
    return result(false, 'not-owned', stall, item);
  }
  state.inventory[item.itemId] -= 1;
  item.stock += 1;
  context.changeCash(item.sellPrice);
  stall.buybacks += 1;
  const sale = record('buyback', stall, item, item.sellPrice);
  AudioSFX.play('cash');
  context?.notify?.(`${stall.vendor}: Bought your ${item.label} for $${item.sellPrice}.`);
  return result(true, 'bought-back', stall, item, { amount: item.sellPrice, sale });
}

function interact(target) {
  return buy(target);
}

function action(target) {
  return sell(target);
}

function cycle(target) {
  const stall = resolveStall(target);
  if (!stall) return result(false, 'no-stall', null, null);
  stall.selected = (stall.selected + 1) % stall.inventory.length;
  const item = selectedItem(stall);
  context?.notify?.(`${stall.name}: ${item.label} · buy $${item.buyPrice} · sell $${item.sellPrice} · ${item.stock} in stock`, 2.5);
  AudioSFX.play('click');
  return result(true, 'selected', stall, item);
}

function drawBlanket(ctx, stall) {
  ctx.fillStyle = stall.color;
  ctx.fillRect(-24, -8, 48, 25);
  ctx.fillStyle = '#171426';
  for (let x = -20; x < 23; x += 10) ctx.fillRect(x, -8, 4, 25);
  ctx.fillStyle = '#f1f0d8';
  for (let x = -22; x <= 22; x += 8) ctx.fillRect(x, 17, 2, 5);
}

function drawCardboard(ctx, stall) {
  ctx.fillStyle = '#b98b55';
  ctx.fillRect(-24, -10, 48, 29);
  ctx.strokeStyle = '#6f4b32';
  ctx.strokeRect(-24, -10, 48, 29);
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 19);
  ctx.moveTo(-24, 2);
  ctx.lineTo(24, 2);
  ctx.stroke();
  ctx.fillStyle = stall.color;
  ctx.fillRect(-17, 6, 14, 6);
}

function drawBag(ctx, stall) {
  ctx.strokeStyle = stall.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -7, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = stall.color;
  ctx.fillRect(-19, -7, 38, 27);
  ctx.fillStyle = '#171426';
  ctx.fillRect(-12, 1, 24, 5);
}

function draw(ctx, camera = null) {
  ctx.save();
  if (camera) ctx.translate(-camera.x, -camera.y);
  ctx.imageSmoothingEnabled = false;
  for (const stall of stalls) {
    ctx.save();
    ctx.translate(Math.round(stall.x), Math.round(stall.y));
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-27, 19, 54, 5);
    if (stall.kind === 'blanket') drawBlanket(ctx, stall);
    else if (stall.kind === 'cardboard') drawCardboard(ctx, stall);
    else drawBag(ctx, stall);
    ctx.fillStyle = stall.color;
    ctx.fillRect(19, -30, 10, 17);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(20, -38, 8, 8);
    const item = selectedItem(stall);
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5e84a';
    ctx.fillText(stall.name.toUpperCase(), 0, -49);
    ctx.fillStyle = '#f1f0d8';
    ctx.fillText(`${item.label.toUpperCase()} $${item.buyPrice} ×${item.stock}`, 0, 34 + Math.sin(elapsed * 2 + stall.phase));
    ctx.restore();
  }
  ctx.restore();
}

function getDebug() {
  return { stalls, sales, source, loadError, ready, buy, sell, cycle, selectedItem };
}

export const Merch = {
  init,
  ready,
  update,
  nearestTarget,
  prompt,
  interact,
  action,
  buy,
  sell,
  cycle,
  draw,
  getDebug,
};
