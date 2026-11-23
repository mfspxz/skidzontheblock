// systems/dealing.js — THE DEALING VERB + CRIME CORE
// (closure wave, closing GAP-AUDIT-ECONOMY §1/§3/§5).
//
// The pitch's core verb, built under docs/CHANCE-DOCTRINE.md:
//
//   - A bag is DEALT content, never a roll at reveal. dealBag
//     draws its purity card from a finite bag whose composition
//     is public data (DEALING_DIALS.purityBags), its weight
//     from dealt factors. Same seed + product + amount → the
//     same bag, every run.
//   - THE BAG CHECK is physical and shown true: inspectBag
//     reports the bag's TRUE weight in grams, the nominal
//     weight, the delta, and the tells the dealt content
//     carries (parmesan smells like parmesan; a fentanyl cut
//     carries a chemical sheen). The player reads the check
//     and decides trust or walk BEFORE committing. The
//     hot-shot rule is enforced at deal time: the fentanyl
//     card exists only in the down and rock bags — never in
//     side (and never in weed, the luxury good).
//   - The jam dealing engine (systems/economy.js) finally gets
//     the bagChecker its serveNext() always required:
//     createBagChecker settles a handoff from a held bag's
//     dealt content. Parmesan is detected at handoff (the
//     smell is physical, not a roll) → the sale fails and the
//     BURN fires through trust.js to its governor transition
//     (−30 DEALERS / −10 rep, permanent burn-note) — the
//     burn's first real caller.
//   - Sales settle in the v1-economy pool + the governor's
//     books: cash-handled (cents) and the 'dealing' faction
//     action (DEALERS +10 / LAW −10) fire per sale, priced by
//     the faction price bands, gated on the governor fold's
//     tier (Factions.checkGate 'job:dealing' — T2), never a
//     local flag. Street-tax accrual (U-039) seals into the
//     sale entry when the caller names taxed ground.
//   - SUPPLY: dealer asks (npc.js askItem/askPrice) are
//     consumed — inspect the dealt bag, then commit or walk;
//     stall-bought catalog goods convert to dealt bags;
//     Eli and Tina sell from their dealt stock ledgers
//     (npc.js vendor folds) against a purchase book kept
//     here, so a dealt stock can never be oversold.
//   - HEAT: every act returns its exposure (trust.js
//     exposureFor — dealt/exposure algebra, no rolls) for
//     the host to add to its suspicion, and the governor
//     side already leans through the LAW meter.
//   - THE DIG VERB: planDig reads a sleeper's risk off the
//     dealt night (sleep.js) before the player commits;
//     resolveDig runs the same accumulation and, if the
//     player is not spotted, digs the sleeper through
//     stain.js digSleeper — the mirror of what the night
//     does to the player.
//
// Holdings are bags + registry goods, kept in a sealed
// ledger (the estate's FNV-1a chain idiom): product the
// player holds, carries, and can lose — loseBag/loseGoods
// are the takers' hooks (digs, confiscation).

import { CONFIG } from '../config.js';
import { Factions } from './factions.js';
import { Trust } from './trust.js';
import { ITEMS } from '../v1-economy.js';
import { digSleeper } from '../stain.js';
import {
  SLEEP_DIALS, physicsForTier, spotVisibility, routeById, routePosition,
} from '../sleep.js';

// ---------------------------------------------------------------- dials

