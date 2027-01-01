// Updates and draws the player using contracted movement and stats.

import { CONFIG, PLAYER_STATE_SCHEMA } from './config.js';
import { Input } from './input.js';
import { Map } from './map.js';
import { saveSlot, loadSlot } from './systems/save.js';
import { createRide } from './v1-rides.js';
import { contentHash } from './systems/sync.js';
import { gameBus, BUS_EVENTS } from './systems/bus.js';
import { simulateNight } from './sleep.js';
import { currentAppearance } from './systems/appearance.js';
import { Sprites } from './assets.js';
import { slopeSpeedFactor } from './elevation.js'; // TOPOGRAPHY (2026-11-23): slope physics

const HALF_WIDTH = 6;
const HALF_HEIGHT = 8;
const EDGE_EPSILON = 0.0001;

// The 'EV' cap mark (RENDERER-SPEC §4.2): two 3x5 pixel
// letters, E at x 0..2 and V at x 4..6, as [x, y] lit pixels.
const EV_MARK = [
  [0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [1, 2], [0, 3], [0, 4], [1, 4], [2, 4],
  [4, 0], [6, 0], [4, 1], [6, 1], [4, 2], [6, 2], [4, 3], [6, 3], [5, 4],
];

function canOccupy(x, y) {
  const left = Math.floor((x - HALF_WIDTH) / CONFIG.TILE);
  const right = Math.floor((x + HALF_WIDTH - EDGE_EPSILON) / CONFIG.TILE);
  const top = Math.floor((y - HALF_HEIGHT) / CONFIG.TILE);
  const bottom = Math.floor((y + HALF_HEIGHT - EDGE_EPSILON) / CONFIG.TILE);

  for (let ty = top; ty <= bottom; ty += 1) {
    for (let tx = left; tx <= right; tx += 1) {
      if (Map.isSolid(tx, ty)) return false;
    }
  }

  return true;
}

function getSpawn() {
  const spawn = Map.spawnPoints.find((point) => canOccupy(point.x, point.y));
  if (!spawn) throw new Error('Map.spawnPoints must contain a walkable entry.');
  return spawn;
}

const spawn = getSpawn();

export const Player = {
  x: spawn.x,
  y: spawn.y,
  vx: 0,
  vy: 0,
  facing: 'down',
  walkT: 0,
  // INTEGRATION S3 seam (Stream 1's named cross-call): while
  // a dealt night is simulating, movement input must not move
  // the body. The host (main.js) owns the sleep state — its
  // `sleeping` local in beginNightSleep/endNightSleep — and
  // publishes it onto this flag (the exact two lines are
  // spec'd in receipts/INTEGRATION-S3.md). Until the host
  // publishes, the flag stays false and movement is exactly
  // the shipped behaviour: the gate fails open, never shut.
  sleeping: false,
  // CLOSURE LANE D seams, same fail-open shape as
  // `sleeping`: `frozen` is the host-published scene gate
  // (the Night Depot's scene, an SRO interior, a SkyTrain
  // ride) — while it stands, input does not move the body.
  // The host (v1.js) publishes it per frame; until it does,
  // movement is exactly the shipped behaviour.
  frozen: false,
  // U-050: the weather factor the host derives from the
  // weather client's measured rain (v1-rides.js
  // weatherFactorFor — derived from the same state the
  // traffic scaling reads, never rolled). Applied to
  // wheeled rides' top speed only; 1 = dry street.
  rideWeatherFactor: 1,
  stats: {
    health: CONFIG.PLAYER.health,
    sanity: CONFIG.PLAYER.sanity,
    sleep: CONFIG.PLAYER.sleep,
    battery: CONFIG.PLAYER.battery,
  },
  // U-046: the ride the player is on — an instance from
  // the v1-rides.js roster, or null on foot. U-047 (Closure
  // Lane D) landed the physics: update() below moves the
  // body by the mounted ride's stats. The ride is not part
  // of the U-022 state contract (the contract is closed;
  // what you ride is a scene fact, not a saved status).
  ride: null,

  mount(rideOrId) {
    const ride = typeof rideOrId === 'string' ? createRide(rideOrId) : rideOrId;
    if (!ride || !ride.stats) {
      return { ok: false, reason: 'unknown-ride', id: typeof rideOrId === 'string' ? rideOrId : null };
    }
    this.ride = ride;
    return { ok: true, ride };
  },

  dismount() {
    const ride = this.ride;
    this.ride = null;
    // Stepping off stops the body: ride momentum does not
    // carry onto foot (the foot branch snaps velocity to
    // input anyway; zeroing here keeps the dismount frame
    // itself honest for downstream readers).
    this.vx = 0;
    this.vy = 0;
    return ride;
  },

  rideStats() {
    return this.ride ? this.ride.stats : null;
  },

  update(dt) {
    // Asleep or scene-frozen: the body does not walk.
    // Velocity is zeroed so nothing downstream (draw,
    // recorder, encounters) sees a held body in motion;
    // position and facing stay as dealt.
    if (this.sleeping || this.frozen) {
      this.vx = 0;
      this.vy = 0;
      return;
    }

    const move = Input.getMoveVector();
    let moveX = move.x;
    let moveY = move.y;
    const magnitude = Math.hypot(moveX, moveY);

    if (magnitude > 1) {
      moveX /= magnitude;
      moveY /= magnitude;
    }

    // TOPOGRAPHY (2026-11-23): the ground pushes back — moving
    // uphill costs speed, downhill pays it back, bounded in
    // elevation.js (0.5x..1.35x). One factor for feet and rides
    // alike, sampled from the real elevation grid at the body's
    // position; 1 (no effect) until the grid loads.
    const slopeF = slopeSpeedFactor(this.x, this.y, moveX, moveY);

    if (this.ride) {
      // U-047 RIDES PHYSICS: the mounted ride's own numbers
      // move the body — velocity APPROACHES the desired
      // velocity (input direction x the ride's top speed,
      // in the world's pixels-per-metre scale, weather-
      // factored for wheeled rides per U-050) at the ride's
      // acceleration, in both directions: speeding up and
      // braking cost the same rate, so a BMX takes its
      // topSpeed/accel seconds to reach full speed and a
      // wheelchair creeps at its own 0.5 m/s. No roll
      // anywhere: same ride, same street, same weather,
      // same motion (chance doctrine — physics is input).
      const stats = this.ride.stats;
      const weather = this.ride.wheeled === false ? 1 : this.rideWeatherFactor;
      const wantX = moveX * stats.topSpeedPxS * weather * slopeF;
      const wantY = moveY * stats.topSpeedPxS * weather * slopeF;
      const gapX = wantX - this.vx;
      const gapY = wantY - this.vy;
      const gap = Math.hypot(gapX, gapY);
      const step = stats.accelPxS2 * Math.max(0, dt);
      if (gap <= step || gap === 0) {
        this.vx = wantX;
        this.vy = wantY;
      } else {
        this.vx += (gapX / gap) * step;
        this.vy += (gapY / gap) * step;
      }
    } else {
      this.vx = moveX * CONFIG.PLAYER.speed * slopeF;
      this.vy = moveY * CONFIG.PLAYER.speed * slopeF;
    }

    if (moveX !== 0 || moveY !== 0) {
      if (Math.abs(moveX) > Math.abs(moveY)) {
        this.facing = moveX < 0 ? 'left' : 'right';
      } else {
        this.facing = moveY < 0 ? 'up' : 'down';
      }
      this.walkT += dt;
    } else {
      this.walkT = 0;
    }

    // U-021 COLLISION emission: this is the receipt's exact
    // site — the axis is known here and nowhere else, at the
    // moment canOccupy() refuses the step and the axis
    // velocity is zeroed. Emitted only when movement on that
    // axis was actually attempted (velocity non-zero), with
    // the position the body stayed at.
    const nextX = this.x + this.vx * dt;
    if (canOccupy(nextX, this.y)) {
      this.x = nextX;
    } else {
      if (this.vx !== 0) {
        gameBus.emit(BUS_EVENTS.COLLISION, { axis: 'x', x: this.x, y: this.y });
      }
      this.vx = 0;
    }

    const nextY = this.y + this.vy * dt;
    if (canOccupy(this.x, nextY)) {
      this.y = nextY;
    } else {
      if (this.vy !== 0) {
        gameBus.emit(BUS_EVENTS.COLLISION, { axis: 'y', x: this.x, y: this.y });
      }
      this.vy = 0;
    }
  },

  draw(ctx, camera = { x: 0, y: 0 }) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.imageSmoothingEnabled = false;

    // PAID ART (2026-12-31): the operator's sliced EV player sprite
    // drives the render. The fillRect figure below stays as the
    // silhouette fallback for when the sprite has not loaded.
    const wf = Math.floor(this.walkT * 6) % 2;
    const pspr = Sprites.get('player', this.facing, wf) || Sprites.get('player', this.facing, 0);
    if (pspr && pspr.width && pspr.height) {
      const ph = 74, pw = Math.round(ph * pspr.width / pspr.height);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 11, pw * 0.32, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(pspr, Math.round(-pw / 2), 11 - ph, pw, ph);
      ctx.restore();
      return;
    }

    // Closure Lane F, Unit 4: the figure paints from the
    // appearance module — the chosen look's six slots, and
    // the store outfit (if owned) re-trims the torso. Look #1
    // is this figure's original literals, so an uncustomised
    // runner renders exactly as before. The backing rects and
    // the face ink stay literal: they are the silhouette.
    const appearance = currentAppearance();
    const look = appearance.look;
    const outfit = appearance.cosmetics.outfit;
    const outfitBody = outfit && outfit.render ? outfit.render.body : null;
    const outfitTrim = outfit && outfit.render ? outfit.render.trim : null;
    const outfitTitle = outfit && outfit.render ? outfit.render.title : null;

    // RENDERER-SPEC §4.2: the detailed figure — authored
    // 96x128, displayed 48x64. The feet line is unchanged
    // (boot soles at +11, the collision centre's own mark);
    // the figure grows UP from it. The cap carries the 'EV'
    // mark in 3x5 pixel letters and the torso a chest emblem:
    // at this scale the merch reads at street distance, which
    // is the entire point of the canvas.
    const trim = outfitTrim || look.trim;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-17, 9, 34, 5);

    ctx.fillStyle = look.boots;
    ctx.fillRect(-14, 5, 12, 6);
    ctx.fillRect(2, 5, 12, 6);

    ctx.fillStyle = look.pants;
    ctx.fillRect(-12, -8, 10, 14);
    ctx.fillRect(2, -8, 10, 14);

    ctx.fillStyle = '#17151f';
    ctx.fillRect(-16, -30, 32, 24);
    ctx.fillStyle = outfitBody || look.torso;
    ctx.fillRect(-14, -30, 28, 22);
    ctx.fillStyle = trim;
    ctx.fillRect(-12, -28, 5, 18);
    // The chest emblem (front only — the back gets the panel).
    if (this.facing !== 'up') {
      ctx.fillStyle = '#17151f';
      ctx.fillRect(3, -26, 9, 9);
      ctx.fillStyle = trim;
      ctx.fillRect(5, -24, 2, 2);
      ctx.fillRect(8, -24, 2, 2);
      ctx.fillRect(6, -21, 3, 2);
    } else {
      ctx.fillStyle = trim;
      ctx.fillRect(-2, -28, 4, 18);
    }
    ctx.fillStyle = outfitBody || look.torso;
    ctx.fillRect(-19, -27, 5, 15);
    ctx.fillRect(14, -27, 5, 15);
    ctx.fillStyle = look.skin;
    ctx.fillRect(-19, -13, 5, 5);
    ctx.fillRect(14, -13, 5, 5);

    ctx.fillStyle = '#17151f';
    ctx.fillRect(-12, -53, 24, 21);
    ctx.fillStyle = look.skin;
    ctx.fillRect(-10, -50, 20, 16);
    // The cap: crown in the look's hair slot, brim by facing.
    ctx.fillStyle = look.hair;
    ctx.fillRect(-12, -53, 24, 9);
    if (this.facing === 'down') ctx.fillRect(-14, -45, 28, 4);
    else if (this.facing === 'left') ctx.fillRect(-16, -45, 10, 4);
    else if (this.facing === 'right') ctx.fillRect(6, -45, 10, 4);

    ctx.fillStyle = '#24202a';
    if (this.facing === 'up') {
      ctx.fillStyle = look.hair;
      ctx.fillRect(-10, -50, 20, 16);
      ctx.fillStyle = '#56353a';
      ctx.fillRect(-4, -38, 8, 3);
    } else if (this.facing === 'left') {
      ctx.fillRect(-8, -44, 3, 3);
      ctx.fillRect(-9, -39, 4, 2);
    } else if (this.facing === 'right') {
      ctx.fillRect(5, -44, 3, 3);
      ctx.fillRect(5, -39, 4, 2);
    } else {
      ctx.fillRect(-6, -44, 3, 3);
      ctx.fillRect(3, -44, 3, 3);
      ctx.fillRect(-2, -38, 5, 2);
      // The 'EV' mark on the cap's front panel, in the trim —
      // the store's retrim re-skins the mark with the outfit.
      ctx.fillStyle = '#17151f';
      ctx.fillRect(-6, -52, 12, 7);
      ctx.fillStyle = trim;
      for (const [px, py] of EV_MARK) ctx.fillRect(-4 + px, -51 + py, 1, 1);
    }

    // The store fold, worn: an owned title rides over the
    // head (the outfit's own lettering beats the title SKU's),
    // and the pigeon — if the fold says you keep one — rides
    // the shoulder. Same fold that dresses ghosts; the living
    // finally get what the dead already had.
    const wornTitle = outfitTitle
      || (appearance.cosmetics.title && appearance.cosmetics.title.render
        ? appearance.cosmetics.title.render.title : null);
    if (wornTitle) {
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5d76e';
      ctx.fillText(wornTitle, 0, -60);
    }
    if (appearance.cosmetics.companion) {
      ctx.fillStyle = '#8d9299';
      ctx.fillRect(15, -38, 11, 7);
      ctx.fillStyle = '#c0c6cc';
      ctx.fillRect(24, -41, 5, 5);
      ctx.fillStyle = '#e8871e';
      ctx.fillRect(29, -39, 3, 2);
    }

    ctx.restore();
  },
};

