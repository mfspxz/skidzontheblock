// WO-201 — the entitlement ledger, server side (spec
// 7.4, dev plan WO-201). Ownership is a hash-chained
// ledger per account (proof-ledger pattern, RFC-001 C4):
// grant and revoke entries, sealed, folded — the same
// fold the client runs (client/js/systems/store-catalog
// .js), so the owned view is identical on both sides of
// the wire by construction.
//
// The purchase path is a SWAP POINT, named here:
// paymentProvider(env). Until the principal wires a real
// provider (itch server-side verification, spec 7.4),
// the only provider is 'none' and verifyPurchase refuses
// every attempt with 'payment-not-configured' — a refused
// purchase grants nothing, charges nothing, and writes
// no ledger entry. There is no fake success anywhere in
// this module. When a provider lands it returns
// { ok:true, ref } from verifyPurchase and the worker
// grants through grantEntitlement with source = the
// provider's name — the ledger mechanics do not change.
//
// Entitlements land today only through the GRANT PATH:
// signed grant receipts (promo / grant refs) on the
// account's '<account>:store' stream. Refunds revoke the
// grant entry they name — the entry stays in the chain
// (ledgers are append-only), the fold stops counting it.
// The earned world is a different ledger: nothing here
// reads or writes the governor chains (spec 7.4:
// "Refunds revoke the ledger entry, never the earned
// world").
//
// Reads happen only while answering a request (G2).

import { SQL, sealFor } from './core.js';
import {
  STORE_DIALS, skuById, auditCatalog, entitlementSeal,
  verifyEntitlementChain, foldEntitlements, slotBonuses,
  giftRefFor, ENTITLEMENT_GENESIS,
} from '../../client/js/systems/store-catalog.js';

export function storeDials(env) {
  const provider = typeof env.STORE_PAYMENT_PROVIDER === 'string'
    && env.STORE_PAYMENT_PROVIDER.trim()
    ? env.STORE_PAYMENT_PROVIDER.trim()
    : STORE_DIALS.paymentProvider;
  return { ...STORE_DIALS, paymentProvider: provider };
}

// --- the payment swap point ----------------------------------
// verifyPurchase({ accountId, skuId, providerRef }) ->
//   { ok:true, ref }            a real provider verified
//                               the sale; ref is its
//                               purchase id.
//   { ok:false, code }          refused; nothing is
//                               granted or charged.
// 'none' is the shipped provider: no provider is wired.
// Any other name is a provider this build does not carry
// — refused as 'payment-provider-unavailable', never
// silently treated as success.

export function paymentProvider(env) {
  const name = storeDials(env).paymentProvider;
  if (name === 'none') {
    return {
      name,
      async verifyPurchase() {
        return { ok: false, code: 'payment-not-configured' };
      },
    };
  }
  return {
    name,
    async verifyPurchase() {
      return { ok: false, code: 'payment-provider-unavailable' };
    },
  };
}

function rowToEntry(row) {
  return {
    seq: row.seq, accountId: row.account_id, skuId: row.sku_id,
    action: row.action, source: row.source, ref: row.ref,
    prev: row.prev, seal: row.seal,
  };
}

export async function loadEntitlementEntries(db, accountId) {
  const { results } = await db.prepare(SQL.entitlementsForAccount).bind(accountId).all();
  return (results || []).map(rowToEntry);
}

export function entryIdFor(entry) {
  return `ent_${sealFor(`${entry.accountId}|${entry.seq}|${entry.seal}`)}`;
}

async function appendEntry(db, accountId, { skuId, action, source, ref }, nowS) {
  const entries = await loadEntitlementEntries(db, accountId);
  const chain = verifyEntitlementChain(entries);
  if (!chain.ok) return { ok: false, status: 500, code: 'stored-chain-broken', detail: chain.code };
  const entry = {
    seq: entries.length + 1,
    accountId, skuId, action, source, ref,
    prev: entries.length ? entries[entries.length - 1].seal : ENTITLEMENT_GENESIS,
    seal: '',
  };
  entry.seal = entitlementSeal(entry);
  await db.prepare(SQL.entitlementInsert).bind(
    entryIdFor(entry), accountId, entry.seq, skuId, action, source, ref,
    entry.prev, entry.seal, nowS,
  ).run();
  return { ok: true, entry };
}

