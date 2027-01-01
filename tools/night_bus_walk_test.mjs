// tools/night_bus_walk_test.mjs — LANE H: the independent browser walk.
//
// WHAT THIS IS
// One clean Microsoft Edge session driving the shipped client with no
// game-code stubs: the real start screen, the real rAF loop, the real GTFS
// timetable dealing its real trips, the real boarding model, real keyboard
// input, real pixels read back off the 960x540 canvas backing store. This
// file edits nothing in client/ and the game is never told it is watched.
//
// TWO CLOCKS — read before believing any number here.
//   TEST CLOCK   Playwright's faked clock, parked at --clock (default
//                2026-12-31T19:05Z = 11:05 pm Vancouver, a Thursday, so the
//                GTFS *weekday* calendar deals). Every Date.now(), timer
//                and rAF timestamp in the page is this clock. `advance(ms)`
//                runs real frames at the clock's 60 Hz; `jump(ms)` is
//                fastForward (the shipped offline-gap catch-up path) used
//                where frame-by-frame history is not the point.
//   OBSERVED     the feed's own timestamps (feed_ts / fetched_at / vehicle
//   FEED         ts) and the weather payload's current.time. In sim mode
//                there is no feed at all: the street is the timetable the
//                game dealt. In feed mode the frames here are SYNTHESISED
//                IN THE REPEATER'S CONTRACT SHAPE, not captured from
//                production — production answers 503 key_not_configured
//                from this host, and that refusal is itself the first
//                observed state. Recorded as feedSource, never called a
//                capture. The transit service calendar keys off the TEST
//                CLOCK (transit.js vancouverWeekday(Date.now())); the feed's
//                ts keys off the observed feed. Both are reported apart.
//
// FIXTURES (inline: this lane owns only these two files)
//   WEATHER_FRAMES  Open-Meteo current blocks in the API's own field names,
//                   one per condition the work order names (clear, drizzle,
//                   downpour, fog, snow). Served as an origin response, so
//                   weather.js labels it LIVE. The 600000 ms fetch floor is
//                   asserted, never bypassed.
//   FEED_SCENES     GTFS-RT vehicle records in the shape transit.js
//                   normalizeVehicle reads, positioned from the DEALT stop
//                   coordinates by inverting the client's own projection.
//                   No invented geography.
//
// WHY THE RED MEANS SOMETHING
// Every scenario also has a rig-side ORACLE computed from the street itself:
// dwelling edges on Map.transitVehicles(), attributed to a stop by the
// client's own boardRadiusPx rule, keyed route+direction+stop with a visit
// ordinal, counted per GAME FRAME by an in-page rAF tap. The oracle checks
// must pass at the pinned base — they prove the rig sees the real world, so
// a red on a feature check cannot be dismissed as "the harness never
// fires". Feature checks read the lane modules through tolerant accessors
// (their export names are theirs to choose) and go red with a named cause
// when module or behaviour is absent. The reporter classifies every red:
//   FEATURE-MISSING  the behaviour does not exist in this tree
//   HARNESS-BUG      the rig failed to observe the world at all
// Nothing is softened to reach green; a blocked check stays red.
//
// RUN
//   node tools/night_bus_walk_test.mjs --negative-control
//   node tools/night_bus_walk_test.mjs --url http://127.0.0.1:8117
//   node tools/night_bus_walk_test.mjs --root D:\other\client --port 8117 --head <sha>
// Knobs: --seed --clock --weather --viewport-width/-height --out --stop-a
//        --stop-b --edge --keep-open --log
// Exit 0 all green · 1 at least one red (the state until the lanes land)
// · 2 the rig itself could not run.
// Evidence: <out>/night_bus_walk.json, <out>/night_bus_walk.log

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------- cli
const argv = process.argv.slice(2);
const flag = (name, dflt = undefined) => {
  const i = argv.indexOf(`--${name}`);
  if (i < 0) return dflt;
  const next = argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
};
const num = (name, dflt) => (flag(name) === undefined ? dflt : Number(flag(name)));

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const REPO = path.resolve(HERE, '..');
const OPT = {
  root: flag('root') || path.join(REPO, 'client'),
  port: num('port', 8117),
  url: flag('url') || null,
  out: flag('out') || 'D:\\skidz-verify-20261231\\out\\lane-h',
  seed: num('seed', 20261231),
  clock: flag('clock') || '2026-12-31T19:05:00.000Z',
  weather: flag('weather') || 'drizzle',
  viewport: { width: num('viewport-width', 1364), height: num('viewport-height', 900) },
  edge: flag('edge') || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  head: flag('head') || null,
  stopA: flag('stop-a') || 'hastings-0',
  stopB: flag('stop-b') || 'hastings-2',
  simWalkMs: num('sim-walk-ms', 45000),   // one game hour (45 s per game-hour)
  feedWalkMs: num('feed-walk-ms', 10000),
  negativeControl: Boolean(flag('negative-control')),
  keepOpen: Boolean(flag('keep-open')),
  logFile: flag('log') || null,
};

const LOG_LINES = [];
function log(...parts) {
  const line = parts.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ');
  LOG_LINES.push(line);
  process.stdout.write(line + '\n');
}

// -------------------------------------------------- recorded fixtures
// WMO code in weather.js deriveCondition(); field names are Open-Meteo's.
export const WEATHER_FRAMES = {
  clear: { temperature_2m: 6.1, precipitation: 0, rain: 0, weather_code: 0, wind_speed_10m: 6 },
  drizzle: { temperature_2m: 4.6, precipitation: 0.4, rain: 0.4, weather_code: 63, wind_speed_10m: 17 },
  downpour: { temperature_2m: 7.8, precipitation: 14.2, rain: 14.2, weather_code: 65, wind_speed_10m: 34 },
  fog: { temperature_2m: 2.4, precipitation: 0, rain: 0, weather_code: 45, wind_speed_10m: 4 },
  snow: { temperature_2m: -2.7, precipitation: 3.1, rain: 0, weather_code: 71, wind_speed_10m: 12 },
};

// at: a stop anchor name (position solved from the dealt stop px in-page),
// aheadPx: shift east along Hastings, speed: m/s (below the client's
// dwellSpeedMaxMps 0.5 reads as dwelling), dwell: static dwelling,
// cycleS: time-based dwell/leave rule, movingThrough+pxPerS: constant transit.
// `snapshots`: an explicit recorded sequence — the Nth /vehicles poll of the
// scene serves snapshot N. A recorded feed IS a sequence of snapshots, so
// multi-poll scenarios (re-arm, two-in-one-minute) are declared that way
// instead of pretending the client sees a continuous stream.
// A recorded feed is a sequence of snapshots, so every scene declares one:
// snapshots[0] is always a CLEAR frame (one bus moving, nothing dwelling) that
// flushes whatever the previous scene left in the client's vehicle map, and
// snapshots[1..] are the measured frames. runFeed polls once per entry.
const CLEAR_SHOT = { note: 'no vehicle dwells anywhere', vehicles: [{ vid: 'H-900', route: 'R5', trip: 'T-900', dir: 0, at: 'stopB', aheadPx: 6000, speed: 6.5, bearing: 90 }] };
const dwell = (vid, route, trip, at, dir = 0) => ({ vid, route, trip, dir, at, aheadPx: 0, speed: 0, bearing: dir === 0 ? 90 : 270, dwell: true });

export const FEED_SCENES = {
  clear: { note: 'one R5 well east and moving; nothing dwells anywhere', snapshots: [CLEAR_SHOT] },
  'dwell-here': { note: 'poll 1 clear, poll 2: one R5 dwelling at stop B', snapshots: [CLEAR_SHOT, { vehicles: [dwell('H-901', 'R5', 'T-901', 'stopB')] }] },
  'miss-elsewhere': { note: 'poll 2: one R5 dwelling at stop A while the rider waits at stop B', snapshots: [CLEAR_SHOT, { vehicles: [dwell('H-902', 'R5', 'T-902', 'stopA')] }] },
  'two-in-one-minute': {
    note: 'poll 2: R5 dwells at B. poll 3 (~21 s later, the refreshMs dial): route 19 dwells at B too and route 3 dwells at A — three arrivals inside one test-clock minute, at two stops',
    snapshots: [
      CLEAR_SHOT,
      { vehicles: [dwell('H-903', 'R5', 'T-903', 'stopB')] },
      { vehicles: [dwell('H-903', 'R5', 'T-903', 'stopB'), dwell('H-904', '19', 'T-904', 'stopB'), dwell('H-908', '3', 'T-908', 'stopA', 1)] },
    ],
  },
  'repeat-dwell': { note: 'poll 2: one R5 dwells at stop B continuously (>=600 game frames)', snapshots: [CLEAR_SHOT, { vehicles: [dwell('H-905', 'R5', 'T-905', 'stopB')] }] },
  'through-no-stop': {
    note: 'poll 2: an express crosses stop B at 7 m/s without dwelling (the client dead-reckons it across the frame horizon)',
    snapshots: [CLEAR_SHOT, { vehicles: [{ vid: 'H-906', route: 'R5', trip: 'T-906', dir: 0, at: 'stopB', aheadPx: -1400, speed: 7, bearing: 90, movingThrough: true, pxPerS: 224 }] }],
  },
  'loop-return': {
    note: 'same trip+stop: dwell (poll 2) -> depart east 1800px at 6.4 m/s (poll 3) -> dwell again (poll 4). A true departure must re-arm the ordinal.',
    snapshots: [
      CLEAR_SHOT,
      { vehicles: [dwell('H-907', 'R5', 'T-907', 'stopB')] },
      { vehicles: [{ vid: 'H-907', route: 'R5', trip: 'T-907', dir: 0, at: 'stopB', aheadPx: 1800, speed: 6.4, bearing: 90 }] },
      { vehicles: [dwell('H-907', 'R5', 'T-907', 'stopB')] },
    ],
  },
  // A RIDE, as a recorded feed actually looks: sparse fixes. One poll every
  // refreshMs (20 s), so the run between the boarding stop (hastings-2) and
  // the alighting stop (hastings-3, 15743 world px = 492 m east) is four
  // moving fixes at 7 m/s (224 px/s -> 4480 px per poll) and then a dwell.
  // Nothing here teleports the player: Map.update pins the rider to the bus.
  'ride-b-to-c': {
    note: 'poll 2: R5 dwells at hastings-2; polls 3-6: the same trip east at 7 m/s; poll 7: it dwells at hastings-3',
    snapshots: [
      CLEAR_SHOT,
      { vehicles: [dwell('H-910', 'R5', 'T-910', 'stopB')] },
      { vehicles: [{ vid: 'H-910', route: 'R5', trip: 'T-910', dir: 0, atStop: 'hastings-3', aheadPx: -11300, speed: 7, bearing: 90 }] },
      { vehicles: [{ vid: 'H-910', route: 'R5', trip: 'T-910', dir: 0, atStop: 'hastings-3', aheadPx: -6800, speed: 7, bearing: 90 }] },
      { vehicles: [{ vid: 'H-910', route: 'R5', trip: 'T-910', dir: 0, atStop: 'hastings-3', aheadPx: -2300, speed: 7, bearing: 90 }] },
      { vehicles: [{ vid: 'H-910', route: 'R5', trip: 'T-910', dir: 0, atStop: 'hastings-3', aheadPx: 1900, speed: 7, bearing: 90 }] },
      { vehicles: [{ vid: 'H-910', route: 'R5', trip: 'T-910', dir: 0, atStop: 'hastings-3', aheadPx: 0, speed: 0, bearing: 90, dwell: true }] },
    ],
  },
};

