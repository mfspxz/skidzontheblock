// WO-201/WO-202 — the store catalog + entitlement fold,
// SHARED: the client store (systems/store.js) renders from
// this module and the backend ledger (backend/src/store.js)
// validates against it — one catalog, one fold, by
// construction (the WO-101 governor pattern).
//
// Currency of sale (spec 7.1): REAL MONEY buys ONLY
// cosmetics and convenience. Prices here are real-money
// cents (USD). Nothing in this catalog is purchasable with
// in-game cash, and nothing here touches survival or
// status — the NEVER LIST (spec 7.2) is data in this
// module and auditCatalog() is its acceptance test: a SKU
// outside 7.1, or granting a never-list field, fails the
// audit and therefore the release.
//
// Entitlements are a hash-chained ledger (proof-ledger
// pattern, RFC-001 C4): grant/revoke entries, sealed,
// folded — never a mutable owned-flag. Refunds revoke an
// entry; the earned world (governor chains) is a different
// ledger entirely and is never touched here (spec 7.4).
//
// WO-303 adds the third action: 'gift-out'. A gift is a
// ledger operation across two chains (gift first; trade
// windows are deferred to the O3 review): the giver's
// chain records gift-out for the ref they held, the
// receiver's chain records a grant with source 'gift'
// under a derived ref naming the giver (giftRefFor).
// The fold treats gift-out exactly like revoke — the
// item leaves the giver — and verifyGift re-proves the
// whole transfer from the two public chains alone.

function sealFor(text) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export const STORE_DIALS = {
  currency: 'USD',
  // Slot caps are dials (spec 7.1: "cap by dial"). The
  // locker base mirrors stain.js STAIN_DIALS.lockerSlots —
  // the WO-202 suite asserts they agree, so the two can
  // never silently drift.
  lockerBaseSlots: 4,
  lockerSlotsPerPurchase: 4,   // spec 7.1: +4 per purchase
  lockerBonusCap: 12,          // bonus slots, on top of base
  inventoryBaseSlots: 8,       // the carried-inventory base
  inventorySlotsPerPurchase: 2, // spec 7.1: +2 per purchase
  inventoryBonusCap: 10,
  characterBonusCap: 3,        // extra concurrent characters
  // The payment swap point (WO-201): the provider the
  // server consults before any grant-by-purchase. 'none'
  // is the shipped state — no provider is wired, every
  // purchase attempt is refused 'payment-not-configured',
  // and that refusal is the whole purchase path until the
  // principal wires one (server env STORE_PAYMENT_PROVIDER
  // overrides this default there; the client never pays).
  paymentProvider: 'none',
};

// The complete launch SKU list (spec 7.1). Kinds are the
// 7.1 categories, verbatim. `grants` exists only on slot
// SKUs and names ONLY slot fields — cosmetics carry
// render data, never effects.
export const STORE_SKUS = Object.freeze([
  // Outfits (per-character cosmetic sets, account-owned).
  { id: 'outfit-rain-slicker', kind: 'outfit', name: 'Rain Slicker', priceCents: 499,
    render: { body: '#d8a41c', trim: '#5c4a12' } },
  { id: 'outfit-night-runner', kind: 'outfit', name: 'Night Runner', priceCents: 499,
    render: { body: '#2c3550', trim: '#9fb6ff' } },
  { id: 'outfit-clean-shirt', kind: 'outfit', name: 'One Clean Shirt', priceCents: 799,
    render: { body: '#e8e4da', trim: '#8a8474' } },
  { id: 'outfit-winter-parka', kind: 'outfit', name: 'Winter Parka', priceCents: 999,
    render: { body: '#6e3b2a', trim: '#e0c9a6' } },
  // Phantom skins (how your ghost/stain renders).
  { id: 'skin-golden-stain', kind: 'phantom-skin', name: 'Golden Bloodstain', priceCents: 1499,
    render: { style: 'golden' } },
  { id: 'skin-static', kind: 'phantom-skin', name: 'Static Phantom', priceCents: 999,
    render: { style: 'static', alpha: 0.45 } },
  { id: 'skin-moth', kind: 'phantom-skin', name: 'Moth-Eaten', priceCents: 799,
    render: { style: 'moth', alpha: 0.5 } },
  // Slots (convenience, capped by dial).
  { id: 'locker-slots', kind: 'locker-slots', name: 'Locker +4', priceCents: 399,
    repeatable: true, grants: { lockerSlots: STORE_DIALS.lockerSlotsPerPurchase } },
  { id: 'inventory-slots', kind: 'inventory-slots', name: 'Inventory +2', priceCents: 299,
    repeatable: true, grants: { inventorySlots: STORE_DIALS.inventorySlotsPerPurchase } },
  { id: 'character-slot', kind: 'character-slots', name: 'Character Slot', priceCents: 599,
    repeatable: true, grants: { characterSlots: 1 } },
  // Titles and flair (rendered by your name/paper masthead).
  { id: 'title-block-regular', kind: 'title', name: 'Block Regular', priceCents: 299,
    render: { title: 'Block Regular' } },
  { id: 'title-night-mayor', kind: 'title', name: 'Night Mayor (Self-Appointed)', priceCents: 599,
    render: { title: 'Night Mayor' } },
  // The pigeon (cosmetic companion; it judges you silently).
  { id: 'the-pigeon', kind: 'companion', name: 'The Pigeon', priceCents: 1999,
    render: { companion: 'pigeon' } },
  // Episode blocks (content gates land with WO-203; the
  // entitlement kind exists from the first sale).
  { id: 'episode-gastown', kind: 'episode', name: 'Episode: Gastown', priceCents: 1499,
    render: { district: 'gastown' } },
  // Supporter pack (priced file on itch: soundtrack, art
  // book, dev notes — the entitlement records the sale).
  { id: 'supporter-pack', kind: 'supporter-pack', name: 'Supporter Pack', priceCents: 999,
    render: { pack: 'supporter' } },
].map(sku => Object.freeze({
  ...sku,
  render: sku.render ? Object.freeze({ ...sku.render }) : undefined,
  grants: sku.grants ? Object.freeze({ ...sku.grants }) : undefined,
})));

