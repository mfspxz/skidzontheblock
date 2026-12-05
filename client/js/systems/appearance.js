// Appearance — who you are on the block (Closure Lane F, Unit 4).
//
// The audit's finding (§3): creation was theatre — a select
// screen with nothing to select, a character named 'green' by
// a literal, a figure in hardcoded colours, and a store full
// of cosmetics nobody in the loop could wear. This module is
// the one home for the runner's visible self:
//
//   - the NAME, picked from authored street names (select.js
//     drives the picking; the name persists here);
//   - the LOOK — palette variants as DATA (below). Player.draw
//     consumes currentLook(); the shipped figure's literals
//     are look #1 verbatim, so the default runner is
//     pixel-identical to the jam build;
//   - what the STORE says you wear: the entitlement fold,
//     read through systems/store.js (this module is the
//     loop's first importer of it). resolveCosmetics dresses
//     the living player exactly as it already dressed ghosts
//     — outfit trim, title, the pigeon — while ghosts keep
//     their own Lane-built rendering, untouched.
//
// Persistence rides the save.js envelope (never a second
// envelope): name + look under APPEARANCE_KEY. The owned fold
// is the store client's own persisted cache, refreshed at
// first use from the server read (a public GET, re-verified
// and re-folded by the client before anything is believed).

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { loadIdentity, fetchTransport } from './sync.js';
import { createStoreClient, resolveCosmetics } from './store.js';

export const APPEARANCE_KEY = 'skidz.appearance.v1';

// Authored street names — pick, don't type (the select
// screen's contract). None of them belong to the block's
// named cast; they are yours to take.
export const RUNNER_NAMES = Object.freeze([
  'Green', 'Rook', 'Vesper', 'Ash', 'Cordova', 'Tuesday',
  'Nine', 'Pigeon', 'Lowdown', 'Static', 'Moth', 'Sable',
]);

// Look variants as data: the figure's six paint slots.
// Look #1 IS the shipped figure (player.js's literals,
// lifted) — choosing nothing changes nothing.
export const LOOKS = Object.freeze([
  {
    id: 'green-runner', label: 'GREEN — THE CLASSIC',
    torso: '#b44b3e', trim: '#d4684f', skin: '#d9a066',
    hair: '#3a2528', pants: '#29324a', boots: '#17151f',
  },
  {
    id: 'rain-slicker', label: 'RAIN SLICKER',
    torso: '#d9a514', trim: '#f0e442', skin: '#8d5a3a',
    hair: '#17151f', pants: '#24202a', boots: '#17151f',
  },
  {
    id: 'night-runner', label: 'NIGHT RUNNER',
    torso: '#29324a', trim: '#56b4e9', skin: '#d9a066',
    hair: '#0d0d12', pants: '#17151f', boots: '#0d0d12',
  },
  {
    id: 'clean-shirt', label: 'ONE CLEAN SHIRT',
    torso: '#e8e4da', trim: '#b44b3e', skin: '#6e4526',
    hair: '#24202a', pants: '#3a3f4a', boots: '#17151f',
  },
  {
    id: 'winter-parka', label: 'WINTER PARKA',
    torso: '#2e5d3a', trim: '#009e73', skin: '#c68863',
    hair: '#4a2f22', pants: '#24202a', boots: '#17151f',
  },
  {
    id: 'moth-eaten', label: 'MOTH-EATEN GREY',
    torso: '#5a5566', trim: '#8d9299', skin: '#d9a066',
    hair: '#8d9299', pants: '#2a2735', boots: '#17151f',
  },
]);

const storage = defaultStorage();

function loadRunner() {
  try {
    const loaded = loadSlot(storage, APPEARANCE_KEY);
    const data = loaded && loaded.data && typeof loaded.data === 'object' ? loaded.data : {};
    return {
      name: RUNNER_NAMES.includes(data.name) ? data.name : RUNNER_NAMES[0],
      lookId: LOOKS.some((l) => l.id === data.lookId) ? data.lookId : LOOKS[0].id,
    };
  } catch {
    return { name: RUNNER_NAMES[0], lookId: LOOKS[0].id };
  }
}