export const DEALING_DIALS = {
  // Nominal weight of one dealt bag, per product. The scale
  // shows true grams against this number (doctrine rule 4).
  gramsPerBag: { side: 100, down: 100, rock: 100, weed: 100 },
  weightToleranceGrams: 5,
  // The purity bags, dealt without replacement per bag: one
  // card per draw, composition public. THE HOT-SHOT RULE:
  // 'fentanyl-cut' is a card in the down and rock bags ONLY.
  // Side's bag has no fentanyl card; weed's neither.
  purityBags: {
    side: ['clean', 'clean', 'clean', 'clean', 'clean', 'parmesan'],
    down: ['clean', 'clean', 'clean', 'clean', 'parmesan', 'fentanyl-cut'],
    rock: ['clean', 'clean', 'clean', 'clean', 'parmesan', 'fentanyl-cut'],
    weed: ['clean', 'clean', 'clean', 'clean', 'clean', 'parmesan'],
  },
  // Dealt weight factors by purity: a clean bag weighs true
  // (± the dealt jitter), a parmesan bag weighs light (it is
  // mostly cheese), a fentanyl cut weighs true — its danger
  // was never the weight.
  cleanWeightFactors: [0.98, 1.0, 1.02],
  parmesanWeightFactors: [0.8, 0.85, 0.9],
  fentanylWeightFactors: [1.0],
  // A hot shot sold and served moves the LAW meter by this
  // (a governor faction-adjust, receipted, source 'hot-shot').
  hotShotLawDelta: -5,
  // Vendor prices for registry-only goods that carry no
  // price in their vendor record (Tina's syringes — ruling
  // (c) keeps them out of the player catalog; the price is
  // a dial here, not a buried constant).
  vendorPrices: { syringes: 4 },
  // Minutes of work at a sleeper's spot once the barrier is
  // paid (the dig verb's exposure window).
  digWorkMin: 20,
  // Catalog good → the product its dealt bag carries.
  // black_market is dealt between down and rock by the seed
  // (null = dealt draw); green_label is the benchmark bag.
  // weed is the luxury: the catalog item IS the product
  // (dlg-116 — the tribes do not move luxuries; the blanket
  // stocks it at the catalog price, merch-block.json), so a
  // held unit converts to a dealt weed bag, identity-mapped.
  catalogProducts: { green_label: 'side', black_market: null, weed: 'weed' },
  dealtPair: ['down', 'rock'],
};

export const DEALING_PRODUCTS = Object.freeze(['side', 'down', 'rock', 'weed']);

const PRICE_DOLLARS = {
  side: CONFIG.ECONOMY.sidePrice,
  down: CONFIG.ECONOMY.downPrice,
  rock: CONFIG.ECONOMY.rockPrice,
  weed: CONFIG.ECONOMY.weedPrice,
};

// ---------------------------------------------------------------- seeded rng

function hashSeed(seed) {
  const text = String(seed);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function createDealingRng(seed = 0) {
  let a = hashSeed(seed) || 0x9e3779b9;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.min(arr.length - 1, Math.floor(rng() * arr.length))];
}

// ---------------------------------------------------------------- the bag

// Deal one bag. Pure in (seed, product, amount): the purity
// card, the weight factor, and the tells all derive from the
// seed stream in a fixed order.
export function dealBag(seed, product, amount = 1, dials = DEALING_DIALS) {
  if (!DEALING_PRODUCTS.includes(product)) return null;
  const qty = Number.isSafeInteger(amount) && amount > 0 ? amount : 1;
  const rng = createDealingRng(`bag:${seed}:${product}:${qty}`);
  const cards = dials.purityBags[product] || dials.purityBags.side;
  const purity = pick(rng, cards);
  const factors = purity === 'parmesan'
    ? dials.parmesanWeightFactors
    : purity === 'fentanyl-cut'
      ? dials.fentanylWeightFactors
      : dials.cleanWeightFactors;
  const factor = pick(rng, factors);
  const nominalGrams = dials.gramsPerBag[product] * qty;
  const trueGrams = Math.round(nominalGrams * factor);
  const tells = [];
  if (purity === 'parmesan') {
    tells.push({ kind: 'smell', text: 'smells of parmesan — cheese rind and dust, not product' });
    tells.push({ kind: 'texture', text: 'crumbles like grated cheese under a thumbnail' });
  }
  if (purity === 'fentanyl-cut') {
    tells.push({ kind: 'sheen', text: 'a chemical blue sheen on the crystals — cut, and cut hot' });
  }
  if (trueGrams < nominalGrams - dials.weightToleranceGrams) {
    tells.push({ kind: 'weight', text: `light: ${nominalGrams - trueGrams}g under nominal on the scale` });
  }
  return {
    product, amount: qty, purity, nominalGrams, trueGrams, tells,
    // The hot-shot rule, as data on the bag: risk exists only
    // where the deal could put it — down and rock.
    hotShotRisk: purity === 'fentanyl-cut' && (product === 'down' || product === 'rock'),
    seed: String(seed),
  };
}