export const SKU_BY_ID = Object.freeze(Object.fromEntries(STORE_SKUS.map(s => [s.id, s])));

export function skuById(id) {
  return SKU_BY_ID[id] || null;
}

// --- the NEVER LIST (spec 7.2) ------------------------------
// Nothing that touches survival or status may be sold,
// gifted as a promotion, or bundled. The audit reads it
// two ways: a SKU's grants may name ONLY slot fields, and
// no SKU kind may sit outside the 7.1 categories.

export const NEVER_LIST = Object.freeze([
  'cash', 'stats', 'food', 'safety', 'sleep', 'respect',
  'rep', 'paint', 'print',
]);

export const ALLOWED_SKU_KINDS = Object.freeze([
  'outfit', 'phantom-skin', 'locker-slots', 'inventory-slots',
  'character-slots', 'title', 'companion', 'episode', 'supporter-pack',
]);

const ALLOWED_GRANT_FIELDS = Object.freeze(['lockerSlots', 'inventorySlots', 'characterSlots']);

export function auditCatalog(skus = STORE_SKUS) {
  const failures = [];
  const seen = new Set();
  for (const sku of skus) {
    if (!sku || typeof sku.id !== 'string' || !sku.id) failures.push('a SKU has no id');
    else if (seen.has(sku.id)) failures.push(`duplicate SKU id: ${sku.id}`);
    else seen.add(sku.id);
    if (!ALLOWED_SKU_KINDS.includes(sku.kind)) {
      failures.push(`${sku.id}: kind '${sku.kind}' is outside the spec 7.1 list`);
    }
    if (!Number.isSafeInteger(sku.priceCents) || sku.priceCents <= 0) {
      failures.push(`${sku.id}: priceCents must be a positive integer (real money, spec 7.1)`);
    }
    for (const field of Object.keys(sku.grants || {})) {
      if (NEVER_LIST.includes(field)) {
        failures.push(`${sku.id}: grants never-list field '${field}' (spec 7.2)`);
      } else if (!ALLOWED_GRANT_FIELDS.includes(field)) {
        failures.push(`${sku.id}: grants field '${field}' is not a slot field`);
      }
    }
    if (sku.grants && sku.kind !== 'locker-slots' && sku.kind !== 'inventory-slots'
      && sku.kind !== 'character-slots') {
      failures.push(`${sku.id}: only slot SKUs may carry grants`);
    }
  }
  return failures.length ? { ok: false, failures } : { ok: true, failures: [] };
}

// --- the entitlement ledger fold -----------------------------
// Entries: { seq, accountId, skuId, action, source, ref,
// prev, seal } — action is 'grant' or 'revoke'; source
// names where the entry came from ('grant' = the promo /
// grant path, a provider name once the swap point is
// wired); ref is the grant reference (promo code, or the
// provider's purchase id). A revoke names the ref of the
// grant it revokes.

export const ENTITLEMENT_GENESIS = 'GENESIS';

export function entitlementSeal(entry) {
  const body = {
    seq: entry.seq, accountId: entry.accountId, skuId: entry.skuId,
    action: entry.action, source: entry.source, ref: entry.ref,
  };
  return sealFor(`${entry.prev}|${canonical(body)}`);
}

export function verifyEntitlementChain(entries) {
  if (!Array.isArray(entries)) return { ok: false, code: 'not-a-chain' };
  let prev = ENTITLEMENT_GENESIS;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || entry.seq !== i + 1) return { ok: false, code: 'seq-break' };
    if (entry.prev !== prev) return { ok: false, code: 'prev-break' };
    if (entry.seal !== entitlementSeal(entry)) return { ok: false, code: 'seal-mismatch' };
    prev = entry.seal;
  }
  return { ok: true, length: entries.length };
}