// ----------------------------------------------------------------
// U-022 — SAVE CONTRACT SCHEMA (WO-05).
//
// The player state — position, inventory, status — as a
// contract, not a dump of the live object:
//
//   { position: { x, y }, facing,
//     status: { health, sanity, sleep, battery },
//     inventory: { cash, items: [{ id, count }] } }
//
// canonicalPlayerState() renders a state as canonical JSON
// (keys sorted at every depth, inventory items merged and
// sorted by id): the same state produces the same byte
// string whatever order its keys were inserted in, and those
// bytes are exactly what an Ed25519 signature covers —
// signPlayerState() wraps the state in a WO-102 Noter
// envelope (sync.js's signer), and verifyPlayerState()
// checks one against the signer's public key, following the
// papers.js verification shape.
//
// Persistence rides systems/save.js's versioned envelope —
// never a second envelope. The payload inside is versioned
// under the schema's own name (config.js PLAYER_STATE_SCHEMA):
//
//   { schema: 'skidz.player-state', schemaVersion: 1, state }
//
// loadPlayerState() refuses what it cannot read honestly,
// mirroring save.js's rules: a newer schemaVersion is
// refused, never guessed at. A payload with no schema stamp
// is a legacy plain state and migrates: either the schema
// shape written before the stamp existed, or the raw live
// Player shape ({ x, y, facing, stats }). Anything else
// loads as null.

