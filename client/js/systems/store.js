// WO-202 — the store client (spec 7.1–7.4, dev plan
// WO-202). The client half of the entitlement ledger:
//
//   - catalog(): the launch SKUs. Online they come from
//     the server (which serves the same shared catalog
//     module this client bundles); offline the bundled
//     catalog answers, LABELLED source:'bundled' (or the
//     last server copy, source:'cache'). The catalog is
//     never blocked by the network (RFC-001 C3).
//   - entitlements(accountId): the folded owned view.
//     The served entries are re-verified here (chain
//     seals) and re-folded — a server that lies about the
//     fold is caught, and the records are withheld with
//     'entitlement-chain-broken', never displayed. Any
//     account's entitlements are readable: that is how
//     your ghost shows up dressed in a stranger's world
//     (spec 7.3, "the shop window is the haunting").
//   - purchase(skuId): an attempt through the payment
//     swap point. Until the principal wires a provider
//     the server refuses 'payment-not-configured' and
//     this client surfaces that refusal verbatim —
//     nothing is queued, nothing is pretended. THIS
//     CLIENT HAS NO PURCHASE QUEUE: an offline attempt
//     returns code 'offline' and leaves no trace.
//   - grant()/revoke(): the operator grant path (promo /
//     grant receipts; refunds revoke). These are the
//     estate's tools, carried on the same client so the
//     mechanics are exercised by exactly one code path.
//   - cosmetics: resolveCosmetics + skinForGhost +
//     drawCosmeticGhost render owned outfits/skins/
//     titles/the pigeon onto ghosts and stains (the
//     WO-202 acceptance surface), and slotBonuses /
//     lockerCapacity price the slot SKUs into the
//     account's capacities.
//
// There is deliberately NO in-game storefront screen in
// the flagship (spec 7.3, RFC-001 C1): purchase happens
// on itch / the game's site. This module is the ledger
// client and the rendering surface, not a shop window.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner } from './sync.js';
import { ghostSkin, drawGhost, STAIN_DIALS } from '../stain.js';
import {
  STORE_DIALS, STORE_SKUS, skuById, auditCatalog,
  verifyEntitlementChain, foldEntitlements, slotBonuses,
  lockerCapacity, inventoryCapacity,
  giftRefFor, verifyGift,
} from './store-catalog.js';

export {
  STORE_DIALS, STORE_SKUS, skuById, auditCatalog,
  slotBonuses, lockerCapacity, inventoryCapacity,
  giftRefFor, verifyGift,
};

const STORE_STATE_KEY = 'skidz.store-state.v1';