// The owned view for an account: entries + fold, folded
// here from the stored chain (never a stored counter).
export async function entitlementsFor(db, accountId) {
  const entries = await loadEntitlementEntries(db, accountId);
  const chain = verifyEntitlementChain(entries);
  if (!chain.ok) {
    return { ok: false, status: 500, code: 'stored-chain-broken', detail: chain.code };
  }
  const owned = foldEntitlements(entries);
  return { ok: true, entries, owned, bonuses: slotBonuses(owned) };
}

// Grant one SKU under one ref. Idempotent per
// (account, sku, ref): re-granting the same ref returns
// the existing entry as already:true. A non-repeatable
// SKU already owned under a DIFFERENT ref is a conflict
// ('store-already-owned'), not a second copy. A repeatable
// whose next copy would exceed its slot cap is refused
// ('store-slot-cap-reached') before anything is written.
export async function grantEntitlement(db, accountId, content, dials, nowS) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return { ok: false, status: 400, code: 'invalid-grant' };
  }
  const sku = skuById(content.skuId);
  if (!sku) return { ok: false, status: 404, code: 'unknown-sku' };
  const source = typeof content.source === 'string' && content.source ? content.source : 'grant';
  const ref = content.ref;
  if (typeof ref !== 'string' || !ref) {
    return { ok: false, status: 400, code: 'invalid-grant' };
  }
  const view = await entitlementsFor(db, accountId);
  if (!view.ok) return view;
  const ownedRow = view.owned.find(o => o.skuId === sku.id);
  if (ownedRow && ownedRow.refs.includes(ref)) {
    const existing = view.entries.find(e => e.action === 'grant' && e.skuId === sku.id && e.ref === ref
      && !view.entries.some(r => r.action === 'revoke' && r.skuId === sku.id && r.ref === ref && r.seq > e.seq));
    return { ok: true, already: true, entry: existing || null, owned: view.owned, bonuses: view.bonuses };
  }
  // A ref that was granted and revoked may be granted
  // again (a refund undone by a re-purchase under the
  // same provider ref) — the refs map in the fold only
  // holds ACTIVE refs, so reaching here with an inactive
  // ref is a fresh grant.
  if (!sku.repeatable && ownedRow) {
    return { ok: false, status: 409, code: 'store-already-owned' };
  }
  if (sku.repeatable && sku.grants) {
    // The cap binds the count: a copy whose slots would
    // push the bonus past the dial cap is refused whole —
    // the store never sells a partial slot.
    const field = Object.keys(sku.grants)[0];
    const cap = field === 'lockerSlots' ? dials.lockerBonusCap
      : field === 'inventorySlots' ? dials.inventoryBonusCap
        : dials.characterBonusCap;
    const nextCount = (ownedRow ? ownedRow.count : 0) + 1;
    if (nextCount * sku.grants[field] > cap) {
      return { ok: false, status: 422, code: 'store-slot-cap-reached' };
    }
  }
  const appended = await appendEntry(db, accountId, {
    skuId: sku.id, action: 'grant', source, ref,
  }, nowS);
  if (!appended.ok) return appended;
  const after = await entitlementsFor(db, accountId);
  if (!after.ok) return after;
  return { ok: true, already: false, entry: appended.entry, owned: after.owned, bonuses: after.bonuses };
}

// Revoke the grant named by (skuId, ref) — the refund
// path (spec 7.4). Appends a revoke entry; the grant
// entry stays in the chain. Revoking an already-revoked
// ref is already:true; revoking a ref that was never
// granted is 'unknown-grant'.
export async function revokeEntitlement(db, accountId, content, nowS) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return { ok: false, status: 400, code: 'invalid-revoke' };
  }
  const sku = skuById(content.skuId);
  if (!sku) return { ok: false, status: 404, code: 'unknown-sku' };
  const ref = content.ref;
  if (typeof ref !== 'string' || !ref) {
    return { ok: false, status: 400, code: 'invalid-revoke' };
  }
  const view = await entitlementsFor(db, accountId);
  if (!view.ok) return view;
  const grant = view.entries.find(e => e.action === 'grant' && e.skuId === sku.id && e.ref === ref);
  if (!grant) return { ok: false, status: 404, code: 'unknown-grant' };
  const ownedRow = view.owned.find(o => o.skuId === sku.id);
  if (!ownedRow || !ownedRow.refs.includes(ref)) {
    return { ok: true, already: true, entry: null, owned: view.owned, bonuses: view.bonuses };
  }
  const source = typeof content.source === 'string' && content.source ? content.source : 'refund';
  const appended = await appendEntry(db, accountId, {
    skuId: sku.id, action: 'revoke', source, ref,
  }, nowS);
  if (!appended.ok) return appended;
  const after = await entitlementsFor(db, accountId);
  if (!after.ok) return after;
  return { ok: true, already: false, entry: appended.entry, owned: after.owned, bonuses: after.bonuses };
}

