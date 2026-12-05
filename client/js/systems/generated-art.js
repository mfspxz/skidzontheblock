/**
 * generated-art.js — registry loader for the Dec 5 generated art pipeline.
 *
 * Headless-safe: no window/document access at import time. Works in browser
 * and Node (pass a fetchImpl / registryUrl when running outside a server).
 *
 * The registry (data/generated-art-registry.json) is built by
 * tools/slice_generated_art.py, which only emits entries whose files exist
 * on disk; this loader additionally drops malformed entries and can
 * existence-check URLs via HEAD when `verifyExists` is requested.
 *
 * Usage:
 *   import { loadGeneratedArt } from './js/systems/generated-art.js';
 *   const art = await loadGeneratedArt();
 *   // art = { vehicles:[{key,url,w,h}], people:[...], pigs:[...], sheets:[...], other:[...] }
 */

const REGISTRY_URL = 'data/generated-art-registry.json';
const KINDS = ['vehicles', 'people', 'pigs', 'sheets', 'other'];

function emptyResult() {
  const out = {};
  for (const k of KINDS) out[k] = [];
  return out;
}

function isValidEntry(e) {
  return (
    e &&
    typeof e.key === 'string' && e.key.length > 0 &&
    typeof e.url === 'string' && e.url.length > 0 &&
    Number.isFinite(e.w) && e.w > 0 &&
    Number.isFinite(e.h) && e.h > 0
  );
}

/**
 * Load the generated-art registry.
 * @param {object} [opts]
 * @param {string} [opts.registryUrl] override registry URL (relative to client root by default)
 * @param {string} [opts.baseUrl] prefix prepended to entry URLs (e.g. '/' or absolute origin)
 * @param {Function} [opts.fetchImpl] fetch implementation (defaults to global fetch if present)
 * @param {boolean} [opts.verifyExists] HEAD-check every entry URL and keep only files that exist
 * @returns {Promise<{vehicles:Array,people:Array,pigs:Array,sheets:Array,other:Array}>}
 */
export async function loadGeneratedArt(opts = {}) {
  const {
    registryUrl = REGISTRY_URL,
    baseUrl = '',
    fetchImpl,
    verifyExists = false,
  } = opts;

  const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!doFetch) return emptyResult(); // headless with no fetch: empty, never throws at import

  let registry;
  try {
    const res = await doFetch(registryUrl);
    if (!res || !res.ok) return emptyResult();
    registry = await res.json();
  } catch {
    return emptyResult();
  }

  const raw = Array.isArray(registry) ? registry : (registry && registry.entries) || [];
  const out = emptyResult();
  for (const e of raw) {
    if (!isValidEntry(e)) continue;
    const kind = KINDS.includes(e.kind) ? e.kind : 'other';
    out[kind].push({
      key: e.key,
      url: baseUrl ? baseUrl.replace(/\/$/, '') + '/' + e.url : e.url,
      w: e.w,
      h: e.h,
    });
  }

  if (verifyExists) {
    const checks = await Promise.all(
      KINDS.map(async (kind) => {
        const kept = await Promise.all(
          out[kind].map(async (entry) => {
            try {
              const r = await doFetch(entry.url, { method: 'HEAD' });
              return r && r.ok ? entry : null;
            } catch {
              return null;
            }
          })
        );
        return [kind, kept.filter(Boolean)];
      })
    );
    for (const [kind, list] of checks) out[kind] = list;
  }

  return out;
}

export default loadGeneratedArt;