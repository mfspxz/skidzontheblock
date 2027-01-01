import { TrafficPaint } from './systems/traffic-paint.js';
// GTA2 driving layer: jack the ambient fleet, heavy physics, pig pursuit consequences.
// Suspicion, arrest, and the LAW meter stay owned by the host loop (Lane B rule).
import { CONFIG } from './config.js';
import { Input } from './input.js';
import { Map as CityMap } from './map.js';
import { Player } from './player.js';
import { Entities } from './v1-entities.js';
import { V1 } from './v1.js';
import { Juice } from './juice.js';

const T = CONFIG.TILE;
const PXM = 32;

const TUNING = {
  car: { max: 420, accel: 280, turn: 2.6, grip: 7, health: 100 },
  taxi: { max: 440, accel: 300, turn: 2.7, grip: 7, health: 100 },
  cybertruck: { max: 480, accel: 340, turn: 2.2, grip: 8, health: 160 },
  ups: { max: 320, accel: 180, turn: 1.9, grip: 6, health: 140 },
  fedex: { max: 320, accel: 180, turn: 1.9, grip: 6, health: 140 },
  amazon: { max: 320, accel: 180, turn: 1.9, grip: 6, health: 140 },
  'canada-post': { max: 330, accel: 190, turn: 2.0, grip: 6, health: 130 },
  transport: { max: 300, accel: 140, turn: 1.5, grip: 5, health: 220 },
  'creepy-van': { max: 360, accel: 220, turn: 2.2, grip: 6, health: 120 },
  'spray-box': { max: 330, accel: 200, turn: 2.0, grip: 6, health: 130 },
  pedicab: { max: 200, accel: 220, turn: 3.2, grip: 9, health: 40 },
  winnebago: { max: 280, accel: 120, turn: 1.4, grip: 4.5, health: 300 },
};
const COLORS = {
  car: '#596773', taxi: '#ff941f', cybertruck: '#aeb6b3', ups: '#5c3a24',
  fedex: '#35145d', pedicab: '#f5e84a', amazon: '#23364a', 'canada-post': '#df3b35',
  transport: '#77717b', 'creepy-van': '#f1f0d8', 'spray-box': '#e927a9', winnebago: '#f1f0d8',
};
const NAMES = {
  cybertruck: 'Tesla Cybertruck', ups: 'UPS', fedex: 'FedEx', pedicab: 'MOTUS pedicab',
  amazon: 'Amazon truck', 'canada-post': 'Canada Post', transport: 'Transport truck',
  'creepy-van': 'Creepy white van', 'spray-box': 'Spray-paint box truck', taxi: 'Yellow-orange-black cab',
  winnebago: "DJ Sledge's Radio Raincheck",
};

let game = null;
let car = null;
const parked = [];
const skids = [];
const toasts = [];
const pedCooldown = new Map();
let radioCooldown = 0;
let smokeTimer = 0;

function toast(text, color = '#f3ecd9') {
  toasts.push({ text, color, t: 4 });
  if (toasts.length > 4) toasts.shift();
}

function suspicion() {
  const jam = V1.getDebugState().state;
  return jam ? jam.suspicion || 0 : 0;
}

function levelOf(s) {
  return s >= 100 ? 5 : s >= 80 ? 4 : s >= 60 ? 3 : s >= 40 ? 2 : s >= 20 ? 1 : 0;
}
const LEVEL_NAMES = ['unconcerned', 'watchful', 'suspicious', 'hostile', 'pursuing', 'lockdown'];

function solidAt(x, y) {
  return CityMap.isSolid(Math.floor(x / T), Math.floor(y / T));
}

