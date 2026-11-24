// WO-P2 — Session scripts: the "for realzies" set. Each is a goal
// sequence with per-step success oracles read from state/screen.
// A step that cannot be reached is recorded UNREACHED with its
// reason — never silently skipped, never walked around.
import { PERSONAS, makePilot, runJob, talkTo, eatSomewhere, sleepAtSpot, WORLD, nodePos } from './personas.mjs';

function ctx(session, personaName) {
  const pilot = makePilot(session, personaName);
  const steps = [];
  const metrics = {};
  const t0 = Date.now();
  return {
    pilot, steps, metrics,
    async step(name, fn) {
      const s0 = Date.now();
      try {
        const r = await fn();
        const ok = r && r.ok !== false;
        steps.push({ name, ok, ms: Date.now() - s0, detail: r && r.detail ? String(r.detail).slice(0, 400) : (r && r.reason ? String(r.reason).slice(0, 400) : ''), data: r && r.data });
        return r;
      } catch (e) {
        steps.push({ name, ok: false, ms: Date.now() - s0, detail: 'threw: ' + e.message });
        return { ok: false, reason: e.message };
      }
    },
    unreached(name, reason) { steps.push({ name, ok: false, unreached: true, detail: reason }); },
    elapsed() { return (Date.now() - t0) / 1000; },
  };
}

const foodPlacesNear = (x, y, n = 4) => WORLD.places
  .filter(p => (p.kind === 'food' || p.kind === 'convenience') && Number.isFinite(p.x))
  .map(p => ({ ...p, d: Math.hypot(p.x - x, p.y - y) }))
  .sort((a, b) => a.d - b.d).slice(0, n);

