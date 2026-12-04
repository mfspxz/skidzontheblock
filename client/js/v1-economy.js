const ITEM_LIST = [
  { id: 'soup', name: 'Emergency Soup', description: 'A hot fictional soup. Eat it: hunger, warmth, a little health (effects in systems/effects.js).', category: 'consumable', buyPrice: 3, sellPrice: 1, maxStack: 99 },
  { id: 'meal', name: 'Real Meal', description: 'A full fictional meal — the food-bank line and the kitchens serve these. Eat it: serious hunger, some health, a steadier head.', category: 'consumable', buyPrice: 8, sellPrice: 3, maxStack: 99 },
  { id: 'snack', name: 'Corner Snack', description: 'A fictional corner-store snack. Eat it: a little hunger, a little steadiness.', category: 'consumable', buyPrice: 2, sellPrice: 1, maxStack: 99 },
  { id: 'energy_drink', name: 'Energy Drink', description: 'A fictional energy drink. Drink it: restedness now, a wired window, a small cost to the head.', category: 'consumable', buyPrice: 5, sellPrice: 2, maxStack: 99 },
  { id: 'weed', name: 'Weed', description: 'A fictional rare luxury. Use it: calm — sanity up, faces and prices soften for a while.', category: 'consumable', buyPrice: 10, sellPrice: 6, maxStack: 99 },
  { id: 'acid', name: 'Acid', description: 'A fictional rare tab. Use it: the invincibility window — the night cannot see you. Dealt by stock, never rolled.', category: 'consumable', buyPrice: 15, sellPrice: 8, maxStack: 99 },
  { id: 'cigarettes', name: 'Cigarettes', description: 'A fictional pack. Smoke: appetite traded for a steadier hand.', category: 'consumable', buyPrice: 7, sellPrice: 3, maxStack: 99 },
  { id: 'naloxone', name: 'Naloxone Kit', description: 'A fictional overdose-reversal kit — free at the pharmacy and the OPS, because it is. Use it on an overdose: yours, or the body next to you.', category: 'aid', buyPrice: 0, sellPrice: null, maxStack: 99 },
  { id: 'phone', name: 'Phone With Twelve Cousins', description: 'A fictional used phone with no warranty and an extended family.', category: 'resale', buyPrice: 6, sellPrice: 10, maxStack: 99 },
  { id: 'ditch_share', name: 'Ditch Share', description: 'One extremely hypothetical stake in Marty’s damp convenience sector.', category: 'investment', buyPrice: 5, sellPrice: null, maxStack: 1 },
  { id: 'bicycle', name: 'Theoretical Bicycle', description: 'A fictional ride token; entity creation remains the caller’s responsibility.', category: 'ride', buyPrice: 20, sellPrice: 10, maxStack: 99 },
  { id: 'vendor_bike', name: 'Vendor Bicycle Receipt', description: 'Proof that a vendor bicycle entered the fictional economy.', category: 'ride', buyPrice: 20, sellPrice: 10, maxStack: 99 },
  { id: 'collectible', name: 'Municipal Bottle Cap', description: 'A rare municipal artifact of entirely invented value.', category: 'collectible', buyPrice: 9, sellPrice: 5, maxStack: 99 },
  { id: 'spray_can', name: 'Spray Can', description: 'A fictional art supply for the game’s canvas, with no real-world instructions.', category: 'art', buyPrice: 8, sellPrice: 4, maxStack: 99 },
  { id: 'coffee', name: 'Rainy-Day Coffee', description: 'A fictional warm drink with no simulated health claims.', category: 'consumable', buyPrice: 4, sellPrice: 2, maxStack: 99 },
  { id: 'green_label', name: 'Green Label', description: 'A fictional sealed bag of the block’s benchmark product — bought at $5 from a vendor, resold at $7 to a dealer (production package U-036). Entirely invented merchandise.', category: 'handoff', buyPrice: 5, sellPrice: 7, maxStack: 99 },
  { id: 'black_market', name: 'Black Market', description: 'A fictional bundle traded under that name on the blanket; the $12 ask everyone on the block quotes (production package U-037/U-038).', category: 'resale', buyPrice: 12, sellPrice: 8, maxStack: 99 },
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

// --- hash-sealed history (U-036) -----------------------------------
// The package's economy test names the ledger "(hash-sealed in
// v1-economy.js)"; until this unit the history carried no seal.
// Every entry now carries `seal`: the estate's FNV-1a 32-bit
// chain (the replay.js / credits.js pattern — local copy, the
// established swap-together idiom) over the previous seal and a
// canonical (sorted-key) rendering of the entry's core fields.
// Tampering with any recorded field breaks every seal from that
// entry on; verifyHistory() walks the chain and names the first
// entry that fails. Entries written before this unit carry no
// seal — verification reports them as unsealed, never passes
// them silently.
export const HISTORY_GENESIS = 'GENESIS';
let lastSeal = HISTORY_GENESIS;

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function sealText(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function entryCore(entry) {
  const core = {
    id: entry.id,
    at: entry.at,
    reason: entry.reason,
    source: entry.source,
    cashDelta: entry.cashDelta,
    itemChanges: entry.itemChanges,
    upgradeChanges: entry.upgradeChanges,
    cashBefore: entry.cashBefore,
    cashAfter: entry.cashAfter,
    inventoryBefore: entry.inventoryBefore,
    inventoryAfter: entry.inventoryAfter,
    upgradesBefore: entry.upgradesBefore,
    upgradesAfter: entry.upgradesAfter,
  };
  // U-039: an entry that carries a tax record seals over it —
  // the tax figures are part of the book, tamper-evident like
  // every other field. The key joins the core ONLY when the
  // entry carries tax, so every seal written before U-039
  // (and every untaxed entry since) computes exactly as it
  // did under U-036.
  if (entry.tax) core.tax = entry.tax;
  // U-040: an entry that carries a dug record seals over
  // it — the logoff partition's figures (who dug, how
  // much, what was swept to safe cash) are part of the
  // book, tamper-evident like every other field. The
  // key joins the core ONLY when the entry carries dug,
  // so every seal written before U-040 computes exactly
  // as it did under U-036/U-039.
  if (entry.dug) core.dug = entry.dug;
  return core;
}

function sealEntry(prevSeal, entry) {
  return sealText(`${prevSeal}:${canonical(entryCore(entry))}`);
}

function verifyHistory(entries = history) {
  let prev = HISTORY_GENESIS;
  for (const entry of entries) {
    if (typeof entry.seal !== 'string') {
      return { ok: false, code: 'unsealed-entry', failId: entry.id, checked: entries.indexOf(entry) };
    }
    if (sealEntry(prev, entry) !== entry.seal) {
      return { ok: false, code: 'seal-mismatch', failId: entry.id, checked: entries.indexOf(entry) };
    }
    prev = entry.seal;
  }
  return { ok: true, checked: entries.length, head: prev };
}

// The one zone-terms pricing core (U-036/U-038): a good's price
// under a registry terms record (merch-block.json registry).
// Pure price arithmetic over data — the catalog owns prices, so
// the core lives here; v1-merch.js's zone check and npc.js's
// dealer ask both call it, so the blanket price can never drift
// between the stall and the street. Prices are data and state,
// never rolls (chance doctrine).
export function blanketPriceFor(item, terms, zoneKind) {
  if (!item || item.buyPrice === null || item.buyPrice === undefined) return null;
  const base = { price: item.buyPrice, blanket: false, discount: 0 };
  if (!terms || !(terms.goods || []).includes(item.id)) return base;
  if (!(terms.zoneKinds || []).includes(zoneKind)) return base;
  const discount = Number.isFinite(terms.buyDiscount) ? terms.buyDiscount : 0;
  if (discount <= 0) return base;
  return { price: Math.max(0, Math.round(item.buyPrice * (1 - discount))), blanket: true, discount };
}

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
  else if (supplied?.state && !Object.prototype.hasOwnProperty.call(supplied, 'cash')) supplied = supplied.state;
  if (supplied && !isObject(supplied)) throw new TypeError('Economy.init expects a state object or a context with getState().');
  if (!supplied || !Object.prototype.hasOwnProperty.call(supplied, 'cash')) {
    options = isObject(target) && !Object.prototype.hasOwnProperty.call(target || {}, 'cash') ? target : options;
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
  lastSeal = HISTORY_GENESIS;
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
  lastSeal = HISTORY_GENESIS;
  return Economy;
}

function transact(transaction = {}) {
  if (transaction.tax !== undefined && !isObject(transaction.tax)) {
    return failure('invalid-tax', 'A transaction tax record must be an object.');
  }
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
  // U-039: the tax record (accrual / confiscation) rides the
  // entry it belongs to, cloned so the caller cannot rewrite
  // the book afterwards, and sealed via entryCore above.
  if (transaction.tax) entry.tax = clone(transaction.tax);
  entry.seal = sealEntry(lastSeal, entry);
  lastSeal = entry.seal;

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
  return transact({ cash: total, items: { [itemId]: -quantity }, reason: options.reason || 'sell', source: options.source, at: options.at, tax: options.tax });
}

// U-039: a tax notice is a ledger entry that moves nothing —
// the package's "a 'tax notice' appears in the v1-economy.js
// ledger" made literal. It carries the confiscation split
// (gross, confiscated, dealer-kept, owed before/after) in its
// sealed tax record, sits in the chain like any other entry,
// and is what Trust.taxNotices() reads back. Appending it
// directly (not via transact) is deliberate: buildPlan
// rightly refuses empty transactions, and a notice is not a
// transaction — it is the book speaking.
function recordTaxNotice(notice = {}) {
  if (!isObject(notice.tax)) return failure('invalid-notice', 'A tax notice needs a tax record object.');
  const generatedTime = clock();
  const at = Number.isFinite(notice.at) ? notice.at : (Number.isFinite(generatedTime) ? generatedTime : nextTransactionId);
  const entry = {
    id: nextTransactionId,
    at,
    reason: 'tax-notice',
    source: notice.source === undefined ? null : String(notice.source),
    cashDelta: 0,
    itemChanges: {},
    upgradeChanges: {},
    cashBefore: state.cash,
    cashAfter: state.cash,
    inventoryBefore: { ...state.inventory },
    inventoryAfter: { ...state.inventory },
    upgradesBefore: { ...state.upgrades },
    upgradesAfter: { ...state.upgrades },
    tax: { ...clone(notice.tax), kind: 'notice' },
  };
  entry.seal = sealEntry(lastSeal, entry);
  lastSeal = entry.seal;
  history.push(entry);
  nextTransactionId += 1;
  return success(entry);
}

// U-040: the logoff partition speaks in the book. A dug
// event is a ledger entry that moves nothing in the
// pool — the cash it describes was the character's
// purse, worked on by the dealt night (player.js
// sleepAndDug composes sleep.js's simulateNight over
// the time away) — and its sealed dug record carries
// the partition's figures: for a dig, the digger,
// route, hour, exposure and haul with the purse
// before/after; for the sweep, what moved into the
// account's safe-cash vault and the vault after. This
// is the package's "bloodstains log the event in the
// transactions array", kept hash-sealed: tamper with a
// figure and verifyHistory names the entry. Like the
// tax notice, it appends directly — a log line is not
// a transaction, and buildPlan rightly refuses empty
// ones.
function recordDugEvent(event = {}) {
  if (!isObject(event.dug)) return failure('invalid-dug-event', 'A dug event needs a dug record object.');
  const kind = event.dug.kind === 'sweep' ? 'sweep' : 'dig';
  const generatedTime = clock();
  const at = Number.isFinite(event.at) ? event.at : (Number.isFinite(generatedTime) ? generatedTime : nextTransactionId);
  const entry = {
    id: nextTransactionId,
    at,
    reason: kind === 'sweep' ? 'safe-cash' : 'dug',
    source: event.source === undefined ? null : String(event.source),
    cashDelta: 0,
    itemChanges: {},
    upgradeChanges: {},
    cashBefore: state.cash,
    cashAfter: state.cash,
    inventoryBefore: { ...state.inventory },
    inventoryAfter: { ...state.inventory },
    upgradesBefore: { ...state.upgrades },
    upgradesAfter: { ...state.upgrades },
    dug: { ...clone(event.dug), kind },
  };
  entry.seal = sealEntry(lastSeal, entry);
  lastSeal = entry.seal;
  history.push(entry);
  nextTransactionId += 1;
  return success(entry);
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
  // A snapshot written before a catalog addition restores with
  // the newer goods at zero rather than undefined (U-036 added
  // green_label / black_market to the catalog).
  for (const item of ITEM_CATALOG) {
    if (inventory[item.id] === undefined) inventory[item.id] = 0;
  }
  const upgrades = { ...saved.upgrades };
  state.cash = saved.cash;
  replaceContents(state.inventory, inventory);
  replaceContents(state.upgrades, upgrades);
  history = restoredHistory;
  nextTransactionId = saved.nextTransactionId;
  // The seal chain resumes from the restored head (GENESIS when
  // the restored book is empty); verifyHistory() judges the
  // restored entries themselves.
  lastSeal = restoredHistory.length && typeof restoredHistory[restoredHistory.length - 1].seal === 'string'
    ? restoredHistory[restoredHistory.length - 1].seal
    : HISTORY_GENESIS;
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
  recordTaxNotice,
  recordDugEvent,
  purchaseUpgrade,
  buyUpgrade: purchaseUpgrade,
  changeCash,
  addItem,
  grantItem: addItem,
  removeItem,
  getHistory,
  verifyHistory: (entries) => verifyHistory(entries === undefined ? history : entries),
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