// ------------------------------------------- page bootstrap (document start)
function rigBootstrap(cfg) {
  const H = {
    frames: [], fetchLog: [], keys: [], prompts: [], errors: [],
    weatherCode: cfg.weather, feedScene: null, feedStartMs: null, sceneAnchors: null, pollN: 0, armIndex: null,
    paintRec: null, oracle: null,
  };
  window.__H = H;

  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  const kindOf = (url) => (url.includes('open-meteo.com') ? 'weather'
    : url.includes('translink-repeater') ? 'feed' : 'origin');

  window.fetch = async (input, init) => {
    const url = String(typeof input === 'string' ? input : (input && input.url) || '');
    const k = kindOf(url);
    const entry = { url: url.slice(0, 140), kind: k, at: Date.now(), status: null };
    H.fetchLog.push(entry);
    if (H.fetchLog.length > 3000) H.fetchLog.splice(0, 1500);

    if (k === 'weather') {
      const frame = cfg.weatherFrames[H.weatherCode] || cfg.weatherFrames.drizzle;
      entry.status = 200;
      entry.frame = H.weatherCode;
      return new Response(JSON.stringify({
        skidzLaneH: { fixture: 'recorded-open-meteo-frame', code: H.weatherCode },
        current: { time: new Date(Date.now()).toISOString(), ...frame },
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }

    if (k === 'feed') {
      // Until a scene is armed the repeater answers exactly what production
      // answers today: 503 key_not_configured (simulation by construction).
      if (!H.feedScene || !H.sceneAnchors) {
        entry.status = 503;
        return new Response(JSON.stringify({ error: 'key_not_configured' }),
          { status: 503, headers: { 'content-type': 'application/json' } });
      }
      const scene = cfg.feedScenes[H.feedScene];
      const nowMs = Date.now();
      if (H.feedStartMs === null) H.feedStartMs = nowMs;
      const t = (nowMs - H.feedStartMs) / 1000;
      const which = url.endsWith('/trips') ? 'trips' : url.endsWith('/alerts') ? 'alerts' : 'vehicles';
      // A recorded feed is a SEQUENCE of snapshots. When a scene declares
      // `snapshots`, the Nth /vehicles poll serves snapshot N verbatim (the
      // last one repeats after that) and the client dead-reckons in between,
      // which is the shipped behaviour (maxExtrapolateS 120 s). Scenes without
      // snapshots are position rules evaluated at scene time t.
      if (which === 'vehicles') H.pollN += 1;
      // Which recorded frame goes on the wire is the rig's call, not a
      // side-effect of how many times the client happened to poll: armSnapshot
      // pins it, and pollN stays a diagnostic of the client's own cadence.
      const idx = H.armIndex === null || H.armIndex === undefined
        ? H.pollN - 1 : Math.min(H.armIndex, H.pollN - 1);
      const shot = Array.isArray(scene.snapshots)
        ? (scene.snapshots[Math.max(0, Math.min(idx, scene.snapshots.length - 1))] || scene.snapshots[0])
        : scene;
      const A = H.sceneAnchors;
      const vehicles = (shot.vehicles || []).map((v) => {
        const anchor = A[v.at] || (A.all && A.all[v.atStop]) || A.stopB;
        let ahead = v.aheadPx || 0;
        let speed = v.speed;
        let dwelling = v.dwell === true;
        if (v.movingThrough) ahead += v.pxPerS * t;
        if (v.cycleS !== undefined) {
          const phase = t % v.cycleS;
          dwelling = phase >= v.dwellWindowS[0] && phase <= v.dwellWindowS[1];
          speed = dwelling ? 0 : 6.4;
          ahead = dwelling ? 0 : 1500 + (phase / v.cycleS) * 3000;
        }
        return {
          entity_id: `ent-${v.vid}`, vehicle_id: v.vid, label: v.route, route_id: v.route,
          trip_id: v.trip, direction_id: v.dir,
          lat: anchor.lat, lon: anchor.lon + ahead * A.lonDegPerPx,
          bearing: v.bearing, speed,
          stop_id: dwelling ? anchor.id : null,
          ts: Math.floor(nowMs / 1000),
        };
      });
      const body = {
        feed: which, feed_ts: Math.floor(nowMs / 1000) - 3, fetched_at: nowMs - 3000,
        served_at: nowMs, age_s: 3, stale: false, count: which === 'vehicles' ? vehicles.length : 0,
      };
      if (which === 'vehicles') body.vehicles = vehicles;
      else if (which === 'trips') body.trips = [];
      else body.alerts = [];
      entry.status = 200;
      entry.feedTs = body.feed_ts;
      return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    }

    if (!realFetch) { entry.status = 599; return new Response('no real fetch', { status: 599 }); }
    try {
      const res = await realFetch(input, init);
      entry.status = res.status;
      return res;
    } catch (e) {
      entry.status = 0;
      H.errors.push('fetch ' + k + ' ' + String(e && e.message || e));
      throw e;
    }
  };

  const raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : null;
  if (raf) {
    window.requestAnimationFrame = (cb) => raf((ts) => {
      H.frames.push(ts);
      if (H.frames.length > 6000) H.frames.splice(0, 3000);
      try { if (H.tick) H.tick(); } catch (e) { H.errors.push('tick ' + String(e && e.message || e)); }
      return cb(ts);
    });
  }
  window.addEventListener('keydown', (e) => {
    H.keys.push({ code: e.code, at: Date.now() });
    if (H.keys.length > 400) H.keys.splice(0, 200);
  }, true);
}

// ------------------------------------------------- static origin
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon', '.txt': 'text/plain',
};

export function serve(root, port) {
  const ROOT = path.resolve(root);
  const server = http.createServer((req, res) => {
    try {
      const u = new URL(req.url, 'http://127.0.0.1');
      let p = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname)));
      if (!p.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }
      if (u.pathname === '/') p = path.join(ROOT, 'index.html');
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
      if (!fs.existsSync(p)) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('no such file: ' + u.pathname); return; }
      const body = fs.readFileSync(p);
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream',
        'Content-Length': body.length, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*',
      });
      res.end(body);
    } catch (e) { res.writeHead(500).end(String(e.message)); }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', 512, () => resolve(server));
  });
}

async function loadPlaywright() {
  for (const c of ['playwright-core', 'D:/skidz-verify-20261231/tools/node_modules/playwright-core/index.mjs']) {
    try { return await import(c.startsWith('D:') ? pathToFileURL(c).href : c); } catch { /* next */ }
  }
  throw new Error('playwright-core not resolvable from this lane');
}

function gitHead(cwd) {
  const r = spawnSync('git', ['-C', cwd, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

// ------------------------------------------------------------- the rig
export async function openRig(o) {
  const { chromium } = await loadPlaywright();
  let server = null;
  let url = o.url;
  if (!url) {
    server = await serve(o.root, o.port);
    url = `http://127.0.0.1:${o.port}`;
  }
  const browser = await chromium.launch({
    executablePath: o.edge,
    args: ['--enable-precise-memory-info', '--mute-audio'],
  });
  const ctx = await browser.newContext({ viewport: o.viewport, serviceWorkers: 'block', deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String((e && e.message) || e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(String(m.text()).slice(0, 240)); });

  await page.addInitScript({
    content: `(${rigBootstrap.toString()})(${JSON.stringify({ weather: o.weather, weatherFrames: WEATHER_FRAMES, feedScenes: FEED_SCENES })})`,
  });
  const T0 = Date.parse(o.clock);
  await page.clock.install({ time: T0 });
  await page.goto(`${url}/index.html`, { waitUntil: 'load', timeout: 45000 });

  const rig = {
    browser, ctx, page, server, url, T0, pageErrors, consoleErrors,
    advance: async (ms) => { await page.clock.runFor(ms); },
    jump: async (ms) => { await page.clock.fastForward(ms); },
    // The game POLLS Input.isPressed('interact') once per frame, so a
    // zero-delay press can land entirely between two frames and be invisible.
    // A tap is therefore a real, held key: down, some frames, up. (Measured:
    // press() left boarding.phase idle; a held KeyE produced 'waiting'.)
    tap: async (code, ms = 200) => {
      await page.keyboard.down(code);
      await page.clock.runFor(Math.max(120, Math.min(ms, 200)));
      await page.keyboard.up(code);
      await page.clock.runFor(60);
      if (ms > 260) await page.clock.runFor(ms - 260);
    },
    hold: async (code, ms) => { await page.keyboard.down(code); await page.clock.runFor(ms); await page.keyboard.up(code); await page.clock.runFor(60); },
    snap: (fn, arg) => page.evaluate(fn, arg),
    async close() {
      if (o.keepOpen) return;
      await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 25000))]).catch(() => {});
      if (server) server.close();
    },
  };

  await rig.advance(300);
  await page.waitForSelector('canvas#game', { timeout: 30000 });
  await page.getByRole('button', { name: 'Play SkidZ on the Block' }).click({ timeout: 20000 });
  let ready = false;
  for (let i = 0; i < 40 && !ready; i += 1) {
    await rig.advance(500);
    ready = await rig.snap(() => document.body.dataset.gameReady === 'true');
  }
  rig.ready = ready;
  return rig;
}

// Frame-accurate oracle, installed inside the page: counts dwelling
// vehicle-FRAMES (not samples) and derives visit edges with ordinals.
async function installOracle(rig) {
  await rig.snap(async () => {
    const MapM = (await import('/js/map.js')).Map;
    const EntitiesM = (await import('/js/v1-entities.js')).Entities;
    const O = {
      frames: 0, dwellFrames: {}, edges: [], vstate: {}, ordinals: {}, specials: {}, errors: [],
      startedAt: Date.now(), startedHour: window.__eastVanGame.hour,
      boardingEvents0: MapM.transit.boarding.events.length,
      mode: MapM.transit.mode, loopUp: false,
    };
    window.__H.oracle = O;
    const radius = MapM.transit.cfg.boardRadiusPx;
    const stopNear = (v) => {
      let best = null; let bd = radius;
      for (const s of MapM.busStops) {
        if (v.x === null || v.y === null) continue;
        const d = Math.hypot(v.x - s.x, v.y - s.y);
        if (d < bd) { bd = d; best = s; }
      }
      return best;
    };
    const tick = () => {
      const cfg = MapM.transit.cfg;
      for (const v of MapM.transitVehicles()) {
        if (v.kind && v.kind !== 'bus') continue; // skytrain/seabus is not a bus arrival
        const dwelling = v.dwelling === true
          || (Number.isFinite(v.speed) && v.speed < cfg.dwellSpeedMaxMps);
        const near = stopNear(v);
        const stopId = v.stopId || (near ? near.id : null);
        // Debounce state per VEHICLE (stable id), not per composite key: an
        // arrival edge is "was not dwelling at this stop" -> "is dwelling at
        // this stop". A true departure (speed back up / out of radius) re-arms.
        const st = O.vstate[v.id] || (O.vstate[v.id] = { dwelling: false, stop: null });
        if (dwelling) {
          O.dwellFrames[v.id] = (O.dwellFrames[v.id] || 0) + 1;
          if (stopId) {
            if (!st.dwelling || st.stop !== stopId) {
              const skey = `${v.routeId}|${v.directionId ?? 'x'}|${stopId}`;
              O.ordinals[skey] = (O.ordinals[skey] || 0) + 1;
              O.edges.push({
                route: v.routeId, direction: v.directionId ?? null, stop: stopId,
                vehicle: v.id, trip: v.tripId ?? null, ordinal: O.ordinals[skey],
                atMs: Date.now(), atHour: window.__eastVanGame.hour, frame: O.frames,
                simulated: v.simulated === true,
                attribution: v.stopId ? 'feed-stop-id' : 'board-radius-nearest',
                feedStopId: v.stopId ?? null, nearStopId: near ? near.id : null,
                speed: v.speed ?? null,
              });
            }
            st.dwelling = true; st.stop = stopId;
          } else {
            st.dwelling = true; st.stop = null; // slow mid-block: no edge yet
          }
        } else {
          st.dwelling = false; st.stop = null; // a true departure re-arms
        }
      }
      if (O.frames % 90 === 0) {
        for (const p of EntitiesM.populationBodies()) {
          const hit = /mrsa|pokey|illumin/i.test(String(p.name || '')) || p.personaId || p.visitId || p.encounterKind;
          if (!hit) continue;
          const id = String(p.id || p.identityId || p.name);
          if (!O.specials[id]) O.specials[id] = {
            id, name: p.name ?? null, kind: p.encounterKind ?? p.kind ?? null,
            persona: p.personaId ?? null, visit: p.visitId ?? null,
            firstFrame: O.frames, firstAt: Date.now(), x: Math.round(p.x), y: Math.round(p.y),
          };
        }
      }
    };
    window.__H.tick = tick;
    // Self-sustaining loop: page.clock.install replaces rAF after the init
    // script ran, so the tap in rigBootstrap is best-effort only. This loop is
    // what the frame counts in this harness are measured from.
    const raf = window.requestAnimationFrame.bind(window);
    const loop = () => {
      O.frames += 1;
      try { tick(); } catch (e) {
        O.errors.push(String((e && e.stack) || e).slice(0, 300));
        if (O.errors.length > 4) { O.loopUp = false; return; }
      }
      raf(loop);
    };
    O.loopUp = true;
    raf(loop);
  });
}

