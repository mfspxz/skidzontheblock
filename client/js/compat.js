// compat.js — low-end device compatibility: API shims, capability
// detection, and the device tier. Imported FIRST by main.js so the
// shims land before any other game module evaluates.
//
// Why this file exists (BUG-A52, 2026-12-04): a buddy's Galaxy A52
// loaded play.cutecity.cc with live touch controls over a black
// canvas while an S23 played fine. The game is Canvas 2D — there is
// no WebGL path to fail. The boot path itself died: V1.init ->
// Entities.init -> addPerson calls String.prototype.replaceAll
// (Chrome 85), which a not-updated Samsung Internet 13 (Chromium
// 83, the browser an A52 shipped with) does not have. The TypeError
// killed boot() before the first frame and before
// body[data-game-ready] was set; the DOM shell is innocent HTML, so
// the controls rendered over a canvas that was never painted.
// Reproduced headlessly: delete replaceAll from the engine and the
// repo's own boot test fails at v1-entities.js addPerson, exactly
// the reported shape. Object.hasOwn (Chrome 93, missing from
// Samsung Internet <= 16) is the same class, latent in
// v1-economy.js — its call sites are fixed there too; the shims
// below are the belt over those suspenders, so the NEXT modern API
// a lane reaches for degrades instead of black-screening a kid's
// phone.
//
// The audience is kids on cheap phones. A52-class hardware
// (Adreno 618 / Mali-G72, 4 GB RAM, a browser that may never have
// been updated) is the MINIMUM target, not an edge case. This file
// therefore uses nothing newer than ES2019 syntax and APIs, and
// every probe in it is guarded: detection itself must never throw.

// --- API shims (install only what is missing) ---------------------

if (typeof String.prototype.replaceAll !== 'function') {
  // String-pattern form covers every call site in the game; the
  // RegExp form delegates to replace() with the global flag forced,
  // matching the spec closely enough for display strings.
  String.prototype.replaceAll = function (search, replacement) {
    if (search instanceof RegExp) {
      const flags = search.flags.includes('g') ? search.flags : search.flags + 'g';
      return this.replace(new RegExp(search.source, flags), replacement);
    }
    return this.split(String(search)).join(String(replacement));
  };
}

if (typeof Object.hasOwn !== 'function') {
  Object.hasOwn = function (obj, prop) {
    return Object.prototype.hasOwnProperty.call(obj, prop);
  };
}

// --- Capability detection -----------------------------------------

function probeCanvas2d() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext && c.getContext('2d'));
  } catch (e) {
    return false;
  }
}

// Tier signals, cheapest first. deviceMemory is approximate by
// design (Chrome reports 0.25/0.5/1/2/4/8 buckets); <= 4 covers the
// A52 and everything under it. hardwareConcurrency <= 4 covers the
// A52's octa-core at half-reported counts and true quad-core chips.
// Save-Data is the user (or their carrier plan) asking for less.
function detectTier() {
  const reasons = [];
  let low = false;
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) {
      low = true; reasons.push('deviceMemory<=' + nav.deviceMemory + 'GB');
    }
    if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) {
      low = true; reasons.push('hardwareConcurrency=' + nav.hardwareConcurrency);
    }
    if (nav.connection && nav.connection.saveData) {
      low = true; reasons.push('save-data on');
    }
    if (!probeCanvas2d()) {
      reasons.push('canvas2d MISSING');
    }
  } catch (e) {
    reasons.push('detection error: ' + (e && e.message ? e.message : String(e)));
  }
  return { tier: low ? 'low' : 'full', reasons };
}

export const DEVICE = detectTier();
export const IS_LOW_TIER = DEVICE.tier === 'low';

// Per-frame effect budget. Full tier keeps juice.js's historical
// ceiling; low tier cuts burst headroom so a weak GPU/CPU pair is
// not asked to composite hundreds of particles at 60fps. The world,
// the systems, and the save format are identical on both tiers —
// only decoration density changes.
export function particleCap() {
  return IS_LOW_TIER ? 120 : 420;
}

// Boot surfaces the tier on <body data-device-tier="low"> so the
// shell (and any future CSS) can react without re-probing.
export function markTierOnBody() {
  try {
    if (typeof document !== 'undefined' && document.body) {
      document.body.dataset.deviceTier = DEVICE.tier;
    }
  } catch (e) { /* cosmetic only */ }
}
