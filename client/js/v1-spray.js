import { Input } from './input.js';
import { Map } from './map.js';
import { Player } from './player.js';
import { AudioSFX } from './audio.js';

const PALETTE = ['#e927a9', '#28d6dc', '#ff941f', '#f5e84a', '#f1f0d8', '#171426'];
const COLOURS = ['PINK', 'CYAN', 'ORANGE', 'YELLOW', 'PAPER', 'INK'];
const PANEL = { x: 160, y: 88, width: 640, height: 360 };
const strokes = new globalThis.Map(); // built-in Map — the imported game Map shadows the global (U-007 repair)
let context = null;
let active = null;
const pointer = { x: 0, y: 0, down: false, sounded: false };

function releasePointer() {
  pointer.down = false;
  pointer.sounded = false;
}

function init(entityContext) {
  context = entityContext;
  const canvas = document.getElementById('game');
  canvas.addEventListener('pointerdown', event => {
    pointer.down = true;
    updatePointer(event);
  });
  canvas.addEventListener('pointermove', updatePointer);
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  window.addEventListener('blur', releasePointer);
}

function updatePointer(event) {
  const canvas = document.getElementById('game');
  const bounds = canvas.getBoundingClientRect();
  pointer.x = (event.clientX - bounds.left) * canvas.width / bounds.width;
  pointer.y = (event.clientY - bounds.top) * canvas.height / bounds.height;
  if (active && pointer.down) addPoint(pointer.x, pointer.y);
}

function pointSegmentDistance(point, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point.x - a[0], point.y - a[1]);
  const t = Math.max(0, Math.min(1, ((point.x - a[0]) * dx + (point.y - a[1]) * dy) / lengthSquared));
  return Math.hypot(point.x - a[0] - t * dx, point.y - a[1] - t * dy);
}

function nearestWall() {
  let result = null;
  let nearest = 42;
  for (const building of Map.buildings) {
    const bounds = building.bounds;
    if (Player.x < bounds.x - 50 || Player.x > bounds.x + bounds.width + 50 || Player.y < bounds.y - 50 || Player.y > bounds.y + bounds.height + 50) continue;
    for (let index = 0; index < building.points.length; index += 1) {
      const a = building.points[index];
      const b = building.points[(index + 1) % building.points.length];
      const current = pointSegmentDistance(Player, a, b);
      if (current < nearest) {
        nearest = current;
        result = building;
      }
    }
  }
  return result;
}

function start() {
  if (active) return false;
  const wall = nearestWall();
  if (!wall) {
    context.notify('No wall close enough. Find a building, not the concept of paint.');
    return false;
  }
  active = {
    wall,
    colorIndex: 0,
    points: [],
    view: {
      x: wall.bounds.x - 30,
      y: wall.bounds.y - 30,
      width: wall.bounds.width + 60,
      height: wall.bounds.height + 60,
    },
  };
  context.notify('Spray canvas locked. C colour · drag to paint · G/Enter finish · Esc cancel.');
  return true;
}

function finish() {
  if (!active) return false;
  const painted = active.points.length > 0;
  if (painted) {
    const wallStrokes = strokes.get(active.wall.id) || [];
    wallStrokes.push({ color: PALETTE[active.colorIndex], points: active.points.slice() });
    strokes.set(active.wall.id, wallStrokes);
  }
  active = null;
  releasePointer();
  context.notify(painted ? 'Fresh municipal art applied directly over the previous municipal art.' : 'No paint applied.');
  return true;
}

function cancel() {
  if (!active) return false;
  active = null;
  releasePointer();
  context.notify('Spray cancelled. The wall remains disappointingly legal-looking.');
  return true;
}

function cycleColor() {
  if (!active) return false;
  active.colorIndex = (active.colorIndex + 1) % PALETTE.length;
  AudioSFX.play('rattle');
  return true;
}

function update() {
  if (Input.isPressed('spray')) {
    if (active) finish();
    else start();
  }
  if (!active) return false;
  if (Input.isPressed('color')) cycleColor();
  if (Input.isPressed('finish')) finish();
  if (pointer.down) addPoint(pointer.x, pointer.y);
  return true;
}

function handleEscape() {
  return cancel();
}