const ROUTES = {
  'store-grant': '/v1/store/grant',
  'store-revoke': '/v1/store/revoke',
  'store-purchase': '/v1/store/purchase',
  'store-gift': '/v1/store/gift',
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// --- cosmetics resolution (WO-202) ---------------------------
// The owned view -> the render set. Selection is
// deterministic: the first owned SKU in catalog order per
// category dresses the ghost. (A wardrobe picker is a UI
// concern for a later order; the ledger carries the
// ownership, this function carries the default dress.)

export function resolveCosmetics(owned) {
  const ownedIds = new Set((owned || []).map(o => o.skuId));
  const first = (kind) => STORE_SKUS.find(s => s.kind === kind && ownedIds.has(s.id)) || null;
  return {
    outfit: first('outfit'),
    phantomSkin: first('phantom-skin'),
    title: first('title'),
    companion: first('companion'),
    episode: first('episode'),
    supporterPack: first('supporter-pack'),
  };
}

// The ghost skin for a stain, dressed: the base skin
// comes from stain.js (cause/tier); an owned phantom
// skin replaces the render style — the golden bloodstain
// is the spec 7.1 case: a T-anything death wearing the
// golden skin renders golden.
export function skinForGhost(stain, owned, dials = STAIN_DIALS) {
  const base = ghostSkin(stain.cause, stain.tier, dials);
  const { phantomSkin } = resolveCosmetics(owned);
  if (!phantomSkin) return base;
  const render = phantomSkin.render || {};
  if (render.style === 'golden') {
    return { ...base, style: 'golden', alpha: dials.ghostAlphaGolden, drip: false, clutch: false };
  }
  return {
    ...base,
    style: render.style || base.style,
    alpha: typeof render.alpha === 'number' ? render.alpha : base.alpha,
    drip: false, clutch: false,
  };
}

// Draw a ghost wearing its owner's cosmetics: the base
// ghost (stain.js drawGhost, with the dressed skin), the
// outfit's trim band on the torso, the title over the
// head, and the pigeon on the shoulder — judging
// silently. Plain canvas calls, safe under the boot-test
// ctx stub (fillText is used only when present).
export function drawCosmeticGhost(ctx, state, stain, owned, camera = { x: 0, y: 0 }) {
  if (!state) return;
  const cosmetics = resolveCosmetics(owned);
  drawGhost(ctx, state, skinForGhost(stain, owned), camera);
  if (!cosmetics.outfit && !cosmetics.title && !cosmetics.companion) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.translate(Math.round(state.x), Math.round(state.y));
  if (cosmetics.outfit) {
    ctx.fillStyle = cosmetics.outfit.render.trim;
    ctx.fillRect(-7, 2, 14, 3); // the outfit's band across the torso
  }
  if (cosmetics.companion) {
    ctx.fillStyle = '#8d9299';
    ctx.fillRect(8, -17, 7, 5);  // the pigeon, on the shoulder
    ctx.fillStyle = '#22252a';
    ctx.fillRect(13, -15, 1, 1); // its eye. It judges you silently.
  }
  if (cosmetics.title && typeof ctx.fillText === 'function') {
    ctx.fillStyle = '#e8e4da';
    ctx.fillText(cosmetics.title.render.title, -14, -20);
  }
  ctx.restore();
}

// --- the client ----------------------------------------------

export function createStoreClient({
  identity,
  transport,
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:store`;

  const freshState = () => ({ storeCount: 0, catalog: null, entitlements: null });
  let state = (() => {
    const loaded = loadSlot(storage, STORE_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  function persist() {
    saveSlot(storage, STORE_STATE_KEY, state);
  }

  async function resyncCount() {
    // The entitlements read is the resync source: it
    // answers for store-only accounts too, where
    // /v1/totals 404s (no governor account row exists
    // until the first governor envelope — a 404 there
    // says nothing about the store stream's position,
    // and must never reset it).
    let res;
    try {
      res = await transport(`/v1/store/entitlements?account=${encodeURIComponent(accountId)}`, { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.storeCount)) {
      state.storeCount = res.body.storeCount;
      persist();
      return { ok: true, storeCount: state.storeCount };
    }
    return { ok: false, code: (res.body && res.body.code) || 'resync-failed', status: res.status };
  }

  // One signed stream envelope, with the version-vector
  // resync every stream client uses. NOTE: this client
  // keeps no pending queue — a send that cannot reach
  // the server is reported, never stored for later.
  async function send(kind, content) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind, streamKey, position: state.storeCount + 1, content, now: now(),
      });
      let res;
      try {
        res = await transport(ROUTES[kind], { method: 'POST', body: envelope });
      } catch {
        return { ok: false, code: 'offline' };
      }
      // A settled stream act carries the new count on
      // EVERY response — including the purchase refusal
      // (the attempt consumed its position). Adopt it
      // before branching, or the next envelope signs a
      // stale position.
      if (res.body && Number.isSafeInteger(res.body.storeCount)) {
        state.storeCount = res.body.storeCount;
        persist();
      }
      if (res.status === 200 && res.body && res.body.ok) {
        return { ok: true, body: res.body };
      }
      if (res.status === 409 && res.body && res.body.code === 'version-vector-gap' && attempt === 0) {
        const resynced = await resyncCount();
        if (resynced.ok) continue;
      }
      return {
        ok: false, code: (res.body && res.body.code) || 'request-failed',
        status: res.status, body: res.body,
      };
    }
    return { ok: false, code: 'version-vector-gap' };
  }

  // The catalog: server copy when the link answers,
  // otherwise the last server copy or the bundled
  // catalog — always labelled with its source.
  async function catalog() {
    let res;
    try {
      res = await transport('/v1/store/catalog', { method: 'GET' });
    } catch {
      res = null;
    }
    if (res && res.status === 200 && res.body && res.body.ok) {
      state.catalog = {
        currency: res.body.currency,
        paymentProvider: res.body.paymentProvider,
        skus: res.body.skus,
        source: 'server',
        fetchedAt: now(),
      };
      persist();
      return { ok: true, source: 'server', ...clone(state.catalog) };
    }
    if (state.catalog) {
      return { ok: false, code: 'offline', ...clone(state.catalog), source: 'cache' };
    }
    return {
      ok: false, code: 'offline', source: 'bundled',
      currency: STORE_DIALS.currency, paymentProvider: STORE_DIALS.paymentProvider,
      skus: clone(STORE_SKUS), fetchedAt: null,
    };
  }

  // The folded owned view for any account (default: your
  // own). Served entries are re-verified and re-folded
  // before anything is returned for display.
  async function entitlements(forAccount = accountId) {
    let res;
    try {
      res = await transport(`/v1/store/entitlements?account=${encodeURIComponent(forAccount)}`, { method: 'GET' });
    } catch {
      res = null;
    }
    if (!res) {
      if (forAccount === accountId && state.entitlements) {
        return { ok: false, code: 'offline', source: 'local-only', ...clone(state.entitlements) };
      }
      return { ok: false, code: 'offline', source: 'local-only', entries: [], owned: [], bonuses: slotBonuses([]) };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return {
        ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status,
        source: 'local-only', entries: [], owned: [], bonuses: slotBonuses([]),
      };
    }
    const chain = verifyEntitlementChain(res.body.entries || []);
    if (!chain.ok) {
      return { ok: false, code: 'entitlement-chain-broken', detail: chain.code, source: 'server', entries: [], owned: [], bonuses: slotBonuses([]) };
    }
    const folded = foldEntitlements(res.body.entries);
    if (!deepEq(folded, res.body.owned)) {
      return { ok: false, code: 'entitlement-fold-mismatch', source: 'server', entries: [], owned: [], bonuses: slotBonuses([]) };
    }
    const view = { entries: res.body.entries, owned: res.body.owned, bonuses: res.body.bonuses };
    if (forAccount === accountId) {
      state.entitlements = clone(view);
      persist();
    }
    return { ok: true, source: 'server', ...clone(view) };
  }

  // A purchase attempt. The refusal IS the contract
  // until a provider is wired: the server's code comes
  // back verbatim, and an offline attempt queues
  // nothing — there is no queue in this client.
  async function purchase(skuId, { providerRef = null } = {}) {
    if (!skuById(skuId)) return { ok: false, code: 'unknown-sku', queued: false };
    const res = await send('store-purchase', { skuId, providerRef });
    if (!res.ok) {
      return {
        ok: false, code: res.code, queued: false,
        provider: res.body && res.body.provider ? res.body.provider : undefined,
        status: res.status,
      };
    }
    return { ok: true, body: res.body, queued: false };
  }

  // The operator grant path: a signed grant receipt
  // (promo / grant ref) lands an entitlement.
  async function grant({ skuId, ref, source = 'grant' }) {
    const res = await send('store-grant', { skuId, ref, source });
    if (!res.ok) return { ok: false, code: res.code, status: res.status };
    return {
      ok: true, already: !!res.body.already, entry: res.body.entry,
      owned: res.body.owned, bonuses: res.body.bonuses,
    };
  }

  // The refund path: revoke the grant named by its ref.
  // The earned world is a different ledger and is never
  // touched by this call.
  async function revoke({ skuId, ref, source = 'refund' }) {
    const res = await send('store-revoke', { skuId, ref, source });
    if (!res.ok) return { ok: false, code: res.code, status: res.status };
    return {
      ok: true, already: !!res.body.already, entry: res.body.entry,
      owned: res.body.owned, bonuses: res.body.bonuses,
    };
  }

  // WO-303: gift an owned entitlement to another player.
  // A signed act on the GIVER's store stream; the server
  // writes the gift-out here and the gift grant on the
  // receiver's chain in one request. The response's
  // `owned` is the RECEIVER's fold (the gift's landing);
  // `giverOwned` is your own fold after the gift-out.
  async function gift({ skuId, ref, to }) {
    const res = await send('store-gift', { skuId, ref, to });
    if (!res.ok) return { ok: false, code: res.code, status: res.status };
    return {
      ok: true, already: !!res.body.already, giftRef: res.body.giftRef,
      entry: res.body.entry, receiverEntry: res.body.receiverEntry,
      owned: res.body.owned, bonuses: res.body.bonuses, giverOwned: res.body.giverOwned,
    };
  }

  function status() {
    return {
      accountId,
      storeCount: state.storeCount,
      pending: 0, // by construction: this client queues nothing
      catalogSource: state.catalog ? state.catalog.source : 'bundled',
      entitlementsCached: state.entitlements !== null,
      dials: { ...STORE_DIALS },
    };
  }

  return { catalog, entitlements, purchase, grant, revoke, gift, resyncCount, status };
}

export default createStoreClient;