let runner = loadRunner();
let owned = [];
let ownedSource = 'none';
let refreshPromise = null;

function persistRunner() {
  try { saveSlot(storage, APPEARANCE_KEY, { ...runner }); } catch { /* session-only */ }
}

export function lookById(id) {
  return LOOKS.find((l) => l.id === id) || LOOKS[0];
}

export function currentLook() {
  return lookById(runner.lookId);
}

export function currentAppearance() {
  return {
    name: runner.name,
    look: currentLook(),
    cosmetics: resolveCosmetics(owned),
    owned: [...owned],
    ownedSource,
  };
}

export function setRunnerName(name) {
  if (!RUNNER_NAMES.includes(name)) return { ok: false, code: 'unknown-name' };
  runner = { ...runner, name };
  persistRunner();
  return { ok: true, name };
}

export function setLook(id) {
  if (!LOOKS.some((l) => l.id === id)) return { ok: false, code: 'unknown-look' };
  runner = { ...runner, lookId: id };
  persistRunner();
  return { ok: true, look: currentLook() };
}

// The owned fold, for hosts/tests that already hold it.
export function setOwned(list, source = 'host') {
  owned = Array.isArray(list) ? [...list] : [];
  ownedSource = source;
  return currentAppearance();
}

// Refresh the owned fold through the store client: identity
// from the device save (loadIdentity — the same record the
// sync client boots from), the entitlements read re-verified
// + re-folded by the client, its persisted cache serving the
// offline answer. Fire-and-forget safe: the first call starts
// the read, later calls ride it; failures leave the last fold
// standing and say so in ownedSource.
export function refreshOwned() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const identity = loadIdentity(storage);
      if (!identity) { ownedSource = 'no-identity-yet'; return currentAppearance(); }
      const client = createStoreClient({ identity, transport: fetchTransport(), storage });
      const view = await client.entitlements();
      owned = Array.isArray(view.owned) ? view.owned : [];
      ownedSource = view.source || (view.ok ? 'server' : 'local-only');
    } catch {
      ownedSource = 'unreadable';
    } finally {
      refreshPromise = null;
    }
    return currentAppearance();
  })();
  return refreshPromise;
}

// The figure, painted from a look — the select screen's
// preview. Geometry mirrors player.js's rect proportions
// (16 wide, ~24 tall, feet at y=0) at a whole-number scale,
// so what you pick is what walks. The living figure itself
// is drawn by player.js consuming currentLook().
export function drawFigurePreview(ctx, cx, groundY, look, scale = 3) {
  if (!ctx || !look) return;
  const u = (v) => v * scale;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(groundY));
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(u(-8), u(10), u(16), u(3));
  ctx.fillStyle = look.boots;
  ctx.fillRect(u(-7), u(6), u(6), u(5));
  ctx.fillRect(u(1), u(6), u(6), u(5));
  ctx.fillStyle = look.pants;
  ctx.fillRect(u(-6), u(1), u(5), u(7));
  ctx.fillRect(u(1), u(1), u(5), u(7));
  // The backing rects are the figure's fixed dark outline —
  // player.js keeps that literal too; the look paints the
  // six named slots, not the silhouette.
  ctx.fillStyle = '#17151f';
  ctx.fillRect(u(-8), u(-5), u(16), u(9));
  ctx.fillStyle = look.torso;
  ctx.fillRect(u(-6), u(-5), u(12), u(8));
  ctx.fillStyle = look.trim;
  ctx.fillRect(u(-5), u(-4), u(3), u(6));
  ctx.fillStyle = look.skin;
  ctx.fillRect(u(-8), u(2), u(3), u(3));
  ctx.fillRect(u(5), u(2), u(3), u(3));
  ctx.fillStyle = '#17151f';
  ctx.fillRect(u(-6), u(-13), u(12), u(9));
  ctx.fillStyle = look.skin;
  ctx.fillRect(u(-5), u(-10), u(10), u(6));
  ctx.fillStyle = look.hair;
  ctx.fillRect(u(-6), u(-13), u(12), u(4));
  ctx.fillRect(u(-6), u(-10), u(2), u(3));
  ctx.fillRect(u(4), u(-10), u(2), u(3));
  ctx.restore();
}