export const PLAYER_STATE_KEY = 'skidz.player-state.v1';

// Schema migrations, keyed by the version they migrate FROM
// (the save.js pattern).
//
// Migration 1 -> 2 (v13.1, F-14): the life-size world. Version
// 1 positions are pixels of the pre-v13 frame (8 px/m, spawn
// at 1206.777, 2718.774 — the jam frame the playtest baseline
// was measured against). The v13 frame is 32 px/m and its
// spawn (Map.spawnPoints[0], the same named corner: Hastings
// at Cambie) sits at the converted anchor; both frames share
// that corner and orientation, so a v1 position converts by
// scaling its offset from the old spawn by exactly 4 and
// re-anchoring on the new one. Cross-check on a second known
// point: the old Hastings band centre (y 2662) converts to
// 137107.5; the compiled band centre is 137110.6 (the old
// figure was itself rounded). Anything that does not convert
// to a finite in-world position re-seats at spawn — a
// returning player keeps stats and inventory either way;
// only the frame-bound field changes.
const PRE_LIFESIZE_FRAME = { spawnX: 1206.777, spawnY: 2718.774, scale: 4 };
const PLAYER_STATE_MIGRATIONS = {
  1: (state) => {
    const s = isPlainObject(state) ? state : {};
    const pos = isPlainObject(s.position) ? s.position : {};
    const anchor = (Map.spawnPoints && Map.spawnPoints[0]) || { x: 0, y: 0 };
    let x = anchor.x + (finiteOr(pos.x, PRE_LIFESIZE_FRAME.spawnX) - PRE_LIFESIZE_FRAME.spawnX) * PRE_LIFESIZE_FRAME.scale;
    let y = anchor.y + (finiteOr(pos.y, PRE_LIFESIZE_FRAME.spawnY) - PRE_LIFESIZE_FRAME.spawnY) * PRE_LIFESIZE_FRAME.scale;
    if (!Number.isFinite(x) || !Number.isFinite(y)
      || x < 0 || y < 0
      || (Map.width && x > Map.width) || (Map.height && y > Map.height)) {
      x = anchor.x; y = anchor.y;
    }
    return { ...s, position: { x, y } };
  },
};

