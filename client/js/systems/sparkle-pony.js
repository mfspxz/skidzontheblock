// One read-only, same-origin beacon. No player GPS or saved fixes.
import { Sprites } from '../assets.js';
import { DTES_DATA } from '../dtes-places.js';
import { project } from '../transit.js';

// Dec 31, 2026 22:30 through Jan 1, 2027 02:00 Pacific (exclusive).
const START = Date.parse('2027-01-01T06:30:00Z');
const END = Date.parse('2027-01-01T10:00:00Z');
const MAX_AGE = 60000, REFRESH = 10000;
const RIDER = 'ride:trike:mounted';
const GOLD = '#ffcf38', INK = '#170d1e', LIGHT = '#fffbd1';
const TAU = Math.PI * 2;
const LABEL = ['BEST SITTABLE FACE AND', 'THIRD WHEEL THAT', 'AWAYYYYS EPOD'];

function valid(ts, now) {
  return Number.isSafeInteger(ts) && ts >= START && ts <= now && now < END && now - ts < MAX_AGE;
}

export function readPony(data, now) {
  if (!data) return null;
  const { lat, lon, ts } = data;
  if (!valid(ts, now) || !Number.isFinite(lat) || Math.abs(lat) > 90 ||
      !Number.isFinite(lon) || Math.abs(lon) > 180) return null;
  return { ...project(lat, lon, DTES_DATA.meta), ts, coarse: data.coarse === true };
}

// The visible game loop drives refresh. A revoked or invalid fix clears
// both layers. No timers run between requests, no offline data is reused.
export function createPonyFeed(request, clock) {
  let point = null, next = 0, busy = false;
  async function poll() {
    busy = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await request('/api/pony', { cache: 'no-store', credentials: 'omit',
        redirect: 'error', referrerPolicy: 'no-referrer', signal: controller.signal });
      const data = res.status === 200 ? await res.json() : null;
      point = readPony(data, clock());
    } catch { point = null; }
    finally { clearTimeout(timeout); busy = false; }
  }
  return {
    tick() {
      const now = clock();
      if (!(now >= START && now < END)) { point = null; next = 0; return; }
      if (point && !valid(point.ts, now)) point = null;
      if (!busy && (now >= next || next - now > REFRESH)) {
        next = now + REFRESH;
        return poll();
      }
    },
    current() { return point && valid(point.ts, clock()) ? point : null; },
  };
}

const feed = createPonyFeed((...args) => fetch(...args), () => Date.now());

function star(ctx, x, y, phase) {
  const r = 3 + Math.round(2 * Math.sin(phase));
  ctx.fillStyle = GOLD;
  ctx.fillRect(x - r, y - 1, r * 2, 2);
  ctx.fillRect(x - 1, y - r, 2, r * 2);
  ctx.fillStyle = LIGHT;
  ctx.fillRect(x - 1, y - 1, 2, 2);
}

export function drawPonyWorld(ctx, camera) {
  if (typeof document === 'undefined' || document.hidden) return;
  feed.tick();
  const point = feed.current();
  if (!point) return;
  const x = point.x - camera.x, y = point.y - camera.y;
  if (x < -64 || x > camera.width + 64 || y < -15 || y > camera.height + 120) return;
  const t = Date.now() / 220;
  ctx.save();
  ctx.translate(x, y);
  ctx.imageSmoothingEnabled = false;
  ctx.beginPath();
  ctx.ellipse(0, 0, 37 + 2*Math.sin(t), 10, 0, 0, TAU);
  ctx.fillStyle = 'rgba(26,9,18,.68)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ground contact is row 88 of the 64 x 96 mounted trike.
  Sprites.draw(ctx, RIDER, -32, -88, 64, 96);
  star(ctx, -35, -55, t);
  star(ctx, 34, -28, t + 2);
  star(ctx, 26, -79, t + 4);
  ctx.fillStyle = INK;
  ctx.fillRect(-51, -108, 102, 17);
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.fillText(point.coarse ? 'PONY · APPROX' : 'SPARKLE PONY', 0, -99);
  ctx.restore();
}

function arrow(ctx, x, y, angle, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(23, 0); ctx.lineTo(-1, -18); ctx.lineTo(-1, -8);
  ctx.lineTo(-19, -8); ctx.lineTo(-19, 8); ctx.lineTo(-1, 8);
  ctx.lineTo(-1, 18); ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = LIGHT;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -4); ctx.lineTo(3, -4); ctx.lineTo(3, -8); ctx.lineTo(14, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawPonyMap(ctx, player, box) {
  const p = feed.current();
  if (!p || !Number.isFinite(player.x) || !Number.isFinite(player.y)) return;
  const { x, y, w, h, scale, offsetX, offsetY } = box;
  const dx = p.x - player.x, dy = p.y - player.y;
  const distance = Math.hypot(dx, dy) / DTES_DATA.meta.pixelsPerMeter;
  const angle = Math.atan2(dy, dx);
  const mx = offsetX + p.x * scale, my = offsetY + p.y * scale;
  const t = Date.now() / 220;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  // An off-map bearing is never drawn as a fake location at the edge.
  if (mx >= x && mx <= x + w && my >= y && my <= y + h) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx, my, 9 + Math.sin(t), 0, TAU);
    ctx.stroke();
    // Lift the icon above the anchor to preserve the player dot.
    Sprites.draw(ctx, RIDER, mx - 10, my < y + 34 ? my + 8 : my - 36, 20, 30);
  } else {
    const a = mx - (x + w/2), b = my - (y + h/2);
    const s = Math.min((w/2 - 12) / Math.abs(a), (h/2 - 12) / Math.abs(b));
    arrow(ctx, x + w/2 + a*s, y + h/2 + b*s, angle, .42);
  }
  ctx.restore();

  // Fixed under the map, clear of the player and prompts.
  ctx.save();
  ctx.translate(x - 9, y + h + 27);
  ctx.fillStyle = 'rgba(23,13,30,.97)';
  ctx.fillRect(0, 0, w + 18, 72);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  ctx.strokeRect(.5, .5, w + 17, 71);
  if (distance > 0.5) arrow(ctx, 33, 36, angle, 1 + .06*Math.sin(t));
  else Sprites.draw(ctx, RIDER, 13, 6, 40, 60);
  star(ctx, 11, 13, t);
  star(ctx, 53, 58, t + 2);
  star(ctx, 52, 10, t + 4);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = GOLD;
  const measure = distance > 999 ? (distance/1000).toFixed(1) + ' km' : Math.round(distance) + ' m';
  ctx.fillText('SPARKLE PONY · ' + (p.coarse ? 'APPROX ' : '') + measure, 65, 17, w - 55);
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = LIGHT;
  LABEL.forEach((line, i) => ctx.fillText(line, 65, 34 + 14*i));
  ctx.restore();
}
