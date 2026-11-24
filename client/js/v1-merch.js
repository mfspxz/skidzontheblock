import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';
import { zoneAt, zoneById, deriveStandingStatus } from './v1-corners.js';
import { ITEMS, blanketPriceFor } from './v1-economy.js';

const DATA_URL = new URL('../data/merch-block.json', import.meta.url);

// --- merch core dials (Wave 14) ---------------------------------
// The head constants the DIALS2 scan flagged (G3: dials are
// config, never buried constants). They live in a registry now,
// values unchanged — a relocation, not a retune. The override
// pattern matches MERCH_ZONE_DIALS below: the module reads a
// working copy, hosts override through Merch.setMerchDials.
export const MERCH_DIALS = {
  interactRangePx: 72,   // trade proximity (was INTERACT_RANGE)
  sidewalkOffsetPx: 16,  // stall stand-off from the road edge (was SIDEWALK_OFFSET)
  maxSalesRecords: 120,  // sealed sales-book window (was MAX_SALES_RECORDS)
  phaseStep: 0.73,       // stall render phase factor (was the 0.73 in install)
  bobRatePerSec: 2,      // stall label bob frequency (was the 2 in draw)
  browseNotifySec: 2.5,  // browse-result notification hold (was the 2.5 in cycle)
};

let merchDials = { ...MERCH_DIALS };

// --- zone merch rules (U-029b) ------------------------------------
// A stall standing in a corner zone trades under that zone's
// rules: prices compose from the zone's U-027 presence record
// (the wired feed's live status when one is set, else the
// standing derivation — the same record the zone UI reads).
// Every adjustment is a named part in the result's zone trace.
// A stall on open street has no zone record and trades at
// catalog prices through the exact legacy code path —
// byte-identical to before this unit. No dice (chance
// doctrine): same zone state in, same prices out.
export const MERCH_ZONE_DIALS = {
  // sell-price adjustments (fraction of the catalog sell price)
  sellBonusDealersPresent: 0.05, // dealers around → they bid
  sellBonusDealersHeavy: 0.15,   // dealer ground → they bid hard
  // buy-price adjustments (fraction of the catalog buy price,
  // applied as discounts)
  buyDiscountLawPresent: 0.05,   // heat nearby → vendors soften
  buyDiscountLawHeavy: 0.10,     // real heat → vendors dump stock
  buyDiscountOutreachHeavy: 0.05, // the block looks after its own
  // LAW presence at this level in the stall's zone: the stall
  // will not buy back — too much heat to be seen taking goods.
  heatBuybackRefusalLevel: 'heavy',
};

let zoneDials = { ...MERCH_ZONE_DIALS };
let zoneFeed = null;

// --- sealed sales book (U-036) ------------------------------------
// The merch book and the v1-economy history were parallel books
// with no seals and no cross-check. The economy history is now
// hash-sealed (v1-economy.js, U-036); the sales book seals the
// same way — the estate's FNV-1a chain over a canonical
// rendering (local copy, the swap-together idiom) — and every
// entry carries its signed cashDelta, so the two books cross-
// foot against the one pool they both settle: disjoint by
// settlement path (stall trades seal here, Economy-API trades
// seal there), jointly complete, each entry tamper-evident.
// The book keeps a bounded window (MERCH_DIALS.maxSalesRecords); when the
// window slides, the dropped entry's seal becomes the window's
// base anchor, so the retained entries still verify against a
// named head instead of a forgotten one.
const SALES_GENESIS = 'GENESIS';
let salesBaseSeal = SALES_GENESIS;
let salesHeadSeal = SALES_GENESIS;

function canonicalValue(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalValue).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonicalValue(value[key])}`).join(',')}}`;
}