// canonical(): byte-identical copy of the sync/governor
// primitive (the established pattern — all copies swap
// together when ref-hash-seal lands, spec 6.2).
function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
}

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function finiteOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function b64urlToBytes(text) {
  if (typeof text !== 'string' || !text) return null;
  try {
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

// Inventory is part of the contract even though the live
// Player carries none (the economy layer owns it): cash in
// whole cents, items merged by id and sorted, so two
// inventories holding the same things normalize identically.
export function normalizeInventory(inventory) {
  const inv = isPlainObject(inventory) ? inventory : {};
  const items = Array.isArray(inv.items) ? inv.items : [];
  // (A plain object, not a Map: this module imports the
  // game's Map module under that name.)
  const byId = Object.create(null);
  for (const item of items) {
    if (!isPlainObject(item) || typeof item.id !== 'string' || !item.id) continue;
    const count = Math.floor(finiteOr(item.count, 0));
    if (count <= 0) continue;
    byId[item.id] = (byId[item.id] || 0) + count;
  }
  return {
    cash: Math.max(0, Math.floor(finiteOr(inv.cash, 0))),
    items: Object.keys(byId).sort().map((id) => ({ id, count: byId[id] })),
  };
}

// Any state-shaped input -> the one contract shape. Missing
// fields take the CONFIG.PLAYER starting values; unknown
// fields do not survive (the contract is closed).
export function normalizePlayerState(state) {
  const s = isPlainObject(state) ? state : {};
  const pos = isPlainObject(s.position) ? s.position : {};
  const status = isPlainObject(s.status) ? s.status : {};
  return {
    position: { x: finiteOr(pos.x, 0), y: finiteOr(pos.y, 0) },
    facing: typeof s.facing === 'string' ? s.facing : 'down',
    status: {
      health: finiteOr(status.health, CONFIG.PLAYER.health),
      sanity: finiteOr(status.sanity, CONFIG.PLAYER.sanity),
      sleep: finiteOr(status.sleep, CONFIG.PLAYER.sleep),
      battery: finiteOr(status.battery, CONFIG.PLAYER.battery),
    },
    inventory: normalizeInventory(s.inventory),
  };
}

// The live object (or anything shaped like it) -> contract
// state. Inventory comes from the caller's economy surface
// when it has one; the live Player's own `inventory` field
// is read if a host attached one.
export function snapshotPlayerState(source = Player, { inventory } = {}) {
  return normalizePlayerState({
    position: { x: source.x, y: source.y },
    facing: source.facing,
    status: { ...source.stats },
    inventory: inventory !== undefined ? inventory : source.inventory,
  });
}

// Contract state -> the live object (or a stand-in shaped
// like it). Returns the target for chaining.
export function applyPlayerState(state, target = Player) {
  const s = normalizePlayerState(state);
  target.x = s.position.x;
  target.y = s.position.y;
  target.facing = s.facing;
  if (!isPlainObject(target.stats)) target.stats = {};
  target.stats.health = s.status.health;
  target.stats.sanity = s.status.sanity;
  target.stats.sleep = s.status.sleep;
  target.stats.battery = s.status.battery;
  return target;
}

// The signable form: canonical JSON of the normalized state.
// Stable across key insertion order by construction — the
// test builds the same state two ways and compares bytes.
export function canonicalPlayerState(state) {
  return canonical(normalizePlayerState(state));
}

export function playerStateBytes(state) {
  return new TextEncoder().encode(canonicalPlayerState(state));
}

// Persist through save.js's envelope (offline persistence is
// the storage adapter's local store). Returns the envelope.
export function savePlayerState(storage, state, { key = PLAYER_STATE_KEY, now = Date.now() } = {}) {
  return saveSlot(storage, key, {
    schema: PLAYER_STATE_SCHEMA.name,
    schemaVersion: PLAYER_STATE_SCHEMA.version,
    state: normalizePlayerState(state),
  }, now);
}

// A payload with no schema stamp: either the schema shape
// written before the stamp existed, or the raw live Player
// shape. Both migrate; anything else is not a player state.
function legacyPlayerState(data) {
  if (!isPlainObject(data)) return null;
  if (isPlainObject(data.position) && isPlainObject(data.status)) {
    return normalizePlayerState(data);
  }
  if (Number.isFinite(data.x) && Number.isFinite(data.y) && isPlainObject(data.stats)) {
    return normalizePlayerState({
      position: { x: data.x, y: data.y },
      facing: data.facing,
      status: data.stats,
      inventory: data.inventory,
    });
  }
  return null;
}

// -> { state, migratedFrom } or null. migratedFrom is null
// for a clean current save, 'legacy-plain' for an unstamped
// payload, or the schema version a migration started from.
export function loadPlayerState(storage, { key = PLAYER_STATE_KEY } = {}) {
  const loaded = loadSlot(storage, key);
  if (!loaded) return null;
  const data = loaded.data;
  if (isPlainObject(data) && data.schema === PLAYER_STATE_SCHEMA.name) {
    if (!Number.isInteger(data.schemaVersion)) return null;
    if (data.schemaVersion > PLAYER_STATE_SCHEMA.version) return null; // from the future
    let state = data.state;
    let version = data.schemaVersion;
    const from = version;
    while (version < PLAYER_STATE_SCHEMA.version) {
      const step = PLAYER_STATE_MIGRATIONS[version];
      if (!step) return null;
      state = step(state);
      version += 1;
    }
    if (!isPlainObject(state)) return null;
    return {
      state: normalizePlayerState(state),
      migratedFrom: from === PLAYER_STATE_SCHEMA.version ? null : from,
    };
  }
  const legacy = legacyPlayerState(data);
  if (legacy) return { state: legacy, migratedFrom: 'legacy-plain' };
  return null;
}

// Sign a state with the account identity (WO-102): the
// normalized state rides as the content of a Noter envelope
// on the account's player-state stream, signed by sync.js's
// signer — the content hash and the Ed25519 signature cover
// the canonical state bytes.
export async function signPlayerState(signer, state, { position = 1, now = Date.now() } = {}) {
  return signer.sign({
    kind: 'player-state',
    streamKey: `${signer.identity.accountId}:player-state`,
    position,
    content: normalizePlayerState(state),
    now,
  });
}

// Verify a signed player state before trusting it (the
// papers.js shape): the envelope's content hash must cover
// its content, the content must be exactly a contract state
// (canonical form of its own normalization — no extra fields
// ride along), and the Ed25519 signature must verify against
// the signer's public key (the JWK x value sync.js carries).
export async function verifyPlayerState(envelope, publicKeyX) {
  if (!isPlainObject(envelope) || envelope.kind !== 'player-state' || !isPlainObject(envelope.content)) {
    return { ok: false, code: 'player-state-unverifiable' };
  }
  if (envelope.content_hash !== contentHash(envelope.content)) {
    return { ok: false, code: 'player-state-hash-mismatch' };
  }
  if (canonical(normalizePlayerState(envelope.content)) !== canonical(envelope.content)) {
    return { ok: false, code: 'player-state-shape-mismatch' };
  }
  if (typeof publicKeyX !== 'string' || !publicKeyX) {
    return { ok: false, code: 'player-state-unverifiable' };
  }
  const sigBytes = b64urlToBytes(envelope.signature);
  if (!sigBytes || sigBytes.length !== 64) return { ok: false, code: 'player-state-signature-mismatch' };
  let key;
  try {
    key = await globalThis.crypto.subtle.importKey(
      'jwk', { kty: 'OKP', crv: 'Ed25519', x: publicKeyX, ext: true },
      { name: 'Ed25519' }, false, ['verify'],
    );
  } catch {
    return { ok: false, code: 'player-state-unverifiable' };
  }
  const { signature, ...unsigned } = envelope;
  void signature;
  let valid = false;
  try {
    valid = await globalThis.crypto.subtle.verify(
      'Ed25519', key, sigBytes, new TextEncoder().encode(canonical(unsigned)),
    );
  } catch {
    return { ok: false, code: 'player-state-signature-mismatch' };
  }
  return valid ? { ok: true, state: clone(envelope.content) } : { ok: false, code: 'player-state-signature-mismatch' };
}

// --- log off, dug, safe cash (U-040) -------------------
// The package's logoff event, re-expressed under the
// chance doctrine (docs/CHANCE-DOCTRINE.md). The
// package rolled it: log off carrying $50, return to
// find a randomized 70% gone and the surviving 30% in
// the locker. A flat percentage deciding what the
// street took while you were gone is exactly the
// banned output roll, so as built the away night is
// DEALT and SIMULATED by the same machinery that
// resolves any sleeper (sleep.js simulateNight): the
// diggers dealt onto their routes search the spot the
// character was left in, detection accumulates from
// exposure over time, and a dig fires only when the
// simulation crosses — every loss names its digger,
// route, hour and exposure, and the same dealt night
// at the same spot replays to the same partition.
// What a dig DOES once it lands is unchanged
// (stain.js digSleeper: 10–90% of the cash on hand,
// doctrine §2's named remainder).
// What survives on hand is then swept into the
// account's SAFE-CASH VAULT — the locker principle
// (§3.7) applied to cash. The package put the locker
// in player.js; the standing GAP-1 ruling puts it on
// the ACCOUNT (stain.js's model), and the vault
// follows it: safeCash lives on the account record,
// digs and death only ever receive the character, so
// vaulted cash cannot be dug and does not die with
// the character. The partition always conserves:
// cashBefore = stolen + swept, and the character
// returns with empty pockets — what they kept is in
// the vault, what they lost has names. A quiet dealt
// night (nobody reaches the spot) loses nothing; a
// street collapse on a bad night can lose most of
// it. The 70/30 in the package text is one outcome
// its banned roll could produce, not a rate.
// The economy book, when handed in, logs every dig
// and the sweep as sealed dug events (v1-economy.js
// recordDugEvent) — the package's bloodstain log,
// hash-sealed in the transactions array.
export function sleepAndDug({
  account, character, placement, night = null, seed = 0,
  at = 0, replayRefFor = null, dials, economy = null,
} = {}) {
  if (!account || !character || !placement) {
    throw new Error('sleepAndDug needs an account, a character, and a placement');
  }
  const cashBefore = character.cash;
  const report = simulateNight({
    account, character, placement, night, seed, at, replayRefFor, dials,
  });
  const stolen = report.totalStolen;
  const swept = character.cash;
  if (swept > 0) {
    account.safeCash = (Number.isFinite(account.safeCash) ? account.safeCash : 0) + swept;
    character.cash = 0;
  }
  const partition = {
    cashBefore,
    stolen,
    swept,
    safeCash: Number.isFinite(account.safeCash) ? account.safeCash : 0,
    dug: report.dug,
    digs: report.digs,
    movedOn: report.movedOn,
    report,
  };
  if (economy) {
    const source = `sleep:${placement.spotId || placement.kind}`;
    let purse = cashBefore;
    for (const dig of report.digs) {
      const purseBefore = purse;
      purse -= dig.stolen;
      economy.recordDugEvent({
        at: at + dig.hour,
        source,
        dug: {
          kind: 'dig', diggerId: dig.diggerId, diggerName: dig.diggerName,
          routeId: dig.routeId, hour: dig.hour, exposure: dig.exposure,
          stolen: dig.stolen, fraction: dig.fraction,
          purseBefore, purseAfter: purse, cause: dig.cause,
        },
      });
    }
    if (swept > 0) {
      economy.recordDugEvent({
        at,
        source,
        dug: {
          kind: 'sweep', swept, safeCashAfter: partition.safeCash,
          spotId: placement.spotId || null, tier: placement.tier,
        },
      });
    }
  }
  return partition;
}
