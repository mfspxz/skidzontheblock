// Stain — account persistence, the locker, death, bloodstains,
// ghosts, dream stains, and the Pigeon Park stain cinema.
// WO-010 (spec §3.1, §3.6, §3.7, §4.1, §4.2) + U-014 (brainstorm
// #13/#15/#16), local/offline half: everything persists through a
// storage adapter in this client; the Phase 1 haunting service
// (WO-103) serves the same record shapes from D1/R2.
//
// STRUCTURAL RULE (spec §3.6/§3.7): the locker lives on the
// ACCOUNT; cash and carried inventory live on the CHARACTER.
// Digging and death only ever receive the character, so locker
// contents cannot be touched by either — the tests assert it.
//
// Dials live in STAIN_DIALS (G3: config, not constants).

import {
  createReplayStore, createPlayer, trimLog, verifyLog, defaultStorage, REPLAY_DIALS,
} from './replay.js';
import CURATED_DATA from '../data/hauntings-curated.json' with { type: 'json' };

export const STAIN_DIALS = {
  deathTithe: 0.10,      // fraction of rep the account loses per death (§3.7)
  lockerSlots: 4,        // base locker size (§3.7; more are a shop slot, §7)
  digMin: 0.10,          // diggers take 10–90% of cash on hand (§3.6)
  digMax: 0.90,
  zoneStainCap: 50,      // stains kept per zone; oldest UNVIEWED fade first (§4.1)
  ghostSampleMax: 6,     // ambient ghosts sampled per zone (§4.2)
  cinemaProgrammeLimit: 5, // stains screened per cinema night (U-014)
  cinemaZone: 'pigeon-park',
  // Ghost render tuning (WO-X01 audit): what the player sees.
  ghostAlphaGolden: 0.85,  // T4 ghost
  ghostAlphaFlat: 0.6,     // bus ghost
  ghostAlphaDrip: 0.6,     // rain/cold/wet ghost
  ghostAlphaClutch: 0.6,   // dug ghost
  ghostAlphaPale: 0.5,     // every other ghost
  ghostScaleYFlat: 0.25,   // bus ghosts render pancaked
  ghostDripAlphaFactor: 0.7, // drip pass at this fraction of skin alpha
};

const ACCOUNT_KEY = 'skidz.account.v1';
const STAIN_KEY = 'skidz.stains.v1';

