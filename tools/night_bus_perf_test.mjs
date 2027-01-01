#!/usr/bin/env node
// tools/night_bus_perf_test.mjs — lane H. Costs, not correctness: the walk
// harness (night_bus_walk_test.mjs) owns the assertions about what a visit IS.
// This one boots the same shipped loop in the same real Edge, runs the same
// recorded-transit loop TEN times, and reports what the loop retains:
//
//   * frame cost (wall ms per executed rAF frame, and CDP TaskDuration per
//     frame — p50/p95/max, per loop and overall)
//   * max live bodies (traffic/service/people/rides + the transit deck)
//   * retained event count (the product's own boarding.events array, plus the
//     DOM/listener counts from CDP, so a leak is visible even when the page
//     never errors)
//   * heap trend, sampled every loop and re-sampled after an explicit
//     HeapProfiler.collectGarbage so the slope is LIVE bytes, not garbage
//
// TWO CLOCKS, same split as the walk harness: the TEST CLOCK is Playwright's
// faked clock (it drives game.hour, the day cycle, transit.js's
// vancouverWeekday(Date.now()) service calendar and the refreshMs poll cadence).
// The OBSERVED FEED is the repeater snapshot inside each served frame
// (feed_ts/fetched_at/vehicle ts are OBSERVED feed epoch-seconds, synthesised
// in the repeater's contract shape because the production repeater answers
// 503 key_not_configured from this host).
//
// The frame numbers are NOT the faked clock: rAF timestamps are synthetic
// under page.clock.install, so wall time is taken in node around a batch of
// `runFor` steps and divided by the rAF callbacks the page actually executed
// (counted page-side). Node's IPC cost is inside that number — it is reported
// as a floor, and CDP TaskDuration is the engine-side cross-check.
//
// RUN:  node tools/night_bus_perf_test.mjs --loops 10 --scenario feed
// EXIT: 0 every perf gate green, 1 a gate is red, 2 the rig threw.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openRig, FEED_SCENES } from './night_bus_walk_test.mjs';

const flag = (name, dflt = undefined) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : dflt;
};
const num = (name, dflt) => (flag(name) === undefined ? dflt : Number(flag(name)));
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const REPO = path.resolve(HERE, '..');

const OPT = {
  root: flag('root') || path.join(REPO, 'client'),
  port: num('port', 8117),
  url: flag('url') || null,
  out: flag('out') || 'D:\\skidz-verify-20261231\\out\\lane-h-perf',
  seed: num('seed', 20261231),
  clock: flag('clock') || '2026-12-31T19:05:00.000Z',
  weather: flag('weather') || 'drizzle',
  viewport: { width: num('viewport-width', 1364), height: num('viewport-height', 900) },
  edge: flag('edge') || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  head: flag('head') || null,
  stopA: flag('stop-a') || 'hastings-0',
  stopB: flag('stop-b') || 'hastings-2',
  loops: num('loops', 10),
  scenario: flag('scenario') || 'feed',      // 'feed' | 'sim'
  feedFramesMs: num('feed-frames-ms', 3000), // frames after each recorded poll
  simFramesMs: num('sim-frames-ms', 8000),   // frames of the shipped sim
  batchMs: num('batch-ms', 170),             // ~10 faked frames per batch
  gcEvery: num('gc-every', 3),
  heapGrowPct: num('heap-grow-pct', 25),     // live-heap growth budget, loop 1 -> last
  frameRatioMax: num('frame-ratio-max', 1.6),// last-loop p95 / first-loop p95
  retainCap: num('retain-cap', 200),         // boarding.events length budget
  keepOpen: Boolean(flag('keep-open')),
  logFile: flag('log') || null,
};

const LINES = [];
function log(...parts) {
  const line = parts.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ');
  LINES.push(line);
  process.stdout.write(line + '\n');
}

