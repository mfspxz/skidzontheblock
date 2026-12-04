import { particleCap } from './compat.js';
// Owns screen feedback and visual effects: trauma screen shake, hit
// flashes, particle bursts, spray splatter, floating text, hitstop.
//
// Wired into main.js since U-009:
//   import { Juice } from './juice.js';
//   update:  Juice.update(dt);                       // after V1.update
//   draw:    Juice.applyShake(ctx);                  // before Map.draw
//            ... Map.draw / V1.draw / Player.draw ...
//            Juice.drawWorld(ctx, camera);           // world-space fx
//            Juice.restoreShake(ctx);                // after world draw
//            Juice.drawScreen(ctx, canvas.width, canvas.height);
// Callers fire effects from gameplay code, e.g.:
//   Juice.shake(0.35); Juice.burst(Player.x, Player.y, { color: '#ff2e9a' });
//   Juice.flashRect(x, y, w, h); Juice.floater(x, y - 20, '+$20');
//   Juice.splatter(wallX, wallY, '#28d6dc'); Juice.hitstop(0.05);

const MAX_PARTICLES = 420; // full-tier ceiling; the live cap is compat.particleCap()
const MAX_SPLATS = 90;
const MAX_FLOATERS = 24;
const MAX_FLASH_RECTS = 32;
const SHAKE_MAX_PX = 14;

// --- visual identity (WO-X06 art pass) ------------------------------
// One palette discipline for the whole client. The source of truth
// is style.css :root (U-008): CRT phosphor + newsprint + graffiti
// halftone — Cute City pink/green on near-black, per spec §9.4
// (16-bit; Chinatown neon against rain-dark streets). ui.js imports
// this same PALETTE; no module keeps a private colour set anymore.
// Faction coding is NOT here: it stays Okabe–Ito + glyph + shape in
// ui.js FACTION_CODING, never colour-only.
export const PALETTE = {
  ink: '#07060b',       // CSS --ink: near-black ground
  background: '#0b0a10', // CSS --background
  panel: '#12101c',     // CSS --panel
  paper: '#f3ecd9',     // CSS --paper: newsprint text
  paperDim: '#cfc5a5',  // CSS --paper-dim: muted newsprint
  pink: '#ff2e9a',      // CSS --pink: Cute City pink
  pinkHot: '#ff5fb4',   // CSS --pink-hot
  green: '#46ff7d',     // CSS --green: phosphor green
  greenDim: '#1fae52',  // CSS --green-dim
  danger: '#ef1e50',    // CSS --danger (hurt vignette below)
  neon: '#28d6dc',      // Chinatown neon cyan (spray palette, U-008)
  orange: '#ff941f',    // spray orange (U-008)
  yellow: '#f5e84a',    // spray yellow (U-008)
};

// The spray-can rack: identity neon only.
const SPLAT_COLORS = [PALETTE.pink, PALETTE.green, PALETTE.neon, PALETTE.orange, PALETTE.yellow];

const reducedMotion = typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX_SCALE = reducedMotion ? 0.25 : 1;

let trauma = 0;
let shakeX = 0;
let shakeY = 0;
let shakeRot = 0;
let hitstopLeft = 0;
let flashColor = '#ffffff';
let flashAlpha = 0;
let flashDecay = 0;
let hurtAlpha = 0;

const particles = [];
const splats = [];
const floaters = [];
const flashRects = [];

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pick(list) {
  return list[(Math.random() * list.length) | 0];
}

// --- triggers ---------------------------------------------------------------

function shake(amount) {
  trauma = Math.min(1, trauma + amount * FX_SCALE);
}

function hitstop(seconds) {
  if (!reducedMotion) hitstopLeft = Math.max(hitstopLeft, seconds);
}

// 1 while frozen, so the loop can scale dt: dt * Juice.timeScale().
function timeScale() {
  return hitstopLeft > 0 ? 0 : 1;
}

function flash(color = '#ffffff', alpha = 0.55, duration = 0.18) {
  flashColor = color;
  flashAlpha = Math.max(flashAlpha, alpha * FX_SCALE);
  flashDecay = flashAlpha / Math.max(duration, 0.01);
}

// Red edge-pulse for player damage; independent of flash().
function hurt() {
  hurtAlpha = Math.max(hurtAlpha, 0.85 * FX_SCALE);
  shake(0.3);
}

// White-hot overlay quad over a world-space rect (an entity that got hit).
function flashRect(x, y, width, height, color = '#ffffff', duration = 0.12) {
  if (flashRects.length >= MAX_FLASH_RECTS) flashRects.shift();
  flashRects.push({ x, y, width, height, color, alpha: 0.9, decay: 0.9 / Math.max(duration, 0.01) });
}

function burst(x, y, options = {}) {
  const count = Math.min(options.count ?? 14, particleCap() - particles.length);
  const color = options.color || pick(SPLAT_COLORS);
  const speed = options.speed ?? 190;
  const size = options.size ?? 3;
  const life = options.life ?? 0.5;
  const gravity = options.gravity ?? 320;
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = rand(0.25, 1) * speed;
    particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - speed * 0.25,
      life: rand(0.6, 1) * life,
      maxLife: life,
      size: rand(0.6, 1.4) * size,
      color: Math.random() < 0.3 ? pick(SPLAT_COLORS) : color,
      gravity,
    });
  }
}