// THE BAG CHECK. Everything here is composed from the bag's
// dealt physical content and shown true: the scale reads the
// true grams, the tells are the bag's own, and the read names
// what the tells prove. The player decides trust or walk
// from this — the check itself never decides for them.
export function inspectBag(bag, dials = DEALING_DIALS) {
  if (!bag) return null;
  const weightDeltaGrams = bag.trueGrams - bag.nominalGrams;
  const because = [
    `scale: ${bag.trueGrams}g against ${bag.nominalGrams}g nominal for ${bag.amount} × ${bag.product} (delta ${weightDeltaGrams}g, tolerance ±${dials.weightToleranceGrams}g)`,
  ];
  for (const tell of bag.tells) because.push(`tell (${tell.kind}): ${tell.text}`);
  let purityRead = 'clean-read';
  if (bag.tells.some((t) => t.kind === 'smell')) purityRead = 'fake-parmesan';
  else if (bag.tells.some((t) => t.kind === 'sheen')) purityRead = 'fentanyl-risk';
  else if (Math.abs(weightDeltaGrams) > dials.weightToleranceGrams) purityRead = 'weight-off — contents unverified';
  if (purityRead === 'clean-read') because.push('no tell reads: weight true, no smell, no sheen — the check says clean');
  if (bag.hotShotRisk) {
    because.push(`HOT-SHOT RISK: this is ${bag.product} — a fentanyl cut here can kill; on side this card is never dealt`);
  }
  return {
    product: bag.product, amount: bag.amount,
    trueGrams: bag.trueGrams, nominalGrams: bag.nominalGrams, weightDeltaGrams,
    tells: bag.tells.map((t) => ({ ...t })),
    purityRead, hotShotRisk: bag.hotShotRisk,
    because,
  };
}

// The bagChecker the jam engine's serveNext() always
// required. It settles the handoff from the held bag's dealt
// content and records its verdict on `verdict` for the
// caller (the engine's events carry served/wrong-bag/
// missed-bag; the verdict carries WHY):
//   wrong product → clean settle, engine calls it wrong-bag
//   parmesan      → detected at handoff (the smell is
//                   physical): not clean, verdict names it
//   fentanyl-cut  → served, verdict flags the hot shot
//   clean         → served
export function createBagChecker(bag, verdict = {}) {
  return (settle, handoff) => {
    if (!bag) {
      verdict.kind = 'no-bag';
      settle({ clean: false, fill: 0, verdict });
      return;
    }
    if (bag.product !== handoff.expected) {
      verdict.kind = 'wrong-product';
      verdict.expected = handoff.expected;
      verdict.held = bag.product;
      settle({ clean: true, fill: 0, verdict });
      return;
    }
    if (bag.purity === 'parmesan') {
      verdict.kind = 'detected-fake';
      verdict.tell = 'parmesan smell — the buyer reads it at handoff, every time';
      settle({ clean: false, fill: 0, verdict });
      return;
    }
    verdict.kind = bag.purity === 'fentanyl-cut' ? 'hot-shot' : 'clean';
    verdict.hotShot = bag.purity === 'fentanyl-cut';
    settle({
      clean: true,
      fill: Math.min(1, bag.amount / Math.max(1, handoff.amount || 1)),
      verdict, hotShot: verdict.hotShot,
    });
  };
}

// ---------------------------------------------------------------- ledger

const LEDGER_GENESIS = 'GENESIS';

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
}