async function readOracle(rig) {
  return rig.snap(async () => {
    const MapM = (await import('/js/map.js')).Map;
    const O = window.__H.oracle;
    const perStop = {}; const perMinute = {};
    for (const e of O.edges) {
      perStop[e.stop] = (perStop[e.stop] || 0) + 1;
      const b = Math.floor(e.atMs / 60000);
      perMinute[b] = (perMinute[b] || 0) + 1;
    }
    // Rolling (not calendar-bucketed) one-minute maximum: two arrivals 21 s
    // apart are "in one minute" even when they straddle a minute boundary.
    const times = O.edges.map((e) => e.atMs).sort((a, b) => a - b);
    let rolling = 0;
    for (const t0 of times) rolling = Math.max(rolling, times.filter((t) => t >= t0 && t - t0 <= 60000).length);
    return {
      frames: O.frames, startedAt: O.startedAt, startedHour: O.startedHour,
      spanMs: Date.now() - O.startedAt, hourTo: window.__eastVanGame.hour,
      modes: [...new Set([O.mode, MapM.transit.mode])],
      dwellFrames: O.dwellFrames,
      dwellFramesTotal: Object.values(O.dwellFrames).reduce((a, b) => a + b, 0),
      edges: O.edges, perStop, perMinute,
      maxEdgesInOneMinute: Math.max(0, ...Object.values(perMinute)),
      maxEdgesInAnyMinute: rolling,
      boardingEventsDelta: MapM.transit.boarding.events.length - O.boardingEvents0,
      boardingEventTypes: MapM.transit.boarding.events.slice(-8).map((e) => e.type),
      boarding: (() => { const b = MapM.transit.boarding; return { phase: b.phase, stop: b.stop && b.stop.id, vehicle: b.vehicleId }; })(),
      specials: Object.values(O.specials),
      gameFrames: O.frames,
      loopUp: O.loopUp === true, oracleErrors: O.errors,
    };
  });
}

async function facts(rig, o) {
  return rig.snap(async (opts) => {
    const tryImport = async (p) => { try { return await import(p); } catch { return { __missing: p }; } };
    const MapM = (await import('/js/map.js')).Map;
    const PlayerM = (await import('/js/player.js')).Player;
    const EntitiesM = (await import('/js/v1-entities.js')).Entities;
    const UI = (await tryImport('/js/ui.js')).UI;
    const H = window.__H;
    const game = window.__eastVanGame;
    const dbg = EntitiesM.getDebug();
    const cv = document.querySelector('canvas#game');
    if (UI && !UI.__hWrapped) {
      const orig = UI.showPrompt.bind(UI);
      UI.showPrompt = (text, action) => { H.prompts.push({ text: String(text), at: Date.now() }); if (H.prompts.length > 800) H.prompts.splice(0, 400); return orig(text, action); };
      UI.__hWrapped = true;
    }
    // inverse of transit.js project(): dealt stop px -> lat/lon.
    const MD = 111320;
    const cfg = MapM.transit.cfg;
    const lonDegPerPx = 1 / (MD * Math.cos(cfg.originLat * Math.PI / 180) * cfg.pixelsPerMeter);
    const latDegPerPx = 1 / (MD * cfg.pixelsPerMeter);
    const anchor = (id) => {
      const s = MapM.busStops.find((x) => x.id === id);
      return s ? { id: s.id, x: s.x, y: s.y, lat: cfg.originLat - s.y * latDegPerPx, lon: cfg.originLon + s.x * lonDegPerPx } : null;
    };
    H.sceneAnchors = {
      stopA: anchor(opts.stopA), stopB: anchor(opts.stopB), lonDegPerPx,
      all: Object.fromEntries(MapM.busStops.map((s) => [s.id, anchor(s.id)])),
    };
    const viewScale = cv.width / MapM.camera.width;
    return {
      tree: { url: location.origin, href: location.href, head: opts.head, seed: opts.seed, testClock: new Date(Date.now()).toISOString(), testClockMs: Date.now() },
      viewport: { css: { w: innerWidth, h: innerHeight }, dpr: devicePixelRatio, canvasBacking: { w: cv.width, h: cv.height }, canvasCss: { w: Math.round(cv.getBoundingClientRect().width), h: Math.round(cv.getBoundingClientRect().height) }, viewScale },
      game: { ready: document.body.dataset.gameReady, hour: game.hour, day: game.day, dayKey: game.dayCycle && game.dayCycle.dayKey ? game.dayCycle.dayKey() : null },
      player: { x: Math.round(PlayerM.x), y: Math.round(PlayerM.y), health: PlayerM.stats && PlayerM.stats.health },
      camera: { x: Math.round(MapM.camera.x), y: Math.round(MapM.camera.y), w: MapM.camera.width, h: MapM.camera.height },
      stops: MapM.busStops.map((s) => ({ id: s.id, name: s.name, x: Math.round(s.x), y: Math.round(s.y), route: s.route })),
      chosen: { a: anchor(opts.stopA), b: anchor(opts.stopB) },
      transit: {
        mode: MapM.transit.mode, reason: MapM.transit.reason, label: MapM.transitLabel(),
        timetableStatus: MapM.transit.timetableStatus, feedTs: MapM.transit.feedTs,
        fetchedAt: MapM.transit.fetchedAt, stale: MapM.transit.stale,
        dwellS: MapM.transit.cfg.dwellS, boardRadiusPx: MapM.transit.cfg.boardRadiusPx,
        fareCents: MapM.transit.cfg.fareCents, vehicles: MapM.transitVehicles().length,
        simIds: MapM.transitVehicles().map((v) => v.id).slice(0, 6),
        boarding: { phase: MapM.transit.boarding.phase, stop: MapM.transit.boarding.stop && MapM.transit.boarding.stop.id, events: MapM.transit.boarding.events.length },
      },
      weather: { mode: dbg.weather.mode, rain: dbg.weather.rain, temperature: dbg.weather.temperature, code: dbg.weather.code, condition: dbg.weather.effects && dbg.weather.effects.condition, clientMode: dbg.weatherClient.mode },
      bodies: {
        traffic: dbg.traffic.length, trafficActive: dbg.traffic.filter((v) => v.active).length,
        serviceVehicles: dbg.serviceVehicles.length, people: dbg.people.length,
        rides: dbg.rides.length, populationBodies: EntitiesM.populationBodies().length,
      },
      modules: Object.fromEntries(await Promise.all(Object.entries({
        visit: '/js/systems/night-bus-visit.js', roster: '/js/systems/night-bus-roster.js',
        people: '/js/systems/night-bus-people.js', weatherSys: '/js/systems/night-bus-weather.js',
        cast: '/js/systems/night-bus-cast.js', lizard: '/js/systems/lizard-toilets.js',
        paint: '/js/systems/traffic-paint.js',
      }).map(async ([k, p]) => [k, (await tryImport(p)).__missing ? 'missing' : 'present']))),
      fetches: {
        weather: H.fetchLog.filter((f) => f.kind === 'weather').length,
        weatherAt: H.fetchLog.filter((f) => f.kind === 'weather').map((f) => f.at),
        feed: H.fetchLog.filter((f) => f.kind === 'feed').length,
        feed503: H.fetchLog.filter((f) => f.kind === 'feed' && f.status === 503).length,
        timetable: H.fetchLog.filter((f) => /bus-timetables/.test(f.url)).map((f) => f.status),
      },
    };
  }, { stopA: o.stopA, stopB: o.stopB, head: o.head, seed: o.seed });
}

// Offline scan of the SHIPPED service model: 24 game-hours through the
// client's own updateSimulation, on a private copy of the route deck (the live
// simulation is never touched). Counts dwelling vehicle-frames and how many of
// them land inside the boarding radius of one of the five dealt stops — the
// condition every bus-arrival visit depends on.
async function timetableScan(rig, hours = 24) {
  return rig.snap(async (opts) => {
    const T = await import('/js/transit.js');
    const MapM = (await import('/js/map.js')).Map;
    const live = MapM.transit;
    const cfg = live.cfg;
    const fresh = T.createSimulation(cfg, live.sim.routes);
    fresh.timetables = live.sim.timetables;
    fresh.sched.weekday = live.sim.sched.weekday;
    live.sim.routes.forEach((r, i) => {
      if (!fresh.routes[i]) return;
      fresh.routes[i].timetable = r.timetable;
      fresh.routes[i].tt = r.tt;
      fresh.routes[i].stopMatch = r.stopMatch;
    });
    const stops = MapM.busStops;
    const near = (x, y) => {
      let best = null; let bd = Infinity;
      for (const s of stops) { const d = Math.hypot(x - s.x, y - s.y); if (d < bd) { bd = d; best = s; } }
      return { id: best.id, px: Math.round(bd) };
    };
    const perHour = {}; const perStop = {}; const arrivals = []; const vstate = new Map();
    let dwellFrames = 0; let dwellNearFrames = 0; let minPx = Infinity; let minRow = null;
    const dt = 0.05;
    for (let k = 0; k * dt < opts.hours * 45; k += 1) {
      const hour = (7 + Math.floor((k * dt) / 45)) % 24;
      for (const v of T.updateSimulation(fresh, dt, cfg, hour, fresh.sched.weekday)) {
        if (!v.dwelling) { vstate.delete(v.id); continue; }
        dwellFrames += 1;
        const n = near(v.x, v.y);
        if (n.px < minPx) { minPx = n.px; minRow = { vehicle: v.id, route: v.routeId, hour, stop: n.id, px: n.px, atStopIndex: v.atStopIndex ?? null }; }
        if (n.px > cfg.boardRadiusPx) continue;
        dwellNearFrames += 1;
        const st = vstate.get(v.id) || {};
        if (st.stop !== n.id) {
          st.stop = n.id; vstate.set(v.id, st);
          arrivals.push({ hour, route: v.routeId, stop: n.id, vehicle: v.id, px: n.px });
          perHour[hour] = (perHour[hour] || 0) + 1;
          perStop[n.id] = (perStop[n.id] || 0) + 1;
        }
      }
    }
    return {
      hours: opts.hours, boardRadiusPx: cfg.boardRadiusPx, dwellFrames, dwellNearFrames,
      arrivals: arrivals.length, perHour, perStop, minPx: Math.round(minPx), minRow,
      routes: fresh.routes.map((r) => `${r.id}:${r.timetable ? 'timetable' : r.schedule ? 'schedule' : 'headway'}:${r.path.length}n`),
      stopNodes: live.sim.routes.map((r) => `${r.id}:${r.path.filter((n) => n.stop || n.stopId).length}/${r.path.length}`),
      timetableInstalled: Boolean(live.sim.timetables), weekday: live.sim.sched.weekday,
    };
  }, { hours });
}

// Place the player at a world point (rig placement, recorded as such) and
// return where that point lands in the 960x540 backing store.
async function place(rig, x, y) {
  return rig.snap(({ x, y }) => (async () => {
    const MapM = (await import('/js/map.js')).Map;
    const PlayerM = (await import('/js/player.js')).Player;
    PlayerM.x = x; PlayerM.y = y;
    MapM.update(0.016, PlayerM, window.__eastVanGame.hour);
    const cv = document.querySelector('canvas#game');
    const s = cv.width / MapM.camera.width;
    return { world: { x: Math.round(PlayerM.x), y: Math.round(PlayerM.y) }, screen: { x: Math.round((PlayerM.x - MapM.camera.x) * s), y: Math.round((PlayerM.y - MapM.camera.y) * s) }, viewScale: s };
  })(), { x, y });
}

async function setScene(rig, scene) {
  await rig.snap((s) => {
    const H = window.__H;
    H.feedScene = s; H.feedStartMs = null; H.pollN = 0; H.armIndex = null;
  }, scene);
}

// Pin which recorded frame the scene serves once the client has polled that
// many times (see the armIndex clamp in the fetch hook).
async function armSnapshot(rig, i) {
  await rig.snap((n) => { window.__H.armIndex = n; }, i);
}

// Clear the oracle's per-scene accumulators without losing the loop.
async function resetOracle(rig) {
  await rig.snap(() => {
    const O = window.__H.oracle;
    O.dwellFrames = {}; O.edges = []; O.vstate = {}; O.ordinals = {}; O.specials = {};
    O.startedAt = Date.now(); O.startedHour = window.__eastVanGame.hour;
    return true;
  });
}

// Tolerant module reader: the lane modules choose their own export names.
async function moduleLedger(rig) {
  return rig.snap(async () => {
    const tryImport = async (p) => { try { return await import(p); } catch { return { __missing: p }; } };
    const names = ['visits', 'visitsFor', 'ledger', 'records', 'encounters', 'active', 'roster', 'list', 'all', 'debug', 'getDebug', 'state', 'snapshot'];
    const read = (mod) => {
      const bag = mod || {};
      const ns = [bag, bag.NightBusVisit, bag.NightBusRoster, bag.NightBusCast, bag.LizardToilets].filter(Boolean);
      for (const n of names) {
        for (const o of ns) {
          const f = o[n];
          if (typeof f !== 'function') continue;
          for (const args of [[], [window.__eastVanGame.day]]) {
            try {
              const v = f(...args);
              if (Array.isArray(v) && v.length) return { accessor: n, rows: v.slice(0, 80) };
              if (v && typeof v === 'object' && Object.keys(v).length) return { accessor: n, state: v };
            } catch (e) { /* next candidate */ }
          }
        }
      }
      return null;
    };
    const out = {};
    for (const [slot, file] of [['visit', '/js/systems/night-bus-visit.js'], ['roster', '/js/systems/night-bus-roster.js'], ['cast', '/js/systems/night-bus-cast.js'], ['lizard', '/js/systems/lizard-toilets.js']]) {
      const mod = await tryImport(file);
      if (mod.__missing) { out[slot] = { present: false, file }; continue; }
      const got = read(mod) || {};
      out[slot] = { present: true, file, exports: Object.keys(mod).slice(0, 40), accessor: got.accessor || null, rows: got.rows || null, state: got.state || null };
    }
    return out;
  });
}