function readJSON(storage, key, fallback) {
  try {
    const raw = storage.get(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function writeJSON(storage, key, value) {
  storage.set(key, JSON.stringify(value));
}

function idFrom(...parts) {
  // Stable local id: same FNV family as the replay seal.
  let h = 0x811c9dc5;
  const s = parts.join('|');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// --- account (§3.1) ---------------------------------------------------
// Persistent across deaths: rep, cosmetics, locker, papers, paint,
// dream stains. The character is mortal; the account is not.

export function createAccount(now = 0) {
  return {
    v: 1,
    rep: 0,
    cosmetics: [],
    locker: Array.from({ length: STAIN_DIALS.lockerSlots }, () => null),
    papers: [],
    paint: [],
    dreamStains: [],
    deaths: 0,
    createdAt: now,
  };
}

export function loadAccount(storage = defaultStorage()) {
  const acc = readJSON(storage, ACCOUNT_KEY, null);
  if (!acc || acc.v !== 1) return null;
  // Tolerate dial changes: grow the locker, never shrink it.
  while (acc.locker.length < STAIN_DIALS.lockerSlots) acc.locker.push(null);
  return acc;
}

export function saveAccount(storage, account) {
  writeJSON(storage, ACCOUNT_KEY, account);
  return account;
}

export function lockerDeposit(account, item) {
  const slot = account.locker.indexOf(null);
  if (slot === -1) return -1;
  account.locker[slot] = item;
  return slot;
}

export function lockerWithdraw(account, slot) {
  if (slot < 0 || slot >= account.locker.length) return null;
  const item = account.locker[slot];
  account.locker[slot] = null;
  return item;
}

// --- character (mortal) ------------------------------------------------

export function createCharacter(name = 'green') {
  return {
    name,
    alive: true,
    cash: 0,
    inventory: [],
    respect: { DEALERS: 0, OUTREACH: 0, SECURITY: 0, LAW: 0 },
    tier: 'T0',
  };
}

// --- sleep + dug (WO-009 slice WO-010 needs) ---------------------------
// A digger robs a sleeper of digMin–digMax of CASH ON HAND. The
// account is passed only so the dream stain (§4.2) can be recorded
// on the owner; this function never reads or writes the locker.

export function digSleeper(account, character, { rng = Math.random, diggerId = 'unknown', replayRef = null, at = 0 } = {}) {
  const frac = STAIN_DIALS.digMin + rng() * (STAIN_DIALS.digMax - STAIN_DIALS.digMin);
  const stolen = Math.floor(character.cash * frac);
  character.cash -= stolen;
  const dreamStain = {
    id: 'ds_' + idFrom(diggerId, at, stolen, account.dreamStains.length),
    diggerId,
    stolen,
    at,
    replayRef, // the DIGGER's sealed log — replays the whole lap (§U-014/#15)
  };
  account.dreamStains.push(dreamStain);
  return { stolen, fraction: frac, dreamStain };
}

// --- stain store (§4.1) -------------------------------------------------

export function createStainStore(storage = defaultStorage(), key = STAIN_KEY) {
  function all() { return readJSON(storage, key, []); }
  function persist(list) { writeJSON(storage, key, list); }
  return {
    write({ zone, x, y, at = 0, cause = 'unknown', tier = 'T0', charName = '', replayRef }) {
      if (!replayRef) throw new Error('a stain needs a replay_ref (spec §4.1)');
      const stain = {
        id: 's_' + idFrom(zone, x, y, at, replayRef),
        zone, x, y, at, cause: normalizeCause(cause), tier, charName, replayRef, views: 0,
      };
      const list = all();
      list.push(stain);
      persist(list);
      return stain;
    },
    list(zone) {
      const list = all();
      return zone ? list.filter((s) => s.zone === zone) : list;
    },
    get(id) { return all().find((s) => s.id === id) || null; },
    // Touching a stain plays it (§4.1) and marks it viewed — viewed
    // stains persist; only unviewed ones fade under the zone cap.
    touch(id) {
      const list = all();
      const stain = list.find((s) => s.id === id);
      if (!stain) return null;
      stain.views += 1;
      persist(list);
      return stain;
    },
    prune(zone, cap = STAIN_DIALS.zoneStainCap) {
      const list = all();
      // Curated records are invisible to prune: they do not
      // count toward the cap and they never fade (WO-011).
      const own = list.filter((s) => s.zone === zone && !s.curated);
      if (own.length <= cap) return [];
      const faded = own
        .filter((s) => s.views === 0)
        .sort((a, b) => a.at - b.at)
        .slice(0, own.length - cap);
      const fadedIds = new Set(faded.map((s) => s.id));
      persist(list.filter((s) => !fadedIds.has(s.id)));
      return faded;
    },
  };
}

// --- death (§3.7) --------------------------------------------------------
// Permadeath: character + cash + inventory + respect die. Account
// keeps rep (less the tithe), cosmetics, and the locker — untouched.
// The death writes its bloodstain before the character is cleared.

export function applyDeath({
  account, character, stainStore, replayStore, replayLog, zone, x, y, at = 0, cause = 'unknown',
}) {
  if (!verifyLog(replayLog)) throw new Error('death requires a sealed replay log');
  const replayRef = replayStore.save(replayLog);
  const stain = stainStore.write({
    zone, x, y, at, cause, tier: character.tier, charName: character.name, replayRef,
  });
  account.rep = Math.floor(account.rep * (1 - STAIN_DIALS.deathTithe));
  account.deaths += 1;
  character.alive = false;
  character.cash = 0;
  character.inventory = [];
  character.respect = { DEALERS: 0, OUTREACH: 0, SECURITY: 0, LAW: 0 };
  return stain;
}

// --- playback ------------------------------------------------------------
// Bloodstain: the dead character's last 30 s (§4.1). If the stored
// log is longer, playback trims to the window (seal re-chained).

export function stainPlayback(stain, replayStore) {
  const log = replayStore.load(stain.replayRef);
  if (!log) return null;
  const windowLog = log.frames.length > REPLAY_DIALS.windowSec * log.tickHz
    ? trimLog(log, REPLAY_DIALS.windowSec)
    : log;
  return createPlayer(windowLog);
}

// Dream stain: the digger's FULL input log, untrimmed — including
// whatever happened to them right after (§U-014/#15). Markers say
// where the dig happens and whether the log carries the digger's
// own death (a frame with ev === 'death').

export function dreamStainPlayback(dreamStain, replayStore) {
  if (!dreamStain || !dreamStain.replayRef) return null;
  const log = replayStore.load(dreamStain.replayRef);
  if (!log) return null;
  const player = createPlayer(log);
  let diggerDeathFrame = -1;
  log.frames.forEach((f, i) => { if (f.ev === 'death' && diggerDeathFrame === -1) diggerDeathFrame = i; });
  return {
    player,
    digAtSec: 0, // the log starts at the dig by construction of the fixture/route
    diggerDeathAtSec: diggerDeathFrame === -1 ? null : diggerDeathFrame / log.tickHz,
    fullLog: true,
  };
}

// --- curated hauntings (WO-011) -------------------------------------------
// A small authored haunt layer that ships with the game
// (client/data/hauntings-curated.json, so the offline bundle
// carries it): stains in this module's own record shape,
// derived from the WO-010 test fixtures and the U-014 cinema
// vocabulary, each marked curated with its source named.
// They are READ-ONLY and they are not the player's: they are
// never written to the stain store (store.list() never
// returns one), never counted as the player's own, and prune
// never fades one (prune skips curated records structurally).
// mergeStains layers them under a consumer — the ghost
// sampler, the cinema — with the curated flag on the record
// saying which world each stain came from.

export const CURATED_HAUNTINGS = Object.freeze(
  (CURATED_DATA.stains || []).map((s) => Object.freeze({ ...s, curated: true })),
);

export function curatedHauntings() {
  return CURATED_HAUNTINGS.map((s) => ({ ...s }));
}

export function isCurated(stain) {
  return Boolean(stain) && stain.curated === true;
}

// Player stains first, then curated ones (deduplicated by
// id). Returns fresh copies of the curated side; the player
// side passes through as given.
export function mergeStains(playerStains, curated = CURATED_HAUNTINGS) {
  const seen = new Set(playerStains.map((s) => s.id));
  return [
    ...playerStains,
    ...curated.filter((s) => !seen.has(s.id)).map((s) => ({ ...s })),
  ];
}

// --- ghosts (§4.2) --------------------------------------------------------
// Translucent replays sampled per zone from the local stain store,
// playing on loop offsets. A ghost cannot touch you — it is pure
// playback state plus a skin.

// Death causes (CLOSURE Lane C): the stain layer always
// rendered per-cause skins, but the loop wrote every death
// 'dead', so the skins were unreachable for player deaths.
// The cause vocabulary is now closed and normalized here —
// the killing system names the cause, applyDeath stores it,
// ghostSkin renders it. Aliases fold onto the canonical set.
export const DEATH_CAUSES = Object.freeze([
  'bus', 'cold', 'starved', 'exhaustion', 'collapse', 'dug', 'rival', 'od', 'traffic', 'puddle', 'dead',
  // WO-5: the port's two ways of taking a sleeper — shipped off
  // in a drug box (or a sealed can, or as cargo), and crushed
  // under a relocated pile. The vocabulary stays closed; the
  // port's outcomes normalize into it like everything else.
  'shipped', 'crushed',
  // WO-7: fed to the crabs off the North Shore — the Lonsdale
  // ride's outcome (systems/lonsdale.js). That lane reported
  // the cause under its own id and left this line to the
  // wiring lane; until it landed, normalizeCause folded every
  // crabs death to 'dead' and the stain lost the cause.
  'crabs',
]);

const CAUSE_ALIASES = Object.freeze({
  rain: 'cold', wet: 'cold', exposure: 'cold', starvation: 'starved',
  unknown: 'dead',
});

export function normalizeCause(cause) {
  if (typeof cause !== 'string' || !cause) return 'dead';
  const folded = CAUSE_ALIASES[cause] || cause;
  return DEATH_CAUSES.includes(folded) ? folded : 'dead';
}

export function ghostSkin(cause, tier, dials = STAIN_DIALS) {
  if (tier === 'T4') return { style: 'golden', alpha: dials.ghostAlphaGolden, scaleY: 1, drip: false, clutch: false };
  switch (normalizeCause(cause)) {
    case 'bus':
    case 'crushed': return { style: 'flat', alpha: dials.ghostAlphaFlat, scaleY: dials.ghostScaleYFlat, drip: false, clutch: false };
    case 'cold':
    case 'crabs': return { style: 'drip', alpha: dials.ghostAlphaDrip, scaleY: 1, drip: true, clutch: false };
    case 'dug': return { style: 'clutch', alpha: dials.ghostAlphaClutch, scaleY: 1, drip: false, clutch: true };
    case 'od': return { style: 'ashen', alpha: dials.ghostAlphaPale, scaleY: 1, drip: false, clutch: false };
    case 'starved':
    case 'exhaustion': return { style: 'thin', alpha: dials.ghostAlphaPale, scaleY: 0.85, drip: false, clutch: false };
    default: return { style: 'pale', alpha: dials.ghostAlphaPale, scaleY: 1, drip: false, clutch: false };
  }
}

export function sampleGhosts({
  stainStore, zone, rng = Math.random, max = STAIN_DIALS.ghostSampleMax, includeCurated = false,
}) {
  const own = stainStore.list(zone).slice();
  // The shipped haunt layer (WO-011) joins the pool only when
  // the caller asks — a player's own hauntings are the default.
  const stains = includeCurated
    ? mergeStains(own, CURATED_HAUNTINGS.filter((s) => s.zone === zone))
    : own;
  // Fisher–Yates with the injected rng so tests are deterministic.
  for (let i = stains.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [stains[i], stains[j]] = [stains[j], stains[i]];
  }
  return stains.slice(0, max).map((stain) => ({
    stainId: stain.id,
    replayRef: stain.replayRef,
    skin: ghostSkin(stain.cause, stain.tier),
    offsetSec: rng() * REPLAY_DIALS.windowSec,
    loop: true,
    curated: isCurated(stain),
    source: stain.source || null,
  }));
}

// --- stain cinema (U-014, brainstorm #13) ---------------------------------
// One corner — Pigeon Park — projects the day's most-viewed stains
// on a building face each night. View counts decide the programme;
// viewed stains persist (§4.1), so the cinema is the persistence
// engine wearing a projector.

export function buildProgramme(stains, { sinceMs = 0, limit = STAIN_DIALS.cinemaProgrammeLimit } = {}) {
  return stains
    .filter((s) => s.at >= sinceMs)
    .slice()
    .sort((a, b) => (b.views - a.views) || (b.at - a.at))
    .slice(0, limit)
    .map((stain, i) => ({
      slot: i + 1,
      stainId: stain.id,
      replayRef: stain.replayRef,
      zone: stain.zone,
      cause: stain.cause,
      views: stain.views,
      skin: ghostSkin(stain.cause, stain.tier),
      venue: STAIN_DIALS.cinemaZone,
    }));
}

// --- rendering helper (wiring aid for main.js) ----------------------------
// Ghosts render unlit — full-bright against the dark twin (brainstorm
// #40). Skin modifiers: flat (bus), drip (rain), clutch (dug), golden
// (T4). Plain canvas calls only; safe under the boot-test ctx stub.

export function drawGhost(ctx, state, skin, camera = { x: 0, y: 0 }) {
  if (!state) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.translate(Math.round(state.x), Math.round(state.y));
  ctx.globalAlpha = skin.alpha;
  // RENDERER-SPEC §4.2: a ghost is the dead player's
  // silhouette — it scales with the living figure (x2.4 of
  // the old 26px ghost = 62px, the player's 64 at 0.97).
  // skin.scaleY keeps its squash semantics on top.
  ctx.scale(2.4, 2.4 * skin.scaleY);
  const body = skin.style === 'golden' ? '#ffd94a' : '#cfe8ff';
  ctx.fillStyle = body;
  ctx.fillRect(-6, -13, 12, 9);   // head block
  ctx.fillRect(-7, -4, 14, 11);   // torso
  ctx.fillRect(-6, 7, 5, 6);      // legs
  ctx.fillRect(1, 7, 5, 6);
  if (skin.clutch) {
    ctx.fillRect(-9, 2, 3, 4);    // hands buried in pockets, forever
    ctx.fillRect(6, 2, 3, 4);
  }
  ctx.restore();
  if (skin.drip) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.globalAlpha = skin.alpha * STAIN_DIALS.ghostDripAlphaFactor;
    ctx.fillStyle = '#9fd0ff';
    ctx.fillRect(Math.round(state.x) - 9, Math.round(state.y) + 32, 2, 6);
    ctx.fillRect(Math.round(state.x) + 7, Math.round(state.y) + 34, 2, 5);
    ctx.restore();
  }
}