function sealText(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// ---------------------------------------------------------------- dealing

const NO_INPUT = { isPressed: () => false };

export function createDealing({ governor = null, economy = null, jamEconomy = null, streetTax = null, dials = DEALING_DIALS } = {}) {
  const holdings = { bags: [], goods: {} };
  const purchases = [];
  const ledger = [];
  let head = LEDGER_GENESIS;
  let bagSeq = 0;
  let seq = 0;

  function record(kind, data) {
    seq += 1;
    const entry = { seq, kind, data: clone(data) };
    entry.seal = sealText(`${head}:${canonical({ seq, kind, data: entry.data })}`);
    head = entry.seal;
    ledger.push(entry);
    return clone(entry);
  }

  function verifyLedger() {
    let prev = LEDGER_GENESIS;
    for (const entry of ledger) {
      if (sealText(`${prev}:${canonical({ seq: entry.seq, kind: entry.kind, data: entry.data })}`) !== entry.seal) {
        return { ok: false, code: 'seal-mismatch', failSeq: entry.seq };
      }
      prev = entry.seal;
    }
    return { ok: true, checked: ledger.length, head: prev };
  }

  function holdBag(bag, source) {
    bagSeq += 1;
    const held = { ...clone(bag), id: `bag-${bagSeq}` };
    holdings.bags.push(held);
    record('bag-held', { bagId: held.id, product: held.product, amount: held.amount, purity: held.purity, source });
    return clone(held);
  }

  function dropBag(bagId) {
    const index = holdings.bags.findIndex((b) => b.id === bagId);
    if (index < 0) return null;
    return holdings.bags.splice(index, 1)[0];
  }

  // Deal a bag straight into holdings (found product, a
  // connection's front, a dig's haul — the supply paths that
  // are not purchases). The bag is the same dealt content a
  // purchase would carry; the source is named in the ledger.
  function holdDealtBag(seed, product, amount = 1, source = 'dealt') {
    const bag = dealBag(seed, product, amount, dials);
    if (!bag) return { ok: false, code: 'unknown-product' };
    const held = holdBag(bag, source);
    return { ok: true, bag: held, check: inspectBag(held, dials) };
  }

  // --- supply: the dealer ask, consumed ----------------------
  // Inspect first: the bag is dealt from the seed and checked
  // BEFORE any money moves. Commit re-deals the same seed →
  // the same bag the player just read. Walk = no trace.
  function dealerProductFor(itemId, seed) {
    const mapped = dials.catalogProducts[itemId];
    if (mapped) return mapped;
    const rng = createDealingRng(`pair:${seed}:${itemId}`);
    return pick(rng, dials.dealtPair);
  }

  function inspectDealerOffer(npc, seed) {
    if (!npc || !npc.askItem || !Number.isFinite(npc.askPrice)) {
      return { ok: false, code: 'no-ask', message: 'This dealer carries no ask to inspect.' };
    }
    const product = dealerProductFor(npc.askItem, seed);
    const bag = dealBag(seed, product, 1, dials);
    return {
      ok: true, itemId: npc.askItem, price: npc.askPrice,
      bag, check: inspectBag(bag, dials),
      because: [
        `dealer ask: $${npc.askPrice} for ${npc.askItem} (catalog $${npc.askCatalog ?? npc.askPrice}${npc.askBlanket ? ', blanket terms' : ''})`,
        `the bag on offer is dealt ${product} — read the check before you commit`,
      ],
    };
  }

  function commitDealerBuy(npc, seed, { trust = false } = {}) {
    const offer = inspectDealerOffer(npc, seed);
    if (!offer.ok) return offer;
    if (!trust) {
      record('walked', { itemId: offer.itemId, price: offer.price, purityRead: offer.check.purityRead });
      return { ok: false, outcome: 'walked', code: 'walked', check: offer.check, bag: offer.bag };
    }
    if (!economy) return { ok: false, code: 'no-economy' };
    const purchase = economy.buy(offer.itemId, 1, {
      price: offer.price, reason: 'dealer-ask-buy', source: npc.id || npc.npcId || npc.name || 'dealer',
    });
    if (!purchase.ok) return { ok: false, code: purchase.code, purchase };
    const held = holdBag(offer.bag, `dealer:${npc.name || npc.npcId || 'unknown'}`);
    const heat = Trust.exposureFor('buying', {});
    record('dealer-buy', { bagId: held.id, itemId: offer.itemId, price: offer.price, purity: offer.bag.purity });
    return { ok: true, outcome: 'bought', bag: held, check: offer.check, purchase, heat };
  }

  // --- supply: stall-bought catalog goods become bags --------
  function bagFromCatalog(itemId, seed) {
    if (!economy) return { ok: false, code: 'no-economy' };
    if (!(itemId in dials.catalogProducts)) return { ok: false, code: 'not-product', message: `${itemId} is not a product good.` };
    const removed = economy.removeItem(itemId, 1, 'dealing-bag', 'dealing');
    if (!removed.ok) return { ok: false, code: removed.code, removed };
    const product = dealerProductFor(itemId, seed);
    const held = holdBag(dealBag(seed, product, 1, dials), `catalog:${itemId}`);
    return { ok: true, bag: held, check: inspectBag(held, dials) };
  }

  // --- supply: Eli + Tina sell from their dealt ledgers ------
  // vendorState is an npc.js vendor state (vendorStateAt /
  // dealVendorStates). Availability is the DEALT stock at
  // this minute minus what this purchase book has already
  // taken — the fold is pure, so the book is what makes a
  // sale stick. Catalog goods settle through economy.buy;
  // registry-only goods (snacks, syringes — ruling (c))
  // settle cash and land in holdings.goods, never in the
  // player catalog.
  function purchasedCount(identityId, itemId) {
    return purchases
      .filter((p) => p.identityId === identityId && p.itemId === itemId)
      .reduce((n, p) => n + p.qty, 0);
  }

  function buyFromVendor(vendorState, itemId, { qty = 1 } = {}) {
    const vendor = vendorState?.vendor;
    const identityId = vendorState?.identityId || vendorState?.id || null;
    if (!vendor || !identityId) return { ok: false, code: 'no-vendor', message: 'No vendor state to buy from.' };
    let dealtAvailable = null;
    let price = null;
    if (Array.isArray(vendor.goods)) {
      const good = vendor.goods.find((g) => g.itemId === itemId);
      if (good) { dealtAvailable = good.held; price = good.price; }
    }
    if (dealtAvailable === null && vendor.stock && (vendor.merch === itemId || itemId)) {
      // Tina's shape: one merch line, crate + held are hers.
      if (vendor.merch === itemId) {
        dealtAvailable = (vendor.stock.crate || 0) + (vendor.stock.held || 0);
        price = dials.vendorPrices[itemId];
      }
    }
    if (dealtAvailable === null) return { ok: false, code: 'not-stocked', message: `${identityId} does not stock ${itemId}.` };
    if (!Number.isFinite(price)) return { ok: false, code: 'no-price', message: `No price dial names ${itemId} for ${identityId}.` };
    const already = purchasedCount(identityId, itemId);
    const available = dealtAvailable - already;
    if (qty > available) {
      return { ok: false, code: 'sold-out', available, message: `${identityId} has ${available} ${itemId} left to sell.` };
    }
    if (!economy) return { ok: false, code: 'no-economy' };
    let settlement;
    if (ITEMS[itemId]) {
      settlement = economy.buy(itemId, qty, { price, reason: 'vendor-buy', source: `vendor:${identityId}` });
      if (!settlement.ok) return { ok: false, code: settlement.code, settlement };
    } else {
      settlement = economy.changeCash(-price * qty, 'vendor-buy', `vendor:${identityId}`);
      if (!settlement.ok) return { ok: false, code: settlement.code, settlement };
      holdings.goods[itemId] = (holdings.goods[itemId] || 0) + qty;
    }
    purchases.push({ identityId, itemId, qty, price });
    record('vendor-buy', { identityId, itemId, qty, price, dealtAvailable, already });
    return {
      ok: true, outcome: 'bought', itemId, qty, price,
      remaining: available - qty, settlement,
      because: [
        `${identityId}'s dealt stock held ${dealtAvailable} ${itemId}; this book had taken ${already}`,
        ITEMS[itemId] ? 'catalog good — settled in the economy book' : 'registry-only good — cash settled, the good rides in dealing holdings (ruling (c))',
      ],
    };
  }

  // --- the queue + the sale ----------------------------------
  function initJam(seed = 0, day = 1) {
    if (!jamEconomy) return { ok: false, code: 'no-jam-economy' };
    jamEconomy.init({ rng: createDealingRng(`jam:${seed}`), day, reset: true });
    return { ok: true, queue: jamEconomy.getQueue() };
  }

  function tick(dt, day) {
    if (!jamEconomy) return [];
    jamEconomy.update(dt, { input: NO_INPUT, player: { x: -1000000, y: -1000000 }, canServe: false, day });
    return jamEconomy.getQueue();
  }

  function queue() {
    return jamEconomy ? jamEconomy.getQueue() : [];
  }

  // Serve the first waiting buyer with a held bag. The whole
  // sale is receipted: the jam engine's event, the economy
  // book, the governor's cash-handled + 'dealing' action,
  // and — when the bag was a detected fake — the burn.
  function serveNext({ bagId = null, zoneId = null, lawLevel = null, minutes = 1 } = {}) {
    if (governor) {
      const gate = Factions.checkGate(governor, 'job:dealing');
      if (!gate.open) return { ok: false, code: 'dealing-gated', gate };
    }
    if (!jamEconomy) return { ok: false, code: 'no-jam-economy' };
    const bag = bagId ? holdings.bags.find((b) => b.id === bagId) : holdings.bags[0];
    if (!bag) return { ok: false, code: 'no-bag-held', message: 'No dealt bag in holdings to serve with.' };
    const verdict = {};
    const res = jamEconomy.serveNext({ bagChecker: createBagChecker(bag, verdict), product: bag.product });
    if (!res.ok) return { ok: false, code: res.reason, verdict };
    const events = jamEconomy.consumeEvents();
    const terminal = events.find((e) => ['served', 'wrong-bag', 'missed-bag'].includes(e.type));
    const heatCtx = { lawLevel, minutes };
    if (terminal?.type === 'served') {
      dropBag(bag.id);
      const multiplier = governor ? Factions.priceMultiplier(governor) : 1;
      const dollars = Math.max(1, Math.round((PRICE_DOLLARS[bag.product] || 0) * multiplier));
      const tax = zoneId && streetTax ? Trust.accrualFor(streetTax, { zoneId, gross: dollars }) : null;
      let settlement = null;
      if (economy) {
        settlement = tax
          ? economy.transact({ cash: dollars, reason: 'dealing-sale', source: `buyer:${terminal.order.buyerId}`, tax })
          : economy.changeCash(dollars, 'dealing-sale', `buyer:${terminal.order.buyerId}`);
      }
      let cashHandled = null;
      let action = null;
      if (governor) {
        cashHandled = governor.propose({ type: 'cash-handled', amount: dollars * 100, source: 'dealing' });
        action = Factions.perform(governor, 'dealing');
      }
      const heat = Trust.exposureFor('dealing', heatCtx);
      let hotShot = null;
      if (verdict.hotShot) {
        hotShot = governor
          ? Factions.adjust(governor, 'LAW', dials.hotShotLawDelta, 'hot-shot')
          : null;
        heat.because.push(`hot shot served (${bag.product}, fentanyl-cut): LAW ${dials.hotShotLawDelta} by governor adjust, receipted`);
      }
      record('sale', {
        bagId: bag.id, product: bag.product, purity: bag.purity, dollars,
        buyerId: terminal.order.buyerId, tax, hotShot: Boolean(verdict.hotShot),
      });
      return {
        ok: true, outcome: 'served', bag: clone(bag), dollars, multiplier,
        settlement, cashHandled, action, hotShot, heat, events,
        totals: governor ? governor.totals() : null,
      };
    }
    if (terminal?.type === 'missed-bag' && verdict.kind === 'detected-fake') {
      dropBag(bag.id);
      const burn = governor ? Trust.burn(governor, 'DEALERS') : null;
      const heat = Trust.exposureFor('dealing', heatCtx);
      record('burn', { bagId: bag.id, product: bag.product, purity: bag.purity, buyerId: terminal.order.buyerId });
      return {
        ok: true, outcome: 'burned', bag: clone(bag), burn, heat, events,
        because: [
          'the buyer read the parmesan smell at handoff — the fake was detected, not rolled',
          'the burn fires: DEALERS −30, rep −10, and the account remembers (trust.js → governor)',
        ],
        totals: governor ? governor.totals() : null,
      };
    }
    // wrong-bag (or an undetected miss): the bag comes back.
    record('no-sale', { bagId: bag.id, product: bag.product, verdict: verdict.kind || terminal?.type || 'none' });
    return { ok: false, outcome: terminal?.type || 'no-sale', verdict, events };
  }

  // --- the dig verb -------------------------------------------
  // The mirror of simulateNight: the PLAYER works a sleeper's
  // spot on a dealt night. planDig runs the exposure
  // accumulation and returns the risk read; resolveDig runs
  // the SAME computation (plan numbers == resolve numbers)
  // and only then acts. Detection is accumulated exposure
  // from the night's own roster + sweep crossing the same
  // threshold sleep.js uses — no roll anywhere.
  function computeDigExposure({ night, spot, hour = 0, workMin = null }) {
    const dialsSleep = SLEEP_DIALS;
    const physics = { ...physicsForTier(spot.tier, dialsSleep), ...(spot.physics || {}) };
    const visibility = spotVisibility(physics, night.weather);
    const work = Number.isFinite(workMin) ? workMin : dials.digWorkMin;
    const dtH = 1 / dialsSleep.ticksPerHour;
    const startMin = Math.floor(hour * 60);
    const ticks = Math.max(1, Math.round((work / 60) * dialsSleep.ticksPerHour));
    const because = [
      `spot ${spot.tier}: barrier ${physics.barrierMin} min paid before work begins (no detection counts against it — the sleep.js rule)`,
      `visibility ${visibility.toFixed(2)} under ${night.weather.id} (perception ×${night.weather.perceptionMult})`,
    ];
    let exposure = 0;
    const contributors = [];
    const states = (night.roster || []).map((entry) => ({ entry, route: routeById(entry.routeId), travelH: 0 }));
    for (let tick = 0; tick < ticks; tick += 1) {
      const elapsedH = (startMin + tick * dtH * 60) / 60;
      const hourNow = Math.floor(elapsedH);
      for (const st of states) {
        const e = st.entry;
        if (elapsedH < e.windowStart || elapsedH > e.windowEnd) continue;
        const pos = routePosition(st.route, e.speedPxPerHour * st.travelH);
        st.travelH += dtH;
        if (Math.hypot(pos.x - spot.x, pos.y - spot.y) > e.searchRadiusPx) continue;
        const rate = dialsSleep.detectionPerHour * e.perception * visibility * (night.weather ? night.weather.perceptionMult : 1);
        exposure = Math.min(dialsSleep.detectionThreshold, exposure + rate * dtH);
        if (!contributors.includes(e.diggerId)) contributors.push(e.diggerId);
      }
      if (night.sweep && hourNow === night.sweep.hour) {
        const route = routeById(night.sweep.routeId);
        if (route) {
          // The sweep enters at its dealt start offset —
          // the same card sleep.js simulates (Wave-3).
          const pos = routePosition(route, (night.sweep.startPx || 0) + dialsSleep.sweepSpeedPxPerHour * (elapsedH - hourNow));
          if (Math.hypot(pos.x - spot.x, pos.y - spot.y) <= dialsSleep.sweepRadiusPx) {
            exposure = Math.min(
              dialsSleep.detectionThreshold,
              exposure + dialsSleep.sweepDetectionPerHour * visibility * dtH,
            );
            if (!contributors.includes('city-sweep')) contributors.push('city-sweep');
          }
        }
      }
    }
    if (contributors.length) {
      because.push(`exposure accumulated from: ${contributors.join(', ')} — routes crossing the spot during the ${work} min of work`);
    } else {
      because.push('no dealt route crosses the spot during the work window — exposure stays 0');
    }
    return {
      exposure, threshold: dialsSleep.detectionThreshold,
      spotted: exposure >= dialsSleep.detectionThreshold,
      barrierMin: physics.barrierMin, visibility, contributors, because,
    };
  }

  function planDig(input) {
    const read = computeDigExposure(input);
    return {
      ...read,
      riskRead: read.spotted
        ? `SPOTTED at this hour: exposure ${read.exposure.toFixed(2)} crosses ${read.threshold} — pick another hour, another spot, or walk`
        : `workable: exposure ${read.exposure.toFixed(2)} of ${read.threshold} over the dig — the read is the resolve's own math, shown before you commit`,
    };
  }

  function resolveDig({ night, spot, hour = 0, workMin = null, sleeperAccount, sleeper, rng = null }) {
    const read = computeDigExposure({ night, spot, hour, workMin });
    if (read.spotted) {
      const heat = Trust.exposureFor('digging', { minutes: workMin || dials.digWorkMin });
      record('dig-spotted', { spotId: spot.id || null, hour, exposure: read.exposure, contributors: read.contributors });
      return { ok: false, outcome: 'spotted', ...read, heat };
    }
    if (!sleeperAccount || !sleeper) return { ok: false, code: 'no-sleeper', ...read };
    const dig = digSleeper(sleeperAccount, sleeper, {
      rng: rng || createDealingRng(`dig:${night.seed}:${spot.id || spot.tier}:${hour}`),
      diggerId: 'player',
      at: hour,
    });
    let settlement = null;
    if (economy && dig.stolen > 0) {
      settlement = economy.changeCash(dig.stolen, 'dig', `sleeper:${sleeper.name || 'unknown'}`);
    }
    const heat = Trust.exposureFor('digging', { minutes: workMin || dials.digWorkMin, concealed: true });
    record('dig', { spotId: spot.id || null, hour, stolen: dig.stolen, exposure: read.exposure });
    return { ok: true, outcome: 'dug', stolen: dig.stolen, fraction: dig.fraction, dreamStain: dig.dreamStain, settlement, heat, ...read };
  }

  // --- takers' hooks -------------------------------------------
  function loseBag(bagId, cause) {
    const bag = dropBag(bagId);
    if (!bag) return { ok: false, code: 'no-bag-held' };
    record('bag-lost', { bagId, cause, product: bag.product, purity: bag.purity });
    return { ok: true, bag, cause };
  }

  function loseGoods(itemId, qty = 1, cause) {
    const held = holdings.goods[itemId] || 0;
    if (held < qty) return { ok: false, code: 'not-held', held };
    holdings.goods[itemId] = held - qty;
    if (holdings.goods[itemId] === 0) delete holdings.goods[itemId];
    record('goods-lost', { itemId, qty, cause });
    return { ok: true, itemId, qty, cause };
  }

  return {
    dials,
    dealBag: (seed, product, amount) => dealBag(seed, product, amount, dials),
    inspectBag: (bag) => inspectBag(bag, dials),
    holdDealtBag,
    inspectDealerOffer, commitDealerBuy, bagFromCatalog, buyFromVendor,
    initJam, tick, queue, serveNext,
    planDig, resolveDig,
    loseBag, loseGoods,
    getHoldings: () => clone(holdings),
    getPurchases: () => clone(purchases),
    getLedger: () => clone(ledger),
    verifyLedger,
  };
}

export default createDealing;