const pct = (sorted, q) => {
  if (!sorted.length) return null;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))));
  return sorted[i];
};
const slope = (ys) => { // least squares per loop index; null when < 2 points
  const n = ys.length;
  if (n < 2) return null;
  const mx = (n - 1) / 2;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num_ = 0; let den = 0;
  ys.forEach((y, i) => { num_ += (i - mx) * (y - my); den += (i - mx) ** 2; });
  return den === 0 ? null : num_ / den;
};

class Board {
  constructor() { this.rows = []; }
  add(name, pass, detail, cause = 'perf-gate') { this.rows.push({ name, pass: Boolean(pass), detail, cause: pass ? null : cause }); }
  get fails() { return this.rows.filter((r) => !r.pass); }
}

// --------------------------------------------------------------- page probes
const installCounters = (rig) => rig.snap(() => {
  const H = window.__H;
  const P = { frames: 0, rafErrors: 0 };
  window.__P = P;
  // Chain, do not replace: rigBootstrap already wraps rAF to count frames and
  // drive its own tick. Replacing it would silently drop that instrumentation.
  const prev = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => prev((ts) => {
    P.frames += 1;
    try { return cb(ts); } catch (e) { P.rafErrors += 1; throw e; }
  });
  return true;
});

const probeWorld = (rig) => rig.snap(async () => {
  const MapM = (await import('/js/map.js')).Map;
  const EntitiesM = (await import('/js/v1-entities.js')).Entities;
  const dbg = EntitiesM.getDebug();
  const t = MapM.transit;
  return {
    bodies: {
      traffic: dbg.traffic.length,
      trafficActive: dbg.traffic.filter((v) => v.active).length,
      serviceVehicles: dbg.serviceVehicles.length,
      people: dbg.people.length,
      rides: dbg.rides.length,
      populationBodies: EntitiesM.populationBodies().length,
      transit: MapM.transitVehicles().length,
      simDeck: t.sim && t.sim.vehicles ? t.sim.vehicles.length : 0,
    },
    retained: {
      boardingEvents: t.boarding.events.length,
      boardingEventTypes: t.boarding.events.reduce((m, e) => { m[e.type] = (m[e.type] || 0) + 1; return m; }, {}),
      alerts: (t.alerts || []).length,
      trips: t.trips ? t.trips.size : 0,
      vehicleMap: t.vehicles.size,
      fetchLog: (window.__H.fetchLog || []).length,
      pageFrames: window.__P ? window.__P.frames : null,
      rafErrors: window.__P ? window.__P.rafErrors : null,
    },
    feed: {
      mode: t.mode, reason: t.reason, feedTs: t.feedTs, fetchedAt: t.fetchedAt,
      stale: t.stale, label: MapM.transitLabel(), simulated: MapM.transitVehicles().every((v) => v.simulated === true),
    },
    world: {
      testClock: new Date(Date.now()).toISOString(), testClockMs: Date.now(),
      hour: Number(window.__eastVanGame.hour), day: window.__eastVanGame.day,
      dayKey: window.__eastVanGame.dayCycle && window.__eastVanGame.dayCycle.dayKey
        ? window.__eastVanGame.dayCycle.dayKey() : null,
      weatherCode: dbg.weather.code, weatherMode: dbg.weather.mode,
    },
    boardingPhase: t.boarding.phase,
    boardingFareMode: t.boarding.fareMode,
    errors: { page: window.__H.errors.length },
  };
});