// Paint tap on the LIVE game context. Originals are bound BEFORE replacing
// (the wrapper would otherwise recurse into itself and overflow the stack).
async function startPaintTap(rig) {
  return rig.snap(() => {
    const cv = document.querySelector('canvas#game');
    const ctx = cv.getContext('2d');
    const rec = { ops: 0, byOp: {}, near: [], src: null, texts: [] };
    let m = [1, 0, 0, 1, 0, 0];
    const stack = [];
    const apply = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    const bound = {};
    for (const n of ['save', 'restore', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'resetTransform', 'fillRect', 'strokeRect', 'drawImage', 'fill', 'stroke', 'fillText']) bound[n] = ctx[n].bind(ctx);
    const prev = {};
    const wrap = (name, fn) => { prev[name] = ctx[name]; ctx[name] = fn; };
    const note = (name, pts) => {
      rec.ops += 1; rec.byOp[name] = (rec.byOp[name] || 0) + 1;
      if (pts) for (const p of pts) rec.near.push([apply(p[0], p[1])[0], apply(p[0], p[1])[1]]);
      if (rec.near.length > 4000) rec.near.splice(0, 2000);
    };
    wrap('save', () => { stack.push(m.slice()); bound.save(); });
    wrap('restore', () => { if (stack.length) m = stack.pop(); bound.restore(); });
    wrap('translate', (x, y) => { const [a, b, c, d, e, f] = m; m = [a, b, c, d, e + a * x + c * y, f + b * x + d * y]; bound.translate(x, y); });
    wrap('scale', (sx, sy) => { const [a, b, c, d] = m; m = [a * sx, b * sx, c * sy, d * sy, m[4], m[5]]; bound.scale(sx, sy); });
    wrap('rotate', (r) => { const [a, b, c, d] = m; const co = Math.cos(r); const si = Math.sin(r); m = [a * co + c * si, b * co + d * si, c * co - a * si, d * co - b * si, m[4], m[5]]; bound.rotate(r); });
    wrap('transform', (a0, b0, c0, d0, e0, f0) => { const [a, b, c, d, e, f] = m; m = [a * a0 + c * b0, b * a0 + d * b0, a * c0 + c * d0, b * c0 + d * d0, a * e0 + c * f0 + e, b * e0 + d * f0 + f]; bound.transform(a0, b0, c0, d0, e0, f0); });
    wrap('setTransform', (...a0) => { m = a0.slice(0, 6); bound.setTransform(...a0); });
    wrap('resetTransform', () => { m = [1, 0, 0, 1, 0, 0]; bound.resetTransform(); });
    wrap('fillRect', (x, y, w, h) => { note('fillRect', [[x, y], [x + w, y + h]]); bound.fillRect(x, y, w, h); });
    wrap('strokeRect', (x, y, w, h) => { note('strokeRect', [[x, y], [x + w, y + h]]); bound.strokeRect(x, y, w, h); });
    wrap('drawImage', (img, ...a) => {
      const x = a.length >= 7 ? a[0] : a.length >= 3 ? a[0] : 0;
      const y = a.length >= 7 ? a[1] : a.length >= 3 ? a[1] : 0;
      const w = a.length >= 7 ? a[4] : a.length >= 3 ? a[2] : (img && img.width) || 0;
      const h = a.length >= 7 ? a[5] : a.length >= 3 ? a[3] : (img && img.height) || 0;
      note('drawImage', [[x, y], [x + w, y + h]]);
      if (!rec.src) rec.src = String((img && (img.currentSrc || img.src)) || '').split('/').pop();
      bound.drawImage(img, ...a);
    });
    wrap('fill', () => { note('fill'); bound.fill(); });
    wrap('stroke', () => { note('stroke'); bound.stroke(); });
    wrap('fillText', (t, x, y) => { note('fillText', [[x, y]]); if (rec.texts.length < 40) rec.texts.push(String(t)); bound.fillText(t, x, y); });
    window.__H.paintRec = rec;
    window.__H.unpaint = () => { for (const k of Object.keys(prev)) ctx[k] = prev[k]; };
    return { installed: true, canvas: { w: cv.width, h: cv.height } };
  });
}

async function pixelCrops(rig) {
  return rig.snap(() => (async () => {
    const MapM = (await import('/js/map.js')).Map;
    const PlayerM = (await import('/js/player.js')).Player;
    const cv = document.querySelector('canvas#game');
    const ctx = cv.getContext('2d');
    const s = cv.width / MapM.camera.width; // HUD + pixel space is the BACKING store
    const grab = (wx, wy, half = 30) => {
      const cx = Math.round((wx - MapM.camera.x) * s);
      const cy = Math.round((wy - MapM.camera.y) * s);
      const x0 = Math.max(0, cx - half);
      const y0 = Math.max(0, cy - half - 34);
      const w = Math.min(cv.width - x0, half * 2);
      const h = Math.min(cv.height - y0, half * 2 + 34);
      if (w <= 0 || h <= 0) return { rect: { x: x0, y: y0, w, h }, empty: true };
      const d = ctx.getImageData(x0, y0, w, h).data;
      const lum = [];
      let lit = 0;
      for (let i = 0; i < d.length; i += 4) {
        const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        lum.push(l);
        if (l > 72) lit += 1;
      }
      const mean = lum.reduce((a, b) => a + b, 0) / Math.max(1, lum.length);
      const sd = Math.sqrt(lum.reduce((a, b) => a + (b - mean) * (b - mean), 0) / Math.max(1, lum.length));
      return { rect: { x: x0, y: y0, w, h }, meanLum: +mean.toFixed(1), sd: +sd.toFixed(1), litPx: lit, px: lum.length };
    };
    const W = await import('/js/systems/washrooms.js').catch(() => null);
    const site = W && W.WASHROOMS ? W.WASHROOMS.find((w) => w.id === 'underground-main-hastings') : null;
    return {
      viewScale: s,
      player: grab(PlayerM.x, PlayerM.y),
      control: grab(PlayerM.x + 250, PlayerM.y + 250),
      toilet: site ? grab(site.point.x, site.point.y) : null,
    };
  })());
}

// ------------------------------------------------------------- checks
const FEATURE_RE = /^(module-missing|no-visit-|no-special-|no-toilet-|no-encounter-|no-prompt-|no-save-|no-cast-|no-roster-|no-lizard-|no-interaction-)/;
// product-gap: the rig observed the real world correctly and the shipped
// behaviour simply does not meet the requirement. Red, but not a missing
// module and not a rig fault.
const PRODUCT_RE = /^product-gap:/;
const classify = (cause) => (PRODUCT_RE.test(cause || '') ? 'PRODUCT-GAP'
  : FEATURE_RE.test(cause || '') ? 'FEATURE-MISSING' : 'HARNESS-BUG');

class Board {
  constructor() { this.rows = []; }
  add(name, pass, detail, cause = null) {
    const ok = Boolean(pass);
    const row = { name, pass: ok, detail, cause, red: ok ? null : classify(cause) };
    this.rows.push(row);
    log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}${ok ? '' : `  [${row.red}] cause=${cause}`}`);
    return ok;
  }
  get fails() { return this.rows.filter((r) => !r.pass); }
}

// ------------------------------------------------------------------ main
export async function main(o = OPT) {
  fs.mkdirSync(o.out, { recursive: true });
  const treeHead = o.head || gitHead(REPO) || 'unknown';
  const board = new Board();
  const t0 = Date.now();
  log(`# SkidZ lane H browser walk — ${o.negativeControl ? 'NEGATIVE CONTROL at the pinned base' : 'walk run'}`);
  log(`# tree=${treeHead} root=${o.root} seed=${o.seed} testClock=${o.clock} weather=${o.weather} viewport=${o.viewport.width}x${o.viewport.height} stops=${o.stopA},${o.stopB}`);
  if (o.simWalkMs < 45000) log(`# WARNING --sim-walk-ms ${o.simWalkMs} is under one game hour (45000 ms of test clock): the sim-walk check can legitimately see no dwell in that window and will be red as harness-sim-window-shorter-than-one-game-hour`);

  let rig;
  let f0 = null; let scan = null;
  try {
    rig = await openRig(o);
  } catch (e) {
    log(`RIG-FAILED ${String((e && e.message) || e)}`);
    return 2;
  }
  log(`# url=${rig.url} booted=${rig.ready} testClockParked=${new Date(rig.T0).toISOString()}`);

