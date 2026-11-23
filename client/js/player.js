// Updates and draws the player using contracted movement and stats.

import { CONFIG } from './config.js';
import { Input } from './input.js';
import { Map } from './map.js';

const HALF_WIDTH = 6;
const HALF_HEIGHT = 8;
const EDGE_EPSILON = 0.0001;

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
  stats: {
    health: CONFIG.PLAYER.health,
    sanity: CONFIG.PLAYER.sanity,
    sleep: CONFIG.PLAYER.sleep,
    battery: CONFIG.PLAYER.battery,
  },

  update(dt) {
    const move = Input.getMoveVector();
    let moveX = move.x;
    let moveY = move.y;
    const magnitude = Math.hypot(moveX, moveY);

    if (magnitude > 1) {
      moveX /= magnitude;
      moveY /= magnitude;
    }

    this.vx = moveX * CONFIG.PLAYER.speed;
    this.vy = moveY * CONFIG.PLAYER.speed;

    if (moveX !== 0 || moveY !== 0) {
      if (Math.abs(moveX) > Math.abs(moveY)) {
        this.facing = moveX < 0 ? 'left' : 'right';
      } else {
        this.facing = moveY < 0 ? 'up' : 'down';
      }
    }

    const nextX = this.x + this.vx * dt;
    if (canOccupy(nextX, this.y)) {
      this.x = nextX;
    } else {
      this.vx = 0;
    }

    const nextY = this.y + this.vy * dt;
    if (canOccupy(this.x, nextY)) {
      this.y = nextY;
    } else {
      this.vy = 0;
    }
  },

  draw(ctx, camera = { x: 0, y: 0 }) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-8, 10, 16, 3);

    ctx.fillStyle = '#17151f';
    ctx.fillRect(-7, 6, 6, 5);
    ctx.fillRect(1, 6, 6, 5);

    ctx.fillStyle = '#29324a';
    ctx.fillRect(-6, 1, 5, 7);
    ctx.fillRect(1, 1, 5, 7);

    ctx.fillStyle = '#17151f';
    ctx.fillRect(-8, -5, 16, 9);
    ctx.fillStyle = '#b44b3e';
    ctx.fillRect(-6, -5, 12, 8);
    ctx.fillStyle = '#d4684f';
    ctx.fillRect(-5, -4, 3, 6);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(-8, 2, 3, 3);
    ctx.fillRect(5, 2, 3, 3);

    ctx.fillStyle = '#17151f';
    ctx.fillRect(-6, -13, 12, 9);
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(-5, -10, 10, 6);
    ctx.fillStyle = '#3a2528';
    ctx.fillRect(-6, -13, 12, 4);
    ctx.fillRect(-6, -10, 2, 3);
    ctx.fillRect(4, -10, 2, 3);

    ctx.fillStyle = '#24202a';
    if (this.facing === 'up') {
      ctx.fillRect(-5, -10, 10, 5);
      ctx.fillStyle = '#56353a';
      ctx.fillRect(-3, -9, 6, 2);
    } else if (this.facing === 'left') {
      ctx.fillRect(-4, -8, 2, 2);
      ctx.fillRect(-5, -5, 3, 1);
    } else if (this.facing === 'right') {
      ctx.fillRect(2, -8, 2, 2);
      ctx.fillRect(2, -5, 3, 1);
    } else {
      ctx.fillRect(-3, -8, 2, 2);
      ctx.fillRect(1, -8, 2, 2);
      ctx.fillRect(-1, -5, 3, 1);
    }

    ctx.restore();
  },
};
