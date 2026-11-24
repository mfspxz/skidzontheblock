// WO-P0 — Harness core (docs/SOTA-AGENT-PLAYTESTING.md §P0).
//
// Boots the SHIPPED dist/ bundle in real Chromium (software
// rendering) and drives it with real keyboard/mouse input only.
// State is READ through a defensive tap on window.__eastVanGame —
// the tap never writes game state. The one sanctioned control is
// the clock (the LÖVE rule: the harness owns dt):
//   REAL — no overrides. Frame/input truth for this machine.
//   SIM  — a harness-owned virtual Date (addInitScript) fixing the
//          epoch per seed, so Date-derived dealt seeds (dayKey,
//          night seed) are deterministic per seed. rAF/performance
//          stay real; SIM never testifies about frame times.
//   WALL — no overrides, live network allowed (transit/live-feed).
// Oracles (Wuji's four): crash, stuck, invariant (sessions register
// checks), distribution (run-level, in scorecards.mjs).
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile, appendFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO = join(HERE, '..', '..');
export const DIST = join(REPO, 'dist');
export const SCRATCH = process.env.PLAYTEST_SCRATCH || join(process.env.HOME, 'workspace', 'skidz-playtest-scratch');
const CHROME_CANDIDATES = [
  join(process.env.HOME, '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
  join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'),
];
// PLAYTEST_CHROME overrides the pick: on 2026-11-24 the full
// chrome binary began dying with SIGTRAP at launch on this VM
// (worked until ~15:17Z, dead after; the headless shell runs
// fine) — the override lets a run use the shell without
// reordering the candidates for everyone.
export const CHROME_EXE = process.env.PLAYTEST_CHROME || CHROME_CANDIDATES.find(p => existsSync(p));
export const TARGETS = JSON.parse(readFileSync(join(HERE, 'targets.json'), 'utf8'));

export function buildId() {
  try {
    const m = readFileSync(join(DIST, 'BUNDLE-MANIFEST.txt'), 'utf8');
    const hit = m.match(/Build-Id:\s*(\S+)/);
    return hit ? hit[1] : 'unknown-build';
  } catch { return 'unknown-build'; }
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.css': 'text/css', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.woff': 'font/woff', '.woff2': 'font/woff2' };

export async function startServer(distDir = DIST) {
  const server = http.createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p === '/') p = '/index.html';
      const file = join(distDir, normalize(p).replace(/^(\.\.[/\\])+/, ''));
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch { res.writeHead(404); res.end('nf'); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

// The read-only state tap. Defensive per-field: a missing field is
// reported in `missing`, never invented. Runs in page context.
const TAP_FN = () => {
  const g = window.__eastVanGame;
  if (!g) return null;
  const missing = [];
  const get = (label, fn) => { try { const v = fn(); return v === undefined ? (missing.push(label), null) : v; } catch { missing.push(label); return null; } };
  const call = (label, fn) => get(label, () => { const v = fn(); return typeof v === 'function' ? undefined : v; });
  const P = g.player || {};
  const S = P.stats || {};
  const surv = g.survival || {};
  const st = g.status || {};
  const ch = g.character || {};
  const receipts = call('governor.receipts', () => g.governor.receipts());
  const spots = call('spotRegistry.list', () => g.spotRegistry.list());
  const queue = call('dealing.queue', () => g.dealing.queue());
  const holdings = call('dealing.getHoldings', () => g.dealing.getHoldings());
  const jobsActive = call('jobs.activeJobs', () => g.jobs.activeJobs().map(j => {
    const phases = (j.phases || []).map(p => ({ nodes: (p.route && p.route.nodeIds) || null, dwell: p.dwell || null, label: p.label || null }));
    const cur = phases[j.phaseIndex || 0];
    return { kind: j.kind, state: j.state, phase: j.phaseIndex || 0, phases, targetNode: cur && cur.nodes ? cur.nodes[cur.nodes.length - 1] : null, post: j.data && j.data.post ? { from: j.data.post.fromNode, to: j.data.post.toNode, payCents: j.data.post.payCents, item: j.data.post.item } : null };
  }));
  const questsActive = call('quests.active', () => (g.quests.active ? g.quests.active() : undefined));
  const missionsActive = call('missions.active', () => g.missions.active());
  const settlements = call('dawnLedger.settlements', () => g.dawnLedger.settlements());
  const travelling = call('witnesses.travelling', () => g.witnesses.travellingReports());
  const landed = call('witnesses.landed', () => g.witnesses.landedReports());
  return {
    state: g.state, day: g.day, hour: g.hour, paused: g.paused,
    x: P.x, y: P.y, vx: P.vx, vy: P.vy, sleeping: !!P.sleeping, frozen: !!P.frozen,
    ride: P.ride ? (P.ride.id || P.ride.name || 'mounted') : null,
    health: S.health, sanity: S.sanity, sleepStat: S.sleep, battery: S.battery,
    cash: g.cash, globalRep: g.globalRep,
    tier: st.tier, rep: st.rep, cashHandled: st.cashHandled, meters: st.meters, unlocks: st.unlocks,
    purse: ch.cash,
    charName: ch.name, alive: ch.alive, inventory: Array.isArray(ch.inventory) ? ch.inventory.map(i => (i && (i.id || i.name)) || String(i)) : ch.inventory,
    hunger: surv.hunger, wet: surv.wet, cold: surv.cold, exhaustion: surv.exhaustion, hazard: surv.hazard,
    downed: surv.downed, od: !!surv.od, lastHarmCause: surv.lastHarmCause, damageByCause: surv.damageByCause,
    effectsActive: (g.effects && g.effects.active || []).map(e => e.id || e.name || String(e)),
    effectsLog: (g.effects && g.effects.log || []).length,
    journalLegit: (g.journal && g.journal.legit || []).slice(-6),
    journalBurns: (g.journal && g.journal.burns || []).slice(-3),
    receiptsCount: Array.isArray(receipts) ? receipts.length : null,
    receiptsTail: Array.isArray(receipts) ? receipts.slice(-3).map(r => ({ type: r.type, amount: r.amount, source: r.source })) : null,
    bodies: (g.npcBodies || []).map(b => { const r = b.ref || b; return { name: r.name, role: r.role, type: r.type, x: Math.round(r.x || 0), y: Math.round(r.y || 0) }; }),
    spots: Array.isArray(spots) ? spots.map(s => ({ id: s.id, x: Math.round(s.x || 0), y: Math.round(s.y || 0), tier: s.tier })) : null,
    dealQueue: Array.isArray(queue) ? queue.map(o => ({ state: o.state, product: o.product || o.want, name: o.name })) : null,
    holdings: holdings && typeof holdings === 'object' ? JSON.stringify(holdings).slice(0, 300) : holdings,
    jobsBoard: (g.jobs && g.jobs.board || []).map(j => ({ id: j.id, kind: 'errand', from: j.fromNode, to: j.toNode, payCents: j.payCents })),
    jobsActive: Array.isArray(jobsActive) ? jobsActive : null,
    jobsReceipts: (g.jobs && g.jobs.receipts || []).length,
    questsActive: questsActive ? JSON.stringify(questsActive).slice(0, 300) : null,
    missionsActive: missionsActive ? JSON.stringify(missionsActive).slice(0, 300) : null,
    settlements: Array.isArray(settlements) ? settlements.length : null,
    witnessesTravelling: Array.isArray(travelling) ? travelling.length : null,
    witnessesLanded: Array.isArray(landed) ? landed.length : null,
    waves: g.waves ? { summons: g.waves.summons, goof: !!g.waves.goof, treaty: g.waves.treaty, takings: g.waves.takings, cps: !!g.waves.cps, greyCar: !!g.waves.greyCar } : null,
    lastDeathCause: g.lastDeathCause,
    exposureBand: g.exposure && g.exposure.band,
    accountDeaths: g.account && g.account.deaths,
    accountRep: g.account && g.account.rep,
    lsKeys: Object.keys(localStorage),
    missing,
  };
};

function hashSnap(s) {
  if (!s) return 'null';
  const core = [s.state, s.day, Math.round(s.hour * 60), Math.round(s.x || 0), Math.round(s.y || 0), s.health, s.cash, s.cashHandled, s.receiptsCount, s.jobsReceipts, s.hunger && Math.round(s.hunger)].join('|');
  let h = 0;
  for (let i = 0; i < core.length; i++) h = ((h * 31) + core.charCodeAt(i)) | 0;
  return 'h' + (h >>> 0).toString(36);
}

export class Session {
  constructor(opts) { Object.assign(this, opts); }

  static async start({ server, build, sessionId, persona, seed = 1, clock = 'SIM', viewport = { width: 1280, height: 800 }, offline = false, offlineAfterBoot = false, blockExternal = null }) {
    const s = new Session({ build, sessionId, persona, seed, clock, startedAt: new Date().toISOString(), t0real: Date.now() });
    s.dir = join(SCRATCH, 'runs', build, sessionId, persona, 'seed-' + seed);
    await mkdir(join(s.dir, 'shots'), { recursive: true });
    s.jsonlPath = join(s.dir, 'session.jsonl');
    await writeFile(s.jsonlPath, '');
    s.inputs = []; s.errors = []; s.oracleHits = []; s.shots = []; s.frameDts = [];
    s.invariantChecks = []; s.lastHash = null; s.lastChangeAt = Date.now(); s.lastReceipts = 0;
    s.lastInputAt = 0; s.dead = false; s.deathEvents = []; s.prevState = null; s.prevHealth = null;
    s.externalRequests = []; s.netLog = [];

    s.browser = await chromium.launch({ executablePath: CHROME_EXE, args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
    s.context = await s.browser.newContext({ viewport, offline });
    s.page = await s.context.newPage();
    const page = s.page;
    page.on('pageerror', e => { s.errors.push({ kind: 'pageerror', msg: String(e.message).slice(0, 300), t: s.now() }); s.oracleHits.push({ oracle: 'crash', detail: 'pageerror: ' + String(e.message).slice(0, 200), t: s.now() }); });
    page.on('console', m => { if (m.type() === 'error') s.errors.push({ kind: 'console', msg: m.text().slice(0, 300), t: s.now() }); });
    page.on('request', r => { const u = r.url(); if (!u.startsWith(server.url) && !u.startsWith('data:')) s.externalRequests.push(u.slice(0, 140)); });
    page.on('requestfailed', r => s.netLog.push({ url: r.url().slice(0, 140), err: (r.failure() || {}).errorText }));

    if (blockExternal ?? (clock !== 'WALL')) {
      await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
    }
    if (clock === 'SIM') {
      // Harness-owned virtual Date: fixed epoch per seed (deterministic
      // dealt seeds), advancing in real time. rAF/performance untouched.
      const epoch = Date.UTC(2026, 10, 23, 15, 0, 0) + (seed - 1) * 86400000; // 07:00 PST-ish
      await page.addInitScript((base) => {
        const RealDate = Date;
        const t0 = RealDate.now();
        const fake = () => base + (RealDate.now() - t0);
        class VDate extends RealDate {
          constructor(...a) { super(...(a.length ? a : [fake()])); }
          static now() { return fake(); }
        }
        window.Date = VDate;
      }, epoch);
    }
    const t0 = Date.now();
    await page.goto(server.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForFunction(() => !!window.__eastVanGame, null, { timeout: 45000 });
    s.bootWallMs = Date.now() - t0;
    // v13: the Machine 001 start screen stands in front of a
    // fresh boot. Record whether it showed; sessions dismiss
    // it with a real key (see dismissStartScreen) — the tap
    // never touches it.
    s.startScreenSeen = await page.evaluate(() => { const el = document.getElementById('start-screen'); return !!el && !el.hidden; }).catch(() => false);
    if (offlineAfterBoot) await s.context.setOffline(true);
    // Frame-time recorder (read-only): rAF deltas for the REAL perf lane.
    await page.evaluate(() => {
      window.__ptFrames = [];
      let last = performance.now();
      const loop = (t) => { window.__ptFrames.push(Math.round((t - last) * 10) / 10); last = t; if (window.__ptFrames.length < 200000) requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    });
    s.tapTimer = setInterval(() => { s.tapOnce().catch(() => {}); }, 250);
    return s;
  }

  // Dismiss the v13 start screen the way a player does: one
  // Enter press. Returns true if the screen was showing and is
  // now hidden. Later gestures are the game's own no-ops.
  async dismissStartScreen() {
    const el = await this.page.evaluate(() => { const e = document.getElementById('start-screen'); return e ? { hidden: e.hidden } : null; }).catch(() => null);
    if (!el || el.hidden) return false;
    await this.input('key', 'dismiss-start-screen');
    await this.page.keyboard.press('Enter');
    await this.page.waitForTimeout(500);
    const after = await this.page.evaluate(() => { const e = document.getElementById('start-screen'); return e ? e.hidden : true; }).catch(() => true);
    return !!after;
  }

  now() { return Math.round((Date.now() - this.t0real || 0)); }
  async log(rec) { await appendFile(this.jsonlPath, JSON.stringify({ t: new Date().toISOString(), ...rec }) + '\n').catch(() => {}); }
  async input(kind, detail) {
    this.lastInputAt = Date.now();
    this.inputs.push({ kind, detail, t: new Date().toISOString() });
    await this.log({ ev: 'input', kind, detail });
  }
  async tapOnce() {
    const snap = await this.page.evaluate(TAP_FN).catch(() => null);
    if (!snap) return null;
    this.lastSnap = snap;
    const h = hashSnap(snap);
    if (h !== this.lastHash) { this.lastHash = h; this.lastChangeAt = Date.now(); }
    if (typeof snap.receiptsCount === 'number' && snap.receiptsCount !== this.lastReceipts) this.lastReceipts = snap.receiptsCount;
    if (this.prevState !== 'dead' && snap.state === 'dead') {
      const ev = { t: new Date().toISOString(), cause: snap.lastDeathCause || snap.lastHarmCause || 'unknown', x: Math.round(snap.x || 0), y: Math.round(snap.y || 0), hour: snap.hour, day: snap.day, secsSinceSpawn: this.spawnAt ? (Date.now() - this.spawnAt) / 1000 : null };
      this.deathEvents.push(ev);
      await this.shot('death');
      await this.log({ ev: 'death', ...ev });
    }
    if (snap.state === 'play' && this.prevState !== 'play') this.spawnAt = Date.now();
    this.prevState = snap.state;
    this.prevHealth = snap.health;
    await this.log({ ev: 'snap', h, state: snap.state, day: snap.day, hour: Math.round(snap.hour * 100) / 100, x: Math.round(snap.x || 0), y: Math.round(snap.y || 0), health: snap.health, cash: snap.cash, handled: snap.cashHandled, tier: snap.tier, receipts: snap.receiptsCount, hunger: snap.hunger && Math.round(snap.hunger) });
    return snap;
  }
  async tap() { return this.lastSnap || this.tapOnce(); }
  async shot(label) {
    const name = `${String(this.shots.length).padStart(3, '0')}-${label}.png`;
    const path = join(this.dir, 'shots', name);
    try { await this.page.screenshot({ path }); this.shots.push({ label, file: name }); await this.log({ ev: 'shot', label, file: name }); return path; }
    catch { return null; }
  }
  // Stuck oracle: inputs continuing but no state change + no receipts.
  checkStuck(windowMs = TARGETS.sessions.stuckNoChangeSeconds * 1000) {
    const nowMs = Date.now();
    if (this.lastInputAt && nowMs - this.lastInputAt < 2000 && nowMs - this.lastChangeAt > windowMs) {
      return { oracle: 'stuck', detail: `no state change for ${Math.round((nowMs - this.lastChangeAt) / 1000)}s while inputs continue`, t: new Date().toISOString() };
    }
    return null;
  }
  async invariant(label, fn) {
    let ok = false, detail = '';
    try { const r = await fn(this.lastSnap); ok = r === true; detail = typeof r === 'string' ? r : ''; }
    catch (e) { detail = 'threw: ' + e.message; }
    this.invariantChecks.push({ label, ok, detail, t: new Date().toISOString() });
    if (!ok) this.oracleHits.push({ oracle: 'invariant', detail: label + (detail ? ': ' + detail : ''), t: new Date().toISOString() });
    return ok;
  }
  async perfStats() {
    const dts = await this.page.evaluate(() => window.__ptFrames || []).catch(() => []);
    this.frameDts = dts;
    if (!dts.length) return null;
    const sorted = [...dts].sort((a, b) => a - b);
    return { frames: dts.length, p50: sorted[Math.floor(sorted.length * 0.5)], p95: sorted[Math.floor(sorted.length * 0.95)], max: sorted[sorted.length - 1], over100: dts.filter(d => d > 100).length };
  }
  async finish(verdict, steps) {
    clearInterval(this.tapTimer);
    const perf = await this.perfStats().catch(() => null);
    const stuck = this.checkStuck(15000);
    if (stuck && !this.oracleHits.some(h => h.oracle === 'stuck')) this.oracleHits.push(stuck);
    const summary = {
      build: this.build, session: this.sessionId, persona: this.persona, seed: this.seed, clock: this.clock,
      startedAt: this.startedAt, endedAt: new Date().toISOString(), bootWallMs: this.bootWallMs,
      verdict, steps, oracleHits: this.oracleHits, errors: this.errors.slice(0, 20),
      deaths: this.deathEvents, shots: this.shots, perf,
      externalRequests: [...new Set(this.externalRequests)].slice(0, 20),
      netFailures: this.netLog.slice(0, 10),
      inputsIssued: this.inputs.length,
      dir: this.dir,
    };
    await writeFile(join(this.dir, 'summary.json'), JSON.stringify(summary, null, 1));
    await this.log({ ev: 'finish', verdict });
    await this.context.close().catch(() => {});
    await this.browser.close().catch(() => {});
    return summary;
  }
}