  try {
    await installOracle(rig);
    f0 = await facts(rig, o);
    log(`# boot facts ${JSON.stringify({ ready: f0.game.ready, mode: f0.transit.mode, tt: f0.transit.timetableStatus, vehicles: f0.transit.vehicles, bodies: f0.bodies, modules: f0.modules })}`);
    log(`# stops ${JSON.stringify(f0.stops)}`);

    board.add('boot-clean', String(f0.game.ready) === 'true' && rig.pageErrors.length === 0,
      `gameReady=${f0.game.ready} pageErrors=${rig.pageErrors.length} url=${f0.tree.href}`,
      'boot-failed');

    board.add('viewport-is-backing-store', f0.viewport.canvasBacking.w === 960 && f0.viewport.canvasBacking.h === 540,
      `canvas backing ${f0.viewport.canvasBacking.w}x${f0.viewport.canvasBacking.h}, css box ${f0.viewport.canvasCss.w}x${f0.viewport.canvasCss.h}, css viewport ${f0.viewport.css.w}x${f0.viewport.css.h}, dpr ${f0.viewport.dpr}, viewScale ${f0.viewport.viewScale.toFixed(3)} — HUD and pixel crops are measured in the backing store, never the css box`,
      'backing-store-missing');

    board.add('clocks-distinct', f0.transit.mode === 'simulation' && f0.transit.feedTs === null && f0.fetches.feed503 > 0,
      `test clock ${f0.tree.testClock} (parked at ${new Date(rig.T0).toISOString()}); observed feed: ${f0.fetches.feed} attempts, ${f0.fetches.feed503} answered key_not_configured, feed_ts=${f0.transit.feedTs}; label "${f0.transit.label}"; the sim's service calendar came from the TEST CLOCK weekday`,
      'clock-model-broken');

    board.add('timetable-offline-real', f0.transit.timetableStatus === 'loaded' && /^SIMULATED/.test(f0.transit.label) && f0.transit.vehicles > 0 && f0.transit.simIds.every((id) => /^sim:/.test(id)),
      `timetableStatus=${f0.transit.timetableStatus} vehicles=${f0.transit.vehicles} ids ${JSON.stringify(f0.transit.simIds)} dwellS=${f0.transit.dwellS}s boardRadiusPx=${f0.transit.boardRadiusPx} fare=${f0.transit.fareCents}c label="${f0.transit.label}"`,
      'timetable-not-loaded');

    // --- weather: fixed recorded frame, on the client's own fetch floor ---
    board.add('weather-fixed-drizzle', f0.weather.mode === 'LIVE' && f0.weather.code === WEATHER_FRAMES.drizzle.weather_code && f0.weather.condition === 'rain',
      `mode=${f0.weather.mode} code=${f0.weather.code} condition=${f0.weather.condition} rain=${f0.weather.rain} temp=${f0.weather.temperature} (0.08 is weatherView's cosmetic floor, not a measurement) attempts=${f0.fetches.weather}`,
      'weather-fixture-not-observed');

    const before = f0.fetches.weather;
    await rig.jump(590000); // 9 m 50 s — under the 600000 ms dial
    await rig.advance(300);
    const mid = (await facts(rig, o)).fetches.weather;
    await rig.jump(20000);
    await rig.advance(300);
    const after = (await facts(rig, o)).fetches.weather;
    board.add('weather-fetch-floor', mid === before && after > before,
      `weather attempts: ${before} at start, ${mid} after +9m50s of test clock (must not move), ${after} after a further 20 s (must grow) — the 600000 ms floor is honoured, not bypassed`,
      'weather-floor-unreachable');

    // --- walk to stop B, real keys, wait with E ---------------------------
    // v1.js gates the bus-stop target at INTERACT_RANGE 78 world px and the
    // loop POLLS Input.isPressed('interact'), so: start outside the gate,
    // close the distance with real walking steps, then hold E long enough to
    // be seen by at least one poll. No teleporting into range.
    const stopB = f0.chosen.b;
    const distToStop = () => rig.snap(async (s) => {
      const P = (await import('/js/player.js')).Player;
      return { d: Math.round(Math.hypot(P.x - s.x, P.y - s.y)), x: Math.round(P.x), y: Math.round(P.y) };
    }, stopB);
    const placed = await place(rig, stopB.x + 118, stopB.y + 26);
    // The approach direction is measured, not assumed. Every leg is a real
    // held key (no teleporting into range), whichever arrow shrinks the
    // distance wins, and if the body drifts away three times running something
    // else is driving it (traffic collision, a queued warp), so re-place and
    // keep walking. This makes the check about the interaction, not rig luck.
    const walkIn = [await distToStop()];
    let dir = 'ArrowLeft';
    for (let i = 0; i < 12 && walkIn[walkIn.length - 1].d > 60; i += 1) {
      await rig.hold(dir, 200);
      const prev = walkIn[walkIn.length - 1];
      const now = await distToStop();
      walkIn.push(now);
      if (now.d >= prev.d) dir = dir === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      const tail = walkIn.slice(-3);
      if (tail.length === 3 && tail[0].d < tail[1].d && tail[1].d < tail[2].d) {
        await place(rig, stopB.x + 118, stopB.y + 26);
        walkIn.push(await distToStop());
      }
    }
    const preKey = walkIn[walkIn.length - 1];
    await rig.tap('KeyE', 320);
    const waited = await rig.snap(async (s) => {
      const MapM = (await import('/js/map.js')).Map;
      const InputM = (await import('/js/input.js')).Input;
      const P = (await import('/js/player.js')).Player;
      const b = MapM.transit.boarding;
      return {
        phase: b.phase, stop: b.stop && b.stop.id,
        prompt: (window.__H.prompts.slice(-1)[0] || {}).text,
        prompts: window.__H.prompts.slice(-3).map((p) => p.text),
        d: Math.round(Math.hypot(P.x - s.x, P.y - s.y)),
        keys: window.__H.keys.slice(-4).map((k) => `${k.code}@${k.at}`),
        interactIsPressed: (() => { try { return String(InputM.isPressed && InputM.isPressed('interact')); } catch { return 'n/a'; } })(),
      };
    }, stopB);
    const walkedIn = preKey.d <= 60;
    board.add('wait-at-stop-by-input', waited.phase === 'waiting' && waited.stop === o.stopB,
      `walked from ${walkIn.map((w) => `${w.d}px`).join(' -> ')} (KeyE held 320ms of test clock at ${preKey.d}px from ${o.stopB}; placed ${JSON.stringify(placed.world)}, backing-store px ${JSON.stringify(placed.screen)}) -> boarding.phase=${waited.phase} stop=${waited.stop}, interact polled=${waited.interactIsPressed}, keys ${JSON.stringify(waited.keys)}; prompts ${JSON.stringify(waited.prompts)}`,
      walkedIn ? 'no-prompt-at-stop' : 'harness-walk-in-failed');

    // --- the real timetable, played offline ------------------------------
    // Scan first (a private copy of the route deck, so the live sim is
    // untouched), then walk one game hour in the real browser loop.
    scan = await timetableScan(rig, 24);
    log(`# timetable scan ${JSON.stringify({ hours: scan.hours, dwellFrames: scan.dwellFrames, dwellNearFrames: scan.dwellNearFrames, arrivals: scan.arrivals, minPx: scan.minPx, routes: scan.routes, stopNodes: scan.stopNodes, weekday: scan.weekday })}`);

    await resetOracle(rig);
    for (let left = o.simWalkMs; left > 0; left -= 3000) await rig.advance(Math.min(3000, left));
    const sim = await readOracle(rig);
    const simStops = Object.keys(sim.perStop);
    // One game hour is 45000 ms of test clock at the shipped hour-rate dial, and
    // a dwell lasts dwellS of game time, so a window shorter than an hour can
    // legitimately contain no dwell at all. Name that as a rig-parameter problem
    // instead of blaming the observer loop.
    const simCause = !sim.loopUp ? 'oracle-loop-down'
      : sim.oracleErrors.length ? 'oracle-error'
        : !sim.modes.includes('simulation') ? 'harness-not-in-simulation-mode'
          : sim.gameFrames <= 600 ? 'harness-too-few-frames'
            : sim.spanMs < 45000 ? 'harness-sim-window-shorter-than-one-game-hour' : 'harness-no-dwell-in-window';
    board.add('sim-walk-dwellings-observed', sim.loopUp && sim.oracleErrors.length === 0
      && sim.gameFrames > 600 && sim.modes.includes('simulation') && sim.dwellFramesTotal > 0,
      `browser loop over ${sim.spanMs}ms of test clock (${(sim.spanMs / 45000).toFixed(2)} game hours, game hour ${sim.startedHour.toFixed(2)} -> ${sim.hourTo.toFixed(2)}): ${sim.gameFrames} frames, ${sim.dwellFramesTotal} dwelling vehicle-frames across ${Object.keys(sim.dwellFrames).length} vehicles, oracle loop ${sim.loopUp ? 'up' : 'DOWN'}${sim.oracleErrors.length ? ' errors ' + JSON.stringify(sim.oracleErrors) : ''} — the rig sees buses stop; the arrivals question is answered by the scan and the feed checks`,
      simCause);

    board.add('timetable-service-deals-arrival-at-a-dealt-stop', scan.arrivals >= scan.hours && Object.keys(scan.perStop).length >= 2,
      `${scan.dwellFrames} dwelling vehicle-frames over ${scan.hours} game-hours of the shipped model (feed ${scan.timetableInstalled ? 'timetables installed' : 'NOT installed'}, weekday ${scan.weekday}, routes ${JSON.stringify(scan.routes)}, stop-tagged path nodes ${JSON.stringify(scan.stopNodes)}): ${scan.dwellNearFrames} of them inside the ${scan.boardRadiusPx}px boarding radius, ${scan.arrivals} arrivals, closest dwell ${scan.minPx}px from a dealt stop ${JSON.stringify(scan.minRow)}. A bus-arrival visit needs a dwelling bus AT a dealt stop; none is ever one`,
      'product-gap:sim-dwell-off-stop');

    board.add('oracle-arrivals-two-stops', sim.edges.length >= 3 && simStops.length >= 2,
      `${sim.edges.length} arrivals at ${simStops.length} stops ${JSON.stringify(sim.perStop)} during the one-game-hour browser walk, with the scan above reporting ${scan.arrivals} over ${scan.hours} hours. The oracle itself is proven by the recorded-feed checks below (they hand it arrivals it must count exactly once)`,
      'product-gap:sim-dwell-off-stop');

    const ledger0 = await moduleLedger(rig);
    board.add('visit-ledger-agrees-with-oracle', ledger0.visit.present && Array.isArray(ledger0.visit.rows) && ledger0.visit.rows.length >= 2,
      ledger0.visit.present
        ? `night-bus-visit present (exports ${JSON.stringify(ledger0.visit.exports).slice(0, 160)}) via accessor "${ledger0.visit.accessor}"; rows=${ledger0.visit.rows ? ledger0.visit.rows.length : 'none returned'} vs oracle ${sim.edges.length} at ${simStops.length} stops — a visit must key day/route/direction/vehicle/trip/stop/ordinal/atMs/point`
        : `module-missing: client/js/systems/night-bus-visit.js does not exist at ${treeHead.slice(0, 8)}; the oracle saw ${sim.edges.length} real arrivals with nothing to record them`,
      ledger0.visit.present ? 'no-visit-ledger-rows' : 'module-missing:night-bus-visit');

    // --- recorded feed frames: the hard scenarios ------------------------
    // Production answers 503 key_not_configured, so these frames are
    // synthesised in the repeater's contract shape from the dealt stop px.
    // One poll per declared snapshot: cross the refreshMs dial with
    // fastForward, wait for the response to actually reach the client (the
    // fetch resolves on the real event loop, not on the fake clock), then run
    // the measured window as real frames. Snapshot 0 is always the CLEAR frame
    // that flushes the previous scene, so a scene never inherits dwellers.
    const pollLanded = async (wantIds, tries = 40) => {
      let last = null;
      for (let i = 0; i < tries; i += 1) {
        await rig.advance(200);
        last = await rig.snap(async () => {
          const MapM = (await import('/js/map.js')).Map;
          const t = MapM.transit;
          return {
            ids: MapM.transitVehicles().map((v) => v.id).sort(), mode: t.mode, reason: t.reason,
            fetchedAt: t.fetchedAt, pollN: window.__H.pollN, scene: window.__H.feedScene,
            anchors: Boolean(window.__H.sceneAnchors), lastErr: String(t.lastError || '').slice(0, 80),
            feed: window.__H.fetchLog.filter((f) => f.kind === 'feed').slice(-3).map((f) => `${f.url.slice(-9)}:${f.status}`),
          };
        });
        const same = last.ids.length === wantIds.length && last.ids.every((v, k) => v === wantIds[k]);
        if (same) return last;
      }
      return { failedWith: wantIds, ...last };
    };
    const STUB = { edges: [], perStop: {}, perMinute: {}, dwellFrames: {}, dwellFramesTotal: 0, specials: [], gameFrames: 0, maxEdgesInAnyMinute: 0, ordinals: {} };
    const runFeed = async (scene, perPollMs, measuredPolls = 1) => {
      const shots = FEED_SCENES[scene].snapshots;
      // Fixture rows carry `vid` (the interceptor maps vid -> vehicle_id);
      // the CLIENT's records carry `id`. Reading `.id` off the fixture yields
      // undefined, the wait never matches, and every later snapshot drifts.
      const idsOf = (s) => [...new Set(s.vehicles.map((v) => v.vid))].sort();
      await setScene(rig, scene);
      await resetOracle(rig);
      await armSnapshot(rig, 0);
      await rig.jump(21000);
      const clear = await pollLanded(idsOf(shots[0]));
      if (clear.failedWith) return { ...STUB, landedIds: clear.ids, scene, spanMs: 0, failed: `clearing poll (want ${JSON.stringify(idsOf(shots[0]))}) did not land: ${JSON.stringify(clear)}` };
      await resetOracle(rig);
      const t0 = await rig.snap(() => Date.now());
      let landed = clear.ids;
      for (let p = 1; p <= measuredPolls; p += 1) {
        await armSnapshot(rig, Math.min(p, shots.length - 1));
        await rig.jump(21000);
        const want = idsOf(shots[Math.min(p, shots.length - 1)]);
        const got = await pollLanded(want);
        if (got.failedWith) return { ...STUB, landedIds: got.ids, scene, spanMs: 0, failed: `poll ${p} (want ${JSON.stringify(want)}) did not land: ${JSON.stringify(got)}` };
        landed = got.ids;
        for (let left = perPollMs; left > 0; left -= 2000) await rig.advance(Math.min(2000, left));
      }
      const out = await readOracle(rig);
      out.spanMs = (await rig.snap(() => Date.now())) - t0;
      out.landedIds = landed;
      out.scene = scene;
      return out;
    };

    await setScene(rig, 'dwell-here');
    await resetOracle(rig);
    await rig.jump(21000);
    await pollLanded(['H-900']);           // clear frame flushes the sim deck
    await rig.jump(21000);
    await pollLanded(['H-901']);           // the dwelling bus is now observed
    const liveNow = await rig.snap(async () => {
      const MapM = (await import('/js/map.js')).Map;
      const cfg = MapM.transit.cfg;
      const dw = (v) => v.dwelling === true || !!v.stopId || (Number.isFinite(v.speed) && v.speed < cfg.dwellSpeedMaxMps);
      return {
        mode: MapM.transit.mode, label: MapM.transitLabel(), feedTs: MapM.transit.feedTs,
        fetchedAt: MapM.transit.fetchedAt, ageS: MapM.transit.ageS, stale: MapM.transit.stale,
        now: Date.now(), fetches: window.__H.fetchLog.filter((f) => f.kind === 'feed').slice(-4),
        v: MapM.transitVehicles().map((v) => ({ id: v.id, stop: v.stopId, dw: dw(v), sim: v.simulated, speed: v.speed, x: v.x === null ? null : Math.round(v.x) })),
      };
    });
    const liveNowIso = new Date(liveNow.now).toISOString();
    board.add('feed-mode-observed', liveNow.mode === 'live' && liveNow.v.some((v) => v.dw) && liveNow.v.every((v) => !v.sim),
      `recorded frames -> mode=${liveNow.mode} label="${liveNow.label}" OBSERVED feed_ts=${liveNow.feedTs} fetched_at=${liveNow.fetchedAt} age_s=${liveNow.ageS} stale=${liveNow.stale}; OBSERVED feed clock is epoch-seconds inside the fixture (feed_ts = served_at - 3), TEST CLOCK now ${liveNowIso}; feed fetch statuses ${JSON.stringify(liveNow.fetches.map((f) => f.status))}; vehicles ${JSON.stringify(liveNow.v)}`,
      'feed-not-observed');

    const missed = await runFeed('miss-elsewhere', o.feedWalkMs, 1);
    const boardNow = await rig.snap(async () => {
      const MapM = (await import('/js/map.js')).Map;
      const b = MapM.transit.boarding;
      return { phase: b.phase, stop: b.stop && b.stop.id, types: b.events.slice(-6).map((e) => e.type) };
    });
    board.add('one-bus-missed-counts', !missed.failed && missed.landedIds.includes('H-902')
      && missed.dwellFramesTotal >= 60 && missed.perStop[o.stopA] >= 1 && boardNow.phase !== 'riding',
      `a bus dwelled at ${o.stopA} while the rider waited at ${o.stopB}: recorded deck held ${JSON.stringify(missed.landedIds)} for ${missed.dwellFramesTotal} dwelling frames; arrivals ${JSON.stringify(missed.perStop)}, boarding.phase=${boardNow.phase} at ${boardNow.stop}, boarding events ${JSON.stringify(boardNow.types)} (a visit never needs the player)${missed.failed ? ' — ' + missed.failed : ''}`,
      'no-dwell-observed');

    const twoMin = await runFeed('two-in-one-minute', 4000, 2);
    board.add('two-arrivals-one-minute', !twoMin.failed && twoMin.dwellFramesTotal >= 60 && twoMin.maxEdgesInAnyMinute >= 2,
      `max arrivals inside any rolling test-clock minute = ${twoMin.maxEdgesInAnyMinute} over ${twoMin.dwellFramesTotal} dwelling frames of deck ${JSON.stringify(twoMin.landedIds)} (calendar buckets ${JSON.stringify(twoMin.perMinute)}); edges ${JSON.stringify(twoMin.edges.map((e) => `${e.vehicle}/${e.route}@${e.stop}#${e.ordinal}@${e.atMs}`))}${twoMin.failed ? ' — ' + twoMin.failed : ''}`,
      'no-dwell-observed');

    const repeat = await runFeed('repeat-dwell', 20000, 1);
    const repeatVehicles = Object.keys(repeat.dwellFrames);
    board.add('repeat-dwell-counts-once', !repeat.failed && repeat.dwellFramesTotal >= 600 && repeat.edges.length === 1,
      `one recorded bus dwelling ${repeat.dwellFramesTotal} game frames (${repeatVehicles.join(',')}) -> ${repeat.edges.length} arrival, ordinals ${JSON.stringify(repeat.edges.map((e) => e.ordinal))}${repeat.failed ? ' — ' + repeat.failed : ''}`,
      'no-dwell-observed');

    board.add('visit-is-an-edge-not-a-frame', !repeat.failed && repeat.dwellFramesTotal >= 600
      && repeat.edges.length * 100 <= repeat.dwellFramesTotal,
      `${repeat.dwellFramesTotal} dwelling vehicle-frames collapsed into ${repeat.edges.length} arrival (ratio ${(repeat.dwellFramesTotal / Math.max(1, repeat.edges.length)).toFixed(0)} frames per arrival) — a visit is an edge, not a frame, and a ledger that counts frames would report ${repeat.dwellFramesTotal} visits per minute here`,
      'oracle-debounce-broken');

    const through = await runFeed('through-no-stop', o.feedWalkMs, 1);
    board.add('express-through-zero', !through.failed && through.landedIds.includes('H-906')
      && through.gameFrames >= 100 && through.edges.length === 0,
      `an express crossed ${o.stopB} at 7 m/s (dead-reckoned ${o.feedWalkMs / 1000}s of frames past the fix): deck ${JSON.stringify(through.landedIds)}, ${through.gameFrames} game frames, ${through.dwellFramesTotal} dwelling frames, ${through.edges.length} arrivals${through.failed ? ' — ' + through.failed : ''}`,
      'feed-not-observed');

    const loop = await runFeed('loop-return', 4000, 3);
    board.add('loop-rearms-ordinal', !loop.failed && loop.dwellFramesTotal >= 120
      && loop.edges.length >= 2 && new Set(loop.edges.map((e) => e.ordinal)).size >= 2,
      `one trip+stop over 3 recorded polls (dwell -> depart east 1800px at 6.4 m/s -> dwell) spanning ${loop.spanMs}ms of ${loop.gameFrames} game frames, deck ${JSON.stringify(loop.landedIds)}: ${loop.edges.length} arrivals, ordinals ${JSON.stringify(loop.edges.map((e) => e.ordinal))}, at ${JSON.stringify(loop.edges.map((e) => e.stop))}, dwell frames ${JSON.stringify(loop.dwellFrames)}${loop.failed ? ' — ' + loop.failed : ''}`,
      'no-dwell-observed');

    // The observer module's own contract, fed the exact deck the oracle just
    // scored (one bus dwelling at stop B -> exactly one arrival), plus whether
    // the shipped loop ever calls it. The wiring check is source-level because
    // an un-wired observer is invisible at runtime: the module would sit there
    // correct and never invoked.
    const visitProbe = await rig.snap(async () => {
      const grab = async (p) => { try { return await (await fetch(p)).text(); } catch { return ''; } };
      const mod = await import('/js/systems/night-bus-visit.js').catch(() => null);
      const MapM = (await import('/js/map.js')).Map;
      const out = { present: Boolean(mod), exports: mod ? Object.keys(mod) : [], wiring: {}, error: null, fed: null };
      // Reachability, not keyword proximity. The chain owner (systems/night-bus.js)
      // is allowed to be the only importer, so the entry files are checked for a
      // path to it and it is checked for the visit import; a direct call from an
      // entry file is recorded too. Nothing here is satisfied by a comment.
      const ENTRIES = ['/js/v1.js', '/js/v1-entities.js', '/js/map.js', '/js/main.js'];
      const CHAIN = '/js/systems/night-bus.js';
      const src = {};
      for (const f of [...ENTRIES, CHAIN]) src[f] = await grab(f);
      for (const f of [...ENTRIES, CHAIN]) {
        out.wiring[f] = /night-bus-visit|observeVisits|createVisitObserver/.test(src[f]);
      }
      out.entryReachesChain = /systems\/night-bus(\.js)?['"]|createNightBus/.test(ENTRIES.map((f) => src[f]).join('\n'));
      out.chainImportsVisit = /night-bus-visit|createVisitObserver|observeVisits/.test(src[CHAIN]);
      if (!mod) return out;
      try {
        const deck = MapM.transitVehicles();
        const obs = mod.createVisitObserver ? mod.createVisitObserver({ seed: 'lane-h' }) : {};
        const r = mod.observeVisits
          ? mod.observeVisits(obs, deck, MapM.busStops, Date.now(), window.__eastVanGame.day) : null;
        const after = mod.visitState ? mod.visitState(obs) : obs;
        out.fed = {
          deckIds: deck.map((v) => v.id),
          deckDwell: deck.filter((v) => v.dwelling === true || v.stopId || (Number.isFinite(v.speed) && v.speed < MapM.transit.cfg.dwellSpeedMaxMps)).map((v) => v.id),
          returned: r === undefined ? null : JSON.stringify(r).slice(0, 220),
          state: JSON.stringify(after === undefined ? null : after).slice(0, 420),
        };
      } catch (e) { out.error = String((e && e.message) || e).slice(0, 200); }
      return out;
    });
    const visitJson = JSON.stringify(visitProbe.fed || {});
    board.add('visit-observer-contract-matches-oracle', visitProbe.present && !visitProbe.error
      && visitProbe.fed.deckDwell.length === 1 && visitJson.includes(o.stopB) && !visitJson.includes(o.stopA),
      visitProbe.present
        ? `handed the observer the live deck the oracle scored (${JSON.stringify(visitProbe.fed && visitProbe.fed.deckIds)}, dwelling ${JSON.stringify(visitProbe.fed && visitProbe.fed.deckDwell)} at ${o.stopB}); it returned ${String(visitProbe.fed && visitProbe.fed.returned).slice(0, 120)} and its state reads ${String(visitProbe.fed && visitProbe.fed.state).slice(0, 200)}${visitProbe.error ? ' — threw ' + visitProbe.error : ''}. The oracle counted ${repeat.edges.length} arrival at ${JSON.stringify(Object.keys(repeat.perStop))} from the same frames`
        : 'module-missing: client/js/systems/night-bus-visit.js does not exist at this tree, so there is no observer to feed',
      visitProbe.present ? (visitProbe.error ? 'observer-throws' : 'observer-disagrees') : 'module-missing:night-bus-visit');
    const wired = Object.entries(visitProbe.wiring).filter(([, v]) => v).map(([k]) => k);
    board.add('visit-observer-called-by-the-shipped-loop', visitProbe.present && wired.length > 0,
      visitProbe.present
        ? `night-bus-visit is imported/called by ${JSON.stringify(wired)} of ${JSON.stringify(Object.keys(visitProbe.wiring))}; a module that is never invoked is correct and dead at the same time`
        : 'module-missing: nothing to wire while client/js/systems/night-bus-visit.js does not exist',
      visitProbe.present ? 'observer-not-wired' : 'module-missing:night-bus-visit');

    // --- an actual ride, keys only, over a recorded sparse feed -----------
    // The player waits at hastings-2 with E, flips the fare with Space (the
    // shipped U-065 decision), and the shipped boarding model must board,
    // pin the rider to the bus and alight it at hastings-3. Nothing here
    // touches Map.transit.boarding directly: every state change is an input.
    await setScene(rig, 'ride-b-to-c');
    await rig.jump(21000);
    await pollLanded(['H-900']);
    await place(rig, stopB.x + 42, stopB.y + 18);
    await rig.hold('KeyE', 400);
    const rideWait = await rig.snap(async () => {
      const M = (await import('/js/map.js')).Map;
      const P = (await import('/js/player.js')).Player;
      const b = M.transit.boarding;
      return { phase: b.phase, stop: b.stop && b.stop.id, fareMode: b.fareMode, d: Math.round(Math.hypot(P.x - window.__H.sceneAnchors.stopB.x, P.y - window.__H.sceneAnchors.stopB.y)) };
    });
    await rig.tap('Space', 320);
    const rideTrace = [];
    for (let p = 0; p < 6; p += 1) {
      await rig.jump(21000);
      const before = await rig.snap(async () => (await import('/js/map.js')).Map.transit.fetchedAt);
      for (let i = 0; i < 40; i += 1) {
        await rig.advance(250);
        const f = await rig.snap(async () => (await import('/js/map.js')).Map.transit.fetchedAt);
        if (f !== before) break;
      }
      await rig.advance(3000);
      rideTrace.push(await rig.snap(async () => {
        const M = (await import('/js/map.js')).Map;
        const P = (await import('/js/player.js')).Player;
        const b = M.transit.boarding;
        return {
          phase: b.phase, veh: b.vehicleId, fare: b.fareMode, at: b.stop && b.stop.id,
          ids: M.transitVehicles().map((v) => v.id), mode: M.transit.mode,
          px: Math.round(P.x), py: Math.round(P.y),
          ev: b.events.slice(-4).map((e) => `${e.type}@${e.stopId || '-'}`),
        };
      }));
      if (rideTrace[rideTrace.length - 1].ev.some((t) => t.startsWith('alighted'))) break;
    }
    const rideOut = await rig.snap(async () => {
      const M = (await import('/js/map.js')).Map;
      const P = (await import('/js/player.js')).Player;
      const b = M.transit.boarding;
      const c = M.busStops.find((s) => s.id === 'hastings-3');
      return {
        events: b.events.map((e) => ({ type: e.type, stop: e.stopId || null, veh: e.vehicleId || null, fareCents: e.fareCents ?? null, fareMode: e.fareMode || null })),
        phase: b.phase, retainedEvents: b.events.length,
        dToC: c ? Math.round(Math.hypot(P.x - c.x, P.y - c.y)) : null,
        player: { x: Math.round(P.x), y: Math.round(P.y) },
      };
    });
    const boardedEv = rideOut.events.filter((e) => e.type === 'boarded' || e.type === 'fare-evaded' || e.type === 'fare-paid');
    const alightEv = rideOut.events.filter((e) => e.type === 'alighted');
    const rodeIt = boardedEv.some((e) => e.stop === o.stopB) && alightEv.some((e) => e.stop === 'hastings-3');
    board.add('board-and-alight-by-input', rodeIt,
      `E at ${o.stopB} -> phase=${rideWait.phase} at ${rideWait.d}px (fareMode=${rideWait.fareMode}), Space -> fare decision; poll trace ${JSON.stringify(rideTrace.map((t) => `${t.mode}:${t.phase}/${t.veh || '-'}${t.ev.length ? ' ' + t.ev.join(',') : ''}`)).slice(0, 500)}; fare events ${JSON.stringify(boardedEv)}, alight ${JSON.stringify(alightEv)}`,
      rideWait.phase !== 'waiting' ? 'product-gap:wait-unreachable-by-input' : 'product-gap:ride-never-completes');
    // Where the rider is actually LEFT. The alighting event names hastings-3,
    // but Map.update only pins the body while phase === 'riding': the frame
    // that cancels the ride stops pinning, and the body keeps the position the
    // previous frame's dead-reckoning gave it (interpolateVehicle extrapolates
    // up to maxExtrapolateS 120 s at the reported speed, so a sparse recorded
    // feed walks a bus kilometres past its stop between fixes).
    board.add('rider-left-at-the-alighting-stop', rodeIt && rideOut.dToC !== null
      && rideOut.dToC <= f0.transit.boardRadiusPx,
      `the ride ended with an alighted@hastings-3 event but the body stands ${rideOut.dToC}px from that stop (budget = boardRadiusPx ${f0.transit.boardRadiusPx}px, the radius the boarding model itself uses): ${JSON.stringify(rideOut.player)} vs hastings-3 at ${JSON.stringify({ x: Math.round(f0.chosen.all ? f0.chosen.all['hastings-3'].x : 0) })}. Between fixes the rider is pinned to interpolateVehicle's extrapolation, and the alighting frame stops pinning before the body is placed at the stop`,
      'product-gap:rider-dumped-by-extrapolation');

    // --- no spawn from ordinary traffic ---------------------------------
    const trafficProbe = await rig.snap(async () => {
      const MapM = (await import('/js/map.js')).Map;
      const EntitiesM = (await import('/js/v1-entities.js')).Entities;
      const PlayerM = (await import('/js/player.js')).Player;
      const dbg = EntitiesM.getDebug();
      const trap = dbg.traffic.find((v) => /bus|coach|transit/i.test(String(v.type))) || dbg.traffic.find((v) => v.active) || dbg.traffic[0];
      if (trap) { PlayerM.x = trap.x; PlayerM.y = (trap.y || 0) + 40; MapM.update(0.016, PlayerM, window.__eastVanGame.hour); }
      return {
        types: [...new Set(dbg.traffic.map((v) => v.type))].slice(0, 16),
        trap: trap ? { id: trap.id, type: trap.type, lengthPx: trap.lengthPx || null, x: Math.round(trap.x), y: Math.round(trap.y) } : null,
        traffic: dbg.traffic.length, transitIds: MapM.transitVehicles().map((v) => v.id).slice(0, 4),
      };
    });
    const trafficRun = await runFeed('dwell-here', 6000, 1);
    const ledgerTraffic = await moduleLedger(rig);
    const rosterRows = ledgerTraffic.roster.rows ? ledgerTraffic.roster.rows.length : 0;
    board.add('no-spawn-from-ordinary-traffic', !trafficRun.failed && trafficRun.dwellFramesTotal >= 60
      && trafficRun.edges.length <= 1 && trafficRun.specials.length === 0 && rosterRows === 0,
      `player parked beside ambient traffic ${JSON.stringify(trafficProbe.trap)} (types ${JSON.stringify(trafficProbe.types)}); ${trafficProbe.traffic} ambient vehicles simulated, transit ids ${JSON.stringify(trafficProbe.transitIds)}; the recorded bus dwelled ${trafficRun.dwellFramesTotal} frames -> arrivals=${trafficRun.edges.length}, special bodies spawned=${trafficRun.specials.length}, roster rows=${ledgerTraffic.roster.present ? rosterRows : 'module-missing'}${trafficRun.failed ? ' — ' + trafficRun.failed : ''}`,
      ledgerTraffic.roster.present ? 'no-special-emitted' : 'module-missing:night-bus-roster');

    // --- the three specials ---------------------------------------------
    const castRun = await runFeed('dwell-here', 8000, 2);
    const ledgerCast = await moduleLedger(rig);
    const kinds = new Set([
      ...castRun.specials.map((s) => String(s.kind || s.persona || s.name || '').toLowerCase()),
      ...(ledgerCast.roster.rows || []).map((r) => String(r.kind || r.personaId || r.id || '').toLowerCase()),
    ].filter(Boolean));
    const want = ['mrsa', 'pokey', 'illumin'];
    const hit = want.filter((k) => [...kinds].some((v) => v.includes(k)));
    board.add('all-three-specials', !castRun.failed && castRun.dwellFramesTotal >= 60 && hit.length === 3,
      `over ${castRun.gameFrames} game frames with ${castRun.dwellFramesTotal} dwelling frames and accepted arrivals ${JSON.stringify(castRun.perStop)}: kinds seen ${JSON.stringify([...kinds].slice(0, 10))}; matched ${hit.length}/3 of ${JSON.stringify(want)}; roster ${ledgerCast.roster.present ? 'present via "' + ledgerCast.roster.accessor + '"' : 'MISSING'}, cast ${ledgerCast.cast.present ? 'present' : 'MISSING'}${castRun.failed ? ' — ' + castRun.failed : ''}`,
      ledgerCast.roster.present ? 'no-special-kinds' : 'module-missing:night-bus-roster');

    const castRows = ledgerCast.cast.rows || (ledgerCast.cast.state && (ledgerCast.cast.state.encounters || ledgerCast.cast.state.active)) || [];
    board.add('special-states-approach-cue-talk-leave', ledgerCast.cast.present && castRows.length > 0 && ['approach', 'cue', 'talk', 'leave', 'timeout'].some((s) => JSON.stringify(castRows).includes(s)),
      ledgerCast.cast.present
        ? `cast exports ${JSON.stringify(ledgerCast.cast.exports).slice(0, 180)}; encounter rows=${castRows.length}; state words present in ${JSON.stringify(castRows).slice(0, 160)}`
        : 'module-missing: client/js/systems/night-bus-cast.js does not exist, so an encounter has no approach/cue/talk/leave/timeout states',
      ledgerCast.cast.present ? 'no-encounter-states' : 'module-missing:night-bus-cast');

    // --- an interaction outcome, through the keyboard --------------------
    const target = await rig.snap(async () => {
      const EntitiesM = (await import('/js/v1-entities.js')).Entities;
      const MapM = (await import('/js/map.js')).Map;
      const PlayerM = (await import('/js/player.js')).Player;
      const bodies = EntitiesM.populationBodies().filter((p) => /mrsa|pokey|illumin/i.test(String(p.name || '')) || p.encounterKind || p.personaId);
      if (!bodies.length) return { none: true, count: EntitiesM.populationBodies().length };
      const b = bodies[0];
      PlayerM.x = b.x + 24; PlayerM.y = b.y + 8;
      MapM.update(0.016, PlayerM, window.__eastVanGame.hour);
      return { none: false, name: b.name || null, kind: b.encounterKind || b.kind || null, at: { x: Math.round(b.x), y: Math.round(b.y) } };
    });
    let outcome = { none: true };
    if (!target.none) {
      await rig.advance(200);
      await rig.tap('KeyE', 300);
      await rig.tap('Digit1', 300);
      outcome = await rig.snap(async () => {
        const EntitiesM = (await import('/js/v1-entities.js')).Entities;
        const dbg = EntitiesM.getDebug();
        return {
          dialogue: dbg.dialogue && dbg.dialogue.activeSession ? { body: dbg.dialogue.bodyName, keys: Object.keys(dbg.dialogue.activeSession).slice(0, 8) } : null,
          ledger: dbg.encounterLedger.length,
          prompts: window.__H.prompts.slice(-3).map((p) => p.text),
        };
      });
    }
    const keyLog = await rig.snap(() => window.__H.keys.slice(-8).map((k) => `${k.code}@${k.at}`));
    board.add('interaction-outcome', !target.none && (Boolean(outcome.dialogue) || (outcome.ledger || 0) > 0),
      target.none
        ? `no-special-body: after ${castRun.gameFrames} game frames with arrivals recorded, Entities.populationBodies() (${target.count} bodies) carries no Mr MRSA / Mr Pokey / Illuminaughty to talk to; key log ${JSON.stringify(keyLog)}`
        : `KeyE at ${JSON.stringify(target.at)} on "${target.name}" (${target.kind}) -> dialogue ${JSON.stringify(outcome.dialogue)}, encounterLedger ${outcome.ledger}, prompt "${(outcome.prompts || []).slice(-1)}"`,
      target.none ? 'no-special-body' : 'no-interaction-outcome');

    // --- the lizard toilet across the street -----------------------------
    const toiletProbe = await rig.snap(async (opts) => {
      const tryImport = async (p) => { try { return await import(p); } catch { return { __missing: p }; } };
      const W = await tryImport('/js/systems/washrooms.js');
      const L = await tryImport('/js/systems/lizard-toilets.js');
      const MapM = (await import('/js/map.js')).Map;
      const PlayerM = (await import('/js/player.js')).Player;
      const sites = W.WASHROOMS || [];
      const site = sites.find((w) => w.id === 'underground-main-hastings') || null;
      const stop = MapM.busStops.find((s) => s.id === opts.stopB) || { x: 0, y: 0 };
      if (site) { PlayerM.x = site.point.x; PlayerM.y = site.point.y - 20; MapM.update(0.016, PlayerM, window.__eastVanGame.hour); }
      return {
        washroomsModule: !W.__missing, siteCount: sites.length,
        underground: sites.filter((w) => /^underground-/.test(w.id)).map((w) => w.id),
        site: site ? { id: site.id, name: site.name, access: site.access, hours: site.hours || null, point: site.point, pxFromStop: Math.round(Math.hypot(site.point.x - stop.x, site.point.y - stop.y)) } : null,
        lizard: L.__missing ? null : { exports: Object.keys(L).slice(0, 30) },
      };
    }, { stopB: o.stopB });
    await rig.advance(200);
    await rig.tap('KeyE', 300);
    const toiletAfter = await rig.snap(async (opts) => {
      const tryImport = async (p) => { try { return await import(p); } catch { return { __missing: p }; } };
      const L = await tryImport('/js/systems/lizard-toilets.js');
      if (L.__missing) return { none: true };
      const pick = (n) => L[n] || (L.LizardToilets && L.LizardToilets[n]) || null;
      const out = { none: false, tried: null };
      // The lane owns the names; drive whatever relief path it exports. The
      // expected shape is a state object plus a use call that returns an effect.
      const makeState = pick('createLizardToiletState');
      const use = pick('useLizardToilet');
      if (makeState && use) {
        out.tried = 'createLizardToiletState + useLizardToilet';
        try {
          const st = makeState({ personId: 'lane-h-player', siteId: opts.siteId });
          out.result = use(st, { siteId: opts.siteId, person: { id: 'lane-h-player' }, day: window.__eastVanGame.day, hour: Math.floor(window.__eastVanGame.hour) });
          out.stateAfter = JSON.parse(JSON.stringify(st));
        } catch (e) { out.error = String(e.message).slice(0, 160); }
      } else {
        for (const n of ['flush', 'use', 'relieve', 'interact', 'useAt', 'relief', 'reliefFor', 'toiletReadFor']) {
          const f = pick(n);
          if (typeof f !== 'function') continue;
          out.tried = n;
          try { out.result = f({ id: opts.siteId, siteId: opts.siteId }, { day: window.__eastVanGame.day, hour: Math.floor(window.__eastVanGame.hour) }); } catch (e) { out.error = String(e.message).slice(0, 160); }
          break;
        }
      }
      out.prompts = window.__H.prompts.slice(-3).map((p) => p.text);
      return out;
    }, { siteId: 'underground-main-hastings' });
    board.add('lizard-toilet-works', Boolean(toiletProbe.lizard) && !toiletAfter.none && toiletAfter.tried !== null && toiletAfter.error === undefined,
      toiletProbe.lizard
        ? `lizard-toilets exports ${JSON.stringify(toiletProbe.lizard.exports)}; relief call "${toiletAfter.tried}" -> ${JSON.stringify(toiletAfter.result ?? null).slice(0, 220)} state ${JSON.stringify(toiletAfter.stateAfter ?? null).slice(0, 160)}${toiletAfter.error ? ' ERROR ' + toiletAfter.error : ''}; prompt "${(toiletAfter.prompts || []).slice(-1)}"`
        : `module-missing: client/js/systems/lizard-toilets.js does not exist at ${treeHead.slice(0, 8)}. The site it must take over is real: ${toiletProbe.siteCount} sites, underground entries ${JSON.stringify(toiletProbe.underground)}, ${toiletProbe.site ? `${toiletProbe.site.id} at ${JSON.stringify(toiletProbe.site.point)} — ${toiletProbe.site.pxFromStop}px from stop ${o.stopB}, i.e. the washroom across the street` : 'no Main & Hastings site'}`,
      toiletProbe.lizard ? 'no-toilet-relief' : 'module-missing:lizard-toilets');

    board.add('washroom-sites-retained', toiletProbe.siteCount === 25 && toiletProbe.site !== null && toiletProbe.underground.length === 2,
      `${toiletProbe.siteCount} washroom sites in client/data/washrooms.json (25 required) with both underground entries ${JSON.stringify(toiletProbe.underground)}; target ${toiletProbe.site ? toiletProbe.site.id : 'missing'} access=${JSON.stringify((toiletProbe.site || {}).access)}`,
      'washroom-data-shrunk');

    // --- draw calls and pixel crops -------------------------------------
    await place(rig, f0.chosen.b.x - 20, f0.chosen.b.y + 30);
    await startPaintTap(rig);
    await rig.advance(1000);   // pass 1: warms Sprites (draw() returns false while a PNG loads)
    const warm = await rig.snap(() => ({ ops: window.__H.paintRec.ops, byOp: { ...window.__H.paintRec.byOp }, src: window.__H.paintRec.src }));
    await rig.snap(() => { window.__H.paintRec.ops = 0; window.__H.paintRec.byOp = {}; window.__H.paintRec.near = []; });
    await rig.advance(500);    // pass 2: the art is on the glass
    const paint2 = await rig.snap(() => ({ ops: window.__H.paintRec.ops, byOp: { ...window.__H.paintRec.byOp }, src: window.__H.paintRec.src, texts: window.__H.paintRec.texts.slice(0, 6), nearCount: window.__H.paintRec.near.length }));
    const crops = await pixelCrops(rig);
    await rig.snap(() => { if (window.__H.unpaint) window.__H.unpaint(); });
    board.add('draw-calls-recorded', warm.ops > 0 && paint2.ops > 0,
      `live canvas context tapped (originals bound first): warm pass ${warm.ops} ops ${JSON.stringify(warm.byOp).slice(0, 140)} src=${warm.src}; second pass ${paint2.ops} ops src=${paint2.src}; texts ${JSON.stringify(paint2.texts).slice(0, 120)} — one pass is not enough, Sprites paints the vector fallback while a PNG loads`,
      'paint-recorder-failed');
    board.add('pixel-crops-in-backing-store', crops.player.px > 400 && crops.player.sd > 1 && crops.toilet && crops.toilet.px > 400,
      `viewScale ${crops.viewScale.toFixed(3)}; player crop ${JSON.stringify(crops.player.rect)} mean ${crops.player.meanLum} sd ${crops.player.sd} lit ${crops.player.litPx}/${crops.player.px}; control crop sd ${crops.control.sd}; toilet crop ${JSON.stringify(crops.toilet && crops.toilet.rect)} sd ${crops.toilet && crops.toilet.sd} lit ${crops.toilet && crops.toilet.litPx}`,
      'crop-empty');

    // --- save, reload, next day -----------------------------------------
    const saveProbe = await rig.snap(async () => {
      const P = await import('/js/player.js');
      // systems/save.js calls storage.set / storage.get (not getItem/setItem).
      const storage = {
        get: (k) => localStorage.getItem(k),
        set: (k, v) => localStorage.setItem(k, v),
        remove: (k) => localStorage.removeItem(k),
      };
      P.savePlayerState(storage, P.snapshotPlayerState(P.Player, { inventory: { cash: window.__eastVanGame.cash || 0, items: [] } }));
      const read = P.loadPlayerState(storage);
      const raw = JSON.parse(localStorage.getItem(P.PLAYER_STATE_KEY) || '{}');
      let rosterPersisted;
      try {
        const L = await import('/js/systems/night-bus-roster.js');
        const f = L.persistState || L.serialize || (L.NightBusRoster && (L.NightBusRoster.persistState || L.NightBusRoster.serialize));
        rosterPersisted = typeof f === 'function' ? JSON.stringify(f()).slice(0, 200) : 'no-serialize-export';
      } catch (e) { rosterPersisted = 'module-missing'; }
      return {
        wrote: Boolean(read && read.state), key: P.PLAYER_STATE_KEY, envelope: Object.keys(raw).slice(0, 8),
        savedAt: raw.savedAt, stateKeys: read && read.state ? Object.keys(read.state).slice(0, 16) : null,
        dayKey: window.__eastVanGame.dayCycle.dayKey(), rosterPersisted,
        skidzKeys: Object.keys(localStorage).filter((k) => /skidz/i.test(k)).slice(0, 12),
      };
    });
    board.add('save-round-trip', saveProbe.wrote,
      `player state written to ${saveProbe.key} through player.js's own snapshot/save pair (the loop's savePlayerNow path): envelope ${JSON.stringify(saveProbe.envelope)}, state ${JSON.stringify(saveProbe.stateKeys)}, dayKey ${saveProbe.dayKey}, localStorage ${JSON.stringify(saveProbe.skidzKeys)}; roster persistence: ${saveProbe.rosterPersisted}`,
      'no-save-field');

    await rig.page.reload({ waitUntil: 'load', timeout: 45000 });
    await rig.advance(300);
    await rig.page.waitForSelector('canvas#game', { timeout: 30000 });
    // The start screen is real: a reload lands on it, and resuming is the
    // player pressing the same key/button, not the harness willing it away.
    try {
      await rig.page.getByRole('button', { name: 'Play SkidZ on the Block' }).click({ timeout: 8000 });
    } catch {
      await rig.page.keyboard.press('Space');
      await rig.advance(300);
    }
    let readyAgain = false;
    for (let i = 0; i < 30 && !readyAgain; i += 1) {
      await rig.advance(500);
      readyAgain = await rig.snap(() => document.body.dataset.gameReady === 'true');
    }
    await installOracle(rig);
    const afterReload = await rig.snap(async () => {
      const P = await import('/js/player.js');
      const EntitiesM = (await import('/js/v1-entities.js')).Entities;
      const read = P.loadPlayerState({ get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) });
      return {
        ready: document.body.dataset.gameReady, restored: Boolean(read && read.state),
        deltaPx: read && read.state ? (() => {
          const pos = read.state.position ?? read.state;
          const sx = Number.isFinite(pos?.x) ? pos.x : Number.isFinite(pos?.[0]) ? pos[0] : null;
          const sy = Number.isFinite(pos?.y) ? pos.y : Number.isFinite(pos?.[1]) ? pos[1] : null;
          return sx === null || sy === null ? `unreadable:${JSON.stringify(pos).slice(0, 60)}`
            : Math.round(Math.hypot(sx - P.Player.x, sy - P.Player.y));
        })() : null,
        people: EntitiesM.getDebug().people.length, day: window.__eastVanGame.day,
        dayKey: window.__eastVanGame.dayCycle.dayKey(), clock: new Date(Date.now()).toISOString(),
      };
    });
    const resumedOk = Number.isFinite(afterReload.deltaPx) && afterReload.deltaPx <= 64;
    board.add('reload-resumes', afterReload.ready === 'true' && afterReload.restored && resumedOk,
      `reload under the same faked clock (now ${afterReload.clock}): gameReady=${afterReload.ready}, saved state present=${afterReload.restored}, saved-vs-live position delta ${afterReload.deltaPx}px (<=64 means the booted player actually stands where the saved one did), ${afterReload.people} people, day ${afterReload.day} (${afterReload.dayKey})`,
      resumedOk ? 'reload-failed' : 'product-gap:position-not-resumed');

    const dayBefore = await rig.snap(() => ({ day: window.__eastVanGame.day, dayKey: window.__eastVanGame.dayCycle.dayKey() }));
    await rig.jump(26 * 3600 * 1000);
    await rig.advance(600);
    const dayAfter = await rig.snap(async () => {
      const MapM = (await import('/js/map.js')).Map;
      const EntitiesM = (await import('/js/v1-entities.js')).Entities;
      return {
        day: window.__eastVanGame.day, dayKey: window.__eastVanGame.dayCycle.dayKey(),
        clock: new Date(Date.now()).toISOString(), hour: window.__eastVanGame.hour,
        bodies: EntitiesM.populationBodies().length,
        boardingEvents: MapM.transit.boarding.events.length,
        prompts: window.__H.prompts.length, fetchLog: window.__H.fetchLog.length,
        frames: window.__H.frames.length, errors: window.__H.errors.length,
      };
    });
    board.add('next-day-rollover', dayAfter.dayKey !== dayBefore.dayKey,
      `day key ${dayBefore.dayKey} -> ${dayAfter.dayKey} (jam day ${dayBefore.day} -> ${dayAfter.day}, game hour ${dayAfter.hour.toFixed(2)}) by fastForward — the shipped offline-gap catch-up path; test clock now ${dayAfter.clock}`,
      'no-day-rollover');
    board.add('retained-events-bounded', dayAfter.boardingEvents < 2000 && dayAfter.prompts < 900 && dayAfter.fetchLog < 3000,
      `retained counters after a 26 h jump: boarding.events ${dayAfter.boardingEvents}, prompt buffer ${dayAfter.prompts} (rig tap, capped 800), fetch log ${dayAfter.fetchLog} (rig tap, capped 3000), frames ${dayAfter.frames}, page errors ${dayAfter.errors}`,
      'retained-unbounded');

    // --- identity through a weather cycle --------------------------------
    for (const cond of ['clear', 'downpour', 'fog', 'snow']) {
      await rig.snap((c) => { window.__H.weatherCode = c; }, cond);
      await rig.jump(620000);
      await rig.advance(300);
    }
    const identity = await rig.snap(async () => {
      const EntitiesM = (await import('/js/v1-entities.js')).Entities;
      const dbg = EntitiesM.getDebug();
      const named = EntitiesM.populationBodies().filter((p) => p.identityId || p.name).map((p) => `${p.identityId || p.id}:${p.name || ''}`);
      return { mode: dbg.weather.mode, code: dbg.weather.code, rain: dbg.weather.rain, condition: dbg.weather.effects && dbg.weather.effects.condition, count: named.length, first: named.slice(0, 6) };
    });
    board.add('identity-stable-through-weather', identity.count > 0 && identity.mode === 'LIVE',
      `cycled clear -> downpour -> fog -> snow on the test clock, each past the 10-min floor: weather ${identity.mode} code=${identity.code} condition=${identity.condition} rain=${identity.rain}; ${identity.count} named bodies still carried, first 6 ${JSON.stringify(identity.first)}`,
      'identity-lost');

    if (o.negativeControl) {
      const fm = board.fails.filter((r) => r.red === 'FEATURE-MISSING').length;
      const hb = board.fails.filter((r) => r.red === 'HARNESS-BUG').length;
      board.add('negative-control-is-red-where-features-are-absent', board.fails.length > 0 && hb === 0 && fm >= 4,
        `${board.fails.length} red at ${treeHead.slice(0, 8)}: ${fm} FEATURE-MISSING, ${hb} HARNESS-BUG (a HARNESS-BUG here means the rig, not the lanes)`,
        hb > 0 ? 'harness-red-in-negative-control' : 'negative-control-green-unexpectedly');
    }
  } catch (e) {
    board.add('rig-completed', false, `threw: ${String((e && e.stack) || e).slice(0, 400)}`, 'rig-threw');
  }