function sealText(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function salesEntryCore(entry) {
  return {
    id: entry.id,
    type: entry.type,
    stallId: entry.stallId,
    itemId: entry.itemId,
    unitPrice: entry.unitPrice,
    cashDelta: entry.cashDelta,
    at: entry.at,
  };
}

function verifySalesBook(entries = sales, baseSeal = salesBaseSeal) {
  let prev = baseSeal;
  for (const entry of entries) {
    if (typeof entry.seal !== 'string' || sealText(`${prev}:${canonicalValue(salesEntryCore(entry))}`) !== entry.seal) {
      return { ok: false, code: 'seal-mismatch', failId: entry.id, baseSeal };
    }
    prev = entry.seal;
  }
  return { ok: true, checked: entries.length, baseSeal, head: prev };
}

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
      y: avenue.centerY + avenue.height / 2 + merchDials.sidewalkOffsetPx,
    };
  }
  if (spec.layout === 'main-east') {
    const crossStreet = road(layout.crossStreet, Map.crossStreets);
    const from = road(layout.from, Map.streets);
    const to = road(layout.to, Map.streets);
    return {
      x: crossStreet.centerX + crossStreet.width / 2 + merchDials.sidewalkOffsetPx,
      y: from.centerY + (to.centerY - from.centerY) * spec.along,
    };
  }
  throw new Error(`Unsupported merch layout: ${spec.layout}`);
}

// LIVE-DEFECT fix (2026-11-23): the layout formula stands every
// stall the same 16px off the road edge, but the building faces
// on the west half of the merch block run solid well past that
// line — three of the nine stalls were dealt inside the
// buildings (blanket-main-01, cardboard-main-02 and
// bag-main-pender-06, measured against Map.isSolid). A stall
// now settles on the nearest open ground to its dealt spot, so
// it stands where a body can stand; on this block the open
// ground is the frontage where it clears and the Piss Alley
// mouth where it doesn't.
function openGround(pos) {
  const solidAt = (x, y) => Map.isSolid(Math.floor(x / Map.tileSize), Math.floor(y / Map.tileSize));
  if (!solidAt(pos.x, pos.y)) return pos;
  // Bound in metres (Map.pixelsPerMeter) so the search covers
  // the same ground whatever scale the world is compiled at.
  const maxRadius = 24 * (Map.pixelsPerMeter || 8);
  for (let radius = 4; radius <= maxRadius; radius += 4) {
    let best = null;
    let bestD = Infinity;
    for (let dx = -radius; dx <= radius; dx += 4) {
      for (let dy = -radius; dy <= radius; dy += 4) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
        const x = pos.x + dx;
        const y = pos.y + dy;
        if (!solidAt(x, y)) {
          const d = dx * dx + dy * dy;
          if (d < bestD) { bestD = d; best = { x, y }; }
        }
      }
    }
    if (best) return best;
  }
  return pos;
}

function validateItem(stallId, item) {
  if (!item.itemId || !item.label || !Number.isInteger(item.stock) || item.stock < 0 ||
      !Number.isFinite(item.buyPrice) || !Number.isFinite(item.sellPrice) ||
      item.buyPrice < 0 || item.sellPrice < 0) {
    throw new Error(`Invalid inventory at ${stallId}`);
  }
}

// The U-036 registry is the data home for commerce terms:
// every itemId the block trades — stall inventory and vendor
// lines alike — must carry exactly one registry line, and a
// line's catalog claim is data the economy test verifies
// against the real catalog. Inconsistent data fails loud at
// install, like invalid inventory does.
function validateRegistry(data) {
  const registry = data.registry;
  if (!registry || !Array.isArray(registry.lines)) {
    throw new Error('Merch data has no registry (U-036)');
  }
  const seen = new Set();
  for (const line of registry.lines) {
    if (!line.itemId || seen.has(line.itemId) || !['catalog', 'registry-only'].includes(line.resolvesTo)) {
      throw new Error(`Invalid or duplicate registry line: ${line.itemId || '(unnamed)'}`);
    }
    seen.add(line.itemId);
  }
  for (const stall of data.stalls) {
    for (const item of stall.inventory) {
      if (!seen.has(item.itemId)) throw new Error(`No registry line for stall item: ${item.itemId}`);
    }
  }
  for (const cycle of data.vendorCycles || []) {
    if (!seen.has(cycle.merch)) throw new Error(`No registry line for vendor merch: ${cycle.merch}`);
  }
  return registry;
}

// --- product stock (closure wave; Wave-3 reconciliation) ----------
// The audit's §3.6: eleven stalls, zero product. Two stalls
// stock the registry's catalog product goods for real —
// Green Label and Black Market at their catalog prices
// (v1-economy.js owns the prices). The closure wave first
// carried that stock as a code-side table keyed by stall
// id (PRODUCT_STOCK, appended at install); Wave-3 Unit 2
// reconciled the two sources: the lines now live IN
// merch-block.json's stall inventories, in the file's
// existing shape, and this module reads them like every
// other line — THE DATA IS THE STOCK SOURCE OF TRUTH.
// Both itemIds carry registry lines, so validateItem's
// terms hold, and the wave3 suite pins the data's prices
// equal to the catalog's, to the cent. The goods land in
// the player's jam inventory through the ordinary buy
// path; systems/dealing.js converts a held catalog unit
// into a dealt bag (bagFromCatalog).

