// WO-203 — EPISODE FRAMEWORK (spec 7.1 "Episode blocks",
// dev plan WO-203). Districts as expansions, packaged:
//
//   - A district that is sold is an EPISODE PACKAGE: a
//     content manifest (the zones it adds, the landmarks
//     it names, its introduction) plus the entitlement
//     gate at the district edge. In-fiction the gate is
//     the bridge fare: a keeper at the edge who can see
//     your book. Entitled, you cross. Not entitled, the
//     block is politely, diegetically closed — no shop
//     screen, no error page (RFC-001 C1, spec 7.3).
//   - The gate reads the STORE FOLD (store-catalog.js,
//     via the WO-202 store client): the same verified
//     chain that dresses your ghost decides whether the
//     district opens. Nothing here keeps its own owned
//     flag. Online, the server's fold decides; offline,
//     the last verified cached fold decides and the
//     decision is LABELLED local-only (C3); a broken
//     chain withholds the district entirely — the gate
//     never guesses.
//   - The base box is free forever (spec 7.1): districts
//     with no episode package are open by construction,
//     not by entitlement.
//   - Packages are content, signed by construction: each
//     carries a contentHash over its canonical body
//     (the seal idiom of the entitlement chain), and a
//     package whose hash does not recompute — or whose
//     named content does not resolve against the world
//     record — fails loudly and loads nothing.
//
// WHAT IS GATE AND WHAT IS CONTENT (the honest split):
// the GATE is this module: manifest, hash, access check,
// edge. The CONTENT a package names is world data that
// already exists in the twin (derived zone records and
// their member places, compiled by the corner pipeline);
// the package's intro/closed lines are its authored
// text. Loading an episode resolves its manifest against
// that record — it does not invent geography (spec 2.3).

import { ALL_ZONES } from '../v1-corners.js';
import { skuById } from './store-catalog.js';

export const EPISODE_DIALS = Object.freeze({
  packageFormat: 'skidz-episode/1',
  // Where an episode is sold (spec 7.3: purchase happens
  // on itch / the game's site; the world does the
  // showing). Named in every refusal, so a closed gate
  // always says why and where the fare is paid.
  soldVia: "itch / the game's site",
});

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

// --- the packages --------------------------------------------
// One launch package: Gastown, the test district. Its
// content refs are derived-zone ids from the corner
// record (Powell Street, Cambie to Carrall — the steam
// clock blocks), and its landmarks are member places the
// zones themselves carry. The intro is the new block's
// introduction (plan WO-203); the closed record is the
// bridge-fare refusal, spoken at the edge.

const GASTOWN_CLOSED = Object.freeze({
  keeper: 'The Bridge Keeper',
  fare: 'the bridge fare',
  lines: Object.freeze([
    'Bridge is closed to you, friend — nothing personal.',
    'The fare for Gastown is not cash and it is not coin I take.',
    'It is a line in your book, and your book does not carry it.',
    'Pay the fare where fares are paid, and I will know your face.',
  ]),
});

const GASTOWN = {
  format: EPISODE_DIALS.packageFormat,
  skuId: 'episode-gastown',
  district: 'gastown',
  title: 'Gastown',
  intro: [
    'West of Carrall the block changes its mind.',
    'Cobbles under the rain, a clock that runs on steam,',
    'and storefronts that have never once been broke the way you are.',
    'You crossed. The keeper nods like he always knew your name.',
  ],
  closed: GASTOWN_CLOSED,
  content: {
    zones: [
      'powell-street_n_cambie-street-abbott-street',
      'powell-street_s_cambie-street-abbott-street',
      'powell-street_n_abbott-street-carrall-street',
      'powell-street_s_abbott-street-carrall-street',
    ],
    landmarks: ['Gastown Steam Clock', 'Water Street Cafe', 'Gastown Printers'],
  },
};

export function packageHash(pkg) {
  const { contentHash, ...body } = pkg;
  return sealFor(canonical(body));
}

function sealPackage(pkg) {
  return Object.freeze({ ...pkg, contentHash: packageHash(pkg) });
}

export const EPISODE_PACKAGES = Object.freeze([sealPackage(GASTOWN)]);

export function packageBySku(skuId) {
  return EPISODE_PACKAGES.find(p => p.skuId === skuId) || null;
}

export function packageByDistrict(district) {
  return EPISODE_PACKAGES.find(p => p.district === district) || null;
}

// A package is only ever loaded after its hash recomputes
// and its SKU is a real episode SKU in the shared catalog
// (a package pointing at a non-episode SKU is not a
// package, whatever it claims).
export function verifyPackage(pkg) {
  if (!pkg || typeof pkg !== 'object') return { ok: false, code: 'not-a-package' };
  if (pkg.format !== EPISODE_DIALS.packageFormat) {
    return { ok: false, code: 'package-format-unknown' };
  }
  const sku = skuById(pkg.skuId);
  if (!sku || sku.kind !== 'episode') return { ok: false, code: 'package-sku-not-an-episode' };
  if (pkg.contentHash !== packageHash(pkg)) return { ok: false, code: 'package-hash-mismatch' };
  return { ok: true, hash: pkg.contentHash };
}