  const elapsed = Number(((Date.now() - t0) / 1000).toFixed(1));
  const greens = board.rows.filter((r) => r.pass);
  log('');
  log(`# ${greens.length}/${board.rows.length} green in ${elapsed}s  pageErrors=${rig.pageErrors.length} consoleErrors=${rig.consoleErrors.length}`);
  for (const r of board.fails) log(`  RED ${r.name} — ${r.red} — ${r.cause}`);
  if (rig.pageErrors.length) log(`  pageErrors ${JSON.stringify(rig.pageErrors.slice(0, 4))}`);
  if (rig.consoleErrors.length) log(`  consoleErrors ${JSON.stringify(rig.consoleErrors.slice(0, 4))}`);

  const evidence = {
    when: new Date().toISOString(), mode: o.negativeControl ? 'negative-control' : 'walk',
    tree: { head: treeHead, root: o.root }, url: rig.url, port: o.port, seed: o.seed,
    viewport: o.viewport, stops: { a: o.stopA, b: o.stopB }, weather: o.weather,
    testClock: new Date(rig.T0).toISOString(),
    feedSource: 'frames synthesised in the repeater contract shape; production repeater answers 503 key_not_configured from this host',
    serviceCalendar: 'weekday name taken from the TEST CLOCK (transit.js vancouverWeekday(Date.now()))',
    baseFacts: f0, timetableScan: scan, scenes: FEED_SCENES,
    checks: board.rows, pageErrors: rig.pageErrors, consoleErrors: rig.consoleErrors, elapsedS: elapsed,
  };
  fs.writeFileSync(path.join(o.out, 'night_bus_walk.json'), JSON.stringify(evidence, null, 1));
  fs.writeFileSync(o.logFile || path.join(o.out, 'night_bus_walk.log'), LOG_LINES.join('\n') + '\n');
  await rig.close();
  log(`evidence ${path.join(o.out, 'night_bus_walk.json')}`);
  return board.fails.length === 0 ? 0 : 1;
}

const invokedDirectly = process.argv[1]
  && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (invokedDirectly) {
  main().then((code) => { process.exitCode = code; })
    .catch((e) => { log('FATAL ' + String((e && e.stack) || e)); process.exitCode = 2; });
}
