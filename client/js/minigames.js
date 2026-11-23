// minigames.js — U-029 ZONE ENCOUNTERS: the encounter runner.
//
// This file was chartered for the core bag-check minigame.
// U-029 makes it the encounter runner, and the bag-check
// lives where it always belonged: inside the dealer
// negotiation, where you inspect what's on offer before
// money moves. Every encounter on the block runs through
// here.
//
// Closure wave: the REAL bag check now exists —
// systems/dealing.js deals the bag (purity card, true
// weight, tells), inspects it, and settles sales through
// it. This runner's negotiation keeps its phone quote (the
// label below is the jam name for it, kept), and gains the
// supply path the audit found missing: a dealer's dealt
// ask (npc.js askItem/askPrice) is consumable here via
// ctx.buyProduct — the player BUYS the product good at the
// ask, through the economy book. Dealing.js's offer flow
// (inspect the dealt bag, then trust or walk) is the
// check-first surface on top of the same ask.
//
// An encounter is not rolled (CHANCE-DOCTRINE: chance is
// input, never output). Interacting with a zone-spawned NPC
// (U-028's dealt cast) triggers the encounter THAT NPC's
// cast row deals: buy from a vendor, talk to outreach,
// negotiate with a dealer. The type comes from the cast
// row, so a wrong-zone encounter is unreachable by
// construction — there is no dealer standing on the Native
// Block, so there is no negotiation to trigger there. The
// outcome is then composed from live state — the governor's
// faction meters and tier, the Vancouver hour, the player's
// cash — and every outcome carries its `because`: the named
// inputs that produced it, in the U-028 trace style.
//
// Resolution goes through the existing surfaces, never
// around them: talk serves lines from npc-exchange.js
// (U-015, state-selected, token-accounted); buys execute
// through v1-economy.js's Economy.buy; the dealer's price
// is the catalog price read through the WO-006 dealer price
// bands (Factions.priceMultiplier — the bands are the
// honest, already-shipped surface for this).
//
// Gates: G1 offline/single-player. G2 no polling — interact()
// is called on player events. G3 every number is a dial in
// ENCOUNTER_DIALS (prices themselves are catalog/band truth,
// shown true). G4 manual section drafted in
// receipts/U-029-laneC.md.

import { ITEMS, Economy as V1Economy } from './v1-economy.js';
import { Factions } from './systems/factions.js';
import { zoneById } from './v1-corners.js';

// ---------------------------------------------------------------- dials

export const ENCOUNTER_DIALS = {
  // What a vendor in each zone kind sells, in preference
  // order — item ids from the v1-economy catalog. The buy
  // takes the first ware the player's cash covers; the
  // because names every ware considered and its true price.
  waresByKind: {
    'merch-blanket': ['soup', 'coffee', 'collectible', 'spray_can'],
    'native-block': ['soup', 'coffee'],
    'nw-corner': ['coffee', 'soup', 'collectible'],
  },
  defaultWares: ['soup', 'coffee'],
  // The dealer negotiation moves one catalog item; its price
  // is the catalog buy price read through the dealer price
  // bands for the current DEALERS meter.
  dealItem: 'phone',
};

// Encounter kind by dealt cast type (U-028's table). A type
// with no entry holds no encounter: street population is
// population, not a scene. Typing is the whole law — an
// encounter kind can only fire where a cast row of its type
// can stand.
const ENCOUNTER_BY_TYPE = {
  vendor: 'buy',
  dealer: 'negotiate',
  outreach: 'talk',
  security: 'talk',
  law: 'talk',
};

export function encounterKindFor(npc) {
  if (!npc || !npc.type) return null;
  return ENCOUNTER_BY_TYPE[npc.type] || null;
}

// ------------------------------------------------------------- runner