function corners(v) {
  const c = Math.cos(v.angle), s = Math.sin(v.angle);
  const hl = v.lengthPx / 2, hw = v.widthPx / 2;
  return [
    [v.x + c * hl - s * hw, v.y + s * hl + c * hw],
    [v.x + c * hl + s * hw, v.y + s * hl - c * hw],
    [v.x - c * hl - s * hw, v.y - s * hl + c * hw],
    [v.x - c * hl + s * hw, v.y - s * hl - c * hw],
    [v.x + c * hl, v.y + s * hl],
  ];
}

function fitsAt(v, x, y) {
  const probe = { ...v, x, y };
  return corners(probe).every(([px, py]) => px > 0 && py > 0 && px < CityMap.width && py < CityMap.height && !solidAt(px, py));
}

function makeVehicle(type, x, y, angle) {
  const tune = TUNING[type] || TUNING.car;
  const long = type === 'transport' || type === 'winnebago';
  return {
    id: `gta2-${type}-${Math.round(x)}-${Math.round(y)}`,
    type, name: NAMES[type] || 'Car',
    x, y, angle, vx: 0, vy: 0,
    lengthPx: type === 'winnebago' ? 88 : long ? 52 : type === 'cybertruck' ? 38 : 30,
    widthPx: type === 'winnebago' ? 32 : long ? 22 : 18,
    health: tune.health, maxHealth: tune.health, tune,
    color: COLORS[type] || '#596773',
  };
}

function init(host) {
  game = host;
  const offsets = [[260, 0], [260, 80], [-260, 0], [0, 220], [340, 140], [-340, -100]];
  for (const [dx, dy] of offsets) {
    const x = Player.x + dx, y = Player.y + dy;
    const probe = makeVehicle('winnebago', x, y, 0);
    if (fitsAt(probe, x, y)) {
      parked.push(probe);
      break;
    }
  }
}

function candidates() {
  const list = [];
  for (const v of Entities.trafficList()) {
    if (v.active === false) continue;
    list.push({ v, source: 'traffic' });
  }
  for (const v of parked) list.push({ v, source: 'parked' });
  return list;
}

function nearest() {
  let best = null, bestD = 44 * 44;
  for (const cand of candidates()) {
    const d = (cand.v.x - Player.x) ** 2 + (cand.v.y - Player.y) ** 2;
    if (d < bestD) { bestD = d; best = cand; }
  }
  return best;
}

function jack(cand) {
  const v = cand.v;
  if (cand.source === 'traffic') {
    const taken = Entities.takeTraffic(v.id);
    if (!taken) return;
    car = makeVehicle(taken.type, taken.x, taken.y, taken.horizontal ? (taken.direction > 0 ? 0 : Math.PI) : (taken.direction > 0 ? Math.PI / 2 : -Math.PI / 2));
    car.vx = Math.cos(car.angle) * (taken.baseSpeed || 0) * 0.4;
    car.vy = Math.sin(car.angle) * (taken.baseSpeed || 0) * 0.4;
    game.addSuspicion(25);
    toast(`6up! 6up! Grand theft ${car.name.toLowerCase()} on the block.`, '#ff941f');
  } else {
    const idx = parked.indexOf(v);
    if (idx >= 0) parked.splice(idx, 1);
    car = v;
    if (v.type === 'winnebago') {
      toast('Sledge waves you off. "Radio Raincheck, broadcasting from a legally complicated Winnebago." The antenna is a coat hanger.', '#28d6dc');
    } else {
      game.addSuspicion(10);
      toast(`You slide into the ${v.name.toLowerCase()}. Somebody's cousin will notice.`, '#f5e84a');
    }
  }
  Player.ride = null;
  Juice.shake(0.25);
}

function exitCar() {
  const perp = car.angle + Math.PI / 2;
  const dist = car.widthPx / 2 + 14;
  for (const side of [1, -1]) {
    const x = car.x + Math.cos(perp) * dist * side;
    const y = car.y + Math.sin(perp) * dist * side;
    if (!solidAt(x - 6, y - 8) && !solidAt(x + 6, y + 8)) {
      Player.x = x; Player.y = y;
      break;
    }
  }
  car.vx = 0; car.vy = 0;
  parked.push(car);
  car = null;
}