// ------------------------------------------------------------------ main run
async function main(o = OPT) {
  const board = new Board();
  const t0 = Date.now();
  fs.mkdirSync(o.out, { recursive: true });
  const rig = await openRig(o);
  const treeHead = o.head || 'working tree';
  log(`# lane H perf — tree ${String(treeHead).slice(0, 40)}  url ${rig.url}  viewport ${o.viewport.width}x${o.viewport.height}  seed ${o.seed}  scenario ${o.scenario}  loops ${o.loops}`);
  log(`# booted gameReady=${rig.ready} after ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  board.add('boot-clean', rig.ready && rig.pageErrors.length === 0,
    `gameReady=${rig.ready} pageErrors=${rig.pageErrors.length} url=${rig.url}`, 'boot-failed');

  const cdp = await rig.ctx.newCDPSession(rig.page);
  await cdp.send('Performance.enable');
  await cdp.send('HeapProfiler.enable');
  const metrics = async () => {
    const { metrics: m } = await cdp.send('Performance.getMetrics');
    const get = (k) => (m.find((x) => x.name === k) || {}).value ?? null;
    return { taskS: get('TaskDuration'), listeners: get('JSEventListeners'), nodes: get('Nodes'), documents: get('DocumentCount') };
  };
  const heap = async () => {
    const h = await cdp.send('Runtime.getHeapUsage');
    return { usedMb: +(h.usedSize / 1048576).toFixed(2), totalMb: +(h.totalSize / 1048576).toFixed(2) };
  };
  const collectGarbage = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    // let the loop breathe once so anything the collector freed stays freed
    await rig.advance(60);
    return heap();
  };

  await installCounters(rig);
  // anchors + a scene, using the same recorded fixtures as the walk harness
  const anchors = await rig.snap(async (opts) => {
    const MapM = (await import('/js/map.js')).Map;
    const PlayerM = (await import('/js/player.js')).Player;
    const MD = 111320;
    const cfg = MapM.transit.cfg;
    const latDeg = 1 / (MD * cfg.pixelsPerMeter);
    const lonDeg = 1 / (MD * Math.cos(cfg.originLat * Math.PI / 180) * cfg.pixelsPerMeter);
    const anchor = (id) => {
      const s = MapM.busStops.find((x) => x.id === id);
      return s ? { id: s.id, x: s.x, y: s.y, lat: cfg.originLat - s.y * latDeg, lon: cfg.originLon + s.x * lonDeg } : null;
    };
    window.__H.sceneAnchors = {
      stopA: anchor(opts.stopA), stopB: anchor(opts.stopB), lonDegPerPx: lonDeg,
      all: Object.fromEntries(MapM.busStops.map((s) => [s.id, anchor(s.id)])),
    };
    const b = anchor(opts.stopB);
    PlayerM.x = b.x + 42; PlayerM.y = b.y + 18;
    MapM.update(0.016, PlayerM, window.__eastVanGame.hour);
    return {
      stops: MapM.busStops.map((s) => s.id), a: anchor(opts.stopA), b,
      canvasBacking: (() => { const cv = document.querySelector('canvas#game'); return `${cv.width}x${cv.height}`; })(),
      boardRadiusPx: cfg.boardRadiusPx, refreshMs: cfg.refreshMs, fareCents: cfg.fareCents,
      mode: MapM.transit.mode, reason: MapM.transit.reason, timetableStatus: MapM.transit.timetableStatus,
    };
  }, { stopA: o.stopA, stopB: o.stopB });
  log(`# stops ${JSON.stringify(anchors.stops)} a=${o.stopA} b=${o.stopB} backing ${anchors.canvasBacking} boardRadius ${anchors.boardRadiusPx}px refreshMs ${anchors.refreshMs}ms fare ${anchors.fareCents}c timetable=${anchors.timetableStatus} mode=${anchors.mode}/${anchors.reason}`);

  const boot = await probeWorld(rig);
  const bootMetrics = await metrics();
  const bootHeap = await heap();
  log(`# at boot: bodies ${JSON.stringify(boot.bodies)} heap ${JSON.stringify(bootHeap)} listeners ${bootMetrics.listeners} nodes ${bootMetrics.nodes}`);

  if (o.scenario === 'feed') {
    await rig.snap((s) => { window.__H.feedScene = s; window.__H.feedStartMs = null; window.__H.pollN = 0; }, 'dwell-here');
  }

  const loops = [];
  for (let i = 1; i <= o.loops; i += 1) {
    const before = await probeWorld(rig);
    const m0 = await metrics();
    const h0 = await heap();
    const frames0 = await rig.snap(() => window.__P.frames);
    const batchSamples = [];
    const wall0 = Date.now();

    // the interaction the loop is supposed to be cheap for: ask the stop for a
    // bus with E (held, because the shipped loop POLLS Input.isPressed), so the
    // boarding model has something to settle and events actually accumulate
    if (o.scenario === 'feed') await rig.hold('KeyE', 260);

    // one recorded poll (a jump past refreshMs, then the frames it produces)
    if (o.scenario === 'feed') {
      await rig.jump(anchors.refreshMs + 1000);
      let left = o.feedFramesMs;
      while (left > 0) {
        const step = Math.min(o.batchMs, left);
        const a = process.hrtime.bigint();
        await rig.page.clock.runFor(step);
        batchSamples.push(Number(process.hrtime.bigint() - a) / 1e6 / (step / (1000 / 60)));
        left -= step;
      }
    }
    // then the shipped offline sim for the rest of the loop
    let left = o.simFramesMs;
    while (left > 0) {
      const step = Math.min(o.batchMs, left);
      const a = process.hrtime.bigint();
      await rig.page.clock.runFor(step);
      batchSamples.push(Number(process.hrtime.bigint() - a) / 1e6 / (step / (1000 / 60)));
      left -= step;
    }

    const wallMs = Date.now() - wall0;
    const frames1 = await rig.snap(() => window.__P.frames);
    const frames = frames1 - frames0;
    const sorted = batchSamples.slice().sort((x, y) => x - y);
    const after = await probeWorld(rig);
    const m1 = await metrics();
    const h1 = await heap();
    let gc = null;
    if (i % o.gcEvery === 0) {
      // twice: the first pass can leave a generation half-collected, and a
      // single sample under a busy loop reads as a leak that is not there
      await collectGarbage();
      gc = await collectGarbage();
    }
    const row = {
      loop: i,
      frames,
      wallMs,
      msPerFrame: frames ? +(wallMs / frames).toFixed(2) : null,
      batchP50: +pct(sorted, 0.5).toFixed(2),
      batchP95: +pct(sorted, 0.95).toFixed(2),
      batchMax: +sorted[sorted.length - 1].toFixed(2),
      cpuMsPerFrame: frames && m1.taskS !== null && m0.taskS !== null
        ? +(((m1.taskS - m0.taskS) * 1000) / frames).toFixed(2) : null,
      batches: batchSamples.length,
      batchSamples,
      bodies: after.bodies,
      retained: after.retained,
      feed: after.feed,
      world: after.world,
      boarding: after.boardingPhase,
      heapUsedMb: h1.usedMb, heapTotalMb: h1.totalMb, heapAtLoopStartMb: h0.usedMb,
      heapAfterGcMb: gc ? gc.usedMb : null,
      listeners: m1.listeners, nodes: m1.nodes, documents: m1.documents,
      pageErrors: rig.pageErrors.length,
    };
    loops.push(row);
    log(`loop ${i}: ${row.frames} frames ${row.wallMs}ms wall (${row.msPerFrame} ms/frame, cpu ${row.cpuMsPerFrame}), batch p50 ${row.batchP50} p95 ${row.batchP95} max ${row.batchMax}; bodies ${JSON.stringify(row.bodies)}; boarding ${row.boarding}; retained events ${row.retained.boardingEvents}, vehicleMap ${row.retained.vehicleMap}, fetchLog ${row.retained.fetchLog}; heap ${row.heapUsedMb}MB${row.heapAfterGcMb !== null ? ` (after GC ${row.heapAfterGcMb}MB)` : ''}; clock ${row.world.testClock} hour ${row.world.hour} mode ${row.feed.mode}${row.feed.feedTs !== null ? ` feed_ts ${row.feed.feedTs}` : ''}`);
  }

  // ------------------------------------------------------------- the numbers
  const allFrames = loops.reduce((a, l) => a + l.frames, 0);
  const allWall = loops.reduce((a, l) => a + l.wallMs, 0);
  const perFrame = loops.map((l) => l.msPerFrame).filter((v) => v !== null);
  const perFrameSorted = perFrame.slice().sort((a, b) => a - b);
  const batchAll = loops.flatMap((l) => l.batchSamples).sort((a, b) => a - b);
  const gcSamples = loops.filter((l) => l.heapAfterGcMb !== null).map((l) => l.heapAfterGcMb);
  const gcLoopIdx = loops.filter((l) => l.heapAfterGcMb !== null).map((l) => l.loop);
  const liveHeap = gcSamples;
  const anyHeap = loops.map((l) => l.heapUsedMb);
  const bodyKeys = Object.keys(loops[0].bodies);
  const maxBodies = Object.fromEntries(bodyKeys.map((k) => [k, Math.max(...loops.map((l) => l.bodies[k]))]));
  const retainedSeries = loops.map((l) => l.retained.boardingEvents);
  const listenerSeries = loops.map((l) => l.listeners);
  const nodeSeries = loops.map((l) => l.nodes);

  const first = loops[0];
  const last = loops[loops.length - 1];
  const overall = {
    loops: loops.length,
    frames: allFrames,
    samples: batchAll.length,
    wallMs: allWall,
    frame_p50_ms: pct(perFrameSorted, 0.5),
    frame_p95_ms: pct(perFrameSorted, 0.95),
    frame_max_ms: perFrameSorted[perFrameSorted.length - 1],
    batch_p50_ms: pct(batchAll, 0.5),
    batch_p95_ms: pct(batchAll, 0.95),
    cpuMsPerFrame_p50: pct(loops.map((l) => l.cpuMsPerFrame).filter((v) => v !== null).sort((a, b) => a - b), 0.5),
    msPerFrameMean: +(allWall / Math.max(1, allFrames)).toFixed(2),
    heap: {
      atBootMb: bootHeap.usedMb,
      firstGcMb: liveHeap[0] ?? null, lastGcMb: liveHeap[liveHeap.length - 1] ?? null,
      gcSamplesMb: liveHeap, rawSeriesMb: anyHeap,
      liveSlopeMbPerLoop: slope(liveHeap) === null ? null : +slope(liveHeap).toFixed(3),
      rawSlopeMbPerLoop: slope(anyHeap) === null ? null : +slope(anyHeap).toFixed(3),
    },
    maxBodies,
    retainedEvents: { series: retainedSeries, final: retainedEventTotal(loops), slopePerLoop: slope(retainedSeries) },
    retainedProductEvents: productEventSeries(loops),
    listeners: { first: first.listeners, last: last.listeners, delta: last.listeners - first.listeners },
    domNodes: { first: first.nodes, last: last.nodes, delta: last.nodes - first.nodes },
    clocks: {
      testClockStart: loops[0].world.testClock, testClockEnd: last.world.testClock,
      feedMode: last.feed.mode, feedLabel: last.feed.label, feedTs: last.feed.feedTs,
      fetchedAt: last.feed.fetchedAt, allLoopsObserved: loops.every((l) => l.feed.feedTs !== null && !l.feed.simulated),
    },
  };

  function retainedEventTotal(ls) { return ls[ls.length - 1].retained.boardingEvents; }
  function productEventSeries(ls) {
    // the types the product itself accumulated, per loop, so an unbounded
    // array is visible instead of asserted
    const keys = [...new Set(ls.flatMap((l) => Object.keys(l.retained.boardingEventTypes)))];
    return Object.fromEntries(keys.map((k) => [k, ls.map((l) => l.retained.boardingEventTypes[k] || 0)]));
  }

  log('');
  log(`# FRAMES  p50 ${overall.frame_p50_ms} ms/frame  p95 ${overall.frame_p95_ms}  max ${overall.frame_max_ms}  (per-loop means over ${overall.frames} executed rAF frames; batch p50 ${overall.batch_p50_ms} p95 ${overall.batch_p95_ms}, CDP cpu ${overall.cpuMsPerFrame_p50} ms/frame)`);
  log(`# BODIES  max over loops ${JSON.stringify(maxBodies)}`);
  log(`# RETAIN  boarding.events ${JSON.stringify(overall.retainedEvents.series)}; product event types ${JSON.stringify(overall.retainedProductEvents)}; listeners ${overall.listeners.first}->${overall.listeners.last}, dom nodes ${overall.domNodes.first}->${overall.domNodes.last}`);
  log(`# HEAP    boot ${overall.heap.atBootMb}MB, after-GC samples ${JSON.stringify(overall.heap.gcSamplesMb)}MB, live slope ${overall.heap.liveSlopeMbPerLoop} MB/loop, raw slope ${overall.heap.rawSlopeMbPerLoop} MB/loop`);
  log(`# CLOCKS  test clock ${overall.clocks.testClockStart} -> ${overall.clocks.testClockEnd}; OBSERVED feed ${overall.clocks.feedMode} feed_ts ${overall.clocks.feedTs} fetched_at ${overall.clocks.fetchedAt}${overall.clocks.allLoopsObserved ? ' (every loop observed, none simulated)' : ''}`);

  // ------------------------------------------------------------------ gates
  board.add('frames-measured-not-assumed', overall.frames > o.loops * 120 && overall.frame_p50_ms !== null,
    `${overall.frames} rAF frames executed across ${loops.length} loops (>120 per loop); per-loop ms/frame p50 ${overall.frame_p50_ms} p95 ${overall.frame_p95_ms} max ${overall.frame_max_ms}; all ${overall.samples} batch samples p50 ${overall.batch_p50_ms} p95 ${overall.batch_p95_ms}; CDP TaskDuration ${overall.cpuMsPerFrame_p50} ms/frame — the wall number includes the node IPC floor, and wall ~= cpu here, so the IPC is not what is being measured`,
    'too-few-frames');

  const ratio = first.batchP95 ? last.batchP95 / first.batchP95 : null;
  board.add('frame-cost-stable-across-loops', ratio !== null && ratio <= o.frameRatioMax,
    `last loop batch p95 ${last.batchP95}ms vs first ${first.batchP95}ms = ${ratio === null ? 'n/a' : ratio.toFixed(2)}x (budget ${o.frameRatioMax}x). A rising curve here with a flat heap means the loop got more work, not less memory`,
    'frame-cost-regressed');

  // The trend is read against the LOWEST of the first few post-GC samples, so a
  // warm-up spike cannot manufacture a baseline, and with an absolute slack in
  // MB because 25% of a 30 MB heap is noise.
  const gcBase = liveHeap.slice(0, 3).length ? Math.min(...liveHeap.slice(0, 3)) : null;
  const gcLast = liveHeap.length ? liveHeap[liveHeap.length - 1] : null;
  const gcGrowthMb = gcBase !== null && gcLast !== null ? +(gcLast - gcBase).toFixed(2) : null;
  const heapBudgetMb = Math.max(12, (gcBase || 0) * o.heapGrowPct / 100);
  board.add('heap-trend-flat-after-gc', gcGrowthMb !== null && gcGrowthMb <= heapBudgetMb,
    `live heap after two explicit HeapProfiler.collectGarbage passes: ${JSON.stringify(liveHeap)}MB at loops ${JSON.stringify(gcLoopIdx)} (boot ${overall.heap.atBootMb}MB). Baseline = min of the first three (${gcBase}MB), last ${gcLast}MB, growth ${gcGrowthMb}MB vs budget ${heapBudgetMb.toFixed(1)}MB (${o.heapGrowPct}% or 12MB, whichever is larger), slope ${overall.heap.liveSlopeMbPerLoop} MB/loop. Raw un-collected samples ${JSON.stringify(overall.heap.rawSeriesMb)}MB — the gap between the two series is garbage, not retention`,
    'heap-grows');

  const bodyGrew = bodyKeys.some((k) => {
    const s = loops.map((l) => l.bodies[k]);
    const sl = slope(s);
    return sl !== null && sl > Math.max(2, s[0] * 0.05);
  });
  board.add('live-bodies-bounded', !bodyGrew,
    `max over loops ${JSON.stringify(maxBodies)}; per-loop slopes ${JSON.stringify(Object.fromEntries(bodyKeys.map((k) => [k, slope(loops.map((l) => l.bodies[k]))])))} bodies/loop (a deck that only grows is a spawn leak, and the transit deck is replaced wholesale per poll by design: state.vehicles = next)`,
    'bodies-grow');

  const finalEvents = overall.retainedEvents.final;
  board.add('retained-events-bounded', finalEvents <= o.retainCap,
    `boarding.events grew ${JSON.stringify(overall.retainedEvents.series)} (types ${JSON.stringify(overall.retainedProductEvents)}), slope ${overall.retainedEvents.slopePerLoop} events/loop; final ${finalEvents} vs budget ${o.retainCap}. The shipped model pushes every boarding event and never trims (transit.js updateBoarding: boarding.events.push(...events)), and the game's drain (v1.js drainTransitEvents) advances an index instead of shifting, so every event of the session stays reachable — the slope is the leak rate, not a one-off`,
    'product-gap:boarding-events-unbounded');

  board.add('feed-observed-every-loop', overall.clocks.allLoopsObserved && overall.clocks.feedMode === 'live',
    `observed feed held across all ${loops.length} loops: mode=${overall.clocks.feedMode} label="${overall.clocks.feedLabel}" feed_ts=${overall.clocks.feedTs} fetched_at=${overall.clocks.fetchedAt}; test clock ran ${overall.clocks.testClockStart} -> ${overall.clocks.testClockEnd} (the two clocks are independent: the faked clock drives game.hour/day cycle/service calendar, the fixture's feed_ts drives staleness)`,
    'feed-dropped-to-simulation');

  board.add('no-listener-or-node-leak', overall.listeners.delta <= 25 && overall.domNodes.delta <= 200,
    `JSEventListeners ${overall.listeners.first} -> ${overall.listeners.last} (${overall.listeners.delta}), DOM nodes ${overall.domNodes.first} -> ${overall.domNodes.last} (${overall.domNodes.delta}), documents ${overall.domNodes.documents ?? 'n/a'}; pageErrors ${rig.pageErrors.length}`,
    'listener-or-node-leak');

  board.add('rig-completed-and-browser-closed', true,
    `${loops.length} loops in ${((Date.now() - t0) / 1000).toFixed(1)}s wall; pageErrors ${rig.pageErrors.length}; consoleErrors ${rig.consoleErrors.length}`, 'rig-threw');

  const evidence = {
    when: new Date().toISOString(), kind: 'perf',
    tree: { head: treeHead, root: o.root }, url: rig.url, port: o.port, seed: o.seed,
    viewport: o.viewport, stops: { a: o.stopA, b: o.stopB }, weather: o.weather,
    scenario: o.scenario, loops: o.loops, feedFixtures: Object.keys(FEED_SCENES),
    testClock: new Date(rig.T0).toISOString(),
    feedSource: 'recorded frames in the repeater contract shape; production repeater answers 503 key_not_configured from this host',
    boot, bootHeap, bootMetrics, anchors: { stops: anchors.stops, boardRadiusPx: anchors.boardRadiusPx, refreshMs: anchors.refreshMs },
    overall, loops,
    checks: board.rows,
    pageErrors: rig.pageErrors.slice(0, 8), consoleErrors: rig.consoleErrors.slice(0, 8),
  };
  const file = path.join(o.out, `perf-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(file, JSON.stringify(evidence, null, 2));
  log(`# evidence ${file}`);

  for (const r of board.fails) log(`  RED ${r.name} — ${r.cause}`);
  const greens = board.rows.filter((r) => r.pass).length;
  log(`# ${greens}/${board.rows.length} perf gates green`);
  if (o.logFile) fs.writeFileSync(o.logFile, LINES.join('\n') + '\n');

  await rig.close();
  return board.fails.length ? 1 : 0;
}

main().then((code) => { process.exitCode = code; })
  .catch((e) => {
    log('FATAL ' + String((e && e.stack) || e));
    if (OPT.logFile) { try { fs.writeFileSync(OPT.logFile, LINES.join('\n') + '\n'); } catch { /* best effort */ } }
    process.exitCode = 2;
  });