// The catalog audit, run at module scope: a catalog that
// fails its own NEVER LIST audit must never serve. (The
// suites assert the same audit from the client side.)
// WO-303: gift an entitlement to another player (gift
// first; trade windows are deferred to the O3 review).
// A transfer across two chains: the giver's chain gains
// a 'gift-out' entry for the ref they held; the
// receiver's chain gains a 'grant' with source 'gift'
// under the derived gift ref. BOTH chains are loaded
// and verified before anything is appended, and every
// refusal is checked before the first write — a refused
// gift writes nothing on either chain. The receiver's
// side mirrors the grant rules (a non-repeatable already
// owned conflicts; a repeatable respects its slot cap),
// so a gift can never mint a copy the store itself
// would refuse to sell. Idempotent: a transfer that
// already stands on both chains returns already:true.
export async function giftEntitlement(db, giverId, content, dials, nowS) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    return { ok: false, status: 400, code: 'invalid-gift' };
  }
  const sku = skuById(content.skuId);
  if (!sku) return { ok: false, status: 404, code: 'unknown-sku' };
  const ref = content.ref;
  const to = content.to;
  if (typeof ref !== 'string' || !ref || typeof to !== 'string' || !to) {
    return { ok: false, status: 400, code: 'invalid-gift' };
  }
  if (to === giverId) return { ok: false, status: 422, code: 'gift-to-self' };
  const giftRef = giftRefFor(giverId, ref);
  const giverView = await entitlementsFor(db, giverId);
  if (!giverView.ok) return giverView;
  const receiverView = await entitlementsFor(db, to);
  if (!receiverView.ok) return receiverView;
  const priorOut = giverView.entries.find(e => e.action === 'gift-out'
    && e.skuId === sku.id && e.ref === ref && e.source === 'gift');
  const priorGrant = receiverView.entries.find(e => e.action === 'grant'
    && e.skuId === sku.id && e.ref === giftRef && e.source === 'gift');
  if (priorOut && priorGrant) {
    return {
      ok: true, already: true, giftRef, entry: priorOut, receiverEntry: priorGrant,
      owned: receiverView.owned, bonuses: receiverView.bonuses, giverOwned: giverView.owned,
    };
  }
  const giverRow = giverView.owned.find(o => o.skuId === sku.id);
  if (!giverRow || !giverRow.refs.includes(ref)) {
    return { ok: false, status: 422, code: 'gift-not-owned' };
  }
  const receiverRow = receiverView.owned.find(o => o.skuId === sku.id);
  if (!sku.repeatable && receiverRow) {
    return { ok: false, status: 409, code: 'store-already-owned' };
  }
  if (sku.repeatable && sku.grants) {
    const field = Object.keys(sku.grants)[0];
    const cap = field === 'lockerSlots' ? dials.lockerBonusCap
      : field === 'inventorySlots' ? dials.inventoryBonusCap
        : dials.characterBonusCap;
    const nextCount = (receiverRow ? receiverRow.count : 0) + 1;
    if (nextCount * sku.grants[field] > cap) {
      return { ok: false, status: 422, code: 'store-slot-cap-reached' };
    }
  }
  const out = await appendEntry(db, giverId, {
    skuId: sku.id, action: 'gift-out', source: 'gift', ref,
  }, nowS);
  if (!out.ok) return out;
  const grant = await appendEntry(db, to, {
    skuId: sku.id, action: 'grant', source: 'gift', ref: giftRef,
  }, nowS);
  if (!grant.ok) return grant;
  const giverAfter = await entitlementsFor(db, giverId);
  if (!giverAfter.ok) return giverAfter;
  const receiverAfter = await entitlementsFor(db, to);
  if (!receiverAfter.ok) return receiverAfter;
  return {
    ok: true, already: false, giftRef, entry: out.entry, receiverEntry: grant.entry,
    owned: receiverAfter.owned, bonuses: receiverAfter.bonuses, giverOwned: giverAfter.owned,
  };
}

export const CATALOG_AUDIT = auditCatalog();

export default grantEntitlement;