function drive(dt) {
  if (Math.hypot(Player.x - car.x, Player.y - car.y) > 160) {
    parked.push(car);
    car = null;
    return;
  }
  const tune = car.tune;
  const wrecked = car.health <= 0;
  const max = wrecked ? tune.max * 0.25 : tune.max;
  const move = Input.getMoveVector();
  const throttle = -move.y;
  const steer = move.x;
  const handbrake = Input.isDown('action');

  const fx = Math.cos(car.angle), fy = Math.sin(car.angle);
  let speed = car.vx * fx + car.vy * fy;

  if (throttle > 0) {
    const push = tune.accel * throttle * Math.max(0.15, 1 - Math.max(0, speed) / max);
    car.vx += fx * push * dt; car.vy += fy * push * dt;
  } else if (throttle < 0) {
    if (speed > 30) { car.vx -= fx * 500 * dt; car.vy -= fy * 500 * dt; }
    else {
      const push = tune.accel * 0.5 * throttle;
      car.vx += fx * push * dt; car.vy += fy * push * dt;
      if (speed < -140) { car.vx = fx * -140; car.vy = fy * -140; }
    }
  }

  const steerScale = Math.min(1, Math.abs(speed) / 140) * Math.sign(speed || 1);
  car.angle += steer * tune.turn * steerScale * dt * (handbrake ? 1.5 : 1);

  const nfx = Math.cos(car.angle), nfy = Math.sin(car.angle);
  let fwd = car.vx * nfx + car.vy * nfy;
  let lat = car.vx * -nfy + car.vy * nfx;
  fwd *= Math.exp(-(handbrake ? 1.6 : 0.35) * dt);
  lat *= Math.exp(-(handbrake ? 1.8 : tune.grip) * dt);
  car.vx = nfx * fwd + -nfy * lat;
  car.vy = nfy * fwd + nfx * lat;
  speed = fwd;

  if (handbrake && Math.abs(speed) > 140) {
    const rx = car.x - nfx * car.lengthPx * 0.35, ry = car.y - nfy * car.lengthPx * 0.35;
    skids.push({ x1: rx - nfy * 7, y1: ry + nfx * 7, x2: rx + nfy * 7, y2: ry - nfx * 7, t: 8 });
    if (skids.length > 300) skids.shift();
  }

  const prevX = car.x, prevY = car.y;
  car.x += car.vx * dt; car.y += car.vy * dt;
  if (!fitsAt(car, car.x, car.y)) {
    const impact = Math.abs(speed);
    car.x = prevX; car.y = prevY;
    car.vx *= -0.25; car.vy *= -0.25;
    if (impact > 60) {
      car.health -= impact / 30;
      Juice.shake(Math.min(0.6, impact / 600));
      Juice.burst(car.x + nfx * car.lengthPx / 2, car.y + nfy * car.lengthPx / 2, { color: '#f5e84a', count: 6 });
    }
  }

  if (wrecked) {
    smokeTimer -= dt;
    if (smokeTimer <= 0) {
      smokeTimer = 0.4;
      Juice.burst(car.x, car.y, { color: '#77717b', count: 3, speed: 30, life: 0.8 });
    }
  }

  if (Math.abs(speed) > 120) {
    const bodies = Entities.populationBodies();
    for (const body of bodies) {
      if (!Number.isFinite(body.x)) continue;
      const cd = pedCooldown.get(body.id ?? body) || 0;
      if (cd > 0) continue;
      const dx = body.x - car.x, dy = body.y - car.y;
      const along = dx * nfx + dy * nfy;
      const across = dx * -nfy + dy * nfx;
      if (Math.abs(along) < car.lengthPx / 2 + 8 && Math.abs(across) < car.widthPx / 2 + 8) {
        pedCooldown.set(body.id ?? body, 3);
        game.registerAct('violence', body.x, body.y, 1.2);
        game.addSuspicion(25);
        Player.stats.sanity = Math.max(0, Player.stats.sanity - 8);
        Juice.burst(body.x, body.y, { color: '#ef1e50', count: 8 });
        Juice.shake(0.4);
        toast('You clipped a neighbor. The block SAW. The LAW meter heard.', '#ef1e50');
      }
    }
  }
  for (const [k, v] of pedCooldown) {
    if (v <= dt) pedCooldown.delete(k); else pedCooldown.set(k, v - dt);
  }

  Player.x = car.x; Player.y = car.y;
  Player.vx = car.vx; Player.vy = car.vy;
  const a = ((car.angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  Player.facing = a < Math.PI / 4 || a >= 7 * Math.PI / 4 ? 'right' : a < 3 * Math.PI / 4 ? 'down' : a < 5 * Math.PI / 4 ? 'left' : 'up';

  radioCooldown -= dt;
  if (suspicion() > 60 && radioCooldown <= 0) {
    radioCooldown = 8;
    toast('SODA! SODA! Goop Badger, Breeki, 7 up yo check yo sprite!', '#ff2e9a');
  }
}

function update(dt, host) {
  game = host;
  for (const t of toasts) t.t -= dt;
  while (toasts.length && toasts[0].t <= 0) toasts.shift();
  for (const s of skids) s.t -= dt;
  while (skids.length && skids[0].t <= 0) skids.shift();

  if (car) {
    if (Input.isPressed('interact')) { exitCar(); return; }
    drive(dt);
    return;
  }
  const cand = nearest();
  if (cand && Input.isPressed('interact')) jack(cand);
}

export function drawVehicle(ctx, v, driven) {
  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.angle);
  const { lengthPx, widthPx } = TrafficPaint.paintSize('traffic', v.type) ?? v;
  const hl = lengthPx / 2, hw = widthPx / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-hl + 2, -hw + 3, lengthPx, widthPx);
  ctx.fillStyle = v.color;
  ctx.fillRect(-hl, -hw, lengthPx, widthPx);
  ctx.fillStyle = 'rgba(23,20,38,0.85)';
  ctx.fillRect(hl * 0.1, -hw + 2, hl * 0.55, widthPx - 4);
  ctx.fillStyle = 'rgba(243,236,217,0.25)';
  ctx.fillRect(-hl * 0.7, -hw + 2, hl * 0.6, widthPx - 4);
  ctx.fillStyle = '#f5e84a';
  ctx.fillRect(hl - 3, -hw + 1, 3, 3);
  ctx.fillRect(hl - 3, hw - 4, 3, 3);
  ctx.fillStyle = '#ef1e50';
  ctx.fillRect(-hl, -hw + 1, 2, 3);
  ctx.fillRect(-hl, hw - 4, 2, 3);
  if (v.type === 'winnebago') {
    ctx.fillStyle = '#e927a9';
    ctx.fillRect(-hl, -2, lengthPx, 4);
    ctx.strokeStyle = '#aeb6b3';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-hl * 0.6, -hw);
    ctx.lineTo(-hl * 0.6 - 10, -hw - 14);
    ctx.stroke();
  }
  if (v.type === 'taxi') {
    ctx.fillStyle = '#171426';
    ctx.fillRect(-4, -3, 8, 6);
  }
  if (driven) {
    ctx.strokeStyle = '#ff2e9a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-hl - 2, -hw - 2, lengthPx + 4, widthPx + 4);
  }
  if (v.health <= 0) {
    ctx.fillStyle = 'rgba(23,20,38,0.55)';
    ctx.fillRect(-hl, -hw, lengthPx, widthPx);
  }
  ctx.restore();
}

