const ITEM_LIST = [
  { id: 'soup', name: 'Emergency Soup', description: 'A hot fictional handoff. Do not eat the merchandise.', category: 'handoff', buyPrice: 3, sellPrice: 1, maxStack: 99 },
  { id: 'phone', name: 'Phone With Twelve Cousins', description: 'A fictional used phone with no warranty and an extended family.', category: 'resale', buyPrice: 6, sellPrice: 10, maxStack: 99 },
  { id: 'ditch_share', name: 'Ditch Share', description: 'One extremely hypothetical stake in Marty’s damp convenience sector.', category: 'investment', buyPrice: 5, sellPrice: null, maxStack: 1 },
  { id: 'bicycle', name: 'Theoretical Bicycle', description: 'A fictional ride token; entity creation remains the caller’s responsibility.', category: 'ride', buyPrice: 20, sellPrice: 10, maxStack: 99 },
  { id: 'vendor_bike', name: 'Vendor Bicycle Receipt', description: 'Proof that a vendor bicycle entered the fictional economy.', category: 'ride', buyPrice: 20, sellPrice: 10, maxStack: 99 },
  { id: 'collectible', name: 'Municipal Bottle Cap', description: 'A rare municipal artifact of entirely invented value.', category: 'collectible', buyPrice: 9, sellPrice: 5, maxStack: 99 },
  { id: 'spray_can', name: 'Spray Can', description: 'A fictional art supply for the game’s canvas, with no real-world instructions.', category: 'art', buyPrice: 8, sellPrice: 4, maxStack: 99 },
  { id: 'coffee', name: 'Rainy-Day Coffee', description: 'A fictional warm drink with no simulated health claims.', category: 'consumable', buyPrice: 4, sellPrice: 2, maxStack: 99 },
];

const UPGRADE_LIST = [
  { id: 'comfy_shoes', name: 'Comfy Shoes', description: 'Fictional movement-speed tuning for the top-down game.', costs: [15, 30, 60], modifiers: { speedMultiplier: 0.08 } },
  { id: 'big_pockets', name: 'Big Pockets', description: 'Raises the per-item inventory cap without changing existing item IDs.', costs: [20, 45], modifiers: { inventoryCapBonus: 20 } },
  { id: 'lucky_ball', name: 'Lucky Orange Ball', description: 'Adds a fictional cash bonus when Brisket returns the ball.', costs: [25, 50], modifiers: { dogReturnCashBonus: 1 } },
];

function freezeEntries(entries) {
  return Object.freeze(entries.map(entry => Object.freeze(entry)));
}

export const ITEM_CATALOG = freezeEntries(ITEM_LIST);
export const UPGRADE_CATALOG = freezeEntries(UPGRADE_LIST.map(upgrade => ({
  ...upgrade,
  costs: Object.freeze(upgrade.costs.slice()),
  modifiers: Object.freeze({ ...upgrade.modifiers }),
})));
export const ITEMS = Object.freeze(Object.fromEntries(ITEM_CATALOG.map(item => [item.id, item])));
export const UPGRADES = Object.freeze(Object.fromEntries(UPGRADE_CATALOG.map(upgrade => [upgrade.id, upgrade])));

const DEFAULT_CASH = 40;
const BASE_MODIFIERS = Object.freeze({ speedMultiplier: 1, inventoryCapBonus: 0, dogReturnCashBonus: 0 });
let clock = () => Date.now();
let state = createState();
let history = [];
let nextTransactionId = 1;