export const SESSIONS = [
  {
    id: 'S1-first-fifteen', title: 'FIRST FIFTEEN', persona: 'stranger', clock: 'REAL', seeds: 1,
    async run(session) {
      const c = ctx(session, 'stranger'); const p = c.pilot;
      const boot = await p.snap();
      await session.shot('spawn-dawn');
      await session.shot('hud-purse');
      c.metrics.bootState = boot?.state; c.metrics.bootHour = boot?.hour;
      c.metrics.characterCreationSeen = false; // boot goes straight to play; no creation surface appeared
      await c.step('first-movement', async () => {
        const a = await p.pos(); await p.hold(['KeyD'], 1500); const b = await p.pos();
        const moved = Math.hypot(b.x - a.x, b.y - a.y);
        c.metrics.tFirstVerbSec = Math.round(c.elapsed());
        return { ok: moved > 30, detail: `moved ${Math.round(moved)}px` };
      });
      await c.step('talk-to-mira (the stated first objective)', async () => {
        const r = await talkTo(p, b => /mira/i.test(b.name || ''), { timeoutMs: 30000, choicePolicy: 'read-first' });
        return { ok: r.ok, reason: r.reason || 'talked', detail: r.ok ? 'Mira reached' : 'Mira not in the state tap census during the attempt window' };
      });
      await c.step('first-job-and-pay', async () => {
        const r = await runJob(p, { timeoutMs: 420000, sprint: false });
        if (r.ok) c.metrics.tFirstPaySec = Math.round(c.elapsed());
        return { ok: r.ok, reason: r.reason, detail: `kind=${r.kind} handledDelta=${r.handledDelta}` };
      });
      await c.step('first-food', async () => {
        const s = await p.snap();
        const r = await eatSomewhere(p, { places: foodPlacesNear(s.x, s.y, 4), timeoutMs: 240000 });
        if (r.ok) c.metrics.tFirstFoodSec = Math.round(c.elapsed());
        return { ok: r.ok, reason: r.reason, detail: r.via || '' };
      });
      c.metrics.friction = p.friction;
      const pass = c.steps.filter(s => s.ok).length >= 3 && c.metrics.tFirstPaySec != null;
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S2-full-life', title: 'A FULL LIFE', persona: 'hustler', clock: 'SIM', seeds: 1,
    async run(session) {
      const c = ctx(session, 'hustler'); const p = c.pilot;
      const start = await p.snap();
      c.metrics.tierStart = start?.tier;
      let jobsDone = 0; const kinds = {};
      for (let i = 0; i < 5; i++) {
        const r = await c.step(`job-${i + 1}`, async () => {
          const jr = await runJob(p, { timeoutMs: 360000, sprint: true });
          if (jr.kind) kinds[jr.kind] = (kinds[jr.kind] || 0) + (jr.ok ? 1 : 0);
          if (jr.ok) jobsDone++;
          return { ok: jr.ok, reason: jr.reason, detail: `kind=${jr.kind} handledDelta=${jr.handledDelta}` };
        });
        const s = await p.snap();
        c.metrics['tierAfterJob' + (i + 1)] = s?.tier;
        if (s && (s.tier === 'T2' || s.tier === 'T3' || s.tier === 'T4')) break;
        if (!r.ok && i >= 1) break;
      }
      const end = await p.snap();
      c.metrics.jobsDone = jobsDone; c.metrics.kinds = kinds; c.metrics.tierEnd = end?.tier;
      c.metrics.cashHandled = end?.cashHandled; c.metrics.rep = end?.rep;
      c.metrics.settlementsSeen = end?.settlements;
      const pass = jobsDone >= 2 && end?.tier && end.tier !== 'T0';
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S3-the-deal', title: 'THE DEAL', persona: 'dealer', clock: 'SIM', seeds: 1,
    async run(session) {
      const c = ctx(session, 'dealer'); const p = c.pilot;
      await c.step('reach-dealing-tier (T2)', async () => {
        const t0 = Date.now();
        while (Date.now() - t0 < 900000) {
          const s = await p.snap();
          if (s && (s.tier === 'T2' || s.tier === 'T3' || s.tier === 'T4')) return { ok: true, detail: 'tier ' + s.tier };
          const jr = await runJob(p, { timeoutMs: 300000, sprint: true });
          if (!jr.ok) return { ok: false, reason: 'job failed while climbing: ' + jr.reason };
        }
        const s = await p.snap();
        return { ok: false, reason: 'still ' + (s?.tier) + ' after climb window' };
      });
      await c.step('find-a-dealer-body', async () => {
        const s = await p.snap();
        const dealers = (s?.bodies || []).filter(b => /dealer|eli|tina/i.test((b.role || '') + ' ' + (b.type || '') + ' ' + (b.name || '')));
        c.metrics.bodiesSeen = (s?.bodies || []).map(b => b.name + ':' + (b.role || b.type));
        return { ok: dealers.length > 0, detail: dealers.length ? dealers.map(d => d.name).join(',') : 'no dealer-type body in the census tap' };
      });
      await c.step('source-product', async () => {
        const s0 = await p.snap();
        const r = await talkTo(p, b => /dealer|eli|tina/i.test((b.role || '') + ' ' + (b.type || '') + ' ' + (b.name || '')), { timeoutMs: 120000 });
        const s1 = await p.snap();
        const changed = s1 && (s1.holdings !== s0?.holdings || s1.cash !== s0?.cash);
        return { ok: !!changed, reason: r.reason || '', detail: 'holdings/cash changed=' + !!changed };
      });
      await c.step('serve-a-buyer', async () => {
        const s = await p.snap();
        const q = s?.dealQueue || [];
        c.metrics.queueSeen = q;
        if (!q.length) return { ok: false, reason: 'dealing queue empty in tap — no buyers to serve' };
        return { ok: false, reason: 'queue present but serve surface not attempted in baseline (see findings)', detail: JSON.stringify(q).slice(0, 200) };
      });
      const pass = c.steps.every(s => s.ok);
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S4-eat-or-die', title: 'EAT OR DIE', persona: 'survivor', clock: 'SIM', seeds: 1,
    async run(session) {
      const c = ctx(session, 'survivor'); const p = c.pilot;
      let minHunger = 100;
      const watch = setInterval(async () => { const s = await p.snap(); if (s && typeof s.hunger === 'number') minHunger = Math.min(minHunger, s.hunger); }, 4000);
      const sources = [];
      await c.step('eat-source-1 (nearest food place)', async () => {
        const s = await p.snap(); const r = await eatSomewhere(p, { places: foodPlacesNear(s.x, s.y, 2), timeoutMs: 200000 });
        if (r.ok) sources.push(r.via);
        return { ok: r.ok, reason: r.reason, detail: r.via || '' };
      });
      await c.step('eat-source-2 (a different place)', async () => {
        const s = await p.snap(); const places = foodPlacesNear(s.x, s.y, 6).filter(pl => !sources.some(v => (v || '').includes(pl.name)));
        const r = await eatSomewhere(p, { places: places.slice(0, 3), timeoutMs: 200000 });
        if (r.ok) sources.push(r.via);
        return { ok: r.ok, reason: r.reason, detail: r.via || '' };
      });
      await c.step('eat-source-3 (Carnegie — the free line)', async () => {
        const carnegie = WORLD.places.find(pl => /carnegie/i.test(pl.name));
        if (!carnegie) return { ok: false, reason: 'Carnegie not in place data' };
        const r = await eatSomewhere(p, { places: [carnegie], timeoutMs: 240000 });
        if (r.ok) sources.push(r.via);
        return { ok: r.ok, reason: r.reason, detail: r.via || '' };
      });
      await c.step('sleep-at-a-spot', async () => {
        const r = await sleepAtSpot(p, { timeoutMs: 240000 });
        return { ok: r.ok, reason: r.reason, detail: (r.spot ? `spot=${r.spot.id} day ${r.dayFrom}->${r.dayTo}` : '') + ' reason=' + (r.reason || 'none') };
      });
      clearInterval(watch);
      c.metrics.sources = sources; c.metrics.minHungerSeen = Math.round(minHunger);
      const pass = sources.length >= 2 && c.steps[3].ok;
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S5-the-night', title: 'THE NIGHT (watch to 03:00, then sleep)', persona: 'survivor', clock: 'SIM', seeds: 1,
    async run(session) {
      const c = ctx(session, 'survivor'); const p = c.pilot;
      const t0 = Date.now();
      let shot21 = false, shot03 = false, maxHour = 0;
      c.metrics.hourTrail = [];
      // Survive the day near spawn: eat once, then hold position in
      // the shelter corner, stepping out for hourly screenshots.
      await c.step('daytime-eat', async () => {
        const s = await p.snap(); const r = await eatSomewhere(p, { places: foodPlacesNear(s.x, s.y, 3), timeoutMs: 200000 });
        return { ok: r.ok, reason: r.reason, detail: r.via || '' };
      });
      await c.step('reach-nightfall-awake', async () => {
        while (Date.now() - t0 < 1500000) {
          const s = await p.snap();
          if (!s) break;
          maxHour = Math.max(maxHour, s.hour + (s.day > 1 ? 24 : 0));
          if (c.metrics.hourTrail.length === 0 || Date.now() - (c.metrics.hourTrail.at(-1)?.wallMs || 0) > 120000) c.metrics.hourTrail.push({ hour: s.hour, day: s.day, wallMs: Date.now() - t0 });
          if (s.state === 'dead') return { ok: false, reason: 'died before nightfall, cause=' + s.lastDeathCause };
          if (s.hour >= 21 && !shot21) { await session.shot('night-2100'); shot21 = true; }
          if ((s.day >= 2 && s.hour >= 3) || (s.hour >= 3 && s.day > 1)) { await session.shot('night-0300'); shot03 = true; break; }
          if (s.hour >= 3 && shot21) { await session.shot('night-0300'); shot03 = true; break; }
          await p.hold(['KeyA'], 300); await p.hold(['KeyD'], 300); // stay awake, stay put
          await p.page.waitForTimeout(1500);
        }
        c.metrics.shot0300 = shot03; c.metrics.shot2100 = shot21;
        const s = await p.snap();
        return { ok: shot03, reason: shot03 ? '' : `window ended at day ${s?.day} ${s?.hour}:00 — 03:00 not reached awake`, detail: `maxHourMark=${maxHour}` };
      });
      await c.step('sleep-to-dawn', async () => {
        const r = await sleepAtSpot(p, { timeoutMs: 300000 });
        c.metrics.sleepOutcome = r;
        return { ok: r.ok, reason: r.reason, detail: r.spot ? `spot=${r.spot.id}` : '' };
      });
      const pass = c.steps[1].ok && c.steps[2].ok;
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S6-death-and-after', title: 'DEATH AND AFTER', persona: 'survivor', clock: 'SIM', seeds: 1,
    async run(session) {
      const c = ctx(session, 'survivor'); const p = c.pilot;
      await c.step('die-by-traffic (stand in the Hastings roadway)', async () => {
        const stop = WORLD.busStops[0];
        // Hastings road band centre (Map.streets: y 2622..2702, centre 2662).
        await p.goto(stop.x, 2662, { timeoutMs: 120000, arriveRadius: 18, sprint: true, label: 'roadway' });
        let minHealth = 100;
        const w = await p.waitFor(s => { if (typeof s.health === 'number') minHealth = Math.min(minHealth, s.health); return s.state === 'dead'; }, { timeoutMs: 720000, pollMs: 600, label: 'traffic-death' });
        const s = await p.snap();
        c.metrics.deathCause = s?.lastDeathCause; c.metrics.deaths = session.deathEvents; c.metrics.minHealthInRoad = minHealth;
        return { ok: w.ok, reason: w.ok ? '' : `no death within window; minHealth=${minHealth} finalHealth=${s?.health}`, detail: 'cause=' + (s?.lastDeathCause) };
      });
      await session.shot('death-screen');
      await c.step('respawn-after-death', async () => {
        if (!session.deathEvents.length) return { ok: false, reason: 'no death was recorded — respawn cannot be tested (step refuses a vacuous pass)' };
        await p.action('death-continue');
        await p.page.waitForTimeout(800);
        let s = await p.snap();
        if (s && s.state !== 'play') { await p.action('menu-to-select'); await p.page.waitForTimeout(800); s = await p.snap(); }
        if (s && s.state !== 'play') { await p.action('select-to-play'); await p.page.waitForTimeout(800); s = await p.snap(); }
        const nearSpawn = s ? WORLD.spawnPoints.some(sp => Math.hypot(sp.x - s.x, sp.y - s.y) < 120) : false;
        c.metrics.respawn = s ? { x: Math.round(s.x), y: Math.round(s.y), state: s.state, nearSpawnPoint: nearSpawn } : null;
        return { ok: !!s && s.state === 'play', detail: JSON.stringify(c.metrics.respawn) };
      });
      const pass = c.steps.every(s => s.ok);
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S7-the-courts', title: 'THE COURTS', persona: 'completionist', clock: 'SIM', seeds: 1,
    async run(session) {
      const c = ctx(session, 'completionist'); const p = c.pilot;
      await c.step('transit-board (fund the purse with a job, then wait at Cambie)', async () => {
        // The probe evidence: a fresh body (purse 0¢) pressing E
        // at the stop for 6 min / 4 game-hours never boards, and
        // the first E snaps the player ~45px into the roadway.
        // This step funds the purse first (fare is 310¢ from the
        // purse), stands exactly on the stop point, presses E
        // ONCE (the prompt says "E wait for the bus"), and then
        // only watches.
        const job = await runJob(p, { timeoutMs: 420000 });
        const sJ = await p.snap();
        c.metrics.purseAfterJob = sJ?.purse;
        const stop = WORLD.busStops[0];
        await p.goto(stop.x, stop.y, { timeoutMs: 90000, arriveRadius: 8, sprint: true, label: 'exact-stop' });
        const posBefore = await p.pos();
        await p.interact('wait-for-bus');
        await p.page.waitForTimeout(1500);
        const posAfterE = await p.pos();
        c.metrics.stopSnapPx = Math.round(Math.hypot(posAfterE.x - posBefore.x, posAfterE.y - posBefore.y));
        const w = await p.waitFor(sn => !!sn.ride || Math.hypot(sn.vx || 0, sn.vy || 0) > 40, { timeoutMs: 360000, pollMs: 500, label: 'bus-boards' });
        const end = await p.snap();
        c.metrics.rideEnd = { ride: end?.ride ?? null, purse: end?.purse, hour: end?.hour };
        return { ok: w.ok, reason: w.ok ? '' : 'no boarding within 6 min of waiting (purse after job: ' + sJ?.purse + '¢)', detail: 'jobOk=' + job.ok + ' stopSnapPx=' + c.metrics.stopSnapPx };
      });
      await c.step('grandmother-at-the-benches', async () => {
        const s = await p.snap();
        const gran = (s?.bodies || []).find(b => b.type === 'grandmother');
        if (!gran) return { ok: false, reason: 'no grandmother body in census tap' };
        // On foot: the benches are ~5,800px east of spawn; the
        // courts evidence does not ride on the transit verdict.
        const r = await talkTo(p, b => b.type === 'grandmother', { timeoutMs: 420000 });
        const end = await p.snap();
        c.metrics.summonsAfter = end?.waves?.summons;
        return { ok: r.ok, reason: r.reason || '', detail: 'interactChanged=' + r.interactChanged + ' choices=' + r.choices };
      });
      await c.step('goof-to-law (needs a law body)', async () => {
        const s = await p.snap();
        const law = (s?.bodies || []).find(b => /law|park|patrol|sergeant/i.test((b.role || '') + ' ' + (b.type || '') + ' ' + (b.name || '')));
        if (!law) return { ok: false, reason: 'no law-type body in census tap this session' };
        const r = await talkTo(p, b => b === law || b.name === law.name, { timeoutMs: 120000, maxChoices: 8 });
        const end = await p.snap();
        return { ok: r.ok, detail: 'goof=' + (end?.waves?.goof) };
      });
      c.unreached('dealer-court (the Connection, midnight)', 'Court sits 23:00-01:00; this session window starts 07:00 and the embodied clock on this hardware reaches evening at best — midnight court not attempted in baseline (see S5 hour trail).');
      c.unreached('night-depot endings', 'Requires the full favour ladder + night hours; beyond baseline session windows. UNPLAYED.');
      const pass = c.steps[1].ok;
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S8-offline', title: 'OFFLINE IS THE PRINT RUN', persona: 'stranger', clock: 'REAL', seeds: 1, offlineAfterBoot: true, blockExternal: false,
    async run(session) {
      const c = ctx(session, 'stranger'); const p = c.pilot;
      await session.shot('offline-boot');
      await c.step('boots-and-plays-offline', async () => {
        const s = await p.snap();
        if (!s) return { ok: false, reason: 'no state offline' };
        const a = await p.pos(); await p.hold(['KeyD'], 1500); const b = await p.pos();
        return { ok: Math.hypot(b.x - a.x, b.y - a.y) > 30 && s.state === 'play', detail: `state=${s.state}` };
      });
      await c.step('a-job-offline', async () => {
        const r = await runJob(p, { timeoutMs: 300000, sprint: false });
        return { ok: r.ok, reason: r.reason, detail: `kind=${r.kind} handledDelta=${r.handledDelta}` };
      });
      c.metrics.externalAttempts = session.externalRequests;
      c.metrics.netFailures = session.netLog.length;
      const pass = c.steps.every(s => s.ok);
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S9-recovery', title: 'RECOVERY', persona: 'stranger', clock: 'REAL', seeds: 1,
    async run(session) {
      const c = ctx(session, 'stranger'); const p = c.pilot; const page = session.page;
      const readIdentity = () => page.evaluate(() => { try { const v = JSON.parse(localStorage.getItem('skidz.identity.v1') || 'null'); const d = (v && v.data) || v; return d ? { accountId: d.accountId || d.id || null } : null; } catch { return null; } });
      const id0 = await readIdentity();
      c.metrics.identityBefore = id0;
      const openPanel = async () => {
        const visible = () => page.evaluate(() => { const el = document.getElementById('account-panel'); return el && !el.hidden; });
        if (await visible()) return 'already-open';
        await p.key('Escape', 'pause');
        await page.waitForTimeout(900);
        if (await visible()) return 'escape';
        await session.shot('pause-menu');
        // The pause menu's real contract (ui.js): cursor moves on
        // move-vector EDGES (tap S), rows are
        // [resume, sound, volume, text, account, manuals,
        // credits, journal], activation is E or Space — Enter is
        // 'finish' and does nothing here. Account is index 4.
        for (let i = 0; i < 4; i++) { await p.hold(['KeyS'], 130); await page.waitForTimeout(160); }
        await p.key('KeyE', 'activate-account-row');
        await page.waitForTimeout(900);
        if (await visible()) return 'cursor-to-account+E';
        // Fallback: a mouse player clicks the row (fixed geometry
        // in the 1280x800 lane: ACCOUNT row at ~640,389).
        await page.mouse.click(640, 389);
        await session.input('mouse', 'pause-menu ACCOUNT row @640,389');
        await page.waitForTimeout(900);
        if (await visible()) return 'mouse-row-click';
        return null;
      };
      await c.step('open-account-panel', async () => {
        const how = await openPanel();
        if (!how) await session.shot('account-panel-attempt');
        return { ok: !!how, reason: how ? '' : 'account panel did not open via Escape / mouse row click / Digit4', detail: 'via=' + how };
      });
      let code = null;
      await c.step('read-recovery-code', async () => {
        code = await page.evaluate(() => document.getElementById('account-code')?.value || null);
        c.metrics.codeShape = code ? { prefix: code.slice(0, 12), length: code.length } : null;
        return { ok: !!code && code.startsWith('SKIDZ-KEY-1:'), detail: code ? 'code present, prefix ' + code.slice(0, 12) : 'no code in panel' };
      });
      await c.step('wipe-and-restore', async () => {
        if (!code) return { ok: false, reason: 'no code captured' };
        await page.evaluate(() => localStorage.clear());
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => !!window.__eastVanGame, null, { timeout: 45000 });
        const idWiped = await readIdentity();
        c.metrics.identityAfterWipe = idWiped;
        // Reopen panel on the fresh boot and restore via the DOM form.
        const how = await openPanel();
        if (!how) return { ok: false, reason: 'panel did not reopen after wipe (wiped identity: ' + JSON.stringify(idWiped) + ')' };
        await page.fill('#account-restore', code);
        await page.click('#account-restore-btn');
        await page.waitForTimeout(1500);
        const status = await page.evaluate(() => document.getElementById('account-status')?.textContent || '');
        const idAfter = await readIdentity();
        const same = id0 && idAfter && id0.accountId && id0.accountId === idAfter.accountId;
        c.metrics.restoreStatus = status; c.metrics.sameAccount = same;
        return { ok: !!same, detail: 'status="' + status + '" sameAccount=' + same };
      });
      const pass = c.steps.every(s => s.ok);
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'X1-explorer-coverage', title: 'EXPLORER COVERAGE (not a P2 gate)', persona: 'explorer', clock: 'SIM', seeds: 1, gating: false,
    async run(session, opts = {}) {
      const c = ctx(session, 'explorer'); const p = c.pilot;
      const minutes = opts.exploreMinutes || 12;
      // Waypoints: named places in the DTES band + job nodes + spots.
      const s0 = await p.snap();
      const waypoints = [
        ...WORLD.places.filter(pl => Number.isFinite(pl.x) && pl.y > 1500 && pl.y < 4500).map(pl => ({ name: pl.name, kind: pl.kind, x: pl.x, y: pl.y })),
        ...WORLD.spawnPoints.map(sp => ({ name: 'node:' + sp.name, kind: 'node', x: sp.x, y: sp.y })),
        ...((s0?.spots) || []).map(sp => ({ name: 'spot:' + sp.id, kind: 'spot', x: sp.x, y: sp.y })),
      ];
      const visited = new Set(); const touchedSystems = new Set();
      const t0 = Date.now();
      let i = 0;
      // Deterministic shuffle by pilot rng so runs are comparable.
      const order = [...waypoints].sort(() => p.rng() - 0.5);
      while (Date.now() - t0 < minutes * 60000 && i < order.length) {
        const wp = order[i++];
        const go = await p.goto(wp.x, wp.y, { timeoutMs: 100000, arriveRadius: 60, sprint: true, label: 'explore:' + wp.name });
        const s = await p.snap();
        if (s && Math.hypot(wp.x - s.x, wp.y - s.y) < 160) { visited.add(wp.name); if (wp.kind) touchedSystems.add(wp.kind); }
        if (s && s.state === 'dead') break;
        if (go.arrived && p.rng() < 0.5) await p.interact('explore-touch');
      }
      c.metrics.waypointsTotal = waypoints.length;
      c.metrics.waypointsVisited = visited.size;
      c.metrics.visited = [...visited].slice(0, 80);
      c.metrics.coverageRatio = Math.round((visited.size / Math.max(1, waypoints.length)) * 1000) / 1000;
      return { verdict: visited.size > 0 ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
  {
    id: 'S10-soak', title: 'SOAK (bounded baseline rotation)', persona: 'monkey', clock: 'SIM', seeds: 1, bounded: 'Full spec is SIM 8h + REAL 1h (overnight). Baseline runs a bounded 15-minute rotation; the script accepts --soak-minutes for the full run.',
    async run(session, opts = {}) {
      const c = ctx(session, 'monkey'); const p = c.pilot;
      const minutes = opts.soakMinutes || 15;
      const heap0 = await session.page.evaluate(() => performance.memory?.usedJSHeapSize || null).catch(() => null);
      await c.step(`monkey-input (${minutes} min bounded)`, async () => {
        const keys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'Space', 'KeyJ', 'KeyG', 'KeyM', 'Digit1', 'Digit2', 'Escape', 'Enter'];
        const t0 = Date.now();
        let n = 0;
        while (Date.now() - t0 < minutes * 60000) {
          const k = keys[Math.floor(p.rng() * keys.length)];
          if (p.rng() < 0.4) await p.hold([k], 300 + Math.floor(p.rng() * 900));
          else await p.key(k, 'monkey');
          n++;
          if (n % 40 === 0) { const stuck = session.checkStuck(); if (stuck) return { ok: false, reason: 'stuck oracle: ' + stuck.detail }; }
          if (session.errors.some(e => e.kind === 'pageerror')) return { ok: false, reason: 'pageerror during monkey phase' };
        }
        c.metrics.monkeyInputs = n;
        return { ok: true, detail: n + ' random inputs, no crash/stuck oracle hit' };
      });
      await c.step('chaos: corrupt the account key, reload', async () => {
        await session.page.evaluate(() => { localStorage.setItem('skidz.account.v1', '{corrupted-by-monkey'); });
        await session.page.reload({ waitUntil: 'domcontentloaded' });
        await session.page.waitForFunction(() => !!window.__eastVanGame, null, { timeout: 45000 });
        const s = await p.snap();
        return { ok: !!s && s.state === 'play', detail: 'game recovered to play after corrupted account storage' };
      });
      await c.step('hustler-one-job-after-chaos', async () => {
        const hp = makePilot(session, 'hustler');
        const r = await runJob(hp, { timeoutMs: 300000, sprint: true });
        return { ok: r.ok, reason: r.reason, detail: `kind=${r.kind} handledDelta=${r.handledDelta}` };
      });
      const heap1 = await session.page.evaluate(() => performance.memory?.usedJSHeapSize || null).catch(() => null);
      c.metrics.heap = { start: heap0, end: heap1 };
      const pass = c.steps.every(s => s.ok);
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
];