export function createEncounterRunner(options = {}) {
  const governor = options.governor || null;
  const exchange = options.exchange || null;
  const economy = options.economy || V1Economy;
  const dials = {
    ...ENCOUNTER_DIALS,
    ...(options.dials || {}),
    waresByKind: { ...ENCOUNTER_DIALS.waresByKind, ...((options.dials || {}).waresByKind || {}) },
  };
  const ledger = [];
  let seq = 0;

  function record(entry) {
    seq += 1;
    const full = { seq, ...entry };
    ledger.push(full);
    return full;
  }

  // Interact with one spawned NPC body (the U-028 spawner's
  // active entries: { type, faction, name, npcId, named,
  // zoneId, because }). ctx: { hour, take } — take closes a
  // negotiated deal instead of only quoting it.
  function interact(npc, ctx = {}) {
    const hour = ctx.hour !== undefined ? ctx.hour : 12;
    const zone = ctx.zone
      || (npc && npc.zoneId ? zoneById(npc.zoneId) : null)
      || (npc && npc.zone ? npc.zone : null);
    const totals = governor ? governor.totals() : null;
    const base = {
      npcType: npc ? npc.type : null,
      npcName: npc ? npc.name : null,
      npcId: npc ? npc.npcId : null,
      zoneId: zone ? zone.id : (npc ? npc.zoneId || null : null),
      zoneKind: zone ? zone.kind : null,
      hour,
      tier: totals ? totals.tier : null,
      meters: totals ? totals.meters : null,
    };
    const spawnTrace = npc && npc.because ? [...npc.because] : [];
    const kind = encounterKindFor(npc);

    if (!kind) {
      const because = [
        ...spawnTrace,
        `${base.npcType || 'unknown'} holds no encounter — street population, not a scene`,
      ];
      const entry = record({ ...base, kind: 'none', outcome: 'no-encounter' });
      return { ...entry, because };
    }

    if (kind === 'buy') return buyEncounter(npc, { ...base, kind, spawnTrace });
    if (kind === 'talk') return talkEncounter(npc, { ...base, kind, spawnTrace, hour });
    return negotiateEncounter(npc, {
      ...base, kind, spawnTrace, hour,
      take: ctx.take === true, buyProduct: ctx.buyProduct === true,
    });
  }

  function buyEncounter(npc, ctx) {
    const wares = dials.waresByKind[ctx.zoneKind] || dials.defaultWares;
    const cash = economy.cash;
    const because = [
      ...ctx.spawnTrace,
      `vendor in ${ctx.zoneKind || 'open street'} offers: ${wares.map((id) => `${id} $${ITEMS[id].buyPrice}`).join(', ')}`,
      `player cash $${cash}`,
    ];
    const itemId = wares.find((id) => ITEMS[id] && ITEMS[id].buyPrice !== null && ITEMS[id].buyPrice <= cash);
    if (!itemId) {
      because.push('no ware priced within the player\'s cash → no sale');
      const entry = record({ ...ctx, outcome: 'no-sale', itemId: null, price: null });
      return { ...entry, because, purchase: null };
    }
    const price = ITEMS[itemId].buyPrice;
    because.push(`first ware within cash: ${itemId} at its true catalog price $${price}`);
    const purchase = economy.buy(itemId, 1, {
      price, reason: 'zone-encounter-buy', source: npc.id || npc.npcId || npc.name,
    });
    if (!purchase.ok) because.push(`economy refused the buy: ${purchase.code}`);
    const entry = record({ ...ctx, outcome: purchase.ok ? 'bought' : 'buy-failed', itemId, price });
    return { ...entry, because, purchase };
  }

  function talkEncounter(npc, ctx) {
    const because = [...ctx.spawnTrace];
    if (!npc.npcId) {
      because.push('unnamed street body — no roster line to serve (npc-exchange names its cast)');
      const entry = record({ ...ctx, outcome: 'unnamed', lineId: null });
      return { ...entry, because, line: null };
    }
    if (!exchange) {
      because.push('no exchange surface wired — the runner was built without one');
      const entry = record({ ...ctx, outcome: 'no-exchange', lineId: null });
      return { ...entry, because, line: null };
    }
    because.push(`talk resolves through npc-exchange: ${npc.name} serves an offer line for the current state`);
    const line = exchange.serve(npc.npcId, { kind: 'offer', hour: ctx.hour });
    if (line) because.push(...line.reasons.map((r) => `line ${line.lineId || 'fallback'}: ${r}`));
    const entry = record({ ...ctx, outcome: line ? 'talked' : 'no-line', lineId: line ? line.lineId : null });
    return { ...entry, because, line };
  }

  function negotiateEncounter(npc, ctx) {
    const because = [...ctx.spawnTrace];
    // Supply (closure wave): the dealer's dealt ask is a
    // product offer, consumable at the ask price through
    // the economy book. Without an ask on the body there is
    // nothing to buy — named, not fallen through silently.
    if (ctx.buyProduct) {
      if (!npc.askItem || !Number.isFinite(npc.askPrice)) {
        because.push('buy-product asked, but this dealer carries no ask (npc.js deals the ask per zone) → no product sale');
        const entry = record({ ...ctx, outcome: 'no-ask', itemId: null, price: null });
        return { ...entry, because, line: null, purchase: null };
      }
      const askItem = ITEMS[npc.askItem];
      because.push(
        `dealer ask: ${npc.askItem} (${askItem ? askItem.name : npc.askItem}) at $${npc.askPrice}`
        + `${npc.askBlanket ? ` — blanket terms off the $${npc.askCatalog} catalog` : ` — the catalog ask $${npc.askCatalog}`}`,
      );
      const purchase = economy.buy(npc.askItem, 1, {
        price: npc.askPrice, reason: 'dealer-ask-buy', source: npc.id || npc.npcId || npc.name,
      });
      if (!purchase.ok) because.push(`economy refused the buy: ${purchase.code}`);
      const entry = record({
        ...ctx, outcome: purchase.ok ? 'product-bought' : 'product-buy-failed',
        itemId: npc.askItem, price: npc.askPrice, priceMultiplier: null,
      });
      return { ...entry, because, line: null, purchase };
    }
    const item = ITEMS[dials.dealItem];
    const multiplier = governor ? Factions.priceMultiplier(governor) : 1;
    const meter = ctx.meters ? ctx.meters.DEALERS : null;
    const price = Math.max(1, Math.round(item.buyPrice * multiplier));
    because.push(
      `the bag check: ${dials.dealItem} (${item.name}) — catalog $${item.buyPrice} `
      + `× dealer band ${multiplier} (DEALERS meter ${meter === null ? 'unread — no governor' : meter}) → $${price}, shown true`,
    );
    let line = null;
    if (npc.npcId && exchange) {
      line = exchange.serve(npc.npcId, { kind: 'offer', hour: ctx.hour });
      if (line) because.push(...line.reasons.map((r) => `dealer line ${line.lineId || 'fallback'}: ${r}`));
    } else {
      because.push('no roster line served — unnamed dealer or no exchange wired; the price still composes from the bands');
    }
    if (!ctx.take) {
      because.push('quote only — the player has not taken the deal');
      const entry = record({ ...ctx, outcome: 'quoted', itemId: dials.dealItem, price, priceMultiplier: multiplier });
      return { ...entry, because, line, purchase: null };
    }
    const purchase = economy.buy(dials.dealItem, 1, {
      price, reason: 'zone-encounter-deal', source: npc.id || npc.npcId || npc.name,
    });
    if (!purchase.ok) because.push(`economy refused the deal: ${purchase.code}`);
    const entry = record({
      ...ctx, outcome: purchase.ok ? 'deal-closed' : 'deal-failed',
      itemId: dials.dealItem, price, priceMultiplier: multiplier,
    });
    return { ...entry, because, line, purchase };
  }

  return { dials, ledger, interact, encounterKindFor };
}