// Spray-paint hit: a splat of irregular blobs that lingers and fades,
// plus drips that run down before drying. World coordinates.
function splatter(x, y, color = pick(SPLAT_COLORS), radius = 16) {
  const blobs = 9 + (Math.random() * 6) | 0;
  for (let i = 0; i < blobs; i += 1) {
    if (splats.length >= MAX_SPLATS) splats.shift();
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * radius;
    splats.push({
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist * 0.8,
      r: rand(1.5, 5.5),
      color,
      alpha: rand(0.5, 0.95),
      life: rand(2.5, 4),
      maxLife: 4,
      drip: 0,
    });
  }
  const drips = 2 + (Math.random() * 3) | 0;
  for (let i = 0; i < drips; i += 1) {
    if (splats.length >= MAX_SPLATS) splats.shift();
    splats.push({
      x: x + rand(-radius, radius) * 0.6,
      y: y + rand(-4, 4),
      r: rand(1.2, 2.4),
      color,
      alpha: 0.9,
      life: rand(2.5, 4),
      maxLife: 4,
      drip: rand(10, 30),
    });
  }
  burst(x, y, { count: 8, color, speed: 120, size: 2, life: 0.3, gravity: 60 });
}

// Rising world-space text: "+$20", "BURNED", "6 UP", ...
function floater(x, y, text, color = PALETTE.yellow) {
  if (floaters.length >= MAX_FLOATERS) floaters.shift();
  floaters.push({ x, y, text: String(text), color, life: 0.9, maxLife: 0.9 });
}

function clear() {
  trauma = 0;
  hitstopLeft = 0;
  flashAlpha = 0;
  hurtAlpha = 0;
  particles.length = 0;
  splats.length = 0;
  floaters.length = 0;
  flashRects.length = 0;
}

// --- per-frame --------------------------------------------------------------

function update(dt) {
  if (hitstopLeft > 0) hitstopLeft = Math.max(0, hitstopLeft - dt);
  trauma = Math.max(0, trauma - dt * 1.6);
  const mag = trauma * trauma * SHAKE_MAX_PX;
  shakeX = rand(-mag, mag);
  shakeY = rand(-mag, mag);
  shakeRot = rand(-1, 1) * trauma * trauma * 0.012;

  if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - flashDecay * dt);
  if (hurtAlpha > 0) hurtAlpha = Math.max(0, hurtAlpha - dt * 1.8);

  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles[i] = particles[particles.length - 1];
      particles.pop();
      continue;
    }
    p.vy += p.gravity * dt;
    p.vx *= 0.98;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = splats.length - 1; i >= 0; i -= 1) {
    const s = splats[i];
    s.life -= dt;
    if (s.life <= 0) {
      splats.splice(i, 1);
      continue;
    }
    if (s.drip > 0) s.drip = Math.max(0, s.drip - dt * 14);
  }
  for (let i = floaters.length - 1; i >= 0; i -= 1) {
    const f = floaters[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
  for (let i = flashRects.length - 1; i >= 0; i -= 1) {
    const r = flashRects[i];
    r.alpha -= r.decay * dt;
    if (r.alpha <= 0) flashRects.splice(i, 1);
  }
}

// Wrap the world draw: applyShake ... restoreShake.
function applyShake(ctx) {
  ctx.save();
  if (trauma > 0) {
    ctx.translate(shakeX, shakeY);
    ctx.rotate(shakeRot);
  }
}

function restoreShake(ctx) {
  ctx.restore();
}

function drawWorld(ctx, camera = { x: 0, y: 0 }) {
  for (const s of splats) {
    const fade = Math.min(1, s.life / (s.maxLife * 0.4));
    ctx.globalAlpha = s.alpha * fade;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x - camera.x, s.y - camera.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.drip > 0) {
      ctx.fillRect(s.x - camera.x - s.r * 0.35, s.y - camera.y, s.r * 0.7, s.drip);
    }
  }
  ctx.globalAlpha = 1;

  for (const r of flashRects) {
    ctx.globalAlpha = Math.max(0, r.alpha);
    ctx.fillStyle = r.color;
    ctx.fillRect(r.x - camera.x, r.y - camera.y, r.width, r.height);
  }
  ctx.globalAlpha = 1;

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - camera.x - p.size / 2, p.y - camera.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  if (floaters.length) {
    ctx.font = '700 13px "Courier New", ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (const f of floaters) {
      const a = Math.max(0, f.life / f.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = PALETTE.panel;
      ctx.fillText(f.text, f.x - camera.x + 1.5, f.y - camera.y + 1.5);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x - camera.x, f.y - camera.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}

let vignette = null;
let vignetteKey = '';

function drawScreen(ctx, width = 960, height = 540) {
  if (flashAlpha > 0) {
    ctx.globalAlpha = flashAlpha;
    ctx.fillStyle = flashColor;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }
  if (hurtAlpha > 0) {
    const key = `${width}x${height}`;
    if (vignetteKey !== key) {
      vignetteKey = key;
      vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.36, width / 2, height / 2, height * 0.78);
      // PALETTE.danger (#ef1e50) as an edge pulse.
      vignette.addColorStop(0, 'rgba(239, 30, 80, 0)');
      vignette.addColorStop(1, 'rgba(239, 30, 80, 0.55)');
    }
    ctx.globalAlpha = hurtAlpha;
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }
}

function status() {
  return {
    trauma,
    hitstop: hitstopLeft > 0,
    particles: particles.length,
    splats: splats.length,
    floaters: floaters.length,
    flashRects: flashRects.length,
    reducedMotion,
  };
}

export const Juice = {
  PALETTE,
  shake,
  hitstop,
  timeScale,
  flash,
  hurt,
  flashRect,
  burst,
  splatter,
  floater,
  clear,
  update,
  applyShake,
  restoreShake,
  drawWorld,
  drawScreen,
  status,
};
