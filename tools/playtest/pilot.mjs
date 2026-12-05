// WO-P1 pilot — the input-only driver. Reads state to decide;
// every action is a real keyboard/mouse event through Playwright
// (the LÖVE autotest rule). Skill profile = reaction delay,
// misclick rate, reading pause — personas differ here, not in
// access. Navigation is straight-line steering with stuck
// recovery (sidestep), exactly as naive as it looks: if the game
// cannot be crossed this way, that is a finding, not a pilot bug
// to paper over.
import { Map } from '../../dist/js/map.js';
import { legBudgetMs } from './budget.mjs';

export const WORLD = {
  spawnPoints: Map.spawnPoints,
  busStops: Map.busStops,
  places: Map.places,
  streets: Map.streets || [],
  width: Map.width, height: Map.height,
};
export const nodePos = (nodeId) => {
  const i = Number(String(nodeId).replace('sp', ''));
  const p = Map.spawnPoints[i];
  return p ? { x: p.x, y: p.y, name: p.name } : null;
};

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Pilot {
  constructor(session, skill = {}) {
    this.s = session;
    this.page = session.page;
    this.reactionMs = skill.reactionMs ?? 250;
    this.misclickRate = skill.misclickRate ?? 0;
    this.readPausePerCharMs = skill.readPausePerCharMs ?? 0;
    this.rng = mulberry((session.seed || 1) * 7919 + 13);
    this.held = new Set();
    this.friction = { failedInteracts: 0, stuckRecoveries: 0, misclicks: 0, idleGaps: [] };
    this.lastActionAt = Date.now();
  }
  async snap() { return this.s.tap(); }
  async pos() { const s = await this.snap(); return s ? { x: s.x, y: s.y } : { x: 0, y: 0 }; }
  async react(extra = 0) { await this.page.waitForTimeout(this.reactionMs + extra + Math.floor(this.rng() * 120)); }
  async key(code, detail) {
    await this.s.input('key', detail || code);
    if (this.misclickRate && this.rng() < this.misclickRate) {
      this.friction.misclicks++;
      await this.page.keyboard.press('KeyX');
      await this.page.waitForTimeout(120);
    }
    await this.page.keyboard.press(code);
    this.lastActionAt = Date.now();
    await this.react();
  }
  async down(code) { if (!this.held.has(code)) { this.held.add(code); await this.page.keyboard.down(code); } }
  async up(code) { if (this.held.has(code)) { this.held.delete(code); await this.page.keyboard.up(code); } }
  async releaseAll() { for (const c of [...this.held]) await this.up(c); }
  async hold(keys, ms) {
    for (const k of keys) await this.down(k);
    await this.page.waitForTimeout(ms);
    for (const k of keys) await this.up(k);
    this.lastActionAt = Date.now();
  }
  // Steer to (x, y) by state feedback. Returns {arrived, dist, stucks}.
  // No flat timeout: when the caller passes none, the budget is
  // derived from the actual distance at entry (budget.mjs, F-15).
  // A passed timeoutMs is honoured as-is (a caller's own cap).
  async goto(x, y, { timeoutMs = null, arriveRadius = 26, sprint = false, label = '' } = {}) {
    const t0 = Date.now();
    let lastPos = null, stillSince = Date.now(), stucks = 0;
    await this.s.input('goto', `${label} -> ${Math.round(x)},${Math.round(y)}`);
    if (timeoutMs == null) {
      const s0 = await this.snap();
      // No snap yet: assume a cross-DTES leg rather than guess small.
      const d0 = s0 ? Math.hypot(x - s0.x, y - s0.y) : 20000;
      timeoutMs = legBudgetMs(d0);
    }
    if (sprint) await this.down('ShiftLeft');
    try {
      while (Date.now() - t0 < timeoutMs) {
        const s = await this.snap();
        if (!s) { await this.page.waitForTimeout(200); continue; }
        if (s.state === 'dead') return { arrived: false, reason: 'died', dist: null, stucks };
        const dx = x - s.x, dy = y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= arriveRadius) return { arrived: true, dist, stucks };
        const cur = { x: Math.round(s.x), y: Math.round(s.y) };
        if (lastPos && Math.abs(cur.x - lastPos.x) < 2 && Math.abs(cur.y - lastPos.y) < 2) {
          if (Date.now() - stillSince > 3500) {
            stucks++; this.friction.stuckRecoveries++;
            await this.releaseAll();
            const side = this.rng() < 0.5 ? 'KeyW' : 'KeyS';
            const side2 = this.rng() < 0.5 ? 'KeyA' : 'KeyD';
            await this.hold([side, side2], 450);
            if (sprint) await this.down('ShiftLeft');
            stillSince = Date.now();
            if (stucks > 14) return { arrived: false, reason: 'stuck', dist, stucks };
          }
        } else { lastPos = cur; stillSince = Date.now(); }
        const keys = [];
        if (dx > 12) keys.push('KeyD'); else if (dx < -12) keys.push('KeyA');
        if (dy > 12) keys.push('KeyS'); else if (dy < -12) keys.push('KeyW');
        for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) {
          if (keys.includes(k)) await this.down(k); else await this.up(k);
        }
        await this.page.waitForTimeout(160);
      }
      return { arrived: false, reason: 'timeout', dist: null, stucks };
    } finally {
      await this.releaseAll();
    }
  }
  async interact(label = 'interact') {
    const before = await this.snap();
    const sig0 = before ? [before.state, before.cash, before.receiptsCount, before.jobsReceipts, (before.journalLegit || []).length].join('|') : '';
    await this.key('KeyE', label);
    await this.page.waitForTimeout(600);
    const after = await this.snap();
    const sig1 = after ? [after.state, after.cash, after.receiptsCount, after.jobsReceipts, (after.journalLegit || []).length].join('|') : '';
    const changed = sig0 !== sig1;
    if (!changed) this.friction.failedInteracts++;
    return { changed, before, after };
  }
  async action(label = 'action') { await this.key('Space', label); await this.page.waitForTimeout(500); }
  async choose(n, label) { await this.key('Digit' + n, label || ('choice' + n)); await this.page.waitForTimeout(700); }
  async readPause(textLen) { if (this.readPausePerCharMs) await this.page.waitForTimeout(Math.min(12000, textLen * this.readPausePerCharMs)); }
  async waitFor(fn, { timeoutMs = 30000, pollMs = 400, label = '' } = {}) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeoutMs) {
      const s = await this.snap();
      if (s && await fn(s)) return { ok: true, snap: s, waitedMs: Date.now() - t0 };
      await this.page.waitForTimeout(pollMs);
    }
    return { ok: false, snap: await this.snap(), waitedMs: Date.now() - t0 };
  }
  async idle(ms, why = 'idle') {
    const t0 = Date.now();
    await this.s.input('idle', why);
    await this.page.waitForTimeout(ms);
    this.friction.idleGaps.push({ why, ms: Date.now() - t0, at: new Date().toISOString() });
  }
  // Ride the bus: the caller stands at a stop. On the
  // real-schedule build a bus must actually be AT the stop to
  // board — wait there, pressing E every few seconds, until
  // the tap shows a ride or carried motion; then stay on until
  // near the target stop and get off (E). All observed through
  // state; if the bus contract differs, we find out here.
  async rideBusTo(stopIndex, { timeoutMs = 240000, boardWaitMs = 300000 } = {}) {
    const target = WORLD.busStops[stopIndex];
    const before = await this.snap();
    let wasMoving = false;
    const tB = Date.now();
    while (Date.now() - tB < boardWaitMs) {
      await this.interact('wait-for-bus');
      const chk = await this.waitFor(s => !!s.ride || Math.hypot(s.vx || 0, s.vy || 0) > 40, { timeoutMs: 5000, pollMs: 400, label: 'bus-board-check' });
      if (chk.ok) { wasMoving = true; break; }
      await this.idle(4000, 'wait-for-bus');
    }
    if (wasMoving) {
      const t0 = Date.now();
      while (Date.now() - t0 < timeoutMs) {
        const s = await this.snap();
        if (!s) break;
        const d = Math.hypot(target.x - s.x, target.y - s.y);
        if (d < 120) { await this.interact('leave-bus'); break; }
        await this.page.waitForTimeout(500);
      }
    }
    const after = await this.snap();
    return { wasMoving, arrivedNear: after ? Math.hypot(target.x - after.x, target.y - after.y) < 200 : false, before, after };
  }
}