function createState() {
  return {
    cash: DEFAULT_CASH,
    inventory: Object.fromEntries(ITEM_CATALOG.map(item => [item.id, 0])),
    upgrades: Object.fromEntries(UPGRADE_CATALOG.map(upgrade => [upgrade.id, 0])),
  };
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function replaceContents(target, source) {
  for (const key of Object.keys(target)) delete target[key];
  Object.assign(target, source);
}

function failure(code, message) {
  return { ok: false, code, reason: code, message };
}

function success(transaction) {
  return {
    ok: true,
    transaction: clone(transaction),
    cash: state.cash,
    inventory: { ...state.inventory },
    upgrades: { ...state.upgrades },
  };
}

function validateStateShape(candidate = state) {
  const errors = [];
  if (!isObject(candidate)) return { ok: false, valid: false, errors: ['State must be an object.'] };
  if (!isCount(candidate.cash)) errors.push('cash must be a non-negative safe integer.');
  if (!isObject(candidate.inventory)) {
    errors.push('inventory must be an object.');
  } else {
    for (const [id, count] of Object.entries(candidate.inventory)) {
      if (!isCount(count)) errors.push(`inventory.${id} must be a non-negative safe integer.`);
    }
  }
  if (candidate.upgrades !== undefined && !isObject(candidate.upgrades)) {
    errors.push('upgrades must be an object.');
  } else if (candidate.upgrades) {
    for (const [id, level] of Object.entries(candidate.upgrades)) {
      if (!UPGRADES[id]) errors.push(`Unknown upgrade: ${id}.`);
      else if (!isCount(level) || level > UPGRADES[id].costs.length) errors.push(`Invalid level for ${id}.`);
    }
  }
  if (isObject(candidate.inventory) && isObject(candidate.upgrades)) {
    const capBonus = modifiersFor(candidate.upgrades).inventoryCapBonus;
    for (const item of ITEM_CATALOG) {
      if (isCount(candidate.inventory[item.id]) && candidate.inventory[item.id] > item.maxStack + capBonus) {
        errors.push(`inventory.${item.id} exceeds its capacity.`);
      }
    }
  }
  return { ok: errors.length === 0, valid: errors.length === 0, errors };
}

function modifiersFor(upgrades = state.upgrades) {
  const result = { ...BASE_MODIFIERS };
  for (const upgrade of UPGRADE_CATALOG) {
    const level = upgrades?.[upgrade.id] || 0;
    for (const [key, amount] of Object.entries(upgrade.modifiers)) {
      if (key === 'speedMultiplier') result[key] += amount * level;
      else result[key] = (result[key] || 0) + amount * level;
    }
  }
  return result;
}

function normalizeChanges(value) {
  if (value === undefined) return {};
  if (!isObject(value)) return null;
  return value;
}

function buildPlan(transaction) {
  if (!isObject(transaction)) return failure('invalid-transaction', 'Transaction must be an object.');
  const shape = validateStateShape();
  if (!shape.ok) return failure('invalid-state', shape.errors.join(' '));

  const cashDelta = transaction.cashDelta ?? transaction.cash ?? 0;
  const itemChanges = normalizeChanges(transaction.items ?? transaction.inventory);
  const upgradeChanges = normalizeChanges(transaction.upgrades);
  if (!Number.isSafeInteger(cashDelta)) return failure('invalid-cash', 'Cash delta must be a safe integer.');
  if (!itemChanges || !upgradeChanges) return failure('invalid-changes', 'Item and upgrade changes must be objects.');
  if (Object.keys(itemChanges).length === 0 && Object.keys(upgradeChanges).length === 0 && cashDelta === 0) {
    return failure('empty-transaction', 'Transaction has no changes.');
  }

  const cashAfter = state.cash + cashDelta;
  if (!isCount(cashAfter)) return failure('insufficient-cash', 'Transaction would make cash negative or unsafe.');

  const upgradesAfter = { ...state.upgrades };
  for (const [id, delta] of Object.entries(upgradeChanges)) {
    const upgrade = UPGRADES[id];
    if (!upgrade) return failure('unknown-upgrade', `Unknown upgrade: ${id}.`);
    if (!Number.isSafeInteger(delta) || delta === 0) return failure('invalid-upgrade', `Upgrade delta for ${id} must be a non-zero safe integer.`);
    const levelAfter = (upgradesAfter[id] || 0) + delta;
    if (!isCount(levelAfter) || levelAfter > upgrade.costs.length) return failure('upgrade-limit', `Upgrade level for ${id} is outside 0–${upgrade.costs.length}.`);
    upgradesAfter[id] = levelAfter;
  }

  const modifiers = modifiersFor(upgradesAfter);
  const inventoryAfter = { ...state.inventory };
  for (const [id, delta] of Object.entries(itemChanges)) {
    const item = ITEMS[id];
    if (!item) return failure('unknown-item', `Unknown item: ${id}.`);
    if (!Number.isSafeInteger(delta) || delta === 0) return failure('invalid-quantity', `Item delta for ${id} must be a non-zero safe integer.`);
    const countAfter = (inventoryAfter[id] || 0) + delta;
    if (!isCount(countAfter)) return failure('insufficient-item', `Not enough ${id} to complete the transaction.`);
    inventoryAfter[id] = countAfter;
  }
  for (const item of ITEM_CATALOG) {
    const cap = item.maxStack + modifiers.inventoryCapBonus;
    if ((inventoryAfter[item.id] || 0) > cap) return failure('inventory-cap', `${item.id} exceeds its capacity of ${cap}.`);
  }

  return {
    ok: true,
    cashDelta,
    itemChanges: { ...itemChanges },
    upgradeChanges: { ...upgradeChanges },
    cashAfter,
    inventoryAfter,
    upgradesAfter,
  };
}

function init(target = null, options = {}) {
  let supplied = target;
  if (typeof supplied?.getState === 'function') supplied = supplied.getState();
  else if (supplied?.state && !Object.hasOwn(supplied, 'cash')) supplied = supplied.state;
  if (supplied && !isObject(supplied)) throw new TypeError('Economy.init expects a state object or a context with getState().');
  if (!supplied || !Object.hasOwn(supplied, 'cash')) {
    options = isObject(target) && !Object.hasOwn(target || {}, 'cash') ? target : options;
    supplied = createState();
  }
  if (!isObject(supplied.inventory)) supplied.inventory = {};
  if (!isObject(supplied.upgrades)) supplied.upgrades = {};
  for (const item of ITEM_CATALOG) {
    if (supplied.inventory[item.id] === undefined) supplied.inventory[item.id] = 0;
  }
  for (const upgrade of UPGRADE_CATALOG) {
    if (supplied.upgrades[upgrade.id] === undefined) supplied.upgrades[upgrade.id] = 0;
  }
  const shape = validateStateShape(supplied);
  if (!shape.ok) throw new TypeError(`Cannot initialize economy: ${shape.errors.join(' ')}`);
  state = supplied;
  clock = typeof options.now === 'function' ? options.now : () => Date.now();
  history = [];
  nextTransactionId = 1;
  return Economy;
}

function reset(target = null) {
  if (target) init(target);
  const fresh = createState();
  for (const key of Object.keys(state.inventory)) delete state.inventory[key];
  for (const key of Object.keys(state.upgrades)) delete state.upgrades[key];
  Object.assign(state.inventory, fresh.inventory);
  Object.assign(state.upgrades, fresh.upgrades);
  state.cash = fresh.cash;
  history = [];
  nextTransactionId = 1;
  return Economy;
}

function transact(transaction = {}) {
  const plan = buildPlan(transaction);
  if (!plan.ok) return plan;
  const before = {
    cash: state.cash,
    inventory: { ...state.inventory },
    upgrades: { ...state.upgrades },
  };
  const suppliedTime = transaction.at ?? transaction.time;
  const generatedTime = clock();
  const at = Number.isFinite(suppliedTime) ? suppliedTime : (Number.isFinite(generatedTime) ? generatedTime : nextTransactionId);
  const entry = {
    id: nextTransactionId,
    at,
    reason: String(transaction.reason || transaction.type || 'transaction'),
    source: transaction.source === undefined ? null : String(transaction.source),
    cashDelta: plan.cashDelta,
    itemChanges: plan.itemChanges,
    upgradeChanges: plan.upgradeChanges,
    cashBefore: before.cash,
    cashAfter: plan.cashAfter,
    inventoryBefore: before.inventory,
    inventoryAfter: { ...plan.inventoryAfter },
    upgradesBefore: before.upgrades,
    upgradesAfter: { ...plan.upgradesAfter },
  };

  state.cash = plan.cashAfter;
  Object.assign(state.inventory, plan.inventoryAfter);
  Object.assign(state.upgrades, plan.upgradesAfter);
  history.push(entry);
  nextTransactionId += 1;
  return success(entry);
}

function normalizeQuantity(quantity, options) {
  if (isObject(quantity)) return { quantity: 1, options: quantity };
  return { quantity, options: isObject(options) ? options : {} };
}

function buy(itemId, quantity = 1, options = {}) {
  const normalized = normalizeQuantity(quantity, options);
  quantity = normalized.quantity;
  options = normalized.options;
  const item = ITEMS[itemId];
  if (!item) return failure('unknown-item', `Unknown item: ${itemId}.`);
  if (!Number.isSafeInteger(quantity) || quantity <= 0) return failure('invalid-quantity', 'Purchase quantity must be a positive safe integer.');
  if (item.buyPrice === null) return failure('not-buyable', `${item.name} cannot be bought.`);
  const price = options.price ?? item.buyPrice;
  if (!isCount(price)) return failure('invalid-price', 'Price must be a non-negative safe integer.');
  const total = price * quantity;
  if (!Number.isSafeInteger(total)) return failure('invalid-price', 'Purchase total is too large.');
  return transact({ cash: -total, items: { [itemId]: quantity }, reason: options.reason || 'buy', source: options.source, at: options.at });
}

function sell(itemId, quantity = 1, options = {}) {
  const normalized = normalizeQuantity(quantity, options);
  quantity = normalized.quantity;
  options = normalized.options;
  const item = ITEMS[itemId];
  if (!item) return failure('unknown-item', `Unknown item: ${itemId}.`);
  if (!Number.isSafeInteger(quantity) || quantity <= 0) return failure('invalid-quantity', 'Sale quantity must be a positive safe integer.');
  if (item.sellPrice === null) return failure('not-sellable', `${item.name} cannot be sold.`);
  const price = options.price ?? item.sellPrice;
  if (!isCount(price)) return failure('invalid-price', 'Price must be a non-negative safe integer.');
  const total = price * quantity;
  if (!Number.isSafeInteger(total)) return failure('invalid-price', 'Sale total is too large.');
  return transact({ cash: total, items: { [itemId]: -quantity }, reason: options.reason || 'sell', source: options.source, at: options.at });
}

function purchaseUpgrade(upgradeId, options = {}) {
  const upgrade = UPGRADES[upgradeId];
  if (!upgrade) return failure('unknown-upgrade', `Unknown upgrade: ${upgradeId}.`);
  const level = state.upgrades[upgradeId] || 0;
  if (level >= upgrade.costs.length) return failure('upgrade-limit', `${upgrade.name} is already at maximum level.`);
  const cost = upgrade.costs[level];
  return transact({ cash: -cost, upgrades: { [upgradeId]: 1 }, reason: options.reason || 'upgrade', source: options.source, at: options.at });
}

function changeCash(amount, reason = 'adjustment', source = null) {
  return transact({ cash: amount, reason, source });
}

function addItem(itemId, quantity = 1, reason = 'grant', source = null) {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) return failure('invalid-quantity', 'Item quantity must be a positive safe integer.');
  return transact({ items: { [itemId]: quantity }, reason, source });
}