function drawWorld(ctx, camera) {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  ctx.strokeStyle = 'rgba(10,8,14,0.5)';
  ctx.lineWidth = 3;
  for (const s of skids) {
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }
  for (const v of parked) drawVehicle(ctx, v, false);
  if (car) drawVehicle(ctx, car, true);
  ctx.restore();
}

function drawOverlay(ctx, topStack = 66) {
  if (game && game.state !== 'play') return;
  const width = ctx.canvas.width, height = ctx.canvas.height;
  const s = suspicion();
  const level = levelOf(s);
  ctx.save();
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(7,6,11,0.8)';
  // The grid HUD and status text occupy the original left-hand slot.
  // Keep the six lamps beside the status, clear of the right-hand minimap.
  ctx.save();
  ctx.translate(Math.round(width * 0.44) - 8, topStack + 8 - 72);
  ctx.fillRect(8, 72, 190, 30);
  ctx.fillStyle = '#cfc5a5';
  ctx.fillText('LAW', 14, 84);
  for (let i = 0; i < 6; i += 1) {
    const x = 54 + i * 16;
    ctx.fillStyle = i < level ? '#ff2e9a' : '#3a3548';
    ctx.beginPath();
    ctx.arc(x, 82, 5, 0, Math.PI * 2);
    ctx.fill();
    if (i < level) {
      ctx.fillStyle = '#171426';
      ctx.fillRect(x - 2, 81, 1.5, 2);
      ctx.fillRect(x + 1, 81, 1.5, 2);
    }
  }
  ctx.fillStyle = level >= 3 ? '#ef1e50' : '#cfc5a5';
  ctx.fillText(LEVEL_NAMES[level].toUpperCase(), 14, 98);

  ctx.restore();
  let y = topStack + 62;
  ctx.textAlign = 'center';
  for (const t of toasts) {
    const alpha = Math.min(1, t.t);
    ctx.fillStyle = `rgba(7,6,11,${0.8 * alpha})`;
    const w = Math.min(width - 40, t.text.length * 6.6 + 24);
    ctx.fillRect((width - w) / 2, y - 12, w, 18);
    ctx.fillStyle = t.color;
    ctx.globalAlpha = alpha;
    ctx.fillText(t.text.slice(0, 110), width / 2, y);
    ctx.globalAlpha = 1;
    y += 22;
  }

  if (car) {
    const speed = Math.abs(car.vx * Math.cos(car.angle) + car.vy * Math.sin(car.angle));
    const kmh = Math.round(speed / PXM * 3.6);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(7,6,11,0.8)';
    ctx.fillRect(width - 170, height - 64, 162, 56);
    ctx.fillStyle = '#46ff7d';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`${kmh} km/h`, width - 20, height - 40);
    ctx.fillStyle = '#3a3548';
    ctx.fillRect(width - 158, height - 30, 138, 6);
    ctx.fillStyle = car.health < 30 ? '#ef1e50' : '#ff941f';
    ctx.fillRect(width - 158, height - 30, 138 * Math.max(0, car.health) / car.maxHealth, 6);
    ctx.font = '10px "Courier New", monospace';
    ctx.fillStyle = '#cfc5a5';
    ctx.fillText(car.name.toUpperCase().slice(0, 26), width - 20, height - 14);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3ecd9';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText('E EXIT · SPACE HANDBRAKE · W/S THROTTLE · A/D STEER', width / 2, height - 12);
  } else {
    const cand = nearest();
    if (cand) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(7,6,11,0.85)';
      const label = cand.source === 'traffic' ? `E — JACK THE ${(cand.v.type || 'car').toUpperCase()}` : `E — TAKE THE ${cand.v.name.toUpperCase()}`;
      const w = label.length * 7.2 + 30;
      ctx.fillRect((width - w) / 2, height - 40, w, 24);
      ctx.fillStyle = '#f5e84a';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(label, width / 2, height - 24);
    }
  }
  ctx.restore();
}

export const GTA2 = {
  init, update, drawWorld, drawOverlay,
  get driving() { return car !== null; },
  get car() { return car; },
};