function install(data) {
  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.stalls) || data.stalls.length === 0) {
    throw new Error('Unsupported merch-block data');
  }
  validateRegistry(data);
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
    const pos = openGround(positionFor(spec));
    // U-029b: every stall knows the corner zone it stands in
    // (null on open street — the legacy path, untouched).
    const zone = zoneAt(pos.x, pos.y);
    const inventory = spec.inventory.map(item => ({ ...item, initialStock: item.stock }));
    return {
      ...spec,
      ...pos,
      zoneId: zone ? zone.id : null,
      inventory,
      selected: 0,
      unitsSold: 0,
      grossSales: 0,
      buybacks: 0,
      phase: stalls.length * merchDials.phaseStep,
    };
  });
  sales = [];
  salesBaseSeal = SALES_GENESIS;
  salesHeadSeal = SALES_GENESIS;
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

function nearestTarget(point = Player, range = merchDials.interactRangePx) {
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

// The zone status record governing a stall: the wired feed's
// live record when a feed is set, else the standing derivation
// (flagged on the record). Null when the stall stands on open
// street — no zone, no zone rules.
function statusForStall(stall) {
  if (!stall?.zoneId) return null;
  if (zoneFeed) return zoneFeed.statusFor(stall.zoneId);
  const zone = zoneById(stall.zoneId);
  return zone ? deriveStandingStatus(zone) : null;
}

// Compose a stall's zone effects from its status record. Each
// rule that bites names itself; the returned trace is what a
// transaction result carries as its `zone` field.
function zoneEffects(stall) {
  const status = statusForStall(stall);
  if (!status) return null;
  const level = faction => status.presence[faction]?.level || 'absent';
  const effects = [];
  let buyAdj = 0;
  let sellAdj = 0;
  const pct = frac => `${Math.round(frac * 100)}%`;
  const dealers = level('DEALERS');
  if (dealers === 'heavy') {
    sellAdj += zoneDials.sellBonusDealersHeavy;
    effects.push(`DEALERS heavy on ${status.label} → sell +${pct(zoneDials.sellBonusDealersHeavy)}`);
  } else if (dealers === 'present') {
    sellAdj += zoneDials.sellBonusDealersPresent;
    effects.push(`DEALERS present on ${status.label} → sell +${pct(zoneDials.sellBonusDealersPresent)}`);
  }
  const law = level('LAW');
  if (law === 'heavy') {
    buyAdj -= zoneDials.buyDiscountLawHeavy;
    effects.push(`LAW heavy on ${status.label} → buy −${pct(zoneDials.buyDiscountLawHeavy)} (heat discount)`);
  } else if (law === 'present') {
    buyAdj -= zoneDials.buyDiscountLawPresent;
    effects.push(`LAW present on ${status.label} → buy −${pct(zoneDials.buyDiscountLawPresent)}`);
  }
  if (level('OUTREACH') === 'heavy') {
    buyAdj -= zoneDials.buyDiscountOutreachHeavy;
    effects.push(`OUTREACH heavy on ${status.label} → buy −${pct(zoneDials.buyDiscountOutreachHeavy)} (community price)`);
  }
  const heat = law === zoneDials.heatBuybackRefusalLevel;
  if (heat) effects.push(`LAW ${law} on ${status.label} → no buybacks (heat)`);
  if (effects.length === 0) {
    effects.push(`no zone price rule bites on ${status.label} at current presence`);
  }
  return {
    zone: { id: status.zoneId, label: status.label, kind: status.kind },
    buyAdj,
    sellAdj,
    heat,
    effects,
    standing: status.standing === true,
  };
}

// Effective prices under the stall's zone effects. Out of
// zone (fx null) the catalog price returns untouched — the
// legacy numbers, byte-identical.
function effectiveBuy(stall, item) {
  const fx = zoneEffects(stall);
  if (!fx) return { price: item.buyPrice, fx: null };
  return { price: Math.max(0, Math.round(item.buyPrice * (1 + fx.buyAdj))), fx };
}

function effectiveSell(stall, item) {
  const fx = zoneEffects(stall);
  if (!fx) return { price: item.sellPrice, fx: null };
  return { price: Math.max(0, Math.round(item.sellPrice * (1 + fx.sellAdj))), fx };
}

// Attach the zone trace to a transaction result (in-zone
// only; out-of-zone results keep the exact legacy shape).
function withZone(res, fx) {
  if (!fx) return res;
  res.zone = {
    id: fx.zone.id, label: fx.zone.label, kind: fx.zone.kind,
    buyAdj: fx.buyAdj, sellAdj: fx.sellAdj, effects: fx.effects,
    standing: fx.standing,
  };
  return res;
}

// The U-038 zone check for registry goods: what a catalog good
// costs standing in a zone. The blanket terms ride in the
// registry (merch-block.json): on merch-blanket ground — the
// corners record's merch-blanket zones, the package's
// 'merch_blanket' flag — the benchmark good prices under the
// blanket discount ($12 Black Market → $9); anywhere else,
// including open street (zoneId null — Pender's east side), it
// prices at catalog. The arithmetic is v1-economy's one
// pricing core (blanketPriceFor), shared with the dealer ask
// in npc.js. Presence pricing (U-029b) governs stall trades;
// this surface prices the registry good by ground alone.
function zoneGoodPrice(itemId, zoneId = null) {
  const item = ITEMS[itemId];
  if (!item) return null;
  const zone = zoneId ? zoneById(zoneId) : null;
  const terms = source?.registry?.blanketTerms || null;
  const priced = blanketPriceFor(item, terms, zone ? zone.kind : null);
  if (!priced) return null;
  return {
    itemId,
    zoneId: zone ? zone.id : null,
    kind: zone ? zone.kind : null,
    catalog: item.buyPrice,
    price: priced.price,
    blanket: priced.blanket,
    discount: priced.discount,
  };
}

function setZoneStatusFeed(feed) {
  zoneFeed = feed || null;
  return zoneFeed;
}

function setZoneDials(overrides = {}) {
  zoneDials = { ...MERCH_ZONE_DIALS, ...overrides };
  return { ...zoneDials };
}

function setMerchDials(overrides = {}) {
  merchDials = { ...MERCH_DIALS, ...overrides };
  return { ...merchDials };
}

function prompt(target) {
  const stall = resolveStall(target);
  const item = selectedItem(stall);
  if (!stall || !item) return '';
  // Shown numbers are the true numbers (chance doctrine rule
  // 4): in a zone the prompt quotes the zone-effective prices
  // and names the zone; on open street the string is the
  // legacy one, byte-identical.
  const { price: buyPrice, fx } = effectiveBuy(stall, item);
  const { price: sellPrice } = effectiveSell(stall, item);
  const stock = item.stock > 0 ? `$${buyPrice}` : 'SOLD OUT';
  const base = `E ${item.label} ${stock} · Space sell $${sellPrice} · C browse (${stall.selected + 1}/${stall.inventory.length})`;
  return fx ? `${base} · @ ${fx.zone.label}` : base;
}

function record(type, stall, item, amount) {
  const entry = {
    id: `merch-sale-${++transactionSequence}`,
    type,
    stallId: stall.id,
    itemId: item.itemId,
    unitPrice: amount,
    // The player-side cash movement, signed: a stall 'sale' is
    // the player paying out, a 'buyback' is the player paid.
    cashDelta: type === 'sale' ? -amount : amount,
    at: elapsed,
  };
  entry.seal = sealText(`${salesHeadSeal}:${canonicalValue(salesEntryCore(entry))}`);
  salesHeadSeal = entry.seal;
  sales.push(entry);
  if (sales.length > merchDials.maxSalesRecords) {
    // The window slides: the dropped entry's seal anchors the
    // retained window (see the sealed-book note above).
    salesBaseSeal = sales.shift().seal;
  }
  return entry;
}

function result(ok, reason, stall, item, extra = {}) {
  return { ok, reason, stallId: stall?.id || null, itemId: item?.itemId || null, ...extra };
}

function buy(target, itemId = null) {
  const stall = resolveStall(target);
  const item = itemId ? stall?.inventory.find(candidate => candidate.itemId === itemId) : selectedItem(stall);
  if (!stall || !item) return result(false, 'no-stall', stall, item);
  const { price, fx } = effectiveBuy(stall, item);
  if (item.stock <= 0) {
    context?.notify?.(`${stall.vendor}: ${item.label} is sold out. C browses the rest.`);
    return withZone(result(false, 'sold-out', stall, item), fx);
  }
  const state = context?.getState?.();
  if (!state || !Number.isFinite(state.cash)) return withZone(result(false, 'no-game-state', stall, item), fx);
  if (state.cash < price) {
    context?.notify?.(`${stall.vendor}: You need $${price} for ${item.label}.`);
    AudioSFX.play('warning');
    return withZone(result(false, 'insufficient-cash', stall, item), fx);
  }
  context.changeCash(-price);
  item.stock -= 1;
  state.inventory[item.itemId] = (state.inventory[item.itemId] || 0) + 1;
  stall.unitsSold += 1;
  stall.grossSales += price;
  const sale = record('sale', stall, item, price);
  AudioSFX.play('cash');
  context?.notify?.(`${stall.vendor}: ${item.label} sold for $${price}. ${item.stock} left.`);
  return withZone(result(true, 'sold', stall, item, { amount: price, sale }), fx);
}

function sell(target, itemId = null) {
  const stall = resolveStall(target);
  const item = itemId ? stall?.inventory.find(candidate => candidate.itemId === itemId) : selectedItem(stall);
  if (!stall || !item) return result(false, 'no-stall', stall, item);
  const { price, fx } = effectiveSell(stall, item);
  // Zone heat rule: under heavy LAW presence the stall will
  // not be seen taking goods — the refusal names its zone.
  if (fx?.heat) {
    context?.notify?.(`${stall.vendor}: Too much heat on ${fx.zone.label} — not buying today.`);
    AudioSFX.play('warning');
    return withZone(result(false, 'heat-buyback-refused', stall, item), fx);
  }
  const state = context?.getState?.();
  if (!state || !Number.isFinite(state.cash)) return withZone(result(false, 'no-game-state', stall, item), fx);
  if ((state.inventory[item.itemId] || 0) <= 0) {
    context?.notify?.(`${stall.vendor}: You have no ${item.label} to sell.`);
    return withZone(result(false, 'not-owned', stall, item), fx);
  }
  state.inventory[item.itemId] -= 1;
  item.stock += 1;
  context.changeCash(price);
  stall.buybacks += 1;
  const sale = record('buyback', stall, item, price);
  AudioSFX.play('cash');
  context?.notify?.(`${stall.vendor}: Bought your ${item.label} for $${price}.`);
  return withZone(result(true, 'bought-back', stall, item, { amount: price, sale }), fx);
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
  const { price: buyPrice, fx } = effectiveBuy(stall, item);
  const { price: sellPrice } = effectiveSell(stall, item);
  context?.notify?.(`${stall.name}: ${item.label} · buy $${buyPrice} · sell $${sellPrice} · ${item.stock} in stock`, merchDials.browseNotifySec);
  AudioSFX.play('click');
  return withZone(result(true, 'selected', stall, item), fx);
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
    ctx.fillText(`${item.label.toUpperCase()} $${effectiveBuy(stall, item).price} ×${item.stock}`, 0, 34 + Math.sin(elapsed * merchDials.bobRatePerSec + stall.phase));
    ctx.restore();
  }
  ctx.restore();
}

function getDebug() {
  return {
    stalls, sales, source, loadError, ready, buy, sell, cycle, selectedItem,
    zoneFeedSet: Boolean(zoneFeed),
    zoneDials: { ...zoneDials },
    merchDials: { ...merchDials },
    zoneEffects: target => zoneEffects(resolveStall(target)),
    statusFor: target => statusForStall(resolveStall(target)),
    registry: source?.registry || null,
    salesBook: () => ({
      baseSeal: salesBaseSeal,
      head: salesHeadSeal,
      entries: JSON.parse(JSON.stringify(sales)),
      verify: verifySalesBook(),
    }),
    verifySalesBook,
    zoneGoodPrice,
  };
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
  setZoneStatusFeed,
  setZoneDials,
  getZoneDials: () => ({ ...zoneDials }),
  setMerchDials,
  getMerchDials: () => ({ ...merchDials }),
  zoneGoodPrice,
  verifySalesBook,
  registry: () => source?.registry || null,
};