function removeItem(itemId, quantity = 1, reason = 'remove', source = null) {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) return failure('invalid-quantity', 'Item quantity must be a positive safe integer.');
  return transact({ items: { [itemId]: -quantity }, reason, source });
}

function getHistory() {
  return clone(history);
}

function snapshot() {
  return {
    schemaVersion: 1,
    cash: state.cash,
    inventory: { ...state.inventory },
    upgrades: { ...state.upgrades },
    nextTransactionId,
    history: getHistory(),
  };
}

function restore(saved) {
  if (!isObject(saved) || saved.schemaVersion !== 1) return failure('invalid-snapshot', 'Snapshot must use economy schema version 1.');
  const candidate = { cash: saved.cash, inventory: saved.inventory, upgrades: saved.upgrades };
  const shape = validateStateShape(candidate);
  if (!shape.ok) return failure('invalid-snapshot', shape.errors.join(' '));
  if (!Array.isArray(saved.history) || !isCount(saved.nextTransactionId) || saved.nextTransactionId < 1) {
    return failure('invalid-snapshot', 'Snapshot history or next transaction ID is invalid.');
  }
  const restoredHistory = clone(saved.history);
  const inventory = { ...saved.inventory };
  const upgrades = { ...saved.upgrades };
  state.cash = saved.cash;
  replaceContents(state.inventory, inventory);
  replaceContents(state.upgrades, upgrades);
  history = restoredHistory;
  nextTransactionId = saved.nextTransactionId;
  return { ok: true, snapshot: snapshot() };
}

export const Economy = {
  init,
  reset,
  transact,
  validate: buildPlan,
  validateState: validateStateShape,
  canTransact: transaction => buildPlan(transaction).ok,
  buy,
  purchase: buy,
  sell,
  purchaseUpgrade,
  buyUpgrade: purchaseUpgrade,
  changeCash,
  addItem,
  grantItem: addItem,
  removeItem,
  getHistory,
  getItem: itemId => ITEMS[itemId] || null,
  getUpgrade: upgradeId => UPGRADES[upgradeId] || null,
  getUpgradeLevel: upgradeId => state.upgrades[upgradeId] || 0,
  getModifiers: () => modifiersFor(),
  getState: () => state,
  snapshot,
  restore,
  items: ITEMS,
  upgrades: UPGRADES,
  get cash() { return state.cash; },
  get inventory() { return state.inventory; },
  get history() { return getHistory(); },
};

export const V1Economy = Economy;
export default Economy;