// Fold entries into the owned view. Repeatable SKUs count
// distinct active refs; non-repeatables are owned or not.
// A revoke for an unknown/inactive ref folds to nothing —
// the server refuses those before they become entries, so
// a fold that meets one is reading a foreign chain.
export function foldEntitlements(entries) {
  const bySku = new Map();
  for (const entry of entries || []) {
    let slot = bySku.get(entry.skuId);
    if (!slot) { slot = { skuId: entry.skuId, refs: new Map() }; bySku.set(entry.skuId, slot); }
    if (entry.action === 'grant') slot.refs.set(entry.ref, true);
    else if (entry.action === 'revoke' || entry.action === 'gift-out') slot.refs.delete(entry.ref);
  }
  const owned = [];
  for (const sku of STORE_SKUS) {
    const slot = bySku.get(sku.id);
    if (!slot || slot.refs.size === 0) continue;
    owned.push({
      skuId: sku.id, kind: sku.kind, name: sku.name,
      count: sku.repeatable ? slot.refs.size : 1,
      refs: [...slot.refs.keys()],
    });
  }
  return owned;
}

// WO-303: the gift ref. When a giver gives the ref they
// hold, the receiver's grant is recorded under a ref that
// NAMES the transfer: gift:<giverAccountId>:<ref>. The
// receiver can gift it onward under that ref, and the
// next receiver's ref nests the whole path — the chain
// of custody is readable from the refs alone.
export function giftRefFor(giverAccountId, ref) {
  return `gift:${giverAccountId}:${ref}`;
}

// WO-303: the third-party gift proof. Given the giver's
// and the receiver's entitlement entries (the public
// /v1/store/entitlements reads) and the claimed transfer
// { giver, skuId, ref }, re-derive the whole event:
//   - both chains verify seal-for-seal;
//   - the giver HELD (skuId, ref): a grant for it, still
//     active when the gift-out landed (no revoke or
//     earlier gift-out of that ref in between);
//   - the gift-out exists on the giver's chain with
//     source 'gift';
//   - the receiver's chain holds the matching grant:
//     source 'gift', ref giftRefFor(giver, ref).
// ownedNow reports whether the receiver's fold still
// holds the item under the gift ref (they may have
// revoked or gifted it on since — the transfer is
// history either way, and history is what verifies).
export function verifyGift(giverEntries, receiverEntries, { giver, skuId, ref }) {
  const giverChain = verifyEntitlementChain(giverEntries || []);
  if (!giverChain.ok) return { ok: false, code: 'giver-chain-broken', detail: giverChain.code };
  const receiverChain = verifyEntitlementChain(receiverEntries || []);
  if (!receiverChain.ok) return { ok: false, code: 'receiver-chain-broken', detail: receiverChain.code };
  const giftRef = giftRefFor(giver, ref);
  // Replay the giver's chain for this (sku, ref): track
  // whether the ref was held when the gift-out landed.
  let held = false;
  let giftOut = null;
  for (const entry of giverEntries) {
    if (entry.skuId !== skuId || entry.ref !== ref) continue;
    if (entry.action === 'grant') held = true;
    else if (entry.action === 'revoke') held = false;
    else if (entry.action === 'gift-out') {
      if (!held) return { ok: false, code: 'gift-not-held', giftRef };
      if (entry.source !== 'gift') return { ok: false, code: 'gift-out-source-mismatch', giftRef };
      giftOut = entry;
      held = false;
    }
  }
  if (!giftOut) return { ok: false, code: 'gift-out-missing', giftRef };
  const receiverGrant = (receiverEntries || []).find(e => e.action === 'grant'
    && e.skuId === skuId && e.ref === giftRef && e.source === 'gift');
  if (!receiverGrant) return { ok: false, code: 'gift-grant-missing', giftRef };
  const owned = foldEntitlements(receiverEntries);
  const row = owned.find(o => o.skuId === skuId);
  const ownedNow = !!(row && row.refs.includes(giftRef));
  return { ok: true, giftRef, giftOut, receiverGrant, ownedNow };
}

// Slot bonuses from the owned view, capped by dial — the
// caps bind the FOLD, so a chain that somehow carried more
// grants than the cap still cannot dress a bigger locker
// than the dial allows.
export function slotBonuses(owned, dials = STORE_DIALS) {
  const count = (id) => {
    const row = (owned || []).find(o => o.skuId === id);
    return row ? row.count : 0;
  };
  return {
    lockerSlots: Math.min(dials.lockerBonusCap,
      count('locker-slots') * dials.lockerSlotsPerPurchase),
    inventorySlots: Math.min(dials.inventoryBonusCap,
      count('inventory-slots') * dials.inventorySlotsPerPurchase),
    characterSlots: Math.min(dials.characterBonusCap, count('character-slot')),
  };
}

export function lockerCapacity(owned, dials = STORE_DIALS) {
  return dials.lockerBaseSlots + slotBonuses(owned, dials).lockerSlots;
}

export function inventoryCapacity(owned, dials = STORE_DIALS) {
  return dials.inventoryBaseSlots + slotBonuses(owned, dials).inventorySlots;
}

export function catalogView(dials = STORE_DIALS) {
  return {
    currency: dials.currency,
    paymentProvider: dials.paymentProvider,
    skus: STORE_SKUS.map(sku => clone(sku)),
  };
}

export default STORE_SKUS;