// --- the access check (resolveCosmetics' sibling) ------------
// Pure: an owned view (the store fold) in, a verdict out.
// The refusal names the store as its reason: the SKU, its
// price, and where it is sold — plus the diegetic closed
// record the edge speaks.

export function episodeAccess(owned, skuId) {
  const pkg = packageBySku(skuId);
  if (!pkg) return { ok: false, code: 'unknown-episode', skuId };
  const held = (owned || []).find(o => o.skuId === skuId);
  if (held) {
    return { ok: true, entitled: true, skuId, district: pkg.district, refs: held.refs };
  }
  const sku = skuById(skuId);
  return {
    ok: false,
    code: 'episode-not-entitled',
    skuId,
    district: pkg.district,
    closed: clone(pkg.closed),
    store: {
      skuId, name: sku.name, priceCents: sku.priceCents,
      currency: 'USD', soldVia: EPISODE_DIALS.soldVia,
    },
  };
}

// The base box is free forever (spec 7.1): a district
// with no episode package is open by construction.
export function baseAccess(district) {
  if (packageByDistrict(district)) {
    return { ok: false, code: 'episode-district', district };
  }
  return { ok: true, entitled: 'free', code: 'base-box-free', district };
}

// --- loading --------------------------------------------------
// Resolve a package's manifest against the world record.
// Every named zone must resolve and every named landmark
// must be a member of one of those zones; anything less
// is a broken package and loads NOTHING (never a
// half-district).

export function loadEpisode(pkg, zones = ALL_ZONES) {
  const verdict = verifyPackage(pkg);
  if (!verdict.ok) return { ok: false, code: verdict.code };
  const byId = new Map((zones || []).map(z => [z.id, z]));
  const loaded = [];
  const missing = [];
  for (const zoneId of pkg.content.zones) {
    const zone = byId.get(zoneId);
    if (zone) loaded.push(zone);
    else missing.push(zoneId);
  }
  if (missing.length) {
    return { ok: false, code: 'episode-content-missing', missing };
  }
  const members = new Set();
  for (const zone of loaded) {
    for (const name of zone.members || []) members.add(name);
  }
  const absent = pkg.content.landmarks.filter(name => !members.has(name));
  if (absent.length) {
    return { ok: false, code: 'episode-content-missing', missing: absent };
  }
  return {
    ok: true,
    skuId: pkg.skuId,
    district: pkg.district,
    title: pkg.title,
    intro: clone(pkg.intro),
    contentHash: pkg.contentHash,
    zones: loaded.map(z => ({
      zone: z.id, kind: z.kind, label: z.label,
      memberCount: typeof z.memberCount === 'number' ? z.memberCount : null,
    })),
    landmarks: clone(pkg.content.landmarks),
  };
}

// --- the gate ---------------------------------------------------
// The district edge, as a client. enter() asks the store
// client for the account's entitlements — which re-verifies
// the chain and re-folds before answering — and decides
// from that fold alone:
//   server fold     -> source 'server'
//   cached fold     -> source 'local-only', offline:true —
//                      the cached VERIFIED fold decides (C3)
//   broken chain    -> withheld: the store client's code
//                      ('entitlement-chain-broken' /
//                      'entitlement-fold-mismatch') is the
//                      gate's answer; no content, no guess
//   no entitlement  -> the diegetic closed record + the
//                      store named as the reason

export function createEpisodeGate({ storeClient, zones = ALL_ZONES }) {
  async function enter({ accountId, skuId }) {
    const pkg = packageBySku(skuId);
    if (!pkg) return { ok: false, code: 'unknown-episode', skuId };
    const view = await storeClient.entitlements(accountId);
    if (view.code === 'entitlement-chain-broken' || view.code === 'entitlement-fold-mismatch'
      || view.code === 'stored-chain-broken') {
      return {
        ok: false, code: view.code, withheld: true,
        source: view.source, skuId, district: pkg.district,
      };
    }
    const access = episodeAccess(view.owned, skuId);
    const source = view.source || 'server';
    if (!access.ok) {
      return { ...access, source, offline: source !== 'server' };
    }
    const loaded = loadEpisode(pkg, zones);
    if (!loaded.ok) return { ...loaded, source };
    return {
      ok: true, entitled: true, source, offline: source !== 'server',
      episode: loaded,
    };
  }

  // The free ground: no package, no gate, no fold read.
  function enterBase(district) {
    return baseAccess(district);
  }

  return { enter, enterBase };
}

export default createEpisodeGate;
