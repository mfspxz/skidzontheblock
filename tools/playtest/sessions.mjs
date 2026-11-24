// WO-P2 — Session scripts: the "for realzies" set. Each is a goal
// sequence with per-step success oracles read from state/screen.
// A step that cannot be reached is recorded UNREACHED with its
// reason — never silently skipped, never walked around.
import { PERSONAS, makePilot, runJob, talkTo, eatSomewhere, sleepAtSpot, WORLD, nodePos } from './personas.mjs';
import { legBudgetMs, REPLANS } from './budget.mjs';
import { planExplorerRoute } from './explorer.mjs';

function ctx(session, personaName, opts = {}) {
  const pilot = makePilot(session, personaName);
  const steps = [];
  const metrics = {};
  const t0 = Date.now();
  // v13: a fresh boot stands behind the Machine 001 start
  // screen. Every session except the one that tests the
  // screen itself dismisses it with a real Enter press
  // before its first step — what a player does.
  const ready = opts.keepStartScreen ? Promise.resolve(false) : session.dismissStartScreen().catch(() => false);
  return {
    pilot, steps, metrics, ready,
    async step(name, fn) {
      await ready;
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
      c.metrics.startScreenSeen = !!session.startScreenSeen; // v13: Machine 001 screen stands at boot (dismissed by ctx)
      c.metrics.characterCreationSeen = false; // no creation surface appeared (the start screen is a title, not creation)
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
        const r = await runJob(p, { sprint: false });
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
          const jr = await runJob(p, { sprint: true });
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
          const jr = await runJob(p, { sprint: true });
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
    async run(session, opts = {}) {
      const c = ctx(session, 'survivor'); const p = c.pilot;
      const nightWindowMs = (opts.nightWindowMinutes || 25) * 60000;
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
        while (Date.now() - t0 < nightWindowMs) {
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
        // Hastings road band centre from the live street data
        // (v13 frame: band y 136950..137270, centre ~137110).
        const hast = WORLD.streets.find(s => /hastings/i.test(s.name || ''));
        const roadY = hast ? (hast.centerY ?? (hast.y + hast.height / 2)) : stop.y;
        c.metrics.roadY = Math.round(roadY);
        await p.goto(stop.x, roadY, { arriveRadius: 18, sprint: true, label: 'roadway' });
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
        const job = await runJob(p);
        const sJ = await p.snap();
        c.metrics.purseAfterJob = sJ?.purse;
        const stop = WORLD.busStops[0];
        await p.goto(stop.x, stop.y, { arriveRadius: 8, sprint: true, label: 'exact-stop' });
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
        // The walk is budget-derived inside talkTo's goto (F-15);
        // this timeout is only the census search window.
        const r = await talkTo(p, b => b.type === 'grandmother');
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
        const r = await runJob(p, { sprint: false });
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
    id: 'S11-v13-systems', title: 'V13 NEW SYSTEMS (start screen, labels, slope, density ebb/flow, 03:00)', persona: 'hustler', clock: 'SIM', seeds: 1, gating: false,
    async run(session) {
      const c = ctx(session, 'hustler', { keepStartScreen: true }); const p = c.pilot;
      const page = session.page;
      // Zone classification mirroring dist/js/systems/density.js
      // (DENSITY_ZONES precedence + the Hastings corridor band;
      // projection from DTES_DATA.meta: origin 49.320/-123.170,
      // 32 px/m). Kept local so a data-module import failure
      // can never take the whole battery down.
      const PPM = 32, OLAT = 49.320, OLON = -123.170, MPD = 111320, LONS = MPD * Math.cos(OLAT * Math.PI / 180);
      const px = lon => (lon - OLON) * LONS * PPM;
      const py = lat => (OLAT - lat) * MPD * PPM;
      const ZONES = [
        { id: 'main-hastings-crossroads', lat: 49.28151, lon: -123.09998, rM: 110 },
        { id: 'oppenheimer', lat: 49.282765, lon: -123.09495, rM: 80 },
        { id: 'chinatown', lat: 49.28030, lon: -123.10050, rM: 280 },
        { id: 'gastown', lat: 49.28470, lon: -123.10600, rM: 300 },
        { id: 'dtes-core', lat: 49.28240, lon: -123.09680, rM: 330 },
      ];
      const zoneAt = (x, y) => {
        for (const z of ZONES) if (Math.hypot(x - px(z.lon), y - py(z.lat)) <= z.rM * PPM) return z.id;
        const lat = OLAT - y / (MPD * PPM), lon = OLON + x / (LONS * PPM);
        if (Math.abs(lat - 49.28151) <= 0.0006 && lon >= -123.10984 && lon <= -123.07850) return 'hastings-corridor';
        return null;
      };
      const census = (snap) => {
        const counts = {};
        for (const b of snap?.bodies || []) { const z = zoneAt(b.x, b.y); if (z) counts[z] = (counts[z] || 0) + 1; }
        return counts;
      };
      const DTES = { x: px(-123.09998), y: py(49.28151) };   // Main & Hastings crossroads centre
      const GASTOWN = { x: px(-123.10600), y: py(49.28470) };
      // Cross-town travel at the life-size frame: one goto
      // gives up after 15 stuck-recoveries against a building
      // wall (observed at x~142.5k on Hastings). The baseline's
      // own pattern (runJob) is to re-plan and re-issue — do
      // the same, and keep the stuck count as friction
      // evidence instead of hiding it. F-15: the re-plan
      // budget is derived, not the old flat 600 s — REPLANS
      // full derived leg budgets for the actual distance
      // (budget.mjs), unless a caller passes its own budgetMs.
      const travel = async (x, y, { budgetMs = null, arriveRadius = 300, label = 'travel' } = {}) => {
        const t0 = Date.now();
        if (budgetMs == null) {
          const s0 = await p.snap();
          const d0 = s0 ? Math.hypot(x - s0.x, y - s0.y) : 0;
          budgetMs = legBudgetMs(d0) * REPLANS;
        }
        let stucks = 0, attempts = 0;
        while (Date.now() - t0 < budgetMs) {
          attempts++;
          const go = await p.goto(x, y, { arriveRadius, sprint: true, label });
          stucks += go.stucks || 0;
          if (go.arrived) { c.metrics['travel_' + label] = { attempts, stucks, ms: Date.now() - t0 }; return { arrived: true, stucks, attempts }; }
          if (go.reason === 'died') { c.metrics['travel_' + label] = { attempts, stucks, died: true }; return { arrived: false, reason: 'died', stucks, attempts }; }
          const s = await p.snap();
          if (s && Math.hypot(x - s.x, y - s.y) <= arriveRadius) { c.metrics['travel_' + label] = { attempts, stucks, ms: Date.now() - t0 }; return { arrived: true, stucks, attempts }; }
        }
        c.metrics['travel_' + label] = { attempts, stucks, ms: Date.now() - t0, budgetExhausted: true };
        return { arrived: false, reason: 'budget-exhausted', stucks, attempts };
      };
      const waitHour = async (pred, capMs, label) => {
        const t0 = Date.now();
        while (Date.now() - t0 < capMs) {
          const s = await p.snap();
          if (s && pred(s)) return { ok: true, snap: s };
          if (s && s.state === 'dead') return { ok: false, snap: s, reason: 'died waiting for ' + label };
          // Survivor discipline: the v13 hunger clock empties
          // in ~7 game-hours and then health drains — a body
          // that waits hungry starves before 03:00 (proven by
          // S1 seed 2's 'starved' death). Refuel at the nearest
          // food place whenever hunger runs low.
          if (s && typeof s.hunger === 'number' && s.hunger < 30) {
            await eatSomewhere(p, { places: foodPlacesNear(s.x, s.y, 4), timeoutMs: 240000 });
          }
          await p.hold(['KeyA'], 250); await p.hold(['KeyD'], 250);
          await page.waitForTimeout(1200);
        }
        const s = await p.snap();
        return { ok: false, snap: s, reason: `cap hit waiting for ${label}; at day ${s?.day} ${s?.hour?.toFixed?.(1)}` };
      };

      await c.step('start-screen shows once, dismisses exactly once', async () => {
        const seen = !!session.startScreenSeen;
        await session.shot('start-screen');
        const dismissed = await session.dismissStartScreen();
        const hiddenAfter = await page.evaluate(() => document.getElementById('start-screen')?.hidden);
        // Second and third gestures must be no-ops: screen stays
        // hidden, no error, game still in play.
        await p.key('Enter', 'second-gesture');
        await p.interact('third-gesture');
        const stillHidden = await page.evaluate(() => document.getElementById('start-screen')?.hidden);
        await p.key('Escape', 'pause'); await page.waitForTimeout(500);
        await p.key('Escape', 'resume'); await page.waitForTimeout(500);
        const afterPause = await page.evaluate(() => document.getElementById('start-screen')?.hidden);
        const s = await p.snap();
        c.metrics.startScreen = { seen, dismissed, hiddenAfter, stillHidden, afterPause, state: s?.state };
        return { ok: seen && dismissed && hiddenAfter === true && stillHidden === true && afterPause === true && s?.state === 'play', detail: JSON.stringify(c.metrics.startScreen) };
      });
      await c.step('density census — midday DTES (Main & Hastings)', async () => {
        const w = await waitHour(s => s.hour >= 11.5, 1800000, 'midday');
        if (!w.ok) return { ok: false, reason: w.reason };
        const go = await travel(DTES.x, DTES.y, { arriveRadius: 300, label: 'census-dtes-midday' });
        await page.waitForTimeout(2500);
        const s = await p.snap();
        c.metrics.censusMiddayDTES = census(s); c.metrics.censusMiddayDTESHour = s?.hour;
        return { ok: go.arrived, detail: `hour=${s?.hour?.toFixed?.(1)} counts=${JSON.stringify(c.metrics.censusMiddayDTES)} totalBodies=${(s?.bodies || []).length}` };
      });
      await c.step('density census — midday Gastown', async () => {
        const go = await travel(GASTOWN.x, GASTOWN.y, { arriveRadius: 300, label: 'census-gastown-midday' });
        await page.waitForTimeout(2500);
        const s = await p.snap();
        c.metrics.censusMiddayGastown = census(s); c.metrics.censusMiddayGastownHour = s?.hour;
        return { ok: go.arrived, detail: `hour=${s?.hour?.toFixed?.(1)} counts=${JSON.stringify(c.metrics.censusMiddayGastown)} totalBodies=${(s?.bodies || []).length}` };
      });
      await c.step('labels — present at their ground, no floating field', async () => {
        const park = WORLD.spawnPoints[4]; // Pigeon Park
        const go = await travel(park.x, park.y, { arriveRadius: 60, label: 'labels-park' });
        await page.waitForTimeout(1200);
        await session.shot('labels-at-park');
        // ~100 m west: the park (and its name) leave the 30 m
        // view entirely — the v12 complaint was names floating
        // over ground the player is nowhere near.
        await travel(park.x - 3200, park.y, { arriveRadius: 80, label: 'labels-far' });
        await page.waitForTimeout(1200);
        await session.shot('labels-far-view');
        const s = await p.snap();
        c.metrics.labelCheck = { atPark: go.arrived, farPos: s ? { x: Math.round(s.x), y: Math.round(s.y) } : null, viewWorldM: '30x17 (960x540 @32px/m)', gateM: 'full <=37.5m, gone >=67.5m from view centre (LABEL_DIALS)' };
        return { ok: go.arrived, detail: 'shots: labels-at-park (name on its ground), labels-far-view (~100 m off, no park name in frame)' };
      });
      await c.step('slope physics — the bluff (uphill slower than downhill)', async () => {
        // Steepest sampled grid ground near the DTES (grade
        // ~0.31-0.37, gradient dir ~(-0.8,-0.55): uphill = A+W,
        // downhill = D+S), from client/data/elevation.json.
        const candidates = [{ x: 140250, y: 146250 }, { x: 140000, y: 145000 }, { x: 140500, y: 147000 }];
        let anchor = null;
        for (const cand of candidates) {
          const go = await travel(cand.x, cand.y, { arriveRadius: 120, label: 'bluff' });
          if (go.arrived) { anchor = cand; break; }
        }
        if (!anchor) return { ok: false, reason: 'no bluff candidate reachable on foot' };
        const measure = async (keys) => {
          const a = await p.pos();
          await p.hold(keys, 4000);
          const b = await p.pos();
          // displacement projected on the gradient axis (-0.81,-0.59)
          return Math.round((b.x - a.x) * -0.81 + (b.y - a.y) * -0.59);
        };
        const up = await measure(['KeyA', 'KeyW']);       // +projection = uphill metres-px
        await travel(anchor.x, anchor.y, { arriveRadius: 60, label: 'bluff-reset' });
        const downRaw = await measure(['KeyD', 'KeyS']);  // projection negative = downhill
        const down = -downRaw;
        c.metrics.slope = { anchor, uphillPxIn4s: up, downhillPxIn4s: down };
        return { ok: down > up * 1.15 && down > 100, detail: `uphill ${up}px/4s vs downhill ${down}px/4s along the gradient (SLOPE_PHYSICS gain 2.2, clamp [0.5,1.35])` };
      });
      await c.step('density census — 03:00 DTES + Gastown, darkness capture', async () => {
        const s0 = await p.snap();
        if ((s0?.hunger ?? 100) < 80) await eatSomewhere(p, { places: foodPlacesNear(s0.x, s0.y, 4), timeoutMs: 240000 });
        const w = await waitHour(s => s.day >= 2 && s.hour >= 3, 4500000, '03:00');
        const sAt = await p.snap();
        await session.shot('night-0300');
        c.metrics.shot0300Hour = sAt ? { day: sAt.day, hour: sAt.hour } : null;
        if (!w.ok) return { ok: false, reason: w.reason, detail: 'night-0300 shot taken at whatever hour the cap ended' };
        const go = await travel(DTES.x, DTES.y, { arriveRadius: 300, label: 'census-dtes-0300' });
        await page.waitForTimeout(2500);
        const s = await p.snap();
        c.metrics.census0300DTES = census(s); c.metrics.census0300DTESHour = s?.hour;
        let gastown = null;
        if (s && s.hour < 4.6) {
          const go2 = await travel(GASTOWN.x, GASTOWN.y, { arriveRadius: 300, label: 'census-gastown-0300' });
          await page.waitForTimeout(2500);
          const s2 = await p.snap();
          if (go2.arrived) { gastown = census(s2); c.metrics.census0300Gastown = gastown; c.metrics.census0300GastownHour = s2?.hour; }
        }
        return { ok: go.arrived, detail: `DTES@03:00=${JSON.stringify(c.metrics.census0300DTES)} Gastown@03:00=${JSON.stringify(gastown)} (midday DTES=${JSON.stringify(c.metrics.censusMiddayDTES)} Gastown=${JSON.stringify(c.metrics.censusMiddayGastown)})` };
      });
      const pass = c.steps[0].ok && c.steps[4].ok && !!c.metrics.census0300DTES;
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
      const hastC = WORLD.streets.find(s => /hastings/i.test(s.name || ''));
      const bandC = hastC ? (hastC.centerY ?? (hastC.y + hastC.height / 2)) : 0;
      const waypoints = [
        ...WORLD.places.filter(pl => Number.isFinite(pl.x) && Math.abs(pl.y - bandC) < 12000).map(pl => ({ name: pl.name, kind: pl.kind, x: pl.x, y: pl.y })),
        ...WORLD.spawnPoints.map(sp => ({ name: 'node:' + sp.name, kind: 'node', x: sp.x, y: sp.y })),
        ...((s0?.spots) || []).map(sp => ({ name: 'spot:' + sp.id, kind: 'spot', x: sp.x, y: sp.y })),
      ];
      const visited = new Set(); const touchedSystems = new Set();
      const t0 = Date.now();
      // F-13 (receipts/F13-EXPLORER.md): the dealt points are
      // lat/lon centroids — a third of them sit >160px from any
      // ground the body can occupy, so the visit check below
      // could never fire for them, and the old global rng shuffle
      // made the median leg 17,417px against a 100s leg budget,
      // so a session attempted ~10 cross-band legs and visited
      // none. The plan (explorer.mjs) aims each leg at the
      // waypoint's stand-point — the nearest ground the body can
      // occupy, the same "verbs from the edge" lesson
      // eatSomewhere/sleepAtSpot already carry — tours the
      // reachable set nearest-neighbour from where the body
      // stands, and names the unreachable-in-principle set in
      // the metrics instead of silently touring it. The visit
      // check itself is unchanged: within 160px of the dealt
      // point is a visit, exactly as v12/v13 measured it.
      const plan = planExplorerRoute(waypoints, s0 ? { x: s0.x, y: s0.y } : WORLD.spawnPoints[0]);
      // Consume the reachable set nearest-first, re-picked after
      // every leg from where the body actually ended it (a wedged
      // leg leaves the body somewhere the static tour did not
      // expect; measured in the F-13 receipt: dynamic re-pick
      // visits 35 vs the static tour's 27 in the headless mirror).
      const pool = [...plan.route];
      let anchor = s0 ? { x: s0.x, y: s0.y } : WORLD.spawnPoints[0];
      while (Date.now() - t0 < minutes * 60000 && pool.length) {
        let bi = 0, bd = Infinity;
        pool.forEach((w, j) => { const d = Math.hypot(w.stand.x - anchor.x, w.stand.y - anchor.y); if (d < bd) { bd = d; bi = j; } });
        const wp = pool.splice(bi, 1)[0];
        const go = await p.goto(wp.stand.x, wp.stand.y, { arriveRadius: 60, sprint: true, label: 'explore:' + wp.name });
        const s = await p.snap();
        if (s) {
          anchor = { x: s.x, y: s.y };
          if (Math.hypot(wp.x - s.x, wp.y - s.y) < 160) { visited.add(wp.name); if (wp.kind) touchedSystems.add(wp.kind); }
          if (s.state === 'dead') break;
        }
        if (go.arrived && p.rng() < 0.5) await p.interact('explore-touch');
      }
      c.metrics.waypointsTotal = waypoints.length;
      c.metrics.waypointsVisited = visited.size;
      c.metrics.visited = [...visited].slice(0, 80);
      c.metrics.waypointsReachable = plan.route.length;
      c.metrics.waypointsUnreachable = plan.unreachable.length;
      c.metrics.unreachableSample = plan.unreachable.slice(0, 40).map(w => w.name);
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
        const r = await runJob(hp, { sprint: true });
        return { ok: r.ok, reason: r.reason, detail: `kind=${r.kind} handledDelta=${r.handledDelta}` };
      });
      const heap1 = await session.page.evaluate(() => performance.memory?.usedJSHeapSize || null).catch(() => null);
      c.metrics.heap = { start: heap0, end: heap1 };
      const pass = c.steps.every(s => s.ok);
      return { verdict: pass ? 'PASS' : 'FAIL', steps: c.steps, metrics: c.metrics };
    },
  },
];