function transform(view = active.view) {
  const scale = Math.min(PANEL.width / view.width, PANEL.height / view.height);
  return {
    scale,
    x: PANEL.x + (PANEL.width - view.width * scale) / 2 - view.x * scale,
    y: PANEL.y + (PANEL.height - view.height * scale) / 2 - view.y * scale,
  };
}

function worldToPanel(point, matrix) {
  return [point[0] * matrix.scale + matrix.x, point[1] * matrix.scale + matrix.y];
}

function addPoint(panelX, panelY) {
  if (!active || panelX < PANEL.x || panelX > PANEL.x + PANEL.width || panelY < PANEL.y || panelY > PANEL.y + PANEL.height) return false;
  const matrix = transform();
  const point = [(panelX - matrix.x) / matrix.scale, (panelY - matrix.y) / matrix.scale];
  const previous = active.points[active.points.length - 1];
  if (previous && Math.hypot(previous[0] - point[0], previous[1] - point[1]) < 2) return false;
  active.points.push(point);
  // Both pointermove and the fixed update can reach addPoint. The
  // first accepted mark owns the sound for the entire press.
  if (pointer.down && !pointer.sounded) {
    pointer.sounded = true;
    AudioSFX.play('spray');
  }
  return true;
}

function drawStroke(ctx, stroke, matrix = null) {
  if (!stroke || stroke.points.length === 0) return;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = matrix ? 5 : 4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  const first = matrix ? worldToPanel(stroke.points[0], matrix) : stroke.points[0];
  ctx.moveTo(first[0], first[1]);
  for (let index = 1; index < stroke.points.length; index += 1) {
    const point = matrix ? worldToPanel(stroke.points[index], matrix) : stroke.points[index];
    ctx.lineTo(point[0], point[1]);
  }
  if (stroke.points.length === 1) ctx.lineTo(first[0] + 0.1, first[1] + 0.1);
  ctx.stroke();
}

function drawWorld(ctx, camera = { x: 0, y: 0 }) {
  if (!strokes.size) return;
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  for (const wallStrokes of strokes.values()) {
    for (const stroke of wallStrokes) drawStroke(ctx, stroke);
  }
  ctx.restore();
}

function drawOverlay(ctx) {
  if (!active) return;
  ctx.save();
  ctx.fillStyle = 'rgba(5,4,10,0.95)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#171426';
  ctx.fillRect(PANEL.x - 8, PANEL.y - 8, PANEL.width + 16, PANEL.height + 16);
  ctx.strokeStyle = PALETTE[active.colorIndex];
  ctx.lineWidth = 3;
  ctx.strokeRect(PANEL.x - 8, PANEL.y - 8, PANEL.width + 16, PANEL.height + 16);
  ctx.beginPath();
  ctx.rect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);
  ctx.clip();
  ctx.fillStyle = '#3b4243';
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);
  const matrix = transform();
  ctx.beginPath();
  const first = worldToPanel(active.wall.points[0], matrix);
  ctx.moveTo(first[0], first[1]);
  for (let index = 1; index < active.wall.points.length; index += 1) {
    const point = worldToPanel(active.wall.points[index], matrix);
    ctx.lineTo(point[0], point[1]);
  }
  ctx.closePath();
  ctx.fillStyle = active.wall.color;
  ctx.fill();
  ctx.strokeStyle = '#30383b';
  ctx.stroke();
  for (const stroke of strokes.get(active.wall.id) || []) drawStroke(ctx, stroke, matrix);
  drawStroke(ctx, { color: PALETTE[active.colorIndex], points: active.points }, matrix);
  ctx.strokeStyle = PALETTE[active.colorIndex];
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(pointer.x, pointer.y, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f1f0d8';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SPRAY · C colour · drag to paint · G/Enter finish · Esc cancel`, ctx.canvas.width / 2, 36);
  ctx.fillStyle = PALETTE[active.colorIndex];
  ctx.fillRect(ctx.canvas.width / 2 - 50, 50, 100, 18);
  ctx.fillStyle = '#f1f0d8';
  ctx.fillText(COLOURS[active.colorIndex], ctx.canvas.width / 2 + 92, 64);
  ctx.fillText(active.wall.name.toUpperCase(), ctx.canvas.width / 2, 82);
}

function getDebug() {
  return { active, strokes, start, cycleColor, finish, addPoint };
}

export const Spray = { init, start, update, handleEscape, drawWorld, drawOverlay, getDebug };
