// percyphon-live.js — the live-chaos resident dealer.
//
// Turns the CKDOG1 live-entropy genesis (tools/skidz-ckdog-seed.mjs →
// client/data/genesis-live.json) into an endless, reproducible stream of
// Percyphon paper-doll residents. This is the integration surface the
// render lane calls (see resident-render.js for a working caller):
//
//   liveCitizen(index)             → deterministic for (villageRoot, index)
//   composeResidentSheet(citizen)  → RGBA sheet (browser canvas loader)
//
// The golden engine (charactergen.dealCitizen) still picks every layer,
// so the proven paper-doll discipline is untouched; CKDOG1 only supplies
// the villageRoot (from real weather/air/transit/user entropy) and the
// ROOT-414 anchor that gives the resident its block voice. Swap the
// genesis file and the whole block changes; keep it and every load deals
// identical residents.
//
// The render lane reaches this through resident-render.js, which bakes a
// cell per ordinal and hands it to the ambient body draw in the
// collision-zone v1-entities.js. When art has not decoded yet, or the page
// is headless, that caller returns null and the old flat sprite draws.

import { dealCitizen, composeSheet } from './spritegen.js';
import { ckdogVillager, domainHashHex, villageRootFor, createGenesis } from './ckdog.js';
import GENESIS from '../../data/genesis-live.json' with { type: 'json' };

const FALLBACK_ROOT = '0000000000000000000000000000000000000000000000000000000000000000';

/// The village root sealed by the live genesis (falls back to a fixed
/// root if the data file is absent, so the module never throws at import).
export const villageRoot = (GENESIS && typeof GENESIS.villageRoot === 'string') ? GENESIS.villageRoot : FALLBACK_ROOT;

/// Session entropy — the "user data thing" at the browser edge. Callers
/// may mix per-load values (pointer path, high-res clock) to make each
/// session's crowd bespoke; the base villageRoot stays the anchor.
export function sessionRoot(extraEntropy = '') {
  if (!extraEntropy) return villageRoot;
  return domainHashHex('session-root', villageRoot + '\u0000' + extraEntropy);
}

const cache = new Map();

/// One deterministic live resident for `ordinal`. `root` defaults to the
/// genesis villageRoot; pass sessionRoot(...) for a bespoke crowd.
export function liveCitizen(ordinal, root = villageRoot) {
  const key = `${root}|${ordinal}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const v = ckdogVillager(root, ordinal);
  const citizen = dealCitizen(v.seedPhrase, v.env, ordinal);
  citizen.anchor = v.anchor;              // ROOT-414 label + block (CKDOG1 voice)
  citizen.ckdog = { lookHash: v.lookHash, traitPreview: v.traitPreview };
  citizen.ordinal = ordinal;
  cache.set(key, citizen);
  return citizen;
}

/// Deal a run of `count` residents starting at `from`.
export function liveCitizens(from, count, root = villageRoot) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(liveCitizen(from + i, root));
  return out;
}

/// Browser canvas loader for composeSheet: decodes each layer PNG from
/// client/assets/layers/ into {width,height,data(RGBA)}. Returns null on
/// a missing/failed image so composeSheet throws its clear message.
export function makeCanvasLoader({ scale = 1 } = {}) {
  const memo = new Map();
  return function loadImage(file) {
    if (typeof document === 'undefined') return null; // headless → no draw
    let img = memo.get(file);
    if (img === undefined) {
      img = new Image();
      img.decoding = 'sync';
      img.src = `assets/layers/${file}`;
      memo.set(file, img);
    }
    if (!img.complete || !img.naturalWidth) return null;
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    return g.getImageData(0, 0, c.width, c.height);
  };
}

/// Compose a resident's sheet for the render lane. Throws if the layer
/// art has not loaded yet — call after Sprites.load() resolves, or retry.
export function composeResidentSheet(citizen, { detail = false, loadImage } = {}) {
  return composeSheet(citizen, loadImage || makeCanvasLoader(), { detail });
}

export const liveCitizenCount = () => cache.size;
export const genesisMeta = () => GENESIS;
